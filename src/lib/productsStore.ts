// Gestão Centralizada de Produtos, Preços, Banners de Publicidade e Vídeos
// Permite que o administrador (aliancadedeuslambo@gmail.com) adicione, edite e remova dados com persistência local

import { AdBanner, DeliveryZone, Product, PromoVideo } from '../types';
import { PRODUCTS_CATALOG } from '../data/catalog';
import { INITIAL_DELIVERY_ZONES } from '../config/storeConfig';

const STORAGE_KEY_PRODUCTS = 'semsaida_catalog_products_v3';
const STORAGE_KEY_BANNERS = 'semsaida_catalog_banners_v3';
const STORAGE_KEY_VIDEOS = 'semsaida_catalog_videos_v3';
const STORAGE_KEY_DELIVERY = 'semsaida_delivery_zones_v3';
const STORAGE_KEY_LOGO = 'semsaida_store_logo_v1';
const EVENT_CATALOG_UPDATED = 'semsaida:catalog_updated';
export const EVENT_LOGO_UPDATED = 'semsaida:logo_updated';

// Banners promocionais padrão da loja Sem Saída
export const INITIAL_AD_BANNERS: AdBanner[] = [
  {
    id: 'banner-super-saldo',
    title: 'Super Saldo Sem Saída: Eletrodomésticos & Utensílios',
    subtitle: 'Fogões, geleiras, air fryers e faqueiros com até 30% de desconto em Luanda',
    badgeText: 'OFERTAS DA SEMANA',
    buttonText: 'Ver Ofertas',
    imageUrl: 'https://images.unsplash.com/photo-1556911220-e15b29be8c8f?w=1200&q=80',
    categoryTarget: 'eletrodomesticos',
    bgGradient: 'from-[#70375E] via-[#5D2C4E] to-[#451B38]',
    isActive: true,
    order: 1,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'banner-volta-aulas',
    title: 'Volta às Aulas & Escritório Completo',
    subtitle: 'Mochilas ortopédicas, cadernos A4, calculadoras e arquivo para empresas',
    badgeText: 'ESPECIAL ESTUDANTE',
    buttonText: 'Explorar Materiais',
    imageUrl: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=1200&q=80',
    categoryTarget: 'material-escolar',
    bgGradient: 'from-[#1E3A8A] via-[#1E40AF] to-[#3B82F6]',
    isActive: true,
    order: 2,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'banner-organizacao',
    title: 'Casa Organizada: Plásticos & Variedades',
    subtitle: 'Caixas com travas herméticas, gaveteiros e cestos reforçados para o dia a dia',
    badgeText: 'ORGANIZAÇÃO & CASA',
    buttonText: 'Conferir Linha',
    imageUrl: 'https://images.unsplash.com/photo-1584992236310-6edddc08acff?w=1200&q=80',
    categoryTarget: 'plasticos',
    bgGradient: 'from-[#065F46] via-[#047857] to-[#10B981]',
    isActive: true,
    order: 3,
    createdAt: new Date().toISOString(),
  },
];

// Vídeos e Reels promocionais de demonstração dos materiais e da loja
export const INITIAL_PROMO_VIDEOS: PromoVideo[] = [
  {
    id: 'video-loja-apresentacao',
    title: 'Visita à Loja Sem Saída: Morro Bento & São Paulo',
    description: 'Conheça o nosso stock presencial de eletrodomésticos, material escolar e plásticos em Luanda.',
    videoUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    thumbnailUrl: 'https://images.unsplash.com/photo-1555421689-491a97ff2040?w=800&q=80',
    isActive: true,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'video-airfryer-demo',
    title: 'Demonstração: Air Fryer Digital 6.5L Sem Óleo',
    description: 'Aprenda a regular a temperatura na voltagem 220V e preparar alimentos sequinhos e rápidos.',
    videoUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    thumbnailUrl: 'https://images.unsplash.com/photo-1585515320310-259814833e62?w=800&q=80',
    category: 'eletrodomesticos',
    productId: 'prod-airfryer-digital-6l',
    isActive: true,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'video-caixa-plastica',
    title: 'Organização Prática com Caixas Herméticas 45L',
    description: 'Dicas para proteger roupas, livros e documentos da humidade e poeira com travas reforçadas.',
    videoUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    thumbnailUrl: 'https://images.unsplash.com/photo-1584992236310-6edddc08acff?w=800&q=80',
    category: 'plasticos',
    productId: 'prod-caixa-organizadora-45l',
    isActive: true,
    createdAt: new Date().toISOString(),
  },
];

