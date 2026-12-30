import Dexie, { type Table } from 'dexie';
import type {
  AdBanner,
  Campaign,
  CartItem,
  CategoryInfo,
  CustomerInfo,
  DeliveryZone,
  Order,
  Product,
  PromoVideo,
} from '../types';
import { CATEGORIES } from '../data/catalog';
import { INITIAL_DELIVERY_ZONES } from '../config/storeConfig';

export type SyncEntity =
  | 'product'
  | 'category'
  | 'banner'
  | 'video'
  | 'campaign'
  | 'deliveryZone'
  | 'order'
  | 'customer'
  | 'logo'
  | 'bankDetails'
  | 'settings';

export type SyncAction = 'UPSERT' | 'DELETE' | 'UPDATE_PRICE' | 'UPDATE_STATUS' | 'RESET';

export type SyncStatus = 'PENDING' | 'PROCESSING' | 'SYNCED' | 'ERROR';

export interface SyncQueueItem {
  id: string; // UUID
  idempotencyKey: string;
  entity: SyncEntity;
  action: SyncAction;
  entityId: string;
  payload: unknown;
  status: SyncStatus;
  attempts: number;
  maxAttempts: number;
  createdAt: string;
  updatedAt: string;
  nextRetryAt?: number;
  lastError?: string;
}

export interface LocalStockMovement {
  id: string;
  productId: string;
  delta: number;
  previousStock: number;
  newStock: number;
  reason: string;
  timestamp: string;
}

export interface LocalSettingRecord {
  key: string;
  value: unknown;
  updatedAt: string;
}

export interface LocalCustomerRecord extends CustomerInfo {
  id: string; // normalized phone
  updatedAt: string;
}

export interface LocalCartRecord {
  productId: string;
  item: CartItem;
  updatedAt: string;
}

export interface LocalAuditRecord {
  id: string;
  entity: string;
  action: string;
  details: string;
  severity: 'info' | 'warning' | 'error';
  timestamp: string;
}

export interface LocalBackupSnapshot {
  id: string;
  createdAt: string;
  reason: string;
  schemaVersion: number;
  checksum: string;
  counts: {
    products: number;
    orders: number;
    customers: number;
    deliveryZones: number;
    pendingSync: number;
  };
  data: BackupPayload;
}

export interface BackupPayload {
  products: Product[];
  categories: CategoryInfo[];
  banners: AdBanner[];
  videos: PromoVideo[];
  campaigns: Campaign[];
  deliveryZones: DeliveryZone[];
  customers: LocalCustomerRecord[];
  orders: Order[];
  cart: LocalCartRecord[];
  stockMovements: LocalStockMovement[];
  settings: LocalSettingRecord[];
  syncQueue: SyncQueueItem[];
  auditLogs: LocalAuditRecord[];
}

export interface BackupFileEnvelope {
  app: 'Loja Sem Saída';
  format: 'semsaida-local-backup-v1';
  schemaVersion: number;
  exportedAt: string;
  checksum: string;
  counts: LocalBackupSnapshot['counts'];
  data: BackupPayload;
}

export const LOCAL_DB_NAME = 'SemSaidaLocalDB';
export const LOCAL_DB_VERSION = 1;

export class SemSaidaLocalDatabase extends Dexie {
  products!: Table<Product, string>;
  categories!: Table<CategoryInfo, string>;
  banners!: Table<AdBanner, string>;
  videos!: Table<PromoVideo, string>;
  campaigns!: Table<Campaign, string>;
  deliveryZones!: Table<DeliveryZone, string>;
  customers!: Table<LocalCustomerRecord, string>;
  orders!: Table<Order, string>;
  cart!: Table<LocalCartRecord, string>;
  stockMovements!: Table<LocalStockMovement, string>;
  settings!: Table<LocalSettingRecord, string>;
  syncQueue!: Table<SyncQueueItem, string>;
  auditLogs!: Table<LocalAuditRecord, string>;
  backups!: Table<LocalBackupSnapshot, string>;

