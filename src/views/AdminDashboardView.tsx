import React, { useState } from 'react';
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
  Image as ImageIcon,
} from 'lucide-react';
import { Product, ProductCategory, AdBanner, PromoVideo, DeliveryZone } from '../types';
import { CATEGORIES } from '../data/catalog';
import { formatKwanza } from '../config/storeConfig';
import {
  PRIMARY_ADMIN_EMAIL,
  SECONDARY_ADMIN_EMAIL,
  AUTHORIZED_ADMIN_EMAILS,
  ADMIN_DIRECT_SECRET_TOKEN,
} from '../config/adminConfig';
import { ProductFormModal } from '../components/admin/ProductFormModal';
import { BannerFormModal } from '../components/admin/BannerFormModal';
import { VideoFormModal } from '../components/admin/VideoFormModal';
import { DeliveryZoneFormModal } from '../components/admin/DeliveryZoneFormModal';
import { LogoUploadModal } from '../components/admin/LogoUploadModal';
import { BrandLogo } from '../components/BrandLogo';
import { getEmbedVideoUrl } from '../lib/productsStore';

interface AdminDashboardViewProps {
  products: Product[];
  banners: AdBanner[];
  videos: PromoVideo[];
  deliveryZones: DeliveryZone[];
  customLogo?: string | null;
  onAddProduct: (product: Product) => void;
  onUpdateProduct: (product: Product) => void;
  onDeleteProduct: (productId: string) => void;
  onUpdatePrice: (productId: string, newCurrentPrice: number, newOriginalPrice?: number) => void;
  onResetCatalog: () => void;
  onAddBanner: (banner: AdBanner) => void;
  onUpdateBanner: (banner: AdBanner) => void;
  onDeleteBanner: (bannerId: string) => void;
  onAddVideo: (video: PromoVideo) => void;
  onUpdateVideo: (video: PromoVideo) => void;
  onDeleteVideo: (videoId: string) => void;
  onAddDeliveryZone: (zone: DeliveryZone) => void;
  onUpdateDeliveryZone: (zone: DeliveryZone) => void;
  onUpdateDeliveryZoneFee: (zoneId: string, newFee: number, newTime?: string) => void;
  onToggleDeliveryZoneStatus: (zoneId: string) => void;
  onDeleteDeliveryZone: (zoneId: string) => void;
  onResetDeliveryZones: () => void;
  onUpdateLogo?: (logoDataUrl: string) => void;
  onResetLogo?: () => void;
  onLogout: () => void;
  onSelectProductPreview: (product: Product) => void;
}

type AdminTab = 'products' | 'delivery' | 'banners' | 'videos' | 'settings';