/**
 * Dispara evento para sincronizar múltiplos componentes no browser
 */
function notifyCatalogUpdated() {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(EVENT_CATALOG_UPDATED));
  }
}

/* ========================================================
   PRODUTOS
   ======================================================== */

export function getStoredProducts(): Product[] {
  if (typeof window === 'undefined') return PRODUCTS_CATALOG;
  try {
    const raw = localStorage.getItem(STORAGE_KEY_PRODUCTS);
    if (!raw) {
      localStorage.setItem(STORAGE_KEY_PRODUCTS, JSON.stringify(PRODUCTS_CATALOG));
      return PRODUCTS_CATALOG;
    }
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed;
    }
    return PRODUCTS_CATALOG;
  } catch (err) {
    console.warn('Erro ao carregar catálogo do localStorage:', err);
    return PRODUCTS_CATALOG;
  }
}

export function saveProducts(products: Product[]): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEY_PRODUCTS, JSON.stringify(products));
    notifyCatalogUpdated();
  } catch (err) {
    console.error('Erro ao guardar produtos:', err);
  }
}

export function addProduct(newProduct: Product): Product[] {
  const current = getStoredProducts();
  // Coloca o novo produto no topo da lista
  const updated = [newProduct, ...current.filter((p) => p.id !== newProduct.id)];
  saveProducts(updated);
  return updated;
}

export function updateProduct(updatedProduct: Product): Product[] {
  const current = getStoredProducts();
  const updated = current.map((p) => (p.id === updatedProduct.id ? updatedProduct : p));
  saveProducts(updated);
  return updated;
}

export function deleteProduct(productId: string): Product[] {
  const current = getStoredProducts();
  const updated = current.filter((p) => p.id !== productId);
  saveProducts(updated);
  return updated;
}

export function updateProductPrice(
  productId: string,
  newCurrentPrice: number,
  newOriginalPrice?: number
): Product[] {
  const current = getStoredProducts();
  const updated = current.map((p) => {
    if (p.id !== productId) return p;
    const original = newOriginalPrice !== undefined ? newOriginalPrice : p.originalPrice;
    const discount =
      original > newCurrentPrice
        ? Math.round(((original - newCurrentPrice) / original) * 100)
        : 0;

    return {
      ...p,
      currentPrice: newCurrentPrice,
      originalPrice: original,
      discountPercentage: discount > 0 ? discount : undefined,
      isPromo: discount > 0,
      updatedAt: new Date().toISOString(),
    };
  });
  saveProducts(updated);
  return updated;
}

export function resetCatalogToDefault(): Product[] {
  saveProducts(PRODUCTS_CATALOG);
  return PRODUCTS_CATALOG;
}

/* ========================================================
   PUBLICIDADES / BANNERS
   ======================================================== */

export function getStoredBanners(): AdBanner[] {
  if (typeof window === 'undefined') return INITIAL_AD_BANNERS;
  try {
    const raw = localStorage.getItem(STORAGE_KEY_BANNERS);
    if (!raw) {
      localStorage.setItem(STORAGE_KEY_BANNERS, JSON.stringify(INITIAL_AD_BANNERS));
      return INITIAL_AD_BANNERS;
    }
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed;
    }
    return INITIAL_AD_BANNERS;
  } catch {
    return INITIAL_AD_BANNERS;
  }
}

export function saveBanners(banners: AdBanner[]): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEY_BANNERS, JSON.stringify(banners));
    notifyCatalogUpdated();
  } catch (err) {
    console.error('Erro ao guardar banners:', err);
  }
}

export function addBanner(banner: AdBanner): AdBanner[] {
  const current = getStoredBanners();
  const updated = [banner, ...current.filter((b) => b.id !== banner.id)];
  saveBanners(updated);
  return updated;
}

