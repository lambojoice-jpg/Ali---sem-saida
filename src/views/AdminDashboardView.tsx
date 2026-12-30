import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  Package,
  Plus,
  Trash2,
  Edit3,
  DollarSign,
  Megaphone,
  Video,
  ShieldCheck,
  Search,
  CheckCircle2,
  AlertTriangle,
  RotateCcw,
  LogOut,
  ExternalLink,
  Eye,
  EyeOff,
  Filter,
  ArrowUpDown,
  Tag,
  Truck,
  MapPin,
  Clock,
  Play,
  Copy,
  Key,
  Link2,
  Sparkles,
  UploadCloud,
  Upload,
  Image as ImageIcon,
  UserCheck,
  Users,
  FileSpreadsheet,
  Printer,
  ShoppingBag,
  TrendingUp,
  Receipt,
  Download,
  AlertCircle,
  FileDown,
  Bell,
  BellRing,
  RefreshCw,
  Check,
  CreditCard,
  CalendarCheck,
  FolderPlus,
  Layers,
} from 'lucide-react';
import { WhatsAppIcon } from '../components/SocialIcons';
import {
  sendOrderSystemNotification,
  requestPushNotificationPermission,
} from '../utils/soundNotification';
import { Product, ProductCategory, CategoryInfo, AdBanner, Campaign, PromoVideo, DeliveryZone, Order, OrderStatus, AdminUser, BankAccountDetails } from '../types';
import { CATEGORIES } from '../data/catalog';
import { formatKwanza, STORE_CONFIG } from '../config/storeConfig';
import { buildWhatsAppUrl } from '../utils/whatsapp';
import {
  exportOrdersAccountingCSV,
  exportCatalogInventoryCSV,
  exportTopSellingProductsCSV,
} from '../utils/exportUtils';
import {
  getLocalOrders,
  fetchAdminOrders,
  approveOrderServer,
  updateOrderStatusServer,
  deleteOrderServer,
  resetDemoOrders,
  EVENT_ORDERS_UPDATED,
} from '../lib/supabase';
import { ThermalReceiptModal } from '../components/admin/ThermalReceiptModal';
import { ProductFormModal } from '../components/admin/ProductFormModal';
import { CategoryFormModal } from '../components/admin/CategoryFormModal';
import { CategoryIcon } from '../components/CategoryIcon';
import { BannerFormModal } from '../components/admin/BannerFormModal';
import { CampaignFormModal } from '../components/admin/CampaignFormModal';
import { VideoFormModal } from '../components/admin/VideoFormModal';
import { DeliveryZoneFormModal } from '../components/admin/DeliveryZoneFormModal';
import { LogoUploadModal } from '../components/admin/LogoUploadModal';
import { AdminUsersManager } from '../components/admin/AdminUsersManager';
import { OfflineSyncPanel } from '../components/admin/OfflineSyncPanel';
import { DailyClosingPanel } from '../components/admin/DailyClosingPanel';
import { BrandLogo } from '../components/BrandLogo';
import { resolveVideoMedia, getYouTubeThumbnail } from '../lib/productsStore';

interface AdminDashboardViewProps {
  products: Product[];
  categories?: CategoryInfo[];
  banners: AdBanner[];
  videos: PromoVideo[];
  campaigns: Campaign[];
  deliveryZones: DeliveryZone[];
  customLogo?: string | null;
  bankDetails?: BankAccountDetails[];
  adminUser?: AdminUser | null;
  isMasterAdmin?: boolean;
  onAddProduct: (product: Product) => void;
  onUpdateProduct: (product: Product) => void;
  onDeleteProduct: (productId: string) => void;
  onUpdatePrice: (productId: string, newCurrentPrice: number, newOriginalPrice?: number) => void;
  onResetCatalog: () => void;
  onAddCategory?: (category: CategoryInfo) => void;
  onUpdateCategory?: (category: CategoryInfo) => void;
  onDeleteCategory?: (categoryId: string) => void;
  onAddBanner: (banner: AdBanner) => void;
  onUpdateBanner: (banner: AdBanner) => void;
  onDeleteBanner: (bannerId: string) => void;
  onAddVideo: (video: PromoVideo) => void;
  onUpdateVideo: (video: PromoVideo) => void;
  onDeleteVideo: (videoId: string) => void;
  onAddCampaign: (campaign: Campaign) => void;
  onUpdateCampaign: (campaign: Campaign) => void;
  onDeleteCampaign: (campaignId: string) => void;
  onAddDeliveryZone: (zone: DeliveryZone) => void;
  onUpdateDeliveryZone: (zone: DeliveryZone) => void;
  onUpdateDeliveryZoneFee: (zoneId: string, newFee: number, newTime?: string) => void;
  onToggleDeliveryZoneStatus: (zoneId: string) => void;
  onDeleteDeliveryZone: (zoneId: string) => void;
  onResetDeliveryZones: () => void;
  onUpdateLogo?: (logoDataUrl: string) => void;
  onResetLogo?: () => void;
  onUpdateBankDetails?: (details: BankAccountDetails[]) => void;
  onResetBankDetails?: () => void;
  onBackToStore?: () => void;
  onLogout: () => void;
  onSelectProductPreview: (product: Product) => void;
}

type AdminTab = 'orders' | 'closing' | 'products' | 'categories' | 'delivery' | 'banners' | 'campaigns' | 'videos' | 'admins' | 'settings';

