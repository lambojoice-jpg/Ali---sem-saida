import { useState, useEffect, useRef, useMemo, lazy, Suspense } from 'react';
import { Headphones } from 'lucide-react';
import { WhatsAppIcon } from './components/SocialIcons';
import { Product, ProductCategory, AdBanner, PromoVideo } from './types';
import { CATEGORIES } from './data/catalog';
import { useCart } from './hooks/useCart';
import { useFavorites } from './hooks/useFavorites';
import { useAdminAuth } from './hooks/useAdminAuth';
import { useCatalogManagement } from './hooks/useCatalogManagement';
import { getProductCanonicalSlug, useSeoMetadata } from './hooks/useSeoMetadata';
import { Header } from './components/Header';
import { CampaignBanner } from './components/CampaignBanner';
import { BottomNav, NavTab } from './components/BottomNav';
import { OfflineBadge } from './components/OfflineBadge';
import { HomeView } from './views/HomeView';
import { FlyingCartProvider } from './lib/FlyingCartContext';
import { LuxuryMotionExperience } from './components/luxury/LuxuryMotionExperience';
import { openWhatsAppChat } from './utils/whatsapp';

const ProductDetailModal = lazy(() =>
  import('./components/ProductDetailModal').then((m) => ({ default: m.ProductDetailModal }))
);
const GeneralAIAssistantModal = lazy(() =>
  import('./components/GeneralAIAssistantModal').then((m) => ({ default: m.GeneralAIAssistantModal }))
);
const CheckoutModal = lazy(() =>
  import('./views/CheckoutModal').then((m) => ({ default: m.CheckoutModal }))
);
const CategoriesView = lazy(() =>
  import('./views/CategoriesView').then((m) => ({ default: m.CategoriesView }))
);
const SearchView = lazy(() =>
  import('./views/SearchView').then((m) => ({ default: m.SearchView }))
);
const CartView = lazy(() =>
  import('./views/CartView').then((m) => ({ default: m.CartView }))
);
const MoreView = lazy(() =>
  import('./views/MoreView').then((m) => ({ default: m.MoreView }))
);
const AdminDashboardView = lazy(() =>
  import('./views/AdminDashboardView').then((m) => ({ default: m.AdminDashboardView }))
);
const AdminBar = lazy(() =>
  import('./components/admin/AdminBar').then((m) => ({ default: m.AdminBar }))
);
const AdminLoginModal = lazy(() =>
  import('./components/admin/AdminLoginModal').then((m) => ({ default: m.AdminLoginModal }))
);
const ProductFormModal = lazy(() =>
  import('./components/admin/ProductFormModal').then((m) => ({ default: m.ProductFormModal }))
);
const BannerFormModal = lazy(() =>
  import('./components/admin/BannerFormModal').then((m) => ({ default: m.BannerFormModal }))
);
const VideoFormModal = lazy(() =>
  import('./components/admin/VideoFormModal').then((m) => ({ default: m.VideoFormModal }))
);
const OrderTrackingModal = lazy(() =>
  import('./components/OrderTrackingModal').then((m) => ({ default: m.OrderTrackingModal }))
);
const APKInstallModal = lazy(() =>
  import('./components/APKInstallModal').then((m) => ({ default: m.APKInstallModal }))
);

