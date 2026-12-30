import { useState, useEffect, useCallback, useRef } from 'react';
import {
  AdBanner,
  BankAccountDetails,
  Campaign,
  CategoryInfo,
  DeliveryZone,
  Product,
  PromoVideo,
} from '../types';
import { STORE_CONFIG } from '../config/storeConfig';
import {
  getStoredProducts,
  getStoredCategories,
  getStoredBanners,
  getStoredVideos,
  getStoredCampaigns,
  getStoredDeliveryZones,
  saveProducts,
  saveCategories,
  saveBanners,
  saveVideos,
  saveCampaigns,
  saveDeliveryZones,
  addProduct as storeAddProduct,
  updateProduct as storeUpdateProduct,
  deleteProduct as storeDeleteProduct,
  updateProductPrice as storeUpdatePrice,
  resetCatalogToDefault as storeResetCatalog,
  addCategory as storeAddCategory,
  updateCategory as storeUpdateCategory,
  deleteCategory as storeDeleteCategory,
  addBanner as storeAddBanner,
  updateBanner as storeUpdateBanner,
  deleteBanner as storeDeleteBanner,
  addVideo as storeAddVideo,
  updateVideo as storeUpdateVideo,
  deleteVideo as storeDeleteVideo,
  addCampaign as storeAddCampaign,
  updateCampaign as storeUpdateCampaign,
  deleteCampaign as storeDeleteCampaign,
  addDeliveryZone as storeAddDeliveryZone,
  updateDeliveryZone as storeUpdateDeliveryZone,
  updateDeliveryZoneFee as storeUpdateDeliveryZoneFee,
  toggleDeliveryZoneStatus as storeToggleDeliveryZoneStatus,
  deleteDeliveryZone as storeDeleteDeliveryZone,
  resetDeliveryZonesToDefault as storeResetDeliveryZones,
  getStoredLogo,
  updateStoredLogo,
  resetStoredLogo,
  getStoredBankDetails,
  updateStoredBankDetails,
  resetStoredBankDetails,
} from '../lib/productsStore';
import { ensureLocalDbInitialized, localDb, saveCatalogEntityToLocalDb } from '../lib/localDb';
import { enqueueSyncOperation, initSyncEngine } from '../lib/syncEngine';
import { getAdminAuthHeaders } from './useAdminAuth';
import type { CatalogCollectionName } from '../lib/firebase';

let firebaseModPromise: Promise<typeof import('../lib/firebase')> | null = null;
function loadFirebaseModule() {
  if (!firebaseModPromise) {
    firebaseModPromise = import('../lib/firebase');
  }
  return firebaseModPromise;
}

function getMaxProductTimestamp(list: Product[]): number {
  let maxTs = 0;
  for (const item of list) {
    const ts = Date.parse(item?.updatedAt || item?.createdAt || '');
    if (Number.isFinite(ts) && ts > maxTs) {
      maxTs = ts;
    }
  }
  return maxTs;
}

export interface CatalogSyncDiagnostics {
  clientVersion: number;
  serverVersion: number;
  lastSyncAt: string | null;
  dataSource: string;
  persistent: boolean;
  online: boolean;
  lastError: string | null;
}

const POLL_INTERVAL_MS = 45000;
const FOCUS_REFETCH_COOLDOWN_MS = 10000;
const INITIAL_RETRY_DELAYS_MS = [800, 2000, 4000];
const FAST_PRODUCTS_HEDGE_MS = 2500;
const PRODUCTS_TIMEOUT_MS = 12000;
const CATALOG_TIMEOUT_MS = 18000;

function sanitizeProductList(list: unknown): Product[] {
  if (!Array.isArray(list)) return [];
  return list.filter(
    (item): item is Product =>
      Boolean(item && typeof item === 'object' && typeof (item as Product).id === 'string' && typeof (item as Product).name === 'string')
  );
}

