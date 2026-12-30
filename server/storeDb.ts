import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import type {
  AdBanner,
  AdminAuditEvent,
  AdminRole,
  BankAccountDetails,
  Campaign,
  CategoryInfo,
  DailyClosingPreview,
  DailyClosingRecord,
  DailyClosingReconciliation,
  DeliveryZone,
  JuniorManagerRecord,
  Order,
  OrderStatus,
  Product,
  PromoVideo,
} from '../src/types';
import { CATEGORIES as DEFAULT_CATEGORIES } from '../src/data/catalog';
import {
  buildDailyClosingSnapshotPayload,
  computeDailyClosingPreview,
  computeDailyClosingReconciliation,
  filterOrdersByBusinessDate,
  getTodayLuandaDate,
  isValidBusinessDate,
} from '../src/utils/dailyClosing';
import { INITIAL_DELIVERY_ZONES, STORE_CONFIG } from '../src/config/storeConfig';
import {
  DEFAULT_LAYER_HASHES,
  generateDocumentVerificationHash,
  getOnlineManagerIds,
  hashPassword,
  verifyLayerHashSet,
} from './security';

const DATA_DIR = path.resolve(process.cwd(), 'server', 'data');
const DB_FILE = path.join(DATA_DIR, 'store.json');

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
    createdAt: '2026-01-01T00:00:00.000Z',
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
    createdAt: '2026-01-01T00:00:00.000Z',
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
    createdAt: '2026-01-01T00:00:00.000Z',
  },
];

export const INITIAL_PROMO_VIDEOS: PromoVideo[] = [
  {
    id: 'video-feedback-clientes-1',
    title: 'Feedback dos Clientes • Compras & Satisfação na Sem Saída',
    description:
      'Depoimentos reais de clientes que compram na Sem Saída, destacando o atendimento atencioso, pontualidade nas entregas e a confiança dos nossos produtos em Luanda.',
    videoUrl: 'https://www.youtube.com/watch?v=Q_irRX-r_7I&t=104s',
    thumbnailUrl: 'https://img.youtube.com/vi/Q_irRX-r_7I/hqdefault.jpg',
    badge: 'Feedback dos Clientes',
    isActive: true,
    createdAt: '2026-03-01T10:00:00.000Z',
  },
  {
    id: 'video-ali-massa-ginga',
    title: 'Ali Sem Saída • Embaixador Oficial da Massa Ginga',
    description:
      'Vídeo oficial com Ali Khatoun (Sem Saída), embaixador oficial da conceituada marca Massa Ginga, celebrando o sabor, a cozinha familiar e a tradição culinária angolana.',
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
    description:
      'Ali Sem Saída apresenta em primeira mão as promoções exclusivas, eletrodomésticos, utilidades e novidades disponíveis nas lojas do Morro Bento e São Paulo.',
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
    description:
      'Cliente partilha a sua experiência real de compra em loja, destacando a simpatia da equipa, a qualidade comprovada dos materiais e a satisfação total.',
    videoUrl: 'https://www.youtube.com/watch?v=xiwnHJHNhlY',
    thumbnailUrl: 'https://img.youtube.com/vi/xiwnHJHNhlY/hqdefault.jpg',
    badge: 'Cliente Satisfeito',
    isActive: true,
    createdAt: '2026-03-04T10:00:00.000Z',
  },
];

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

export interface TotpConfigState {
  enabled: boolean;
  secret: string | null;
  pendingSecret: string | null;
  enabledAt: string | null;
}

export interface StoredJuniorManager {
  id: string;
  name: string;
  active: boolean;
  layer1Hash: string;
  layer2Hash: string;
  layer3Hash: string;
  isDefault?: boolean;
  tokenVersion?: number;
  createdAt: string;
  updatedAt: string;
  lastLoginAt?: string | null;
  expiresAt?: string | null;
}

export interface ServerStoreState {
  version: number;
  updatedAt: string;
  products: Product[];
  categories: CategoryInfo[];
  banners: AdBanner[];
  videos: PromoVideo[];
  campaigns: Campaign[];
  deliveryZones: DeliveryZone[];
  customLogo: string | null;
  bankDetails: BankAccountDetails[];
  orders: Order[];
  orderSequence: number;
  invoiceSequence: number;
  totp: TotpConfigState;
  juniorManagers: StoredJuniorManager[];
  masterTokenVersion?: number;
  auditLogs: AdminAuditEvent[];
  dailyClosings: DailyClosingRecord[];
}

let stateCache: ServerStoreState | null = null;
const changeListeners = new Set<() => void>();

export function onCatalogChange(listener: () => void): void {
  changeListeners.add(listener);
}

function notifyCatalogChange() {
  for (const listener of changeListeners) {
    try {
      listener();
    } catch {
      // ignore listener errors
    }
  }
}

function createDefaultJuniorManager(): StoredJuniorManager {
  const now = new Date().toISOString();
  return {
    id: 'mgr-default-junior',
    name: 'Gestor Júnior Principal',
    active: true,
    layer1Hash: DEFAULT_LAYER_HASHES.layer1,
    layer2Hash: DEFAULT_LAYER_HASHES.layer2,
    layer3Hash: DEFAULT_LAYER_HASHES.layer3,
    isDefault: true,
    tokenVersion: 1,
    createdAt: now,
    updatedAt: now,
    lastLoginAt: null,
  };
}

