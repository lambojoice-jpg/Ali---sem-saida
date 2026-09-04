import { useState, useEffect, useCallback } from 'react';
import { AdBanner, DeliveryZone, Product, PromoVideo } from '../types';
import {
  getStoredProducts,
  getStoredBanners,
  getStoredVideos,
  getStoredDeliveryZones,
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
  addDeliveryZone as storeAddDeliveryZone,
  updateDeliveryZone as storeUpdateDeliveryZone,
  updateDeliveryZoneFee as storeUpdateDeliveryZoneFee,
  toggleDeliveryZoneStatus as storeToggleDeliveryZoneStatus,
  deleteDeliveryZone as storeDeleteDeliveryZone,
  resetDeliveryZonesToDefault as storeResetDeliveryZones,
  getStoredLogo,
  updateStoredLogo,
  resetStoredLogo,
} from '../lib/productsStore';

export function useCatalogManagement() {
  const [products, setProducts] = useState<Product[]>(() => getStoredProducts());
  const [banners, setBanners] = useState<AdBanner[]>(() => getStoredBanners());
  const [videos, setVideos] = useState<PromoVideo[]>(() => getStoredVideos());
  const [deliveryZones, setDeliveryZones] = useState<DeliveryZone[]>(() => getStoredDeliveryZones());
  const [customLogo, setCustomLogo] = useState<string | null>(() => getStoredLogo());

  const refreshAll = useCallback(() => {
    setProducts(getStoredProducts());
    setBanners(getStoredBanners());
    setVideos(getStoredVideos());
    setDeliveryZones(getStoredDeliveryZones());
    setCustomLogo(getStoredLogo());
  }, []);

  useEffect(() => {
    const handleUpdate = () => {
      refreshAll();
    };
    window.addEventListener('semsaida:catalog_updated', handleUpdate);
    window.addEventListener('storage', handleUpdate);
    return () => {
      window.removeEventListener('semsaida:catalog_updated', handleUpdate);
      window.removeEventListener('storage', handleUpdate);
    };
  }, [refreshAll]);

  // Ações de Produtos
  const handleAddProduct = useCallback((newProduct: Product) => {
    const updated = storeAddProduct(newProduct);
    setProducts(updated);
    return updated;
  }, []);

  const handleUpdateProduct = useCallback((product: Product) => {
    const updated = storeUpdateProduct(product);
    setProducts(updated);
    return updated;
  }, []);

  const handleDeleteProduct = useCallback((productId: string) => {
    const updated = storeDeleteProduct(productId);
    setProducts(updated);
    return updated;
  }, []);

  const handleUpdatePrice = useCallback(
    (productId: string, newCurrentPrice: number, newOriginalPrice?: number) => {
      const updated = storeUpdatePrice(productId, newCurrentPrice, newOriginalPrice);
      setProducts(updated);
      return updated;
    },
    []
  );

  const handleResetCatalog = useCallback(() => {
    const updated = storeResetCatalog();
    setProducts(updated);
    return updated;
  }, []);

  // Ações de Banners de Publicidade
  const handleAddBanner = useCallback((banner: AdBanner) => {
    const updated = storeAddBanner(banner);
    setBanners(updated);
    return updated;
  }, []);

  const handleUpdateBanner = useCallback((banner: AdBanner) => {
    const updated = storeUpdateBanner(banner);
    setBanners(updated);
    return updated;
  }, []);

  const handleDeleteBanner = useCallback((bannerId: string) => {
    const updated = storeDeleteBanner(bannerId);
    setBanners(updated);
    return updated;
  }, []);

  // Ações de Vídeos
  const handleAddVideo = useCallback((video: PromoVideo) => {
    const updated = storeAddVideo(video);
    setVideos(updated);
    return updated;
  }, []);

  const handleUpdateVideo = useCallback((video: PromoVideo) => {
    const updated = storeUpdateVideo(video);
    setVideos(updated);
    return updated;
  }, []);

  const handleDeleteVideo = useCallback((videoId: string) => {
    const updated = storeDeleteVideo(videoId);
    setVideos(updated);
    return updated;
  }, []);

  // Ações de Zonas e Preços de Entrega
  const handleAddDeliveryZone = useCallback((zone: DeliveryZone) => {
    const updated = storeAddDeliveryZone(zone);
    setDeliveryZones(updated);
    return updated;
  }, []);

  const handleUpdateDeliveryZone = useCallback((zone: DeliveryZone) => {
    const updated = storeUpdateDeliveryZone(zone);
    setDeliveryZones(updated);
    return updated;
  }, []);

  const handleUpdateDeliveryZoneFee = useCallback((zoneId: string, newFee: number, newTime?: string) => {
    const updated = storeUpdateDeliveryZoneFee(zoneId, newFee, newTime);
    setDeliveryZones(updated);
    return updated;
  }, []);

  const handleToggleDeliveryZoneStatus = useCallback((zoneId: string) => {
    const updated = storeToggleDeliveryZoneStatus(zoneId);
    setDeliveryZones(updated);
    return updated;
  }, []);

  const handleDeleteDeliveryZone = useCallback((zoneId: string) => {
    const updated = storeDeleteDeliveryZone(zoneId);
    setDeliveryZones(updated);
    return updated;
  }, []);

  const handleResetDeliveryZones = useCallback(() => {
    const updated = storeResetDeliveryZones();
    setDeliveryZones(updated);
    return updated;
  }, []);

  const handleUpdateLogo = useCallback((logoDataUrl: string) => {
    updateStoredLogo(logoDataUrl);
    setCustomLogo(logoDataUrl);
  }, []);

  const handleResetLogo = useCallback(() => {
    resetStoredLogo();
    setCustomLogo(null);
  }, []);

  return {
    products,
    banners,
    videos,
    deliveryZones,
    customLogo,
    refreshAll,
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
    addDeliveryZone: handleAddDeliveryZone,
    updateDeliveryZone: handleUpdateDeliveryZone,
    updateDeliveryZoneFee: handleUpdateDeliveryZoneFee,
    toggleDeliveryZoneStatus: handleToggleDeliveryZoneStatus,
    deleteDeliveryZone: handleDeleteDeliveryZone,
    resetDeliveryZones: handleResetDeliveryZones,
    updateLogo: handleUpdateLogo,
    resetLogo: handleResetLogo,
  };
}