export function useCatalogManagement() {
  const [products, setProducts] = useState<Product[]>(() => getStoredProducts());
  const [categories, setCategories] = useState<CategoryInfo[]>(() => getStoredCategories());
  const [banners, setBanners] = useState<AdBanner[]>(() => getStoredBanners());
  const [videos, setVideos] = useState<PromoVideo[]>(() => getStoredVideos());
  const [campaigns, setCampaigns] = useState<Campaign[]>(() => getStoredCampaigns());
  const [deliveryZones, setDeliveryZones] = useState<DeliveryZone[]>(() => getStoredDeliveryZones());
  const [customLogo, setCustomLogo] = useState<string | null>(() => getStoredLogo());
  const [bankDetails, setBankDetails] = useState<BankAccountDetails[]>(() => getStoredBankDetails());
  const [hasLoadedCatalog, setHasLoadedCatalog] = useState<boolean>(false);
  const [isCatalogLoading, setIsCatalogLoading] = useState<boolean>(() => getStoredProducts().length === 0);
  const [catalogLoadError, setCatalogLoadError] = useState<string | null>(null);
  const [syncDiagnostics, setSyncDiagnostics] = useState<CatalogSyncDiagnostics>(() => ({
    clientVersion: 0,
    serverVersion: 0,
    lastSyncAt: null,
    dataSource: 'local-cache',
    persistent: false,
    online: typeof navigator !== 'undefined' ? navigator.onLine : true,
    lastError: null,
  }));

  const productsLenRef = useRef<number>(products.length);
  productsLenRef.current = products.length;

  const productsVersionRef = useRef<number>(0);
  const serverCatalogVersionRef = useRef<number>(0);
  const serverCatalogUpdatedAtRef = useRef<number>(0);
  const serverPersistentRef = useRef<boolean>(false);
  const lastFocusFetchAtRef = useRef<number>(0);
  const lastMountFetchAtRef = useRef<number>(0);
  const serverStatusCheckedRef = useRef<boolean>(false);
  const serverDataSourceRef = useRef<string>('local-cache');
  const lastLocalMutationAtRef = useRef<number>(0);
  const syncingRef = useRef<boolean>(false);
  const fastProductsInFlightRef = useRef<boolean>(false);
  const fetchSeqRef = useRef<number>(0);
  const isApplyingRemoteRef = useRef<boolean>(false);
  const retryAttemptRef = useRef<number>(0);
  const retryTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const mountedRef = useRef<boolean>(true);
  const firestoreUnsubRef = useRef<(() => void) | null>(null);
  const attachFirestoreFallbackRef = useRef<(() => void) | null>(null);

  const clearScheduledRetry = useCallback(() => {
    if (retryTimerRef.current !== null) {
      clearTimeout(retryTimerRef.current);
      retryTimerRef.current = null;
    }
  }, []);

  const applyAuthoritativeProducts = useCallback(
    (
      incomingList: unknown,
      meta: { version: number; updatedAt?: string; persistent: boolean; source: string }
    ) => {
      const cleanProducts = sanitizeProductList(incomingList);
      if (cleanProducts.length === 0 && !(meta.persistent && meta.version > 1)) {
        return false;
      }
      if (meta.version > 0 && productsVersionRef.current > 0 && meta.version < productsVersionRef.current) {
        return false;
      }
      if (meta.version > 0) {
        productsVersionRef.current = meta.version;
      }
      const updatedTs = Date.parse(meta.updatedAt || '');
      if (Number.isFinite(updatedTs) && updatedTs > serverCatalogUpdatedAtRef.current) {
        serverCatalogUpdatedAtRef.current = updatedTs;
      }
      if (meta.persistent) {
        serverPersistentRef.current = true;
        serverDataSourceRef.current = meta.source;
        if (firestoreUnsubRef.current) {
          firestoreUnsubRef.current();
          firestoreUnsubRef.current = null;
        }
      }
      serverStatusCheckedRef.current = true;
      productsLenRef.current = cleanProducts.length;
      isApplyingRemoteRef.current = true;
      try {
        setProducts(cleanProducts);
        setHasLoadedCatalog(true);
        setIsCatalogLoading(false);
        setCatalogLoadError(null);
        saveProducts(cleanProducts);
        void saveCatalogEntityToLocalDb('products', cleanProducts).catch(() => {});
      } finally {
        isApplyingRemoteRef.current = false;
      }
      return true;
    },
    []
  );

  // Fast-path for first-time visitors with empty local cache:
  // /api/products is ~11x smaller than /api/catalog (excludes large base64 banners),
  // so products appear right away even on slow mobile networks.
  const fetchProductsFastPath = useCallback(async () => {
    if (fastProductsInFlightRef.current || productsLenRef.current > 0) return;
    if (typeof navigator !== 'undefined' && !navigator.onLine) return;

    fastProductsInFlightRef.current = true;
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), PRODUCTS_TIMEOUT_MS);
    try {
      const res = await fetch('/api/products', {
        signal: ctrl.signal,
      });
      if (!res.ok || !mountedRef.current) return;
      const data = await res.json();
      if (!mountedRef.current || data?.degraded === true) return;
      if (Date.now() - lastLocalMutationAtRef.current < 1500 && Boolean(getAdminAuthHeaders().Authorization)) {
        return;
      }
      const incomingVer = Number(data?.version || 0);
      const incomingPersistent = Boolean(data?.persistent);
      const incomingSource = String(data?.dataSource || (incomingPersistent ? 'cloud' : 'server'));
      if (incomingPersistent === false && incomingVer <= 1) {
        return;
      }
      applyAuthoritativeProducts(data?.products, {
        version: incomingVer,
        updatedAt: data?.updatedAt,
        persistent: incomingPersistent,
        source: incomingSource,
      });
    } catch {
      // Full /api/catalog request & retry loop handle final fallback/error state
    } finally {
      clearTimeout(timer);
      fastProductsInFlightRef.current = false;
    }
  }, [applyAuthoritativeProducts]);

  // Sync live catalog from server so every visitor across the domain sees admin updates.
  // Never blocks first-visit product fetches on IndexedDB initialization.
  const syncFromServer = useCallback(async (options?: { forceFull?: boolean; isRetry?: boolean }) => {
    const forceFull = Boolean(options?.forceFull);
    if (syncingRef.current && !forceFull) return;
    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      if (mountedRef.current) {
        setSyncDiagnostics((prev) => ({ ...prev, online: false }));
        if (productsLenRef.current === 0) {
          setIsCatalogLoading(false);
          setCatalogLoadError('Sem ligação à internet. Verifique a sua rede e tente novamente.');
        }
      }
      return;
    }

    if (productsLenRef.current === 0 && !options?.isRetry) {
      setIsCatalogLoading(true);
      setCatalogLoadError(null);
      // Avoid firing /api/products simultaneously alongside /api/catalog (cuts initial Redis/API reads in half).
    }

    syncingRef.current = true;
    const reqSeq = ++fetchSeqRef.current;

    const scheduleRetryIfNeeded = (errorMsg: string, minDelayMs = 0) => {
      if (!mountedRef.current || reqSeq !== fetchSeqRef.current) return;
      if (productsLenRef.current === 0 || serverCatalogVersionRef.current === 0) {
        const attempt = retryAttemptRef.current;
        if (attempt < INITIAL_RETRY_DELAYS_MS.length) {
          const delay = Math.max(INITIAL_RETRY_DELAYS_MS[attempt], minDelayMs);
          retryAttemptRef.current = attempt + 1;
          clearScheduledRetry();
          retryTimerRef.current = setTimeout(() => {
            retryTimerRef.current = null;
            if (mountedRef.current) {
              void syncFromServer({ forceFull: true, isRetry: true });
            }
          }, delay);
          if (productsLenRef.current === 0) {
            setIsCatalogLoading(true);
          }
          return;
        }
        if (productsLenRef.current === 0) {
          setIsCatalogLoading(false);
          setCatalogLoadError(errorMsg);
        }
      }
    };

    try {
      const hasAdminSession = Boolean(getAdminAuthHeaders().Authorization);
      if (hasAdminSession) {
        try {
          await ensureLocalDbInitialized();
          const pendingCount = await localDb.syncQueue
            .where('status')
            .equals('PENDING')
            .filter((q) => q.entity !== 'order')
            .count();
          if (pendingCount > 0) {
            // Keep admin's unsynced local edits intact until queued mutations finish syncing
            return;
          }
        } catch {
          // Do not block catalog sync if IndexedDB is unavailable
        }
      }

      const noCacheHeaders: Record<string, string> = {
        'Cache-Control': 'no-cache, no-store',
        Pragma: 'no-cache',
      };

      // Lightweight version probe when we already hold a synced server version
      if (serverCatalogVersionRef.current > 0 && !forceFull) {
        const probeCtrl = new AbortController();
        const probeTimer = setTimeout(() => probeCtrl.abort(), 8000);
        try {
          const probeRes = await fetch('/api/store-status', {
            signal: probeCtrl.signal,
            cache: 'no-store',
            headers: noCacheHeaders,
          });
          if (probeRes.ok && reqSeq === fetchSeqRef.current) {
            const statusData = await probeRes.json();
            if (statusData?.degraded !== true) {
              const probeVer = Number(statusData?.catalogVersion || 0);
              const probePersistent = Boolean(statusData?.persistent);
              const probeSource = String(statusData?.dataSource || statusData?.engine || 'server');
              if (probePersistent) {
                serverPersistentRef.current = true;
                serverDataSourceRef.current = probeSource;
              }
              if (probeVer > 0 && probeVer < serverCatalogVersionRef.current) {
                console.warn(
                  `[CATALOG_SYNC] ignored_regressive_status probeVersion=${probeVer} currentVersion=${serverCatalogVersionRef.current}`
                );
                return;
              }
              if (
                probeVer > 0 &&
                probeVer === serverCatalogVersionRef.current &&
                productsLenRef.current > 0
              ) {
                setSyncDiagnostics((prev) => ({
                  ...prev,
                  serverVersion: probeVer,
                  lastSyncAt: new Date().toISOString(),
                  dataSource: probeSource,
                  persistent: probePersistent || prev.persistent,
                  online: true,
                  lastError: null,
                }));
                return;
              }
            }
          }
        } catch {
          // Fall through to full /api/catalog attempt or offline fallback
        } finally {
          clearTimeout(probeTimer);
        }
      }

      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), CATALOG_TIMEOUT_MS);
      // Only hedge to lightweight /api/products if /api/catalog takes >2.5s on a slow connection
      // (zero extra requests on normal loads).
      const hedgeTimer =
        productsLenRef.current === 0 && !options?.isRetry
          ? setTimeout(() => {
              if (mountedRef.current && productsLenRef.current === 0) {
                void fetchProductsFastPath();
              }
            }, FAST_PRODUCTS_HEDGE_MS)
          : null;
      // Keep public /api/catalog URL stable (no ?_t= cache-buster) so Vercel CDN s-maxage=3 serves shared hits.
      const catalogUrl = '/api/catalog';
      let res: Response;
      try {
        const win = typeof window !== 'undefined'
          ? (window as Window & { __PRELOADED_CATALOG_PROMISE__?: Promise<Response | null> })
          : null;
        const preloaded = reqSeq === 1 && win?.__PRELOADED_CATALOG_PROMISE__
          ? win.__PRELOADED_CATALOG_PROMISE__
          : null;
        if (preloaded && win) {
          delete win.__PRELOADED_CATALOG_PROMISE__;
        }
        const preloadedRes = preloaded ? await preloaded : null;
        res = preloadedRes || await fetch(catalogUrl, {
          signal: controller.signal,
        });
      } finally {
        clearTimeout(timer);
        if (hedgeTimer !== null) {
          clearTimeout(hedgeTimer);
        }
      }

      if (reqSeq !== fetchSeqRef.current || !mountedRef.current) return; // Discard out-of-order response
      if (!res.ok) {
        const isRateLimited = res.status === 429;
        setSyncDiagnostics((prev) => ({
          ...prev,
          online: typeof navigator !== 'undefined' ? navigator.onLine : true,
          lastError: `HTTP ${res.status}`,
        }));
        if (productsLenRef.current === 0 && res.status !== 503 && !isRateLimited) {
          void fetchProductsFastPath();
        }
        scheduleRetryIfNeeded(
          isRateLimited
            ? 'Muitos pedidos neste momento. A aguardar alguns segundos para recarregar o catálogo...'
            : 'Não foi possível carregar o catálogo agora. Tente novamente.',
          isRateLimited ? 4500 : 0
        );
        return;
      }

      const data = await res.json();
      if (reqSeq !== fetchSeqRef.current || !mountedRef.current) return; // Discard out-of-order response

      // Treat degraded responses (KV/Redis hiccup) as transient failures and retry instead of showing an empty catalog
      if (data?.degraded === true) {
        setSyncDiagnostics((prev) => ({
          ...prev,
          online: typeof navigator !== 'undefined' ? navigator.onLine : true,
          dataSource: String(data?.dataSource || 'fallback-unavailable'),
          lastError: String(data?.error || 'Base de dados temporariamente indisponível.'),
        }));
        scheduleRetryIfNeeded('A base de dados está a recuperar. A tentar carregar os produtos...');
        return;
      }

      // If running on an ephemeral serverless container with no cloud DB configured
      // and the server only returned cold seed version 1, avoid wiping local admin edits.
      if (data.persistent === false && Number(data.version || 1) <= 1 && hasAdminSession) {
        try {
          await ensureLocalDbInitialized();
          const syncedOrPending = await localDb.syncQueue
            .filter((q) => q.entity !== 'order')
            .count();
          if (syncedOrPending > 0) {
            return;
          }
        } catch {
          // proceed safely
        }
      }

      // Skip if user just made a local admin mutation in the last 1.5s while it's in flight
      if (!forceFull && Date.now() - lastLocalMutationAtRef.current < 1500 && hasAdminSession) {
        return;
      }

      const incomingVer = Number(data.version || 0);
      const prevVer = serverCatalogVersionRef.current;

      // Strict monotonic protection: never let an older server snapshot overwrite a newer confirmed version
      if (incomingVer > 0 && prevVer > 0 && incomingVer < prevVer) {
        console.warn(
          `[CATALOG_SYNC] rejected_regressive_catalog incomingVersion=${incomingVer} currentVersion=${prevVer}`
        );
        return;
      }

      const incomingPersistent = Boolean(data.persistent);
      const incomingSource = String(data.dataSource || (incomingPersistent ? 'cloud' : 'server'));
      const incomingUpdatedTs = Date.parse(data.updatedAt || '');
      serverPersistentRef.current = incomingPersistent;
      serverStatusCheckedRef.current = true;
      serverDataSourceRef.current = incomingSource;
      if (Number.isFinite(incomingUpdatedTs)) {
        serverCatalogUpdatedAtRef.current = incomingUpdatedTs;
      }

      const nowIso = new Date().toISOString();

      // Avoid redundant re-renders and localStorage writes when version is unchanged
      if (!forceFull && incomingVer > 0 && incomingVer === prevVer && productsLenRef.current > 0) {
        setSyncDiagnostics({
          clientVersion: prevVer,
          serverVersion: incomingVer,
          lastSyncAt: nowIso,
          dataSource: incomingSource,
          persistent: incomingPersistent,
          online: true,
          lastError: null,
        });
        return;
      }

      retryAttemptRef.current = 0;
      clearScheduledRetry();
      serverCatalogVersionRef.current = incomingVer;
      isApplyingRemoteRef.current = true;
      try {
        const cleanProducts = sanitizeProductList(data.products);
        const versionAllowed =
          productsVersionRef.current === 0 || incomingVer >= productsVersionRef.current;
        const shouldApplyProducts =
          versionAllowed &&
          (cleanProducts.length > 0 || (incomingPersistent && incomingVer > 1));

        if (shouldApplyProducts) {
          if (incomingVer > 0) {
            productsVersionRef.current = incomingVer;
          }
          productsLenRef.current = cleanProducts.length;
          setProducts(cleanProducts);
          setHasLoadedCatalog(true);
          setIsCatalogLoading(false);
          setCatalogLoadError(null);
          saveProducts(cleanProducts);
          void saveCatalogEntityToLocalDb('products', cleanProducts).catch(() => {});
        } else if (
          productsLenRef.current === 0 &&
          cleanProducts.length === 0 &&
          !data?.degraded
        ) {
          // If server is non-persistent and empty, try Firestore immediately instead of waiting 3.5s
          if (!incomingPersistent && attachFirestoreFallbackRef.current) {
            attachFirestoreFallbackRef.current();
          }
          // Server responded cleanly with 0 products (avoid spinning forever for first-time visitors)
          setHasLoadedCatalog(true);
          setIsCatalogLoading(false);
          setCatalogLoadError(null);
        }
        if (Array.isArray(data.categories) && data.categories.length > 0) {
          setCategories(data.categories);
          saveCategories(data.categories);
          void saveCatalogEntityToLocalDb('categories', data.categories).catch(() => {});
        }
        if (Array.isArray(data.banners)) {
          setBanners(data.banners);
          saveBanners(data.banners);
          void saveCatalogEntityToLocalDb('banners', data.banners).catch(() => {});
        }
        if (Array.isArray(data.videos)) {
          setVideos(data.videos);
          saveVideos(data.videos);
          void saveCatalogEntityToLocalDb('videos', data.videos).catch(() => {});
        }
        if (Array.isArray(data.campaigns)) {
          setCampaigns(data.campaigns);
          saveCampaigns(data.campaigns);
          void saveCatalogEntityToLocalDb('campaigns', data.campaigns).catch(() => {});
        }
        if (Array.isArray(data.deliveryZones) && data.deliveryZones.length > 0) {
          setDeliveryZones(data.deliveryZones);
          saveDeliveryZones(data.deliveryZones);
          void saveCatalogEntityToLocalDb('deliveryZones', data.deliveryZones).catch(() => {});
        }
        if (data.customLogo !== undefined) {
          setCustomLogo(data.customLogo);
          if (data.customLogo) {
            updateStoredLogo(data.customLogo);
          } else {
            resetStoredLogo();
          }
        }
        if (Array.isArray(data.bankDetails) && data.bankDetails.length > 0) {
          setBankDetails(data.bankDetails);
          updateStoredBankDetails(data.bankDetails);
        }
      } finally {
        isApplyingRemoteRef.current = false;
      }

      if (incomingPersistent && firestoreUnsubRef.current) {
        firestoreUnsubRef.current();
        firestoreUnsubRef.current = null;
      }

      if (prevVer !== incomingVer) {
        console.info(
          `[CATALOG_SYNC] applied_remote prevVersion=${prevVer} newVersion=${incomingVer} source=${incomingSource} products=${Array.isArray(data.products) ? data.products.length : 0}`
        );
      }

      setSyncDiagnostics({
        clientVersion: incomingVer,
        serverVersion: incomingVer,
        lastSyncAt: nowIso,
        dataSource: incomingSource,
        persistent: incomingPersistent,
        online: true,
        lastError: null,
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Erro de rede';
      if (mountedRef.current) {
        setSyncDiagnostics((prev) => ({
          ...prev,
          online: typeof navigator !== 'undefined' ? navigator.onLine : false,
          lastError: msg,
        }));
      }
      if (productsLenRef.current === 0) {
        void fetchProductsFastPath();
      }
      scheduleRetryIfNeeded('A ligação demorou demasiado ao carregar os produtos. Toque para tentar novamente.');
      // Keep local resilient cache when offline
    } finally {
      if (reqSeq === fetchSeqRef.current) {
        syncingRef.current = false;
      }
    }
  }, [clearScheduledRetry, fetchProductsFastPath]);

  const retryCatalogSync = useCallback(() => {
    retryAttemptRef.current = 0;
    clearScheduledRetry();
    setCatalogLoadError(null);
    setIsCatalogLoading(productsLenRef.current === 0);
    void syncFromServer({ forceFull: true });
  }, [clearScheduledRetry, syncFromServer]);

  const refreshAll = useCallback(() => {
    setProducts(getStoredProducts());
    setBanners(getStoredBanners());
    setVideos(getStoredVideos());
    setCampaigns(getStoredCampaigns());
    setDeliveryZones(getStoredDeliveryZones());
    setCustomLogo(getStoredLogo());
    setBankDetails(getStoredBankDetails());
  }, []);

  useEffect(() => {
    mountedRef.current = true;
    // Guard against React Strict Mode double-mount firing two identical /api/catalog requests
    if (Date.now() - lastMountFetchAtRef.current > 2000) {
      lastMountFetchAtRef.current = Date.now();
      void syncFromServer({ forceFull: true });
    }
    // Initialize local IndexedDB & sync engine in background
    void ensureLocalDbInitialized().catch(() => {});
    initSyncEngine();

    let firestoreFallbackLoading = false;
    const attachFirestoreFallback = () => {
      if (
        firestoreUnsubRef.current ||
        firestoreFallbackLoading ||
        serverPersistentRef.current ||
        !mountedRef.current
      ) {
        return;
      }
      firestoreFallbackLoading = true;
      void loadFirebaseModule()
        .then(({ subscribeToFirestoreCatalog }) => {
          firestoreFallbackLoading = false;
          if (!mountedRef.current || serverPersistentRef.current || firestoreUnsubRef.current) {
            return;
          }
          firestoreUnsubRef.current = subscribeToFirestoreCatalog(async (remote) => {
        // Never allow Firestore to overwrite a persistent KV/Supabase catalog.
        if (!serverStatusCheckedRef.current || serverPersistentRef.current) {
          return;
        }
        try {
          await ensureLocalDbInitialized();
          const pendingCatalogCount = await localDb.syncQueue
            .where('status')
            .equals('PENDING')
            .filter((q) => q.entity !== 'order')
            .count();
          if (pendingCatalogCount > 0 || Date.now() - lastLocalMutationAtRef.current < 4000) {
            return;
          }
        } catch {
          // continue gracefully
        }

        if (Array.isArray(remote.products) && remote.products.length > 0) {
          const currentProducts = getStoredProducts();
          const currentMaxTs = Math.max(
            getMaxProductTimestamp(currentProducts),
            serverCatalogUpdatedAtRef.current
          );
          const remoteMaxTs = getMaxProductTimestamp(remote.products);
          const serverIsNewer =
            serverCatalogVersionRef.current > 1 &&
            remoteMaxTs > 0 &&
            currentMaxTs > remoteMaxTs;

          if (!serverIsNewer) {
            isApplyingRemoteRef.current = true;
            try {
              setProducts(remote.products);
              setHasLoadedCatalog(true);
              setIsCatalogLoading(false);
              setCatalogLoadError(null);
              saveProducts(remote.products);
              void saveCatalogEntityToLocalDb('products', remote.products).catch(() => {});
            } finally {
              isApplyingRemoteRef.current = false;
            }
          }
        }
        if (Array.isArray(remote.banners) && !serverPersistentRef.current) {
          setBanners(remote.banners);
          saveBanners(remote.banners);
          void saveCatalogEntityToLocalDb('banners', remote.banners).catch(() => {});
        }
        if (Array.isArray(remote.videos) && !serverPersistentRef.current) {
          setVideos(remote.videos);
          saveVideos(remote.videos);
          void saveCatalogEntityToLocalDb('videos', remote.videos).catch(() => {});
        }
        if (Array.isArray(remote.campaigns) && !serverPersistentRef.current) {
          setCampaigns(remote.campaigns);
          saveCampaigns(remote.campaigns);
          void saveCatalogEntityToLocalDb('campaigns', remote.campaigns).catch(() => {});
        }
        if (Array.isArray(remote.deliveryZones) && remote.deliveryZones.length > 0 && !serverPersistentRef.current) {
          setDeliveryZones(remote.deliveryZones);
          saveDeliveryZones(remote.deliveryZones);
          void saveCatalogEntityToLocalDb('deliveryZones', remote.deliveryZones).catch(() => {});
        }
        if (remote.customLogo !== undefined && !serverPersistentRef.current) {
          setCustomLogo(remote.customLogo);
          if (remote.customLogo) {
            updateStoredLogo(remote.customLogo);
          } else {
            resetStoredLogo();
          }
        }
        if (Array.isArray(remote.bankDetails) && remote.bankDetails.length > 0 && !serverPersistentRef.current) {
          setBankDetails(remote.bankDetails);
          updateStoredBankDetails(remote.bankDetails);
        }
          });
        })
        .catch(() => {
          firestoreFallbackLoading = false;
        });
    };

    attachFirestoreFallbackRef.current = attachFirestoreFallback;

    // Only attach Firestore listeners if the primary API hasn't confirmed a persistent backend
    const fallbackCheckTimer = window.setTimeout(() => {
      if (!serverPersistentRef.current) {
        attachFirestoreFallback();
      }
    }, 3500);

    const handleUpdate = () => {
      if (isApplyingRemoteRef.current) return;
      refreshAll();
    };
    const handleSyncCompleted = (ev: Event) => {
      const detail = (ev as CustomEvent<{ latestVersion?: number }>)?.detail;
      if (detail?.latestVersion && detail.latestVersion > serverCatalogVersionRef.current) {
        // Admin mutation confirmed on server: pull authoritative snapshot immediately
        void syncFromServer({ forceFull: true });
      } else {
        void syncFromServer({ forceFull: true });
      }
    };
    const handleFocusOrVisible = () => {
      if (typeof document !== 'undefined' && document.visibilityState !== 'visible') return;
      if (Date.now() - lastFocusFetchAtRef.current < FOCUS_REFETCH_COOLDOWN_MS) return;
      lastFocusFetchAtRef.current = Date.now();
      void syncFromServer();
    };
    const handleOnline = () => {
      retryAttemptRef.current = 0;
      clearScheduledRetry();
      setCatalogLoadError(null);
      setSyncDiagnostics((prev) => ({ ...prev, online: true }));
      void syncFromServer({ forceFull: true });
    };
    const handleOffline = () => {
      setSyncDiagnostics((prev) => ({ ...prev, online: false }));
    };

    window.addEventListener('semsaida:catalog_updated', handleUpdate);
    window.addEventListener('storage', handleUpdate);
    window.addEventListener('semsaida:sync_completed', handleSyncCompleted);
    window.addEventListener('focus', handleFocusOrVisible);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    document.addEventListener('visibilitychange', handleFocusOrVisible);

    // Lightweight version check every 45s while tab is visible (full catalog downloaded only on version change)
    const pollTimer = window.setInterval(() => {
      if (
        (typeof document === 'undefined' || document.visibilityState === 'visible') &&
        (typeof navigator === 'undefined' || navigator.onLine)
      ) {
        void syncFromServer();
      }
    }, POLL_INTERVAL_MS);

    return () => {
      mountedRef.current = false;
      clearScheduledRetry();
      window.clearTimeout(fallbackCheckTimer);
      if (firestoreUnsubRef.current) {
        firestoreUnsubRef.current();
        firestoreUnsubRef.current = null;
      }
      window.removeEventListener('semsaida:catalog_updated', handleUpdate);
      window.removeEventListener('storage', handleUpdate);
      window.removeEventListener('semsaida:sync_completed', handleSyncCompleted);
      window.removeEventListener('focus', handleFocusOrVisible);
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      document.removeEventListener('visibilitychange', handleFocusOrVisible);
      window.clearInterval(pollTimer);
    };
  }, [clearScheduledRetry, refreshAll, syncFromServer]);

  // Helper to persist locally immediately + mirror in IndexedDB + sync to Firestore + enqueue for resilient server sync
  const persistAndQueue = useCallback(
    <T>(
      table: CatalogCollectionName,
      updated: T[],
      syncOp: Parameters<typeof enqueueSyncOperation>[0]
    ) => {
      lastLocalMutationAtRef.current = Date.now();
      void saveCatalogEntityToLocalDb(table, updated);
      void enqueueSyncOperation(syncOp);
      if (syncOp.action === 'DELETE') {
        void loadFirebaseModule()
          .then((fb) => fb.deleteFirestoreCatalogItem(table, syncOp.entityId))
          .catch(() => {});
      } else if (syncOp.action === 'UPSERT' && syncOp.payload && typeof syncOp.payload === 'object') {
        void loadFirebaseModule()
          .then((fb) =>
            fb.upsertFirestoreCatalogItem(
              table,
              syncOp.entityId,
              syncOp.payload as Record<string, unknown>
            )
          )
          .catch(() => {});
      } else if (syncOp.action === 'UPDATE_PRICE') {
        const matched = (updated as Array<{ id?: string }>).find((item) => item?.id === syncOp.entityId);
        if (matched) {
          void loadFirebaseModule()
            .then((fb) =>
              fb.upsertFirestoreCatalogItem(
                table,
                syncOp.entityId,
                matched as Record<string, unknown>
              )
            )
            .catch(() => {});
        }
      }
    },
    []
  );

  // Ações de Produtos (Local-First + Fila Persistente de Sincronização)
  const handleAddProduct = useCallback(
    (newProduct: Product) => {
      const updated = storeAddProduct(newProduct);
      setProducts(updated);
      persistAndQueue('products', updated, {
        entity: 'product',
        action: 'UPSERT',
        entityId: newProduct.id,
        payload: newProduct,
      });
      return updated;
    },
    [persistAndQueue]
  );

  const handleUpdateProduct = useCallback(
    (product: Product) => {
      const updated = storeUpdateProduct(product);
      setProducts(updated);
      persistAndQueue('products', updated, {
        entity: 'product',
        action: 'UPSERT',
        entityId: product.id,
        payload: product,
      });
      return updated;
    },
    [persistAndQueue]
  );

  const handleDeleteProduct = useCallback(
    (productId: string) => {
      const updated = storeDeleteProduct(productId);
      setProducts(updated);
      persistAndQueue('products', updated, {
        entity: 'product',
        action: 'DELETE',
        entityId: productId,
        payload: { id: productId },
      });
      return updated;
    },
    [persistAndQueue]
  );

  const handleUpdatePrice = useCallback(
    (productId: string, newCurrentPrice: number, newOriginalPrice?: number) => {
      const updated = storeUpdatePrice(productId, newCurrentPrice, newOriginalPrice);
      setProducts(updated);
      persistAndQueue('products', updated, {
        entity: 'product',
        action: 'UPDATE_PRICE',
        entityId: productId,
        payload: { currentPrice: newCurrentPrice, originalPrice: newOriginalPrice },
      });
      return updated;
    },
    [persistAndQueue]
  );

  const handleResetCatalog = useCallback(() => {
    const updated = storeResetCatalog();
    setProducts(updated);
    persistAndQueue('products', updated, {
      entity: 'product',
      action: 'RESET',
      entityId: 'catalog',
      payload: {},
    });
    return updated;
  }, [persistAndQueue]);

  // Ações de Banners de Publicidade
  const handleAddBanner = useCallback(
    (banner: AdBanner) => {
      const updated = storeAddBanner(banner);
      setBanners(updated);
      persistAndQueue('banners', updated, {
        entity: 'banner',
        action: 'UPSERT',
        entityId: banner.id,
        payload: banner,
      });
      return updated;
    },
    [persistAndQueue]
  );

  const handleUpdateBanner = useCallback(
    (banner: AdBanner) => {
      const updated = storeUpdateBanner(banner);
      setBanners(updated);
      persistAndQueue('banners', updated, {
        entity: 'banner',
        action: 'UPSERT',
        entityId: banner.id,
        payload: banner,
      });
      return updated;
    },
    [persistAndQueue]
  );

  const handleDeleteBanner = useCallback(
    (bannerId: string) => {
      const updated = storeDeleteBanner(bannerId);
      setBanners(updated);
      persistAndQueue('banners', updated, {
        entity: 'banner',
        action: 'DELETE',
        entityId: bannerId,
        payload: { id: bannerId },
      });
      return updated;
    },
    [persistAndQueue]
  );

  // Ações de Vídeos
  const handleAddVideo = useCallback(
    (video: PromoVideo) => {
      const updated = storeAddVideo(video);
      setVideos(updated);
      persistAndQueue('videos', updated, {
        entity: 'video',
        action: 'UPSERT',
        entityId: video.id,
        payload: video,
      });
      return updated;
    },
    [persistAndQueue]
  );

  const handleUpdateVideo = useCallback(
    (video: PromoVideo) => {
      const updated = storeUpdateVideo(video);
      setVideos(updated);
      persistAndQueue('videos', updated, {
        entity: 'video',
        action: 'UPSERT',
        entityId: video.id,
        payload: video,
      });
      return updated;
    },
    [persistAndQueue]
  );

  const handleDeleteVideo = useCallback(
    (videoId: string) => {
      const updated = storeDeleteVideo(videoId);
      setVideos(updated);
      persistAndQueue('videos', updated, {
        entity: 'video',
        action: 'DELETE',
        entityId: videoId,
        payload: { id: videoId },
      });
      return updated;
    },
    [persistAndQueue]
  );

  // Ações de Categorias da Loja (acessível a Gestor Júnior e Master Admin para criar/editar)
  const handleAddCategory = useCallback((category: CategoryInfo) => {
    const updated = storeAddCategory(category);
    setCategories(updated);
    lastLocalMutationAtRef.current = Date.now();
    void saveCatalogEntityToLocalDb('categories', updated);
    void enqueueSyncOperation({
      entity: 'category',
      action: 'UPSERT',
      entityId: category.id,
      payload: category,
    });
    return updated;
  }, []);

  const handleUpdateCategory = useCallback((category: CategoryInfo) => {
    const updated = storeUpdateCategory(category);
    setCategories(updated);
    lastLocalMutationAtRef.current = Date.now();
    void saveCatalogEntityToLocalDb('categories', updated);
    void enqueueSyncOperation({
      entity: 'category',
      action: 'UPSERT',
      entityId: category.id,
      payload: category,
    });
    return updated;
  }, []);

  const handleDeleteCategory = useCallback((categoryId: string) => {
    const updated = storeDeleteCategory(categoryId);
    setCategories(updated);
    lastLocalMutationAtRef.current = Date.now();
    void saveCatalogEntityToLocalDb('categories', updated);
    void enqueueSyncOperation({
      entity: 'category',
      action: 'DELETE',
      entityId: categoryId,
      payload: { id: categoryId },
    });
    return updated;
  }, []);

  // Ações de Campanhas, Promoções & Épocas Festivas
  const handleAddCampaign = useCallback(
    (campaign: Campaign) => {
      const updated = storeAddCampaign(campaign);
      setCampaigns(updated);
      persistAndQueue('campaigns', updated, {
        entity: 'campaign',
        action: 'UPSERT',
        entityId: campaign.id,
        payload: campaign,
      });
      return updated;
    },
    [persistAndQueue]
  );

  const handleUpdateCampaign = useCallback(
    (campaign: Campaign) => {
      const updated = storeUpdateCampaign(campaign);
      setCampaigns(updated);
      persistAndQueue('campaigns', updated, {
        entity: 'campaign',
        action: 'UPSERT',
        entityId: campaign.id,
        payload: campaign,
      });
      return updated;
    },
    [persistAndQueue]
  );

  const handleDeleteCampaign = useCallback(
    (campaignId: string) => {
      const updated = storeDeleteCampaign(campaignId);
      setCampaigns(updated);
      persistAndQueue('campaigns', updated, {
        entity: 'campaign',
        action: 'DELETE',
        entityId: campaignId,
        payload: { id: campaignId },
      });
      return updated;
    },
    [persistAndQueue]
  );

  // Ações de Zonas e Preços de Entrega
  const handleAddDeliveryZone = useCallback(
    (zone: DeliveryZone) => {
      const updated = storeAddDeliveryZone(zone);
      setDeliveryZones(updated);
      persistAndQueue('deliveryZones', updated, {
        entity: 'deliveryZone',
        action: 'UPSERT',
        entityId: zone.id,
        payload: zone,
      });
      return updated;
    },
    [persistAndQueue]
  );

  const handleUpdateDeliveryZone = useCallback(
    (zone: DeliveryZone) => {
      const updated = storeUpdateDeliveryZone(zone);
      setDeliveryZones(updated);
      persistAndQueue('deliveryZones', updated, {
        entity: 'deliveryZone',
        action: 'UPSERT',
        entityId: zone.id,
        payload: zone,
      });
      return updated;
    },
    [persistAndQueue]
  );

  const handleUpdateDeliveryZoneFee = useCallback(
    (zoneId: string, newFee: number, newTime?: string) => {
      const updated = storeUpdateDeliveryZoneFee(zoneId, newFee, newTime);
      setDeliveryZones(updated);
      const target = updated.find((z) => z.id === zoneId);
      if (target) {
        persistAndQueue('deliveryZones', updated, {
          entity: 'deliveryZone',
          action: 'UPSERT',
          entityId: zoneId,
          payload: target,
        });
      }
      return updated;
    },
    [persistAndQueue]
  );

  const handleToggleDeliveryZoneStatus = useCallback(
    (zoneId: string) => {
      const updated = storeToggleDeliveryZoneStatus(zoneId);
      setDeliveryZones(updated);
      const target = updated.find((z) => z.id === zoneId);
      if (target) {
        persistAndQueue('deliveryZones', updated, {
          entity: 'deliveryZone',
          action: 'UPSERT',
          entityId: zoneId,
          payload: target,
        });
      }
      return updated;
    },
    [persistAndQueue]
  );

  const handleDeleteDeliveryZone = useCallback(
    (zoneId: string) => {
      const updated = storeDeleteDeliveryZone(zoneId);
      setDeliveryZones(updated);
      persistAndQueue('deliveryZones', updated, {
        entity: 'deliveryZone',
        action: 'DELETE',
        entityId: zoneId,
        payload: { id: zoneId },
      });
      return updated;
    },
    [persistAndQueue]
  );

  const handleResetDeliveryZones = useCallback(() => {
    const updated = storeResetDeliveryZones();
    setDeliveryZones(updated);
    persistAndQueue('deliveryZones', updated, {
      entity: 'deliveryZone',
      action: 'RESET',
      entityId: 'deliveryZones',
      payload: {},
    });
    return updated;
  }, [persistAndQueue]);

  const handleUpdateLogo = useCallback((logoDataUrl: string) => {
    updateStoredLogo(logoDataUrl);
    setCustomLogo(logoDataUrl);
    void localDb.settings.put({
      key: 'customLogo',
      value: logoDataUrl,
      updatedAt: new Date().toISOString(),
    });
    void enqueueSyncOperation({
      entity: 'logo',
      action: 'UPSERT',
      entityId: 'store-logo',
      payload: { logoUrl: logoDataUrl },
    });
    void loadFirebaseModule().then((fb) => fb.saveLogoToFirestore(logoDataUrl)).catch(() => {});
  }, []);

  const handleResetLogo = useCallback(() => {
    resetStoredLogo();
    setCustomLogo(null);
    void localDb.settings.delete('customLogo');
    void enqueueSyncOperation({
      entity: 'logo',
      action: 'UPSERT',
      entityId: 'store-logo',
      payload: { logoUrl: null },
    });
    void loadFirebaseModule().then((fb) => fb.saveLogoToFirestore(null)).catch(() => {});
  }, []);

  const handleUpdateBankDetails = useCallback((details: BankAccountDetails[]) => {
    lastLocalMutationAtRef.current = Date.now();
    updateStoredBankDetails(details);
    setBankDetails(details);
    void localDb.settings.put({
      key: 'bankDetails',
      value: JSON.stringify(details),
      updatedAt: new Date().toISOString(),
    });
    void enqueueSyncOperation({
      entity: 'bankDetails',
      action: 'UPSERT',
      entityId: 'bank-details',
      payload: { bankDetails: details },
    });
    void loadFirebaseModule().then((fb) => fb.saveBankDetailsToFirestore(details)).catch(() => {});
  }, []);

  const handleResetBankDetails = useCallback(() => {
    lastLocalMutationAtRef.current = Date.now();
    resetStoredBankDetails();
    const defaults = STORE_CONFIG.bankDetails || [];
    setBankDetails(defaults);
    void localDb.settings.delete('bankDetails');
    void enqueueSyncOperation({
      entity: 'bankDetails',
      action: 'UPSERT',
      entityId: 'bank-details',
      payload: { bankDetails: defaults },
    });
    void loadFirebaseModule().then((fb) => fb.saveBankDetailsToFirestore(defaults)).catch(() => {});
  }, []);

  return {
    products,
    categories,
    banners,
    videos,
    campaigns,
    deliveryZones,
    customLogo,
    bankDetails,
    hasLoadedCatalog,
    isCatalogLoading,
    catalogLoadError,
    syncDiagnostics,
    refreshAll,
    syncFromServer,
    retryCatalogSync,
    addProduct: handleAddProduct,
    updateProduct: handleUpdateProduct,
    deleteProduct: handleDeleteProduct,
    updatePrice: handleUpdatePrice,
    resetCatalog: handleResetCatalog,
    resetToFactory: handleResetCatalog,
    addCategory: handleAddCategory,
    updateCategory: handleUpdateCategory,
    deleteCategory: handleDeleteCategory,
    addBanner: handleAddBanner,
    updateBanner: handleUpdateBanner,
    deleteBanner: handleDeleteBanner,
    addVideo: handleAddVideo,
    updateVideo: handleUpdateVideo,
    deleteVideo: handleDeleteVideo,
    addCampaign: handleAddCampaign,
    updateCampaign: handleUpdateCampaign,
    deleteCampaign: handleDeleteCampaign,
    addDeliveryZone: handleAddDeliveryZone,
    updateDeliveryZone: handleUpdateDeliveryZone,
    updateDeliveryZoneFee: handleUpdateDeliveryZoneFee,
    toggleDeliveryZoneStatus: handleToggleDeliveryZoneStatus,
    deleteDeliveryZone: handleDeleteDeliveryZone,
    resetDeliveryZones: handleResetDeliveryZones,
    updateLogo: handleUpdateLogo,
    resetLogo: handleResetLogo,
    updateBankDetails: handleUpdateBankDetails,
    resetBankDetails: handleResetBankDetails,
  };
}
