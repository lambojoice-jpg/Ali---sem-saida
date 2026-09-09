import { useState, useEffect } from 'react';
import { Headphones } from 'lucide-react';
import { WhatsAppIcon } from './components/SocialIcons';
import { Product, ProductCategory, AdBanner, PromoVideo, Order } from './types';
import { STORE_CONFIG } from './config/storeConfig';
import { useCart } from './hooks/useCart';
import { useFavorites } from './hooks/useFavorites';
import { useAdminAuth } from './hooks/useAdminAuth';
import { useCatalogManagement } from './hooks/useCatalogManagement';
import { Header } from './components/Header';
import { BottomNav, NavTab } from './components/BottomNav';
import { OfflineBadge } from './components/OfflineBadge';
import { ProductDetailModal } from './components/ProductDetailModal';
import { GeneralAIAssistantModal } from './components/GeneralAIAssistantModal';
import { CheckoutModal } from './views/CheckoutModal';
import { HomeView } from './views/HomeView';
import { CategoriesView } from './views/CategoriesView';
import { SearchView } from './views/SearchView';
import { CartView } from './views/CartView';
import { MoreView } from './views/MoreView';
import { AdminDashboardView } from './views/AdminDashboardView';
import { AdminBar } from './components/admin/AdminBar';
import { AdminLoginModal } from './components/admin/AdminLoginModal';
import { ProductFormModal } from './components/admin/ProductFormModal';
import { BannerFormModal } from './components/admin/BannerFormModal';
import { VideoFormModal } from './components/admin/VideoFormModal';
import { OrderTrackingModal } from './components/OrderTrackingModal';
import { APKInstallModal } from './components/APKInstallModal';
import { getLocalOrders } from './lib/supabase';
import { FlyingCartProvider } from './lib/FlyingCartContext';
import { LuxuryMotionExperience } from './components/luxury/LuxuryMotionExperience';

