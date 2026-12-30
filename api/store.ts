import crypto from 'crypto';
import fs from 'fs';
import QRCode from 'qrcode';

const FIREBASE_PROJECT_ID = 'uplifted-reducer-9pthm';
const FIRESTORE_DATABASE_ID = 'ai-studio-semsadalojaonlin-8c509a8b-4546-45ea-9579-d6f5c7845e02';
const TMP_DB_FILE = '/tmp/semsaida-store-v1.json';
const KV_KEY = 'semsaida:store_state:v1';
const SUPABASE_TABLE = 'store_state';
const SUPABASE_ROW_ID = 'main';

const DEFAULT_LAYER_HASHES = {
  layer1:
    'c03b85b519aedca612d04be884e2d491:d22cfe1042f6564578cc6b840d709685a87f2060ac7c45921ea6832d5093cd2bccfaa609f3ec664ab2e2b3365e654b285ab683ad293bf91c1b7cc83a44af39b7',
  layer2:
    'f971602cc56fd53b96b305734d170dab:998cfae0f2a7f3b18b3c015448daffd852ccbcd67fa41aa2388060609ec6fe42b8c52266ce588c7d6bef94c65f2dedf8f421d95e70d0c05757172aadd9267048',
  layer3:
    '0ef80bb411e5df867d5c76151b34d28e:aa9d05b27a6f5362a7706a7c2543249e4fa4ec89c9289f1da0b4bdce8910669a2862df781bf49ea8a4c55f52cc58a4d85e361fd040525abe46598efc4e330966',
};