export const AdminDashboardView: React.FC<AdminDashboardViewProps> = ({
  products,
  banners,
  videos,
  deliveryZones,
  customLogo,
  onAddProduct,
  onUpdateProduct,
  onDeleteProduct,
  onUpdatePrice,
  onResetCatalog,
  onAddBanner,
  onUpdateBanner,
  onDeleteBanner,
  onAddVideo,
  onUpdateVideo,
  onDeleteVideo,
  onAddDeliveryZone,
  onUpdateDeliveryZone,
  onUpdateDeliveryZoneFee,
  onToggleDeliveryZoneStatus,
  onDeleteDeliveryZone,
  onResetDeliveryZones,
  onUpdateLogo,
  onResetLogo,
  onLogout,
  onSelectProductPreview,
}) => {
  const [activeTab, setActiveTab] = useState<AdminTab>('products');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [productVideoFilter, setProductVideoFilter] = useState<'all' | 'with-video' | 'no-video'>('all');

  // Modais de Edição
  const [isLogoModalOpen, setIsLogoModalOpen] = useState(false);
  const [isProductModalOpen, setIsProductModalOpen] = useState(false);
  const [productEditing, setProductEditing] = useState<Product | null>(null);

  const [isBannerModalOpen, setIsBannerModalOpen] = useState(false);
  const [bannerEditing, setBannerEditing] = useState<AdBanner | null>(null);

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

  // Busca e Filtros de Entrega
  const [deliverySearch, setDeliverySearch] = useState('');

  // Feedback Notification
  const [feedbackNotice, setFeedbackNotice] = useState<string | null>(null);

  const showNotification = (msg: string) => {
    setFeedbackNotice(msg);
    setTimeout(() => setFeedbackNotice(null), 3500);
  };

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

    return matchesQuery && matchesCat && matchesVideo;
  });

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
      <div className="bg-gradient-to-r from-[#70375E] via-[#5A2548] to-[#401633] text-white py-6 px-4 sm:px-8 border-b border-[#E27B88]/20 shadow-md">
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
              <p className="text-xs text-white/85">
                Sessão autenticada como:{' '}
                <strong className="text-[#ECA172] font-mono">{PRIMARY_ADMIN_EMAIL}</strong>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap">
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

        {/* Metric Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 sm:gap-4">
          <div className="bg-white rounded-2xl p-4 border border-gray-100 shadow-xs">
            <span className="text-[11px] font-bold text-gray-600 block uppercase">Total Produtos</span>
            <div className="text-2xl font-black text-[#70375E] mt-1">{products.length}</div>
            <span className="text-[10px] text-gray-600">Artigos no catálogo</span>
          </div>

          <div className="bg-white rounded-2xl p-4 border border-gray-100 shadow-xs">
            <span className="text-[11px] font-bold text-gray-600 block uppercase">Vídeos de Uso</span>
            <div className="text-2xl font-black text-emerald-600 mt-1">
              {products.filter((p) => Boolean(p.videoUrl)).length}
            </div>
            <span className="text-[10px] text-gray-600">Artigos com vídeo demo</span>
          </div>

          <div className="bg-white rounded-2xl p-4 border border-gray-100 shadow-xs">
            <span className="text-[11px] font-bold text-gray-600 block uppercase">Taxas / Zonas</span>
            <div className="text-2xl font-black text-sky-700 mt-1">
              {deliveryZones.filter((z) => z.status === 'ATIVO').length} / {deliveryZones.length}
            </div>
            <span className="text-[10px] text-gray-600">Zonas de Luanda ativas</span>
          </div>

          <div className="bg-white rounded-2xl p-4 border border-gray-100 shadow-xs">
            <span className="text-[11px] font-bold text-gray-600 block uppercase">Publicidades</span>
            <div className="text-2xl font-black text-[#70375E] mt-1">
              {banners.filter((b) => b.isActive).length} / {banners.length}
            </div>
            <span className="text-[10px] text-gray-600">Banners ativos</span>
          </div>

          <div className="bg-white rounded-2xl p-4 border border-gray-100 shadow-xs col-span-2 sm:col-span-1">
            <span className="text-[11px] font-bold text-gray-600 block uppercase">Reels &amp; Demos</span>
            <div className="text-2xl font-black text-purple-600 mt-1">
              {videos.filter((v) => v.isActive).length} / {videos.length}
            </div>
            <span className="text-[10px] text-gray-600">Demonstrações gravadas</span>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex border-b border-gray-200 bg-white rounded-2xl p-1.5 shadow-xs gap-1 overflow-x-auto">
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
            <span>Banners ({banners.length})</span>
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
            <span>Vídeos &amp; Reels ({videos.length})</span>
          </button>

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
            <span>Segurança &amp; Acessos</span>
          </button>
        </div>

        {/* TAB 1: PRODUTOS */}
        {activeTab === 'products' && (
          <div className="space-y-4">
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
                <div className="flex items-center gap-1.5 bg-gray-50 border border-gray-200 rounded-xl px-2.5 py-1.5">
                  <Filter className="w-3.5 h-3.5 text-gray-500 shrink-0" />
                  <select
                    value={selectedCategory}
                    onChange={(e) => setSelectedCategory(e.target.value)}
                    className="bg-transparent text-xs sm:text-sm focus:outline-none font-medium text-gray-800"
                  >
                    <option value="all">Todas as Categorias ({products.length})</option>
                    {CATEGORIES.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name} ({products.filter((p) => p.category === c.id).length})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex items-center gap-1.5 bg-gray-50 border border-gray-200 rounded-xl px-2.5 py-1.5">
                  <Video className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  <select
                    value={productVideoFilter}
                    onChange={(e) => setProductVideoFilter(e.target.value as 'all' | 'with-video' | 'no-video')}
                    className="bg-transparent text-xs sm:text-sm focus:outline-none font-medium text-gray-800"
                  >
                    <option value="all">Todos os Produtos ({products.length})</option>
                    <option value="with-video">
                      Com Vídeo de Uso ({products.filter((p) => Boolean(p.videoUrl)).length})
                    </option>
                    <option value="no-video">
                      Sem Vídeo ({products.filter((p) => !p.videoUrl).length})
                    </option>
                  </select>
                </div>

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
                            <span className="text-xs font-semibold text-gray-700 bg-gray-100 px-2.5 py-1 rounded-lg capitalize">
                              {p.category.replace('-', ' ')}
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

                          {/* Stock */}
                          <td className="p-3.5">
                            <span
                              className={`text-xs font-bold px-2 py-0.5 rounded-full ${
                                p.stock > 10
                                  ? 'bg-emerald-50 text-emerald-700'
                                  : p.stock > 0
                                  ? 'bg-amber-50 text-amber-700'
                                  : 'bg-rose-50 text-rose-700'
                              }`}
                            >
                              {p.stock} un.
                            </span>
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

        {/* TAB 3: PUBLICIDADES & BANNERS */}
        {activeTab === 'banners' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-black text-gray-900">
                  Banners &amp; Publicidades Promocionais da Loja
                </h3>
                <p className="text-xs text-gray-600">
                  Estes banners são exibidos na página inicial e direcionam os clientes para as categorias em promoção.
                </p>
              </div>

              <button
                type="button"
                onClick={() => {
                  setBannerEditing(null);
                  setIsBannerModalOpen(true);
                }}
                className="px-4 py-2 bg-[#70375E] hover:bg-[#582749] text-white rounded-xl text-xs font-bold transition flex items-center gap-1.5"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Criar Publicidade</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {banners.map((b) => (
                <div
                  key={b.id}
                  className="bg-white rounded-3xl border border-gray-200 shadow-xs overflow-hidden flex flex-col"
                >
                  {/* Banner Preview Card */}
                  <div className={`p-5 text-white bg-gradient-to-r ${b.bgGradient || 'from-[#70375E] to-[#451B38]'} relative min-h-[140px] flex flex-col justify-between`}>
                    <div className="flex items-start justify-between gap-2">
                      <span className="text-[10px] font-black uppercase tracking-wider bg-white/20 px-2.5 py-0.5 rounded-full">
                        {b.badgeText || 'OFERTA'}
                      </span>
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          b.isActive ? 'bg-emerald-500 text-white' : 'bg-gray-700 text-gray-300'
                        }`}
                      >
                        {b.isActive ? 'Activo' : 'Desactivado'}
                      </span>
                    </div>

                    <div className="my-2">
                      <h4 className="text-base font-black text-white">{b.title}</h4>
                      <p className="text-xs text-white/80 line-clamp-2 mt-0.5">{b.subtitle}</p>
                    </div>

                    <div className="flex items-center justify-between text-xs pt-2 border-t border-white/20">
                      <span className="font-bold bg-white text-[#70375E] px-3 py-1 rounded-lg">
                        {b.buttonText || 'Ver Mais'}
                      </span>
                      {b.categoryTarget && (
                        <span className="text-[11px] text-white/80 capitalize">
                          Destino: {b.categoryTarget}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Actions Bar */}
                  <div className="p-3 bg-gray-50 flex items-center justify-between text-xs">
                    <button
                      type="button"
                      onClick={() => onUpdateBanner({ ...b, isActive: !b.isActive })}
                      className="text-gray-600 hover:text-gray-900 font-bold flex items-center gap-1"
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
                        className="p-1.5 rounded-lg bg-gray-200 hover:bg-gray-300 text-gray-800 transition"
                        title="Editar"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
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

        {/* TAB 3: VÍDEOS & REELS */}
        {activeTab === 'videos' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-black text-gray-900">
                  Vídeos Demonstrativos &amp; Reels dos Produtos
                </h3>
                <p className="text-xs text-gray-600">
                  Demonstrações práticas de funcionamento, montagem e uso dos artigos da Sem Saída.
                </p>
              </div>

              <button
                type="button"
                onClick={() => {
                  setVideoEditing(null);
                  setIsVideoModalOpen(true);
                }}
                className="px-4 py-2 bg-[#70375E] hover:bg-[#582749] text-white rounded-xl text-xs font-bold transition flex items-center gap-1.5"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Adicionar Vídeo</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {videos.map((v) => {
                const embed = getEmbedVideoUrl(v.videoUrl);
                return (
                  <div
                    key={v.id}
                    className="bg-white rounded-3xl border border-gray-200 shadow-xs overflow-hidden flex flex-col"
                  >
                    {/* Video Player / Thumbnail */}
                    <div className="aspect-video bg-black relative">
                      {embed && embed.includes('youtube.com/embed') ? (
                        <iframe
                          src={embed}
                          title={v.title}
                          className="w-full h-full border-0"
                          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                          allowFullScreen
                        />
                      ) : (
                        <div className="w-full h-full relative">
                          <img
                            src={v.thumbnailUrl || 'https://images.unsplash.com/photo-1555421689-491a97ff2040?w=800&q=80'}
                            alt={v.title}
                            className="w-full h-full object-cover"
                          />
                          <a
                            href={v.videoUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="absolute inset-0 flex items-center justify-center bg-black/40 hover:bg-black/20 transition group"
                          >
                            <div className="w-12 h-12 rounded-full bg-white/90 text-[#70375E] flex items-center justify-center shadow-lg group-hover:scale-110 transition">
                              <Video className="w-6 h-6" />
                            </div>
                          </a>
                        </div>
                      )}
                    </div>

                    {/* Content */}
                    <div className="p-4 flex-1 flex flex-col justify-between space-y-2">
                      <div>
                        <div className="flex items-center justify-between text-[11px] mb-1">
                          <span className="text-gray-500 font-medium capitalize">
                            {v.category ? v.category.replace('-', ' ') : 'Geral'}
                          </span>
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              v.isActive ? 'bg-emerald-100 text-emerald-800' : 'bg-gray-100 text-gray-600'
                            }`}
                          >
                            {v.isActive ? 'Activo' : 'Oculto'}
                          </span>
                        </div>
                        <h4 className="font-bold text-gray-900 text-sm line-clamp-1">{v.title}</h4>
                        {v.description && (
                          <p className="text-xs text-gray-600 line-clamp-2 mt-1">{v.description}</p>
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
                            className="p-1.5 rounded-lg bg-gray-100 hover:bg-gray-200 text-gray-700 transition"
                            title="Editar Vídeo"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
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

        {/* TAB 4: ADMINISTRADOR & SEGURANÇA */}
        {activeTab === 'settings' && (
          <div className="space-y-5 max-w-3xl">
            {/* Box: Link Único de Acesso Direto */}
            <div className="bg-gradient-to-br from-[#70375E] to-[#401633] text-white rounded-3xl p-6 shadow-md space-y-4">
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-white/15 border border-white/20 flex items-center justify-center shrink-0">
                    <Link2 className="w-6 h-6 text-[#ECA172]" />
                  </div>
                  <div>
                    <span className="text-[10px] font-black uppercase tracking-widest text-[#ECA172] bg-white/10 px-2.5 py-0.5 rounded-full">
                      Acesso Exclusivo da Gerência
                    </span>
                    <h3 className="text-lg font-black text-white mt-1">
                      Link Único de Acesso Direto
                    </h3>
                  </div>
                </div>
              </div>

              <p className="text-xs text-white/90 leading-relaxed">
                Este link único permite que você aceda diretamente ao Painel de Administração a partir de qualquer telemóvel ou computador, sem necessidade de digitar códigos.
                <strong className="block text-white mt-1">
                  Guarde este link nos seus favoritos ou bloco de notas privado. O painel permanece 100% invisível para os clientes normais.
                </strong>
              </p>

              {/* URL Display & Copy */}
              <div className="bg-black/30 border border-white/15 rounded-2xl p-3 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5">
                <div className="font-mono text-xs text-[#ECA172] break-all px-2 select-all">
                  {typeof window !== 'undefined'
                    ? `${window.location.origin}${window.location.pathname}?adminToken=${ADMIN_DIRECT_SECRET_TOKEN}`
                    : `?adminToken=${ADMIN_DIRECT_SECRET_TOKEN}`}
                </div>
                <button
                  type="button"
                  onClick={() => {
                    const fullUrl = `${window.location.origin}${window.location.pathname}?adminToken=${ADMIN_DIRECT_SECRET_TOKEN}`;
                    navigator.clipboard.writeText(fullUrl);
                    showNotification('Link Único copiado com sucesso para a área de transferência!');
                  }}
                  className="px-4 py-2 rounded-xl bg-[#E27B88] hover:bg-[#d86f7c] text-white text-xs font-black transition flex items-center justify-center gap-1.5 shrink-0 shadow-xs active:scale-95"
                  title="Copiar link secreto"
                >
                  <Copy className="w-4 h-4" />
                  <span>Copiar Link Único</span>
                </button>
              </div>

              <div className="flex items-center gap-2 pt-1 text-[11px] text-white/70">
                <Key className="w-3.5 h-3.5 text-[#ECA172]" />
                <span>Token Secreto: <strong className="font-mono text-white">{ADMIN_DIRECT_SECRET_TOKEN}</strong></span>
              </div>
            </div>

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

            {/* Box: E-mails Google Autorizados */}
            <div className="bg-white rounded-3xl p-6 border border-gray-200 shadow-xs space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-emerald-800 flex items-center justify-center">
                  <ShieldCheck className="w-7 h-7" />
                </div>
                <div>
                  <h3 className="text-lg font-black text-gray-900">
                    Contas Gmail / Google Autorizadas
                  </h3>
                  <p className="text-xs text-gray-500">
                    Apenas estes e-mails específicos têm permissão para aceder e gerir a loja
                  </p>
                </div>
              </div>

              <div className="space-y-2.5">
                {AUTHORIZED_ADMIN_EMAILS.map((email) => (
                  <div
                    key={email}
                    className="p-3.5 bg-emerald-50/80 border border-emerald-200 rounded-2xl flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-2.5">
                      <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                      <div>
                        <div className="font-mono font-bold text-emerald-950 text-sm">{email}</div>
                        <div className="text-[11px] text-emerald-700">
                          {email === PRIMARY_ADMIN_EMAIL ? 'Administrador Principal (Joice Lambo)' : 'Administrador Autorizado (Aliança de Deus)'}
                        </div>
                      </div>
                    </div>
                    <span className="text-[10px] bg-emerald-200 text-emerald-900 font-black px-2 py-0.5 rounded-full uppercase">
                      Autorizado
                    </span>
                  </div>
                ))}
              </div>

              {/* Aviso do e-mail explicitamente removido */}
              <div className="p-4 bg-rose-50 border border-rose-200 rounded-2xl space-y-1 text-xs text-rose-900">
                <div className="font-bold flex items-center gap-1.5 text-rose-950">
                  <AlertTriangle className="w-4 h-4 text-rose-600" />
                  <span>E-mail Desautorizado e Removido:</span>
                </div>
                <p className="font-mono text-xs text-rose-800">
                  alikhatoun.socialmedia@gmail.com
                </p>
                <p className="text-rose-700">
                  Conforme instrução expressa, todos os privilégios administrativos foram revogados para este endereço. Tentativas de acesso com ele são bloqueadas pelo sistema.
                </p>
              </div>

              <div className="pt-3 flex justify-between items-center border-t border-gray-100">
                <span className="text-xs text-gray-500 font-medium">Sessão salva com segurança neste dispositivo.</span>
                <button
                  type="button"
                  onClick={onLogout}
                  className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold transition flex items-center gap-1.5 shadow-xs"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Terminar Sessão</span>
                </button>
              </div>
            </div>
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

      {/* MODAL: Formulário de Banner */}
      {isBannerModalOpen && (
        <BannerFormModal
          isOpen={isBannerModalOpen}
          onClose={() => {
            setIsBannerModalOpen(false);
            setBannerEditing(null);
          }}
          bannerToEdit={bannerEditing}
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

      {/* MODAL: Formulário de Vídeo */}
      {isVideoModalOpen && (
        <VideoFormModal
          isOpen={isVideoModalOpen}
          onClose={() => {
            setIsVideoModalOpen(false);
            setVideoEditing(null);
          }}
          videoToEdit={videoEditing}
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
    </div>
  );
};