function createInitialState(): ServerStoreState {
  return {
    version: 1,
    updatedAt: new Date().toISOString(),
    products: [],
    categories: JSON.parse(JSON.stringify(DEFAULT_CATEGORIES)),
    banners: JSON.parse(JSON.stringify(INITIAL_AD_BANNERS)),
    videos: JSON.parse(JSON.stringify(INITIAL_PROMO_VIDEOS)),
    campaigns: JSON.parse(JSON.stringify(INITIAL_CAMPAIGNS)),
    deliveryZones: JSON.parse(JSON.stringify(INITIAL_DELIVERY_ZONES)),
    customLogo: null,
    bankDetails: JSON.parse(JSON.stringify(STORE_CONFIG.bankDetails || [])),
    orders: [],
    orderSequence: 123,
    invoiceSequence: 1000,
    totp: {
      enabled: false,
      secret: null,
      pendingSecret: null,
      enabledAt: null,
    },
    juniorManagers: [createDefaultJuniorManager()],
    masterTokenVersion: 1,
    auditLogs: [],
    dailyClosings: [],
  };
}

function ensureDataDir() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

function persistState(state: ServerStoreState): void {
  ensureDataDir();
  state.version = (state.version || 0) + 1;
  state.updatedAt = new Date().toISOString();
  const tmpFile = `${DB_FILE}.${crypto.randomBytes(4).toString('hex')}.tmp`;
  fs.writeFileSync(tmpFile, JSON.stringify(state, null, 2), 'utf8');
  fs.renameSync(tmpFile, DB_FILE);
}

export function getStoreState(): ServerStoreState {
  if (stateCache) return stateCache;
  ensureDataDir();
  try {
    if (fs.existsSync(DB_FILE)) {
      const raw = fs.readFileSync(DB_FILE, 'utf8');
      const parsed = JSON.parse(raw) as Partial<ServerStoreState>;
      const base = createInitialState();
      stateCache = {
        ...base,
        ...parsed,
        products: Array.isArray(parsed.products) ? parsed.products : [],
        categories:
          Array.isArray(parsed.categories) && parsed.categories.length > 0
            ? parsed.categories
            : base.categories,
        banners: Array.isArray(parsed.banners) ? parsed.banners : base.banners,
        videos: Array.isArray(parsed.videos) ? parsed.videos : base.videos,
        campaigns: Array.isArray(parsed.campaigns) ? parsed.campaigns : base.campaigns,
        deliveryZones:
          Array.isArray(parsed.deliveryZones) && parsed.deliveryZones.length > 0
            ? parsed.deliveryZones
            : base.deliveryZones,
        orders: Array.isArray(parsed.orders)
          ? parsed.orders.filter((o) => o && typeof o === 'object' && typeof o.id === 'string')
          : [],
        totp: parsed.totp
          ? {
              enabled: Boolean(parsed.totp.enabled),
              secret: parsed.totp.secret || null,
              pendingSecret: parsed.totp.pendingSecret || null,
              enabledAt: parsed.totp.enabledAt || null,
            }
          : base.totp,
        juniorManagers: (() => {
          if (!Array.isArray(parsed.juniorManagers)) return base.juniorManagers;
          const valid = parsed.juniorManagers
            .filter(
              (m): m is StoredJuniorManager =>
                Boolean(m) &&
                typeof m === 'object' &&
                typeof m.id === 'string' &&
                m.id.trim().length > 0 &&
                typeof m.layer1Hash === 'string' &&
                m.layer1Hash.length > 0 &&
                typeof m.layer2Hash === 'string' &&
                m.layer2Hash.length > 0 &&
                typeof m.layer3Hash === 'string' &&
                m.layer3Hash.length > 0
            )
            .map((m) => ({
              ...m,
              active: m.active !== false,
              tokenVersion:
                typeof m.tokenVersion === 'number' && Number.isFinite(m.tokenVersion) && m.tokenVersion >= 1
                  ? Math.floor(m.tokenVersion)
                  : 1,
            }));
          return valid.length > 0 ? valid : base.juniorManagers;
        })(),
        auditLogs: Array.isArray(parsed.auditLogs) ? parsed.auditLogs : [],
        dailyClosings: Array.isArray(parsed.dailyClosings) ? parsed.dailyClosings : [],
      };
      return stateCache;
    }
  } catch (err) {
    console.warn('Falha ao ler store.json, inicializando base limpa:', err);
  }
  stateCache = createInitialState();
  persistState(stateCache);
  return stateCache;
}

/* =====================================================================
   Public Catalog Snapshot (Cached in memory for 50,000+ visitors)
   ===================================================================== */

export function getPublicCatalogSnapshot() {
  const s = getStoreState();
  return {
    version: s.version,
    updatedAt: s.updatedAt,
    persistent: true,
    products: s.products,
    categories: s.categories,
    banners: s.banners,
    videos: s.videos,
    campaigns: s.campaigns,
    deliveryZones: s.deliveryZones,
    customLogo: s.customLogo,
    bankDetails: s.bankDetails,
  };
}

export function getProducts(): Product[] {
  return getStoreState().products;
}

export function upsertProduct(product: Product): Product[] {
  const s = getStoreState();
  const existsIdx = s.products.findIndex((p) => p.id === product.id);
  const now = new Date().toISOString();
  const original = Number(product.originalPrice) || Number(product.currentPrice) || 0;
  const current = Number(product.currentPrice) || 0;
  const discount = original > current ? Math.round(((original - current) / original) * 100) : 0;

  const cleanProduct: Product = {
    ...product,
    currentPrice: Math.max(0, current),
    originalPrice: Math.max(0, original),
    discountPercentage: discount > 0 ? discount : undefined,
    isPromo: Boolean(product.isPromo) || discount > 0,
    updatedAt: now,
    createdAt: product.createdAt || now,
  };

  if (existsIdx >= 0) {
    s.products[existsIdx] = cleanProduct;
  } else {
    s.products.unshift(cleanProduct);
  }
  persistState(s);
  notifyCatalogChange();
  return s.products;
}