  constructor() {
    super(LOCAL_DB_NAME);

    this.version(LOCAL_DB_VERSION).stores({
      products: 'id, sku, category, status, updatedAt',
      categories: 'id, name',
      banners: 'id, order, isActive',
      videos: 'id, category, isActive',
      campaigns: 'id, season, isActive',
      deliveryZones: 'id, status, name',
      customers: 'id, phone, updatedAt',
      orders: 'id, orderNumber, status, approved, createdAt',
      cart: 'productId, updatedAt',
      stockMovements: 'id, productId, timestamp',
      settings: 'key, updatedAt',
      syncQueue: 'id, idempotencyKey, entity, status, nextRetryAt, createdAt',
      auditLogs: 'id, entity, severity, timestamp',
      backups: 'id, createdAt',
    });
  }
}

export const localDb = new SemSaidaLocalDatabase();

export function generateUUID(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

function normalizePhone(phone: string): string {
  const digits = (phone || '').replace(/\D/g, '');
  if (digits.startsWith('244') && digits.length === 12) return digits.slice(3);
  return digits;
}

/**
 * Deterministic SHA-256 checksum for backup integrity verification.
 */
export async function computePayloadChecksum(data: BackupPayload): Promise<string> {
  const serialized = JSON.stringify(data);
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const buffer = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(serialized));
    return Array.from(new Uint8Array(buffer))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  // Fallback FNV-1a 32-bit hash for environments without WebCrypto
  let hash = 0x811c9dc5;
  for (let i = 0; i < serialized.length; i++) {
    hash ^= serialized.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return (hash >>> 0).toString(16).padStart(8, '0');
}

export async function addLocalAudit(
  entity: string,
  action: string,
  details: string,
  severity: 'info' | 'warning' | 'error' = 'info'
): Promise<void> {
  try {
    await localDb.auditLogs.put({
      id: generateUUID(),
      entity,
      action,
      details,
      severity,
      timestamp: new Date().toISOString(),
    });
    // Trim oldest audit logs beyond 500 entries
    const count = await localDb.auditLogs.count();
    if (count > 500) {
      const oldest = await localDb.auditLogs.orderBy('timestamp').limit(count - 500).primaryKeys();
      await localDb.auditLogs.bulkDelete(oldest);
    }
  } catch {
    // non-fatal
  }
}

let bootstrapPromise: Promise<void> | null = null;

function safeReadLocalStorage<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return parsed as T;
  } catch {
    return fallback;
  }
}

/**
 * Safely initializes IndexedDB and migrates existing localStorage data once,
 * preserving every existing product, zone, customer, order, banner, video, and campaign.
 */
