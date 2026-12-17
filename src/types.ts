export type ProductCategory =
  | 'eletrodomesticos'
  | 'utensilios-cozinha'
  | 'pequenos-eletronicos'
  | 'malas-acessorios'
  | 'variedades-utilidades'
  | 'material-escolar'
  | 'material-escritorio'
  | 'plasticos';

export type ProductStatus = 'ATIVO' | 'INATIVO' | 'ESGOTADO' | 'RASCUNHO';

export interface TroubleshootingTip {
  problem: string;
  solution: string;
}

export interface CategoryInfo {
  id: ProductCategory;
  name: string;
  description: string;
  iconName: string;
  itemCount: number;
}

export interface Product {
  id: string;
  sku: string;
  name: string;
  slug: string;
  description: string;
  category: ProductCategory;
  originalPrice: number; // Preço normal em Kwanzas (Kz)
  currentPrice: number;  // Preço promocional ou atual em Kz
  discountPercentage?: number; // Calculado ou explícito
  stock: number;
  status: ProductStatus;
  mainImage: string;
  gallery: string[];
  features: string[];
  usageGuide?: string[];                      // Modo de utilização passo a passo
  troubleshootingTips?: TroubleshootingTip[]; // Resolução de problemas comuns
  careInstructions?: string[];                // Cuidados de conservação e durabilidade
  videoUrl?: string;                          // Vídeo demonstrativo (YouTube, Vimeo, MP4 ou TikTok)
  isFeatured?: boolean;
  isPromo?: boolean;
  isPopular?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface DeliveryZone {
  id: string;
  name: string;
  fee: number; // Em Kwanzas (Kz)
  estimatedTime: string;
  status: 'ATIVO' | 'INATIVO';
}

export interface CustomerInfo {
  name: string;
  phone: string;
  zoneId: string;
  zoneName: string;
  address: string;
  reference: string;
  notes?: string;
}

export type OrderStatus = 'PENDENTE' | 'EM_PREPARACAO' | 'A_CAMINHO' | 'ENTREGUE' | 'CANCELADO';

export interface OrderItem {
  productId: string;
  name: string;
  sku: string;
  quantity: number;
  unitPrice: number;
  subtotal: number;
}

export type PaymentMethod = 'DINHEIRO' | 'TPA_ENTREGA' | 'TRANSFERENCIA_MCX';

export interface Order {
  id: string;
  orderNumber: string; // Ex: #LS-000123
  customer: CustomerInfo;
  items: OrderItem[];
  subtotal: number;
  deliveryFee: number;
  total: number;
  status: OrderStatus;
  paymentMethod?: PaymentMethod;
  cashChangeFor?: number;         // Troco solicitado pelo cliente em Kz
  paymentReceiptUrl?: string;     // Comprovativo de transferência MCX em Base64 ou URL
  driverName?: string;            // Nome do estafeta/motoboy
  driverPhone?: string;           // Telefone do estafeta
  estimatedDeliveryMinutes?: number;
  createdAt: string;
  whatsappSent?: boolean;
  whatsappSentAt?: string;
  approved?: boolean;
  approvedAt?: string;
  approvedBy?: string;
  invoiceNumber?: string;
  receiptNumber?: string;
  verificationHash?: string;
}

export interface BankAccountDetails {
  bankName: string;
  iban: string;
  accountHolder: string;
  mcxPhone: string;
}

export interface StoreConfig {
  legalName: string;
  brandName: string;
  brandSubname: string;
  logoUrl?: string;
  nif: string;
  addressMain: string;
  addressReference: string;
  addressBranch: string;
  phonePrimary: string;
  phoneSecondary?: string;
  tiktok: string;
  tiktokUrl: string;
  instagram: string;
  instagramUrl: string;
  youtubeUrl: string;
  facebookUrl: string;
  currencySymbol: string;
  androidPackageId: string;
  bankDetails?: BankAccountDetails[];
}

export interface AdBanner {
  id: string;
  title: string;
  subtitle: string;
  badgeText?: string;
  buttonText?: string;
  imageUrl?: string;
  linkUrl?: string;
  categoryTarget?: ProductCategory;
  bgGradient?: string; // Tailwind gradient classes or hex
  isActive: boolean;
  order: number;
  createdAt: string;
}

export interface PromoVideo {
  id: string;
  title: string;
  description?: string;
  videoUrl: string; // YouTube, MP4, Vimeo, TikTok
  thumbnailUrl?: string;
  category?: ProductCategory;
  badge?: string;
  productId?: string;
  isActive: boolean;
  createdAt: string;
}

export type CampaignSeason =
  | 'PROMOCAO'
  | 'NATAL'
  | 'BLACK_FRIDAY'
  | 'ANO_NOVO'
  | 'CAMPANHA'
  | 'ANUNCIO';

export interface Campaign {
  id: string;
  title: string;
  marqueeText: string;
  season: CampaignSeason;
  mediaType: 'image' | 'video' | 'none';
  mediaUrl?: string;
  linkUrl?: string;
  bgColor?: string;
  textColor?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt?: string;
}

export type AdminRole = 'MASTER_ADMIN' | 'GESTOR_JUNIOR';

export interface AdminUser {
  id: string;
  name: string;
  role: AdminRole;
  loginAt: string;
  totpEnabled?: boolean;
  rememberedDevice?: boolean;
}

export interface JuniorManagerRecord {
  id: string;
  name: string;
  active: boolean;
  createdAt: string;
  updatedAt: string;
  lastLoginAt?: string | null;
  isOnline?: boolean;
  tokenVersion?: number;
}

export interface AdminAuditEvent {
  id: string;
  managerId: string;
  managerName: string;
  role: AdminRole;
  action: string;
  details?: string;
  timestamp: string;
}