export function removeProduct(productId: string): Product[] {
  const s = getStoreState();
  s.products = s.products.filter((p) => p.id !== productId);
  persistState(s);
  notifyCatalogChange();
  return s.products;
}

export function updateProductPriceById(
  productId: string,
  newCurrentPrice: number,
  newOriginalPrice?: number
): Product[] {
  const s = getStoreState();
  const idx = s.products.findIndex((p) => p.id === productId);
  if (idx >= 0) {
    const p = s.products[idx];
    const current = Math.max(0, Number(newCurrentPrice));
    const original =
      newOriginalPrice !== undefined ? Math.max(0, Number(newOriginalPrice)) : p.originalPrice;
    const discount = original > current ? Math.round(((original - current) / original) * 100) : 0;
    s.products[idx] = {
      ...p,
      currentPrice: current,
      originalPrice: original,
      discountPercentage: discount > 0 ? discount : undefined,
      isPromo: discount > 0,
      updatedAt: new Date().toISOString(),
    };
    persistState(s);
    notifyCatalogChange();
  }
  return s.products;
}

export function resetProductsToFactory(): Product[] {
  const s = getStoreState();
  s.products = [];
  persistState(s);
  notifyCatalogChange();
  return s.products;
}

export function upsertBanner(banner: AdBanner): AdBanner[] {
  const s = getStoreState();
  const idx = s.banners.findIndex((b) => b.id === banner.id);
  if (idx >= 0) {
    s.banners[idx] = banner;
  } else {
    s.banners.unshift(banner);
  }
  persistState(s);
  return s.banners;
}

export function removeBanner(bannerId: string): AdBanner[] {
  const s = getStoreState();
  s.banners = s.banners.filter((b) => b.id !== bannerId);
  persistState(s);
  return s.banners;
}

export function upsertVideo(video: PromoVideo): PromoVideo[] {
  const s = getStoreState();
  const idx = s.videos.findIndex((v) => v.id === video.id);
  if (idx >= 0) {
    s.videos[idx] = video;
  } else {
    s.videos.unshift(video);
  }
  persistState(s);
  return s.videos;
}

export function removeVideo(videoId: string): PromoVideo[] {
  const s = getStoreState();
  s.videos = s.videos.filter((v) => v.id !== videoId);
  persistState(s);
  return s.videos;
}

export function upsertCampaign(campaign: Campaign): Campaign[] {
  const s = getStoreState();
  const now = new Date().toISOString();
  const clean: Campaign = {
    ...campaign,
    title: String(campaign.title || '').trim().slice(0, 120),
    marqueeText: String(campaign.marqueeText || '').trim().slice(0, 500),
    updatedAt: now,
    createdAt: campaign.createdAt || now,
  };
  const idx = s.campaigns.findIndex((c) => c.id === clean.id);
  if (idx >= 0) {
    s.campaigns[idx] = clean;
  } else {
    s.campaigns.unshift(clean);
  }
  persistState(s);
  notifyCatalogChange();
  return s.campaigns;
}

export function removeCampaign(campaignId: string): Campaign[] {
  const s = getStoreState();
  s.campaigns = s.campaigns.filter((c) => c.id !== campaignId);
  persistState(s);
  notifyCatalogChange();
  return s.campaigns;
}

export function upsertDeliveryZone(zone: DeliveryZone): DeliveryZone[] {
  const s = getStoreState();
  const idx = s.deliveryZones.findIndex((z) => z.id === zone.id);
  if (idx >= 0) {
    s.deliveryZones[idx] = zone;
  } else {
    s.deliveryZones.push(zone);
  }
  persistState(s);
  notifyCatalogChange();
  return s.deliveryZones;
}

export function removeDeliveryZone(zoneId: string): DeliveryZone[] {
  const s = getStoreState();
  s.deliveryZones = s.deliveryZones.filter((z) => z.id !== zoneId);
  persistState(s);
  notifyCatalogChange();
  return s.deliveryZones;
}

export function resetDeliveryZones(): DeliveryZone[] {
  const s = getStoreState();
  s.deliveryZones = JSON.parse(JSON.stringify(INITIAL_DELIVERY_ZONES));
  persistState(s);
  notifyCatalogChange();
  return s.deliveryZones;
}

export function setCustomLogo(logoUrl: string | null): void {
  const s = getStoreState();
  s.customLogo = logoUrl;
  persistState(s);
}

export function updateBankDetails(bankDetails: BankAccountDetails[]): BankAccountDetails[] {
  const s = getStoreState();
  s.bankDetails = Array.isArray(bankDetails) ? bankDetails : [];
  persistState(s);
  notifyCatalogChange();
  return s.bankDetails;
}

export function upsertCategory(category: CategoryInfo): CategoryInfo[] {
  const s = getStoreState();
  const cleanId = String(category.id || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);
  const clean: CategoryInfo = {
    id: cleanId,
    name: String(category.name || '').trim().slice(0, 60),
    description:
      String(category.description || '').trim().slice(0, 180) ||
      `Artigos selecionados de ${String(category.name || '').trim()} na Ali Sem Saída`,
    iconName: String(category.iconName || 'Package').trim().slice(0, 40) || 'Package',
    itemCount: s.products.filter((p) => p.category === cleanId).length,
    isCustom: !DEFAULT_CATEGORIES.some((c) => c.id === cleanId),
  };
  const idx = s.categories.findIndex((c) => c.id === cleanId);
  if (idx >= 0) {
    s.categories[idx] = { ...s.categories[idx], ...clean };
  } else {
    s.categories.push(clean);
  }
  persistState(s);
  notifyCatalogChange();
  return s.categories;
}