export async function ensureLocalDbInitialized(): Promise<void> {
  if (typeof window === 'undefined' || typeof indexedDB === 'undefined') return;
  if (bootstrapPromise) return bootstrapPromise;

  bootstrapPromise = (async () => {
    try {
      await localDb.open();

      const migratedFlag = await localDb.settings.get('__migrated_v1');
      if (migratedFlag) return;

      const products = safeReadLocalStorage<Product[]>(
        'semsaida_catalog_products_v3',
        []
      );
      const banners = safeReadLocalStorage<AdBanner[]>('semsaida_catalog_banners_v3', []);
      const videos = safeReadLocalStorage<PromoVideo[]>('semsaida_catalog_videos_v4', []);
      const campaigns = safeReadLocalStorage<Campaign[]>('semsaida_catalog_campaigns_v1', []);
      const deliveryZones = safeReadLocalStorage<DeliveryZone[]>(
        'semsaida_delivery_zones_v3',
        INITIAL_DELIVERY_ZONES
      );
      const orders = safeReadLocalStorage<Order[]>('semsaida_orders_client_v2', []);
      const rawCustomers = safeReadLocalStorage<Record<string, CustomerInfo>>(
        'semsaida_customers_cache_v1',
        {}
      );
      const cartItems = safeReadLocalStorage<CartItem[]>('semsaida_cart_v1', []);
      const customLogo = localStorage.getItem('semsaida_store_logo_v2');

      const now = new Date().toISOString();

      await localDb.transaction(
        'rw',
        [
          localDb.products,
          localDb.categories,
          localDb.banners,
          localDb.videos,
          localDb.campaigns,
          localDb.deliveryZones,
          localDb.orders,
          localDb.customers,
          localDb.cart,
          localDb.settings,
          localDb.auditLogs,
        ],
        async () => {
          if (Array.isArray(products) && products.length > 0) {
            await localDb.products.bulkPut(products);
          }
          await localDb.categories.bulkPut(CATEGORIES);
          if (Array.isArray(banners) && banners.length > 0) {
            await localDb.banners.bulkPut(banners);
          }
          if (Array.isArray(videos) && videos.length > 0) {
            await localDb.videos.bulkPut(videos);
          }
          if (Array.isArray(campaigns) && campaigns.length > 0) {
            await localDb.campaigns.bulkPut(campaigns);
          }
          if (Array.isArray(deliveryZones) && deliveryZones.length > 0) {
            await localDb.deliveryZones.bulkPut(deliveryZones);
          }
          if (Array.isArray(orders) && orders.length > 0) {
            await localDb.orders.bulkPut(orders);
          }
          const customerRecords: LocalCustomerRecord[] = Object.entries(rawCustomers || {})
            .filter(([, c]) => c && c.phone)
            .map(([k, c]) => ({
              ...c,
              id: normalizePhone(k) || normalizePhone(c.phone),
              updatedAt: now,
            }));
          if (customerRecords.length > 0) {
            await localDb.customers.bulkPut(customerRecords);
          }
          if (Array.isArray(cartItems) && cartItems.length > 0) {
            await localDb.cart.bulkPut(
              cartItems
                .filter((item) => item?.product?.id)
                .map((item) => ({ productId: item.product.id, item, updatedAt: now }))
            );
          }
          if (customLogo) {
            await localDb.settings.put({
              key: 'customLogo',
              value: customLogo,
              updatedAt: now,
            });
          }
          await localDb.settings.put({
            key: '__migrated_v1',
            value: { version: LOCAL_DB_VERSION, migratedAt: now },
            updatedAt: now,
          });
          await localDb.auditLogs.put({
            id: generateUUID(),
            entity: 'database',
            action: 'MIGRATION_V1',
            details: `Base local inicializada com ${products.length} produtos, ${orders.length} encomendas e ${deliveryZones.length} zonas.`,
            severity: 'info',
            timestamp: now,
          });
        }
      );

      // Create initial safety snapshot off the critical startup path
      setTimeout(() => {
        void createAutoBackup('Migração inicial concluída');
      }, 0);
    } catch (err) {
      console.warn('Falha ao inicializar IndexedDB local:', err);
      // Allow future retries instead of caching a permanently failed promise
      bootstrapPromise = null;
    }
  })();

  return bootstrapPromise;
}

/**
 * Atomic stock adjustment inside a Dexie transaction.
 */
export async function adjustProductStockAtomic(
  productId: string,
  delta: number,
  reason: string
): Promise<Product | null> {
  await ensureLocalDbInitialized();
  return localDb.transaction('rw', [localDb.products, localDb.stockMovements], async () => {
    const product = await localDb.products.get(productId);
    if (!product) return null;
    const previousStock = product.stock || 0;
    const newStock = Math.max(0, previousStock + delta);
    const updated: Product = {
      ...product,
      stock: newStock,
      status: newStock === 0 ? 'ESGOTADO' : product.status === 'ESGOTADO' ? 'ATIVO' : product.status,
      updatedAt: new Date().toISOString(),
    };
    await localDb.products.put(updated);
    await localDb.stockMovements.put({
      id: generateUUID(),
      productId,
      delta,
      previousStock,
      newStock,
      reason,
      timestamp: new Date().toISOString(),
    });
    return updated;
  });
}

export async function saveOrderToLocalDb(order: Order): Promise<void> {
  await ensureLocalDbInitialized();
  const now = new Date().toISOString();
  await localDb.transaction('rw', [localDb.orders, localDb.customers], async () => {
    await localDb.orders.put(order);
    const phoneKey = normalizePhone(order.customer?.phone || '');
    if (phoneKey) {
      await localDb.customers.put({
        ...order.customer,
        id: phoneKey,
        updatedAt: now,
      });
    }
  });
}

export async function saveCatalogEntityToLocalDb<T>(
  tableName: 'products' | 'categories' | 'banners' | 'videos' | 'campaigns' | 'deliveryZones',
  records: T[]
): Promise<void> {
  await ensureLocalDbInitialized();
  try {
    await localDb.transaction('rw', localDb[tableName], async () => {
      await (localDb[tableName] as Table<T, string>).clear();
      if (records.length > 0) {
        await (localDb[tableName] as Table<T, string>).bulkPut(records);
      }
    });
  } catch (err) {
    console.warn(`Erro ao persistir ${tableName} no IndexedDB:`, err);
  }
}