const INITIAL_AD_BANNERS: any[] = [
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

const INITIAL_PROMO_VIDEOS: any[] = [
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

const INITIAL_CAMPAIGNS: any[] = [
  {
    id: 'campaign-black-friday',
    title: 'Black Friday Sem Saída',
    marqueeText:
      'BLACK FRIDAY SEM SAÍDA: Descontos imperdíveis em eletrodomésticos, cozinha e utilidades em Luanda! Aproveite já no Morro Bento e São Paulo.',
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
    marqueeText:
      'FELIZ NATAL COM A SEM SAÍDA: Ofertas festivas para a sua casa, presentes e eletrodomésticos com entrega rápida em toda Luanda!',
    season: 'NATAL',
    mediaType: 'image',
    mediaUrl: 'https://images.unsplash.com/photo-1512389142860-9c449e58a543?w=1200&q=80',
    bgColor: '#991B1B',
    textColor: '#FEF3C7',
    isActive: false,
    createdAt: '2026-01-01T00:00:00.000Z',
  },
];

// @STORE_SEED_START
const SEED_PRODUCTS: any[] = [];
const SEED_DELIVERY_ZONES: any[] = [{"id":"morro-bento","name":"Morro Bento (Sede)","fee":2500,"estimatedTime":"1 a 3 horas","status":"ATIVO"},{"id":"sao-paulo","name":"São Paulo (Loja)","fee":3000,"estimatedTime":"2 a 4 horas","status":"ATIVO"},{"id":"talatona","name":"Talatona","fee":3500,"estimatedTime":"Mesmo dia (2 a 5h)","status":"ATIVO"},{"id":"kilamba","name":"Centralidade do Kilamba","fee":4500,"estimatedTime":"Mesmo dia","status":"ATIVO"},{"id":"benfica","name":"Benfica","fee":4000,"estimatedTime":"Mesmo dia","status":"ATIVO"},{"id":"samba","name":"Samba","fee":3000,"estimatedTime":"2 a 4 horas","status":"ATIVO"},{"id":"palanca","name":"Palanca","fee":3000,"estimatedTime":"2 a 4 horas","status":"ATIVO"},{"id":"viana","name":"Viana / Estalagem / Zango","fee":5000,"estimatedTime":"24 horas","status":"ATIVO"},{"id":"maianga","name":"Maianga / Alvalade","fee":3000,"estimatedTime":"2 a 4 horas","status":"ATIVO"},{"id":"mutamba","name":"Mutamba / Ingombota / Miramar","fee":3000,"estimatedTime":"2 a 4 horas","status":"ATIVO"},{"id":"cacuaco","name":"Cacuaco","fee":6000,"estimatedTime":"24 horas","status":"ATIVO"}];
// @STORE_SEED_END

const DEFAULT_BANK_DETAILS = [
  {
    bankName: 'Banco BAI',
    iban: 'AO06.0040.0000.4815.7201.1015.4',
    accountHolder: 'Azenide - Comércio e Serviços (SU), LDA',
    mcxPhone: '951 000 202',
  },
  {
    bankName: 'Banco BFA',
    iban: 'AO06.0006.0000.5840.1234.1018.9',
    accountHolder: 'Azenide - Comércio e Serviços (SU), LDA',
    mcxPhone: '951 000 202',
  },
];

type PaymentMethod = 'DINHEIRO' | 'TPA_ENTREGA' | 'TRANSFERENCIA_MCX';
type AdminRole = 'MASTER_ADMIN' | 'GESTOR_JUNIOR';

interface DailyClosingPaymentBreakdown {
  method: PaymentMethod;
  label: string;
  ordersCount: number;
  totalAmount: number;
  receivedCount: number;
  receivedAmount: number;
  pendingCount: number;
  pendingAmount: number;
  canceledCount: number;
  canceledAmount: number;
}

interface DailyClosingRecord {
  id: string;
  businessDate: string;
  status: 'CLOSED';
  totalOrders: number;
  completedOrders: number;
  pendingOrders: number;
  processingOrders: number;
  canceledOrders: number;
  grossSalesTotal: number;
  canceledSalesTotal: number;
  totalReceived: number;
  totalPendingPayment: number;
  approvedOrdersCount: number;
  unapprovedActiveOrdersCount: number;
  paymentMethods: DailyClosingPaymentBreakdown[];
  orderIds: string[];
  orderNumbers: string[];
  pendingOrderIdsAtClose: string[];
  notes?: string;
  closedAt: string;
  closedByManagerId: string;
  closedByName: string;
  closedByRole: AdminRole;
  integrityHash: string;
  locked: true;
}

interface DailyClosingReconciliation {
  businessDate: string;
  currentTotalOrders: number;
  currentGrossSalesTotal: number;
  currentReceived: number;
  currentPendingPayment: number;
  subsequentlyPaidOrders: Array<{
    id: string;
    orderNumber: string;
    customerName: string;
    total: number;
    paymentMethod: PaymentMethod;
    approvedAt?: string;
    receiptNumber?: string;
  }>;
  subsequentlyCollectedAmount: number;
  subsequentlyCanceledOrders: Array<{
    id: string;
    orderNumber: string;
    customerName: string;
    total: number;
  }>;
  subsequentlyCanceledAmount: number;
  newOrdersAddedAfterClose: number;
  newOrdersAddedAfterCloseAmount: number;
  hasSubsequentChanges: boolean;
}

interface DailyClosingPriorDayCollection {
  orderId: string;
  orderNumber: string;
  customerName: string;
  originalBusinessDate: string;
  approvedAt: string;
  receiptNumber?: string;
  paymentMethod: PaymentMethod;
  total: number;
  wasOriginalDayClosed: boolean;
}

interface DailyClosingPreview {
  businessDate: string;
  isClosed: boolean;
  closing: DailyClosingRecord | null;
  liveConsolidation: {
    totalOrders: number;
    completedOrders: number;
    pendingOrders: number;
    processingOrders: number;
    canceledOrders: number;
    grossSalesTotal: number;
    canceledSalesTotal: number;
    totalReceived: number;
    totalPendingPayment: number;
    approvedOrdersCount: number;
    unapprovedActiveOrdersCount: number;
    paymentMethods: DailyClosingPaymentBreakdown[];
    orderIds: string[];
    orderNumbers: string[];
    pendingOrderIds: string[];
  };
  reconciliation: DailyClosingReconciliation | null;
  priorDayCollectionsApprovedOnDate: DailyClosingPriorDayCollection[];
  priorDayCollectionsTotal: number;
}

const LUANDA_OFFSET_MS = 60 * 60 * 1000;
const PAYMENT_METHOD_META: Array<{ method: PaymentMethod; label: string }> = [
  { method: 'DINHEIRO', label: 'Dinheiro na Entrega' },
  { method: 'TPA_ENTREGA', label: 'TPA na Entrega (Multicaixa)' },
  { method: 'TRANSFERENCIA_MCX', label: 'Transferência / MCX Express' },
];

function isValidBusinessDate(dateStr: unknown): dateStr is string {
  if (typeof dateStr !== 'string') return false;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return false;
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return (
    dt.getUTCFullYear() === y &&
    dt.getUTCMonth() === m - 1 &&
    dt.getUTCDate() === d
  );
}

function getTodayLuandaDate(): string {
  const shifted = new Date(Date.now() + LUANDA_OFFSET_MS);
  const year = shifted.getUTCFullYear();
  const month = String(shifted.getUTCMonth() + 1).padStart(2, '0');
  const day = String(shifted.getUTCDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function getLuandaDateString(dateInput?: string | Date | number): string {
  const date =
    dateInput === undefined
      ? new Date()
      : dateInput instanceof Date
      ? dateInput
      : new Date(dateInput);
  if (Number.isNaN(date.getTime())) {
    return getTodayLuandaDate();
  }
  const shifted = new Date(date.getTime() + LUANDA_OFFSET_MS);
  const year = shifted.getUTCFullYear();
  const month = String(shifted.getUTCMonth() + 1).padStart(2, '0');
  const day = String(shifted.getUTCDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function normalizeOrderPaymentMethod(method?: string): PaymentMethod {
  if (method === 'TPA_ENTREGA') return 'TPA_ENTREGA';
  if (method === 'TRANSFERENCIA_MCX') return 'TRANSFERENCIA_MCX';
  return 'DINHEIRO';
}

function filterOrdersByBusinessDate(orders: any[], businessDate: string): any[] {
  if (!isValidBusinessDate(businessDate)) return [];
  return orders
    .filter((o) => Boolean(o?.createdAt) && getLuandaDateString(o.createdAt) === businessDate)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

function aggregateOrdersForDate(ordersForDate: any[]) {
  const breakdownMap = new Map<PaymentMethod, DailyClosingPaymentBreakdown>();
  for (const meta of PAYMENT_METHOD_META) {
    breakdownMap.set(meta.method, {
      method: meta.method,
      label: meta.label,
      ordersCount: 0,
      totalAmount: 0,
      receivedCount: 0,
      receivedAmount: 0,
      pendingCount: 0,
      pendingAmount: 0,
      canceledCount: 0,
      canceledAmount: 0,
    });
  }

  let completedOrders = 0;
  let pendingOrders = 0;
  let processingOrders = 0;
  let canceledOrders = 0;
  let grossSalesTotal = 0;
  let canceledSalesTotal = 0;
  let totalReceived = 0;
  let totalPendingPayment = 0;
  let approvedOrdersCount = 0;
  let unapprovedActiveOrdersCount = 0;

  const orderIds: string[] = [];
  const orderNumbers: string[] = [];
  const pendingOrderIds: string[] = [];

  for (const order of ordersForDate) {
    const amount = Math.max(0, Number(order.total) || 0);
    const method = normalizeOrderPaymentMethod(order.paymentMethod);
    const bucket = breakdownMap.get(method)!;

    orderIds.push(order.id);
    orderNumbers.push(order.orderNumber);

    bucket.ordersCount += 1;

    if (order.status === 'CANCELADO') {
      canceledOrders += 1;
      canceledSalesTotal += amount;
      bucket.canceledCount += 1;
      bucket.canceledAmount += amount;
      continue;
    }

    grossSalesTotal += amount;
    bucket.totalAmount += amount;

    if (order.status === 'ENTREGUE') {
      completedOrders += 1;
    } else if (order.status === 'PENDENTE') {
      pendingOrders += 1;
    } else if (order.status === 'EM_PREPARACAO' || order.status === 'A_CAMINHO') {
      processingOrders += 1;
    }

    if (order.approved) {
      approvedOrdersCount += 1;
      totalReceived += amount;
      bucket.receivedCount += 1;
      bucket.receivedAmount += amount;
    } else {
      unapprovedActiveOrdersCount += 1;
      totalPendingPayment += amount;
      pendingOrderIds.push(order.id);
      bucket.pendingCount += 1;
      bucket.pendingAmount += amount;
    }
  }

  return {
    totalOrders: ordersForDate.length,
    completedOrders,
    pendingOrders,
    processingOrders,
    canceledOrders,
    grossSalesTotal,
    canceledSalesTotal,
    totalReceived,
    totalPendingPayment,
    approvedOrdersCount,
    unapprovedActiveOrdersCount,
    paymentMethods: Array.from(breakdownMap.values()),
    orderIds,
    orderNumbers,
    pendingOrderIds,
  };
}

function buildDailyClosingSnapshotPayload(
  allOrders: any[],
  businessDate: string,
  actor: { managerId: string; name: string; role: AdminRole },
  notes?: string
): Omit<DailyClosingRecord, 'id' | 'closedAt' | 'integrityHash' | 'locked'> {
  const ordersForDate = filterOrdersByBusinessDate(allOrders, businessDate);
  const agg = aggregateOrdersForDate(ordersForDate);
  const cleanNotes = typeof notes === 'string' && notes.trim() ? notes.trim().slice(0, 1200) : undefined;

  return {
    businessDate,
    status: 'CLOSED',
    totalOrders: agg.totalOrders,
    completedOrders: agg.completedOrders,
    pendingOrders: agg.pendingOrders,
    processingOrders: agg.processingOrders,
    canceledOrders: agg.canceledOrders,
    grossSalesTotal: agg.grossSalesTotal,
    canceledSalesTotal: agg.canceledSalesTotal,
    totalReceived: agg.totalReceived,
    totalPendingPayment: agg.totalPendingPayment,
    approvedOrdersCount: agg.approvedOrdersCount,
    unapprovedActiveOrdersCount: agg.unapprovedActiveOrdersCount,
    paymentMethods: agg.paymentMethods,
    orderIds: agg.orderIds,
    orderNumbers: agg.orderNumbers,
    pendingOrderIdsAtClose: agg.pendingOrderIds,
    notes: cleanNotes,
    closedByManagerId: actor.managerId,
    closedByName: actor.name,
    closedByRole: actor.role,
  };
}

function computeDailyClosingReconciliation(
  allOrders: any[],
  closing: DailyClosingRecord
): DailyClosingReconciliation {
  const ordersForDate = filterOrdersByBusinessDate(allOrders, closing.businessDate);
  const liveAgg = aggregateOrdersForDate(ordersForDate);
  const pendingAtCloseSet = new Set(closing.pendingOrderIdsAtClose || []);
  const orderIdsAtCloseSet = new Set(closing.orderIds || []);

  const subsequentlyPaidOrders: DailyClosingReconciliation['subsequentlyPaidOrders'] = [];
  let subsequentlyCollectedAmount = 0;

  const subsequentlyCanceledOrders: DailyClosingReconciliation['subsequentlyCanceledOrders'] = [];
  let subsequentlyCanceledAmount = 0;

  let newOrdersAddedAfterClose = 0;
  let newOrdersAddedAfterCloseAmount = 0;

  for (const order of ordersForDate) {
    const amount = Math.max(0, Number(order.total) || 0);
    const wasInClosing = orderIdsAtCloseSet.has(order.id);
    const wasPendingAtClose = pendingAtCloseSet.has(order.id);

    if (!wasInClosing) {
      newOrdersAddedAfterClose += 1;
      if (order.status !== 'CANCELADO') {
        newOrdersAddedAfterCloseAmount += amount;
      }
    }

    if (wasPendingAtClose && order.approved && order.status !== 'CANCELADO') {
      subsequentlyCollectedAmount += amount;
      subsequentlyPaidOrders.push({
        id: order.id,
        orderNumber: order.orderNumber,
        customerName: order.customer?.name || 'Cliente',
        total: amount,
        paymentMethod: normalizeOrderPaymentMethod(order.paymentMethod),
        approvedAt: order.approvedAt,
        receiptNumber: order.receiptNumber,
      });
    } else if (wasPendingAtClose && order.status === 'CANCELADO') {
      subsequentlyCanceledAmount += amount;
      subsequentlyCanceledOrders.push({
        id: order.id,
        orderNumber: order.orderNumber,
        customerName: order.customer?.name || 'Cliente',
        total: amount,
      });
    }
  }

  const hasSubsequentChanges =
    subsequentlyPaidOrders.length > 0 ||
    subsequentlyCanceledOrders.length > 0 ||
    newOrdersAddedAfterClose > 0 ||
    liveAgg.totalReceived !== closing.totalReceived ||
    liveAgg.totalPendingPayment !== closing.totalPendingPayment;

  return {
    businessDate: closing.businessDate,
    currentTotalOrders: liveAgg.totalOrders,
    currentGrossSalesTotal: liveAgg.grossSalesTotal,
    currentReceived: liveAgg.totalReceived,
    currentPendingPayment: liveAgg.totalPendingPayment,
    subsequentlyPaidOrders,
    subsequentlyCollectedAmount,
    subsequentlyCanceledOrders,
    subsequentlyCanceledAmount,
    newOrdersAddedAfterClose,
    newOrdersAddedAfterCloseAmount,
    hasSubsequentChanges,
  };
}

function computePriorDayCollectionsApprovedOnDate(
  allOrders: any[],
  businessDate: string,
  closedDates?: Set<string>
): DailyClosingPriorDayCollection[] {
  if (!isValidBusinessDate(businessDate)) return [];
  const results: DailyClosingPriorDayCollection[] = [];

  for (const order of allOrders) {
    if (!order.approved || !order.approvedAt || order.status === 'CANCELADO') continue;
    const orderDay = getLuandaDateString(order.createdAt);
    const approvedDay = getLuandaDateString(order.approvedAt);
    if (orderDay < businessDate && approvedDay === businessDate) {
      results.push({
        orderId: order.id,
        orderNumber: order.orderNumber,
        customerName: order.customer?.name || 'Cliente',
        originalBusinessDate: orderDay,
        approvedAt: order.approvedAt,
        receiptNumber: order.receiptNumber,
        paymentMethod: normalizeOrderPaymentMethod(order.paymentMethod),
        total: Math.max(0, Number(order.total) || 0),
        wasOriginalDayClosed: closedDates ? closedDates.has(orderDay) : false,
      });
    }
  }

  return results.sort((a, b) => new Date(b.approvedAt).getTime() - new Date(a.approvedAt).getTime());
}

function computeDailyClosingPreview(
  allOrders: any[],
  businessDate: string,
  existingClosing?: DailyClosingRecord | null,
  allClosings: DailyClosingRecord[] = []
): DailyClosingPreview {
  const ordersForDate = filterOrdersByBusinessDate(allOrders, businessDate);
  const liveConsolidation = aggregateOrdersForDate(ordersForDate);
  const closedDateSet = new Set(allClosings.map((c) => c.businessDate));
  if (existingClosing) {
    closedDateSet.add(existingClosing.businessDate);
  }

  const reconciliation = existingClosing
    ? computeDailyClosingReconciliation(allOrders, existingClosing)
    : null;

  const priorDayCollectionsApprovedOnDate = computePriorDayCollectionsApprovedOnDate(
    allOrders,
    businessDate,
    closedDateSet
  );
  const priorDayCollectionsTotal = priorDayCollectionsApprovedOnDate.reduce(
    (sum, item) => sum + item.total,
    0
  );

  return {
    businessDate,
    isClosed: Boolean(existingClosing),
    closing: existingClosing || null,
    liveConsolidation,
    reconciliation,
    priorDayCollectionsApprovedOnDate,
    priorDayCollectionsTotal,
  };
}

interface TotpConfigState {
  enabled: boolean;
  secret: string | null;
  pendingSecret: string | null;
  enabledAt: string | null;
}

interface StoredJuniorManager {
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

function isJuniorManagerExpired(manager: StoredJuniorManager | null | undefined): boolean {
  if (!manager || !manager.expiresAt) return false;
  const ts = Date.parse(manager.expiresAt);
  return Number.isFinite(ts) && Date.now() > ts;
}

interface StoreState {
  version: number;
  updatedAt: string;
  products: any[];
  categories: any[];
  banners: any[];
  videos: any[];
  campaigns: any[];
  deliveryZones: any[];
  customLogo: string | null;
  bankDetails: any[];
  orders: any[];
  orderSequence: number;
  invoiceSequence: number;
  totp: TotpConfigState;
  juniorManagers: StoredJuniorManager[];
  masterTokenVersion?: number;
  auditLogs: any[];
  dailyClosings: DailyClosingRecord[];
}

interface AdminSession {
  token: string;
  managerId: string;
  name: string;
  role: 'MASTER_ADMIN' | 'GESTOR_JUNIOR';
  createdAt: number;
  lastSeenAt: number;
  expiresAt: number;
  totpVerified: boolean;
  tokenVersion?: number;
  rememberedDevice?: boolean;
}

const SESSION_TTL_MS = 2 * 60 * 60 * 1000;
const MAX_REMEMBER_DAYS = 1825; // Up to 5 years
const BROWSER_COOKIE_MAX_AGE_SEC = 400 * 24 * 60 * 60; // RFC/Chromium 400-day cap (renewed automatically on session restore)
const DEVICE_REMEMBER_TTL_MS = MAX_REMEMBER_DAYS * 24 * 60 * 60 * 1000;
const DEVICE_COOKIE_NAME = 'semsaida_admin_device';
const CHALLENGE_TTL_MS = 10 * 60 * 1000;
const TOTP_SETUP_TTL_MS = 10 * 60 * 1000;
const BASE32_ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';

function resolveRememberTtlMs(rememberDays?: unknown): { days: number; ttlMs: number } {
  const num = Number(rememberDays);
  const days =
    Number.isFinite(num) && num > 0
      ? Math.min(MAX_REMEMBER_DAYS, Math.max(30, Math.round(num)))
      : MAX_REMEMBER_DAYS;
  return { days, ttlMs: days * 24 * 60 * 60 * 1000 };
}

let cachedState: StoreState | null = null;
let cachedStateIsFallback = false;
let lastExternalLoadAt = 0;
let lastLoadStatus = 0;
let externalRateLimitCooldownUntil = 0;
let stateGeneration = 0;
let inFlightExternalLoad: Promise<ExternalLoadResult> | null = null;
const PUBLIC_STATE_CACHE_TTL_MS = 3_000;
const ADMIN_READ_CACHE_TTL_MS = 2_000;
const DEFAULT_RATE_LIMIT_COOLDOWN_MS = 5_000;
const MAX_RATE_LIMIT_COOLDOWN_MS = 15_000;
let cachedCatalogPayloadKey = '';
let cachedCatalogPayloadJson = '';
let cachedProductsPayloadKey = '';
let cachedProductsPayloadJson = '';
const redisMetrics = {
  externalReads: 0,
  externalWrites: 0,
  cacheHits: 0,
  cacheMisses: 0,
  singleFlightShared: 0,
  skippedNoopWrites: 0,
  staleReadPrevented: 0,
  rateLimitedEvents: 0,
  readBytes: 0,
  writeBytes: 0,
  loadErrors: 0,
  saveErrors: 0,
  lastLoadLatencyMs: 0,
  lastSaveLatencyMs: 0,
};
const revokedTokens = new Set<string>();
const orderIdempotencyMap = new Map<string, any>();

/* =====================================================================
   Cryptographic Helpers (Identical to server/security.ts)
   ===================================================================== */

function timingSafeStringEqual(a: string, b: string): boolean {
  const hashA = crypto.createHash('sha256').update(a).digest();
  const hashB = crypto.createHash('sha256').update(b).digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${hash}`;
}

function verifyScryptHash(password: string, storedHash: string): boolean {
  if (!password || !storedHash || !storedHash.includes(':')) return false;
  const [salt, keyHex] = storedHash.split(':');
  if (!salt || !keyHex) return false;
  try {
    const keyBuf = Buffer.from(keyHex, 'hex');
    const derived = crypto.scryptSync(password, salt, keyBuf.length);
    if (keyBuf.length !== derived.length) return false;
    return crypto.timingSafeEqual(keyBuf, derived);
  } catch {
    return false;
  }
}

function verifyLayerHashSet(
  layer1: string,
  layer2: string,
  layer3: string,
  hashes: { layer1Hash: string; layer2Hash: string; layer3Hash: string },
  allowEnvOverride = false
): boolean {
  const checkLayer = (input: string, envVarName: string, storedHash: string): boolean => {
    if (typeof input !== 'string' || input.length === 0) return false;
    const normalizedInput = input.trim().normalize('NFC');
    if (normalizedInput.length === 0) return false;

    if (allowEnvOverride) {
      const envVal = process.env[envVarName];
      if (envVal && envVal.length > 0) {
        const normalizedEnv = envVal.trim().normalize('NFC');
        return (
          timingSafeStringEqual(input, envVal) ||
          (normalizedInput !== input || normalizedEnv !== envVal
            ? timingSafeStringEqual(normalizedInput, normalizedEnv)
            : false)
        );
      }
    }

    if (verifyScryptHash(input, storedHash)) return true;
    if (normalizedInput !== input) {
      return verifyScryptHash(normalizedInput, storedHash);
    }
    return false;
  };

  return (
    checkLayer(layer1, 'ADMIN_LAYER1_PASSWORD', hashes.layer1Hash) &&
    checkLayer(layer2, 'ADMIN_LAYER2_PASSWORD', hashes.layer2Hash) &&
    checkLayer(layer3, 'ADMIN_LAYER3_PASSWORD', hashes.layer3Hash)
  );
}

function getTokenSigningSecret(): string {
  return (
    process.env.INVOICE_SIGNING_SECRET ||
    process.env.ADMIN_LAYER3_PASSWORD ||
    crypto.createHash('sha256').update(DEFAULT_LAYER_HASHES.layer3).digest('hex')
  );
}

function getTotpSetupAesKey(): Buffer {
  return crypto.createHash('sha256').update(`totp-setup:${getTokenSigningSecret()}`).digest();
}

function createTotpSetupToken(managerId: string, secret: string): string {
  const now = Date.now();
  const payload = JSON.stringify({
    t: 'totp_init',
    managerId,
    secret,
    iat: now,
    exp: now + TOTP_SETUP_TTL_MS,
    jti: crypto.randomBytes(6).toString('hex'),
  });
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv('aes-256-gcm', getTotpSetupAesKey(), iv);
  const ciphertext = Buffer.concat([cipher.update(payload, 'utf8'), cipher.final()]);
  const tag = cipher.getAuthTag();
  return `ts1.${iv.toString('base64url')}.${tag.toString('base64url')}.${ciphertext.toString('base64url')}`;
}

function verifyTotpSetupToken(token: string | undefined, expectedManagerId: string): string | null {
  if (!token || typeof token !== 'string' || !token.startsWith('ts1.') || revokedTokens.has(token)) {
    return null;
  }
  const parts = token.split('.');
  if (parts.length !== 4) return null;
  const [, ivB64, tagB64, dataB64] = parts;
  if (!ivB64 || !tagB64 || !dataB64) return null;
  try {
    const iv = Buffer.from(ivB64, 'base64url');
    const tag = Buffer.from(tagB64, 'base64url');
    const ciphertext = Buffer.from(dataB64, 'base64url');
    if (iv.length !== 12 || tag.length !== 16) return null;
    const decipher = crypto.createDecipheriv('aes-256-gcm', getTotpSetupAesKey(), iv);
    decipher.setAuthTag(tag);
    const decrypted = Buffer.concat([decipher.update(ciphertext), decipher.final()]).toString('utf8');
    const parsed = JSON.parse(decrypted) as {
      t?: string;
      managerId?: string;
      secret?: string;
      exp?: number;
    };
    if (
      parsed.t !== 'totp_init' ||
      parsed.managerId !== expectedManagerId ||
      typeof parsed.secret !== 'string' ||
      !parsed.secret ||
      typeof parsed.exp !== 'number' ||
      Date.now() > parsed.exp
    ) {
      return null;
    }
    return parsed.secret;
  } catch {
    return null;
  }
}

function signStatelessPayload(payload: Record<string, unknown>): string {
  const encoded = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = crypto
    .createHmac('sha256', getTokenSigningSecret())
    .update(encoded)
    .digest('base64url');
  return `v1.${encoded}.${sig}`;
}

function verifyStatelessPayload<T extends Record<string, unknown>>(token: string): T | null {
  if (!token || !token.startsWith('v1.')) return null;
  const parts = token.split('.');
  if (parts.length !== 3) return null;
  const [, encoded, sig] = parts;
  if (!encoded || !sig) return null;
  const expectedSig = crypto
    .createHmac('sha256', getTokenSigningSecret())
    .update(encoded)
    .digest('base64url');
  if (!timingSafeStringEqual(sig, expectedSig)) return null;
  try {
    const parsed = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8')) as T;
    if (typeof parsed.exp === 'number' && Date.now() > parsed.exp) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

function createChallengeToken(managerId: string, managerName: string): string {
  const now = Date.now();
  return signStatelessPayload({
    t: 'chl',
    managerId,
    managerName,
    iat: now,
    exp: now + CHALLENGE_TTL_MS,
    jti: crypto.randomBytes(6).toString('hex'),
  });
}

function verifyChallengeToken(
  token: string | undefined
): { managerId: string; managerName: string } | null {
  if (!token || revokedTokens.has(token)) return null;
  const decoded = verifyStatelessPayload<{
    t?: string;
    managerId?: string;
    managerName?: string;
  }>(token);
  if (!decoded || decoded.t !== 'chl' || !decoded.managerId || !decoded.managerName) {
    return null;
  }
  return {
    managerId: decoded.managerId,
    managerName: decoded.managerName,
  };
}

function createSessionToken(options: {
  role: 'MASTER_ADMIN' | 'GESTOR_JUNIOR';
  managerId: string;
  name: string;
  totpVerified: boolean;
  tokenVersion?: number;
  rememberedDevice?: boolean;
  ttlMs?: number;
}): AdminSession {
  const now = Date.now();
  const ttl = options.rememberedDevice ? (options.ttlMs || DEVICE_REMEMBER_TTL_MS) : SESSION_TTL_MS;
  const expiresAt = now + ttl;
  const ver = options.tokenVersion || 1;
  const token = signStatelessPayload({
    t: options.rememberedDevice ? 'dev' : 'adm',
    id: options.managerId,
    name: options.name,
    role: options.role,
    totp: options.totpVerified,
    ver,
    iat: now,
    exp: expiresAt,
    jti: crypto.randomBytes(8).toString('hex'),
  });
  return {
    token,
    managerId: options.managerId,
    name: options.name,
    role: options.role,
    createdAt: now,
    lastSeenAt: now,
    expiresAt,
    totpVerified: options.totpVerified,
    tokenVersion: ver,
    rememberedDevice: Boolean(options.rememberedDevice),
  };
}

function verifyRawAdminToken(token: string | undefined, state: StoreState): AdminSession | null {
  if (!token || revokedTokens.has(token)) return null;

  const decoded = verifyStatelessPayload<{
    t?: string;
    id?: string;
    name?: string;
    role?: 'MASTER_ADMIN' | 'GESTOR_JUNIOR';
    totp?: boolean;
    ver?: number;
    iat?: number;
    exp?: number;
  }>(token);

  if (
    !decoded ||
    (decoded.t !== 'adm' && decoded.t !== 'dev') ||
    !decoded.id ||
    !decoded.name ||
    !decoded.role
  ) {
    return null;
  }

  const tokenVer = typeof decoded.ver === 'number' ? decoded.ver : 1;

  if (decoded.role === 'GESTOR_JUNIOR') {
    const match = state.juniorManagers.find((m) => m.id === decoded.id);
    if (!match || !match.active || isJuniorManagerExpired(match)) return null;
    if ((match.tokenVersion || 1) !== tokenVer) return null;
  } else {
    if ((state.masterTokenVersion || 1) !== tokenVer) return null;
    if (state.totp.enabled && !decoded.totp) return null;
  }

  return {
    token,
    managerId: decoded.id,
    name: decoded.name,
    role: decoded.role,
    createdAt: decoded.iat || Date.now(),
    lastSeenAt: Date.now(),
    expiresAt: decoded.exp || Date.now() + SESSION_TTL_MS,
    totpVerified: Boolean(decoded.totp),
    tokenVersion: tokenVer,
    rememberedDevice: decoded.t === 'dev',
  };
}

function verifySessionToken(req: any, state: StoreState): AdminSession | null {
  const auth = String(req.headers?.authorization || '');
  if (!auth.startsWith('Bearer ')) return null;
  const token = auth.slice(7).trim();
  return verifyRawAdminToken(token, state);
}

function extractDeviceCookieToken(req: any): string | undefined {
  const raw = String(req.headers?.cookie || '');
  if (!raw) return undefined;
  for (const part of raw.split(';')) {
    const idx = part.indexOf('=');
    if (idx <= 0) continue;
    const key = part.slice(0, idx).trim();
    if (key !== DEVICE_COOKIE_NAME) continue;
    const val = part.slice(idx + 1).trim();
    if (!val) return undefined;
    try {
      return decodeURIComponent(val);
    } catch {
      return val;
    }
  }
  return undefined;
}

function isHttpsReq(req: any): boolean {
  const proto = String(req.headers?.['x-forwarded-proto'] || '').toLowerCase();
  return Boolean(req.secure || proto.includes('https') || process.env.VERCEL === '1');
}

function setDeviceRememberCookie(
  req: any,
  res: any,
  token: string,
  ttlMs = DEVICE_REMEMBER_TTL_MS
): void {
  const maxAgeSec = Math.max(60, Math.min(BROWSER_COOKIE_MAX_AGE_SEC, Math.floor(ttlMs / 1000)));
  const encoded = encodeURIComponent(token);
  const attrs = isHttpsReq(req)
    ? `Path=/; Max-Age=${maxAgeSec}; HttpOnly; Secure; SameSite=None; Partitioned`
    : `Path=/; Max-Age=${maxAgeSec}; HttpOnly; SameSite=Lax`;
  res.setHeader('Set-Cookie', `${DEVICE_COOKIE_NAME}=${encoded}; ${attrs}`);
}

function clearDeviceRememberCookie(req: any, res: any): void {
  const attrs = isHttpsReq(req)
    ? 'Path=/; Max-Age=0; HttpOnly; Secure; SameSite=None; Partitioned'
    : 'Path=/; Max-Age=0; HttpOnly; SameSite=Lax';
  res.setHeader('Set-Cookie', `${DEVICE_COOKIE_NAME}=; ${attrs}`);
}

function isSameOriginOrSafeCookieRequest(req: any): boolean {
  const origin = req.headers?.origin;
  if (!origin) return true;
  const host = String(req.headers?.['x-forwarded-host'] || req.headers?.host || '')
    .split(',')[0]
    .trim();
  if (!host) return false;
  try {
    return new URL(String(origin)).host === host;
  } catch {
    return false;
  }
}

function base32Encode(buffer: Buffer): string {
  let bits = 0;
  let value = 0;
  let output = '';
  for (let i = 0; i < buffer.length; i++) {
    value = (value << 8) | buffer[i];
    bits += 8;
    while (bits >= 5) {
      output += BASE32_ALPHABET[(value >>> (bits - 5)) & 31];
      bits -= 5;
    }
  }
  if (bits > 0) {
    output += BASE32_ALPHABET[(value << (5 - bits)) & 31];
  }
  return output;
}

function base32Decode(encoded: string): Buffer {
  const clean = encoded.replace(/=+$/, '').replace(/\s+/g, '').toUpperCase();
  let bits = 0;
  let value = 0;
  const bytes: number[] = [];
  for (let i = 0; i < clean.length; i++) {
    const idx = BASE32_ALPHABET.indexOf(clean[i]);
    if (idx === -1) throw new Error('Invalid base32');
    value = (value << 5) | idx;
    bits += 5;
    if (bits >= 8) {
      bytes.push((value >>> (bits - 8)) & 255);
      bits -= 8;
    }
  }
  return Buffer.from(bytes);
}

function generateTotpSecret(byteLength = 20): string {
  return base32Encode(crypto.randomBytes(byteLength));
}

function computeTotpCode(secret: string, counter: number, digits = 6): string {
  const key = base32Decode(secret);
  const buf = Buffer.alloc(8);
  let temp = counter;
  for (let i = 7; i >= 0; i--) {
    buf[i] = temp & 0xff;
    temp = Math.floor(temp / 256);
  }
  const hmac = crypto.createHmac('sha1', key).update(buf).digest();
  const offset = hmac[hmac.length - 1] & 0x0f;
  const binary =
    ((hmac[offset] & 0x7f) << 24) |
    ((hmac[offset + 1] & 0xff) << 16) |
    ((hmac[offset + 2] & 0xff) << 8) |
    (hmac[offset + 3] & 0xff);
  return (binary % Math.pow(10, digits)).toString().padStart(digits, '0');
}

function verifyTotpToken(secret: string, code: string, window = 2): boolean {
  if (!secret || !code) return false;
  const cleanCode = String(code).replace(/\D/g, '');
  if (cleanCode.length !== 6) return false;
  const currentCounter = Math.floor(Date.now() / 1000 / 30);
  try {
    for (let delta = -window; delta <= window; delta++) {
      if (timingSafeStringEqual(cleanCode, computeTotpCode(secret, currentCounter + delta, 6))) {
        return true;
      }
    }
    return false;
  } catch {
    return false;
  }
}

function buildOtpAuthUri(
  secret: string,
  accountName = 'Master Admin Sem Saida',
  issuer = 'Sem Saida Luanda'
): string {
  const label = `${encodeURIComponent(issuer)}:${encodeURIComponent(accountName)}`;
  const params = new URLSearchParams({
    secret,
    issuer,
    algorithm: 'SHA1',
    digits: '6',
    period: '30',
  });
  return `otpauth://totp/${label}?${params.toString().replace(/\+/g, '%20')}`;
}

const EPHEMERAL_INTEGRITY_SECRET = crypto.randomBytes(32).toString('hex');

function generateDocumentVerificationHash(
  orderNumber: string,
  invoiceNumber: string,
  receiptNumber: string,
  total: number
): string {
  const secret = process.env.INVOICE_SIGNING_SECRET || EPHEMERAL_INTEGRITY_SECRET;
  return crypto
    .createHmac('sha256', secret)
    .update(`${orderNumber}|${invoiceNumber}|${receiptNumber}|${total}`)
    .digest('hex')
    .slice(0, 12)
    .toUpperCase();
}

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
  const secret = process.env.INVOICE_SIGNING_SECRET || EPHEMERAL_INTEGRITY_SECRET;
  return crypto
    .createHmac('sha256', secret)
    .update(
      `${payload.id}|${payload.businessDate}|${payload.totalOrders}|${payload.grossSalesTotal}|${payload.totalReceived}|${payload.totalPendingPayment}|${payload.closedAt}|${payload.closedByManagerId}`
    )
    .digest('hex')
    .slice(0, 16)
    .toUpperCase();
}

function isSafeImageUrl(url: unknown): boolean {
  if (typeof url !== 'string' || !url.trim()) return false;
  const trimmed = url.trim();
  if (trimmed.startsWith('/uploads/') || trimmed.startsWith('/assets/')) return true;
  if (/^data:image\/(png|jpeg|jpg|webp|gif|avif);base64,[A-Za-z0-9+/=]+$/i.test(trimmed)) {
    return trimmed.length <= 5_600_000;
  }
  if (trimmed.startsWith('data:')) return false;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

function isSafeLinkUrl(url: unknown): boolean {
  if (typeof url !== 'string' || !url.trim()) return true;
  const trimmed = url.trim();
  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

function normalizePhoneDigits(phone: unknown): string {
  const digits = String(phone || '').replace(/\D/g, '');
  if (digits.startsWith('244') && digits.length === 12) return digits.slice(3);
  return digits.length > 9 ? digits.slice(-9) : digits;
}

const rateLimitBuckets = new Map<string, number[]>();

function getClientIp(req: any): string {
  const fwd = req.headers?.['x-forwarded-for'];
  if (typeof fwd === 'string' && fwd.trim()) {
    return fwd.split(',')[0].trim();
  }
  return String(req.socket?.remoteAddress || 'unknown');
}

function checkRateLimit(bucketKey: string, limit: number, windowMs: number): boolean {
  const now = Date.now();
  const prev = rateLimitBuckets.get(bucketKey) || [];
  const active = prev.filter((ts) => now - ts < windowMs);
  if (active.length >= limit) {
    rateLimitBuckets.set(bucketKey, active);
    return false;
  }
  active.push(now);
  if (rateLimitBuckets.size > 4000) {
    const oldest = rateLimitBuckets.keys().next().value;
    if (oldest !== undefined) rateLimitBuckets.delete(oldest);
  }
  rateLimitBuckets.set(bucketKey, active);
  return true;
}

/* =====================================================================
   Store Initialization & Multi-Backend Persistence (KV / Supabase / Firestore / /tmp)
   ===================================================================== */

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

const DEFAULT_STORE_CATEGORIES = [
  { id: 'eletrodomesticos', name: 'Eletrodomésticos', description: 'Fogões, geleiras, micro-ondas, TVs, ar-condicionado e máquinas de lavar', iconName: 'Flame', itemCount: 0 },
  { id: 'utensilios-cozinha', name: 'Utensílios de Cozinha', description: 'Panelas de granito, facas chef, batedeiras, liquidificadores e taças', iconName: 'ChefHat', itemCount: 0 },
  { id: 'pequenos-eletronicos', name: 'Pequenos Eletrónicos', description: 'Colunas Bluetooth, fones ANC, smartwatches, ring lights e tosquiadeiras', iconName: 'Speaker', itemCount: 0 },
  { id: 'malas-acessorios', name: 'Malas, Pastas e Acessórios', description: 'Mochilas reforçadas, pastas de couro, malas de viagem rígidas e carteiras', iconName: 'Briefcase', itemCount: 0 },
  { id: 'variedades-utilidades', name: 'Variedades e Utilidades', description: 'Air fryers, garrafas térmicas LED, ferros a vapor e ventiladores', iconName: 'Sparkles', itemCount: 0 },
  { id: 'material-escolar', name: 'Material Escolar', description: 'Mochilas escolares, kits de cadernos, lápis de cor, calculadoras e estojos', iconName: 'BookOpen', itemCount: 0 },
  { id: 'material-escritorio', name: 'Material de Escritório', description: 'Resmas de papel A4, organizadores de mesa, agrafadores, dossiers e quadros', iconName: 'FileText', itemCount: 0 },
  { id: 'plasticos', name: 'Plásticos e Utilidades', description: 'Caixas organizadoras, potes herméticos, gaveteiros, bacias e baldes', iconName: 'Package', itemCount: 0 },
];

const ALLOWED_CATEGORY_ICON_NAMES = new Set([
  'Package', 'Flame', 'ChefHat', 'Speaker', 'Smartphone', 'Briefcase', 'Sparkles',
  'BookOpen', 'FileText', 'ShoppingBag', 'Shirt', 'Home', 'Heart', 'Wrench',
  'Gift', 'Tag', 'Star', 'Layers',
]);

function createInitialState(): StoreState {
  return {
    version: 1,
    updatedAt: new Date().toISOString(),
    products: [],
    categories: JSON.parse(JSON.stringify(DEFAULT_STORE_CATEGORIES)),
    banners: JSON.parse(JSON.stringify(INITIAL_AD_BANNERS)),
    videos: JSON.parse(JSON.stringify(INITIAL_PROMO_VIDEOS)),
    campaigns: JSON.parse(JSON.stringify(INITIAL_CAMPAIGNS)),
    deliveryZones: JSON.parse(JSON.stringify(SEED_DELIVERY_ZONES)),
    customLogo: null,
    bankDetails: JSON.parse(JSON.stringify(DEFAULT_BANK_DETAILS)),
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

function normalizeState(parsed: Partial<StoreState> | null | undefined): StoreState {
  const base = createInitialState();
  if (!parsed || typeof parsed !== 'object') return base;
  return {
    ...base,
    ...parsed,
    version: typeof parsed.version === 'number' ? parsed.version : base.version,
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
    bankDetails:
      Array.isArray(parsed.bankDetails) && parsed.bankDetails.length > 0
        ? parsed.bankDetails
        : base.bankDetails,
    orders: Array.isArray(parsed.orders)
      ? parsed.orders.filter((o) => o && typeof o === 'object' && typeof o.id === 'string')
      : [],
    totp: (() => {
      const envSecret = (process.env.ADMIN_TOTP_SECRET || '').replace(/\s+/g, '').toUpperCase();
      if (parsed.totp && parsed.totp.enabled && parsed.totp.secret) {
        return {
          enabled: true,
          secret: parsed.totp.secret,
          pendingSecret: parsed.totp.pendingSecret || null,
          enabledAt: parsed.totp.enabledAt || null,
        };
      }
      if (envSecret && /^[A-Z2-7]{16,}$/.test(envSecret)) {
        return {
          enabled: true,
          secret: envSecret,
          pendingSecret: null,
          enabledAt: parsed.totp?.enabledAt || new Date().toISOString(),
        };
      }
      return parsed.totp
        ? {
            enabled: Boolean(parsed.totp.enabled),
            secret: parsed.totp.secret || null,
            pendingSecret: parsed.totp.pendingSecret || null,
            enabledAt: parsed.totp.enabledAt || null,
          }
        : base.totp;
    })(),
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
    masterTokenVersion:
      typeof parsed.masterTokenVersion === 'number' ? parsed.masterTokenVersion : 1,
    auditLogs: Array.isArray(parsed.auditLogs) ? parsed.auditLogs : [],
    dailyClosings: Array.isArray(parsed.dailyClosings) ? parsed.dailyClosings : [],
  };
}

function getExternalBackendConfig(): {
  kind: 'kv' | 'supabase' | 'none';
  url: string;
  token: string;
} {
  const kvUrl = (process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL || '').trim();
  const kvToken = (process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN || '').trim();
  if (kvUrl && kvToken) {
    return { kind: 'kv', url: kvUrl.replace(/\/+$/, ''), token: kvToken };
  }
  const supaUrl = (process.env.SUPABASE_URL || '').trim();
  const supaKey = (process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim();
  if (supaUrl && supaKey) {
    return { kind: 'supabase', url: supaUrl.replace(/\/+$/, ''), token: supaKey };
  }
  return { kind: 'none', url: '', token: '' };
}

type ExternalLoadResult =
  | { ok: true; found: true; data: Partial<StoreState> }
  | { ok: true; found: false; data: null }
  | { ok: false; error: string; status?: number; rateLimited?: boolean; retryAfterMs?: number };

function parseRetryAfterMs(headerVal: string | null): number {
  if (!headerVal) return DEFAULT_RATE_LIMIT_COOLDOWN_MS;
  const trimmed = headerVal.trim();
  const asSeconds = Number(trimmed);
  if (Number.isFinite(asSeconds) && asSeconds > 0) {
    return Math.min(Math.max(Math.round(asSeconds * 1000), 3_000), MAX_RATE_LIMIT_COOLDOWN_MS);
  }
  const asDate = Date.parse(trimmed);
  if (Number.isFinite(asDate)) {
    const delta = asDate - Date.now();
    if (delta > 0) {
      return Math.min(Math.max(delta, 3_000), MAX_RATE_LIMIT_COOLDOWN_MS);
    }
  }
  return DEFAULT_RATE_LIMIT_COOLDOWN_MS;
}

async function loadFromExternalBackendOnce(timeoutMs = 8000): Promise<ExternalLoadResult> {
  const cfg = getExternalBackendConfig();
  if (cfg.kind === 'none') return { ok: true, found: false, data: null };
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    if (cfg.kind === 'kv') {
      const t0 = Date.now();
      const res = await fetch(`${cfg.url}/get/${encodeURIComponent(KV_KEY)}`, {
        headers: { Authorization: `Bearer ${cfg.token}` },
        signal: controller.signal,
      });
      if (!res.ok) {
        redisMetrics.loadErrors += 1;
        if (res.status === 429) {
          redisMetrics.rateLimitedEvents += 1;
          return {
            ok: false,
            status: 429,
            rateLimited: true,
            retryAfterMs: parseRetryAfterMs(res.headers.get('retry-after')),
            error: 'Limite temporário de pedidos da base de dados (HTTP 429).',
          };
        }
        return { ok: false, status: res.status, error: `KV HTTP ${res.status}` };
      }
      const rawText = await res.text();
      redisMetrics.externalReads += 1;
      redisMetrics.readBytes += Buffer.byteLength(rawText, 'utf8');
      redisMetrics.lastLoadLatencyMs = Date.now() - t0;
      const json: any = JSON.parse(rawText);
      if (typeof json?.result === 'string' && json.result) {
        return { ok: true, found: true, data: JSON.parse(json.result) as Partial<StoreState> };
      }
      if (json?.result && typeof json.result === 'object') {
        return { ok: true, found: true, data: json.result as Partial<StoreState> };
      }
      return { ok: true, found: false, data: null };
    }

    if (cfg.kind === 'supabase') {
      const t0 = Date.now();
      const res = await fetch(
        `${cfg.url}/rest/v1/${SUPABASE_TABLE}?id=eq.${encodeURIComponent(SUPABASE_ROW_ID)}&select=payload`,
        {
          headers: {
            apikey: cfg.token,
            Authorization: `Bearer ${cfg.token}`,
          },
          signal: controller.signal,
        }
      );
      if (!res.ok) {
        redisMetrics.loadErrors += 1;
        if (res.status === 429) {
          redisMetrics.rateLimitedEvents += 1;
          return {
            ok: false,
            status: 429,
            rateLimited: true,
            retryAfterMs: parseRetryAfterMs(res.headers.get('retry-after')),
            error: 'Limite temporário de pedidos da base de dados (HTTP 429).',
          };
        }
        return { ok: false, status: res.status, error: `Supabase HTTP ${res.status}` };
      }
      const rawText = await res.text();
      redisMetrics.externalReads += 1;
      redisMetrics.readBytes += Buffer.byteLength(rawText, 'utf8');
      redisMetrics.lastLoadLatencyMs = Date.now() - t0;
      const rows: any = JSON.parse(rawText);
      if (Array.isArray(rows) && rows[0]?.payload) {
        return { ok: true, found: true, data: rows[0].payload as Partial<StoreState> };
      }
      return { ok: true, found: false, data: null };
    }
  } catch (err: any) {
    redisMetrics.loadErrors += 1;
    return { ok: false, error: err?.message || 'Timeout/erro de ligação à base de dados.' };
  } finally {
    clearTimeout(timer);
  }
  return { ok: false, error: 'Backend externo inválido.' };
}

async function loadFromExternalBackend(): Promise<ExternalLoadResult> {
  if (Date.now() < externalRateLimitCooldownUntil) {
    return {
      ok: false,
      status: 429,
      rateLimited: true,
      error: 'Limite temporário de pedidos da base de dados (HTTP 429).',
    };
  }
  if (inFlightExternalLoad) {
    redisMetrics.singleFlightShared += 1;
    return inFlightExternalLoad;
  }
  const run = (async (): Promise<ExternalLoadResult> => {
    const first = await loadFromExternalBackendOnce(3500);
    if (first.ok === true) return first;
    // Never retry immediately on HTTP 429 (Rate exceeded): enter a short cooldown instead.
    if (first.ok === false && first.rateLimited) {
      const cooldownMs = first.retryAfterMs || DEFAULT_RATE_LIMIT_COOLDOWN_MS;
      externalRateLimitCooldownUntil = Date.now() + cooldownMs;
      console.warn(`[CATALOG_SYNC] External backend rate-limited (429), cooling down for ${cooldownMs}ms`);
      return first;
    }
    // Retry once quickly on transient timeout/network/5xx error (total <=7.5s, safely under Vercel 10s limit).
    const firstErr = 'error' in first ? first.error : 'unknown';
    console.warn('[CATALOG_SYNC] External load failed, retrying once:', firstErr);
    const second = await loadFromExternalBackendOnce(4000);
    if (second.ok === false && second.rateLimited) {
      const cooldownMs = second.retryAfterMs || DEFAULT_RATE_LIMIT_COOLDOWN_MS;
      externalRateLimitCooldownUntil = Date.now() + cooldownMs;
    }
    return second;
  })();
  inFlightExternalLoad = run;
  try {
    return await run;
  } finally {
    if (inFlightExternalLoad === run) {
      inFlightExternalLoad = null;
    }
  }
}

async function saveToExternalBackend(state: StoreState): Promise<{ ok: boolean; error?: string; status?: number }> {
  const cfg = getExternalBackendConfig();
  if (cfg.kind === 'none') return { ok: true };
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 4500);
  try {
    if (cfg.kind === 'kv') {
      const t0 = Date.now();
      const serialized = JSON.stringify(state);
      const res = await fetch(`${cfg.url}/set/${encodeURIComponent(KV_KEY)}`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${cfg.token}`,
          'Content-Type': 'application/json',
        },
        body: serialized,
        signal: controller.signal,
      });
      redisMetrics.lastSaveLatencyMs = Date.now() - t0;
      if (!res.ok) {
        redisMetrics.saveErrors += 1;
        if (res.status === 429) {
          redisMetrics.rateLimitedEvents += 1;
          externalRateLimitCooldownUntil =
            Date.now() + parseRetryAfterMs(res.headers.get('retry-after'));
          return {
            ok: false,
            status: 429,
            error: 'Limite temporário da base de dados atingido. Aguarde alguns segundos e tente novamente.',
          };
        }
        const text = await res.text().catch(() => '');
        return { ok: false, status: res.status, error: `KV/Redis HTTP ${res.status}: ${text.slice(0, 140)}` };
      }
      redisMetrics.externalWrites += 1;
      redisMetrics.writeBytes += Buffer.byteLength(serialized, 'utf8');
      return { ok: true };
    }
    if (cfg.kind === 'supabase') {
      const t0 = Date.now();
      const payloadStr = JSON.stringify({
        id: SUPABASE_ROW_ID,
        payload: state,
        updated_at: state.updatedAt,
      });
      const res = await fetch(`${cfg.url}/rest/v1/${SUPABASE_TABLE}`, {
        method: 'POST',
        headers: {
          apikey: cfg.token,
          Authorization: `Bearer ${cfg.token}`,
          'Content-Type': 'application/json',
          Prefer: 'resolution=merge-duplicates',
        },
        body: payloadStr,
        signal: controller.signal,
      });
      redisMetrics.lastSaveLatencyMs = Date.now() - t0;
      if (!res.ok) {
        redisMetrics.saveErrors += 1;
        const text = await res.text().catch(() => '');
        return { ok: false, error: `Supabase HTTP ${res.status}: ${text.slice(0, 140)}` };
      }
      redisMetrics.externalWrites += 1;
      redisMetrics.writeBytes += Buffer.byteLength(payloadStr, 'utf8');
      return { ok: true };
    }
  } catch (err: any) {
    redisMetrics.saveErrors += 1;
    return { ok: false, error: err?.message || 'Falha ao gravar na base de dados externa.' };
  } finally {
    clearTimeout(timer);
  }
  return { ok: false, error: 'Backend externo inválido.' };
}

function decodeFirestoreValue(val: any): any {
  if (!val || typeof val !== 'object') return undefined;
  if ('stringValue' in val) return val.stringValue;
  if ('integerValue' in val) return Number(val.integerValue);
  if ('doubleValue' in val) return Number(val.doubleValue);
  if ('booleanValue' in val) return Boolean(val.booleanValue);
  if ('nullValue' in val) return null;
  if ('timestampValue' in val) return val.timestampValue;
  if ('arrayValue' in val) {
    const arr = val.arrayValue?.values;
    return Array.isArray(arr) ? arr.map(decodeFirestoreValue) : [];
  }
  if ('mapValue' in val) {
    const out: Record<string, any> = {};
    const fields = val.mapValue?.fields || {};
    for (const [k, v] of Object.entries(fields)) {
      out[k] = decodeFirestoreValue(v);
    }
    return out;
  }
  return undefined;
}

async function fetchFirestorePublicCollection(colName: string, pageSize = 250): Promise<any[] | null> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 2000);
  try {
    const endpoint = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(
      FIREBASE_PROJECT_ID
    )}/databases/${encodeURIComponent(FIRESTORE_DATABASE_ID)}/documents:runQuery`;
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        structuredQuery: {
          from: [{ collectionId: colName }],
          limit: pageSize,
        },
      }),
      signal: controller.signal,
    });
    if (!res.ok) return null;
    const rows: any = await res.json();
    const docs = Array.isArray(rows)
      ? rows.map((r: any) => r?.document).filter(Boolean)
      : [];
    if (docs.length === 0) return null;
    return docs.map((d: any) => {
      const decoded = decodeFirestoreValue({ mapValue: { fields: d?.fields || {} } }) || {};
      const docId = decoded.id || String(d.name || '').split('/').pop() || '';
      return { ...decoded, id: docId };
    });
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

let lastLoadError: string | null = null;

async function loadState(forceExternalRefresh = false, customTtlMs?: number): Promise<StoreState> {
  const cfg = getExternalBackendConfig();
  const now = Date.now();
  const ttl = forceExternalRefresh
    ? 0
    : typeof customTtlMs === 'number'
    ? customTtlMs
    : PUBLIC_STATE_CACHE_TTL_MS;

  if (cfg.kind !== 'none') {
    if (cachedState && !cachedStateIsFallback && now - lastExternalLoadAt < ttl) {
      lastLoadError = null;
      lastLoadStatus = 0;
      redisMetrics.cacheHits += 1;
      return cachedState;
    }
    if (now < externalRateLimitCooldownUntil) {
      if (cachedState && !cachedStateIsFallback) {
        redisMetrics.cacheHits += 1;
        return cachedState;
      }
      lastLoadStatus = 429;
      lastLoadError = 'Limite temporário de pedidos da base de dados (HTTP 429).';
      cachedStateIsFallback = true;
      return createInitialState();
    }
    redisMetrics.cacheMisses += 1;
    const genBefore = stateGeneration;
    const external = await loadFromExternalBackend();
    if (external.ok) {
      // Never let a slower read overwrite a newer write committed while this read was in flight
      if (stateGeneration !== genBefore && cachedState && !cachedStateIsFallback) {
        redisMetrics.staleReadPrevented += 1;
        return cachedState;
      }
      lastExternalLoadAt = Date.now();
      lastLoadError = null;
      lastLoadStatus = 0;
      externalRateLimitCooldownUntil = 0;
      if (external.found && external.data) {
        cachedState = normalizeState(external.data);
        cachedStateIsFallback = false;
        return cachedState;
      }
      // Genuinely empty external DB (HTTP 200 with null result)
      const freshEmpty = createInitialState();
      cachedState = freshEmpty;
      cachedStateIsFallback = false;
      return freshEmpty;
    }

    // External read failed (timeout / 429 / 5xx / network): NEVER overwrite or cache a fake version=1 state.
    const loadErr = 'error' in external ? external.error : 'Erro ao ler base de dados externa.';
    lastLoadError = loadErr;
    lastLoadStatus = 'status' in external ? external.status || 0 : 0;
    console.error(`[CATALOG_SYNC] External load failed (${cfg.kind}): ${loadErr}`);
    if (cachedState && !cachedStateIsFallback) {
      return cachedState;
    }
    const fallback = createInitialState();
    cachedStateIsFallback = true;
    return fallback;
  } else {
    lastLoadError = null;
    cachedStateIsFallback = false;
    // When running without KV/Supabase, always check /tmp for a newer version across warm invocations
    try {
      if (fs.existsSync(TMP_DB_FILE)) {
        const raw = fs.readFileSync(TMP_DB_FILE, 'utf8');
        const tmpState = normalizeState(JSON.parse(raw));
        if (!cachedState || (tmpState.version || 0) >= (cachedState.version || 0)) {
          cachedState = tmpState;
          return cachedState;
        }
      }
    } catch {
      // ignore corrupted tmp cache
    }
    if (cachedState) {
      return cachedState;
    }
  }

  const fresh = createInitialState();

  // Opportunistically hydrate published catalog from Firestore if populated
  const [fsProducts, fsBanners, fsVideos, fsCampaigns, fsZones, fsMeta] = await Promise.all([
    fetchFirestorePublicCollection('products', 250),
    fetchFirestorePublicCollection('banners', 40),
    fetchFirestorePublicCollection('videos', 40),
    fetchFirestorePublicCollection('campaigns', 40),
    fetchFirestorePublicCollection('deliveryZones', 80),
    fetchFirestorePublicCollection('storeMeta', 5),
  ]);
  if (fsProducts && fsProducts.length > 0) fresh.products = fsProducts;
  if (fsBanners && fsBanners.length > 0) fresh.banners = fsBanners;
  if (fsVideos && fsVideos.length > 0) fresh.videos = fsVideos;
  if (fsCampaigns && fsCampaigns.length > 0) fresh.campaigns = fsCampaigns;
  if (fsZones && fsZones.length > 0) fresh.deliveryZones = fsZones;
  if (fsMeta && fsMeta.length > 0) {
    const settingsDoc = fsMeta.find((d: any) => d.id === 'settings') || fsMeta[0];
    if (settingsDoc && settingsDoc.customLogo !== undefined) {
      fresh.customLogo = settingsDoc.customLogo;
    }
    if (settingsDoc && Array.isArray(settingsDoc.bankDetails) && settingsDoc.bankDetails.length > 0) {
      fresh.bankDetails = settingsDoc.bankDetails;
    }
  }

  cachedState = fresh;
  return cachedState;
}

async function persistState(state: StoreState, actionLabel = 'MUTATION'): Promise<{ prevVersion: number; version: number; updatedAt: string }> {
  const cfg = getExternalBackendConfig();
  if (cfg.kind !== 'none' && cachedStateIsFallback) {
    throw new Error('Base de dados temporariamente indisponível — operação bloqueada para proteger os dados guardados.');
  }

  const prevVersion = state.version || 0;
  const prevUpdatedAt = state.updatedAt;
  const nextVersion = prevVersion + 1;
  const nextUpdatedAt = new Date().toISOString();
  state.version = nextVersion;
  state.updatedAt = nextUpdatedAt;

  if (cfg.kind !== 'none') {
    const externalRes = await saveToExternalBackend(state);
    if (!externalRes.ok) {
      // Roll back metadata and invalidate in-memory cache so dirty unpersisted state is never served
      state.version = prevVersion;
      state.updatedAt = prevUpdatedAt;
      cachedState = null;
      cachedStateIsFallback = false;
      lastExternalLoadAt = 0;
      console.error(
        `[CATALOG_SYNC] action=${actionLabel} persisted=false source=${cfg.kind} prevVersion=${prevVersion} attemptedVersion=${nextVersion} error=${externalRes.error || 'unknown'}`
      );
      throw new Error(externalRes.error || 'Falha ao persistir alterações na base de dados na nuvem.');
    }
  }

  stateGeneration += 1;
  cachedState = state;
  cachedStateIsFallback = false;
  lastExternalLoadAt = Date.now();
  try {
    fs.writeFileSync(TMP_DB_FILE, JSON.stringify(state), 'utf8');
  } catch {
    // ignore read-only fs errors
  }

  console.info(
    `[CATALOG_SYNC] action=${actionLabel} persisted=true source=${cfg.kind} prevVersion=${prevVersion} newVersion=${nextVersion} updatedAt=${nextUpdatedAt}`
  );
  return { prevVersion, version: nextVersion, updatedAt: nextUpdatedAt };
}

function addAuditLog(
  state: StoreState,
  entry: {
    managerId: string;
    managerName: string;
    role: 'MASTER_ADMIN' | 'GESTOR_JUNIOR';
    action: string;
    details?: string;
  }
) {
  state.auditLogs.unshift({
    id: `aud_${crypto.randomBytes(6).toString('hex')}`,
    managerId: entry.managerId,
    managerName: entry.managerName,
    role: entry.role,
    action: entry.action,
    details: entry.details ? entry.details.slice(0, 260) : undefined,
    timestamp: new Date().toISOString(),
  });
  if (state.auditLogs.length > 500) {
    state.auditLogs = state.auditLogs.slice(0, 500);
  }
}

function getPublicManagers(state: StoreState) {
  return state.juniorManagers.map((m) => ({
    id: m.id,
    name: m.name,
    active: m.active,
    createdAt: m.createdAt,
    updatedAt: m.updatedAt,
    lastLoginAt: m.lastLoginAt || null,
    expiresAt: m.expiresAt || null,
    isOnline: false,
    tokenVersion: m.tokenVersion || 1,
  }));
}

function sanitizeParsedObject(value: any, depth = 0): any {
  if (depth > 12 || value === null || typeof value !== 'object') return value;
  if (Array.isArray(value)) return value.map((item) => sanitizeParsedObject(item, depth + 1));
  const clean: Record<string, any> = {};
  for (const [k, v] of Object.entries(value)) {
    if (k === '__proto__' || k === 'constructor' || k === 'prototype') continue;
    clean[k] = sanitizeParsedObject(v, depth + 1);
  }
  return clean;
}

function parseJsonBody(req: any): any {
  if (!req.body) return {};
  if (typeof req.body === 'string') {
    try {
      const parsed = JSON.parse(req.body);
      return parsed && typeof parsed === 'object' ? sanitizeParsedObject(parsed) : {};
    } catch {
      return {};
    }
  }
  return typeof req.body === 'object' ? sanitizeParsedObject(req.body) : {};
}

function getNormalizedPath(req: any): string {
  const queryPath = req.query?.path;
  const rawQueryPath = Array.isArray(queryPath) ? queryPath[0] : queryPath;
  if (typeof rawQueryPath === 'string' && rawQueryPath.trim()) {
    const clean = rawQueryPath.split('?')[0].replace(/\/+$/, '');
    return clean.startsWith('/') ? clean : `/${clean}`;
  }
  try {
    const u = new URL(req.url || '/', 'https://alisemsaida.com');
    return u.pathname.replace(/\/+$/, '') || '/';
  } catch {
    return '/';
  }
}

function safeDecodeParam(raw: string): string {
  try {
    return decodeURIComponent(raw);
  } catch {
    return raw;
  }
}

function recordOrderIdempotency(key: string, order: any) {
  if (!key) return;
  if (orderIdempotencyMap.size > 2000) {
    const oldestKey = orderIdempotencyMap.keys().next().value;
    if (oldestKey !== undefined) {
      orderIdempotencyMap.delete(oldestKey);
    }
  }
  orderIdempotencyMap.set(key, order);
}

export default async function handler(req: any, res: any) {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=(), payment=()');
  res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');

  if (req.method === 'OPTIONS') {
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-Idempotency-Key');
    res.status(204).end();
    return;
  }

  const reqPath = getNormalizedPath(req);
  const method = String(req.method || 'GET').toUpperCase();
  const isAdminRoute = reqPath.startsWith('/api/admin');
  const isPublicCatalogRead =
    method === 'GET' && (reqPath === '/api/catalog' || reqPath === '/api/products');
  const shouldForceFreshLoad =
    reqPath === '/api/health' ||
    reqPath === '/api/orders' ||
    method !== 'GET';
  const loadTtlMs = isAdminRoute && method === 'GET' ? ADMIN_READ_CACHE_TTL_MS : undefined;
  const cfg = getExternalBackendConfig();
  const isPersistent = cfg.kind !== 'none';

  const setNoStoreHeaders = () => {
    res.setHeader('Cache-Control', 'private, no-store, no-cache, must-revalidate');
    res.setHeader('Pragma', 'no-cache');
    res.setHeader('Expires', '0');
    res.setHeader('CDN-Cache-Control', 'no-store');
    res.setHeader('Vercel-CDN-Cache-Control', 'no-store');
  };

  const setPublicCatalogCacheHeaders = () => {
    if (cachedStateIsFallback && cfg.kind !== 'none') {
      setNoStoreHeaders();
      return;
    }
    res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=3, stale-while-revalidate=2');
    res.setHeader('CDN-Cache-Control', 'public, s-maxage=3, stale-while-revalidate=2');
    res.setHeader('Vercel-CDN-Cache-Control', 'public, s-maxage=3, stale-while-revalidate=2');
  };

  if (isAdminRoute) {
    setNoStoreHeaders();
  }

  try {
    const state = await loadState(shouldForceFreshLoad, loadTtlMs);

    const isOrderWriteRoute = method === 'POST' && reqPath === '/api/orders';
    if ((isAdminRoute || isOrderWriteRoute) && cachedStateIsFallback && cfg.kind !== 'none') {
      const isRateLimited = lastLoadStatus === 429;
      if (isRateLimited) {
        const retrySec = Math.max(
          1,
          Math.ceil((externalRateLimitCooldownUntil - Date.now()) / 1000) || 5
        );
        res.setHeader('Retry-After', String(retrySec));
      }
      res.status(isRateLimited ? 429 : 503).json({
        success: false,
        degraded: true,
        rateLimited: isRateLimited,
        error: isRateLimited
          ? 'Limite temporário de pedidos atingido. Aguarde alguns segundos e tente novamente.'
          : 'A base de dados na nuvem está temporariamente indisponível. Aguarde alguns segundos e tente novamente.',
      });
      return;
    }

    /* ---------- PUBLIC HEALTH, STATUS & CATALOG ---------- */
    if (method === 'GET' && (reqPath === '/api/health' || reqPath === '/api/store-status')) {
      setNoStoreHeaders();
      const dbDegraded = cachedStateIsFallback && cfg.kind !== 'none';
      const dbStatus = {
        engine:
          cfg.kind === 'kv'
            ? 'vercel+kv-cloud'
            : cfg.kind === 'supabase'
            ? 'vercel+supabase-cloud'
            : 'vercel-serverless-cache',
        dataSource: dbDegraded
          ? 'fallback-unavailable'
          : cfg.kind !== 'none'
          ? cfg.kind
          : 'ephemeral-fallback',
        connected: !dbDegraded,
        degraded: dbDegraded,
        persistent: isPersistent,
        catalogVersion: state.version,
        updatedAt: state.updatedAt,
        totalProducts: state.products.length,
        totalOrders: state.orders.length,
        externalDbConfigured: isPersistent,
      };
      if (reqPath === '/api/health') {
        res.status(200).json({
          status: dbDegraded ? 'degraded' : 'ok',
          store: 'Sem Saída - Loja Online Angola',
          runtime: 'vercel-serverless',
          geminiConfigured: Boolean(process.env.GEMINI_API_KEY),
          db: {
            ...dbStatus,
            cacheTtlMs: PUBLIC_STATE_CACHE_TTL_MS,
            metrics: { ...redisMetrics },
          },
          timestamp: new Date().toISOString(),
        });
        return;
      }
      res.status(200).json({ online: !dbDegraded, ...dbStatus });
      return;
    }

    const matchesIfNoneMatch = (headerVal: unknown, targetEtag: string): boolean => {
      if (!headerVal) return false;
      const stripWeak = (v: string) => v.trim().replace(/^W\//i, '');
      const target = stripWeak(targetEtag);
      return String(headerVal)
        .split(',')
        .some((part) => stripWeak(part) === target || part.trim() === '*');
    };

    if (method === 'GET' && reqPath === '/api/catalog') {
      const dbDegraded = cachedStateIsFallback && cfg.kind !== 'none';
      if (dbDegraded) {
        setNoStoreHeaders();
        const isRateLimited = lastLoadStatus === 429;
        if (isRateLimited) {
          const retrySec = Math.max(
            1,
            Math.ceil((externalRateLimitCooldownUntil - Date.now()) / 1000) || 5
          );
          res.setHeader('Retry-After', String(retrySec));
        }
        res.status(isRateLimited ? 429 : 503).json({
          degraded: true,
          rateLimited: isRateLimited,
          persistent: isPersistent,
          dataSource: 'fallback-unavailable',
          error: isRateLimited
            ? 'Muitos pedidos neste momento. A aguardar alguns segundos para recarregar o catálogo...'
            : 'A base de dados do catálogo está temporariamente indisponível. A tentar novamente...',
        });
        return;
      }
      const etag = `"cat-v${state.version}"`;
      res.setHeader('ETag', etag);
      setPublicCatalogCacheHeaders();
      if (!isPublicCatalogRead) setNoStoreHeaders();
      if (matchesIfNoneMatch(req.headers?.['if-none-match'], etag)) {
        res.status(304).end();
        return;
      }
      const payloadKey = `${stateGeneration}:${state.version}:${cfg.kind}:${state.updatedAt}:${state.products.length}:${state.categories.length}`;
      if (cachedCatalogPayloadKey !== payloadKey || !cachedCatalogPayloadJson) {
        cachedCatalogPayloadJson = JSON.stringify({
          version: state.version,
          updatedAt: state.updatedAt,
          persistent: isPersistent,
          degraded: false,
          dataSource: cfg.kind !== 'none' ? cfg.kind : 'ephemeral-fallback',
          products: state.products,
          categories: state.categories,
          banners: state.banners,
          videos: state.videos,
          campaigns: state.campaigns,
          deliveryZones: state.deliveryZones,
          customLogo: state.customLogo,
          bankDetails: state.bankDetails,
        });
        cachedCatalogPayloadKey = payloadKey;
      }
      res.setHeader('Content-Type', 'application/json; charset=utf-8');
      res.status(200).end(cachedCatalogPayloadJson);
      return;
    }

    if (method === 'GET' && reqPath === '/api/products') {
      const dbDegraded = cachedStateIsFallback && cfg.kind !== 'none';
      if (dbDegraded) {
        setNoStoreHeaders();
        const isRateLimited = lastLoadStatus === 429;
        if (isRateLimited) {
          const retrySec = Math.max(
            1,
            Math.ceil((externalRateLimitCooldownUntil - Date.now()) / 1000) || 5
          );
          res.setHeader('Retry-After', String(retrySec));
        }
        res.status(isRateLimited ? 429 : 503).json({
          degraded: true,
          rateLimited: isRateLimited,
          persistent: isPersistent,
          dataSource: 'fallback-unavailable',
          error: isRateLimited
            ? 'Muitos pedidos neste momento. A aguardar alguns segundos para recarregar os produtos...'
            : 'A base de dados de produtos está temporariamente indisponível. A tentar novamente...',
        });
        return;
      }
      const etag = `"prod-v${state.version}"`;
      res.setHeader('ETag', etag);
      setPublicCatalogCacheHeaders();
      if (matchesIfNoneMatch(req.headers?.['if-none-match'], etag)) {
        res.status(304).end();
        return;
      }
      const payloadKey = `${stateGeneration}:${state.version}:${cfg.kind}:${state.updatedAt}:${state.products.length}`;
      if (cachedProductsPayloadKey !== payloadKey || !cachedProductsPayloadJson) {
        cachedProductsPayloadJson = JSON.stringify({
          version: state.version,
          updatedAt: state.updatedAt,
          persistent: isPersistent,
          degraded: false,
          dataSource: cfg.kind !== 'none' ? cfg.kind : 'ephemeral-fallback',
          products: state.products,
        });
        cachedProductsPayloadKey = payloadKey;
      }
      res.setHeader('Content-Type', 'application/json; charset=utf-8');
      res.status(200).end(cachedProductsPayloadJson);
      return;
    }

    /* ---------- PUBLIC CUSTOMER ORDERS ---------- */
    if (method === 'POST' && reqPath === '/api/orders') {
      if (!checkRateLimit(`orders:${getClientIp(req)}`, 20, 60_000)) {
        res.status(429).json({ error: 'Muitos pedidos num curto espaço de tempo. Tente novamente em 1 minuto.' });
        return;
      }
      const body = parseJsonBody(req);
      if (
        !body?.customer?.name ||
        !body?.customer?.phone ||
        !Array.isArray(body?.items) ||
        body.items.length === 0
      ) {
        res.status(400).json({ error: 'Dados do pedido incompletos.' });
        return;
      }
      if (body.paymentReceiptUrl !== undefined && body.paymentReceiptUrl !== null && body.paymentReceiptUrl !== '') {
        if (!isSafeImageUrl(body.paymentReceiptUrl) || String(body.paymentReceiptUrl).length > 2_500_000) {
          res.status(400).json({ error: 'Comprovativo de pagamento inválido ou demasiado grande.' });
          return;
        }
      }

      const headerKey = req.headers?.['x-idempotency-key'];
      const rawKey =
        (typeof headerKey === 'string' && headerKey.trim()) ||
        (typeof body?.idempotencyKey === 'string' && body.idempotencyKey.trim()) ||
        '';
      const idempotencyKey = rawKey ? `${rawKey}:${body?.whatsappSent ? 'sent' : 'draft'}` : '';

      if (idempotencyKey && orderIdempotencyMap.has(idempotencyKey)) {
        res.status(200).json({
          success: true,
          deduplicated: true,
          order: orderIdempotencyMap.get(idempotencyKey),
        });
        return;
      }

      const authoritativeItems = body.items.slice(0, 100).map((item: any) => {
        const prod = state.products.find((p) => p.id === item.productId);
        const rawClientPrice = Number(item.unitPrice);
        const safeClientPrice = Number.isFinite(rawClientPrice) ? Math.max(0, rawClientPrice) : 0;
        const unitPrice = prod ? prod.currentPrice : safeClientPrice;
        const qty = Math.max(1, Math.min(999, Math.floor(Number(item.quantity) || 1)));
        return {
          productId: String(item.productId || ''),
          name: prod ? prod.name : String(item.name || 'Artigo').slice(0, 160),
          sku: prod ? prod.sku : String(item.sku || 'SS').slice(0, 60),
          quantity: qty,
          unitPrice,
          subtotal: unitPrice * qty,
        };
      });
      const subtotal = authoritativeItems.reduce((sum: number, i: any) => sum + i.subtotal, 0);
      const matchedZone = state.deliveryZones.find((z) => z.id === body.customer?.zoneId);
      const rawClientFee = Number(body.deliveryFee);
      const safeClientFee = Number.isFinite(rawClientFee) ? Math.max(0, rawClientFee) : 0;
      const deliveryFee = matchedZone ? matchedZone.fee : safeClientFee;

      const customerInfo = {
        name: String(body.customer?.name || '').slice(0, 120),
        phone: String(body.customer?.phone || '').slice(0, 40),
        zoneId: String(body.customer?.zoneId || ''),
        zoneName: matchedZone ? matchedZone.name : String(body.customer?.zoneName || 'Luanda'),
        address: String(body.customer?.address || '').slice(0, 260),
        reference: String(body.customer?.reference || '').slice(0, 200),
        notes: body.customer?.notes ? String(body.customer.notes).slice(0, 400) : undefined,
      };

      const existingIdx = body.id ? state.orders.findIndex((o) => o.id === body.id) : -1;
      if (existingIdx !== -1) {
        const existing = state.orders[existingIdx];
        const reqPhone = normalizePhoneDigits(customerInfo.phone);
        const existingPhone = normalizePhoneDigits(existing.customer?.phone);
        const phoneMatches = reqPhone.length >= 9 && existingPhone === reqPhone;
        if (!phoneMatches) {
          res.status(403).json({ error: 'Não autorizado a alterar este pedido.' });
          return;
        }
        if (!existing.approved && existing.status === 'PENDENTE') {
          const isSent = Boolean(existing.whatsappSent || body.whatsappSent);
          const updatedOrder = {
            ...existing,
            customer: customerInfo,
            items: authoritativeItems,
            subtotal,
            deliveryFee,
            total: subtotal + deliveryFee,
            paymentMethod: body.paymentMethod ?? existing.paymentMethod,
            cashChangeFor: body.cashChangeFor ?? existing.cashChangeFor,
            paymentReceiptUrl: body.paymentReceiptUrl ?? existing.paymentReceiptUrl,
            whatsappSent: isSent,
            whatsappSentAt: isSent
              ? existing.whatsappSentAt || body.whatsappSentAt || new Date().toISOString()
              : undefined,
          };
          const noOrderChange =
            existing.subtotal === updatedOrder.subtotal &&
            existing.deliveryFee === updatedOrder.deliveryFee &&
            existing.total === updatedOrder.total &&
            existing.paymentMethod === updatedOrder.paymentMethod &&
            existing.cashChangeFor === updatedOrder.cashChangeFor &&
            existing.paymentReceiptUrl === updatedOrder.paymentReceiptUrl &&
            Boolean(existing.whatsappSent) === Boolean(updatedOrder.whatsappSent) &&
            JSON.stringify(existing.customer) === JSON.stringify(updatedOrder.customer) &&
            JSON.stringify(existing.items) === JSON.stringify(updatedOrder.items);
          if (noOrderChange) {
            redisMetrics.skippedNoopWrites += 1;
            res.status(200).json({ success: true, order: existing });
            return;
          }
          state.orders[existingIdx] = updatedOrder;
          await persistState(state);
          if (idempotencyKey) {
            recordOrderIdempotency(idempotencyKey, updatedOrder);
          }
          res.status(200).json({ success: true, order: updatedOrder });
          return;
        }
        res.status(200).json({ success: true, order: existing });
        return;
      }

      state.orderSequence += 1;
      const orderNumber = `#LS-${String(state.orderSequence).padStart(6, '0')}`;
      const isSent = Boolean(body.whatsappSent);

      const newOrder = {
        id: body.id || `ord_${crypto.randomBytes(8).toString('hex')}`,
        orderNumber,
        customer: customerInfo,
        items: authoritativeItems,
        subtotal,
        deliveryFee,
        total: subtotal + deliveryFee,
        status: 'PENDENTE',
        paymentMethod: body.paymentMethod,
        cashChangeFor: body.cashChangeFor,
        paymentReceiptUrl: body.paymentReceiptUrl,
        whatsappSent: isSent,
        whatsappSentAt: isSent ? body.whatsappSentAt || new Date().toISOString() : undefined,
        approved: false,
        createdAt: new Date().toISOString(),
      };

      state.orders.unshift(newOrder);
      if (state.orders.length > 5000) state.orders = state.orders.slice(0, 5000);
      await persistState(state);

      if (idempotencyKey) {
        recordOrderIdempotency(idempotencyKey, newOrder);
      }
      res.status(201).json({ success: true, order: newOrder });
      return;
    }

    if (method === 'GET' && reqPath.startsWith('/api/orders/track/')) {
      setNoStoreHeaders();
      if (!checkRateLimit(`track:${getClientIp(req)}`, 40, 60_000)) {
        res.status(429).json({ error: 'Muitas consultas de rastreio. Aguarde um momento.' });
        return;
      }
      const target = safeDecodeParam(reqPath.slice('/api/orders/track/'.length)).trim().toUpperCase();
      const normalized = target.startsWith('#') ? target : `#${target}`;
      const digits = target.replace(/\D/g, '');
      const found = state.orders.find(
        (o) =>
          o.id?.toUpperCase() === target ||
          o.orderNumber?.toUpperCase() === normalized ||
          (digits.length >= 4 && String(o.orderNumber || '').replace(/\D/g, '') === digits)
      );
      if (!found) {
        res.status(404).json({ error: 'Pedido não encontrado.' });
        return;
      }
      res.status(200).json({
        order: {
          id: found.id,
          orderNumber: found.orderNumber,
          status: found.status,
          zoneName: found.customer?.zoneName,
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
            name: found.customer?.name || '',
            phone: '',
            zoneId: found.customer?.zoneId || '',
            zoneName: found.customer?.zoneName || '',
            address: '',
            reference: found.customer?.reference || '',
          },
        },
      });
      return;
    }

    /* ---------- ADMIN AUTH (3 LAYERS + TOTP LAYER 4) ---------- */
    if (method === 'POST' && reqPath === '/api/admin/auth/login') {
      if (!checkRateLimit(`login:${getClientIp(req)}`, 15, 5 * 60_000)) {
        res.status(429).json({
          success: false,
          error: 'Demasiadas tentativas de acesso. Aguarde alguns minutos e tente novamente.',
        });
        return;
      }
      const { layer1 = '', layer2 = '', layer3 = '' } = parseJsonBody(req);
      if (typeof layer1 !== 'string' || typeof layer2 !== 'string' || typeof layer3 !== 'string') {
        res.status(400).json({ error: 'Introduza as 3 camadas de senha obrigatórias.' });
        return;
      }

      let matchedManager: StoredJuniorManager | null = null;
      for (const m of state.juniorManagers) {
        if (!m.active || isJuniorManagerExpired(m)) continue;
        if (
          verifyLayerHashSet(
            layer1,
            layer2,
            layer3,
            { layer1Hash: m.layer1Hash, layer2Hash: m.layer2Hash, layer3Hash: m.layer3Hash },
            Boolean(m.isDefault)
          )
        ) {
          matchedManager = m;
          break;
        }
      }

      if (!matchedManager) {
        res.status(401).json({
          success: false,
          error: 'Uma ou mais das 3 camadas de senha estão incorretas ou a conta está desativada/expirada.',
        });
        return;
      }

      const challengeToken = createChallengeToken(matchedManager.id, matchedManager.name);
      res.status(200).json({
        success: true,
        chooseRole: true,
        challengeToken,
        managerName: matchedManager.name,
        totpEnabled: Boolean(state.totp.enabled && state.totp.secret),
        message:
          '3 camadas confirmadas! Escolha entrar como Gestor Júnior ou avance com a 4ª camada para Master Admin.',
      });
      return;
    }

    if (method === 'POST' && reqPath === '/api/admin/auth/enter-junior') {
      const { challengeToken, rememberDevice = false, rememberDays = 1825 } = parseJsonBody(req);
      const challenge = verifyChallengeToken(challengeToken);
      if (!challenge) {
        res.status(401).json({
          success: false,
          error: 'Sessão de validação expirada. Introduza novamente as 3 camadas de senha.',
        });
        return;
      }

      const mgr = state.juniorManagers.find((m) => m.id === challenge.managerId);
      if (!mgr || !mgr.active || isJuniorManagerExpired(mgr)) {
        res.status(403).json({
          success: false,
          error: 'A conta deste Gestor Júnior foi desativada ou expirou. Contacte o Master Admin.',
        });
        return;
      }

      revokedTokens.add(challengeToken);
      mgr.lastLoginAt = new Date().toISOString();
      const tokenVersion = mgr.tokenVersion || 1;

      const session = createSessionToken({
        role: 'GESTOR_JUNIOR',
        managerId: challenge.managerId,
        name: mgr.name,
        totpVerified: false,
        tokenVersion,
      });

      const resolvedRemember = resolveRememberTtlMs(rememberDays);
      if (rememberDevice === true) {
        const deviceSession = createSessionToken({
          role: 'GESTOR_JUNIOR',
          managerId: challenge.managerId,
          name: mgr.name,
          totpVerified: false,
          tokenVersion,
          rememberedDevice: true,
          ttlMs: resolvedRemember.ttlMs,
        });
        setDeviceRememberCookie(req, res, deviceSession.token, resolvedRemember.ttlMs);
      }

      addAuditLog(state, {
        managerId: challenge.managerId,
        managerName: mgr.name,
        role: 'GESTOR_JUNIOR',
        action: 'LOGIN_JUNIOR',
        details:
          rememberDevice === true
            ? `Entrou como Gestor Júnior (3 camadas + dispositivo reconhecido ${resolvedRemember.days} dias)`
            : 'Entrou no painel como Gestor Júnior (3 camadas)',
      });
      try {
        await persistState(state, 'LOGIN_JUNIOR');
      } catch (err: any) {
        console.warn('[LOGIN_JUNIOR] Non-fatal audit persist error:', err?.message || err);
      }

      res.status(200).json({
        success: true,
        token: session.token,
        admin: {
          id: session.managerId,
          name: session.name,
          role: session.role,
          loginAt: new Date(session.createdAt).toISOString(),
          totpEnabled: state.totp.enabled,
          rememberedDevice: rememberDevice === true,
        },
        message: `Bem-vindo(a), ${session.name}! Sessão iniciada como Gestor Júnior.`,
      });
      return;
    }

    if (method === 'POST' && reqPath === '/api/admin/auth/verify-totp') {
      const { challengeToken, code, rememberDevice = false, rememberDays = 1825 } = parseJsonBody(req);
      const challenge = verifyChallengeToken(challengeToken);
      if (!challenge) {
        res.status(401).json({
          success: false,
          error: 'Sessão de verificação expirada. Introduza novamente as 3 camadas de senha.',
        });
        return;
      }

      if (!state.totp.enabled || !state.totp.secret) {
        res.status(400).json({
          success: false,
          totpNotEnabled: true,
          error:
            'A 4ª camada (Google Authenticator) ainda não está vinculada. Configure-a abaixo para ativar o Master Admin.',
        });
        return;
      }

      if (!verifyTotpToken(state.totp.secret, String(code || ''))) {
        res.status(401).json({
          success: false,
          error:
            'Código do Google Authenticator inválido ou expirado. Tente o código atual de 6 dígitos.',
        });
        return;
      }

      revokedTokens.add(challengeToken);
      const mgr = state.juniorManagers.find((m) => m.id === challenge.managerId);
      if (mgr) mgr.lastLoginAt = new Date().toISOString();
      const masterVer = state.masterTokenVersion || 1;

      const session = createSessionToken({
        role: 'MASTER_ADMIN',
        managerId: 'master-admin',
        name: 'Master Admin',
        totpVerified: true,
        tokenVersion: masterVer,
      });

      const resolvedRemember = resolveRememberTtlMs(rememberDays);
      if (rememberDevice === true) {
        const deviceSession = createSessionToken({
          role: 'MASTER_ADMIN',
          managerId: 'master-admin',
          name: 'Master Admin',
          totpVerified: true,
          tokenVersion: masterVer,
          rememberedDevice: true,
          ttlMs: resolvedRemember.ttlMs,
        });
        setDeviceRememberCookie(req, res, deviceSession.token, resolvedRemember.ttlMs);
      }

      addAuditLog(state, {
        managerId: session.managerId,
        managerName: session.name,
        role: 'MASTER_ADMIN',
        action: 'LOGIN_MASTER',
        details:
          rememberDevice === true
            ? `Acedeu como Master Admin (3 camadas + Authenticator + dispositivo reconhecido ${resolvedRemember.days} dias)`
            : 'Acedeu como Master Admin (3 camadas + Google Authenticator)',
      });
      try {
        await persistState(state, 'LOGIN_MASTER');
      } catch (err: any) {
        console.warn('[LOGIN_MASTER] Non-fatal audit persist error:', err?.message || err);
      }

      res.status(200).json({
        success: true,
        token: session.token,
        admin: {
          id: session.managerId,
          name: session.name,
          role: session.role,
          loginAt: new Date(session.createdAt).toISOString(),
          totpEnabled: true,
          rememberedDevice: rememberDevice === true,
        },
        message: '4ª camada validada! Bem-vindo(a), Master Admin.',
      });
      return;
    }

    if (method === 'POST' && reqPath === '/api/admin/auth/setup-totp-initial') {
      const { challengeToken } = parseJsonBody(req);
      const challenge = verifyChallengeToken(challengeToken);
      if (!challenge) {
        res.status(401).json({ error: 'Sessão expirada. Introduza novamente as 3 camadas.' });
        return;
      }
      if (state.totp.enabled && state.totp.secret) {
        res.status(403).json({
          totpAlreadyEnabled: true,
          error: 'Google Authenticator já está vinculado. Introduza o código de 6 dígitos.',
        });
        return;
      }
      const secret = generateTotpSecret(20);
      state.totp.pendingSecret = secret;
      try {
        await persistState(state, 'TOTP_SETUP_PENDING');
      } catch (err: any) {
        // setupToken carries the AES-256-GCM encrypted secret across serverless instances
        console.warn('[TOTP_SETUP] Non-fatal pendingSecret persist error:', err?.message || err);
      }
      const setupToken = createTotpSetupToken(challenge.managerId, secret);
      const otpauthUri = buildOtpAuthUri(secret, 'Master Admin Sem Saida', 'Sem Saida Luanda');
      try {
        const qrDataUrl = await QRCode.toDataURL(otpauthUri, {
          width: 240,
          margin: 2,
          color: { dark: '#451B38', light: '#FFFFFF' },
        });
        res.status(200).json({ success: true, secret, setupToken, qrDataUrl });
      } catch {
        res.status(500).json({ error: 'Falha ao gerar QR Code do Google Authenticator.' });
      }
      return;
    }

    if (method === 'POST' && reqPath === '/api/admin/auth/confirm-totp-initial') {
      const { challengeToken, code, setupToken, rememberDevice = false, rememberDays = 365 } = parseJsonBody(req);
      const challenge = verifyChallengeToken(challengeToken);
      if (!challenge) {
        res.status(401).json({ error: 'Sessão expirada. Introduza novamente as 3 camadas.' });
        return;
      }

      const setupTokenSecret = verifyTotpSetupToken(setupToken, challenge.managerId);

      if (state.totp.enabled && state.totp.secret) {
        const matchesSameSetupRetry =
          Boolean(setupTokenSecret && timingSafeStringEqual(state.totp.secret, setupTokenSecret)) &&
          verifyTotpToken(state.totp.secret, String(code || ''));
        if (!matchesSameSetupRetry) {
          res.status(403).json({
            totpAlreadyEnabled: true,
            error: 'Google Authenticator já se encontra ativo. Introduza o código atual de 6 dígitos.',
          });
          return;
        }
      } else {
        const resolvedSecret = setupTokenSecret || state.totp.pendingSecret;
        if (!resolvedSecret) {
          res
            .status(400)
            .json({ error: 'Gere primeiro o QR Code para vincular o Google Authenticator.' });
          return;
        }
        if (!verifyTotpToken(resolvedSecret, String(code || ''), 3)) {
          res.status(400).json({
            error: 'Código incorreto. Verifique a hora do telemóvel (hora automática) e tente o código atual de 6 dígitos.',
          });
          return;
        }
        state.totp.secret = resolvedSecret;
        state.totp.pendingSecret = null;
        state.totp.enabled = true;
        state.totp.enabledAt = new Date().toISOString();
      }

      if (setupToken) revokedTokens.add(setupToken);
      revokedTokens.add(challengeToken);
      const masterVer = state.masterTokenVersion || 1;

      const session = createSessionToken({
        role: 'MASTER_ADMIN',
        managerId: 'master-admin',
        name: 'Master Admin',
        totpVerified: true,
        tokenVersion: masterVer,
      });

      const resolvedRemember = resolveRememberTtlMs(rememberDays);
      if (rememberDevice === true) {
        const deviceSession = createSessionToken({
          role: 'MASTER_ADMIN',
          managerId: 'master-admin',
          name: 'Master Admin',
          totpVerified: true,
          tokenVersion: masterVer,
          rememberedDevice: true,
          ttlMs: resolvedRemember.ttlMs,
        });
        setDeviceRememberCookie(req, res, deviceSession.token, resolvedRemember.ttlMs);
      }

      addAuditLog(state, {
        managerId: session.managerId,
        managerName: session.name,
        role: 'MASTER_ADMIN',
        action: 'TOTP_ACTIVATED',
        details: '4ª camada (Google Authenticator) vinculada e Master Admin ativado',
      });
      await persistState(state);

      res.status(200).json({
        success: true,
        token: session.token,
        admin: {
          id: session.managerId,
          name: session.name,
          role: session.role,
          loginAt: new Date(session.createdAt).toISOString(),
          totpEnabled: true,
          rememberedDevice: rememberDevice === true,
        },
        message: 'Google Authenticator vinculado! Acesso Master Admin ativado com sucesso.',
      });
      return;
    }

    if (method === 'GET' && reqPath === '/api/admin/auth/session') {
      const bearerSession = verifySessionToken(req, state);
      const deviceCookie = extractDeviceCookieToken(req);
      if (bearerSession) {
        res.status(200).json({
          authenticated: true,
          rememberedDevice: Boolean(deviceCookie),
          token: bearerSession.token,
          admin: {
            id: bearerSession.managerId,
            name: bearerSession.name,
            role: bearerSession.role,
            loginAt: new Date(bearerSession.createdAt).toISOString(),
            totpEnabled: state.totp.enabled,
            rememberedDevice: Boolean(deviceCookie),
          },
        });
        return;
      }

      const deviceSession = verifyRawAdminToken(deviceCookie, state);
      if (!deviceSession) {
        if (deviceCookie) {
          clearDeviceRememberCookie(req, res);
        }
        res.status(401).json({ authenticated: false });
        return;
      }

      // Sliding renewal keeps a valid 5-year remembered token alive past browsers' 400-day cookie cap.
      if (deviceCookie && deviceSession.rememberedDevice) {
        const remainingMs = deviceSession.expiresAt - Date.now();
        if (remainingMs > 60_000) {
          setDeviceRememberCookie(req, res, deviceCookie, remainingMs);
        }
      }

      const freshBearer = createSessionToken({
        role: deviceSession.role,
        managerId: deviceSession.managerId,
        name: deviceSession.name,
        totpVerified: deviceSession.totpVerified,
        tokenVersion: deviceSession.tokenVersion || 1,
      });

      res.status(200).json({
        authenticated: true,
        rememberedDevice: true,
        token: freshBearer.token,
        admin: {
          id: freshBearer.managerId,
          name: freshBearer.name,
          role: freshBearer.role,
          loginAt: new Date(deviceSession.createdAt).toISOString(),
          totpEnabled: state.totp.enabled,
          rememberedDevice: true,
        },
      });
      return;
    }

    if (method === 'POST' && reqPath === '/api/admin/auth/logout') {
      if (!isSameOriginOrSafeCookieRequest(req)) {
        res.status(403).json({ error: 'Origem inválida para terminar sessão.' });
        return;
      }
      const bearerSession = verifySessionToken(req, state);
      const deviceCookie = extractDeviceCookieToken(req);
      const deviceSession = deviceCookie ? verifyRawAdminToken(deviceCookie, state) : null;
      const session = bearerSession || deviceSession;
      if (bearerSession) revokedTokens.add(bearerSession.token);
      if (deviceCookie) {
        revokedTokens.add(deviceCookie);
      }
      clearDeviceRememberCookie(req, res);
      if (session) {
        addAuditLog(state, {
          managerId: session.managerId,
          managerName: session.name,
          role: session.role,
          action: 'LOGOUT',
          details: 'Terminou sessão e desligou este dispositivo',
        });
        await persistState(state);
      }
      res.status(200).json({ success: true });
      return;
    }

    /* ---------- PROTECTED ADMIN ROUTES ---------- */
    const adminSession = verifySessionToken(req, state);
    if (!adminSession) {
      res.status(401).json({
        error: 'Sessão administrativa inválida ou expirada. Autentique-se novamente.',
      });
      return;
    }

    const requireMaster = (): boolean => {
      if (adminSession.role !== 'MASTER_ADMIN') {
        res.status(403).json({
          error: 'Acesso exclusivo ao Master Admin (4ª camada Google Authenticator).',
        });
        return false;
      }
      return true;
    };

    /* ---------- MASTER ADMIN: MANAGERS & TOTP ---------- */
    if (reqPath === '/api/admin/managers' && method === 'GET') {
      if (!requireMaster()) return;
      res.status(200).json({
        managers: getPublicManagers(state),
        activeSessions: [],
        auditLogs: state.auditLogs,
      });
      return;
    }

    if (reqPath === '/api/admin/managers' && method === 'POST') {
      if (!requireMaster()) return;
      const { name, layer1, layer2, layer3, durationDays } = parseJsonBody(req);
      if (!name || typeof name !== 'string' || !name.trim()) {
        res.status(400).json({ error: 'Informe o nome do Gestor Júnior.' });
        return;
      }
      const cleanL1 = typeof layer1 === 'string' ? layer1.trim().normalize('NFC') : '';
      const cleanL2 = typeof layer2 === 'string' ? layer2.trim().normalize('NFC') : '';
      const cleanL3 = typeof layer3 === 'string' ? layer3.trim().normalize('NFC') : '';
      if (cleanL1.length < 4 || cleanL2.length < 4 || cleanL3.length < 4) {
        res.status(400).json({ error: 'Defina as 3 camadas de senha (mínimo 4 caracteres cada).' });
        return;
      }
      const nowMs = Date.now();
      const now = new Date(nowMs).toISOString();
      const safeDays =
        typeof durationDays === 'number' || typeof durationDays === 'string'
          ? Math.min(1825, Math.max(1, Math.round(Number(durationDays) || 1825)))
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
      state.juniorManagers.push(record);
      addAuditLog(state, {
        managerId: adminSession.managerId,
        managerName: adminSession.name,
        role: 'MASTER_ADMIN',
        action: 'CREATE_MANAGER',
        details: `Criou Gestor Júnior: ${record.name}`,
      });
      await persistState(state, 'CREATE_MANAGER');
      res.status(201).json({
        success: true,
        manager: {
          id: record.id,
          name: record.name,
          active: record.active,
          createdAt: record.createdAt,
          updatedAt: record.updatedAt,
          lastLoginAt: null,
          expiresAt: record.expiresAt,
          isOnline: false,
          tokenVersion: 1,
        },
        managers: getPublicManagers(state),
      });
      return;
    }

    if (reqPath === '/api/admin/auth/revoke-all-devices' && method === 'POST') {
      if (!requireMaster()) return;
      state.masterTokenVersion = (state.masterTokenVersion || 1) + 1;
      for (const m of state.juniorManagers) {
        m.tokenVersion = (m.tokenVersion || 1) + 1;
      }
      clearDeviceRememberCookie(req, res);
      const freshSession = createSessionToken({
        role: 'MASTER_ADMIN',
        managerId: adminSession.managerId,
        name: adminSession.name,
        totpVerified: true,
        tokenVersion: state.masterTokenVersion,
      });
      addAuditLog(state, {
        managerId: adminSession.managerId,
        managerName: adminSession.name,
        role: 'MASTER_ADMIN',
        action: 'REVOKE_ALL_DEVICES',
        details: 'Desligou todos os dispositivos reconhecidos de toda a gerência',
      });
      await persistState(state);
      res.status(200).json({
        success: true,
        token: freshSession.token,
        managers: getPublicManagers(state),
        message: 'Todos os dispositivos reconhecidos foram desligados.',
      });
      return;
    }

    if (reqPath.startsWith('/api/admin/managers/')) {
      if (!requireMaster()) return;
      const rest = reqPath.slice('/api/admin/managers/'.length);
      if (rest.endsWith('/revoke-devices') && method === 'POST') {
        const id = safeDecodeParam(rest.slice(0, -'/revoke-devices'.length));
        const mgr = state.juniorManagers.find((m) => m.id === id);
        if (!mgr) {
          res.status(404).json({ error: 'Gestor não encontrado.' });
          return;
        }
        mgr.tokenVersion = (mgr.tokenVersion || 1) + 1;
        mgr.updatedAt = new Date().toISOString();
        addAuditLog(state, {
          managerId: adminSession.managerId,
          managerName: adminSession.name,
          role: 'MASTER_ADMIN',
          action: 'REVOKE_DEVICES',
          details: `Desligou todos os dispositivos reconhecidos de ${mgr.name}`,
        });
        await persistState(state);
        res.status(200).json({
          success: true,
          managers: getPublicManagers(state),
          message: `Dispositivos de "${mgr.name}" desligados. Será pedida a senha novamente.`,
        });
        return;
      }
      if (rest.endsWith('/extend') && method === 'POST') {
        const id = safeDecodeParam(rest.slice(0, -'/extend'.length));
        const { days = 1825 } = parseJsonBody(req);
        const mgr = state.juniorManagers.find((m) => m.id === id);
        if (!mgr) {
          res.status(404).json({ error: 'Gestor não encontrado.' });
          return;
        }
        const safeDays = Math.min(1825, Math.max(30, Math.round(Number(days) || 1825)));
        const maxAllowedMs = Date.now() + 1825 * 24 * 60 * 60 * 1000;
        const currentExpMs = mgr.expiresAt ? Date.parse(mgr.expiresAt) : 0;
        const baseMs =
          Number.isFinite(currentExpMs) && currentExpMs > Date.now() ? currentExpMs : Date.now();
        const targetMs = Math.min(
          maxAllowedMs,
          Math.max(Date.now() + safeDays * 24 * 60 * 60 * 1000, baseMs)
        );
        mgr.expiresAt = new Date(targetMs).toISOString();
        mgr.active = true;
        mgr.updatedAt = new Date().toISOString();
        addAuditLog(state, {
          managerId: adminSession.managerId,
          managerName: adminSession.name,
          role: 'MASTER_ADMIN',
          action: 'UPDATE_MANAGER',
          details: `Estendeu acesso de ${mgr.name} até ${new Date(mgr.expiresAt).toLocaleDateString('pt-AO')}`,
        });
        await persistState(state, 'EXTEND_MANAGER');
        res.status(200).json({
          success: true,
          managers: getPublicManagers(state),
          message: `Acesso de "${mgr.name}" estendido até ${new Date(mgr.expiresAt).toLocaleDateString('pt-AO')}!`,
        });
        return;
      }

      if (rest.endsWith('/passwords') && method === 'PATCH') {
        const id = safeDecodeParam(rest.slice(0, -'/passwords'.length));
        const { layer1, layer2, layer3 } = parseJsonBody(req);
        const cleanL1 = typeof layer1 === 'string' ? layer1.trim().normalize('NFC') : '';
        const cleanL2 = typeof layer2 === 'string' ? layer2.trim().normalize('NFC') : '';
        const cleanL3 = typeof layer3 === 'string' ? layer3.trim().normalize('NFC') : '';
        if (cleanL1.length < 4 || cleanL2.length < 4 || cleanL3.length < 4) {
          res.status(400).json({ error: 'As 3 novas senhas são obrigatórias (mínimo 4 caracteres cada).' });
          return;
        }
        const mgr = state.juniorManagers.find((m) => m.id === id);
        if (!mgr) {
          res.status(404).json({ error: 'Gestor não encontrado.' });
          return;
        }
        mgr.layer1Hash = hashPassword(cleanL1);
        mgr.layer2Hash = hashPassword(cleanL2);
        mgr.layer3Hash = hashPassword(cleanL3);
        mgr.isDefault = false;
        mgr.tokenVersion = (mgr.tokenVersion || 1) + 1;
        mgr.updatedAt = new Date().toISOString();
        addAuditLog(state, {
          managerId: adminSession.managerId,
          managerName: adminSession.name,
          role: 'MASTER_ADMIN',
          action: 'ROTATE_PASSWORDS',
          details: `Alterou as 3 camadas de senha de ${mgr.name}`,
        });
        await persistState(state, 'ROTATE_PASSWORDS');
        res.status(200).json({
          success: true,
          managers: getPublicManagers(state),
          message: `Senhas de "${mgr.name}" atualizadas com sucesso!`,
        });
        return;
      }

      const id = safeDecodeParam(rest);
      if (method === 'PATCH') {
        const { name, active } = parseJsonBody(req);
        const mgr = state.juniorManagers.find((m) => m.id === id);
        if (!mgr) {
          res.status(404).json({ error: 'Gestor não encontrado.' });
          return;
        }
        if (typeof name === 'string' && name.trim()) mgr.name = name.trim().slice(0, 80);
        if (typeof active === 'boolean') {
          if (!active && mgr.active !== false) {
            const activeCount = state.juniorManagers.filter((m) => m.active !== false).length;
            if (activeCount <= 1) {
              res.status(400).json({
                error:
                  'Não é possível desativar o único gestor ativo. Crie ou ative outro gestor primeiro.',
              });
              return;
            }
          }
          mgr.active = active;
          if (!active) {
            mgr.tokenVersion = (mgr.tokenVersion || 1) + 1;
          }
        }
        mgr.updatedAt = new Date().toISOString();
        addAuditLog(state, {
          managerId: adminSession.managerId,
          managerName: adminSession.name,
          role: 'MASTER_ADMIN',
          action: 'UPDATE_MANAGER',
          details: `${mgr.name} — ${mgr.active ? 'Ativado' : 'Desativado'}`,
        });
        await persistState(state);
        res.status(200).json({ success: true, managers: getPublicManagers(state) });
        return;
      }

      if (method === 'DELETE') {
        if (state.juniorManagers.length <= 1) {
          res.status(400).json({ error: 'Não é possível eliminar o único gestor registado.' });
          return;
        }
        const prev = state.juniorManagers.length;
        state.juniorManagers = state.juniorManagers.filter((m) => m.id !== id);
        if (state.juniorManagers.length === prev) {
          res.status(404).json({ error: 'Gestor não encontrado.' });
          return;
        }
        addAuditLog(state, {
          managerId: adminSession.managerId,
          managerName: adminSession.name,
          role: 'MASTER_ADMIN',
          action: 'DELETE_MANAGER',
          details: `Removeu gestor (${id})`,
        });
        await persistState(state);
        res.status(200).json({ success: true, managers: getPublicManagers(state) });
        return;
      }
    }

    if (reqPath === '/api/admin/totp/status' && method === 'GET') {
      if (!requireMaster()) return;
      res.status(200).json({
        enabled: state.totp.enabled,
        enabledAt: state.totp.enabledAt,
        hasPendingSetup: Boolean(state.totp.pendingSecret),
      });
      return;
    }

    if (reqPath === '/api/admin/totp/setup' && method === 'POST') {
      if (!requireMaster()) return;
      const secret = generateTotpSecret(20);
      state.totp.pendingSecret = secret;
      try {
        await persistState(state, 'TOTP_SETUP_PENDING');
      } catch (err: any) {
        console.warn('[TOTP_SETUP] Non-fatal pendingSecret persist error:', err?.message || err);
      }
      const setupToken = createTotpSetupToken(adminSession!.managerId, secret);
      const otpauthUri = buildOtpAuthUri(secret, 'Master Admin Sem Saida', 'Sem Saida Luanda');
      try {
        const qrDataUrl = await QRCode.toDataURL(otpauthUri, {
          width: 240,
          margin: 2,
          color: { dark: '#451B38', light: '#FFFFFF' },
        });
        res.status(200).json({ success: true, secret, setupToken, otpauthUri, qrDataUrl });
      } catch {
        res.status(500).json({ error: 'Falha ao gerar QR Code do Google Authenticator.' });
      }
      return;
    }

    if (reqPath === '/api/admin/totp/confirm' && method === 'POST') {
      if (!requireMaster()) return;
      const { code, setupToken } = parseJsonBody(req);
      const setupTokenSecret = verifyTotpSetupToken(setupToken, adminSession!.managerId);
      const resolvedSecret = setupTokenSecret || state.totp.pendingSecret;
      if (!resolvedSecret) {
        res.status(400).json({ error: 'Nenhuma vinculação pendente. Gere primeiro o QR Code.' });
        return;
      }
      if (!verifyTotpToken(resolvedSecret, String(code || ''), 3)) {
        res.status(400).json({
          error:
            'Código incorreto. Verifique a hora do telemóvel (hora automática) e introduza o código de 6 dígitos atual do Google Authenticator.',
        });
        return;
      }
      if (setupToken) revokedTokens.add(setupToken);
      state.totp.secret = resolvedSecret;
      state.totp.pendingSecret = null;
      state.totp.enabled = true;
      state.totp.enabledAt = new Date().toISOString();
      addAuditLog(state, {
        managerId: adminSession!.managerId,
        managerName: adminSession!.name,
        role: 'MASTER_ADMIN',
        action: 'TOTP_ENABLED',
        details: '4ª camada (Google Authenticator) vinculada/atualizada no painel Master Admin',
      });
      await persistState(state, 'TOTP_ENABLED');
      res.status(200).json({
        success: true,
        enabled: true,
        message: '4ª camada ativada com sucesso para o Master Admin!',
      });
      return;
    }

    if (reqPath === '/api/admin/totp/disable' && method === 'POST') {
      if (!requireMaster()) return;
      const { code } = parseJsonBody(req);
      if (state.totp.enabled && state.totp.secret) {
        if (!verifyTotpToken(state.totp.secret, String(code || ''))) {
          res.status(400).json({
            error:
              'Para desativar a 4ª camada, introduza o código atual de 6 dígitos do Google Authenticator.',
          });
          return;
        }
      }
      state.totp = { enabled: false, secret: null, pendingSecret: null, enabledAt: null };
      await persistState(state);
      res.status(200).json({
        success: true,
        enabled: false,
        message: '4ª camada (Google Authenticator) desativada.',
      });
      return;
    }

    /* ---------- PROTECTED CATALOG MUTATIONS & IMAGE VALIDATION ---------- */
    if (reqPath === '/api/admin/upload-image' && method === 'POST') {
      const { dataUrl } = parseJsonBody(req);
      if (typeof dataUrl !== 'string' || !dataUrl.startsWith('data:image/')) {
        res.status(400).json({ error: 'Formato de imagem inválido.' });
        return;
      }
      const match = dataUrl.match(/^data:image\/(png|jpeg|jpg|webp|gif);base64,([A-Za-z0-9+/=]+)$/);
      if (!match) {
        res.status(400).json({ error: 'Apenas imagens PNG, JPG, WEBP ou GIF são permitidas.' });
        return;
      }
      const byteLen = Math.floor((match[2].length * 3) / 4);
      if (byteLen > 4 * 1024 * 1024) {
        res.status(400).json({ error: 'A imagem excede o limite máximo permitido.' });
        return;
      }
      res.status(200).json({ success: true, url: dataUrl });
      return;
    }

    if (reqPath === '/api/admin/products' && method === 'POST') {
      const product = parseJsonBody(req);
      if (!product?.id || !product?.name) {
        res.status(400).json({ error: 'Dados do produto inválidos.' });
        return;
      }
      if (product.mainImage && !isSafeImageUrl(product.mainImage)) {
        res.status(400).json({ error: 'URL da imagem principal inválida.' });
        return;
      }
      if (Array.isArray(product.gallery) && product.gallery.some((img: unknown) => img && !isSafeImageUrl(img))) {
        res.status(400).json({ error: 'Uma ou mais imagens da galeria são inválidas.' });
        return;
      }
      const now = new Date().toISOString();
      const baseSlug =
        String(product.slug || product.name || '')
          .toLowerCase()
          .normalize('NFD')
          .replace(/[\u0300-\u036f]/g, '')
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/(^-|-$)+/g, '') || 'produto';
      const slugConflict = state.products.some(
        (p) => p.id !== product.id && String(p.slug || '').toLowerCase() === baseSlug
      );
      const uniqueSlug = slugConflict
        ? `${baseSlug}-${String(product.id).replace(/[^a-z0-9]/gi, '').slice(-4).toLowerCase() || Date.now().toString().slice(-4)}`
        : baseSlug;
      const original = Number(product.originalPrice) || Number(product.currentPrice) || 0;
      const current = Number(product.currentPrice) || 0;
      const discount = original > current ? Math.round(((original - current) / original) * 100) : 0;
      const cleanGallery = Array.isArray(product.gallery)
        ? product.gallery.filter((img: unknown): img is string => typeof img === 'string' && img.trim().length > 0)
        : [];
      const cleanProduct = {
        ...product,
        slug: uniqueSlug,
        sku: String(product.sku || '').trim(),
        description: String(product.description || product.name || '').trim(),
        gallery: cleanGallery.length > 0 ? cleanGallery : product.mainImage ? [product.mainImage] : [],
        currentPrice: Math.max(0, current),
        originalPrice: Math.max(0, original),
        discountPercentage: discount > 0 ? discount : undefined,
        isPromo: Boolean(product.isPromo) || discount > 0,
        updatedAt: now,
        createdAt: product.createdAt || now,
      };
      const idx = state.products.findIndex((p) => p.id === cleanProduct.id);
      if (idx >= 0) state.products[idx] = cleanProduct;
      else state.products.unshift(cleanProduct);
      addAuditLog(state, {
        managerId: adminSession.managerId,
        managerName: adminSession.name,
        role: adminSession.role,
        action: 'PRODUCT_UPSERT',
        details: `${idx >= 0 ? 'Atualizou' : 'Criou'} produto: ${cleanProduct.name} (${cleanProduct.currentPrice} Kz)`,
      });
      await persistState(state, `PRODUCT_UPSERT:${cleanProduct.id}`);
      res.status(200).json({ success: true, products: state.products, version: state.version, updatedAt: state.updatedAt });
      return;
    }

    if (reqPath === '/api/admin/products/reset' && method === 'POST') {
      if (!requireMaster()) return;
      const removedCount = state.products.length;
      state.products = [];
      addAuditLog(state, {
        managerId: adminSession.managerId,
        managerName: adminSession.name,
        role: 'MASTER_ADMIN',
        action: 'PRODUCT_RESET',
        details: `Limpou todos os ${removedCount} produtos do catálogo`,
      });
      await persistState(state, 'PRODUCT_RESET');
      res.status(200).json({ success: true, products: state.products, version: state.version, updatedAt: state.updatedAt });
      return;
    }

    if (reqPath.startsWith('/api/admin/products/')) {
      const rest = reqPath.slice('/api/admin/products/'.length);
      if (rest.endsWith('/price') && method === 'PATCH') {
        const id = safeDecodeParam(rest.slice(0, -'/price'.length));
        const { currentPrice, originalPrice } = parseJsonBody(req);
        const idx = state.products.findIndex((p) => p.id === id);
        if (idx >= 0) {
          const p = state.products[idx];
          const current = Math.max(0, Number(currentPrice));
          const original =
            originalPrice !== undefined ? Math.max(0, Number(originalPrice)) : p.originalPrice;
          const discount =
            original > current ? Math.round(((original - current) / original) * 100) : 0;
          if (p.currentPrice === current && p.originalPrice === original) {
            redisMetrics.skippedNoopWrites += 1;
          } else {
            state.products[idx] = {
              ...p,
              currentPrice: current,
              originalPrice: original,
              discountPercentage: discount > 0 ? discount : undefined,
              isPromo: discount > 0,
              updatedAt: new Date().toISOString(),
            };
            addAuditLog(state, {
              managerId: adminSession.managerId,
              managerName: adminSession.name,
              role: adminSession.role,
              action: 'PRODUCT_PRICE',
              details: `Atualizou preço de "${p.name}" para ${current} Kz`,
            });
            await persistState(state, `PRODUCT_PRICE:${id}`);
          }
        }
        res.status(200).json({ success: true, products: state.products, version: state.version, updatedAt: state.updatedAt });
        return;
      }

      if (method === 'DELETE') {
        const id = safeDecodeParam(rest);
        const removed = state.products.find((p) => p.id === id);
        state.products = state.products.filter((p) => p.id !== id);
        if (removed) {
          addAuditLog(state, {
            managerId: adminSession.managerId,
            managerName: adminSession.name,
            role: adminSession.role,
            action: 'PRODUCT_DELETE',
            details: `Removeu produto: ${removed.name}`,
          });
        }
        await persistState(state, `PRODUCT_DELETE:${id}`);
        res.status(200).json({ success: true, products: state.products, version: state.version, updatedAt: state.updatedAt });
        return;
      }
    }

    if (reqPath === '/api/admin/banners' && method === 'POST') {
      const banner = parseJsonBody(req);
      if (!banner?.id || !banner?.title) {
        res.status(400).json({ error: 'Dados do banner inválidos.' });
        return;
      }
      if (banner.imageUrl && !isSafeImageUrl(banner.imageUrl)) {
        res.status(400).json({ error: 'URL da imagem do banner inválido.' });
        return;
      }
      if (banner.linkUrl && !isSafeLinkUrl(banner.linkUrl)) {
        res.status(400).json({ error: 'Link do banner inválido.' });
        return;
      }
      const idx = state.banners.findIndex((b) => b.id === banner.id);
      if (idx >= 0) state.banners[idx] = banner;
      else state.banners.unshift(banner);
      await persistState(state, `BANNER_UPSERT:${banner.id}`);
      res.status(200).json({ success: true, banners: state.banners, version: state.version, updatedAt: state.updatedAt });
      return;
    }

    if (reqPath.startsWith('/api/admin/banners/') && method === 'DELETE') {
      const id = safeDecodeParam(reqPath.slice('/api/admin/banners/'.length));
      state.banners = state.banners.filter((b) => b.id !== id);
      await persistState(state, `BANNER_DELETE:${id}`);
      res.status(200).json({ success: true, banners: state.banners, version: state.version, updatedAt: state.updatedAt });
      return;
    }

    if (reqPath === '/api/admin/videos' && method === 'POST') {
      const video = parseJsonBody(req);
      if (!video?.id || !video?.title || !video?.videoUrl) {
        res.status(400).json({ error: 'Dados do vídeo inválidos (título e link obrigatórios).' });
        return;
      }
      const rawUrl = String(video.videoUrl).trim();
      const isHttpUrl = /^https?:\/\//i.test(rawUrl);
      const isLocalPath = rawUrl.startsWith('/uploads/');
      const isDataVideo = rawUrl.startsWith('data:video/');
      if (!isHttpUrl && !isLocalPath && !isDataVideo) {
        res.status(400).json({ error: 'Link de vídeo inválido. Use YouTube, TikTok, Instagram, Facebook, Vimeo ou MP4.' });
        return;
      }
      if (isDataVideo && rawUrl.length > 2_800_000) {
        res.status(400).json({ error: 'Vídeo demasiado grande para base web. Use link do YouTube, TikTok, Instagram ou Facebook.' });
        return;
      }
      const cleanVideo = {
        ...video,
        title: String(video.title).trim().slice(0, 200),
        videoUrl: rawUrl,
        updatedAt: new Date().toISOString(),
        createdAt: video.createdAt || new Date().toISOString(),
      };
      const idx = state.videos.findIndex((v) => v.id === cleanVideo.id);
      if (idx >= 0) state.videos[idx] = cleanVideo;
      else state.videos.unshift(cleanVideo);
      await persistState(state, `VIDEO_UPSERT:${cleanVideo.id}`);
      res.status(200).json({ success: true, videos: state.videos, version: state.version, updatedAt: state.updatedAt, persistent: isPersistent });
      return;
    }

    if (reqPath === '/api/admin/categories' && method === 'POST') {
      const body = parseJsonBody(req);
      const cleanName = String(body?.name || '').trim();
      const cleanId = String(body?.id || cleanName)
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '')
        .slice(0, 48);

      if (cleanName.length < 2 || cleanName.length > 60 || !cleanId) {
        res.status(400).json({ error: 'Informe um nome válido para a categoria (2 a 60 caracteres).' });
        return;
      }

      const iconName = ALLOWED_CATEGORY_ICON_NAMES.has(String(body?.iconName || ''))
        ? String(body.iconName)
        : 'Package';

      const cleanCategory = {
        id: cleanId,
        name: cleanName,
        description:
          String(body?.description || '').trim().slice(0, 180) ||
          `Artigos selecionados de ${cleanName} na Ali Sem Saída`,
        iconName,
        itemCount: state.products.filter((p) => p.category === cleanId).length,
        isCustom: !DEFAULT_STORE_CATEGORIES.some((c) => c.id === cleanId),
      };

      const idx = state.categories.findIndex((c) => c.id === cleanId);
      if (idx >= 0) {
        state.categories[idx] = { ...state.categories[idx], ...cleanCategory };
      } else {
        state.categories.push(cleanCategory);
      }

      addAuditLog(state, {
        managerId: adminSession.managerId,
        managerName: adminSession.name,
        role: adminSession.role,
        action: 'CATEGORY_UPSERT',
        details: `Guardou categoria "${cleanName}" (${cleanId})`,
      });
      await persistState(state, `CATEGORY_UPSERT:${cleanId}`);
      res.status(200).json({
        success: true,
        categories: state.categories,
        version: state.version,
        updatedAt: state.updatedAt,
        persistent: isPersistent,
      });
      return;
    }

    if (reqPath.startsWith('/api/admin/categories/') && method === 'DELETE') {
      if (adminSession.role !== 'MASTER_ADMIN') {
        res.status(403).json({ error: 'Apenas o Administrador Master pode eliminar categorias.' });
        return;
      }
      const id = safeDecodeParam(reqPath.slice('/api/admin/categories/'.length)).trim();
      if (DEFAULT_STORE_CATEGORIES.some((c) => c.id === id)) {
        res.status(400).json({ error: 'As categorias principais da loja não podem ser eliminadas.' });
        return;
      }
      if (state.products.some((p) => p.category === id)) {
        res.status(409).json({ error: 'Não é possível eliminar uma categoria que ainda tem produtos associados.' });
        return;
      }
      state.categories = state.categories.filter((c) => c.id !== id);
      addAuditLog(state, {
        managerId: adminSession.managerId,
        managerName: adminSession.name,
        role: adminSession.role,
        action: 'CATEGORY_DELETE',
        details: `Eliminou categoria personalizada "${id}"`,
      });
      await persistState(state, `CATEGORY_DELETE:${id}`);
      res.status(200).json({
        success: true,
        categories: state.categories,
        version: state.version,
        updatedAt: state.updatedAt,
        persistent: isPersistent,
      });
      return;
    }

    if (reqPath === '/api/admin/push-catalog' && method === 'POST') {
      const payload = parseJsonBody(req);
      if (Array.isArray(payload.products) && payload.products.length > 0) {
        state.products = payload.products;
      }
      if (Array.isArray(payload.categories) && payload.categories.length > 0) {
        state.categories = payload.categories;
      }
      if (Array.isArray(payload.banners)) {
        state.banners = payload.banners;
      }
      if (Array.isArray(payload.videos)) {
        state.videos = payload.videos;
      }
      if (Array.isArray(payload.campaigns)) {
        state.campaigns = payload.campaigns;
      }
      if (Array.isArray(payload.deliveryZones) && payload.deliveryZones.length > 0) {
        state.deliveryZones = payload.deliveryZones;
      }
      if (payload.customLogo !== undefined) {
        state.customLogo = payload.customLogo || null;
      }
      if (Array.isArray(payload.bankDetails)) {
        state.bankDetails = payload.bankDetails;
      }
      addAuditLog(state, {
        managerId: adminSession.managerId,
        managerName: adminSession.name,
        role: adminSession.role,
        action: 'PUSH_FULL_CATALOG',
        details: `Sincronizou catálogo completo (${state.products.length} produtos, ${state.categories.length} categorias, ${state.videos.length} vídeos)`,
      });
      await persistState(state, 'PUSH_FULL_CATALOG');
      res.status(200).json({
        success: true,
        persistent: isPersistent,
        engine: cfg.kind,
        version: state.version,
        updatedAt: state.updatedAt,
        counts: {
          products: state.products.length,
          categories: state.categories.length,
          banners: state.banners.length,
          videos: state.videos.length,
          campaigns: state.campaigns.length,
          deliveryZones: state.deliveryZones.length,
        },
      });
      return;
    }

    if (reqPath.startsWith('/api/admin/videos/') && method === 'DELETE') {
      const id = safeDecodeParam(reqPath.slice('/api/admin/videos/'.length));
      state.videos = state.videos.filter((v) => v.id !== id);
      await persistState(state, `VIDEO_DELETE:${id}`);
      res.status(200).json({ success: true, videos: state.videos, version: state.version, updatedAt: state.updatedAt });
      return;
    }

    if (reqPath === '/api/admin/campaigns' && method === 'POST') {
      const campaign = parseJsonBody(req);
      if (!campaign?.id || !campaign?.title || !campaign?.marqueeText) {
        res.status(400).json({ error: 'Título e texto animado da campanha são obrigatórios.' });
        return;
      }
      if (campaign.mediaType === 'image' && campaign.mediaUrl && !isSafeImageUrl(campaign.mediaUrl)) {
        res.status(400).json({ error: 'URL da imagem da campanha inválida.' });
        return;
      }
      if (campaign.linkUrl && !isSafeLinkUrl(campaign.linkUrl)) {
        res.status(400).json({ error: 'Link da campanha inválido.' });
        return;
      }
      const now = new Date().toISOString();
      const clean = {
        ...campaign,
        title: String(campaign.title || '').trim().slice(0, 120),
        marqueeText: String(campaign.marqueeText || '').trim().slice(0, 500),
        updatedAt: now,
        createdAt: campaign.createdAt || now,
      };
      const idx = state.campaigns.findIndex((c) => c.id === clean.id);
      if (idx >= 0) state.campaigns[idx] = clean;
      else state.campaigns.unshift(clean);
      await persistState(state, `CAMPAIGN_UPSERT:${clean.id}`);
      res.status(200).json({ success: true, campaigns: state.campaigns, version: state.version, updatedAt: state.updatedAt });
      return;
    }

    if (reqPath.startsWith('/api/admin/campaigns/') && method === 'DELETE') {
      const id = safeDecodeParam(reqPath.slice('/api/admin/campaigns/'.length));
      state.campaigns = state.campaigns.filter((c) => c.id !== id);
      await persistState(state, `CAMPAIGN_DELETE:${id}`);
      res.status(200).json({ success: true, campaigns: state.campaigns, version: state.version, updatedAt: state.updatedAt });
      return;
    }

    if (reqPath === '/api/admin/delivery-zones' && method === 'POST') {
      const zone = parseJsonBody(req);
      if (!zone?.id || !zone?.name) {
        res.status(400).json({ error: 'Dados da zona de entrega inválidos.' });
        return;
      }
      const idx = state.deliveryZones.findIndex((z) => z.id === zone.id);
      if (idx >= 0) state.deliveryZones[idx] = zone;
      else state.deliveryZones.push(zone);
      await persistState(state, `DELIVERY_ZONE_UPSERT:${zone.id}`);
      res.status(200).json({
        success: true,
        deliveryZones: state.deliveryZones,
        version: state.version,
        updatedAt: state.updatedAt,
      });
      return;
    }

    if (reqPath === '/api/admin/delivery-zones/reset' && method === 'POST') {
      state.deliveryZones = JSON.parse(JSON.stringify(SEED_DELIVERY_ZONES));
      await persistState(state, 'DELIVERY_ZONE_RESET');
      res.status(200).json({
        success: true,
        deliveryZones: state.deliveryZones,
        version: state.version,
        updatedAt: state.updatedAt,
      });
      return;
    }

    if (reqPath.startsWith('/api/admin/delivery-zones/') && method === 'DELETE') {
      const id = safeDecodeParam(reqPath.slice('/api/admin/delivery-zones/'.length));
      state.deliveryZones = state.deliveryZones.filter((z) => z.id !== id);
      await persistState(state, `DELIVERY_ZONE_DELETE:${id}`);
      res.status(200).json({
        success: true,
        deliveryZones: state.deliveryZones,
        version: state.version,
        updatedAt: state.updatedAt,
      });
      return;
    }

    if (reqPath === '/api/admin/logo' && method === 'POST') {
      const { logoUrl } = parseJsonBody(req);
      if (logoUrl !== null && !isSafeImageUrl(logoUrl)) {
        res.status(400).json({ error: 'URL de logotipo inválido.' });
        return;
      }
      const nextLogo = logoUrl || null;
      if ((state.customLogo || null) === nextLogo) {
        redisMetrics.skippedNoopWrites += 1;
      } else {
        state.customLogo = nextLogo;
        await persistState(state, 'LOGO_UPDATE');
      }
      res.status(200).json({
        success: true,
        customLogo: state.customLogo,
        version: state.version,
        updatedAt: state.updatedAt,
      });
      return;
    }

    if (reqPath === '/api/admin/bank-details' && method === 'POST') {
      const { bankDetails } = parseJsonBody(req);
      if (!Array.isArray(bankDetails)) {
        res.status(400).json({ error: 'Lista de contas bancárias inválida.' });
        return;
      }
      if (JSON.stringify(bankDetails) === JSON.stringify(state.bankDetails)) {
        redisMetrics.skippedNoopWrites += 1;
      } else {
        state.bankDetails = bankDetails;
        await persistState(state, 'BANK_DETAILS_UPDATE');
      }
      res.status(200).json({
        success: true,
        bankDetails: state.bankDetails,
        version: state.version,
        updatedAt: state.updatedAt,
      });
      return;
    }

    /* ---------- PROTECTED ADMIN ORDERS ---------- */
    if (reqPath === '/api/admin/orders' && method === 'GET') {
      res.status(200).json({
        orders: state.orders,
        total: state.orders.length,
        persisted: !cachedStateIsFallback,
      });
      return;
    }

    if (reqPath.startsWith('/api/admin/orders/')) {
      const rest = reqPath.slice('/api/admin/orders/'.length);
      if (rest.endsWith('/approve') && method === 'POST') {
        const orderId = safeDecodeParam(rest.slice(0, -'/approve'.length));
        const idx = state.orders.findIndex((o) => o.id === orderId || o.orderNumber === orderId);
        if (idx < 0) {
          res.status(404).json({ error: 'Encomenda não encontrada.' });
          return;
        }
        const order = state.orders[idx];
        if (!order.approved) {
          state.invoiceSequence += 1;
          const year = new Date().getFullYear();
          const seq = String(state.invoiceSequence).padStart(5, '0');
          const invoiceNumber = `FT-${year}-${seq}`;
          const receiptNumber = `RC-${year}-${seq}`;
          order.approved = true;
          order.invoiceNumber = invoiceNumber;
          order.receiptNumber = receiptNumber;
          order.approvedAt = new Date().toISOString();
          order.approvedBy = adminSession.name || 'Gerência Sem Saída';
          order.verificationHash = generateDocumentVerificationHash(
            order.orderNumber,
            invoiceNumber,
            receiptNumber,
            order.total
          );
          if (order.status === 'PENDENTE' || order.status === 'CANCELADO') {
            order.status = 'EM_PREPARACAO';
          }
          state.orders[idx] = order;
          await persistState(state, `ORDER_APPROVE:${order.orderNumber}`);
        }
        res.status(200).json({
          success: true,
          order,
          message: `Venda aprovada! Fatura ${order.invoiceNumber} e Recibo ${order.receiptNumber} emitidos.`,
        });
        return;
      }

      if (rest.endsWith('/status') && method === 'PATCH') {
        const orderId = safeDecodeParam(rest.slice(0, -'/status'.length));
        const { status } = parseJsonBody(req);
        const allowed = ['PENDENTE', 'EM_PREPARACAO', 'A_CAMINHO', 'ENTREGUE', 'CANCELADO'];
        if (!allowed.includes(status)) {
          res.status(400).json({ error: 'Estado de pedido inválido.' });
          return;
        }
        const idx = state.orders.findIndex((o) => o.id === orderId || o.orderNumber === orderId);
        if (idx < 0) {
          res.status(404).json({ error: 'Encomenda não encontrada.' });
          return;
        }
        if (state.orders[idx].status === status) {
          redisMetrics.skippedNoopWrites += 1;
          res.status(200).json({ success: true, order: state.orders[idx] });
          return;
        }
        state.orders[idx].status = status;
        await persistState(state, `ORDER_STATUS:${state.orders[idx].orderNumber}`);
        res.status(200).json({ success: true, order: state.orders[idx] });
        return;
      }

      if (method === 'DELETE') {
        if (!requireMaster()) return;
        const orderId = safeDecodeParam(rest);
        const target = state.orders.find((o) => o.id === orderId || o.orderNumber === orderId);
        if (!target) {
          res.status(404).json({ error: 'Encomenda não encontrada.' });
          return;
        }
        state.orders = state.orders.filter((o) => o.id !== orderId && o.orderNumber !== orderId);
        addAuditLog(state, {
          managerId: adminSession.managerId,
          managerName: adminSession.name,
          role: 'MASTER_ADMIN',
          action: 'ORDER_DELETE',
          details: `Eliminou permanentemente a encomenda ${target.orderNumber || target.id}`,
        });
        await persistState(state, `ORDER_DELETE:${target.orderNumber || orderId}`);
        res.status(200).json({ success: true });
        return;
      }
    }

    /* ---------- PROTECTED ADMIN: FECHO DO DIA (DAILY CLOSING & RECONCILIATION) ---------- */
    if (reqPath === '/api/admin/daily-closings/preview' && method === 'GET') {
      const rawDate =
        typeof req.query?.date === 'string' ? req.query.date.trim() : '';
      const targetDate = rawDate || getTodayLuandaDate();
      if (!isValidBusinessDate(targetDate)) {
        res.status(400).json({ error: 'Formato de data inválido. Utilize AAAA-MM-DD.' });
        return;
      }
      const existing = state.dailyClosings.find((c) => c.businessDate === targetDate) || null;
      const preview = computeDailyClosingPreview(
        state.orders,
        targetDate,
        existing,
        state.dailyClosings
      );
      res.status(200).json({ success: true, todayLuanda: getTodayLuandaDate(), preview });
      return;
    }

    if (reqPath === '/api/admin/daily-closings' && method === 'GET') {
      const fromDate = typeof req.query?.from === 'string' ? req.query.from.trim() : undefined;
      const toDate = typeof req.query?.to === 'string' ? req.query.to.trim() : undefined;
      const filtered = [...state.dailyClosings]
        .filter((c) => {
          if (fromDate && isValidBusinessDate(fromDate) && c.businessDate < fromDate) return false;
          if (toDate && isValidBusinessDate(toDate) && c.businessDate > toDate) return false;
          return true;
        })
        .sort((a, b) => b.businessDate.localeCompare(a.businessDate))
        .map((closing) => ({
          ...closing,
          reconciliation: computeDailyClosingReconciliation(state.orders, closing),
        }));
      res.status(200).json({
        success: true,
        todayLuanda: getTodayLuandaDate(),
        closings: filtered,
      });
      return;
    }

    if (reqPath === '/api/admin/daily-closings' && method === 'POST') {
      const body = parseJsonBody(req);
      const businessDate = String(body?.businessDate || '').trim();
      const notes = typeof body?.notes === 'string' ? body.notes : undefined;
      if (!isValidBusinessDate(businessDate)) {
        res.status(400).json({ error: 'Data de fecho inválida. Utilize o formato AAAA-MM-DD.' });
        return;
      }
      const today = getTodayLuandaDate();
      if (businessDate > today) {
        res.status(400).json({
          error: `Não é possível confirmar o fecho de uma data futura (${businessDate}).`,
        });
        return;
      }
      if (state.dailyClosings.some((c) => c.businessDate === businessDate)) {
        addAuditLog(state, {
          managerId: adminSession.managerId,
          managerName: adminSession.name,
          role: adminSession.role,
          action: 'DAILY_CLOSING_DUPLICATE_BLOCKED',
          details: `Tentativa bloqueada de fecho duplicado para ${businessDate}`,
        });
        await persistState(state);
        res.status(409).json({
          error: `O dia ${businessDate} já foi encerrado e selado. Não são permitidos fechos duplicados.`,
        });
        return;
      }
      if (adminSession.role !== 'MASTER_ADMIN' && businessDate !== today) {
        addAuditLog(state, {
          managerId: adminSession.managerId,
          managerName: adminSession.name,
          role: adminSession.role,
          action: 'DAILY_CLOSING_PERMISSION_DENIED',
          details: `Gestor Júnior tentou fechar data retroativa (${businessDate}) sem autorização Master Admin`,
        });
        await persistState(state);
        res.status(403).json({
          error: 'Apenas o Master Admin pode confirmar o fecho retroativo de dias anteriores.',
        });
        return;
      }

      const actor = {
        managerId: adminSession.managerId,
        name: adminSession.name,
        role: adminSession.role,
      };
      const snapshot = buildDailyClosingSnapshotPayload(state.orders, businessDate, actor, notes);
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

      state.dailyClosings.unshift(record);
      state.dailyClosings.sort((a, b) => b.businessDate.localeCompare(a.businessDate));
      addAuditLog(state, {
        managerId: actor.managerId,
        managerName: actor.name,
        role: actor.role,
        action: 'DAILY_CLOSING_CONFIRMED',
        details: `Fecho confirmado para ${businessDate} (${record.totalOrders} pedidos | Bruto: ${record.grossSalesTotal} Kz | Recebido: ${record.totalReceived} Kz | Pendente: ${record.totalPendingPayment} Kz)`,
      });
      await persistState(state);

      const preview = computeDailyClosingPreview(
        state.orders,
        businessDate,
        record,
        state.dailyClosings
      );
      res.status(201).json({
        success: true,
        closing: record,
        preview,
        message: `Fecho do dia ${record.businessDate} confirmado e selado com sucesso!`,
      });
      return;
    }

    if (reqPath === '/api/admin/daily-closings/delete-orders' && method === 'POST') {
      const body = parseJsonBody(req);
      const businessDate = String(body?.businessDate || '').trim();
      const confirmDelete = body?.confirmDelete === true;
      if (!confirmDelete) {
        res.status(400).json({ error: 'Confirme explicitamente a eliminação dos pedidos do dia.' });
        return;
      }
      if (!isValidBusinessDate(businessDate)) {
        res.status(400).json({ error: 'Data inválida. Utilize o formato AAAA-MM-DD.' });
        return;
      }
      const today = getTodayLuandaDate();
      if (businessDate > today) {
        res.status(400).json({
          error: `Não é possível eliminar pedidos de uma data futura (${businessDate}).`,
        });
        return;
      }

      const toDelete = filterOrdersByBusinessDate(state.orders, businessDate);
      const toDeleteIds = new Set(toDelete.map((o: any) => o.id));
      const prevLen = state.orders.length;
      if (toDeleteIds.size > 0) {
        state.orders = state.orders.filter((o: any) => !toDeleteIds.has(o.id));
      }
      const deletedCount = prevLen - state.orders.length;

      addAuditLog(state, {
        managerId: adminSession.managerId,
        managerName: adminSession.name,
        role: adminSession.role,
        action: 'DAILY_ORDERS_DELETED',
        details: `Eliminou ${deletedCount} pedido(s) e respetivos dados do dia ${businessDate} no Fecho do Dia`,
      });
      await persistState(state, 'DAILY_ORDERS_DELETED');

      res.status(200).json({
        success: true,
        businessDate,
        deletedCount,
        remainingOrders: state.orders.length,
        message:
          deletedCount > 0
            ? `${deletedCount} pedido(s) e respetivos dados de ${businessDate} foram eliminados permanentemente.`
            : `Não havia pedidos ativos para eliminar na data ${businessDate}.`,
      });
      return;
    }

    if (
      (reqPath === '/api/admin/daily-closings' || reqPath.startsWith('/api/admin/daily-closings/')) &&
      method !== 'GET' &&
      method !== 'POST'
    ) {
      addAuditLog(state, {
        managerId: adminSession.managerId,
        managerName: adminSession.name,
        role: adminSession.role,
        action: 'DAILY_CLOSING_TAMPER_BLOCKED',
        details: `Tentativa bloqueada (${method}) de alteração/eliminação retroativa no fecho "${reqPath}"`,
      });
      await persistState(state);
      res.status(403).json({
        error:
          'Fechos do dia confirmados são imutáveis para proteção contabilística contra alterações ou eliminações retroativas.',
      });
      return;
    }

    res.status(404).json({ error: `Endpoint não encontrado: ${method} ${reqPath}` });
  } catch (err: any) {
    console.error('[Vercel Store API] Error:', err?.message || err);
    res.status(500).json({ error: 'Erro interno ao processar operação no servidor.' });
  }
}