export function removeCategory(
  categoryId: string
): { ok: true; categories: CategoryInfo[] } | { ok: false; error: string; status: number } {
  const s = getStoreState();
  const isDefault = DEFAULT_CATEGORIES.some((c) => c.id === categoryId);
  if (isDefault) {
    return {
      ok: false,
      error: 'As categorias principais da loja não podem ser eliminadas.',
      status: 400,
    };
  }
  const hasProducts = s.products.some((p) => p.category === categoryId);
  if (hasProducts) {
    return {
      ok: false,
      error: 'Não é possível eliminar uma categoria que ainda tem produtos associados.',
      status: 409,
    };
  }
  s.categories = s.categories.filter((c) => c.id !== categoryId);
  persistState(s);
  notifyCatalogChange();
  return { ok: true, categories: s.categories };
}

export function replaceCatalogSnapshot(payload: {
  products?: Product[];
  categories?: CategoryInfo[];
  banners?: AdBanner[];
  videos?: PromoVideo[];
  campaigns?: Campaign[];
  deliveryZones?: DeliveryZone[];
  customLogo?: string | null;
  bankDetails?: BankAccountDetails[];
}) {
  const s = getStoreState();
  if (Array.isArray(payload.products) && payload.products.length > 0) {
    s.products = payload.products;
  }
  if (Array.isArray(payload.categories) && payload.categories.length > 0) {
    s.categories = payload.categories;
  }
  if (Array.isArray(payload.banners)) {
    s.banners = payload.banners;
  }
  if (Array.isArray(payload.videos)) {
    s.videos = payload.videos;
  }
  if (Array.isArray(payload.campaigns)) {
    s.campaigns = payload.campaigns;
  }
  if (Array.isArray(payload.deliveryZones) && payload.deliveryZones.length > 0) {
    s.deliveryZones = payload.deliveryZones;
  }
  if (payload.customLogo !== undefined) {
    s.customLogo = payload.customLogo || null;
  }
  if (Array.isArray(payload.bankDetails)) {
    s.bankDetails = payload.bankDetails;
  }
  persistState(s);
  notifyCatalogChange();
  return s;
}

/* =====================================================================
   Server-Authoritative Orders & Approval-Gated Invoices / Receipts
   ===================================================================== */

export function createCustomerOrder(payload: Omit<Order, 'id' | 'orderNumber' | 'status' | 'createdAt'> & {
  id?: string;
}): Order {
  const s = getStoreState();

  // Recalculate authoritative item prices against live catalog whenever matching product exists
  const authoritativeItems = (payload.items || []).map((item) => {
    const prod = s.products.find((p) => p.id === item.productId);
    const unitPrice = prod ? prod.currentPrice : Math.max(0, Number(item.unitPrice) || 0);
    const qty = Math.max(1, Math.min(999, Math.floor(Number(item.quantity) || 1)));
    return {
      productId: String(item.productId || ''),
      name: prod ? prod.name : String(item.name || 'Artigo'),
      sku: prod ? prod.sku : String(item.sku || 'SS'),
      quantity: qty,
      unitPrice,
      subtotal: unitPrice * qty,
    };
  });

  const subtotal = authoritativeItems.reduce((sum, i) => sum + i.subtotal, 0);
  const matchedZone = s.deliveryZones.find((z) => z.id === payload.customer?.zoneId);
  const deliveryFee = matchedZone
    ? matchedZone.fee
    : Math.max(0, Number(payload.deliveryFee) || 0);
  const total = subtotal + deliveryFee;

  const customerInfo = {
    name: String(payload.customer?.name || '').slice(0, 120),
    phone: String(payload.customer?.phone || '').slice(0, 40),
    zoneId: String(payload.customer?.zoneId || ''),
    zoneName: matchedZone ? matchedZone.name : String(payload.customer?.zoneName || 'Luanda'),
    address: String(payload.customer?.address || '').slice(0, 260),
    reference: String(payload.customer?.reference || '').slice(0, 200),
    notes: payload.customer?.notes ? String(payload.customer.notes).slice(0, 400) : undefined,
  };

  // Upsert if matching an existing unapproved pending order with the same checkout ID
  if (payload.id) {
    const existingIdx = s.orders.findIndex((o) => o.id === payload.id);
    if (existingIdx !== -1) {
      const existing = s.orders[existingIdx];
      if (!existing.approved && existing.status === 'PENDENTE') {
        const isSent = Boolean(existing.whatsappSent || payload.whatsappSent);
        const updatedOrder: Order = {
          ...existing,
          customer: customerInfo,
          items: authoritativeItems,
          subtotal,
          deliveryFee,
          total,
          paymentMethod: payload.paymentMethod ?? existing.paymentMethod,
          cashChangeFor: payload.cashChangeFor ?? existing.cashChangeFor,
          paymentReceiptUrl: payload.paymentReceiptUrl ?? existing.paymentReceiptUrl,
          whatsappSent: isSent,
          whatsappSentAt: isSent
            ? existing.whatsappSentAt || payload.whatsappSentAt || new Date().toISOString()
            : undefined,
        };
        s.orders[existingIdx] = updatedOrder;
        persistState(s);
        return updatedOrder;
      }
      return existing;
    }
  }

  s.orderSequence += 1;
  const orderNumber = `#LS-${String(s.orderSequence).padStart(6, '0')}`;
  const isSent = Boolean(payload.whatsappSent);

  const newOrder: Order = {
    id: payload.id || `ord_${crypto.randomBytes(8).toString('hex')}`,
    orderNumber,
    customer: customerInfo,
    items: authoritativeItems,
    subtotal,
    deliveryFee,
    total,
    status: 'PENDENTE',
    paymentMethod: payload.paymentMethod,
    cashChangeFor: payload.cashChangeFor,
    paymentReceiptUrl: payload.paymentReceiptUrl,
    whatsappSent: isSent,
    whatsappSentAt: isSent ? payload.whatsappSentAt || new Date().toISOString() : undefined,
    // Strictly NOT issued until Admin explicitly approves the sale!
    approved: false,
    invoiceNumber: undefined,
    receiptNumber: undefined,
    approvedAt: undefined,
    approvedBy: undefined,
    verificationHash: undefined,
    createdAt: new Date().toISOString(),
  };

  s.orders.unshift(newOrder);
  if (s.orders.length > 5000) {
    s.orders = s.orders.slice(0, 5000);
  }
  persistState(s);
  return newOrder;
}