export async function buildBackupPayload(): Promise<{
  data: BackupPayload;
  counts: LocalBackupSnapshot['counts'];
  checksum: string;
}> {
  await ensureLocalDbInitialized();
  const [
    products,
    categories,
    banners,
    videos,
    campaigns,
    deliveryZones,
    customers,
    orders,
    cart,
    stockMovements,
    settings,
    syncQueue,
    auditLogs,
  ] = await Promise.all([
    localDb.products.toArray(),
    localDb.categories.toArray(),
    localDb.banners.toArray(),
    localDb.videos.toArray(),
    localDb.campaigns.toArray(),
    localDb.deliveryZones.toArray(),
    localDb.customers.toArray(),
    localDb.orders.toArray(),
    localDb.cart.toArray(),
    localDb.stockMovements.toArray(),
    localDb.settings.toArray(),
    localDb.syncQueue.toArray(),
    localDb.auditLogs.toArray(),
  ]);

  const data: BackupPayload = {
    products,
    categories,
    banners,
    videos,
    campaigns,
    deliveryZones,
    customers,
    orders,
    cart,
    stockMovements,
    settings,
    syncQueue,
    auditLogs,
  };

  const counts: LocalBackupSnapshot['counts'] = {
    products: products.length,
    orders: orders.length,
    customers: customers.length,
    deliveryZones: deliveryZones.length,
    pendingSync: syncQueue.filter((q) => q.status === 'PENDING' || q.status === 'ERROR').length,
  };

  const checksum = await computePayloadChecksum(data);
  return { data, counts, checksum };
}

/**
 * Creates a rolling local snapshot in IndexedDB (keeps the latest 5 backups).
 */
export async function createAutoBackup(reason = 'Backup automático local'): Promise<LocalBackupSnapshot | null> {
  try {
    const { data, counts, checksum } = await buildBackupPayload();
    const snapshot: LocalBackupSnapshot = {
      id: generateUUID(),
      createdAt: new Date().toISOString(),
      reason,
      schemaVersion: LOCAL_DB_VERSION,
      checksum,
      counts,
      data,
    };
    await localDb.backups.put(snapshot);

    // Keep only the 5 newest snapshots
    const all = await localDb.backups.orderBy('createdAt').reverse().toArray();
    if (all.length > 5) {
      const toDelete = all.slice(5).map((b) => b.id);
      await localDb.backups.bulkDelete(toDelete);
    }
    return snapshot;
  } catch (err) {
    console.warn('Falha ao criar backup automático:', err);
    return null;
  }
}

export async function listLocalBackups(): Promise<LocalBackupSnapshot[]> {
  await ensureLocalDbInitialized();
  return localDb.backups.orderBy('createdAt').reverse().toArray();
}