export default function App() {
  const [activeTab, setActiveTab] = useState<NavTab>('home');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<ProductCategory | null>(null);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [isAIAssistantOpen, setIsAIAssistantOpen] = useState(false);
  const [isAPKModalOpen, setIsAPKModalOpen] = useState(false);
  const [directTrackOrder, setDirectTrackOrder] = useState<Order | null>(null);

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
  const favorites = useFavorites();

  // Listen for direct link access, URL query parameters, and admin keyboard shortcut
  useEffect(() => {
    if (adminAuth.hasDirectLinkAccess || adminAuth.isAdmin) {
      if (typeof window !== 'undefined') {
        const url = new URL(window.location.href);
        if (
          url.searchParams.has('admin') ||
          url.searchParams.has('painel') ||
          url.searchParams.has('adminToken') ||
          window.location.hash === '#admin'
        ) {
          setIsAdminDashboardOpen(true);
        }
      }
    }

    if (typeof window !== 'undefined') {
      const url = new URL(window.location.href);

      // Verificação de link de rastreio exclusivo para o cliente sem login
      const trackParam =
        url.searchParams.get('track') ||
        url.searchParams.get('rastreio') ||
        url.searchParams.get('pedido');

      if (trackParam) {
        const cleanTrack = trackParam.trim();
        const formatted = cleanTrack.startsWith('#') ? cleanTrack : `#${cleanTrack}`;
        const localOrders = getLocalOrders();
        const matched = localOrders.find(
          (o) =>
            o.orderNumber.toUpperCase() === formatted.toUpperCase() ||
            o.orderNumber.replace(/\D/g, '') === cleanTrack.replace(/\D/g, '')
        );

        if (matched) {
          setDirectTrackOrder(matched);
        } else {
          // Constrói pedido virtual caso aberto em outro navegador
          setDirectTrackOrder({
            id: `track_${cleanTrack}`,
            orderNumber: formatted,
            customer: {
              name: 'Cliente Sem Saída',
              phone: '',
              zoneId: 'maianga',
              zoneName: 'Luanda Central',
              address: 'Endereço Registado em Luanda',
              reference: 'Ponto de entrega',
            },
            items: [],
            subtotal: 0,
            deliveryFee: 0,
            total: 0,
            status: 'A_CAMINHO',
            courier: {
              name: 'Estafeta Sem Saída',
              phone: '947 876 304',
              vehicle: 'Mota TVS Apache',
            },
            createdAt: new Date().toISOString(),
          });
        }
      }

      const hasAdminQuery =
        url.searchParams.has('admin') ||
        url.searchParams.has('painel') ||
        url.searchParams.has('adminToken') ||
        window.location.hash === '#admin';

      if (hasAdminQuery) {
        if (adminAuth.isAdmin) {
          setIsAdminDashboardOpen(true);
        } else {
          // Tenta validação imediata se for token
          const token =
            url.searchParams.get('adminToken') ||
            url.searchParams.get('admin') ||
            url.searchParams.get('token');

          if (token && token !== 'true') {
            const res = adminAuth.loginWithDirectToken(token);
            if (res.success) {
              setIsAdminDashboardOpen(true);
              return;
            }
          }
          setIsAdminLoginOpen(true);
        }
      }

      // Shortcut: Ctrl + Shift + A to open admin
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
  }, [adminAuth.hasDirectLinkAccess, adminAuth.isAdmin, adminAuth.loginWithDirectToken]);

  const handleSelectCategoryFromHome = (catId: ProductCategory) => {
    setSelectedCategory(catId);
    setActiveTab('categories');
    setIsAdminDashboardOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenWhatsAppGeneral = () => {
    const text = encodeURIComponent(
      'Olá, Sem Saída! Gostaria de obter informações sobre os produtos e entregas em Luanda.'
    );
    window.open(
      `https://wa.me/${STORE_CONFIG.phonePrimary.replace(/[^0-9]/g, '')}?text=${text}`,
      '_blank'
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
          {/* Offline Status Badge */}
          <OfflineBadge />

      {/* Admin Top Utility Bar (Visible only when logged in as admin) */}
      {adminAuth.isAdmin && (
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

      {/* Main Content Area: Either Admin Dashboard or Store Tabs */}
      <main className="flex-1">
        {isAdminDashboardOpen && adminAuth.isAdmin ? (
          <AdminDashboardView
            products={catalog.products}
            banners={catalog.banners}
            videos={catalog.videos}
            deliveryZones={catalog.deliveryZones}
            customLogo={catalog.customLogo}
            onAddProduct={catalog.addProduct}
            onUpdateProduct={catalog.updateProduct}
            onDeleteProduct={catalog.deleteProduct}
            onUpdatePrice={catalog.updatePrice}
            onResetCatalog={catalog.resetToFactory}
            onAddBanner={catalog.addBanner}
            onUpdateBanner={catalog.updateBanner}
            onDeleteBanner={catalog.deleteBanner}
            onAddVideo={catalog.addVideo}
            onUpdateVideo={catalog.updateVideo}
            onDeleteVideo={catalog.deleteVideo}
            onAddDeliveryZone={catalog.addDeliveryZone}
            onUpdateDeliveryZone={catalog.updateDeliveryZone}
            onUpdateDeliveryZoneFee={catalog.updateDeliveryZoneFee}
            onDeleteDeliveryZone={catalog.deleteDeliveryZone}
            onToggleDeliveryZoneStatus={catalog.toggleDeliveryZoneStatus}
            onResetDeliveryZones={catalog.resetDeliveryZones}
            onUpdateLogo={catalog.updateLogo}
            onResetLogo={catalog.resetLogo}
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
        ) : (
          <>
            {activeTab === 'home' && (
              <HomeView
                products={catalog.products}
                banners={catalog.banners}
                videos={catalog.videos}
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
              <CategoriesView
                products={catalog.products}
                selectedCategory={selectedCategory}
                onSelectCategory={setSelectedCategory}
                onSelectProduct={(p) => setSelectedProduct(p)}
                onAddToCart={(p) => cart.addToCart(p, 1)}
                isFavorite={favorites.isFavorite}
                onToggleFavorite={favorites.toggleFavorite}
                cartProductIds={cartProductIds}
              />
            )}

            {activeTab === 'search' && (
              <SearchView
                products={catalog.products}
                onSelectProduct={(p) => setSelectedProduct(p)}
                onAddToCart={(p) => cart.addToCart(p, 1)}
                isFavorite={favorites.isFavorite}
                onToggleFavorite={favorites.toggleFavorite}
                cartProductIds={cartProductIds}
              />
            )}

            {activeTab === 'cart' && (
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
            )}

            {activeTab === 'more' && (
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

      {/* Product Detail Modal */}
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

      {/* Global AI Assistant Modal */}
      <GeneralAIAssistantModal
        isOpen={isAIAssistantOpen}
        onClose={() => setIsAIAssistantOpen(false)}
        products={catalog.products}
        onSelectProduct={(p) => {
          setSelectedProduct(p);
          setIsAIAssistantOpen(false);
        }}
      />

      {/* Checkout and WhatsApp Modal */}
      <CheckoutModal
        isOpen={isCheckoutOpen}
        onClose={() => setIsCheckoutOpen(false)}
        cartItems={cart.items}
        selectedZone={cart.selectedZone}
        onZoneChange={cart.setSelectedZone}
        subtotal={cart.subtotal}
        deliveryFee={cart.deliveryFee}
        total={cart.total}
        onOrderCompleted={() => {
          cart.clearCart();
        }}
      />

      {/* MODAL: Admin Login Modal */}
      {isAdminLoginOpen && (
        <AdminLoginModal
          isOpen={isAdminLoginOpen}
          onClose={() => setIsAdminLoginOpen(false)}
          loginFn={adminAuth.login}
          loginWithGoogleFn={adminAuth.loginWithGoogle}
          loginWithDirectTokenFn={adminAuth.loginWithDirectToken}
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
          isOpen={isVideoFormOpen}
          onClose={() => {
            setIsVideoFormOpen(false);
            setEditingVideo(null);
          }}
          videoToEdit={editingVideo}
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
      {directTrackOrder && (
        <OrderTrackingModal
          order={directTrackOrder}
          isOpen={Boolean(directTrackOrder)}
          onClose={() => setDirectTrackOrder(null)}
        />
      )}

      {/* MODAL: Instalação PWA & Gerador de APK Android */}
      <APKInstallModal
        isOpen={isAPKModalOpen}
        onClose={() => setIsAPKModalOpen(false)}
      />
        </div>
      </LuxuryMotionExperience>
    </FlyingCartProvider>
  );
}