export function getAllOrders(): Order[] {
  return getStoreState().orders;
}

export function getPublicOrderStatus(orderNumberOrId: string): Partial<Order> | null {
  const clean = orderNumberOrId.trim().toUpperCase();
  const normalized = clean.startsWith('#') ? clean : `#${clean}`;
  const digits = clean.replace(/\D/g, '');
  const found = getStoreState().orders.find(
    (o) =>
      o.id.toUpperCase() === clean ||
      o.orderNumber.toUpperCase() === normalized ||
      (digits.length >= 4 && o.orderNumber.replace(/\D/g, '') === digits)
  );
  if (!found) return null;
  return {
    id: found.id,
    orderNumber: found.orderNumber,
    status: found.status,
    zoneName: found.customer.zoneName,
    total: found.total,
    subtotal: found.subtotal,
    deliveryFee: found.deliveryFee,
    items: found.items,
    approved: Boolean(found.approved),
    invoiceNumber: found.approved ? found.invoiceNumber : undefined,
    receiptNumber: found.approved ? found.receiptNumber : undefined,
    approvedAt: found.approved ? found.approvedAt : undefined,
    verificationHash: found.approved ? found.verificationHash : undefined,
    createdAt: found.createdAt,
    customer: {
      name: found.customer.name,
      phone: '',
      zoneId: found.customer.zoneId,
      zoneName: found.customer.zoneName,
      address: '',
      reference: found.customer.reference,
    },
  } as Partial<Order>;
}

/**
 * Approves a sale and atomically issues BOTH the official Invoice (FT-2026-XXXX)
 * and Payment Receipt (RC-2026-XXXX). Only callable by an authenticated Admin.
 */
export function approveOrderAndIssueDocuments(orderId: string): Order | null {
  const s = getStoreState();
  const idx = s.orders.findIndex((o) => o.id === orderId || o.orderNumber === orderId);
  if (idx < 0) return null;

  const order = s.orders[idx];
  if (!order.approved) {
    s.invoiceSequence += 1;
    const year = new Date().getFullYear();
    const seq = String(s.invoiceSequence).padStart(5, '0');
    const invoiceNumber = `FT-${year}-${seq}`;
    const receiptNumber = `RC-${year}-${seq}`;
    const hash = generateDocumentVerificationHash(
      order.orderNumber,
      invoiceNumber,
      receiptNumber,
      order.total
    );

    order.approved = true;
    order.invoiceNumber = invoiceNumber;
    order.receiptNumber = receiptNumber;
    order.approvedAt = new Date().toISOString();
    order.approvedBy = 'Gerência Sem Saída';
    order.verificationHash = hash;
    if (order.status === 'PENDENTE' || order.status === 'CANCELADO') {
      order.status = 'EM_PREPARACAO';
    }
    s.orders[idx] = order;
    persistState(s);
  }
  return order;
}

export function updateOrderStatus(orderId: string, status: OrderStatus): Order | null {
  const s = getStoreState();
  const idx = s.orders.findIndex((o) => o.id === orderId || o.orderNumber === orderId);
  if (idx < 0) return null;
  s.orders[idx].status = status;
  persistState(s);
  return s.orders[idx];
}

export function deleteOrder(orderId: string): boolean {
  const s = getStoreState();
  const prevLen = s.orders.length;
  s.orders = s.orders.filter((o) => o.id !== orderId);
  if (s.orders.length !== prevLen) {
    persistState(s);
    return true;
  }
  return false;
}

/* =====================================================================
   Layer 4: Google Authenticator (TOTP) Config Persistence
   ===================================================================== */

export function getTotpState(): TotpConfigState {
  const persisted = getStoreState().totp;
  if (persisted.enabled && persisted.secret) {
    return persisted;
  }
  const envSecret = (process.env.ADMIN_TOTP_SECRET || '').replace(/\s+/g, '').toUpperCase();
  if (envSecret && /^[A-Z2-7]{16,}$/.test(envSecret)) {
    return {
      enabled: true,
      secret: envSecret,
      pendingSecret: null,
      enabledAt: persisted.enabledAt || new Date().toISOString(),
    };
  }
  return persisted;
}

export function setPendingTotpSecret(secret: string): void {
  const s = getStoreState();
  s.totp.pendingSecret = secret;
  persistState(s);
}

export function activateTotpWithPendingSecret(): boolean {
  const s = getStoreState();
  if (!s.totp.pendingSecret) return false;
  s.totp.secret = s.totp.pendingSecret;
  s.totp.pendingSecret = null;
  s.totp.enabled = true;
  s.totp.enabledAt = new Date().toISOString();
  persistState(s);
  return true;
}

export function activateTotpWithSecret(secret: string): boolean {
  if (!secret || typeof secret !== 'string') return false;
  const s = getStoreState();
  s.totp.secret = secret;
  s.totp.pendingSecret = null;
  s.totp.enabled = true;
  s.totp.enabledAt = new Date().toISOString();
  persistState(s);
  return true;
}

export function disableTotp(): void {
  const s = getStoreState();
  s.totp.enabled = false;
  s.totp.secret = null;
  s.totp.pendingSecret = null;
  s.totp.enabledAt = null;
  persistState(s);
}