export const AdminDashboardView: React.FC<AdminDashboardViewProps> = ({
  products,
  categories,
  banners,
  videos,
  campaigns,
  deliveryZones,
  customLogo,
  bankDetails,
  adminUser,
  isMasterAdmin = false,
  onAddProduct,
  onUpdateProduct,
  onDeleteProduct,
  onUpdatePrice,
  onResetCatalog,
  onAddCategory,
  onUpdateCategory,
  onDeleteCategory,
  onAddBanner,
  onUpdateBanner,
  onDeleteBanner,
  onAddVideo,
  onUpdateVideo,
  onDeleteVideo,
  onAddCampaign,
  onUpdateCampaign,
  onDeleteCampaign,
  onAddDeliveryZone,
  onUpdateDeliveryZone,
  onUpdateDeliveryZoneFee,
  onToggleDeliveryZoneStatus,
  onDeleteDeliveryZone,
  onResetDeliveryZones,
  onUpdateLogo,
  onResetLogo,
  onUpdateBankDetails,
  onResetBankDetails,
  onBackToStore,
  onLogout,
  onSelectProductPreview,
}) => {
  const [editingBanks, setEditingBanks] = useState<BankAccountDetails[]>(() =>
    bankDetails && bankDetails.length > 0 ? bankDetails : STORE_CONFIG.bankDetails || []
  );

  useEffect(() => {
    if (bankDetails && bankDetails.length > 0) {
      setEditingBanks(bankDetails);
    }
  }, [bankDetails]);
  const [activeTab, setActiveTab] = useState<AdminTab>('orders');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [productVideoFilter, setProductVideoFilter] = useState<'all' | 'with-video' | 'no-video'>('all');
  const [stockRuptureFilter, setStockRuptureFilter] = useState<'all' | 'critical' | 'low'>('all');

  // Estado das Encomendas & Vendas
  const [orders, setOrders] = useState<Order[]>(() => getLocalOrders());
  const [orderSearch, setOrderSearch] = useState('');
  const [orderStatusFilter, setOrderStatusFilter] = useState<string>('all');
  const [orderWhatsappFilter, setOrderWhatsappFilter] = useState<'all' | 'sent' | 'unsent'>('all');
  const [selectedOrderForReceipt, setSelectedOrderForReceipt] = useState<Order | null>(null);
  const [newOrderAlert, setNewOrderAlert] = useState<Order | null>(null);
  const [isRefreshingOrders, setIsRefreshingOrders] = useState(false);
  const [notifPermission, setNotifPermission] = useState<NotificationPermission | 'unsupported'>(() =>
    typeof window !== 'undefined' && 'Notification' in window ? Notification.permission : 'unsupported'
  );
  const knownOrderIdsRef = useRef<Set<string> | null>(null);
  const knownWhatsappSentRef = useRef<Map<string, boolean>>(new Map());

  // Modais de Edição
  const [isLogoModalOpen, setIsLogoModalOpen] = useState(false);
  const [isProductModalOpen, setIsProductModalOpen] = useState(false);
  const [productEditing, setProductEditing] = useState<Product | null>(null);

  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);
  const [categoryEditing, setCategoryEditing] = useState<CategoryInfo | null>(null);
  const [pendingDeleteCategoryId, setPendingDeleteCategoryId] = useState<string | null>(null);

  const availableCategories = categories && categories.length > 0 ? categories : CATEGORIES;

  const [isBannerModalOpen, setIsBannerModalOpen] = useState(false);
  const [bannerEditing, setBannerEditing] = useState<AdBanner | null>(null);

  const [isCampaignModalOpen, setIsCampaignModalOpen] = useState(false);
  const [campaignEditing, setCampaignEditing] = useState<Campaign | null>(null);

  const [isVideoModalOpen, setIsVideoModalOpen] = useState(false);
  const [videoEditing, setVideoEditing] = useState<PromoVideo | null>(null);

  const [isDeliveryModalOpen, setIsDeliveryModalOpen] = useState(false);
  const [deliveryZoneEditing, setDeliveryZoneEditing] = useState<DeliveryZone | null>(null);

  // Quick Price Editor Modal
  const [quickPriceProduct, setQuickPriceProduct] = useState<Product | null>(null);
  const [quickNewCurrent, setQuickNewCurrent] = useState<number>(0);
  const [quickNewOriginal, setQuickNewOriginal] = useState<number>(0);

  // Quick Fee Editor Modal
  const [quickFeeZone, setQuickFeeZone] = useState<DeliveryZone | null>(null);
  const [quickNewFee, setQuickNewFee] = useState<number>(0);
  const [quickNewDeliveryTime, setQuickNewDeliveryTime] = useState<string>('');

  const [deliverySearch, setDeliverySearch] = useState('');

  const resolvedIsMaster = isMasterAdmin || adminUser?.role === 'MASTER_ADMIN';

  // Sincronização em tempo real + notificação instantânea para novos pedidos (com ou sem WhatsApp)
  const loadServerOrders = useCallback(async (showSpinner = false) => {
    if (showSpinner) setIsRefreshingOrders(true);
    try {
      const serverOrders = await fetchAdminOrders();
      setOrders(serverOrders);

      if (knownOrderIdsRef.current === null) {
        knownOrderIdsRef.current = new Set(serverOrders.map((o) => o.id));
        const sentMap = new Map<string, boolean>();
        for (const o of serverOrders) {
          sentMap.set(o.id, Boolean(o.whatsappSent || o.whatsappSentAt));
        }
        knownWhatsappSentRef.current = sentMap;
        return;
      }

      const newlyArrived: Order[] = [];
      for (const o of serverOrders) {
        const isSent = Boolean(o.whatsappSent || o.whatsappSentAt);
        if (!knownOrderIdsRef.current.has(o.id)) {
          newlyArrived.push(o);
          knownOrderIdsRef.current.add(o.id);
          knownWhatsappSentRef.current.set(o.id, isSent);
        } else {
          const prevSent = knownWhatsappSentRef.current.get(o.id) ?? false;
          if (!prevSent && isSent) {
            newlyArrived.push(o);
          }
          knownWhatsappSentRef.current.set(o.id, isSent);
        }
      }

      if (newlyArrived.length > 0) {
        const newest = newlyArrived[0];
        setNewOrderAlert(newest);
        try {
          sendOrderSystemNotification(newest);
        } catch {
          // ignore notification error
        }
      }
    } finally {
      if (showSpinner) setIsRefreshingOrders(false);
    }
  }, []);

  useEffect(() => {
    void loadServerOrders(false);
    let lastFocusOrdersFetchAt = Date.now();
    const handleSyncOrders = () => {
      void loadServerOrders(false);
    };
    const handleFocusOrVisible = () => {
      if (typeof document !== 'undefined' && document.visibilityState !== 'visible') return;
      if (Date.now() - lastFocusOrdersFetchAt < 5000) return;
      lastFocusOrdersFetchAt = Date.now();
      void loadServerOrders(false);
    };
    const pollTimer = window.setInterval(() => {
      if (document.visibilityState === 'visible' && (typeof navigator === 'undefined' || navigator.onLine)) {
        void loadServerOrders(false);
      }
    }, 30000);

    window.addEventListener(EVENT_ORDERS_UPDATED, handleSyncOrders);
    window.addEventListener('storage', handleSyncOrders);
    window.addEventListener('focus', handleFocusOrVisible);
    document.addEventListener('visibilitychange', handleFocusOrVisible);
    return () => {
      window.clearInterval(pollTimer);
      window.removeEventListener(EVENT_ORDERS_UPDATED, handleSyncOrders);
      window.removeEventListener('storage', handleSyncOrders);
      window.removeEventListener('focus', handleFocusOrVisible);
      document.removeEventListener('visibilitychange', handleFocusOrVisible);
    };
  }, [loadServerOrders]);

  const handleEnableBrowserNotifications = async () => {
    const perm = await requestPushNotificationPermission();
    setNotifPermission(perm);
    if (perm === 'granted') {
      showNotification('Notificações em tempo real ativadas neste dispositivo!');
    } else {
      showNotification('Ative as notificações nas definições do navegador para alertas em segundo plano.');
    }
  };

  // Feedback Notification
  const [feedbackNotice, setFeedbackNotice] = useState<string | null>(null);

  const showNotification = (msg: string) => {
    setFeedbackNotice(msg);
    setTimeout(() => setFeedbackNotice(null), 3500);
  };

  // Identificação e Alerta de Ruptura de Stock (Crítico <= 3 unidades, Baixo <= 5)
  const criticalStockProducts = products.filter((p) => (p.stock || 0) <= 3);
  const lowStockProducts = products.filter((p) => (p.stock || 0) > 3 && (p.stock || 0) <= 5);

  // Filtragem de Produtos
  const filteredProducts = products.filter((p) => {
    const matchesQuery =
      searchQuery === '' ||
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.sku.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.description.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesCat = selectedCategory === 'all' || p.category === selectedCategory;

    const matchesVideo =
      productVideoFilter === 'all'
        ? true
        : productVideoFilter === 'with-video'
        ? Boolean(p.videoUrl)
        : !p.videoUrl;

    const matchesStock =
      stockRuptureFilter === 'all'
        ? true
        : stockRuptureFilter === 'critical'
        ? (p.stock || 0) <= 3
        : (p.stock || 0) <= 5;

    return matchesQuery && matchesCat && matchesVideo && matchesStock;
  });

  // Filtragem de Encomendas (inclui todos os pedidos, enviados ou não no WhatsApp)
  const unsentWhatsappCount = orders.filter((o) => !o.whatsappSent && !o.whatsappSentAt).length;
  const filteredOrders = orders.filter((o) => {
    const matchesStatus = orderStatusFilter === 'all' || o.status === orderStatusFilter;
    const isSentWa = Boolean(o.whatsappSent || o.whatsappSentAt);
    const matchesWa =
      orderWhatsappFilter === 'all'
        ? true
        : orderWhatsappFilter === 'sent'
        ? isSentWa
        : !isSentWa;
    const q = orderSearch.toLowerCase().trim();
    const matchesSearch =
      !q ||
      o.orderNumber.toLowerCase().includes(q) ||
      (o.customer?.name || '').toLowerCase().includes(q) ||
      (o.customer?.phone || '').toLowerCase().includes(q) ||
      (o.customer?.zoneName || '').toLowerCase().includes(q) ||
      (o.customer?.address || '').toLowerCase().includes(q);

    return matchesStatus && matchesWa && matchesSearch;
  });

  // Ações de Encomendas (validadas e persistidas no servidor)
  const handleApproveOrder = async (orderId: string, orderNumber: string) => {
    const result = await approveOrderServer(orderId);
    if (result.success && result.order) {
      await loadServerOrders();
      setSelectedOrderForReceipt(result.order);
      showNotification(
        result.message ||
          `Venda ${orderNumber} aprovada! Fatura e Recibo emitidos com sucesso.`
      );
    } else {
      showNotification(result.message || 'Erro ao aprovar venda.');
    }
  };

  const handleUpdateOrderStatus = async (orderId: string, newStatus: OrderStatus) => {
    const res = await updateOrderStatusServer(orderId, newStatus);
    if (res.success) {
      await loadServerOrders();
      showNotification(`Status do pedido atualizado para "${newStatus}"!`);
    } else {
      showNotification('Erro ao atualizar status no servidor.');
    }
  };

  const handleDeleteOrder = async (orderId: string, orderNumber: string) => {
    if (!resolvedIsMaster) {
      showNotification(
        'Apenas o Master Admin pode eliminar pedidos permanentemente. Pode alterar o estado para "Cancelado".'
      );
      return;
    }
    if (window.confirm(`Tem a certeza que deseja eliminar permanentemente o registo do pedido ${orderNumber}?`)) {
      const ok = await deleteOrderServer(orderId);
      if (ok) {
        await loadServerOrders();
        showNotification(`Pedido ${orderNumber} removido.`);
      } else {
        showNotification('Não foi possível eliminar o pedido. Verifique a sua ligação ou permissões.');
      }
    }
  };

  const handleResetOrders = () => {
    if (!resolvedIsMaster) return;
    if (window.confirm('Deseja limpar apenas a cópia local dos pedidos e recarregar do servidor?')) {
      resetDemoOrders();
      void loadServerOrders(true);
      showNotification('Cache local atualizada a partir do servidor!');
    }
  };

  // Filtragem de Zonas de Entrega
  const filteredDeliveryZones = deliveryZones.filter((z) => {
    if (!deliverySearch) return true;
    const q = deliverySearch.toLowerCase();
    return z.name.toLowerCase().includes(q) || z.estimatedTime.toLowerCase().includes(q);
  });

  // Ações de Zonas de Entrega
  const handleOpenNewDeliveryZone = () => {
    setDeliveryZoneEditing(null);
    setIsDeliveryModalOpen(true);
  };

  const handleOpenEditDeliveryZone = (zone: DeliveryZone) => {
    setDeliveryZoneEditing(zone);
    setIsDeliveryModalOpen(true);
  };

  const handleOpenQuickFee = (zone: DeliveryZone) => {
    setQuickFeeZone(zone);
    setQuickNewFee(zone.fee);
    setQuickNewDeliveryTime(zone.estimatedTime);
  };

  const handleSaveQuickFee = (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickFeeZone) return;

    onUpdateDeliveryZoneFee(quickFeeZone.id, Number(quickNewFee), quickNewDeliveryTime);
    showNotification(`Taxa de entrega de "${quickFeeZone.name}" atualizada para ${formatKwanza(quickNewFee)}!`);
    setQuickFeeZone(null);
  };

  const handleDeleteDeliveryZoneConfirm = (zone: DeliveryZone) => {
    const confirmed = window.confirm(
      `Tem certeza que deseja remover a zona de entrega "${zone.name}"?`
    );
    if (confirmed) {
      onDeleteDeliveryZone(zone.id);
      showNotification(`Zona "${zone.name}" removida com sucesso.`);
    }
  };

  const handleResetDeliveryZonesConfirm = () => {
    const confirmed = window.confirm(
      'Deseja restaurar a tabela oficial de taxas e zonas de entrega padrão de Luanda?'
    );
    if (confirmed) {
      onResetDeliveryZones();
      showNotification('Taxas e zonas de Luanda restauradas com sucesso!');
    }
  };

  // Ações de Produtos
  const handleOpenNewProduct = () => {
    setProductEditing(null);
    setIsProductModalOpen(true);
  };

  const handleOpenEditProduct = (p: Product) => {
    setProductEditing(p);
    setIsProductModalOpen(true);
  };

  const handleDeleteProductConfirm = (p: Product) => {
    const confirmed = window.confirm(
      `Tem certeza que deseja remover o produto "${p.name}" (SKU: ${p.sku}) do catálogo da loja?`
    );
    if (confirmed) {
      onDeleteProduct(p.id);
      showNotification(`Produto "${p.name}" removido com sucesso.`);
    }
  };

  // Quick Price Handling
  const handleOpenQuickPrice = (p: Product) => {
    setQuickPriceProduct(p);
    setQuickNewCurrent(p.currentPrice);
    setQuickNewOriginal(p.originalPrice);
  };

  const handleSaveQuickPrice = (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickPriceProduct) return;

    onUpdatePrice(quickPriceProduct.id, Number(quickNewCurrent), Number(quickNewOriginal));
    showNotification(`Preço do produto "${quickPriceProduct.name}" atualizado com sucesso!`);
    setQuickPriceProduct(null);
  };

  // Quick Reset Catalog
  const handleResetConfirm = () => {
    const confirmed = window.confirm(
      'Atenção: Deseja restaurar o catálogo de produtos padrão de fábrica da Sem Saída? Suas alterações manuais nos produtos existentes serão redefinidas.'
    );
    if (confirmed) {
      onResetCatalog();
      showNotification('Catálogo restaurado com sucesso para a versão oficial inicial.');
    }
  };

  return (
    <div id="admin-dashboard-root" className="min-h-screen bg-[#F8F6F7] pb-28">
      {/* Top Banner do Administrador */}
      <div className="bg-gradient-to-r from-[#8F0A4F] via-[#C20E6D] to-[#6E063C] text-white py-6 px-4 sm:px-8 border-b border-[#FF5FA8]/25 shadow-md">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div
              className="relative group cursor-pointer shrink-0"
              onClick={() => setIsLogoModalOpen(true)}
              title="Clique para atualizar ou gerir o logotipo oficial da loja"
            >
              <BrandLogo size="lg" shape="rounded" withRing withShadow />
              <div className="absolute -bottom-1 -right-1 bg-[#E27B88] text-white p-1 rounded-full shadow-xs group-hover:scale-110 transition">
                <Sparkles className="w-3 h-3" />
              </div>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-black uppercase tracking-widest bg-[#E27B88] text-white px-2.5 py-0.5 rounded-full">
                  Painel de Gestão Oficial
                </span>
                <span className="text-[11px] text-white/80 font-mono">Sem Saída Angola</span>
              </div>
              <h1 className="text-xl sm:text-2xl font-black text-white mt-1">
                Administração &amp; Catálogo da Loja
              </h1>
              <p className="text-xs text-white/85 flex items-center gap-2 flex-wrap">
                <span>
                  Sessão protegida:{' '}
                  <strong className="text-[#ECA172] font-mono">
                    {adminUser?.name || (resolvedIsMaster ? 'Master Admin' : 'Gestor Júnior')}
                  </strong>
                </span>
                <span
                  className={`px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider ${
                    resolvedIsMaster
                      ? 'bg-[#ECA172] text-[#2D1429]'
                      : 'bg-sky-200 text-sky-950'
                  }`}
                >
                  {resolvedIsMaster ? 'MASTER ADMIN • 4ª Camada' : 'GESTOR JÚNIOR'}
                </span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap">
            {onBackToStore && (
              <button
                type="button"
                onClick={onBackToStore}
                className="px-3.5 py-2.5 rounded-xl bg-white text-[#70375E] hover:bg-[#FAF6F8] font-black text-xs transition flex items-center gap-1.5 active:scale-95 shadow-md border border-white"
                title="Voltar à Loja e ver os produtos como cliente"
              >
                <Eye className="w-4 h-4 text-[#70375E]" />
                <span>Ver Loja</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setIsLogoModalOpen(true)}
              className="px-3.5 py-2.5 rounded-xl bg-gradient-to-r from-[#ECA172]/25 to-[#E27B88]/25 hover:from-[#ECA172]/35 hover:to-[#E27B88]/35 border border-[#ECA172]/50 text-white text-xs font-bold transition flex items-center gap-1.5 active:scale-95 shadow-xs"
              title="Atualizar Logotipo Oficial da Loja"
            >
              <Sparkles className="w-4 h-4 text-[#ECA172]" />
              <span>Atualizar Logotipo</span>
            </button>

            <button
              type="button"
              onClick={handleOpenNewProduct}
              className="px-4 py-2.5 rounded-xl bg-[#E27B88] hover:bg-[#d86f7c] text-white text-xs font-black transition flex items-center gap-1.5 shadow-md active:scale-95"
            >
              <Plus className="w-4 h-4" />
              <span>Novo Artigo</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setDeliveryZoneEditing(null);
                setIsDeliveryModalOpen(true);
              }}
              className="px-3.5 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white text-xs font-bold transition flex items-center gap-1.5 active:scale-95"
              title="Configurar Taxas e Zonas de Entrega de Luanda"
            >
              <Truck className="w-4 h-4 text-sky-300" />
              <span>Taxas de Entrega</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setBannerEditing(null);
                setIsBannerModalOpen(true);
              }}
              className="px-3.5 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white text-xs font-bold transition flex items-center gap-1.5 active:scale-95"
            >
              <Megaphone className="w-4 h-4 text-[#ECA172]" />
              <span>Novo Banner</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setVideoEditing(null);
                setIsVideoModalOpen(true);
              }}
              className="px-3.5 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white text-xs font-bold transition flex items-center gap-1.5 active:scale-95"
            >
              <Video className="w-4 h-4 text-emerald-400" />
              <span>Novo Vídeo</span>
            </button>

            <button
              type="button"
              onClick={onLogout}
              className="p-2.5 rounded-xl bg-white/10 hover:bg-rose-900/40 text-rose-300 border border-white/15 transition ml-1"
              title="Terminar Sessão de Administrador"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Main Container */}
      <div className="max-w-7xl mx-auto px-3 sm:px-8 mt-6 space-y-6">
        {/* Floating Notification */}
        {feedbackNotice && (
          <div className="p-3.5 bg-emerald-500 text-white rounded-2xl shadow-lg flex items-center gap-2 text-xs sm:text-sm font-bold animate-fade-in">
            <CheckCircle2 className="w-5 h-5 shrink-0" />
            <span>{feedbackNotice}</span>
          </div>
        )}

        {/* Live New Order Notification Banner */}
        {newOrderAlert && (
          <div className="p-4 bg-gradient-to-r from-[#8F0A4F] via-[#C20E6D] to-[#6E063C] text-white rounded-2xl shadow-xl border border-[#FF5FA8]/40 flex flex-col sm:flex-row sm:items-center justify-between gap-3 animate-fade-in">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#ECA172] text-[#2D1429] flex items-center justify-center shrink-0">
                <BellRing className="w-5 h-5 animate-bounce" />
              </div>
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-xs font-black uppercase tracking-wider text-[#ECA172]">
                    Novo Pedido Recebido!
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-white/15 text-[10px] font-bold">
                    {newOrderAlert.orderNumber} • {newOrderAlert.status}
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-black ${
                      newOrderAlert.whatsappSent || newOrderAlert.whatsappSentAt
                        ? 'bg-emerald-500 text-white'
                        : 'bg-amber-400 text-amber-950'
                    }`}
                  >
                    {newOrderAlert.whatsappSent || newOrderAlert.whatsappSentAt
                      ? 'Enviado no WhatsApp'
                      : 'Sem WhatsApp (Só Formulário)'}
                  </span>
                </div>
                <p className="text-xs sm:text-sm font-bold mt-1">
                  {newOrderAlert.customer.name} ({newOrderAlert.customer.phone}) —{' '}
                  {newOrderAlert.customer.zoneName} • {formatKwanza(newOrderAlert.total)}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => {
                  setActiveTab('orders');
                  setNewOrderAlert(null);
                }}
                className="px-3.5 py-2 rounded-xl bg-white text-[#70375E] font-black text-xs hover:bg-[#FAF6F8] transition"
              >
                Ver Pedido
              </button>
              <button
                type="button"
                onClick={() => setNewOrderAlert(null)}
                className="px-3 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-white font-bold text-xs transition"
              >
                Fechar
              </button>
            </div>
          </div>
        )}

        {/* Metric Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 sm:gap-4">
          <div className="bg-white rounded-2xl p-4 border border-gray-100 shadow-xs">
            <span className="text-[11px] font-bold text-gray-600 block uppercase">Faturação Total</span>
            <div className="text-xl sm:text-2xl font-black text-[#70375E] mt-1">
              {formatKwanza(orders.reduce((sum, o) => sum + (o.total || 0), 0))}
            </div>
            <span className="text-[10px] text-gray-600">Receita bruta ({orders.length} vendas)</span>
          </div>

          <div
            onClick={() => setActiveTab('orders')}
            className="bg-white rounded-2xl p-4 border border-gray-100 shadow-xs cursor-pointer hover:border-[#70375E]/40 transition group"
          >
            <div className="flex items-center justify-between gap-1">
              <span className="text-[11px] font-bold text-gray-600 block uppercase group-hover:text-[#70375E]">
                Encomendas
              </span>
              {orders.filter((o) => o.status === 'PENDENTE').length > 0 && (
                <span className="text-[9px] font-black bg-amber-100 text-amber-800 px-1.5 py-0.5 rounded-md">
                  {orders.filter((o) => o.status === 'PENDENTE').length} Pendentes
                </span>
              )}
            </div>
            <div className="text-2xl font-black text-[#70375E] mt-1">{orders.length}</div>
            <span className="text-[10px] text-gray-600">
              {unsentWhatsappCount > 0
                ? `${unsentWhatsappCount} sem WhatsApp (só formulário)`
                : 'Histórico de pedidos'}
            </span>
          </div>

          <div
            onClick={() => setActiveTab('products')}
            className="bg-white rounded-2xl p-4 border border-gray-100 shadow-xs cursor-pointer hover:border-[#70375E]/40 transition group"
          >
            <span className="text-[11px] font-bold text-gray-600 block uppercase group-hover:text-[#70375E]">
              Total Produtos
            </span>
            <div className="text-2xl font-black text-[#70375E] mt-1">{products.length}</div>
            <span className="text-[10px] text-gray-600">Artigos no catálogo</span>
          </div>

          <div
            onClick={() => {
              setActiveTab('products');
              setStockRuptureFilter('critical');
            }}
            className={`rounded-2xl p-4 border shadow-xs cursor-pointer transition ${
              criticalStockProducts.length > 0
                ? 'bg-rose-50/70 border-rose-200 hover:border-rose-400'
                : 'bg-white border-gray-100'
            }`}
          >
            <div className="flex items-center justify-between">
              <span
                className={`text-[11px] font-bold block uppercase ${
                  criticalStockProducts.length > 0 ? 'text-rose-800' : 'text-gray-600'
                }`}
              >
                Ruptura Stock
              </span>
              {criticalStockProducts.length > 0 && (
                <span className="w-2 h-2 rounded-full bg-rose-600 animate-ping" />
              )}
            </div>
            <div
              className={`text-2xl font-black mt-1 ${
                criticalStockProducts.length > 0 ? 'text-rose-700' : 'text-emerald-700'
              }`}
            >
              {criticalStockProducts.length}
            </div>
            <span
              className={`text-[10px] ${
                criticalStockProducts.length > 0 ? 'text-rose-600 font-bold' : 'text-gray-600'
              }`}
            >
              {criticalStockProducts.length > 0 ? 'Artigos com stock crítico (<=3)' : 'Sem artigos em ruptura'}
            </span>
          </div>

          <div className="bg-white rounded-2xl p-4 border border-gray-100 shadow-xs col-span-2 sm:col-span-1">
            <span className="text-[11px] font-bold text-gray-600 block uppercase">Zonas de Entrega</span>
            <div className="text-2xl font-black text-sky-700 mt-1">
              {deliveryZones.filter((z) => z.status === 'ATIVO').length} / {deliveryZones.length}
            </div>
            <span className="text-[10px] text-gray-600">Zonas de Luanda ativas</span>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex border-b border-gray-200 bg-white rounded-2xl p-1.5 shadow-xs gap-1 overflow-x-auto">
          <button
            type="button"
            onClick={() => setActiveTab('orders')}
            className={`flex-1 py-2.5 px-3.5 rounded-xl text-xs sm:text-sm font-bold transition flex items-center justify-center gap-2 whitespace-nowrap ${
              activeTab === 'orders'
                ? 'bg-[#70375E] text-white shadow-xs'
                : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
            }`}
          >
            <ShoppingBag className="w-4 h-4" />
            <span>Vendas &amp; Encomendas ({orders.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('closing')}
            className={`flex-1 py-2.5 px-3.5 rounded-xl text-xs sm:text-sm font-bold transition flex items-center justify-center gap-2 whitespace-nowrap ${
              activeTab === 'closing'
                ? 'bg-[#70375E] text-white shadow-xs'
                : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
            }`}
          >
            <CalendarCheck className="w-4 h-4" />
            <span>Fecho do Dia</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('products')}
            className={`flex-1 py-2.5 px-3.5 rounded-xl text-xs sm:text-sm font-bold transition flex items-center justify-center gap-2 whitespace-nowrap ${
              activeTab === 'products'
                ? 'bg-[#70375E] text-white shadow-xs'
                : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
            }`}
          >
            <Package className="w-4 h-4" />
            <span>Produtos ({products.length})</span>
            {criticalStockProducts.length > 0 && (
              <span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse" title="Artigos em ruptura" />
            )}
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('categories')}
            className={`flex-1 py-2.5 px-3.5 rounded-xl text-xs sm:text-sm font-bold transition flex items-center justify-center gap-2 whitespace-nowrap ${
              activeTab === 'categories'
                ? 'bg-[#9E0B55] text-white shadow-xs'
                : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
            }`}
          >
            <Layers className="w-4 h-4" />
            <span>Categorias ({availableCategories.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('delivery')}
            className={`flex-1 py-2.5 px-3.5 rounded-xl text-xs sm:text-sm font-bold transition flex items-center justify-center gap-2 whitespace-nowrap ${
              activeTab === 'delivery'
                ? 'bg-[#70375E] text-white shadow-xs'
                : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
            }`}
          >
            <Truck className="w-4 h-4" />
            <span>Taxas de Entrega ({deliveryZones.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('banners')}
            className={`flex-1 py-2.5 px-3.5 rounded-xl text-xs sm:text-sm font-bold transition flex items-center justify-center gap-2 whitespace-nowrap ${
              activeTab === 'banners'
                ? 'bg-[#70375E] text-white shadow-xs'
                : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
            }`}
          >
            <Megaphone className="w-4 h-4" />
            <span>Publicidades ({banners.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('campaigns')}
            className={`flex-1 py-2.5 px-3.5 rounded-xl text-xs sm:text-sm font-bold transition flex items-center justify-center gap-2 whitespace-nowrap ${
              activeTab === 'campaigns'
                ? 'bg-[#70375E] text-white shadow-xs'
                : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
            }`}
          >
            <Sparkles className="w-4 h-4" />
            <span>Campanhas ({campaigns.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('videos')}
            className={`flex-1 py-2.5 px-3.5 rounded-xl text-xs sm:text-sm font-bold transition flex items-center justify-center gap-2 whitespace-nowrap ${
              activeTab === 'videos'
                ? 'bg-[#70375E] text-white shadow-xs'
                : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
            }`}
          >
            <Video className="w-4 h-4" />
            <span>Vídeos ({videos.length})</span>
          </button>

          {resolvedIsMaster && (
            <button
              type="button"
              onClick={() => setActiveTab('admins')}
              className={`flex-1 py-2.5 px-3.5 rounded-xl text-xs sm:text-sm font-bold transition flex items-center justify-center gap-2 whitespace-nowrap ${
                activeTab === 'admins'
                  ? 'bg-[#70375E] text-white shadow-xs'
                  : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
              }`}
            >
              <UserCheck className="w-4 h-4" />
              <span>Gestores &amp; Excel</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => setActiveTab('settings')}
            className={`flex-1 py-2.5 px-3.5 rounded-xl text-xs sm:text-sm font-bold transition flex items-center justify-center gap-2 whitespace-nowrap ${
              activeTab === 'settings'
                ? 'bg-[#70375E] text-white shadow-xs'
                : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
            }`}
          >
            <ShieldCheck className="w-4 h-4" />
            <span>Segurança</span>
          </button>
        </div>

        {/* TAB 0: VENDAS & ENCOMENDAS */}
        {activeTab === 'orders' && (
          <div className="space-y-4">
            {/* Search & Export Toolbar */}
            <div className="bg-white rounded-2xl p-4 border border-gray-200 shadow-xs flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
              {/* Pesquisa */}
              <div className="relative flex-1 max-w-md">
                <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={orderSearch}
                  onChange={(e) => setOrderSearch(e.target.value)}
                  placeholder="Pesquisar por N.º (#LS-...), cliente, telefone ou zona..."
                  className="w-full pl-9 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs sm:text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#70375E]"
                />
              </div>

              {/* Filtros, Notificações e Exportação Excel / CSV */}
              <div className="flex items-center gap-2 flex-wrap justify-end">
                <div className="flex items-center gap-1.5 bg-gray-50 border border-gray-200 rounded-xl px-2.5 py-1.5 text-xs">
                  <Filter className="w-3.5 h-3.5 text-gray-500 shrink-0" />
                  <select
                    value={orderStatusFilter}
                    onChange={(e) => setOrderStatusFilter(e.target.value)}
                    className="bg-transparent focus:outline-none font-medium text-gray-800"
                  >
                    <option value="all">Todos os Estados ({orders.length})</option>
                    <option value="PENDENTE">
                      Pendentes ({orders.filter((o) => o.status === 'PENDENTE').length})
                    </option>
                    <option value="EM_PREPARACAO">
                      Em Preparação ({orders.filter((o) => o.status === 'EM_PREPARACAO').length})
                    </option>
                    <option value="A_CAMINHO">
                      A Caminho ({orders.filter((o) => o.status === 'A_CAMINHO').length})
                    </option>
                    <option value="ENTREGUE">
                      Entregues ({orders.filter((o) => o.status === 'ENTREGUE').length})
                    </option>
                    <option value="CANCELADO">
                      Cancelados ({orders.filter((o) => o.status === 'CANCELADO').length})
                    </option>
                  </select>
                </div>

                <div className="flex items-center gap-1.5 bg-gray-50 border border-gray-200 rounded-xl px-2.5 py-1.5 text-xs">
                  <WhatsAppIcon className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  <select
                    value={orderWhatsappFilter}
                    onChange={(e) =>
                      setOrderWhatsappFilter(e.target.value as 'all' | 'sent' | 'unsent')
                    }
                    className="bg-transparent focus:outline-none font-medium text-gray-800"
                  >
                    <option value="all">WhatsApp: Todos ({orders.length})</option>
                    <option value="sent">
                      Enviados no WhatsApp ({orders.length - unsentWhatsappCount})
                    </option>
                    <option value="unsent">
                      Não enviados no WhatsApp ({unsentWhatsappCount})
                    </option>
                  </select>
                </div>

                <button
                  type="button"
                  onClick={() => void loadServerOrders(true)}
                  disabled={isRefreshingOrders}
                  className="px-3 py-1.5 bg-white border border-gray-200 hover:bg-gray-50 text-gray-700 rounded-xl text-xs font-bold transition flex items-center gap-1.5"
                  title="Sincronizar novos pedidos do servidor"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${isRefreshingOrders ? 'animate-spin' : ''}`} />
                  <span>Atualizar</span>
                </button>

                {notifPermission !== 'granted' && notifPermission !== 'unsupported' && (
                  <button
                    type="button"
                    onClick={handleEnableBrowserNotifications}
                    className="px-3 py-1.5 bg-amber-50 border border-amber-300 hover:bg-amber-100 text-amber-900 rounded-xl text-xs font-bold transition flex items-center gap-1.5"
                    title="Receber alerta no ecrã sempre que um cliente terminar um pedido"
                  >
                    <Bell className="w-3.5 h-3.5 text-amber-600" />
                    <span>Ativar Alertas</span>
                  </button>
                )}

                {resolvedIsMaster && (
                  <>
                    {/* BOTÃO EXPORTAÇÃO EXCEL (CSV CONTÁBIL) */}
                    <button
                      type="button"
                      onClick={() => {
                        exportOrdersAccountingCSV(orders);
                        showNotification('Relatório Contábil exportado para Excel (CSV) com sucesso!');
                      }}
                      className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition flex items-center gap-1.5 shadow-xs cursor-pointer active:scale-95"
                      title="Exportar todas as vendas e faturamento para análise contábil no Excel"
                    >
                      <FileSpreadsheet className="w-4 h-4" />
                      <span>Exportar Vendas (Excel CSV)</span>
                    </button>

                    {/* BOTÃO MAIS VENDIDOS */}
                    <button
                      type="button"
                      onClick={() => {
                        exportTopSellingProductsCSV(orders, products);
                        showNotification('Ranking de Artigos Mais Vendidos exportado para Excel!');
                      }}
                      className="px-3 py-2 bg-white border border-gray-300 hover:bg-gray-50 text-gray-700 rounded-xl text-xs font-bold transition flex items-center gap-1.5 shadow-2xs cursor-pointer"
                      title="Exportar ranking de produtos mais vendidos para o Excel"
                    >
                      <TrendingUp className="w-3.5 h-3.5 text-purple-600" />
                      <span>Mais Vendidos</span>
                    </button>
                  </>
                )}

                {/* Recarregar cache local (exclusivo Master Admin) */}
                {resolvedIsMaster && (
                  <button
                    type="button"
                    onClick={handleResetOrders}
                    className="p-2 text-gray-500 hover:text-gray-800 hover:bg-gray-100 rounded-xl border border-gray-200 transition"
                    title="Limpar cópia local e recarregar pedidos do servidor"
                  >
                    <RotateCcw className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>

            {/* Tabela de Encomendas & Impressão de Guias */}
            <div className="bg-white rounded-2xl border border-gray-200 shadow-xs overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs sm:text-sm">
                  <thead className="bg-gray-50 text-gray-600 uppercase font-black tracking-wider text-[10px] border-b border-gray-200">
                    <tr>
                      <th className="p-3.5">Encomenda / Data</th>
                      <th className="p-3.5">Cliente &amp; Telefone</th>
                      <th className="p-3.5">Destino Luanda</th>
                      <th className="p-3.5">Artigos Solicitados</th>
                      <th className="p-3.5">Total a Cobrar</th>
                      <th className="p-3.5">Estado do Pedido</th>
                      <th className="p-3.5 text-right">Guias &amp; Ações</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {filteredOrders.length > 0 ? (
                      filteredOrders.map((order) => {
                        const dateString = new Date(order.createdAt).toLocaleDateString('pt-AO', {
                          day: '2-digit',
                          month: '2-digit',
                          year: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                        });

                        const cleanPhone = (order.customer.phone || '').replace(/\D/g, '');
                        const waLink = buildWhatsAppUrl(
                          `Olá ${order.customer.name}! Informamos que a sua encomenda ${order.orderNumber} da Loja Sem Saída encontra-se: ${order.status}. Total: ${formatKwanza(order.total)}.`,
                          order.customer.phone
                        );

                        return (
                          <tr key={order.id} className="hover:bg-gray-50/80 transition">
                            {/* N.º Encomenda & Canal */}
                            <td className="p-3.5 font-mono">
                              <div className="font-black text-[#70375E] text-xs sm:text-sm">
                                {order.orderNumber}
                              </div>
                              <div className="text-[10px] text-gray-500 mt-0.5">{dateString}</div>
                              <div className="mt-1 flex flex-wrap gap-1 font-sans">
                                {order.whatsappSent || order.whatsappSentAt ? (
                                  <span className="px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800 text-[9px] font-black">
                                    WhatsApp Enviado
                                  </span>
                                ) : (
                                  <span className="px-1.5 py-0.5 rounded bg-amber-100 text-amber-900 text-[9px] font-black">
                                    Sem WhatsApp (Só Formulário)
                                  </span>
                                )}
                              </div>
                            </td>

                            {/* Cliente */}
                            <td className="p-3.5">
                              <div className="font-bold text-gray-900">{order.customer.name}</div>
                              <div className="text-xs text-gray-600 flex items-center gap-1 mt-0.5">
                                <span>{order.customer.phone}</span>
                                {cleanPhone && (
                                  <a
                                    href={waLink}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-emerald-600 hover:text-emerald-700"
                                    title="Contactar cliente no WhatsApp"
                                  >
                                    <WhatsAppIcon className="w-3.5 h-3.5" />
                                  </a>
                                )}
                              </div>
                            </td>

                            {/* Destino */}
                            <td className="p-3.5">
                              <div className="font-semibold text-gray-800 text-xs">
                                {order.customer.zoneName}
                              </div>
                              <div className="text-[11px] text-gray-500 truncate max-w-[180px]">
                                {order.customer.address}
                              </div>
                              {order.customer.reference && (
                                <div className="text-[10px] text-gray-400 italic truncate max-w-[180px]">
                                  Ref: {order.customer.reference}
                                </div>
                              )}
                            </td>

                            {/* Artigos */}
                            <td className="p-3.5">
                              <div className="space-y-1 max-w-[220px]">
                                {order.items.map((item, idx) => (
                                  <div key={idx} className="text-xs text-gray-700 flex items-center justify-between">
                                    <span className="truncate pr-1">
                                      <strong className="text-[#70375E]">{item.quantity}x</strong> {item.name}
                                    </span>
                                  </div>
                                ))}
                                <span className="text-[10px] text-gray-500 block">
                                  Taxa entrega: {formatKwanza(order.deliveryFee)}
                                </span>
                              </div>
                            </td>

                            {/* Total & Extrato Pagamento */}
                            <td className="p-3.5">
                              <div className="font-black text-[#70375E] text-sm whitespace-nowrap">
                                {formatKwanza(order.total)}
                              </div>
                              <span className="text-[10px] text-gray-600 block">
                                Mercadoria: {formatKwanza(order.subtotal)}
                              </span>
                              <span className="text-[10px] font-semibold text-gray-500 block">
                                {order.paymentMethod === 'TRANSFERENCIA_MCX'
                                  ? 'MCX / Transferência'
                                  : order.paymentMethod === 'TPA_ENTREGA'
                                  ? 'TPA na Entrega'
                                  : order.cashChangeFor
                                  ? `Dinheiro (Troco ${formatKwanza(order.cashChangeFor)})`
                                  : 'Dinheiro na Entrega'}
                              </span>
                            </td>

                            {/* Estado do Pedido */}
                            <td className="p-3.5">
                              <select
                                value={order.status}
                                onChange={(e) =>
                                  handleUpdateOrderStatus(order.id, e.target.value as OrderStatus)
                                }
                                className={`text-[11px] font-black rounded-lg px-2 py-1 border transition focus:outline-none cursor-pointer ${
                                  order.status === 'ENTREGUE'
                                    ? 'bg-emerald-100 text-emerald-900 border-emerald-300'
                                    : order.status === 'A_CAMINHO'
                                    ? 'bg-sky-100 text-sky-900 border-sky-300'
                                    : order.status === 'EM_PREPARACAO'
                                    ? 'bg-purple-100 text-purple-900 border-purple-300'
                                    : order.status === 'CANCELADO'
                                    ? 'bg-rose-100 text-rose-900 border-rose-300'
                                    : 'bg-amber-100 text-amber-900 border-amber-300'
                                }`}
                              >
                                <option value="PENDENTE">PENDENTE</option>
                                <option value="EM_PREPARACAO">EM PREPARAÇÃO</option>
                                <option value="A_CAMINHO">A CAMINHO</option>
                                <option value="ENTREGUE">ENTREGUE</option>
                                <option value="CANCELADO">CANCELADO</option>
                              </select>
                            </td>

                            {/* Ações e Guias Térmicas */}
                            <td className="p-3.5 text-right">
                              <div className="flex items-center justify-end gap-1.5">
                                {/* APROVAÇÃO DE VENDA PARA EMITIR FATURA E RECIBO */}
                                {!order.approved ? (
                                  <button
                                    type="button"
                                    onClick={() => handleApproveOrder(order.id, order.orderNumber)}
                                    className="px-2.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition flex items-center gap-1 shadow-2xs cursor-pointer active:scale-95"
                                    title="Aprovar venda e emitir Fatura e Recibo de Pagamento oficiais"
                                  >
                                    <CheckCircle2 className="w-3.5 h-3.5" />
                                    <span className="hidden sm:inline">Aprovar &amp; Faturar</span>
                                  </button>
                                ) : (
                                  <button
                                    type="button"
                                    onClick={() => setSelectedOrderForReceipt(order)}
                                    className="px-2.5 py-1.5 bg-[#70375E] hover:bg-[#582749] text-white rounded-xl text-xs font-bold transition flex items-center gap-1 shadow-2xs cursor-pointer active:scale-95"
                                    title={`Ver Fatura ${order.invoiceNumber} e Recibo ${order.receiptNumber}`}
                                  >
                                    <Printer className="w-3.5 h-3.5" />
                                    <span className="hidden sm:inline">Fatura / Recibo</span>
                                  </button>
                                )}

                                {/* WhatsApp direto */}
                                {cleanPhone && (
                                  <a
                                    href={waLink}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="p-1.5 bg-[#25D366]/10 text-[#25D366] hover:bg-[#25D366]/20 rounded-xl transition"
                                    title="Abrir WhatsApp com o cliente"
                                  >
                                    <WhatsAppIcon className="w-4 h-4" />
                                  </a>
                                )}

                                {/* Eliminar Pedido (exclusivo Master Admin para proteger registos de vendas) */}
                                {resolvedIsMaster && (
                                  <button
                                    type="button"
                                    onClick={() => handleDeleteOrder(order.id, order.orderNumber)}
                                    className="p-1.5 text-gray-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition"
                                    title="Eliminar registo de pedido (apenas Master Admin)"
                                  >
                                    <Trash2 className="w-4 h-4" />
                                  </button>
                                )}
                              </div>
                            </td>
                          </tr>
                        );
                      })
                    ) : (
                      <tr>
                        <td colSpan={7} className="p-8 text-center text-gray-500">
                          <ShoppingBag className="w-10 h-10 mx-auto text-gray-300 mb-2" />
                          <p className="font-bold text-gray-700">Nenhum pedido encontrado</p>
                          <p className="text-xs text-gray-500 mt-1">
                            {orderSearch || orderStatusFilter !== 'all'
                              ? 'Tente ajustar os termos de pesquisa ou filtros.'
                              : 'Ainda não existem pedidos registados na loja.'}
                          </p>
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* TAB: FECHO DO DIA */}
        {activeTab === 'closing' && (
          <DailyClosingPanel
            orders={orders}
            adminUser={adminUser}
            isMasterAdmin={resolvedIsMaster}
            onRefreshOrders={() => loadServerOrders(true)}
            showNotification={showNotification}
          />
        )}

        {/* TAB 1: PRODUTOS */}
        {activeTab === 'products' && (
          <div className="space-y-4">
            {/* ALERTA AUTOMÁTICO DE RUPTURA DE STOCK */}
            {criticalStockProducts.length > 0 && (
              <div className="bg-rose-50 border-2 border-rose-300 rounded-2xl p-4 shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 animate-fade-in">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-rose-600 text-white flex items-center justify-center shrink-0 shadow-xs">
                    <AlertTriangle className="w-5 h-5 animate-pulse" />
                  </div>
                  <div>
                    <h4 className="font-black text-rose-950 text-sm flex items-center gap-2">
                      <span>Alerta de Ruptura de Stock: {criticalStockProducts.length} artigo(s) com &le; 3 unidades</span>
                      <span className="text-[9px] bg-rose-600 text-white font-black px-2 py-0.5 rounded-full uppercase tracking-wider">
                        Atenção Crítica
                      </span>
                    </h4>
                    <p className="text-xs text-rose-800 mt-0.5 font-medium">
                      Estes produtos correm risco iminente de esgotamento. Recomendada encomenda imediata aos fornecedores.
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                  <button
                    type="button"
                    onClick={() => setStockRuptureFilter(stockRuptureFilter === 'critical' ? 'all' : 'critical')}
                    className={`px-3 py-1.5 rounded-xl text-xs font-black transition flex items-center gap-1.5 ${
                      stockRuptureFilter === 'critical'
                        ? 'bg-rose-700 text-white shadow-xs'
                        : 'bg-white border border-rose-300 text-rose-900 hover:bg-rose-100'
                    }`}
                  >
                    <AlertCircle className="w-3.5 h-3.5" />
                    <span>{stockRuptureFilter === 'critical' ? 'Mostrar Todos' : 'Ver Artigos Críticos'}</span>
                  </button>

                  {resolvedIsMaster && (
                    <button
                      type="button"
                      onClick={() => {
                        exportCatalogInventoryCSV(products);
                        showNotification('Inventário exportado para Excel (CSV)!');
                      }}
                      className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition flex items-center gap-1.5 shadow-xs"
                      title="Exportar dados de inventário para o Excel"
                    >
                      <FileSpreadsheet className="w-3.5 h-3.5" />
                      <span>Exportar Excel</span>
                    </button>
                  )}
                </div>
              </div>
            )}

            {/* Search & Filter Bar */}
            <div className="bg-white rounded-2xl p-4 border border-gray-200 shadow-xs flex flex-col sm:flex-row gap-3 items-center justify-between">
              <div className="relative w-full sm:w-80">
                <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Pesquisar por nome ou SKU..."
                  className="w-full pl-9 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs sm:text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#70375E]"
                />
              </div>

              <div className="flex items-center gap-2 w-full sm:w-auto flex-wrap">
                {/* Filtro de Categoria */}
                <div className="flex items-center gap-1.5 bg-gray-50 border border-gray-200 rounded-xl px-2.5 py-1.5">
                  <Filter className="w-3.5 h-3.5 text-gray-500 shrink-0" />
                  <select
                    value={selectedCategory}
                    onChange={(e) => setSelectedCategory(e.target.value)}
                    className="bg-transparent text-xs sm:text-sm focus:outline-none font-medium text-gray-800"
                  >
                    <option value="all">Todas as Categorias ({products.length})</option>
                    {availableCategories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name} ({products.filter((p) => p.category === c.id).length})
                      </option>
                    ))}
                  </select>
                </div>

                {/* Filtro de Stock Ruptura */}
                <div className="flex items-center gap-1.5 bg-gray-50 border border-gray-200 rounded-xl px-2.5 py-1.5">
                  <AlertCircle className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                  <select
                    value={stockRuptureFilter}
                    onChange={(e) => setStockRuptureFilter(e.target.value as 'all' | 'critical' | 'low')}
                    className="bg-transparent text-xs sm:text-sm focus:outline-none font-medium text-gray-800"
                  >
                    <option value="all">Todo o Stock</option>
                    <option value="critical">Crítico &le; 3 un. ({criticalStockProducts.length})</option>
                    <option value="low">Baixo &le; 5 un. ({lowStockProducts.length + criticalStockProducts.length})</option>
                  </select>
                </div>

                {/* Filtro de Vídeo */}
                <div className="flex items-center gap-1.5 bg-gray-50 border border-gray-200 rounded-xl px-2.5 py-1.5">
                  <Video className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  <select
                    value={productVideoFilter}
                    onChange={(e) => setProductVideoFilter(e.target.value as 'all' | 'with-video' | 'no-video')}
                    className="bg-transparent text-xs sm:text-sm focus:outline-none font-medium text-gray-800"
                  >
                    <option value="all">Todos com/sem Vídeo</option>
                    <option value="with-video">
                      Com Vídeo ({products.filter((p) => Boolean(p.videoUrl)).length})
                    </option>
                    <option value="no-video">
                      Sem Vídeo ({products.filter((p) => !p.videoUrl).length})
                    </option>
                  </select>
                </div>

                {resolvedIsMaster && (
                  <button
                    type="button"
                    onClick={() => {
                      exportCatalogInventoryCSV(products);
                      showNotification('Inventário completo exportado para Excel (CSV)!');
                    }}
                    className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition flex items-center gap-1.5 shrink-0 shadow-xs cursor-pointer active:scale-95"
                    title="Exportar inventário de produtos e stock para análise no Excel"
                  >
                    <FileSpreadsheet className="w-3.5 h-3.5" />
                    <span>Exportar Excel</span>
                  </button>
                )}

                {onAddCategory && (
                  <button
                    type="button"
                    onClick={() => {
                      setCategoryEditing(null);
                      setIsCategoryModalOpen(true);
                    }}
                    className="px-3.5 py-2 bg-[#FAF0F5] hover:bg-[#9E0B55] text-[#9E0B55] hover:text-white border border-[#9E0B55]/25 rounded-xl text-xs font-bold transition flex items-center gap-1.5 shrink-0 shadow-xs"
                  >
                    <FolderPlus className="w-3.5 h-3.5" />
                    <span>Nova Categoria</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={handleOpenNewProduct}
                  className="px-4 py-2 bg-[#70375E] hover:bg-[#582749] text-white rounded-xl text-xs font-bold transition flex items-center gap-1.5 shrink-0 shadow-xs"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Novo Artigo</span>
                </button>
              </div>
            </div>

            {/* Products Table/Grid */}
            <div className="bg-white rounded-2xl border border-gray-200 shadow-xs overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs sm:text-sm">
                  <thead className="bg-gray-50 text-gray-600 uppercase font-black tracking-wider text-[10px] border-b border-gray-200">
                    <tr>
                      <th className="p-3.5">Artigo / Foto</th>
                      <th className="p-3.5">Categoria</th>
                      <th className="p-3.5">Preço Normal</th>
                      <th className="p-3.5">Preço Promocional</th>
                      <th className="p-3.5">Stock</th>
                      <th className="p-3.5">Estado</th>
                      <th className="p-3.5 text-right">Ações</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {filteredProducts.length > 0 ? (
                      filteredProducts.map((p) => (
                        <tr key={p.id} className="hover:bg-gray-50/80 transition">
                          {/* Nome & Imagem */}
                          <td className="p-3.5">
                            <div className="flex items-center gap-3">
                              <img
                                src={p.mainImage}
                                alt={p.name}
                                className="w-12 h-12 rounded-xl object-cover bg-gray-100 border border-gray-200 shrink-0"
                                onError={(e) => {
                                  (e.currentTarget as HTMLImageElement).src =
                                    'https://images.unsplash.com/photo-1556911220-e15b29be8c8f?w=800&q=80';
                                }}
                              />
                              <div className="min-w-0">
                                <div className="font-bold text-gray-900 line-clamp-1">{p.name}</div>
                                <div className="text-[11px] text-gray-600 font-mono flex items-center gap-2 flex-wrap mt-0.5">
                                  <span>SKU: {p.sku} • {p.gallery.length} foto(s)</span>
                                  {p.videoUrl ? (
                                    <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-700 bg-emerald-100 px-1.5 py-0.5 rounded">
                                      <Play className="w-2.5 h-2.5 fill-current" />
                                      Vídeo de Uso
                                    </span>
                                  ) : (
                                    <button
                                      type="button"
                                      onClick={() => handleOpenEditProduct(p)}
                                      className="text-[10px] font-semibold text-emerald-700 hover:underline bg-emerald-50 hover:bg-emerald-100 px-1.5 py-0.5 rounded transition"
                                      title="Adicionar vídeo demonstrativo de utilização"
                                    >
                                      + Vídeo
                                    </button>
                                  )}
                                </div>
                              </div>
                            </div>
                          </td>

                          {/* Categoria */}
                          <td className="p-3.5">
                            <span className="text-xs font-semibold text-gray-700 bg-gray-100 px-2.5 py-1 rounded-lg">
                              {availableCategories.find((c) => c.id === p.category)?.name ||
                                p.category.replace(/-/g, ' ')}
                            </span>
                          </td>

                          {/* Preço Normal */}
                          <td className="p-3.5 font-medium text-gray-600">
                            {formatKwanza(p.originalPrice)}
                          </td>

                          {/* Preço Actual / Promo */}
                          <td className="p-3.5">
                            <div className="flex items-center gap-1.5">
                              <span className="font-black text-[#70375E]">
                                {formatKwanza(p.currentPrice)}
                              </span>
                              {p.discountPercentage && p.discountPercentage > 0 && (
                                <span className="bg-rose-100 text-rose-700 text-[10px] font-black px-1.5 py-0.5 rounded-md">
                                  -{p.discountPercentage}%
                                </span>
                              )}
                              <button
                                type="button"
                                onClick={() => handleOpenQuickPrice(p)}
                                className="p-1 rounded-lg text-gray-400 hover:text-[#70375E] hover:bg-gray-100 transition"
                                title="Trocar preço rápido"
                              >
                                <DollarSign className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </td>

                          {/* Stock com Destaque em Vermelho e Alerta de Ruptura */}
                          <td className="p-3.5">
                            {p.stock <= 0 ? (
                              <span className="inline-flex items-center gap-1 text-[10px] font-black px-2.5 py-1 rounded-full bg-rose-100 text-rose-800 border border-rose-300">
                                <AlertTriangle className="w-3 h-3 text-rose-600" />
                                <span>Esgotado (0)</span>
                              </span>
                            ) : p.stock <= 3 ? (
                              <span
                                className="inline-flex items-center gap-1 text-[10px] font-black px-2.5 py-1 rounded-full bg-rose-100 text-rose-950 border-2 border-rose-400 shadow-2xs animate-pulse"
                                title="Ruptura Crítica: Apenas 3 ou menos unidades disponíveis"
                              >
                                <AlertTriangle className="w-3.5 h-3.5 text-rose-600 shrink-0" />
                                <span>Crítico: {p.stock} un.</span>
                              </span>
                            ) : p.stock <= 5 ? (
                              <span
                                className="inline-flex items-center gap-1 text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-900 border border-amber-300"
                                title="Stock Baixo: Apenas 5 ou menos unidades"
                              >
                                <AlertCircle className="w-3 h-3 text-amber-600 shrink-0" />
                                <span>Baixo: {p.stock} un.</span>
                              </span>
                            ) : (
                              <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700">
                                {p.stock} un.
                              </span>
                            )}
                          </td>

                          {/* Estado */}
                          <td className="p-3.5">
                            <span
                              className={`text-[10px] font-black px-2.5 py-0.5 rounded-full ${
                                p.status === 'ATIVO'
                                  ? 'bg-emerald-100 text-emerald-800'
                                  : p.status === 'ESGOTADO'
                                  ? 'bg-amber-100 text-amber-800'
                                  : 'bg-gray-200 text-gray-700'
                              }`}
                            >
                              {p.status}
                            </span>
                          </td>

                          {/* Ações */}
                          <td className="p-3.5 text-right">
                            <div className="flex items-center justify-end gap-1">
                              <button
                                type="button"
                                onClick={() => onSelectProductPreview(p)}
                                className="p-2 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-700 transition"
                                title="Ver na loja"
                              >
                                <Eye className="w-3.5 h-3.5" />
                              </button>

                              <button
                                type="button"
                                onClick={() => handleOpenEditProduct(p)}
                                className="p-2 rounded-xl bg-[#70375E]/10 hover:bg-[#70375E]/20 text-[#70375E] font-bold transition"
                                title="Editar artigo completo, fotos e dados"
                              >
                                <Edit3 className="w-3.5 h-3.5" />
                              </button>

                              <button
                                type="button"
                                onClick={() => handleDeleteProductConfirm(p)}
                                className="p-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 transition"
                                title="Remover do catálogo"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={7} className="text-center py-10 text-gray-600">
                          Nenhum produto encontrado com os filtros selecionados.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              {/* Tabela Footer */}
              <div className="p-4 bg-gray-50 border-t border-gray-200 flex flex-col sm:flex-row items-center justify-between text-xs text-gray-600 gap-2">
                <span>
                  A apresentar <strong>{filteredProducts.length}</strong> de{' '}
                  <strong>{products.length}</strong> produtos
                </span>

                <button
                  type="button"
                  onClick={handleResetConfirm}
                  className="text-gray-500 hover:text-gray-800 flex items-center gap-1 hover:underline text-xs"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>Restaurar Catálogo Oficial de Fábrica</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: TAXAS DE ENTREGA & ZONAS DE LUANDA */}
        {activeTab === 'delivery' && (
          <div className="space-y-4">
            {/* Header & Actions */}
            <div className="bg-white rounded-2xl p-5 border border-gray-200 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-black uppercase tracking-wider bg-sky-100 text-sky-800 px-2.5 py-0.5 rounded-full">
                    Província de Luanda
                  </span>
                  <span className="text-xs text-gray-500 font-mono">
                    {deliveryZones.length} zonas cadastradas
                  </span>
                </div>
                <h3 className="text-base font-black text-gray-900 mt-1">
                  Taxas de Entrega &amp; Zonas de Motoboy
                </h3>
                <p className="text-xs text-gray-600">
                  Os valores definidos aqui são calculados automaticamente no carrinho e no checkout quando o cliente seleciona o seu bairro ou município.
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleResetDeliveryZonesConfirm}
                  className="px-3 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl text-xs font-bold transition flex items-center gap-1.5"
                  title="Restaurar tabela padrão de Luanda"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Restaurar Padrão</span>
                </button>

                <button
                  type="button"
                  onClick={handleOpenNewDeliveryZone}
                  className="px-4 py-2 bg-[#70375E] hover:bg-[#582749] text-white rounded-xl text-xs font-bold transition flex items-center gap-1.5 shadow-xs"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Nova Zona / Bairro</span>
                </button>
              </div>
            </div>

            {/* Explanatory Banner */}
            <div className="p-4 rounded-2xl bg-gradient-to-r from-sky-50 to-blue-50 border border-sky-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-sky-950">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-sky-600 text-white flex items-center justify-center shrink-0 shadow-xs">
                  <Truck className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="font-bold">Logística Sem Saída Angola</h4>
                  <p className="text-sky-800 text-[11px]">
                    Envios partem da Loja 1 (Morro Bento) ou Loja 2 (São Paulo / Sambizanga) com motoboys próprios. Pode alterar o preço de qualquer bairro a qualquer momento.
                  </p>
                </div>
              </div>

              <div className="relative w-full sm:w-64">
                <Search className="w-3.5 h-3.5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={deliverySearch}
                  onChange={(e) => setDeliverySearch(e.target.value)}
                  placeholder="Filtrar bairro ou tempo..."
                  className="w-full pl-8 pr-3 py-1.5 bg-white border border-sky-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-sky-500"
                />
              </div>
            </div>

            {/* Delivery Zones Table */}
            <div className="bg-white rounded-2xl border border-gray-200 shadow-xs overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs sm:text-sm">
                  <thead className="bg-gray-50 text-gray-600 uppercase font-black tracking-wider text-[10px] border-b border-gray-200">
                    <tr>
                      <th className="p-3.5">Bairro / Município / Zona</th>
                      <th className="p-3.5">Taxa de Entrega (Kz)</th>
                      <th className="p-3.5">Prazo Estimado</th>
                      <th className="p-3.5">Disponibilidade</th>
                      <th className="p-3.5 text-right">Ações</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {filteredDeliveryZones.length > 0 ? (
                      filteredDeliveryZones.map((zone) => (
                        <tr key={zone.id} className="hover:bg-gray-50/80 transition">
                          {/* Nome da Zona */}
                          <td className="p-3.5">
                            <div className="flex items-center gap-2.5">
                              <div className="w-8 h-8 rounded-xl bg-[#70375E]/10 text-[#70375E] flex items-center justify-center shrink-0">
                                <MapPin className="w-4 h-4" />
                              </div>
                              <div>
                                <span className="font-bold text-gray-900 block">{zone.name}</span>
                                <span className="text-[10px] text-gray-400 font-mono">ID: {zone.id}</span>
                              </div>
                            </div>
                          </td>

                          {/* Taxa de Entrega */}
                          <td className="p-3.5">
                            <div className="flex items-center gap-2">
                              <span className="font-black text-base text-[#70375E]">
                                {formatKwanza(zone.fee)}
                              </span>
                              <button
                                type="button"
                                onClick={() => handleOpenQuickFee(zone)}
                                className="p-1 rounded-lg text-gray-400 hover:text-[#70375E] hover:bg-[#70375E]/10 transition"
                                title="Editar taxa de entrega rápida"
                              >
                                <DollarSign className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </td>

                          {/* Prazo Estimado */}
                          <td className="p-3.5">
                            <div className="flex items-center gap-1.5 text-gray-700">
                              <Clock className="w-3.5 h-3.5 text-gray-400" />
                              <span>{zone.estimatedTime}</span>
                            </div>
                          </td>

                          {/* Status */}
                          <td className="p-3.5">
                            <button
                              type="button"
                              onClick={() => {
                                onToggleDeliveryZoneStatus(zone.id);
                                showNotification(`Estado da zona "${zone.name}" alterado.`);
                              }}
                              className={`text-[10px] font-black px-2.5 py-1 rounded-full transition flex items-center gap-1.5 ${
                                zone.status !== 'INATIVO'
                                  ? 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200'
                                  : 'bg-rose-100 text-rose-800 hover:bg-rose-200'
                              }`}
                              title="Clique para alternar ativo/inativo"
                            >
                              <span className={`w-1.5 h-1.5 rounded-full ${
                                zone.status !== 'INATIVO' ? 'bg-emerald-600' : 'bg-rose-600'
                              }`} />
                              <span>{zone.status !== 'INATIVO' ? 'ATIVO NO CHECKOUT' : 'DESATIVADO'}</span>
                            </button>
                          </td>

                          {/* Ações */}
                          <td className="p-3.5 text-right">
                            <div className="flex items-center justify-end gap-1">
                              <button
                                type="button"
                                onClick={() => handleOpenQuickFee(zone)}
                                className="p-2 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-800 font-bold transition text-xs flex items-center gap-1"
                                title="Alterar preço da taxa"
                              >
                                <DollarSign className="w-3.5 h-3.5" />
                                <span className="hidden sm:inline">Preço</span>
                              </button>

                              <button
                                type="button"
                                onClick={() => handleOpenEditDeliveryZone(zone)}
                                className="p-2 rounded-xl bg-[#70375E]/10 hover:bg-[#70375E]/20 text-[#70375E] font-bold transition"
                                title="Editar dados da zona"
                              >
                                <Edit3 className="w-3.5 h-3.5" />
                              </button>

                              <button
                                type="button"
                                onClick={() => handleDeleteDeliveryZoneConfirm(zone)}
                                className="p-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 transition"
                                title="Remover zona"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={5} className="text-center py-10 text-gray-500">
                          Nenhuma zona encontrada com o filtro "{deliverySearch}".
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              {/* Table Footer */}
              <div className="p-4 bg-gray-50 border-t border-gray-200 flex flex-col sm:flex-row items-center justify-between text-xs text-gray-600 gap-2">
                <span>
                  A apresentar <strong>{filteredDeliveryZones.length}</strong> de{' '}
                  <strong>{deliveryZones.length}</strong> zonas de Luanda
                </span>

                <button
                  type="button"
                  onClick={handleResetDeliveryZonesConfirm}
                  className="text-gray-500 hover:text-gray-800 flex items-center gap-1 hover:underline text-xs"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>Restaurar Tabela de Zonas Inicial</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* TAB: CATEGORIAS DA LOJA */}
        {activeTab === 'categories' && (
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-4 sm:p-5 rounded-3xl border border-gray-100 shadow-xs">
              <div>
                <div className="flex items-center gap-2">
                  <span className="p-1.5 rounded-lg bg-[#FAF0F5] text-[#9E0B55]">
                    <Layers className="w-4 h-4" />
                  </span>
                  <h3 className="text-base font-black text-gray-900">
                    Categorias &amp; Departamentos da Loja
                  </h3>
                </div>
                <p className="text-xs text-gray-600 mt-1">
                  Tanto Gestores Juniores como o Master Admin podem criar e editar categorias. As novas categorias aparecem de imediato na loja, na pesquisa e no formulário de produtos.
                </p>
              </div>

              {onAddCategory && (
                <button
                  type="button"
                  onClick={() => {
                    setCategoryEditing(null);
                    setIsCategoryModalOpen(true);
                  }}
                  className="px-4 py-2.5 bg-[#9E0B55] hover:bg-[#820946] text-white rounded-xl text-xs font-bold transition flex items-center gap-2 shadow-xs shrink-0 active:scale-95"
                >
                  <FolderPlus className="w-4 h-4" />
                  <span>Nova Categoria</span>
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
              {availableCategories.map((cat) => {
                const count = products.filter((p) => p.category === cat.id).length;
                const isDefault = CATEGORIES.some((d) => d.id === cat.id);
                const canDelete = resolvedIsMaster && !isDefault && count === 0 && Boolean(onDeleteCategory);

                return (
                  <div
                    key={cat.id}
                    className="bg-white rounded-2xl border border-gray-200 p-4 shadow-xs flex flex-col justify-between gap-3"
                  >
                    <div className="flex items-start gap-3">
                      <div className="w-11 h-11 rounded-2xl bg-[#FAF0F5] text-[#9E0B55] flex items-center justify-center shrink-0">
                        <CategoryIcon name={cat.iconName} className="w-5 h-5" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <h4 className="font-black text-gray-900 text-sm truncate">{cat.name}</h4>
                          <span
                            className={`text-[9px] font-black uppercase px-1.5 py-0.5 rounded-md ${
                              isDefault
                                ? 'bg-gray-100 text-gray-600'
                                : 'bg-[#FAF0F5] text-[#9E0B55]'
                            }`}
                          >
                            {isDefault ? 'Principal' : 'Personalizada'}
                          </span>
                        </div>
                        <p className="text-[11px] text-gray-500 line-clamp-2 mt-0.5">
                          {cat.description}
                        </p>
                        <p className="text-[11px] font-bold text-[#9E0B55] mt-1.5">
                          {count} {count === 1 ? 'produto' : 'produtos'} • <span className="font-mono text-gray-500 font-normal">/{cat.id}</span>
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-2 pt-2 border-t border-gray-100 text-xs">
                      <button
                        type="button"
                        onClick={() => {
                          setCategoryEditing(cat);
                          setIsCategoryModalOpen(true);
                        }}
                        className="px-3 py-1.5 rounded-lg bg-gray-100 hover:bg-gray-200 text-gray-800 font-bold flex items-center gap-1.5 transition"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                        <span>Editar</span>
                      </button>

                      {canDelete && (
                        pendingDeleteCategoryId === cat.id ? (
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => {
                                onDeleteCategory?.(cat.id);
                                setPendingDeleteCategoryId(null);
                                showNotification(`Categoria "${cat.name}" eliminada.`);
                              }}
                              className="px-2.5 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white font-bold text-[11px]"
                            >
                              Confirmar
                            </button>
                            <button
                              type="button"
                              onClick={() => setPendingDeleteCategoryId(null)}
                              className="px-2 py-1.5 rounded-lg bg-gray-200 text-gray-700 font-bold text-[11px]"
                            >
                              Cancelar
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setPendingDeleteCategoryId(cat.id)}
                            className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 transition"
                            title="Eliminar categoria vazia"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* TAB 3: PUBLICIDADES & BANNERS */}
        {activeTab === 'banners' && (
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-4 sm:p-5 rounded-3xl border border-gray-100 shadow-xs">
              <div>
                <div className="flex items-center gap-2">
                  <span className="p-1.5 rounded-lg bg-[#FAF0F5] text-[#70375E]">
                    <Megaphone className="w-4 h-4" />
                  </span>
                  <h3 className="text-base font-black text-gray-900">
                    Publicidades, Flyers &amp; Banners da Loja
                  </h3>
                </div>
                <p className="text-xs text-gray-600 mt-1">
                  Suba cartazes promocionais, flyers ou banners gráficos diretamente do telemóvel para destacar na Página Inicial.
                </p>
              </div>

              <button
                type="button"
                onClick={() => {
                  setBannerEditing(null);
                  setIsBannerModalOpen(true);
                }}
                className="px-4 py-2.5 bg-[#70375E] hover:bg-[#582749] text-white rounded-xl text-xs font-bold transition flex items-center gap-2 shadow-xs shrink-0 active:scale-95"
              >
                <Upload className="w-3.5 h-3.5 text-[#ECA172]" />
                <span>Subir Nova Publicidade</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {banners.map((b) => (
                <div
                  key={b.id}
                  className="bg-white rounded-3xl border border-gray-200 shadow-xs overflow-hidden flex flex-col"
                >
                  {/* Banner Preview Card */}
                  <div
                    className={`p-5 text-white bg-gradient-to-r ${
                      !b.bgGradient || /#(70375E|5D2C4E|5A2548|451B38|401633)/i.test(b.bgGradient)
                        ? 'from-[#8F0A4F] via-[#C20E6D] to-[#6E063C]'
                        : b.bgGradient
                    } relative min-h-[180px] flex flex-col justify-between overflow-hidden`}
                  >
                    {/* Background Graphic if Uploaded */}
                    {b.imageUrl?.trim() && (
                      <>
                        <img
                          src={b.imageUrl.trim()}
                          alt={b.title}
                          loading="lazy"
                          decoding="async"
                          onError={(e) => {
                            e.currentTarget.style.display = 'none';
                          }}
                          className="absolute inset-0 w-full h-full object-cover object-center pointer-events-none"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/35 to-black/15 pointer-events-none" />
                        <div className="absolute inset-0 bg-gradient-to-r from-black/55 via-black/20 to-transparent pointer-events-none" />
                      </>
                    )}

                    <div className="relative z-10 flex items-start justify-between gap-2">
                      <span className="text-[10px] font-black uppercase tracking-wider bg-white/20 backdrop-blur-xs px-2.5 py-0.5 rounded-full border border-white/20">
                        {b.badgeText || 'OFERTA'}
                      </span>
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          b.isActive ? 'bg-emerald-500 text-white' : 'bg-gray-700 text-gray-300'
                        }`}
                      >
                        {b.isActive ? 'Activo na Loja' : 'Desactivado'}
                      </span>
                    </div>

                    <div className="relative z-10 my-2">
                      <h4 className="text-base font-black text-white leading-tight drop-shadow-md">
                        {b.title}
                      </h4>
                      <p className="text-xs text-white/95 line-clamp-2 mt-0.5 drop-shadow-sm">
                        {b.subtitle}
                      </p>
                    </div>

                    <div className="relative z-10 flex items-center justify-between text-xs pt-2 border-t border-white/20">
                      <span className="font-bold bg-white text-[#9E0B55] px-3 py-1 rounded-lg shadow-2xs">
                        {b.buttonText || 'Ver Mais'}
                      </span>
                      {b.categoryTarget && (
                        <span className="text-[11px] text-white/90 capitalize drop-shadow-sm">
                          Destino: {b.categoryTarget}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Actions Bar */}
                  <div className="p-3 bg-gray-50 flex items-center justify-between text-xs border-t border-gray-100">
                    <button
                      type="button"
                      onClick={() => onUpdateBanner({ ...b, isActive: !b.isActive })}
                      className="text-gray-600 hover:text-gray-900 font-bold flex items-center gap-1.5"
                    >
                      {b.isActive ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                      <span>{b.isActive ? 'Ocultar da Loja' : 'Publicar na Loja'}</span>
                    </button>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setBannerEditing(b);
                          setIsBannerModalOpen(true);
                        }}
                        className="px-2.5 py-1.5 rounded-lg bg-gray-200 hover:bg-gray-300 text-gray-800 font-bold text-xs transition flex items-center gap-1"
                        title="Editar Publicidade"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                        <span>Editar</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          if (window.confirm(`Deseja apagar a publicidade "${b.title}"?`)) {
                            onDeleteBanner(b.id);
                            showNotification('Publicidade removida.');
                          }
                        }}
                        className="p-1.5 rounded-lg bg-rose-100 hover:bg-rose-200 text-rose-700 transition"
                        title="Eliminar"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB: CAMPANHAS, PROMOÇÕES & ÉPOCAS FESTIVAS */}
        {activeTab === 'campaigns' && (
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-4 sm:p-5 rounded-3xl border border-gray-100 shadow-xs">
              <div>
                <div className="flex items-center gap-2">
                  <span className="p-1.5 rounded-lg bg-[#FAF0F5] text-[#70375E]">
                    <Sparkles className="w-4 h-4" />
                  </span>
                  <h3 className="text-base font-black text-gray-900">
                    Campanhas, Promoções &amp; Épocas Festivas
                  </h3>
                </div>
                <p className="text-xs text-gray-600 mt-1">
                  Ative anúncios animados (Black Friday, Natal, Promoções) com texto deslizante, flyer ou vídeo.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setCampaignEditing(null);
                  setIsCampaignModalOpen(true);
                }}
                className="px-4 py-2.5 bg-[#70375E] hover:bg-[#582749] text-white rounded-xl text-xs font-bold transition flex items-center gap-2 shadow-xs shrink-0 active:scale-95"
              >
                <Plus className="w-4 h-4" />
                <span>Nova Campanha</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {campaigns.map((c) => (
                <div
                  key={c.id}
                  className="bg-white rounded-3xl border border-gray-200 shadow-xs overflow-hidden flex flex-col"
                >
                  <div
                    className="h-10 flex items-center overflow-hidden px-3"
                    style={{ backgroundColor: c.bgColor || '#70375E', color: c.textColor || '#FFFFFF' }}
                  >
                    <div className="animate-semsaida-marquee text-xs font-bold">
                      <span className="px-4">{c.marqueeText}</span>
                      <span className="px-4">{c.marqueeText}</span>
                    </div>
                  </div>
                  {c.mediaType === 'image' && c.mediaUrl && (
                    <img src={c.mediaUrl} alt={c.title} className="w-full h-36 object-cover bg-gray-100" />
                  )}
                  <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full bg-[#FAF0F5] text-[#70375E]">
                          {c.season.replace('_', ' ')}
                        </span>
                        <span
                          className={`text-[10px] font-black px-2 py-0.5 rounded-full ${
                            c.isActive ? 'bg-emerald-100 text-emerald-800' : 'bg-gray-100 text-gray-600'
                          }`}
                        >
                          {c.isActive ? 'ATIVA NA LOJA' : 'INATIVA'}
                        </span>
                      </div>
                      <h4 className="font-black text-gray-900 text-sm">{c.title}</h4>
                      <p className="text-xs text-gray-600 line-clamp-2 mt-1">{c.marqueeText}</p>
                    </div>
                    <div className="pt-2 border-t border-gray-100 flex items-center justify-between text-xs">
                      <button
                        type="button"
                        onClick={() => onUpdateCampaign({ ...c, isActive: !c.isActive })}
                        className="font-bold text-[#70375E] hover:underline flex items-center gap-1"
                      >
                        {c.isActive ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                        <span>{c.isActive ? 'Desativar' : 'Ativar Agora'}</span>
                      </button>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            setCampaignEditing(c);
                            setIsCampaignModalOpen(true);
                          }}
                          className="px-2.5 py-1.5 rounded-lg bg-gray-100 hover:bg-gray-200 text-gray-800 font-bold text-xs flex items-center gap-1"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                          <span>Editar</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            if (window.confirm(`Deseja apagar a campanha "${c.title}"?`)) {
                              onDeleteCampaign(c.id);
                              showNotification('Campanha removida com sucesso.');
                            }
                          }}
                          className="p-1.5 rounded-lg bg-rose-100 hover:bg-rose-200 text-rose-700"
                          title="Eliminar campanha"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 4: VÍDEOS DE DEMONSTRAÇÃO & APRESENTAÇÃO */}
        {activeTab === 'videos' && (
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-4 sm:p-5 rounded-3xl border border-gray-100 shadow-xs">
              <div>
                <div className="flex items-center gap-2">
                  <span className="p-1.5 rounded-lg bg-[#FAF0F5] text-[#70375E]">
                    <Video className="w-4 h-4" />
                  </span>
                  <h3 className="text-base font-black text-gray-900">
                    Vídeos de Demonstração &amp; Apresentação da Loja
                  </h3>
                </div>
                <p className="text-xs text-gray-600 mt-1">
                  Suba vídeos curtos (.mp4, .webm) ou adicione e atualize links do YouTube, TikTok, Instagram, Facebook, Vimeo e Google Drive.
                </p>
              </div>

              <button
                type="button"
                onClick={() => {
                  setVideoEditing(null);
                  setIsVideoModalOpen(true);
                }}
                className="px-4 py-2.5 bg-[#70375E] hover:bg-[#582749] text-white rounded-xl text-xs font-bold transition flex items-center gap-2 shadow-xs shrink-0 active:scale-95"
              >
                <Upload className="w-3.5 h-3.5 text-[#ECA172]" />
                <span>Adicionar Vídeo ou Link</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {videos.map((v) => {
                const media = resolveVideoMedia(v.videoUrl);

                return (
                  <div
                    key={v.id}
                    className="bg-white rounded-3xl border border-gray-200 shadow-xs overflow-hidden flex flex-col"
                  >
                    {/* Video Player / Thumbnail */}
                    <div className="aspect-video bg-black relative">
                      {media.mode === 'iframe' ? (
                        <iframe
                          src={media.src}
                          title={v.title}
                          className="w-full h-full border-0"
                          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                          allowFullScreen
                        />
                      ) : media.mode === 'video' ? (
                        <video
                          src={media.src}
                          controls
                          poster={v.thumbnailUrl}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full relative">
                          <img
                            src={v.thumbnailUrl || getYouTubeThumbnail(v.videoUrl) || 'https://images.unsplash.com/photo-1555421689-491a97ff2040?w=800&q=80'}
                            alt={v.title}
                            className="w-full h-full object-cover"
                          />
                          <a
                            href={media.originalUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="absolute inset-0 flex items-center justify-center bg-black/40 hover:bg-black/20 transition group"
                            title={media.actionLabel}
                          >
                            <div className="w-12 h-12 rounded-full bg-white/90 text-[#70375E] flex items-center justify-center shadow-lg group-hover:scale-110 transition">
                              <Play className="w-6 h-6 ml-0.5" />
                            </div>
                          </a>
                        </div>
                      )}
                    </div>

                    {/* Content */}
                    <div className="p-4 flex-1 flex flex-col justify-between space-y-2">
                      <div>
                        <div className="flex items-center justify-between text-[11px] mb-1 gap-2">
                          <span className="text-gray-500 font-medium capitalize truncate">
                            {v.category ? v.category.replace('-', ' ') : 'Apresentação Geral'} • {media.platformLabel}
                          </span>
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${
                              v.isActive ? 'bg-emerald-100 text-emerald-800' : 'bg-gray-100 text-gray-600'
                            }`}
                          >
                            {v.isActive ? 'Activo na Loja' : 'Oculto'}
                          </span>
                        </div>
                        {v.badge && (
                          <span className="inline-block mb-1 text-[10px] font-bold text-[#70375E] bg-[#FAF0F5] px-2 py-0.5 rounded-md border border-[#70375E]/20">
                            {v.badge}
                          </span>
                        )}
                        <h4 className="font-bold text-gray-900 text-sm line-clamp-1">{v.title}</h4>
                        {v.description && (
                          <p className="text-xs text-gray-600 line-clamp-2 mt-1">{v.description}</p>
                        )}
                        {v.productId && (
                          <span className="inline-block mt-1 text-[10px] font-bold text-[#70375E] bg-[#FAF0F5] px-2 py-0.5 rounded-md">
                            Vinculado a Produto
                          </span>
                        )}
                      </div>

                      <div className="pt-2 border-t border-gray-100 flex items-center justify-between text-xs">
                        <button
                          type="button"
                          onClick={() => onUpdateVideo({ ...v, isActive: !v.isActive })}
                          className="text-gray-600 hover:text-gray-900 font-semibold text-xs"
                        >
                          {v.isActive ? 'Desactivar' : 'Activar'}
                        </button>

                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              setVideoEditing(v);
                              setIsVideoModalOpen(true);
                            }}
                            className="px-2.5 py-1.5 rounded-lg bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold text-xs transition flex items-center gap-1"
                            title="Editar Vídeo"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                            <span>Editar</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              if (window.confirm(`Apagar vídeo "${v.title}"?`)) {
                                onDeleteVideo(v.id);
                                showNotification('Vídeo apagado com sucesso.');
                              }
                            }}
                            className="p-1.5 rounded-lg bg-rose-100 hover:bg-rose-200 text-rose-700 transition"
                            title="Remover"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* TAB: GESTÃO DE GESTORES, AUDITORIA & EXCEL (MASTER ADMIN) */}
        {activeTab === 'admins' && resolvedIsMaster && (
          <div className="space-y-5 max-w-5xl">
            <AdminUsersManager
              showNotification={showNotification}
              orders={orders}
              products={products}
              isMasterAdmin={resolvedIsMaster}
              onLogout={onLogout}
            />
          </div>
        )}

        {/* TAB: ADMINISTRADOR & SEGURANÇA */}
        {activeTab === 'settings' && (
          <div className="space-y-5 max-w-3xl">
            {/* Box: Acesso Secreto por 10 Cliques na Logo */}
            <div className="bg-gradient-to-br from-[#8F0A4F] via-[#C20E6D] to-[#6E063C] text-white rounded-3xl p-6 shadow-md space-y-4">
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-white/15 border border-white/20 flex items-center justify-center shrink-0">
                    <ShieldCheck className="w-6 h-6 text-[#ECA172]" />
                  </div>
                  <div>
                    <span className="text-[10px] font-black uppercase tracking-widest text-[#ECA172] bg-white/10 px-2.5 py-0.5 rounded-full">
                      Acesso Protegido da Gerência
                    </span>
                    <h3 className="text-lg font-black text-white mt-1">
                      10 Cliques na Logo + 3 Camadas + Google Authenticator
                    </h3>
                  </div>
                </div>
              </div>

              <p className="text-xs text-white/90 leading-relaxed">
                Os antigos e-mails e links diretos foram totalmente removidos por segurança. Para abrir o ecrã de autenticação da administração, clique <strong>10 vezes consecutivas</strong> no logótipo oficial da loja.
              </p>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <div className="flex flex-wrap items-center gap-2 text-[11px] text-white/85">
                  <span className="px-2.5 py-1 rounded-full bg-white/10 font-bold">✓ Sem e-mail</span>
                  <span className="px-2.5 py-1 rounded-full bg-white/10 font-bold">✓ 3 senhas validadas no servidor</span>
                  <span className="px-2.5 py-1 rounded-full bg-white/10 font-bold">✓ 4ª camada Google Authenticator abaixo</span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    document
                      .getElementById('google-authenticator-card')
                      ?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                  }}
                  className="px-3.5 py-2 rounded-xl bg-[#ECA172] hover:bg-[#e59260] text-[#2D1429] text-xs font-black flex items-center gap-1.5 shadow-sm transition active:scale-95 shrink-0"
                >
                  <Key className="w-3.5 h-3.5" />
                  <span>Vincular Google Authenticator</span>
                </button>
              </div>
            </div>

            {/* Box: Google Authenticator (4ª Camada) & Gestão Completa de Gestores */}
            <AdminUsersManager
              showNotification={showNotification}
              orders={orders}
              products={products}
              isMasterAdmin={resolvedIsMaster}
              onLogout={onLogout}
            />

            {/* Box: Logotipo e Identidade Visual da Loja */}
            <div className="bg-white rounded-3xl p-6 border border-gray-200 shadow-xs space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-[#70375E]/10 text-[#70375E] flex items-center justify-center">
                    <Sparkles className="w-6 h-6 text-[#70375E]" />
                  </div>
                  <div>
                    <h3 className="text-lg font-black text-gray-900">
                      Logotipo Oficial &amp; Identidade Visual
                    </h3>
                    <p className="text-xs text-gray-500">
                      Atualize o logotipo da loja fazendo upload de uma nova imagem ou foto do telemóvel/computador
                    </p>
                  </div>
                </div>
              </div>

              <div className="p-4 bg-gray-50 rounded-2xl border border-gray-200 flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="flex items-center gap-3.5">
                  <BrandLogo size="xl" shape="rounded" withRing withShadow />
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-gray-900 text-sm">Estado Atual:</span>
                      {customLogo ? (
                        <span className="text-[10px] bg-[#70375E] text-white font-extrabold px-2.5 py-0.5 rounded-full">
                          Personalizado pelo Administrador
                        </span>
                      ) : (
                        <span className="text-[10px] bg-emerald-100 text-emerald-800 font-extrabold px-2.5 py-0.5 rounded-full">
                          Oficial Original Sem Saída
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-gray-500 mt-1 max-w-md">
                      O logotipo é atualizado instantaneamente no cabeçalho da loja, no menu Mais, no rodapé, nas fichas de produtos e nas mensagens de encomendas WhatsApp.
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => setIsLogoModalOpen(true)}
                    className="px-4 py-2.5 bg-[#70375E] hover:bg-[#5D2C4E] text-white font-bold text-xs rounded-xl transition flex items-center gap-1.5 shadow-xs active:scale-95"
                  >
                    <UploadCloud className="w-4 h-4 text-[#ECA172]" />
                    <span>Upload de Logotipo</span>
                  </button>
                  {customLogo && onResetLogo && (
                    <button
                      type="button"
                      onClick={() => {
                        const confirmed = window.confirm('Deseja restaurar o logotipo oficial padrão de fábrica?');
                        if (confirmed) {
                          onResetLogo();
                          showNotification('Logotipo oficial original restaurado com sucesso!');
                        }
                      }}
                      className="px-3.5 py-2.5 bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold text-xs rounded-xl border border-rose-200 transition"
                      title="Restaurar logotipo original de fábrica"
                    >
                      Restaurar Padrão
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Box: Gestão de IBANs e Contas Bancárias */}
            <div className="bg-white rounded-3xl p-6 border border-gray-200 shadow-xs space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-purple-100 text-purple-700 flex items-center justify-center">
                    <CreditCard className="w-6 h-6 text-purple-700" />
                  </div>
                  <div>
                    <h3 className="text-lg font-black text-gray-900">
                      Gestão de Contas Bancárias &amp; IBANs
                    </h3>
                    <p className="text-xs text-gray-500">
                      Atualize os IBANs, titulares e números Multicaixa exibidos aos clientes no checkout e nas faturas
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setEditingBanks((prev) => [
                      ...prev,
                      { bankName: 'Novo Banco', iban: 'AO06.', accountHolder: 'Azenide (SU), LDA', mcxPhone: '951000202' },
                    ]);
                  }}
                  className="px-3.5 py-2 bg-purple-700 hover:bg-purple-800 text-white font-bold text-xs rounded-xl transition flex items-center gap-1.5 shadow-xs"
                >
                  <span>+ Adicionar Banco</span>
                </button>
              </div>

              <div className="space-y-3 pt-2">
                {editingBanks.map((bank, index) => (
                  <div key={index} className="p-4 bg-gray-50 rounded-2xl border border-gray-200 space-y-3 relative">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-black text-gray-700 uppercase">Conta #{index + 1}</span>
                      {editingBanks.length > 1 && (
                        <button
                          type="button"
                          onClick={() => {
                            setEditingBanks((prev) => prev.filter((_, i) => i !== index));
                          }}
                          className="text-xs text-rose-600 hover:text-rose-800 font-bold"
                        >
                          Remover Conta
                        </button>
                      )}
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[10px] font-black text-gray-600 mb-1">Nome do Banco</label>
                        <input
                          type="text"
                          value={bank.bankName}
                          onChange={(e) => {
                            const val = e.target.value;
                            setEditingBanks((prev) => prev.map((b, i) => i === index ? { ...b, bankName: val } : b));
                          }}
                          className="w-full px-3 py-2 bg-white border border-gray-300 rounded-xl text-xs font-bold text-gray-900 focus:ring-2 focus:ring-purple-500 focus:outline-none"
                          placeholder="Ex: Banco BAI"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-black text-gray-600 mb-1">Telemóvel Multicaixa (MCX)</label>
                        <input
                          type="text"
                          value={bank.mcxPhone}
                          onChange={(e) => {
                            const val = e.target.value;
                            setEditingBanks((prev) => prev.map((b, i) => i === index ? { ...b, mcxPhone: val } : b));
                          }}
                          className="w-full px-3 py-2 bg-white border border-gray-300 rounded-xl text-xs font-bold text-gray-900 focus:ring-2 focus:ring-purple-500 focus:outline-none"
                          placeholder="Ex: 951 000 202"
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <label className="block text-[10px] font-black text-gray-600 mb-1">IBAN Angolano</label>
                        <input
                          type="text"
                          value={bank.iban}
                          onChange={(e) => {
                            const val = e.target.value;
                            setEditingBanks((prev) => prev.map((b, i) => i === index ? { ...b, iban: val } : b));
                          }}
                          className="w-full px-3 py-2 bg-white border border-gray-300 rounded-xl text-xs font-mono font-bold text-gray-900 focus:ring-2 focus:ring-purple-500 focus:outline-none"
                          placeholder="Ex: AO06.0040.0000...."
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <label className="block text-[10px] font-black text-gray-600 mb-1">Titular da Conta</label>
                        <input
                          type="text"
                          value={bank.accountHolder}
                          onChange={(e) => {
                            const val = e.target.value;
                            setEditingBanks((prev) => prev.map((b, i) => i === index ? { ...b, accountHolder: val } : b));
                          }}
                          className="w-full px-3 py-2 bg-white border border-gray-300 rounded-xl text-xs font-bold text-gray-900 focus:ring-2 focus:ring-purple-500 focus:outline-none"
                          placeholder="Ex: Azenide - Comércio e Serviços (SU), LDA"
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex items-center justify-end gap-3 pt-2 border-t border-gray-100">
                {onResetBankDetails && (
                  <button
                    type="button"
                    onClick={() => {
                      if (window.confirm('Deseja restaurar as contas bancárias padrão de fábrica?')) {
                        onResetBankDetails();
                        setEditingBanks(STORE_CONFIG.bankDetails || []);
                        showNotification('Contas bancárias padrão restauradas com sucesso!');
                      }
                    }}
                    className="px-4 py-2.5 bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold text-xs rounded-xl border border-rose-200 transition"
                  >
                    Restaurar Padrão
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    if (onUpdateBankDetails) {
                      onUpdateBankDetails(editingBanks);
                      showNotification('Contas bancárias e IBANs atualizados com sucesso em todo o domínio!');
                    }
                  }}
                  className="px-5 py-2.5 bg-[#70375E] hover:bg-[#5D2C4E] text-white font-black text-xs rounded-xl shadow-xs transition flex items-center gap-1.5 active:scale-95"
                >
                  <Check className="w-4 h-4 text-[#ECA172]" />
                  <span>Guardar IBANs &amp; Contas</span>
                </button>
              </div>
            </div>

            {/* Box: Autonomia Offline-First, Sincronização & Backups */}
            <OfflineSyncPanel showNotification={showNotification} />
          </div>
        )}
      </div>

      {/* MODAL: Upload e Gestão de Logotipo da Loja */}
      {isLogoModalOpen && (
        <LogoUploadModal
          isOpen={isLogoModalOpen}
          onClose={() => setIsLogoModalOpen(false)}
          onSaveLogo={(logoData) => {
            if (onUpdateLogo) {
              onUpdateLogo(logoData);
            }
            showNotification('Logotipo da loja atualizado com sucesso em toda a plataforma!');
          }}
          onResetToDefault={() => {
            if (onResetLogo) {
              onResetLogo();
            }
            showNotification('Logotipo oficial original restaurado com sucesso!');
          }}
        />
      )}

      {/* MODAL: Formulário de Produto */}
      {isProductModalOpen && (
        <ProductFormModal
          isOpen={isProductModalOpen}
          onClose={() => {
            setIsProductModalOpen(false);
            setProductEditing(null);
          }}
          productToEdit={productEditing}
          categories={availableCategories}
          onQuickCreateCategory={
            onAddCategory
              ? () => {
                  setCategoryEditing(null);
                  setIsCategoryModalOpen(true);
                }
              : undefined
          }
          onSave={(saved) => {
            if (productEditing) {
              onUpdateProduct(saved);
              showNotification(`Produto "${saved.name}" atualizado com sucesso!`);
            } else {
              onAddProduct(saved);
              showNotification(`Novo produto "${saved.name}" adicionado ao catálogo!`);
            }
          }}
        />
      )}

      {/* MODAL: Criar / Editar Categoria */}
      {isCategoryModalOpen && (
        <CategoryFormModal
          key={categoryEditing?.id || 'new-category'}
          isOpen={isCategoryModalOpen}
          onClose={() => {
            setIsCategoryModalOpen(false);
            setCategoryEditing(null);
          }}
          existingCategories={availableCategories}
          categoryToEdit={categoryEditing}
          onSave={(saved) => {
            if (categoryEditing) {
              onUpdateCategory?.(saved);
              showNotification(`Categoria "${saved.name}" atualizada com sucesso!`);
            } else {
              onAddCategory?.(saved);
              showNotification(`Nova categoria "${saved.name}" criada e visível na loja!`);
            }
          }}
        />
      )}

      {/* MODAL: Formulário de Banner */}
      {isBannerModalOpen && (
        <BannerFormModal
          isOpen={isBannerModalOpen}
          onClose={() => {
            setIsBannerModalOpen(false);
            setBannerEditing(null);
          }}
          bannerToEdit={bannerEditing}
          categories={availableCategories}
          onSave={(saved) => {
            if (bannerEditing) {
              onUpdateBanner(saved);
              showNotification(`Publicidade "${saved.title}" atualizada!`);
            } else {
              onAddBanner(saved);
              showNotification(`Nova publicidade criada com sucesso!`);
            }
          }}
        />
      )}

      {/* MODAL: Formulário de Campanha */}
      {isCampaignModalOpen && (
        <CampaignFormModal
          isOpen={isCampaignModalOpen}
          onClose={() => {
            setIsCampaignModalOpen(false);
            setCampaignEditing(null);
          }}
          campaignToEdit={campaignEditing}
          onSave={(saved) => {
            if (campaignEditing) {
              onUpdateCampaign(saved);
              showNotification(`Campanha "${saved.title}" atualizada com sucesso!`);
            } else {
              onAddCampaign(saved);
              showNotification(`Nova campanha "${saved.title}" publicada com sucesso!`);
            }
          }}
        />
      )}

      {/* MODAL: Formulário de Vídeo */}
      {isVideoModalOpen && (
        <VideoFormModal
          key={videoEditing?.id || 'new-video'}
          isOpen={isVideoModalOpen}
          onClose={() => {
            setIsVideoModalOpen(false);
            setVideoEditing(null);
          }}
          videoToEdit={videoEditing}
          products={products}
          onSave={(saved) => {
            if (videoEditing) {
              onUpdateVideo(saved);
              showNotification(`Vídeo "${saved.title}" atualizado!`);
            } else {
              onAddVideo(saved);
              showNotification(`Vídeo demonstrativo adicionado à loja!`);
            }
          }}
        />
      )}

      {/* MODAL: Edição Rápida de Preço */}
      {quickPriceProduct && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs"
          onClick={() => setQuickPriceProduct(null)}
        >
          <div
            className="w-full max-w-sm bg-white rounded-3xl p-5 shadow-2xl space-y-4 border border-gray-100"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#70375E]/10 text-[#70375E] flex items-center justify-center">
                <DollarSign className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[10px] font-black uppercase text-[#70375E]">Ajuste Rápido</span>
                <h3 className="font-bold text-gray-900 text-sm line-clamp-1">
                  {quickPriceProduct.name}
                </h3>
              </div>
            </div>

            <form onSubmit={handleSaveQuickPrice} className="space-y-3 text-xs sm:text-sm">
              <div className="space-y-1">
                <label className="font-bold text-gray-700">Preço Normal (Kz)</label>
                <input
                  type="number"
                  required
                  min={0}
                  step={50}
                  value={quickNewOriginal}
                  onChange={(e) => setQuickNewOriginal(Number(e.target.value))}
                  className="w-full px-3.5 py-2 bg-gray-50 border border-gray-200 rounded-xl font-bold"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-[#70375E]">Preço com Desconto / Actual (Kz)</label>
                <input
                  type="number"
                  required
                  min={0}
                  step={50}
                  value={quickNewCurrent}
                  onChange={(e) => setQuickNewCurrent(Number(e.target.value))}
                  className="w-full px-3.5 py-2 bg-[#FAF6F8] border border-[#70375E]/30 rounded-xl font-black text-[#70375E]"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setQuickPriceProduct(null)}
                  className="px-4 py-2 bg-gray-100 text-gray-700 font-bold rounded-xl"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#70375E] hover:bg-[#582749] text-white font-bold rounded-xl"
                >
                  Guardar Preço
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: Formulário de Zona de Entrega */}
      {isDeliveryModalOpen && (
        <DeliveryZoneFormModal
          isOpen={isDeliveryModalOpen}
          onClose={() => {
            setIsDeliveryModalOpen(false);
            setDeliveryZoneEditing(null);
          }}
          zoneToEdit={deliveryZoneEditing}
          onSave={(saved) => {
            if (deliveryZoneEditing) {
              onUpdateDeliveryZone(saved);
              showNotification(`Zona "${saved.name}" atualizada com sucesso!`);
            } else {
              onAddDeliveryZone(saved);
              showNotification(`Nova zona "${saved.name}" adicionada com sucesso!`);
            }
          }}
        />
      )}

      {/* MODAL: Edição Rápida de Taxa de Entrega */}
      {quickFeeZone && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs"
          onClick={() => setQuickFeeZone(null)}
        >
          <div
            className="w-full max-w-sm bg-white rounded-3xl p-5 shadow-2xl space-y-4 border border-gray-100"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-sky-50 text-sky-700 flex items-center justify-center">
                <Truck className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[10px] font-black uppercase text-sky-700">Ajuste de Taxa</span>
                <h3 className="font-bold text-gray-900 text-sm line-clamp-1">
                  {quickFeeZone.name}
                </h3>
              </div>
            </div>

            <form onSubmit={handleSaveQuickFee} className="space-y-3 text-xs sm:text-sm">
              <div className="space-y-1">
                <label className="font-bold text-[#70375E]">Nova Taxa de Entrega (Kz)</label>
                <input
                  type="number"
                  required
                  min={0}
                  step={100}
                  value={quickNewFee}
                  onChange={(e) => setQuickNewFee(Number(e.target.value))}
                  className="w-full px-3.5 py-2.5 bg-[#FAF6F8] border border-[#70375E]/30 rounded-xl font-black text-[#70375E] text-base focus:outline-none focus:ring-2 focus:ring-[#70375E]"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-gray-700">Prazo Estimado de Entrega</label>
                <input
                  type="text"
                  required
                  value={quickNewDeliveryTime}
                  onChange={(e) => setQuickNewDeliveryTime(e.target.value)}
                  placeholder="Ex: Mesmo dia (2 a 4h)"
                  className="w-full px-3.5 py-2 bg-gray-50 border border-gray-200 rounded-xl font-medium focus:outline-none focus:ring-2 focus:ring-[#70375E]"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setQuickFeeZone(null)}
                  className="px-4 py-2 bg-gray-100 text-gray-700 font-bold rounded-xl hover:bg-gray-200 transition"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#70375E] hover:bg-[#582749] text-white font-bold rounded-xl transition shadow-xs"
                >
                  Guardar Taxa
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal de Impressão de Guias Térmicas & Recibos PDF para Entregadores */}
      {selectedOrderForReceipt && (
        <ThermalReceiptModal
          order={selectedOrderForReceipt}
          isOpen={Boolean(selectedOrderForReceipt)}
          onClose={() => setSelectedOrderForReceipt(null)}
        />
      )}
    </div>
  );
};
