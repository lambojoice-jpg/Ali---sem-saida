// Gestão Centralizada de Produtos, Preços, Banners de Publicidade e Vídeos
// Sincronizado com o servidor seguro para atualização imediata em todo o domínio

import { AdBanner, BankAccountDetails, Campaign, CategoryInfo, DeliveryZone, Product, PromoVideo } from '../types';
import { INITIAL_DELIVERY_ZONES, STORE_CONFIG } from '../config/storeConfig';
import { CATEGORIES as DEFAULT_CATEGORIES } from '../data/catalog';

const STORAGE_KEY_PRODUCTS = 'semsaida_catalog_products_v3';
const STORAGE_KEY_CATEGORIES = 'semsaida_catalog_categories_v1';
const STORAGE_KEY_BANNERS = 'semsaida_catalog_banners_v3';
const STORAGE_KEY_VIDEOS = 'semsaida_catalog_videos_v4';
const STORAGE_KEY_CAMPAIGNS = 'semsaida_catalog_campaigns_v1';
const STORAGE_KEY_DELIVERY = 'semsaida_delivery_zones_v3';
const STORAGE_KEY_LOGO = 'semsaida_store_logo_v2';
const STORAGE_KEY_BANK_DETAILS = 'semsaida_bank_details_v1';
const EVENT_CATALOG_UPDATED = 'semsaida:catalog_updated';
export const EVENT_LOGO_UPDATED = 'semsaida:logo_updated';
export const EVENT_BANK_DETAILS_UPDATED = 'semsaida:bank_details_updated';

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
    bgGradient: 'from-[#8F0A4F] via-[#C20E6D] to-[#6E063C]',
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

// Vídeos oficiais da loja Sem Saída: Feedbacks de clientes, Ali embaixador da Massa Ginga e novidades da loja
export const INITIAL_PROMO_VIDEOS: PromoVideo[] = [
  {
    id: 'video-feedback-clientes-1',
    title: 'Feedback dos Clientes • Compras & Satisfação na Sem Saída',
    description: 'Depoimentos reais de clientes que compram na Sem Saída, destacando o atendimento atencioso, pontualidade nas entregas e a confiança dos nossos produtos em Luanda.',
    videoUrl: 'https://www.youtube.com/watch?v=Q_irRX-r_7I&t=104s',
    thumbnailUrl: 'https://img.youtube.com/vi/Q_irRX-r_7I/hqdefault.jpg',
    badge: 'Feedback dos Clientes',
    isActive: true,
    createdAt: '2026-03-01T10:00:00.000Z',
  },
  {
    id: 'video-ali-massa-ginga',
    title: 'Ali Sem Saída • Embaixador Oficial da Massa Ginga',
    description: 'Vídeo oficial com Ali Khatoun (Sem Saída), embaixador oficial da conceituada marca Massa Ginga, celebrando o sabor, a cozinha familiar e a tradição culinária angolana.',
    videoUrl: 'https://www.youtube.com/watch?v=U7aGAZ5QsB4',
    thumbnailUrl: 'https://img.youtube.com/vi/U7aGAZ5QsB4/hqdefault.jpg',
    badge: 'Ali • Embaixador Massa Ginga',
    category: 'utensilios-cozinha',
    isActive: true,
    createdAt: '2026-03-02T10:00:00.000Z',
  },
  {
    id: 'video-loja-novidades-promocoes',
    title: 'Apresentação, Novidades & Melhores Ofertas da Sem Saída',
    description: 'Ali Sem Saída apresenta em primeira mão as promoções exclusivas, eletrodomésticos, utilidades e novidades disponíveis nas lojas do Morro Bento e São Paulo.',
    videoUrl: 'https://www.youtube.com/watch?v=DbbajRl0rfc&t=8s',
    thumbnailUrl: 'https://img.youtube.com/vi/DbbajRl0rfc/hqdefault.jpg',
    badge: 'Novidades da Loja',
    category: 'eletrodomesticos',
    isActive: true,
    createdAt: '2026-03-03T10:00:00.000Z',
  },
  {
    id: 'video-cliente-experiencia',
    title: 'Experiência & Compra do Cliente na Loja Sem Saída',
    description: 'Cliente partilha a sua experiência real de compra em loja, destacando a simpatia da equipa, a qualidade comprovada dos materiais e a satisfação total.',
    videoUrl: 'https://www.youtube.com/watch?v=xiwnHJHNhlY',
    thumbnailUrl: 'https://img.youtube.com/vi/xiwnHJHNhlY/hqdefault.jpg',
    badge: 'Cliente Satisfeito',
    isActive: true,
    createdAt: '2026-03-04T10:00:00.000Z',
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

export function hasStoredProducts(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return localStorage.getItem(STORAGE_KEY_PRODUCTS) !== null;
  } catch {
    return false;
  }
}

export function getStoredProducts(): Product[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY_PRODUCTS);
    if (!raw) {
      return [];
    }
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed.filter(
        (item): item is Product =>
          Boolean(item && typeof item === 'object' && typeof item.id === 'string' && typeof item.name === 'string')
      );
    }
    return [];
  } catch (err) {
    console.warn('Erro ao carregar catálogo do localStorage:', err);
    return [];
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
  saveProducts([]);
  return [];
}

