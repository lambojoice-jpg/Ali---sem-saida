import { useState, useEffect, useCallback, useRef } from 'react';
import { AdBanner, BankAccountDetails, Campaign, DeliveryZone, Product, PromoVideo } from '../types';
import { STORE_CONFIG } from '../config/storeConfig';
import {
  getStoredProducts,
  getStoredBanners,
  getStoredVideos,
  getStoredCampaigns,
  getStoredDeliveryZones,
  saveProducts,
  saveBanners,
  saveVideos,
  saveCampaigns,
  saveDeliveryZones,
  addProduct as storeAddProduct,
  updateProduct as storeUpdateProduct,
  deleteProduct as storeDeleteProduct,
  updateProductPrice as storeUpdatePrice,
  resetCatalogToDefault as storeResetCatalog,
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
import {
  deleteFirestoreCatalogItem,
  saveLogoToFirestore,
  saveBankDetailsToFirestore,
  subscribeToFirestoreCatalog,
  upsertFirestoreCatalogItem,
  type CatalogCollectionName,
} from '../lib/firebase';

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

export function useCatalogManagement() {
  const [products, setProducts] = useState<Product[]>(() => getStoredProducts());
  const [banners, setBanners] = useState<AdBanner[]>(() => getStoredBanners());
  const [videos, setVideos] = useState<PromoVideo[]>(() => getStoredVideos());
  const [campaigns, setCampaigns] = useState<Campaign[]>(() => getStoredCampaigns());
  const [deliveryZones, setDeliveryZones] = useState<DeliveryZone[]>(() => getStoredDeliveryZones());
  const [customLogo, setCustomLogo] = useState<string | null>(() => getStoredLogo());
  const [bankDetails, setBankDetails] = useState<BankAccountDetails[]>(() => getStoredBankDetails());

  const serverCatalogVersionRef = useRef<number>(0);
  const serverCatalogUpdatedAtRef = useRef<number>(0);
  const serverPersistentRef = useRef<boolean>(false);
  const lastLocalMutationAtRef = useRef<number>(0);
  const syncingRef = useRef<boolean>(false);

  // Sync live catalog from server so every visitor across the domain sees admin updates
  // Uses cache: 'no-store' to bypass stale browser/CDN edge caches and preserves pending admin edits
  const syncFromServer = useCallback(async () => {
    if (syncingRef.current) return;
    if (typeof navigator !== 'undefined' && !navigator.onLine) return;
    syncingRef.current = true;
    try {
      await ensureLocalDbInitialized();
      const hasAdminSession = Boolean(getAdminAuthHeaders().Authorization);
      if (hasAdminSession) {
        const pendingCount = await localDb.syncQueue
          .where('status')
          .equals('PENDING')
          .filter((q) => q.entity !== 'order')
          .count();
        if (pendingCount > 0) {
          // Keep admin's unsynced local edits intact until queued mutations finish syncing
          return;
        }
      }

      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 10000);
      let res: Response;
      try {
        res = await fetch('/api/catalog', {
          signal: controller.signal,
          cache: 'no-store',
          headers: {
            'Cache-Control': 'no-cache, no-store',
            Pragma: 'no-cache',
          },
        });
      } finally {
        clearTimeout(timer);
      }
      if (!res.ok) return;
      const data = await res.json();

      // If running on an ephemeral serverless container with no cloud DB configured
      // and the server only returned cold seed version 1, avoid wiping local admin edits.
      if (data.persistent === false && Number(data.version || 1) <= 1) {
        const syncedOrPending = await localDb.syncQueue
          .filter((q) => q.entity !== 'order')
          .count();
        if (syncedOrPending > 0) {
          return;
        }
      }

      // Skip if user just made a local admin mutation in the last 1.5s while it's in flight
      if (Date.now() - lastLocalMutationAtRef.current < 1500 && hasAdminSession) {
        return;
      }

      const incomingVer = Number(data.version || 0);
      const incomingUpdatedTs = Date.parse(data.updatedAt || '');
      serverCatalogVersionRef.current = incomingVer;
      serverPersistentRef.current = Boolean(data.persistent);
      if (Number.isFinite(incomingUpdatedTs)) {
        serverCatalogUpdatedAtRef.current = incomingUpdatedTs;
      }

      if (Array.isArray(data.products) && data.products.length > 0) {
        setProducts(data.products);
        saveProducts(data.products);
        void saveCatalogEntityToLocalDb('products', data.products);
      }
      if (Array.isArray(data.banners)) {
        setBanners(data.banners);
        saveBanners(data.banners);
        void saveCatalogEntityToLocalDb('banners', data.banners);
      }
      if (Array.isArray(data.videos)) {
        setVideos(data.videos);
        saveVideos(data.videos);
        void saveCatalogEntityToLocalDb('videos', data.videos);
      }
      if (Array.isArray(data.campaigns)) {
        setCampaigns(data.campaigns);
        saveCampaigns(data.campaigns);
        void saveCatalogEntityToLocalDb('campaigns', data.campaigns);
      }
      if (Array.isArray(data.deliveryZones) && data.deliveryZones.length > 0) {
        setDeliveryZones(data.deliveryZones);
        saveDeliveryZones(data.deliveryZones);
        void saveCatalogEntityToLocalDb('deliveryZones', data.deliveryZones);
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
    } catch {
      // Keep local resilient cache when offline
    } finally {
      syncingRef.current = false;
    }
  }, []);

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
    initSyncEngine();
    void ensureLocalDbInitialized().then(() => {
      void syncFromServer();
    });

    const unsubscribeFirestore = subscribeToFirestoreCatalog(async (remote) => {
      // Never allow an older Firestore snapshot to overwrite pending local admin edits
      // or a newer persistent server catalog snapshot (e.g. edited without Firebase Auth)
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
        const serverIsAuthoritativeAndNewer =
          (serverPersistentRef.current || serverCatalogVersionRef.current > 1) &&
          remoteMaxTs > 0 &&
          currentMaxTs > remoteMaxTs;

        if (!serverIsAuthoritativeAndNewer) {
          setProducts(remote.products);
          saveProducts(remote.products);
          void saveCatalogEntityToLocalDb('products', remote.products);
        }
      }
      if (Array.isArray(remote.banners) && !serverPersistentRef.current) {
        setBanners(remote.banners);
        saveBanners(remote.banners);
        void saveCatalogEntityToLocalDb('banners', remote.banners);
      }
      if (Array.isArray(remote.videos) && !serverPersistentRef.current) {
        setVideos(remote.videos);
        saveVideos(remote.videos);
        void saveCatalogEntityToLocalDb('videos', remote.videos);
      }
      if (Array.isArray(remote.campaigns) && !serverPersistentRef.current) {
        setCampaigns(remote.campaigns);
        saveCampaigns(remote.campaigns);
        void saveCatalogEntityToLocalDb('campaigns', remote.campaigns);
      }
      if (Array.isArray(remote.deliveryZones) && remote.deliveryZones.length > 0 && !serverPersistentRef.current) {
        setDeliveryZones(remote.deliveryZones);
        saveDeliveryZones(remote.deliveryZones);
        void saveCatalogEntityToLocalDb('deliveryZones', remote.deliveryZones);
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

    const handleUpdate = () => {
      refreshAll();
    };
    const handleSyncCompleted = () => {
      void syncFromServer();
    };
    const handleFocusOrVisible = () => {
      if (typeof document === 'undefined' || document.visibilityState === 'visible') {
        void syncFromServer();
      }
    };

    window.addEventListener('semsaida:catalog_updated', handleUpdate);
    window.addEventListener('storage', handleUpdate);
    window.addEventListener('semsaida:sync_completed', handleSyncCompleted);
    window.addEventListener('focus', handleFocusOrVisible);
    document.addEventListener('visibilitychange', handleFocusOrVisible);

    // Gentle periodic revalidation every 25s while tab is visible so visitors see admin updates quickly
    const pollTimer = window.setInterval(() => {
      if (typeof document !== 'undefined' && document.visibilityState === 'visible') {
        void syncFromServer();
      }
    }, 25000);

    return () => {
      unsubscribeFirestore();
      window.removeEventListener('semsaida:catalog_updated', handleUpdate);
      window.removeEventListener('storage', handleUpdate);
      window.removeEventListener('semsaida:sync_completed', handleSyncCompleted);
      window.removeEventListener('focus', handleFocusOrVisible);
      document.removeEventListener('visibilitychange', handleFocusOrVisible);
      window.clearInterval(pollTimer);
    };
  }, [refreshAll, syncFromServer]);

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
        void deleteFirestoreCatalogItem(table, syncOp.entityId).catch(() => {});
      } else if (syncOp.action === 'UPSERT' && syncOp.payload && typeof syncOp.payload === 'object') {
        void upsertFirestoreCatalogItem(
          table,
          syncOp.entityId,
          syncOp.payload as Record<string, unknown>
        ).catch(() => {});
      } else if (syncOp.action === 'UPDATE_PRICE') {
        const matched = (updated as Array<{ id?: string }>).find((item) => item?.id === syncOp.entityId);
        if (matched) {
          void upsertFirestoreCatalogItem(
            table,
            syncOp.entityId,
            matched as Record<string, unknown>
          ).catch(() => {});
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
    void saveLogoToFirestore(logoDataUrl).catch(() => {});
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
    void saveLogoToFirestore(null).catch(() => {});
  }, []);

  const handleUpdateBankDetails = useCallback((details: BankAccountDetails[]) => {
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
    void saveBankDetailsToFirestore(details).catch(() => {});
    fetch('/api/admin/bank-details', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...getAdminAuthHeaders(),
      },
      body: JSON.stringify({ bankDetails: details }),
    }).catch(() => {});
  }, []);

  const handleResetBankDetails = useCallback(() => {
    resetStoredBankDetails();
    const defaults = STORE_CONFIG.bankDetails || [];
    setBankDetails(defaults);
    void localDb.settings.delete('bankDetails');
    void saveBankDetailsToFirestore(defaults).catch(() => {});
    fetch('/api/admin/bank-details', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...getAdminAuthHeaders(),
      },
      body: JSON.stringify({ bankDetails: defaults }),
    }).catch(() => {});
  }, []);

  return {
    products,
    banners,
    videos,
    campaigns,
    deliveryZones,
    customLogo,
    bankDetails,
    refreshAll,
    syncFromServer,
    addProduct: handleAddProduct,
    updateProduct: handleUpdateProduct,
    deleteProduct: handleDeleteProduct,
    updatePrice: handleUpdatePrice,
    resetCatalog: handleResetCatalog,
    resetToFactory: handleResetCatalog,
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