export async function exportFullBackupJson(): Promise<BackupFileEnvelope> {
  const { data, counts, checksum } = await buildBackupPayload();
  const envelope: BackupFileEnvelope = {
    app: 'Loja Sem Saída',
    format: 'semsaida-local-backup-v1',
    schemaVersion: LOCAL_DB_VERSION,
    exportedAt: new Date().toISOString(),
    checksum,
    counts,
    data,
  };

  const blob = new Blob([JSON.stringify(envelope, null, 2)], {
    type: 'application/json;charset=utf-8',
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `SemSaida_Backup_Completo_${new Date().toISOString().slice(0, 10)}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);

  await addLocalAudit(
    'backup',
    'EXPORT_FULL',
    `Backup exportado (${counts.products} produtos, ${counts.orders} encomendas, checksum ${checksum.slice(0, 10)}...)`
  );
  return envelope;
}

export async function validateBackupEnvelope(
  raw: unknown
): Promise<{ valid: boolean; error?: string; envelope?: BackupFileEnvelope }> {
  if (!raw || typeof raw !== 'object') {
    return { valid: false, error: 'Ficheiro JSON inválido.' };
  }
  const env = raw as Partial<BackupFileEnvelope>;
  if (env.format !== 'semsaida-local-backup-v1' || !env.data || typeof env.checksum !== 'string') {
    return { valid: false, error: 'Formato de backup não reconhecido.' };
  }
  if (!Array.isArray(env.data.products) || !Array.isArray(env.data.orders)) {
    return { valid: false, error: 'Estrutura de dados incompleta no backup.' };
  }
  const recomputed = await computePayloadChecksum(env.data);
  if (recomputed !== env.checksum) {
    return {
      valid: false,
      error: 'Falha de integridade: o ficheiro foi alterado ou está corrompido (checksum inválido).',
    };
  }
  return { valid: true, envelope: env as BackupFileEnvelope };
}

export async function restoreFromBackupPayload(
  data: BackupPayload,
  sourceLabel: string
): Promise<void> {
  await ensureLocalDbInitialized();

  // Safety snapshot before restoring
  await createAutoBackup(`Antes de restaurar (${sourceLabel})`);

  await localDb.transaction(
    'rw',
    [
      localDb.products,
      localDb.categories,
      localDb.banners,
      localDb.videos,
      localDb.campaigns,
      localDb.deliveryZones,
      localDb.customers,
      localDb.orders,
      localDb.cart,
      localDb.stockMovements,
      localDb.settings,
      localDb.syncQueue,
      localDb.auditLogs,
    ],
    async () => {
      await Promise.all([
        localDb.products.clear(),
        localDb.categories.clear(),
        localDb.banners.clear(),
        localDb.videos.clear(),
        localDb.campaigns.clear(),
        localDb.deliveryZones.clear(),
        localDb.customers.clear(),
        localDb.orders.clear(),
        localDb.cart.clear(),
        localDb.stockMovements.clear(),
        localDb.settings.clear(),
        localDb.syncQueue.clear(),
      ]);

      if (data.products?.length) await localDb.products.bulkPut(data.products);
      if (data.categories?.length) await localDb.categories.bulkPut(data.categories);
      if (data.banners?.length) await localDb.banners.bulkPut(data.banners);
      if (data.videos?.length) await localDb.videos.bulkPut(data.videos);
      if (data.campaigns?.length) await localDb.campaigns.bulkPut(data.campaigns);
      if (data.deliveryZones?.length) await localDb.deliveryZones.bulkPut(data.deliveryZones);
      if (data.customers?.length) await localDb.customers.bulkPut(data.customers);
      if (data.orders?.length) await localDb.orders.bulkPut(data.orders);
      if (data.cart?.length) await localDb.cart.bulkPut(data.cart);
      if (data.stockMovements?.length) await localDb.stockMovements.bulkPut(data.stockMovements);
      if (data.settings?.length) await localDb.settings.bulkPut(data.settings);
      if (data.syncQueue?.length) await localDb.syncQueue.bulkPut(data.syncQueue);
    }
  );

  // Sync restored catalog & orders back into localStorage mirror so synchronous UI hooks see them immediately
  if (typeof window !== 'undefined') {
    if (data.products?.length) {
      localStorage.setItem('semsaida_catalog_products_v3', JSON.stringify(data.products));
    }
    if (data.banners) {
      localStorage.setItem('semsaida_catalog_banners_v3', JSON.stringify(data.banners));
    }
    if (data.videos) {
      localStorage.setItem('semsaida_catalog_videos_v4', JSON.stringify(data.videos));
    }
    if (data.campaigns) {
      localStorage.setItem('semsaida_catalog_campaigns_v1', JSON.stringify(data.campaigns));
    }
    if (data.deliveryZones?.length) {
      localStorage.setItem('semsaida_delivery_zones_v3', JSON.stringify(data.deliveryZones));
    }
    if (data.orders) {
      localStorage.setItem('semsaida_orders_client_v2', JSON.stringify(data.orders));
    }
    window.dispatchEvent(new CustomEvent('semsaida:catalog_updated'));
    window.dispatchEvent(new CustomEvent('semsaida:orders_updated'));
  }

  await addLocalAudit('backup', 'RESTORE_SUCCESS', `Dados restaurados com sucesso a partir de: ${sourceLabel}`);
}

export async function getLocalDbStats() {
  await ensureLocalDbInitialized();
  const [products, orders, customers, deliveryZones, pendingSync, errorSync, backups] =
    await Promise.all([
      localDb.products.count(),
      localDb.orders.count(),
      localDb.customers.count(),
      localDb.deliveryZones.count(),
      localDb.syncQueue.where('status').equals('PENDING').count(),
      localDb.syncQueue.where('status').equals('ERROR').count(),
      localDb.backups.count(),
    ]);
  return { products, orders, customers, deliveryZones, pendingSync, errorSync, backups };
}