function parseInitialRoute(): {
  tab: NavTab;
  category: ProductCategory | null;
  productSlug: string | null;
  wantAdmin: boolean;
} {
  if (typeof window === 'undefined') {
    return { tab: 'home', category: null, productSlug: null, wantAdmin: false };
  }
  const p = window.location.pathname !== '/' ? window.location.pathname.replace(/\/+$/, '') : '/';
  if (p.startsWith('/produto/')) {
    return {
      tab: 'home',
      category: null,
      productSlug: decodeURIComponent(p.slice('/produto/'.length)).trim() || null,
      wantAdmin: false,
    };
  }
  if (p.startsWith('/categoria/')) {
    const catId = decodeURIComponent(p.slice('/categoria/'.length)).trim();
    return { tab: 'categories', category: catId || null, productSlug: null, wantAdmin: false };
  }
  if (p === '/categorias') return { tab: 'categories', category: null, productSlug: null, wantAdmin: false };
  if (p === '/sobre') return { tab: 'more', category: null, productSlug: null, wantAdmin: false };
  if (p === '/carrinho') return { tab: 'cart', category: null, productSlug: null, wantAdmin: false };
  if (p === '/pesquisa') return { tab: 'search', category: null, productSlug: null, wantAdmin: false };
  if (p === '/admin' || p.startsWith('/admin/')) {
    return { tab: 'home', category: null, productSlug: null, wantAdmin: true };
  }
  return { tab: 'home', category: null, productSlug: null, wantAdmin: false };
}