export function updateBanner(banner: AdBanner): AdBanner[] {
  const current = getStoredBanners();
  const updated = current.map((b) => (b.id === banner.id ? banner : b));
  saveBanners(updated);
  return updated;
}

export function deleteBanner(bannerId: string): AdBanner[] {
  const current = getStoredBanners();
  const updated = current.filter((b) => b.id !== bannerId);
  saveBanners(updated);
  return updated;
}

/* ========================================================
   VÍDEOS E DEMONSTRAÇÕES
   ======================================================== */

export function getStoredVideos(): PromoVideo[] {
  if (typeof window === 'undefined') return INITIAL_PROMO_VIDEOS;
  try {
    const raw = localStorage.getItem(STORAGE_KEY_VIDEOS);
    if (!raw) {
      localStorage.setItem(STORAGE_KEY_VIDEOS, JSON.stringify(INITIAL_PROMO_VIDEOS));
      return INITIAL_PROMO_VIDEOS;
    }
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed;
    }
    return INITIAL_PROMO_VIDEOS;
  } catch {
    return INITIAL_PROMO_VIDEOS;
  }
}

export function saveVideos(videos: PromoVideo[]): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEY_VIDEOS, JSON.stringify(videos));
    notifyCatalogUpdated();
  } catch (err) {
    console.error('Erro ao guardar vídeos:', err);
  }
}

export function addVideo(video: PromoVideo): PromoVideo[] {
  const current = getStoredVideos();
  const updated = [video, ...current.filter((v) => v.id !== video.id)];
  saveVideos(updated);
  return updated;
}

export function updateVideo(video: PromoVideo): PromoVideo[] {
  const current = getStoredVideos();
  const updated = current.map((v) => (v.id === video.id ? video : v));
  saveVideos(updated);
  return updated;
}

export function deleteVideo(videoId: string): PromoVideo[] {
  const current = getStoredVideos();
  const updated = current.filter((v) => v.id !== videoId);
  saveVideos(updated);
  return updated;
}

/* ========================================================
   ZONAS E TAXAS DE ENTREGA (LUANDA)
   Permite ao administrador alterar preços de entrega por zona,
   prazos, criar novas zonas e ativar/desativar localidades
   ======================================================== */

export function getStoredDeliveryZones(): DeliveryZone[] {
  if (typeof window === 'undefined') return INITIAL_DELIVERY_ZONES;
  try {
    const raw = localStorage.getItem(STORAGE_KEY_DELIVERY);
    if (!raw) {
      localStorage.setItem(STORAGE_KEY_DELIVERY, JSON.stringify(INITIAL_DELIVERY_ZONES));
      return INITIAL_DELIVERY_ZONES;
    }
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed;
    }
    return INITIAL_DELIVERY_ZONES;
  } catch {
    return INITIAL_DELIVERY_ZONES;
  }
}

export function saveDeliveryZones(zones: DeliveryZone[]): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEY_DELIVERY, JSON.stringify(zones));
    notifyCatalogUpdated();
  } catch (err) {
    console.error('Erro ao guardar zonas de entrega:', err);
  }
}

export function addDeliveryZone(zone: DeliveryZone): DeliveryZone[] {
  const current = getStoredDeliveryZones();
  const updated = [...current.filter((z) => z.id !== zone.id), zone];
  saveDeliveryZones(updated);
  return updated;
}

export function updateDeliveryZone(zone: DeliveryZone): DeliveryZone[] {
  const current = getStoredDeliveryZones();
  const updated = current.map((z) => (z.id === zone.id ? zone : z));
  saveDeliveryZones(updated);
  return updated;
}

export function updateDeliveryZoneFee(zoneId: string, newFee: number, newTime?: string): DeliveryZone[] {
  const current = getStoredDeliveryZones();
  const updated = current.map((z) => {
    if (z.id === zoneId) {
      return {
        ...z,
        fee: Math.max(0, newFee),
        estimatedTime: newTime && newTime.trim() ? newTime.trim() : z.estimatedTime,
      };
    }
    return z;
  });
  saveDeliveryZones(updated);
  return updated;
}