/* ========================================================
   CATEGORIAS DA LOJA
   ======================================================== */

export function getStoredCategories(): CategoryInfo[] {
  if (typeof window === 'undefined') return DEFAULT_CATEGORIES;
  try {
    const raw = localStorage.getItem(STORAGE_KEY_CATEGORIES);
    if (!raw) return DEFAULT_CATEGORIES;
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed;
    }
    return DEFAULT_CATEGORIES;
  } catch {
    return DEFAULT_CATEGORIES;
  }
}

export function saveCategories(categories: CategoryInfo[]): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEY_CATEGORIES, JSON.stringify(categories));
    notifyCatalogUpdated();
  } catch (err) {
    console.error('Erro ao guardar categorias:', err);
  }
}

export function addCategory(category: CategoryInfo): CategoryInfo[] {
  const current = getStoredCategories();
  const exists = current.some((c) => c.id === category.id);
  const updated = exists
    ? current.map((c) => (c.id === category.id ? { ...c, ...category } : c))
    : [...current, category];
  saveCategories(updated);
  return updated;
}

export function updateCategory(category: CategoryInfo): CategoryInfo[] {
  const current = getStoredCategories();
  const exists = current.some((c) => c.id === category.id);
  const updated = exists
    ? current.map((c) => (c.id === category.id ? { ...c, ...category } : c))
    : [...current, category];
  saveCategories(updated);
  return updated;
}

export function deleteCategory(categoryId: string): CategoryInfo[] {
  const current = getStoredCategories();
  const updated = current.filter((c) => c.id !== categoryId);
  saveCategories(updated);
  return updated;
}

/* ========================================================
   PUBLICIDADES / BANNERS
   ======================================================== */

