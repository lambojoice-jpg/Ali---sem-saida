import { initializeApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  onAuthStateChanged,
  type User,
} from 'firebase/auth';
import {
  getFirestore,
  collection,
  doc,
  getDocFromServer,
  getDocs,
  setDoc,
  deleteDoc,
  onSnapshot,
  query,
  limit,
  writeBatch,
  type Unsubscribe,
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';
import type { AdBanner, BankAccountDetails, Campaign, DeliveryZone, Product, PromoVideo } from '../types';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

// Startup connection check (recommended by Firebase integration spec)
let connectionTested = false;
export async function testFirestoreConnection(): Promise<boolean> {
  if (connectionTested) return true;
  connectionTested = true;
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
    return true;
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.warn('Firebase client is offline — check firebase-applet-config.json.');
    }
    return false;
  }
}

// Auth helpers for Google Login (cloud sync authorization for Master / Junior admins)
export function subscribeFirebaseAuth(cb: (user: User | null) => void): Unsubscribe {
  return onAuthStateChanged(auth, cb);
}

export async function signInFirebaseWithGoogle(): Promise<User> {
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: 'select_account' });
  const result = await signInWithPopup(auth, provider);
  return result.user;
}

export async function signOutFirebase(): Promise<void> {
  await signOut(auth);
}

// Clean undefined fields recursively so Firestore never rejects a document write
function stripUndefined<T>(value: T): T {
  if (Array.isArray(value)) {
    return value.map((item) => stripUndefined(item)) as unknown as T;
  }
  if (value && typeof value === 'object') {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      if (v !== undefined) {
        out[k] = stripUndefined(v);
      }
    }
    return out as T;
  }
  return value;
}

export type CatalogCollectionName =
  | 'products'
  | 'banners'
  | 'videos'
  | 'campaigns'
  | 'deliveryZones';

export function sanitizeFirestoreId(raw: string): string {
  const cleaned = String(raw || '')
    .trim()
    .replace(/[^a-zA-Z0-9_\-]/g, '-')
    .slice(0, 128);
  return cleaned || `item-${Date.now()}`;
}

export interface FirestoreCatalogSnapshot {
  products?: Product[];
  banners?: AdBanner[];
  videos?: PromoVideo[];
  campaigns?: Campaign[];
  deliveryZones?: DeliveryZone[];
  customLogo?: string | null;
  bankDetails?: BankAccountDetails[];
}

/**
 * Subscribes to public storefront catalog collections in real time.
 * Every update made by Master or Junior Admin reflects immediately across the entire domain.
 */
export function subscribeToFirestoreCatalog(
  onUpdate: (partial: FirestoreCatalogSnapshot) => void
): () => void {
  const unsubs: Unsubscribe[] = [];

  const attachListListener = <T>(colName: CatalogCollectionName, maxDocs: number) => {
    const q = query(collection(db, colName), limit(maxDocs));
    const unsub = onSnapshot(
      q,
      (snap) => {
        // Only apply remote state once documents exist in Firestore
        if (snap.empty) return;
        const items = snap.docs.map((d) => ({ id: d.id, ...(d.data() as Record<string, unknown>) })) as T[];
        onUpdate({ [colName]: items } as FirestoreCatalogSnapshot);
      },
      (error) => {
        // Log silently for storefront visitors without breaking offline/local mode
        console.warn(`[Firestore] Listener warning on ${colName}:`, error.message);
      }
    );
    unsubs.push(unsub);
  };

  attachListListener<Product>('products', 250);
  attachListListener<AdBanner>('banners', 40);
  attachListListener<PromoVideo>('videos', 40);
  attachListListener<Campaign>('campaigns', 40);
  attachListListener<DeliveryZone>('deliveryZones', 80);

  // Storefront metadata (custom logo)
  const metaUnsub = onSnapshot(
    doc(db, 'storeMeta', 'settings'),
    (snap) => {
      if (!snap.exists()) return;
      const data = snap.data() as { customLogo?: string | null; bankDetails?: BankAccountDetails[] };
      if (data.customLogo !== undefined) {
        onUpdate({ customLogo: data.customLogo });
      }
      if (Array.isArray(data.bankDetails)) {
        onUpdate({ bankDetails: data.bankDetails });
      }
    },
    (error) => {
      console.warn('[Firestore] Listener warning on storeMeta/settings:', error.message);
    }
  );
  unsubs.push(metaUnsub);

  return () => {
    for (const unsub of unsubs) {
      unsub();
    }
  };
}

function sanitizeForFirestoreRule(
  colName: CatalogCollectionName,
  safeId: string,
  item: Record<string, unknown>
): { data: Record<string, unknown> | null; skipReason?: string } {
  const cleaned = stripUndefined({
    ...item,
    id: safeId,
    updatedAt: new Date().toISOString(),
  }) as Record<string, unknown>;

  if (colName === 'videos') {
    const url = typeof cleaned.videoUrl === 'string' ? cleaned.videoUrl : '';
    if (url.length > 980) {
      return {
        data: null,
        skipReason: 'Vídeo em ficheiro local demasiado grande para Firestore (use link YouTube/TikTok/Instagram/Facebook).',
      };
    }
    if (typeof cleaned.thumbnailUrl === 'string' && cleaned.thumbnailUrl.length > 500_000) {
      cleaned.thumbnailUrl = '';
    }
  }

  if (colName === 'products' && typeof cleaned.mainImage === 'string' && cleaned.mainImage.length > 580_000) {
    return { data: null, skipReason: 'Imagem principal do produto excede 580KB.' };
  }
  if (colName === 'banners' && typeof cleaned.imageUrl === 'string' && cleaned.imageUrl.length > 580_000) {
    return { data: null, skipReason: 'Imagem do banner excede 580KB.' };
  }

  return { data: cleaned };
}