/* =====================================================================
   Optional Server-Side Database Status (Zero Secrets Exposed to Client)
   ===================================================================== */

export function getServerDatabaseStatus() {
  const supabaseUrl = process.env.SUPABASE_URL || '';
  const hasServiceRole = Boolean(process.env.SUPABASE_SERVICE_ROLE_KEY);
  const s = getStoreState();
  return {
    engine: supabaseUrl && hasServiceRole ? 'cloud+server-cache' : 'server-json-atomic',
    connected: true,
    persistent: true,
    catalogVersion: s.version,
    totalProducts: s.products.length,
    totalOrders: s.orders.length,
    externalDbConfigured: Boolean(supabaseUrl && hasServiceRole),
  };
}

/* =====================================================================
   Junior Managers (3-Layer Passwords) & Audit Trail (Master Admin Only)
   ===================================================================== */

export function isJuniorManagerExpired(manager: StoredJuniorManager | null | undefined): boolean {
  if (!manager || !manager.expiresAt) return false;
  const ts = Date.parse(manager.expiresAt);
  return Number.isFinite(ts) && Date.now() > ts;
}

export function getPublicJuniorManagers(): JuniorManagerRecord[] {
  const s = getStoreState();
  const onlineIds = getOnlineManagerIds();
  return s.juniorManagers.map((m) => ({
    id: m.id,
    name: m.name,
    active: m.active,
    createdAt: m.createdAt,
    updatedAt: m.updatedAt,
    lastLoginAt: m.lastLoginAt || null,
    expiresAt: m.expiresAt || null,
    isOnline: onlineIds.has(m.id),
    tokenVersion: m.tokenVersion || 1,
  }));
}

export function findMatchingJuniorManager(
  layer1: string,
  layer2: string,
  layer3: string
): StoredJuniorManager | null {
  const s = getStoreState();
  for (const m of s.juniorManagers) {
    if (!m.active || isJuniorManagerExpired(m)) continue;
    const matched = verifyLayerHashSet(
      layer1,
      layer2,
      layer3,
      {
        layer1Hash: m.layer1Hash,
        layer2Hash: m.layer2Hash,
        layer3Hash: m.layer3Hash,
      },
      Boolean(m.isDefault)
    );
    if (matched) return m;
  }
  return null;
}

export function createJuniorManager(
  name: string,
  layer1: string,
  layer2: string,
  layer3: string,
  durationDays?: number | null
): JuniorManagerRecord {
  const s = getStoreState();
  const nowMs = Date.now();
  const now = new Date(nowMs).toISOString();
  const cleanL1 = layer1.trim().normalize('NFC');
  const cleanL2 = layer2.trim().normalize('NFC');
  const cleanL3 = layer3.trim().normalize('NFC');
  const safeDays =
    typeof durationDays === 'number' && Number.isFinite(durationDays) && durationDays > 0
      ? Math.min(1825, Math.max(1, Math.round(durationDays)))
      : 1825;
  const expiresAt = new Date(nowMs + safeDays * 24 * 60 * 60 * 1000).toISOString();
  const record: StoredJuniorManager = {
    id: `mgr_${crypto.randomBytes(6).toString('hex')}`,
    name: name.trim().slice(0, 80),
    active: true,
    layer1Hash: hashPassword(cleanL1),
    layer2Hash: hashPassword(cleanL2),
    layer3Hash: hashPassword(cleanL3),
    isDefault: false,
    tokenVersion: 1,
    createdAt: now,
    updatedAt: now,
    lastLoginAt: null,
    expiresAt,
  };
  s.juniorManagers.push(record);
  persistState(s);
  return {
    id: record.id,
    name: record.name,
    active: record.active,
    createdAt: record.createdAt,
    updatedAt: record.updatedAt,
    lastLoginAt: null,
    expiresAt: record.expiresAt,
    isOnline: false,
    tokenVersion: 1,
  };
}

export function findJuniorManagerById(id: string): StoredJuniorManager | null {
  const s = getStoreState();
  return s.juniorManagers.find((m) => m.id === id) || null;
}

export function getMasterTokenVersion(): number {
  return getStoreState().masterTokenVersion || 1;
}

export function updateJuniorManagerMeta(
  id: string,
  updates: { name?: string; active?: boolean; expiresAt?: string | null }
): StoredJuniorManager | null {
  const s = getStoreState();
  const idx = s.juniorManagers.findIndex((m) => m.id === id);
  if (idx < 0) return null;
  if (typeof updates.name === 'string' && updates.name.trim()) {
    s.juniorManagers[idx].name = updates.name.trim().slice(0, 80);
  }
  if (typeof updates.active === 'boolean') {
    if (!updates.active && s.juniorManagers[idx].active !== false) {
      const activeCount = s.juniorManagers.filter((m) => m.active !== false).length;
      if (activeCount <= 1) {
        return s.juniorManagers[idx];
      }
    }
    s.juniorManagers[idx].active = updates.active;
    if (!updates.active) {
      s.juniorManagers[idx].tokenVersion = (s.juniorManagers[idx].tokenVersion || 1) + 1;
    }
  }
  if (updates.expiresAt !== undefined) {
    s.juniorManagers[idx].expiresAt = updates.expiresAt;
  }
  s.juniorManagers[idx].updatedAt = new Date().toISOString();
  persistState(s);
  return s.juniorManagers[idx];
}