export function getStoredBanners(): AdBanner[] {
  if (typeof window === 'undefined') return INITIAL_AD_BANNERS;
  try {
    const raw = localStorage.getItem(STORAGE_KEY_BANNERS);
    if (raw === null) {
      localStorage.setItem(STORAGE_KEY_BANNERS, JSON.stringify(INITIAL_AD_BANNERS));
      return INITIAL_AD_BANNERS;
    }
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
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
  const exists = current.some((b) => b.id === banner.id);
  const updated = exists
    ? current.map((b) => (b.id === banner.id ? banner : b))
    : [banner, ...current];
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

const STORAGE_KEY_VIDEOS_MIGRATED = 'semsaida_videos_migrated_v2';

export function getStoredVideos(): PromoVideo[] {
  if (typeof window === 'undefined') return INITIAL_PROMO_VIDEOS;
  try {
    const raw = localStorage.getItem(STORAGE_KEY_VIDEOS);
    if (raw === null) {
      localStorage.setItem(STORAGE_KEY_VIDEOS, JSON.stringify(INITIAL_PROMO_VIDEOS));
      localStorage.setItem(STORAGE_KEY_VIDEOS_MIGRATED, '1');
      return INITIAL_PROMO_VIDEOS;
    }
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      const migrated = localStorage.getItem(STORAGE_KEY_VIDEOS_MIGRATED) === '1';
      if (!migrated) {
        const hasOldTest = parsed.some((v: PromoVideo) => v?.videoUrl?.includes('dQw4w9WgXcQ'));
        if (hasOldTest) {
          const customAdded = parsed.filter(
            (v: PromoVideo) =>
              v?.videoUrl &&
              !v.videoUrl.includes('dQw4w9WgXcQ') &&
              !INITIAL_PROMO_VIDEOS.some((iv) => iv.videoUrl === v.videoUrl || iv.id === v.id)
          );
          const merged = [...INITIAL_PROMO_VIDEOS, ...customAdded];
          localStorage.setItem(STORAGE_KEY_VIDEOS, JSON.stringify(merged));
          localStorage.setItem(STORAGE_KEY_VIDEOS_MIGRATED, '1');
          return merged;
        }
        localStorage.setItem(STORAGE_KEY_VIDEOS_MIGRATED, '1');
      }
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
    localStorage.setItem(STORAGE_KEY_VIDEOS_MIGRATED, '1');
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
  const exists = current.some((v) => v.id === video.id);
  const updated = exists
    ? current.map((v) => (v.id === video.id ? video : v))
    : [video, ...current];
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
   CAMPANHAS, PROMOÇÕES & ÉPOCAS FESTIVAS (NATAL / BLACK FRIDAY)
   ======================================================== */

export const INITIAL_CAMPAIGNS: Campaign[] = [
  {
    id: 'campaign-black-friday',
    title: 'Black Friday Sem Saída',
    marqueeText: 'BLACK FRIDAY SEM SAÍDA: Descontos imperdíveis em eletrodomésticos, cozinha e utilidades em Luanda! Aproveite já no Morro Bento e São Paulo.',
    season: 'BLACK_FRIDAY',
    mediaType: 'image',
    mediaUrl: 'https://images.unsplash.com/photo-1607083206968-13611e3d76db?w=1200&q=80',
    bgColor: '#111827',
    textColor: '#FBBF24',
    isActive: false,
    createdAt: '2026-01-01T00:00:00.000Z',
  },
  {
    id: 'campaign-natal',
    title: 'Especial de Natal Sem Saída',
    marqueeText: 'FELIZ NATAL COM A SEM SAÍDA: Ofertas festivas para a sua casa, presentes e eletrodomésticos com entrega rápida em toda Luanda!',
    season: 'NATAL',
    mediaType: 'image',
    mediaUrl: 'https://images.unsplash.com/photo-1512389142860-9c449e58a543?w=1200&q=80',
    bgColor: '#991B1B',
    textColor: '#FEF3C7',
    isActive: false,
    createdAt: '2026-01-01T00:00:00.000Z',
  },
];

export function getStoredCampaigns(): Campaign[] {
  if (typeof window === 'undefined') return INITIAL_CAMPAIGNS;
  try {
    const raw = localStorage.getItem(STORAGE_KEY_CAMPAIGNS);
    if (!raw) {
      localStorage.setItem(STORAGE_KEY_CAMPAIGNS, JSON.stringify(INITIAL_CAMPAIGNS));
      return INITIAL_CAMPAIGNS;
    }
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) return parsed;
    return INITIAL_CAMPAIGNS;
  } catch {
    return INITIAL_CAMPAIGNS;
  }
}

export function saveCampaigns(campaigns: Campaign[]): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEY_CAMPAIGNS, JSON.stringify(campaigns));
    notifyCatalogUpdated();
  } catch (err) {
    console.error('Erro ao guardar campanhas:', err);
  }
}

export function addCampaign(campaign: Campaign): Campaign[] {
  const current = getStoredCampaigns();
  const updated = [campaign, ...current.filter((c) => c.id !== campaign.id)];
  saveCampaigns(updated);
  return updated;
}