export function toggleDeliveryZoneStatus(zoneId: string): DeliveryZone[] {
  const current = getStoredDeliveryZones();
  const updated = current.map((z) => {
    if (z.id === zoneId) {
      return {
        ...z,
        status: z.status === 'ATIVO' ? ('INATIVO' as const) : ('ATIVO' as const),
      };
    }
    return z;
  });
  saveDeliveryZones(updated);
  return updated;
}

export function deleteDeliveryZone(zoneId: string): DeliveryZone[] {
  const current = getStoredDeliveryZones();
  const updated = current.filter((z) => z.id !== zoneId);
  saveDeliveryZones(updated);
  return updated;
}

export function resetDeliveryZonesToDefault(): DeliveryZone[] {
  saveDeliveryZones(INITIAL_DELIVERY_ZONES);
  return INITIAL_DELIVERY_ZONES;
}

/**
 * Auxiliar para converter URLs de YouTube (incluindo Shorts), Vimeo e direct videos
 * para formato de incorporação (embed) seguro e limpo
 */
export function getEmbedVideoUrl(url: string): string | null {
  if (!url) return null;
  const clean = url.trim();

  // Se já for embed
  if (clean.includes('youtube.com/embed/') || clean.includes('player.vimeo.com/video/')) {
    return clean;
  }

  // Arquivo direto de vídeo
  if (
    clean.endsWith('.mp4') ||
    clean.endsWith('.webm') ||
    clean.endsWith('.mov') ||
    clean.endsWith('.ogg')
  ) {
    return clean;
  }

  // YouTube Shorts: https://www.youtube.com/shorts/VIDEO_ID
  const ytShortsMatch = clean.match(/youtube\.com\/shorts\/([a-zA-Z0-9_-]{11})/);
  if (ytShortsMatch && ytShortsMatch[1]) {
    return `https://www.youtube.com/embed/${ytShortsMatch[1]}?autoplay=0&rel=0`;
  }

  // YouTube Standard: watch?v=... ou youtu.be/...
  const ytMatch = clean.match(
    /(?:youtube\.com\/(?:[^\/]+\/.+\/|(?:v|e(?:mbed)?)\/|.*[?&]v=)|youtu\.be\/)([a-zA-Z0-9_-]{11})/
  );
  if (ytMatch && ytMatch[1]) {
    return `https://www.youtube.com/embed/${ytMatch[1]}?autoplay=0&rel=0`;
  }

  // Vimeo: vimeo.com/ID
  const vimeoMatch = clean.match(/vimeo\.com\/(\d+)/);
  if (vimeoMatch && vimeoMatch[1]) {
    return `https://player.vimeo.com/video/${vimeoMatch[1]}`;
  }

  return clean;
}

/**
 * Obtém o logotipo atualmente personalizado pelo administrador ou null se usar o original de fábrica
 */
export function getStoredLogo(): string | null {
  if (typeof window === 'undefined') return null;
  try {
    const custom = localStorage.getItem(STORAGE_KEY_LOGO);
    return custom && custom.trim().length > 0 ? custom : null;
  } catch (err) {
    console.error('Erro ao ler logotipo guardado:', err);
    return null;
  }
}

/**
 * Atualiza e persiste o novo logotipo da loja enviado pelo administrador
 */
export function updateStoredLogo(logoDataUrl: string): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEY_LOGO, logoDataUrl);
    window.dispatchEvent(new Event(EVENT_CATALOG_UPDATED));
    window.dispatchEvent(new CustomEvent(EVENT_LOGO_UPDATED, { detail: logoDataUrl }));
  } catch (err) {
    console.error('Erro ao guardar novo logotipo:', err);
    throw err;
  }
}

/**
 * Restaura o logotipo oficial de fábrica da Sem Saída
 */
export function resetStoredLogo(): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.removeItem(STORAGE_KEY_LOGO);
    window.dispatchEvent(new Event(EVENT_CATALOG_UPDATED));
    window.dispatchEvent(new CustomEvent(EVENT_LOGO_UPDATED, { detail: null }));
  } catch (err) {
    console.error('Erro ao restaurar logotipo padrão:', err);
  }
}