export function extendJuniorManagerAccess(
  id: string,
  days = 1825
): StoredJuniorManager | null {
  const s = getStoreState();
  const idx = s.juniorManagers.findIndex((m) => m.id === id);
  if (idx < 0) return null;
  const safeDays = Math.min(1825, Math.max(30, Math.round(Number(days) || 1825)));
  const maxAllowedMs = Date.now() + 1825 * 24 * 60 * 60 * 1000;
  const currentExpMs = s.juniorManagers[idx].expiresAt ? Date.parse(s.juniorManagers[idx].expiresAt!) : 0;
  const baseMs = Number.isFinite(currentExpMs) && currentExpMs > Date.now() ? currentExpMs : Date.now();
  const targetMs = Math.min(maxAllowedMs, Math.max(Date.now() + safeDays * 24 * 60 * 60 * 1000, baseMs));
  s.juniorManagers[idx].expiresAt = new Date(targetMs).toISOString();
  s.juniorManagers[idx].active = true;
  s.juniorManagers[idx].updatedAt = new Date().toISOString();
  persistState(s);
  return s.juniorManagers[idx];
}

export function updateJuniorManagerPasswords(
  id: string,
  layer1: string,
  layer2: string,
  layer3: string
): StoredJuniorManager | null {
  const s = getStoreState();
  const idx = s.juniorManagers.findIndex((m) => m.id === id);
  if (idx < 0) return null;
  s.juniorManagers[idx].layer1Hash = hashPassword(layer1.trim().normalize('NFC'));
  s.juniorManagers[idx].layer2Hash = hashPassword(layer2.trim().normalize('NFC'));
  s.juniorManagers[idx].layer3Hash = hashPassword(layer3.trim().normalize('NFC'));
  // Once passwords are rotated manually by Master Admin, disable env fallback override
  s.juniorManagers[idx].isDefault = false;
  s.juniorManagers[idx].tokenVersion = (s.juniorManagers[idx].tokenVersion || 1) + 1;
  s.juniorManagers[idx].updatedAt = new Date().toISOString();
  persistState(s);
  return s.juniorManagers[idx];
}

export function revokeJuniorManagerDevices(id: string): StoredJuniorManager | null {
  const s = getStoreState();
  const idx = s.juniorManagers.findIndex((m) => m.id === id);
  if (idx < 0) return null;
  s.juniorManagers[idx].tokenVersion = (s.juniorManagers[idx].tokenVersion || 1) + 1;
  s.juniorManagers[idx].updatedAt = new Date().toISOString();
  persistState(s);
  return s.juniorManagers[idx];
}

export function revokeAllAdminDevices(): number {
  const s = getStoreState();
  s.masterTokenVersion = (s.masterTokenVersion || 1) + 1;
  for (const m of s.juniorManagers) {
    m.tokenVersion = (m.tokenVersion || 1) + 1;
  }
  persistState(s);
  return s.masterTokenVersion;
}

export function deleteJuniorManager(id: string): { ok: boolean; error?: string } {
  const s = getStoreState();
  if (s.juniorManagers.length <= 1) {
    return { ok: false, error: 'Não é possível eliminar o único gestor registado.' };
  }
  const prev = s.juniorManagers.length;
  s.juniorManagers = s.juniorManagers.filter((m) => m.id !== id);
  if (s.juniorManagers.length === prev) {
    return { ok: false, error: 'Gestor não encontrado.' };
  }
  persistState(s);
  return { ok: true };
}

export function recordManagerLogin(id: string): void {
  const s = getStoreState();
  const m = s.juniorManagers.find((item) => item.id === id);
  if (m) {
    m.lastLoginAt = new Date().toISOString();
    persistState(s);
  }
}

export function addAuditLog(entry: {
  managerId: string;
  managerName: string;
  role: AdminRole;
  action: string;
  details?: string;
}): void {
  const s = getStoreState();
  const event: AdminAuditEvent = {
    id: `aud_${crypto.randomBytes(6).toString('hex')}`,
    managerId: entry.managerId,
    managerName: entry.managerName,
    role: entry.role,
    action: entry.action,
    details: entry.details ? entry.details.slice(0, 260) : undefined,
    timestamp: new Date().toISOString(),
  };
  s.auditLogs.unshift(event);
  if (s.auditLogs.length > 500) {
    s.auditLogs = s.auditLogs.slice(0, 500);
  }
  persistState(s);
}

export function getAuditLogs(): AdminAuditEvent[] {
  return getStoreState().auditLogs;
}

/* =====================================================================
   Fecho do Dia (Daily Closing) — Consolidation, Tamper Lock & RBAC
   ===================================================================== */

function generateDailyClosingIntegrityHash(payload: {
  id: string;
  businessDate: string;
  totalOrders: number;
  grossSalesTotal: number;
  totalReceived: number;
  totalPendingPayment: number;
  closedAt: string;
  closedByManagerId: string;
}): string {
  const secret = process.env.INVOICE_SIGNING_SECRET || 'semsaida-ao-closing-sig';
  return crypto
    .createHmac('sha256', secret)
    .update(
      `${payload.id}|${payload.businessDate}|${payload.totalOrders}|${payload.grossSalesTotal}|${payload.totalReceived}|${payload.totalPendingPayment}|${payload.closedAt}|${payload.closedByManagerId}`
    )
    .digest('hex')
    .slice(0, 16)
    .toUpperCase();
}

export function getDailyClosingPreview(businessDate: string): DailyClosingPreview {
  const s = getStoreState();
  const safeDate = isValidBusinessDate(businessDate) ? businessDate : getTodayLuandaDate();
  const existing = s.dailyClosings.find((c) => c.businessDate === safeDate) || null;
  return computeDailyClosingPreview(s.orders, safeDate, existing, s.dailyClosings);
}