export function updateCampaign(campaign: Campaign): Campaign[] {
  const current = getStoredCampaigns();
  const exists = current.some((c) => c.id === campaign.id);
  const updated = exists
    ? current.map((c) => (c.id === campaign.id ? campaign : c))
    : [campaign, ...current];
  saveCampaigns(updated);
  return updated;
}

export function deleteCampaign(campaignId: string): Campaign[] {
  const current = getStoredCampaigns();
  const updated = current.filter((c) => c.id !== campaignId);
  saveCampaigns(updated);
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

export type VideoPlatform =
  | 'youtube'
  | 'tiktok'
  | 'instagram'
  | 'facebook'
  | 'vimeo'
  | 'gdrive'
  | 'direct'
  | 'external';

export interface VideoMediaResolution {
  mode: 'iframe' | 'video' | 'external' | 'none';
  src: string;
  originalUrl: string;
  platform: VideoPlatform;
  platformLabel: string;
  actionLabel: string;
  isPortraitSuggested: boolean;
  autoThumbnail: string | null;
}

function parseYouTubeStartSeconds(cleanUrl: string): string {
  const secOnly = cleanUrl.match(/[?&#]t=(\d+)s?(?:&|$)/i);
  if (secOnly?.[1]) return secOnly[1];
  const hms = cleanUrl.match(/[?&#]t=(?:(\d+)h)?(?:(\d+)m)?(?:(\d+)s)?(?:&|$)/i);
  if (hms && (hms[1] || hms[2] || hms[3])) {
    const total =
      Number(hms[1] || 0) * 3600 + Number(hms[2] || 0) * 60 + Number(hms[3] || 0);
    return total > 0 ? String(total) : '';
  }
  const startMatch = cleanUrl.match(/[?&#]start=(\d+)/i);
  return startMatch?.[1] || '';
}

function extractYouTubeId(cleanUrl: string): string | null {
  const match = cleanUrl.match(
    /(?:(?:www\.|m\.|music\.)?youtube(?:-nocookie)?\.com\/(?:watch\?(?:.*&)?v=|shorts\/|live\/|embed\/|v\/|e\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/i
  );
  return match?.[1] || null;
}

/**
 * Resolve URLs de YouTube (Standard, Shorts, Live), TikTok, Instagram (Reels/Posts/TV),
 * Facebook (Videos/Reels/Watch), Vimeo, Google Drive, ficheiros MP4/WebM e outros links externos.
 */
export function resolveVideoMedia(url?: string | null): VideoMediaResolution {
  const originalUrl = String(url || '').trim();
  if (!originalUrl) {
    return {
      mode: 'none',
      src: '',
      originalUrl: '',
      platform: 'external',
      platformLabel: 'Sem vídeo',
      actionLabel: 'Abrir Vídeo',
      isPortraitSuggested: false,
      autoThumbnail: null,
    };
  }

  // 1. Direct HTML5 Video stream / uploaded data URI / blob / local uploads
  if (
    originalUrl.startsWith('data:video/') ||
    originalUrl.startsWith('blob:') ||
    originalUrl.startsWith('/uploads/') ||
    /\.(mp4|webm|mov|m4v|ogg)(?:[?#].*)?$/i.test(originalUrl)
  ) {
    return {
      mode: 'video',
      src: originalUrl,
      originalUrl,
      platform: 'direct',
      platformLabel: 'Vídeo MP4 / Direto',
      actionLabel: 'Abrir Ficheiro de Vídeo',
      isPortraitSuggested: false,
      autoThumbnail: null,
    };
  }

  // 2. YouTube (Watch, Shorts, Live, Embed, youtu.be, m.youtube)
  const ytId = extractYouTubeId(originalUrl);
  if (ytId) {
    const startSec = parseYouTubeStartSeconds(originalUrl);
    const startParam = startSec ? `?start=${startSec}` : '';
    const isShort = /youtube\.com\/shorts\//i.test(originalUrl);
    return {
      mode: 'iframe',
      src: `https://www.youtube.com/embed/${ytId}${startParam}`,
      originalUrl,
      platform: 'youtube',
      platformLabel: isShort ? 'YouTube Shorts' : 'YouTube',
      actionLabel: 'Ver no YouTube',
      isPortraitSuggested: isShort,
      autoThumbnail: `https://img.youtube.com/vi/${ytId}/hqdefault.jpg`,
    };
  }

  // 3. TikTok
  const ttEmbed = originalUrl.match(/tiktok\.com\/embed\/(?:v2\/)?(\d+)/i);
  const ttVideo = originalUrl.match(/tiktok\.com\/@[^/?#]+\/video\/(\d+)/i);
  const ttPhoto = originalUrl.match(/tiktok\.com\/@[^/?#]+\/photo\/(\d+)/i);
  const ttId = ttEmbed?.[1] || ttVideo?.[1] || ttPhoto?.[1];
  if (ttId) {
    return {
      mode: 'iframe',
      src: `https://www.tiktok.com/embed/v2/${ttId}`,
      originalUrl,
      platform: 'tiktok',
      platformLabel: 'TikTok',
      actionLabel: 'Ver no TikTok',
      isPortraitSuggested: true,
      autoThumbnail: null,
    };
  }
  if (/tiktok\.com/i.test(originalUrl)) {
    return {
      mode: 'external',
      src: originalUrl,
      originalUrl,
      platform: 'tiktok',
      platformLabel: 'TikTok (Link Curto)',
      actionLabel: 'Ver no TikTok',
      isPortraitSuggested: true,
      autoThumbnail: null,
    };
  }

  // 4. Instagram (Reels, Posts, IGTV)
  const igMatch = originalUrl.match(
    /instagram\.com\/(?:[^/?#]+\/)?(reel|reels|p|tv)\/([a-zA-Z0-9_-]+)/i
  );
  if (igMatch?.[1] && igMatch?.[2]) {
    const kind = igMatch[1].toLowerCase() === 'reels' ? 'reel' : igMatch[1].toLowerCase();
    const code = igMatch[2];
    return {
      mode: 'iframe',
      src: `https://www.instagram.com/${kind}/${code}/embed/`,
      originalUrl,
      platform: 'instagram',
      platformLabel: kind === 'reel' ? 'Instagram Reels' : 'Instagram',
      actionLabel: 'Ver no Instagram',
      isPortraitSuggested: kind === 'reel',
      autoThumbnail: null,
    };
  }
  if (/instagram\.com|instagr\.am/i.test(originalUrl)) {
    return {
      mode: 'external',
      src: originalUrl,
      originalUrl,
      platform: 'instagram',
      platformLabel: 'Instagram',
      actionLabel: 'Ver no Instagram',
      isPortraitSuggested: true,
      autoThumbnail: null,
    };
  }

  // 5. Facebook (Videos, Watch, Reels, fb.watch)
  if (/facebook\.com\/plugins\/video\.php/i.test(originalUrl)) {
    return {
      mode: 'iframe',
      src: originalUrl,
      originalUrl,
      platform: 'facebook',
      platformLabel: 'Facebook',
      actionLabel: 'Ver no Facebook',
      isPortraitSuggested: false,
      autoThumbnail: null,
    };
  }
  if (/facebook\.com|fb\.watch/i.test(originalUrl)) {
    const isReel = /\/reel\//i.test(originalUrl);
    return {
      mode: 'iframe',
      src: `https://www.facebook.com/plugins/video.php?href=${encodeURIComponent(
        originalUrl
      )}&show_text=false&width=560`,
      originalUrl,
      platform: 'facebook',
      platformLabel: isReel ? 'Facebook Reels' : 'Facebook',
      actionLabel: 'Ver no Facebook',
      isPortraitSuggested: isReel,
      autoThumbnail: null,
    };
  }

  // 6. Vimeo
  if (originalUrl.includes('player.vimeo.com/video/')) {
    return {
      mode: 'iframe',
      src: originalUrl,
      originalUrl,
      platform: 'vimeo',
      platformLabel: 'Vimeo',
      actionLabel: 'Ver no Vimeo',
      isPortraitSuggested: false,
      autoThumbnail: null,
    };
  }
  const vimeoMatch = originalUrl.match(/vimeo\.com\/(?:channels\/[^/]+\/|video\/)?(\d+)/i);
  if (vimeoMatch?.[1]) {
    return {
      mode: 'iframe',
      src: `https://player.vimeo.com/video/${vimeoMatch[1]}`,
      originalUrl,
      platform: 'vimeo',
      platformLabel: 'Vimeo',
      actionLabel: 'Ver no Vimeo',
      isPortraitSuggested: false,
      autoThumbnail: null,
    };
  }

  // 7. Google Drive
  const gdriveMatch = originalUrl.match(/drive\.google\.com\/file\/d\/([a-zA-Z0-9_-]+)/i);
  if (gdriveMatch?.[1]) {
    return {
      mode: 'iframe',
      src: `https://drive.google.com/file/d/${gdriveMatch[1]}/preview`,
      originalUrl,
      platform: 'gdrive',
      platformLabel: 'Google Drive',
      actionLabel: 'Abrir no Google Drive',
      isPortraitSuggested: false,
      autoThumbnail: null,
    };
  }

  // 8. Any other social / web link (Kwai, X/Twitter, Threads, etc.)
  let hostLabel = 'Link Externo';
  try {
    const parsedHost = new URL(originalUrl).hostname.replace(/^www\./, '').toLowerCase();
    if (parsedHost.includes('kwai')) hostLabel = 'Kwai';
    else if (parsedHost.includes('twitter') || parsedHost.includes('x.com')) hostLabel = 'X / Twitter';
    else if (parsedHost.includes('threads')) hostLabel = 'Threads';
    else if (parsedHost.includes('dailymotion') || parsedHost.includes('dai.ly')) hostLabel = 'Dailymotion';
  } catch {
    // ignore malformed URL
  }

  return {
    mode: 'external',
    src: originalUrl,
    originalUrl,
    platform: 'external',
    platformLabel: hostLabel,
    actionLabel: hostLabel === 'Link Externo' ? 'Abrir Vídeo Original' : `Ver no ${hostLabel}`,
    isPortraitSuggested: false,
    autoThumbnail: null,
  };
}

/**
 * Compatibilidade retroativa: devolve URL de incorporação ou URL original limpo
 */
export function getEmbedVideoUrl(url: string): string | null {
  const resolved = resolveVideoMedia(url);
  if (resolved.mode === 'none') return null;
  return resolved.src;
}

/**
 * Obtém a thumbnail oficial de alta qualidade de um vídeo do YouTube
 */
export function getYouTubeThumbnail(url: string): string | null {
  if (!url) return null;
  const ytId = extractYouTubeId(url.trim());
  if (ytId) {
    return `https://img.youtube.com/vi/${ytId}/hqdefault.jpg`;
  }
  return null;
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

export function getStoredBankDetails(): BankAccountDetails[] {
  if (typeof window === 'undefined') return STORE_CONFIG.bankDetails || [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY_BANK_DETAILS);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch (err) {
    console.error('Erro ao ler contas bancárias:', err);
  }
  return STORE_CONFIG.bankDetails || [];
}

export function updateStoredBankDetails(details: BankAccountDetails[]): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEY_BANK_DETAILS, JSON.stringify(details));
    window.dispatchEvent(new Event(EVENT_CATALOG_UPDATED));
    window.dispatchEvent(new CustomEvent(EVENT_BANK_DETAILS_UPDATED, { detail: details }));
  } catch (err) {
    console.error('Erro ao guardar contas bancárias:', err);
    throw err;
  }
}

export function resetStoredBankDetails(): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.removeItem(STORAGE_KEY_BANK_DETAILS);
    window.dispatchEvent(new Event(EVENT_CATALOG_UPDATED));
    window.dispatchEvent(new CustomEvent(EVENT_BANK_DETAILS_UPDATED, { detail: STORE_CONFIG.bankDetails || [] }));
  } catch (err) {
    console.error('Erro ao restaurar contas bancárias padrão:', err);
  }
}