export default function App() {
  const initialRouteRef = useRef(parseInitialRoute());
  const [activeTab, setActiveTab] = useState<NavTab>(initialRouteRef.current.tab);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [pendingProductSlug, setPendingProductSlug] = useState<string | null>(
    initialRouteRef.current.productSlug
  );
  const [selectedCategory, setSelectedCategory] = useState<ProductCategory | null>(
    initialRouteRef.current.category
  );
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [isAIAssistantOpen, setIsAIAssistantOpen] = useState(false);
  const [isAPKModalOpen, setIsAPKModalOpen] = useState(false);
  const [directTrackQuery, setDirectTrackQuery] = useState<string | null>(null);

  // Admin and Catalog Management
  const adminAuth = useAdminAuth();
  const catalog = useCatalogManagement();

  // Admin Navigation and Modals State
  const [isAdminDashboardOpen, setIsAdminDashboardOpen] = useState(false);
  const [isAdminLoginOpen, setIsAdminLoginOpen] = useState(false);

  // Direct Creation/Editing Modals
  const [isProductFormOpen, setIsProductFormOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  const [isBannerFormOpen, setIsBannerFormOpen] = useState(false);
  const [editingBanner, setEditingBanner] = useState<AdBanner | null>(null);

  const [isVideoFormOpen, setIsVideoFormOpen] = useState(false);
  const [editingVideo, setEditingVideo] = useState<PromoVideo | null>(null);

  // Custom persistent hooks
  const cart = useCart();
  const publicProducts = useMemo(
    () => catalog.products.filter((p) => p.status !== 'INATIVO'),
    [catalog.products]
  );
  const favorites = useFavorites(publicProducts);

  // Sync dynamic client SEO metadata & structured JSON-LD
  useSeoMetadata({
    activeTab,
    selectedCategory,
    selectedProduct,
    categories: catalog.categories,
    isCheckoutOpen,
    isAdminDashboardOpen,
    isAdminLoginOpen,
    customLogo: catalog.customLogo,
  });

  // Resolve initial /produto/:slug as soon as catalog products are available
  useEffect(() => {
    if (!pendingProductSlug) return;
    const target = pendingProductSlug.toLowerCase();
    const match = catalog.products.find(
      (prod) =>
        (prod.status === 'ATIVO' || prod.status === 'ESGOTADO') &&
        (getProductCanonicalSlug(prod) === target ||
          prod.slug === pendingProductSlug ||
          prod.id === pendingProductSlug)
    );
    if (match) {
      setSelectedProduct(match);
      setPendingProductSlug(null);
    }
  }, [pendingProductSlug, catalog.products]);

  // Open admin modal/dashboard when landing directly on /admin
  useEffect(() => {
    if (adminAuth.isRestoringSession) return;
    if (!initialRouteRef.current.wantAdmin) return;
    initialRouteRef.current.wantAdmin = false;
    if (adminAuth.isAdmin) {
      setIsAdminLoginOpen(false);
      setIsAdminDashboardOpen(true);
    } else {
      setIsAdminLoginOpen(true);
    }
  }, [adminAuth.isAdmin, adminAuth.isRestoringSession]);

  // Keep browser URL clean & crawlable and support browser Back/Forward navigation
  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (adminAuth.isRestoringSession && initialRouteRef.current.wantAdmin) return;
    const params = new URLSearchParams(window.location.search);
    if (params.has('track') || params.has('rastreio') || params.has('pedido')) return;

    let targetPath = '/';
    if (isAdminDashboardOpen && adminAuth.isAdmin) {
      targetPath = '/admin';
    } else if (isCheckoutOpen) {
      targetPath = '/checkout';
    } else if (selectedProduct) {
      targetPath = `/produto/${encodeURIComponent(getProductCanonicalSlug(selectedProduct))}`;
    } else if (pendingProductSlug) {
      targetPath = `/produto/${encodeURIComponent(pendingProductSlug)}`;
    } else if (activeTab === 'categories' && selectedCategory) {
      targetPath = `/categoria/${encodeURIComponent(selectedCategory)}`;
    } else if (activeTab === 'categories') {
      targetPath = '/categorias';
    } else if (activeTab === 'more') {
      targetPath = '/sobre';
    } else if (activeTab === 'cart') {
      targetPath = '/carrinho';
    } else if (activeTab === 'search') {
      targetPath = '/pesquisa';
    }

    if (window.location.pathname !== targetPath) {
      window.history.pushState(null, '', targetPath);
    }
  }, [
    activeTab,
    selectedCategory,
    selectedProduct,
    pendingProductSlug,
    isCheckoutOpen,
    isAdminDashboardOpen,
    adminAuth.isAdmin,
    adminAuth.isRestoringSession,
  ]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const handlePopState = () => {
      const parsed = parseInitialRoute();
      setIsAdminDashboardOpen(parsed.wantAdmin && adminAuth.isAdmin);
      setIsCheckoutOpen(false);
      setActiveTab(parsed.tab);
      setSelectedCategory(parsed.category);
      if (parsed.productSlug) {
        const target = parsed.productSlug.toLowerCase();
        const match = catalog.products.find(
          (prod) =>
            (prod.status === 'ATIVO' || prod.status === 'ESGOTADO') &&
            (getProductCanonicalSlug(prod) === target ||
              prod.slug === parsed.productSlug ||
              prod.id === parsed.productSlug)
        );
        setSelectedProduct(match || null);
        setPendingProductSlug(match ? null : parsed.productSlug);
      } else {
        setSelectedProduct(null);
        setPendingProductSlug(null);
      }
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [adminAuth.isAdmin, catalog.products]);

  // Verificação inicial de link de rastreio exclusivo (sem reabrir ao alternar sessão admin)
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const url = new URL(window.location.href);
    const trackParam =
      url.searchParams.get('track') ||
      url.searchParams.get('rastreio') ||
      url.searchParams.get('pedido');

    if (trackParam) {
      const cleanTrack = trackParam.trim();
      if (cleanTrack) {
        const formatted = cleanTrack.startsWith('#') ? cleanTrack : `#${cleanTrack}`;
        setDirectTrackQuery(formatted);
      }
    }
  }, []);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      // Shortcut: Ctrl + Shift + A to open admin login
      const handleKeyDown = (e: KeyboardEvent) => {
        if (e.ctrlKey && e.shiftKey && (e.key === 'A' || e.key === 'a')) {
          e.preventDefault();
          if (adminAuth.isAdmin) {
            setIsAdminDashboardOpen((prev) => !prev);
          } else {
            setIsAdminLoginOpen(true);
          }
        }
      };

      window.addEventListener('keydown', handleKeyDown);
      return () => window.removeEventListener('keydown', handleKeyDown);
    }
  }, [adminAuth.isAdmin]);

  const handleSelectCategoryFromHome = (catId: ProductCategory) => {
    setSelectedCategory(catId);
    setActiveTab('categories');
    setIsAdminDashboardOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenWhatsAppGeneral = () => {
    openWhatsAppChat(
      'Olá, Sem Saída! Gostaria de obter informações sobre os produtos e entregas em Luanda.'
    );
  };

  const handleBuyNow = (product: Product, quantity: number) => {
    cart.addToCart(product, quantity);
    setIsCheckoutOpen(true);
  };

  const handleAdminTrigger = () => {
    if (adminAuth.isAdmin) {
      setIsAdminDashboardOpen(true);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      setIsAdminLoginOpen(true);
    }
  };

  const cartProductIds = cart.items.map((item) => item.product.id);

  return (
    <FlyingCartProvider>
      <LuxuryMotionExperience>
        <div id="semsaida-app-root" className="min-h-screen flex flex-col bg-[#FBF9FA] text-[#222222]">
          {/* Offline Status Badge (sync details visible ONLY inside the Admin Dashboard) */}
          <OfflineBadge isAdmin={adminAuth.isAdmin && isAdminDashboardOpen} />

      {/* Admin Top Utility Bar (Visible only when logged in as admin) */}
      {adminAuth.isAdmin && (
        <Suspense fallback={null}>
          <AdminBar
            onOpenDashboard={() => {
              setIsAdminDashboardOpen(true);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onOpenNewProduct={() => {
              setEditingProduct(null);
              setIsProductFormOpen(true);
            }}
            onOpenNewBanner={() => {
              setEditingBanner(null);
              setIsBannerFormOpen(true);
            }}
            onOpenNewVideo={() => {
              setEditingVideo(null);
              setIsVideoFormOpen(true);
            }}
            onOpenDeliveryZones={() => {
              setIsAdminDashboardOpen(true);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onLogout={() => {
              adminAuth.logout();
              setIsAdminDashboardOpen(false);
            }}
          />
        </Suspense>
      )}

      {/* Main Header */}
      <Header
        cartCount={cart.totalItems}
        onOpenCart={() => {
          setIsAdminDashboardOpen(false);
          setActiveTab('cart');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onNavigateHome={() => {
          setIsAdminDashboardOpen(false);
          setActiveTab('home');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onOpenWhatsApp={handleOpenWhatsAppGeneral}
        onOpenAIAssistant={() => setIsAIAssistantOpen(true)}
        isAdmin={adminAuth.isAdmin}
        onOpenAdmin={handleAdminTrigger}
        onOpenAPKModal={() => setIsAPKModalOpen(true)}
      />

      {/* Animated Campaign Marquee (Active promo, Natal, Black Friday, flyers & videos) */}
      {!isAdminDashboardOpen && (
        <CampaignBanner campaigns={catalog.campaigns} />
      )}

      {/* Main Content Area: Either Admin Dashboard or Store Tabs */}
      <main className="flex-1">
        {isAdminDashboardOpen && adminAuth.isAdmin ? (
          <Suspense fallback={null}>
            <AdminDashboardView
              products={catalog.products}
              categories={catalog.categories}
              banners={catalog.banners}
              videos={catalog.videos}
              campaigns={catalog.campaigns}
              deliveryZones={catalog.deliveryZones}
              customLogo={catalog.customLogo}
              adminUser={adminAuth.adminUser}
              isMasterAdmin={adminAuth.isMasterAdmin}
              onAddProduct={catalog.addProduct}
              onUpdateProduct={catalog.updateProduct}
              onDeleteProduct={catalog.deleteProduct}
              onUpdatePrice={catalog.updatePrice}
              onResetCatalog={catalog.resetToFactory}
              onAddCategory={catalog.addCategory}
              onUpdateCategory={catalog.updateCategory}
              onDeleteCategory={catalog.deleteCategory}
              onAddBanner={catalog.addBanner}
              onUpdateBanner={catalog.updateBanner}
              onDeleteBanner={catalog.deleteBanner}
              onAddVideo={catalog.addVideo}
              onUpdateVideo={catalog.updateVideo}
              onDeleteVideo={catalog.deleteVideo}
              onAddCampaign={catalog.addCampaign}
              onUpdateCampaign={catalog.updateCampaign}
              onDeleteCampaign={catalog.deleteCampaign}
              onAddDeliveryZone={catalog.addDeliveryZone}
              onUpdateDeliveryZone={catalog.updateDeliveryZone}
              onUpdateDeliveryZoneFee={catalog.updateDeliveryZoneFee}
              onDeleteDeliveryZone={catalog.deleteDeliveryZone}
              onToggleDeliveryZoneStatus={catalog.toggleDeliveryZoneStatus}
              onResetDeliveryZones={catalog.resetDeliveryZones}
              onUpdateLogo={catalog.updateLogo}
              onResetLogo={catalog.resetLogo}
              bankDetails={catalog.bankDetails}
              onUpdateBankDetails={catalog.updateBankDetails}
              onResetBankDetails={catalog.resetBankDetails}
              onBackToStore={() => {
                setIsAdminDashboardOpen(false);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              onLogout={() => {
                adminAuth.logout();
                setIsAdminDashboardOpen(false);
              }}
              onSelectProductPreview={(p) => {
                setSelectedProduct(p);
              }}
            />
          </Suspense>
        ) : (
          <>
            {activeTab === 'home' && (
              <HomeView
                products={publicProducts}
                categories={catalog.categories}
                banners={catalog.banners}
                videos={catalog.videos}
                isLoading={catalog.isCatalogLoading}
                loadError={catalog.catalogLoadError}
                onRetryLoad={catalog.retryCatalogSync}
                onSelectProduct={(p) => setSelectedProduct(p)}
                onAddToCart={(p) => cart.addToCart(p, 1)}
                isFavorite={favorites.isFavorite}
                onToggleFavorite={favorites.toggleFavorite}
                onSelectCategory={handleSelectCategoryFromHome}
                onOpenCart={() => setActiveTab('cart')}
                onOpenSearch={() => setActiveTab('search')}
                onOpenAIAssistant={() => setIsAIAssistantOpen(true)}
                onOpenAPKModal={() => setIsAPKModalOpen(true)}
                cartProductIds={cartProductIds}
              />
            )}

            {activeTab === 'categories' && (
              <Suspense fallback={null}>
                <CategoriesView
                  products={publicProducts}
                  categories={catalog.categories}
                  isLoading={catalog.isCatalogLoading}
                  loadError={catalog.catalogLoadError}
                  onRetryLoad={catalog.retryCatalogSync}
                  selectedCategory={selectedCategory}
                  onSelectCategory={setSelectedCategory}
                  onSelectProduct={(p) => setSelectedProduct(p)}
                  onAddToCart={(p) => cart.addToCart(p, 1)}
                  isFavorite={favorites.isFavorite}
                  onToggleFavorite={favorites.toggleFavorite}
                  cartProductIds={cartProductIds}
                />
              </Suspense>
            )}

            {activeTab === 'search' && (
              <Suspense fallback={null}>
                <SearchView
                  products={publicProducts}
                  categories={catalog.categories}
                  isLoading={catalog.isCatalogLoading}
                  loadError={catalog.catalogLoadError}
                  onRetryLoad={catalog.retryCatalogSync}
                  onSelectProduct={(p) => setSelectedProduct(p)}
                  onAddToCart={(p) => cart.addToCart(p, 1)}
                  isFavorite={favorites.isFavorite}
                  onToggleFavorite={favorites.toggleFavorite}
                  cartProductIds={cartProductIds}
                />
              </Suspense>
            )}

            {activeTab === 'cart' && (
              <Suspense fallback={null}>
                <CartView
                  items={cart.items}
                  onUpdateQuantity={cart.updateQuantity}
                  onRemoveItem={cart.removeFromCart}
                  onClearCart={cart.clearCart}
                  selectedZone={cart.selectedZone}
                  onSelectZone={cart.setSelectedZone}
                  subtotal={cart.subtotal}
                  deliveryFee={cart.deliveryFee}
                  total={cart.total}
                  onProceedToCheckout={() => setIsCheckoutOpen(true)}
                  onContinueShopping={() => setActiveTab('home')}
                />
              </Suspense>
            )}

            {activeTab === 'more' && (
              <Suspense fallback={null}>
                <MoreView
                  onSelectProduct={(p) => setSelectedProduct(p)}
                  onAddToCart={(p) => cart.addToCart(p, 1)}
                  favoriteProducts={favorites.favoriteProducts}
                  isFavorite={favorites.isFavorite}
                  onToggleFavorite={favorites.toggleFavorite}
                  cartProductIds={cartProductIds}
                  isAdmin={adminAuth.isAdmin}
                  onOpenAdmin={handleAdminTrigger}
                  onOpenAdminLogin={() => setIsAdminLoginOpen(true)}
                  onOpenAPKModal={() => setIsAPKModalOpen(true)}
                />
              </Suspense>
            )}
          </>
        )}
      </main>

      {/* Floating Action Buttons (visible on store views) */}
      {!isCheckoutOpen && !isAdminDashboardOpen && (
        <div className="fixed right-4 bottom-20 z-30 flex flex-col gap-3 items-end">
          {/* Floating AI Assistant Action */}
          <button
            id="floating-ai-assistant-btn"
            type="button"
            data-magnetic="true"
            onClick={() => setIsAIAssistantOpen(true)}
            className="h-11 px-4 rounded-full bg-gradient-to-r from-[#70375E] via-[#873E70] to-[#E27B88] hover:shadow-[0_8px_25px_rgba(112,55,94,0.35)] active:scale-90 text-white shadow-xl flex items-center gap-2 transition-all group border border-white/30 backdrop-blur-md"
            title="Atendimento Sem Saída Luanda"
            aria-label="Abrir Atendimento da Loja"
          >
            <Headphones className="w-4 h-4 text-amber-300 group-hover:scale-110 transition-transform" />
            <span className="text-xs font-black tracking-tight shadow-xs">Atendimento IA</span>
          </button>

          {/* Floating WhatsApp Action com Pulse VIP e Efeito Magnético */}
          <div className="flex items-center gap-2">
            <span className="hidden md:flex items-center gap-1.5 py-1.5 px-3 bg-white/95 backdrop-blur-md text-emerald-800 text-[11px] font-bold rounded-full shadow-lg border border-emerald-100 pointer-events-none">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span>Atendimento VIP • Luanda</span>
            </span>

            <button
              id="floating-whatsapp-btn"
              type="button"
              data-magnetic="true"
              onClick={handleOpenWhatsAppGeneral}
              className="w-13 h-13 rounded-full bg-gradient-to-tr from-[#20ba5a] to-[#25D366] text-white shadow-2xl flex items-center justify-center transition-transform group animate-whatsapp-vip border-2 border-white/80"
              title="Falar com o atendimento VIP no WhatsApp"
              aria-label="Falar com a loja no WhatsApp"
            >
              <WhatsAppIcon className="w-7 h-7 drop-shadow-sm" />
              <span className="sr-only">WhatsApp VIP</span>
            </button>
          </div>
        </div>
      )}

      {/* Bottom Navigation */}
      <BottomNav
        activeTab={activeTab}
        onSelectTab={(tab) => {
          setIsAdminDashboardOpen(false);
          setActiveTab(tab);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        cartItemCount={cart.totalItems}
      />

      <Suspense fallback={null}>
        {/* Product Detail Modal */}
        {selectedProduct && (
          <ProductDetailModal
            product={selectedProduct}
            onClose={() => setSelectedProduct(null)}
            onAddToCart={(p, qty) => cart.addToCart(p, qty)}
            onBuyNow={handleBuyNow}
            isFavorite={selectedProduct ? favorites.isFavorite(selectedProduct.id) : false}
            onToggleFavorite={favorites.toggleFavorite}
            isAdmin={adminAuth.isAdmin}
            onEditProduct={(p) => {
              setSelectedProduct(null);
              setEditingProduct(p);
              setIsProductFormOpen(true);
            }}
          />
        )}

        {/* Global AI Assistant Modal */}
        {isAIAssistantOpen && (
          <GeneralAIAssistantModal
            isOpen={isAIAssistantOpen}
            onClose={() => setIsAIAssistantOpen(false)}
            products={catalog.products}
            onSelectProduct={(p) => {
              setSelectedProduct(p);
              setIsAIAssistantOpen(false);
            }}
          />
        )}

        {/* Checkout and WhatsApp Modal */}
        {isCheckoutOpen && (
          <CheckoutModal
            isOpen={isCheckoutOpen}
            onClose={() => setIsCheckoutOpen(false)}
            cartItems={cart.items}
            selectedZone={cart.selectedZone}
            onZoneChange={cart.setSelectedZone}
            subtotal={cart.subtotal}
            deliveryFee={cart.deliveryFee}
            total={cart.total}
            bankDetails={catalog.bankDetails}
            onOrderCompleted={() => {
              cart.clearCart();
            }}
          />
        )}

        {/* MODAL: Admin Login Modal (3 Layers + Optional Layer 4 Google Authenticator) */}
        {isAdminLoginOpen && (
          <AdminLoginModal
            isOpen={isAdminLoginOpen}
            onClose={() => setIsAdminLoginOpen(false)}
            loginThreeLayersFn={adminAuth.loginThreeLayers}
            enterAsJuniorFn={adminAuth.enterAsJunior}
            verifyTotpLayerFn={adminAuth.verifyTotpLayer}
            startInitialMasterTotpFn={adminAuth.startInitialMasterTotpSetup}
            confirmInitialMasterTotpFn={adminAuth.confirmInitialMasterTotp}
            onSuccessLogin={() => {
              setIsAdminLoginOpen(false);
              setIsAdminDashboardOpen(true);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        )}

        {/* MODAL: Product Form (Add / Edit) */}
        {isProductFormOpen && (
          <ProductFormModal
            isOpen={isProductFormOpen}
            onClose={() => {
              setIsProductFormOpen(false);
              setEditingProduct(null);
            }}
            productToEdit={editingProduct}
            categories={catalog.categories}
            onSave={(savedProduct) => {
              if (editingProduct) {
                catalog.updateProduct(savedProduct);
              } else {
                catalog.addProduct(savedProduct);
              }
            }}
          />
        )}

        {/* MODAL: Banner Form (Add / Edit) */}
        {isBannerFormOpen && (
          <BannerFormModal
            isOpen={isBannerFormOpen}
            onClose={() => {
              setIsBannerFormOpen(false);
              setEditingBanner(null);
            }}
            bannerToEdit={editingBanner}
            categories={catalog.categories}
            onSave={(savedBanner) => {
              if (editingBanner) {
                catalog.updateBanner(savedBanner);
              } else {
                catalog.addBanner(savedBanner);
              }
            }}
          />
        )}

        {/* MODAL: Video Form (Add / Edit) */}
        {isVideoFormOpen && (
          <VideoFormModal
            key={editingVideo?.id || 'new-video'}
            isOpen={isVideoFormOpen}
            onClose={() => {
              setIsVideoFormOpen(false);
              setEditingVideo(null);
            }}
            videoToEdit={editingVideo}
            products={catalog.products}
            onSave={(savedVideo) => {
              if (editingVideo) {
                catalog.updateVideo(savedVideo);
              } else {
                catalog.addVideo(savedVideo);
              }
            }}
          />
        )}

        {/* MODAL: Rastreio de Pedido em Tempo Real (Link Direto) */}
        {directTrackQuery && (
          <OrderTrackingModal
            orderNumberQuery={directTrackQuery}
            isOpen={Boolean(directTrackQuery)}
            onClose={() => setDirectTrackQuery(null)}
          />
        )}

        {/* MODAL: Instalação PWA & Gerador de APK Android */}
        {isAPKModalOpen && (
          <APKInstallModal
            isOpen={isAPKModalOpen}
            onClose={() => setIsAPKModalOpen(false)}
          />
        )}
      </Suspense>
        </div>
      </LuxuryMotionExperience>
    </FlyingCartProvider>
  );
}