export function listDailyClosingsWithReconciliation(
  fromDate?: string,
  toDate?: string
): Array<{ closing: DailyClosingRecord; reconciliation: DailyClosingReconciliation }> {
  const s = getStoreState();
  const sorted = [...s.dailyClosings]
    .filter((c) => {
      if (fromDate && isValidBusinessDate(fromDate) && c.businessDate < fromDate) return false;
      if (toDate && isValidBusinessDate(toDate) && c.businessDate > toDate) return false;
      return true;
    })
    .sort((a, b) => b.businessDate.localeCompare(a.businessDate));

  return sorted.map((closing) => ({
    closing,
    reconciliation: computeDailyClosingReconciliation(s.orders, closing),
  }));
}

export function confirmDailyClosing(opts: {
  businessDate: string;
  notes?: string;
  actor: { managerId: string; name: string; role: AdminRole };
}):
  | { ok: true; closing: DailyClosingRecord; preview: DailyClosingPreview }
  | { ok: false; status: number; error: string } {
  const { businessDate, notes, actor } = opts;
  if (!isValidBusinessDate(businessDate)) {
    return { ok: false, status: 400, error: 'Data de fecho inválida. Utilize o formato AAAA-MM-DD.' };
  }

  const today = getTodayLuandaDate();
  if (businessDate > today) {
    return {
      ok: false,
      status: 400,
      error: `Não é possível confirmar o fecho de uma data futura (${businessDate}).`,
    };
  }

  const s = getStoreState();

  if (s.dailyClosings.some((c) => c.businessDate === businessDate)) {
    addAuditLog({
      managerId: actor.managerId,
      managerName: actor.name,
      role: actor.role,
      action: 'DAILY_CLOSING_DUPLICATE_BLOCKED',
      details: `Tentativa bloqueada de fecho duplicado para ${businessDate}`,
    });
    return {
      ok: false,
      status: 409,
      error: `O dia ${businessDate} já foi encerrado e selado. Não são permitidos fechos duplicados.`,
    };
  }

  if (actor.role !== 'MASTER_ADMIN' && businessDate !== today) {
    addAuditLog({
      managerId: actor.managerId,
      managerName: actor.name,
      role: actor.role,
      action: 'DAILY_CLOSING_PERMISSION_DENIED',
      details: `Gestor Júnior tentou fechar data retroativa (${businessDate}) sem autorização Master Admin`,
    });
    return {
      ok: false,
      status: 403,
      error: 'Apenas o Master Admin pode confirmar o fecho retroativo de dias anteriores.',
    };
  }

  const snapshot = buildDailyClosingSnapshotPayload(s.orders, businessDate, actor, notes);
  const id = `close_${businessDate}`;
  const closedAt = new Date().toISOString();
  const integrityHash = generateDailyClosingIntegrityHash({
    id,
    businessDate,
    totalOrders: snapshot.totalOrders,
    grossSalesTotal: snapshot.grossSalesTotal,
    totalReceived: snapshot.totalReceived,
    totalPendingPayment: snapshot.totalPendingPayment,
    closedAt,
    closedByManagerId: actor.managerId,
  });

  const record: DailyClosingRecord = {
    ...snapshot,
    id,
    closedAt,
    integrityHash,
    locked: true,
  };

  s.dailyClosings.unshift(record);
  s.dailyClosings.sort((a, b) => b.businessDate.localeCompare(a.businessDate));
  persistState(s);

  addAuditLog({
    managerId: actor.managerId,
    managerName: actor.name,
    role: actor.role,
    action: 'DAILY_CLOSING_CONFIRMED',
    details: `Fecho confirmado para ${businessDate} (${record.totalOrders} pedidos | Bruto: ${record.grossSalesTotal} Kz | Recebido: ${record.totalReceived} Kz | Pendente: ${record.totalPendingPayment} Kz)`,
  });

  const preview = computeDailyClosingPreview(s.orders, businessDate, record, s.dailyClosings);
  return { ok: true, closing: record, preview };
}

export function deleteOrdersForBusinessDate(opts: {
  businessDate: string;
  actor: { managerId: string; name: string; role: AdminRole };
}):
  | { ok: true; deletedCount: number; remainingOrders: number; businessDate: string }
  | { ok: false; status: number; error: string } {
  const { businessDate, actor } = opts;
  if (!isValidBusinessDate(businessDate)) {
    return { ok: false, status: 400, error: 'Data inválida. Utilize o formato AAAA-MM-DD.' };
  }
  const today = getTodayLuandaDate();
  if (businessDate > today) {
    return {
      ok: false,
      status: 400,
      error: `Não é possível eliminar pedidos de uma data futura (${businessDate}).`,
    };
  }

  const s = getStoreState();
  const toDelete = filterOrdersByBusinessDate(s.orders, businessDate);
  const toDeleteIds = new Set(toDelete.map((o) => o.id));
  const prevCount = s.orders.length;

  if (toDeleteIds.size > 0) {
    s.orders = s.orders.filter((o) => !toDeleteIds.has(o.id));
    persistState(s);
  }

  const deletedCount = prevCount - s.orders.length;
  addAuditLog({
    managerId: actor.managerId,
    managerName: actor.name,
    role: actor.role,
    action: 'DAILY_ORDERS_DELETED',
    details: `Eliminou ${deletedCount} pedido(s) e respetivos dados do dia ${businessDate} no Fecho do Dia`,
  });

  return {
    ok: true,
    deletedCount,
    remainingOrders: s.orders.length,
    businessDate,
  };
}

export function recordDailyClosingTamperAttempt(opts: {
  target: string;
  method: string;
  actor: { managerId: string; name: string; role: AdminRole };
}): void {
  addAuditLog({
    managerId: opts.actor.managerId,
    managerName: opts.actor.name,
    role: opts.actor.role,
    action: 'DAILY_CLOSING_TAMPER_BLOCKED',
    details: `Tentativa bloqueada (${opts.method}) de alteração/eliminação retroativa no fecho "${opts.target}"`,
  });
}