/**
 * Writes a single catalog document to Firestore when an authorized admin is signed in.
 * Returns true if persisted to cloud, false if skipped (no Firebase Auth session yet).
 */
export async function upsertFirestoreCatalogItem(
  colName: CatalogCollectionName,
  id: string,
  data: Record<string, unknown>
): Promise<boolean> {
  if (!auth.currentUser) return false;
  const safeId = sanitizeFirestoreId(id);
  const path = `${colName}/${safeId}`;
  const checked = sanitizeForFirestoreRule(colName, safeId, data);
  if (!checked.data) {
    console.warn(`[Firestore] Skipped ${path}: ${checked.skipReason}`);
    return false;
  }
  try {
    await setDoc(doc(db, colName, safeId), checked.data, { merge: true });
    return true;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteFirestoreCatalogItem(
  colName: CatalogCollectionName,
  id: string
): Promise<boolean> {
  if (!auth.currentUser) return false;
  const safeId = sanitizeFirestoreId(id);
  const path = `${colName}/${safeId}`;
  try {
    await deleteDoc(doc(db, colName, safeId));
    return true;
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function saveLogoToFirestore(customLogo: string | null): Promise<boolean> {
  if (!auth.currentUser) return false;
  const path = 'storeMeta/settings';
  try {
    await setDoc(
      doc(db, 'storeMeta', 'settings'),
      {
        customLogo,
        updatedAt: new Date().toISOString(),
      },
      { merge: true }
    );
    return true;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function saveBankDetailsToFirestore(bankDetails: BankAccountDetails[]): Promise<boolean> {
  if (!auth.currentUser) return false;
  const path = 'storeMeta/settings';
  try {
    await setDoc(
      doc(db, 'storeMeta', 'settings'),
      {
        bankDetails,
        updatedAt: new Date().toISOString(),
      },
      { merge: true }
    );
    return true;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

/**
 * Explicit admin action: publishes the current local catalog snapshot to Firestore
 * so Vercel / any domain immediately serves the exact same products, banners, videos & zones.
 */
export async function pushFullCatalogToFirestore(payload: {
  products: Product[];
  banners: AdBanner[];
  videos: PromoVideo[];
  campaigns: Campaign[];
  deliveryZones: DeliveryZone[];
  customLogo: string | null;
  bankDetails: BankAccountDetails[];
}): Promise<{ uploaded: number; skipped: number }> {
  if (!auth.currentUser) {
    throw new Error('Inicie sessão com Google para sincronizar na nuvem.');
  }

  let uploaded = 0;
  let skipped = 0;

  const commitCollection = async <T extends { id: string }>(
    colName: CatalogCollectionName,
    items: T[]
  ) => {
    const keepIds = new Set<string>();
    const validOps: Array<{ safeId: string; data: Record<string, unknown> }> = [];

    for (const item of items) {
      const safeId = sanitizeFirestoreId(item.id);
      keepIds.add(safeId);
      const checked = sanitizeForFirestoreRule(
        colName,
        safeId,
        item as unknown as Record<string, unknown>
      );
      if (checked.data) {
        validOps.push({ safeId, data: checked.data });
      } else {
        skipped += 1;
      }
    }

    // Prune documents previously deleted locally so they don't resurrect from Firestore
    const existingSnap = await getDocs(collection(db, colName));
    const deleteIds = existingSnap.docs
      .map((d) => d.id)
      .filter((existingId) => !keepIds.has(existingId));

    const ops: Array<{ type: 'set'; safeId: string; data: Record<string, unknown> } | { type: 'del'; safeId: string }> = [
      ...validOps.map((v) => ({ type: 'set' as const, ...v })),
      ...deleteIds.map((safeId) => ({ type: 'del' as const, safeId })),
    ];

    const chunkSize = 200;
    for (let i = 0; i < ops.length; i += chunkSize) {
      const batch = writeBatch(db);
      for (const op of ops.slice(i, i + chunkSize)) {
        if (op.type === 'set') {
          batch.set(doc(db, colName, op.safeId), op.data, { merge: true });
          uploaded += 1;
        } else {
          batch.delete(doc(db, colName, op.safeId));
        }
      }
      await batch.commit();
    }
  };

  try {
    await commitCollection('products', payload.products);
    await commitCollection('banners', payload.banners);
    await commitCollection('videos', payload.videos);
    await commitCollection('campaigns', payload.campaigns);
    await commitCollection('deliveryZones', payload.deliveryZones);
    await setDoc(
      doc(db, 'storeMeta', 'settings'),
      { customLogo: payload.customLogo, bankDetails: payload.bankDetails, updatedAt: new Date().toISOString() },
      { merge: true }
    );
    return { uploaded, skipped };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'catalog-batch');
  }
}

/**
 * Checks whether Firestore already has products published.
 */
export async function hasFirestoreCatalog(): Promise<boolean> {
  try {
    const snap = await getDocs(query(collection(db, 'products'), limit(1)));
    return !snap.empty;
  } catch {
    return false;
  }
}
