import React, { useState } from 'react';
import {
  Sparkles,
  ArrowRight,
  Flame,
  ChefHat,
  Speaker,
  Briefcase,
  Layers,
  BookOpen,
  FileText,
  Package,
  Truck,
  ShieldCheck,
  PhoneCall,
  MapPin,
  Phone,
  Megaphone,
  Video,
  Play,
  X,
  Headphones,
} from 'lucide-react';
import {
  TikTokIcon,
  InstagramIcon,
  YouTubeIcon,
  FacebookIcon,
  WhatsAppIcon,
} from '../components/SocialIcons';
import { Product, ProductCategory, CategoryInfo, AdBanner, PromoVideo } from '../types';
import { CATEGORIES } from '../data/catalog';
import { ProductCard } from '../components/ProductCard';
import { CategoryIcon } from '../components/CategoryIcon';
import { PWAInstallBanner } from '../components/PWAInstallBanner';
import { BrandLogo } from '../components/BrandLogo';
import { STORE_CONFIG } from '../config/storeConfig';
import { resolveVideoMedia, getYouTubeThumbnail } from '../lib/productsStore';

interface HomeViewProps {
  products: Product[];
  categories?: CategoryInfo[];
  banners?: AdBanner[];
  videos?: PromoVideo[];
  isLoading?: boolean;
  loadError?: string | null;
  onRetryLoad?: () => void;
  onSelectProduct: (product: Product) => void;
  onAddToCart: (product: Product) => void;
  isFavorite: (id: string) => boolean;
  onToggleFavorite: (id: string) => void;
  onSelectCategory: (categoryId: ProductCategory) => void;
  onOpenCart: () => void;
  onOpenSearch: () => void;
  onOpenAIAssistant?: () => void;
  onOpenAPKModal?: () => void;
  cartProductIds: string[];
}

export const HomeView: React.FC<HomeViewProps> = ({
  products,
  categories,
  banners = [],
  videos = [],
  isLoading = false,
  loadError = null,
  onRetryLoad,
  onSelectProduct,
  onAddToCart,
  isFavorite,
  onToggleFavorite,
  onSelectCategory,
  onOpenSearch,
  onOpenAIAssistant,
  onOpenAPKModal,
  cartProductIds,
}) => {
  const [selectedVideoToPlay, setSelectedVideoToPlay] = useState<PromoVideo | null>(null);
  const [videoFilter, setVideoFilter] = useState<'all' | 'feedback' | 'ali' | 'loja'>('all');
  const [brokenBannerIds, setBrokenBannerIds] = useState<Record<string, boolean>>({});

  const displayedCategories = categories && categories.length > 0 ? categories : CATEGORIES;
  const activeBanners = banners.filter((b) => b.isActive);
  const activeVideos = videos.filter((v) => v.isActive);

  const displayedVideos = activeVideos.filter((v) => {
    if (videoFilter === 'all') return true;
    if (videoFilter === 'feedback') {
      const text = `${v.badge || ''} ${v.title} ${v.description || ''}`.toLowerCase();
      return text.includes('feedback') || text.includes('cliente') || text.includes('depoimento');
    }
    if (videoFilter === 'ali') {
      const text = `${v.badge || ''} ${v.title} ${v.description || ''}`.toLowerCase();
      return text.includes('ali') || text.includes('massa ginga') || text.includes('embaixador');
    }
    if (videoFilter === 'loja') {
      const text = `${v.badge || ''} ${v.title} ${v.description || ''}`.toLowerCase();
      return text.includes('loja') || text.includes('novidade') || text.includes('oferta') || text.includes('apresentação');
    }
    return true;
  });
  const getProductTs = (p: Product) => Date.parse(p.updatedAt || p.createdAt || '') || 0;
  const sortedProducts = [...products]
    .filter((p) => p.status !== 'INATIVO')
    .sort((a, b) => getProductTs(b) - getProductTs(a));

  const promoProducts = sortedProducts.filter((p) => p.isPromo && p.stock > 0).slice(0, 4);
  const featuredCandidates = sortedProducts.filter((p) => p.isFeatured);
  const featuredProducts = (featuredCandidates.length > 0 ? featuredCandidates : sortedProducts).slice(0, 8);
  const popularProducts = sortedProducts.filter((p) => p.isPopular).slice(0, 6);

  const getCategoryIcon = (iconName: string) => {
    switch (iconName) {
      case 'Flame':
        return Flame;
      case 'ChefHat':
        return ChefHat;
      case 'Speaker':
        return Speaker;
      case 'Briefcase':
        return Briefcase;
      case 'Sparkles':
        return Sparkles;
      case 'BookOpen':
        return BookOpen;
      case 'FileText':
        return FileText;
      case 'Package':
        return Package;
      default:
        return Layers;
    }
  };

  return (
    <div id="home-view-container" className="pb-24 max-w-7xl mx-auto px-3 sm:px-6 pt-3 space-y-6">
      {/* PWA Install Banner */}
      <PWAInstallBanner onOpenAPKModal={onOpenAPKModal} />

      {/* Storytelling - Cena 01: Descoberta */}
      <div className="flex items-center justify-between px-1">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-[#E27B88] animate-ping" />
          <span className="text-[10px] font-black uppercase tracking-widest text-[#70375E]/80">
            Cena 01 • Experiência de Descoberta
          </span>
        </div>
        <span className="text-[10px] font-semibold text-gray-600">Luanda • Angola</span>
      </div>

      {/* Main Hero Promotion Banner - Cinematográfico (Rosa Escuro Oficial da Logo) */}
      <div className="relative rounded-3xl overflow-hidden bg-gradient-to-br from-[#8F0A4F] via-[#C20E6D] to-[#6E063C] text-white p-6 sm:p-10 shadow-[0_20px_50px_rgba(194,14,109,0.35)] border border-[#FF5FA8]/35 group">
        {/* Cinematic specular light sweep */}
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/12 to-transparent -translate-x-full animate-shine-sweep pointer-events-none" />

        {/* Background decorative luxury auras matching official logo pink */}
        <div className="absolute -right-12 -bottom-12 w-64 h-64 rounded-full bg-[#FF3C98]/30 blur-3xl pointer-events-none animate-pulse" />
        <div className="absolute right-24 -top-12 w-48 h-48 rounded-full bg-[#E4007F]/35 blur-2xl pointer-events-none" />
        <div className="absolute left-1/4 -bottom-10 w-40 h-40 rounded-full bg-[#FF6FB3]/20 blur-2xl pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center md:justify-between gap-8">
          <div className="max-w-xl space-y-4">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/15 backdrop-blur-md border border-white/25 text-[#FFE0EE] text-[11px] font-black tracking-wider uppercase shadow-sm">
              <Sparkles className="w-3.5 h-3.5 text-[#FFD1E6] animate-spin" />
              <span>Abre, Abre, Abre! • Edição Oficial Luanda</span>
            </div>

            <h1 className="text-3xl sm:text-5xl font-black tracking-tight leading-[1.1] text-white drop-shadow-sm">
              <span className="sr-only">Ali Sem Saída — </span>A Loja Mais Completa de Luanda <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#FFE3F0] to-[#FFB3D6]">na Palma da Sua Mão</span>
            </h1>

            <p className="text-xs sm:text-sm text-white/95 leading-relaxed font-normal">
              Eletrodomésticos, utensílios de cozinha, pequenos eletrónicos, malas, material escolar, escritório e plásticos com entrega expresso em Luanda e finalização direta pelo WhatsApp.
            </p>

            <div className="pt-2 flex flex-wrap gap-3 items-center">
              <button
                id="hero-explore-btn"
                onClick={onOpenSearch}
                data-magnetic="true"
                className="px-6 py-3 rounded-xl bg-white hover:bg-[#FFF0F7] active:scale-95 text-[#9E0B55] font-extrabold text-xs sm:text-sm shadow-lg shadow-black/20 flex items-center gap-2 transition duration-200"
              >
                <span>Explorar Coleções</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <a
                href={`https://wa.me/${STORE_CONFIG.phonePrimary.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(
                  'Olá, Sem Saída! Gostaria de ver as ofertas do dia na loja.'
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                data-magnetic="true"
                className="px-4 py-3 rounded-xl bg-white/18 hover:bg-white/28 active:scale-95 text-white font-bold text-xs sm:text-sm border border-white/30 flex items-center gap-2 transition duration-200 backdrop-blur-md shadow-sm"
              >
                <WhatsAppIcon className="w-4 h-4 shrink-0" />
                <span>WhatsApp VIP</span>
              </a>

              <a
                href={`tel:${STORE_CONFIG.phonePrimary}`}
                data-magnetic="true"
                className="px-4 py-3 rounded-xl bg-black/20 hover:bg-black/30 active:scale-95 text-white font-semibold text-xs sm:text-sm border border-white/25 flex items-center gap-1.5 transition duration-200"
                title="Ligar para a loja: 951 000 202"
              >
                <Phone className="w-4 h-4 text-[#FFD1E6]" />
                <span>951 000 202</span>
              </a>
            </div>

            {/* Quick Hero Social Channel Badges */}
            <div className="pt-2 flex flex-wrap items-center gap-2 text-[11px] text-white/95">
              <span className="text-[10px] text-white/75 font-bold uppercase tracking-wider">Canais Oficiais:</span>
              <a
                href={STORE_CONFIG.tiktokUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="px-2.5 py-1 rounded-lg bg-black/35 hover:bg-black/55 text-white font-semibold flex items-center gap-1.5 transition border border-white/20 text-[11px] shadow-xs"
                title={`TikTok Oficial: ${STORE_CONFIG.tiktok}`}
              >
                <TikTokIcon className="w-3.5 h-3.5" />
                <span>TikTok</span>
              </a>
              <a
                href={STORE_CONFIG.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="px-2.5 py-1 rounded-lg bg-black/35 hover:bg-black/55 text-white font-semibold flex items-center gap-1.5 transition border border-white/20 text-[11px] shadow-xs"
                title={`Instagram Oficial: ${STORE_CONFIG.instagram}`}
              >
                <InstagramIcon className="w-3.5 h-3.5 rounded-xs" />
                <span>Instagram</span>
              </a>
              <a
                href={STORE_CONFIG.youtubeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="px-2.5 py-1 rounded-lg bg-black/35 hover:bg-black/55 text-white font-semibold flex items-center gap-1.5 transition border border-white/20 text-[11px] shadow-xs"
                title="YouTube Oficial: @AliKhatoun13"
              >
                <YouTubeIcon className="w-3.5 h-3.5 rounded-xs" />
                <span>YouTube</span>
              </a>
              <a
                id="hero-facebook-btn"
                href={STORE_CONFIG.facebookUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="px-2.5 py-1 rounded-lg bg-black/35 hover:bg-black/55 text-white font-semibold flex items-center gap-1.5 transition border border-white/20 text-[11px] shadow-xs"
                title="Facebook Oficial: Ali - Sem Saída"
              >
                <FacebookIcon className="w-3.5 h-3.5" />
                <span>Facebook</span>
              </a>
            </div>
          </div>

          {/* Official Brand Logo Emblem Badge with Luxury Glass Backdrop */}
          <div className="flex flex-col items-center justify-center p-5 sm:p-6 rounded-3xl bg-white/12 backdrop-blur-xl border border-white/25 shadow-2xl text-center shrink-0 self-center">
            <BrandLogo size="xl" shape="rounded" withRing withShadow className="bg-white p-1.5 shadow-xl transition-transform duration-300 hover:scale-105" />
            <span className="mt-3 text-xs sm:text-sm font-black tracking-widest uppercase text-[#FFE0EE]">
              Ali - Sem Saída
            </span>
            <span className="text-[10px] sm:text-xs text-white/95 font-medium">Loja Oficial em Luanda</span>
            <div className="mt-2.5 px-3 py-1 rounded-full bg-emerald-500/25 border border-emerald-300/40 text-emerald-100 text-[10px] font-bold flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
              <span>Aberto • Atendimento Imediato</span>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Category Navigation Pills */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-base font-black text-[#222222] tracking-tight">
            Categorias Principais
          </h2>
          <span className="text-xs font-semibold text-[#9E0B55]">{displayedCategories.length} Departamentos</span>
        </div>

        <div className="grid grid-cols-2 xs:grid-cols-3 sm:grid-cols-4 gap-2.5">
          {displayedCategories.map((cat) => {
            const liveCount = products.filter((p) => p.category === cat.id).length;
            return (
              <button
                key={cat.id}
                id={`cat-card-${cat.id}`}
                onClick={() => onSelectCategory(cat.id)}
                className="flex flex-col items-center justify-center p-3 rounded-2xl bg-white border border-gray-100 hover:border-[#E27B88]/50 hover:shadow-md transition-all text-center group active:scale-95"
              >
                <div className="w-10 h-10 rounded-xl bg-[#FAF6F8] group-hover:bg-[#9E0B55] text-[#9E0B55] group-hover:text-white flex items-center justify-center transition-colors mb-2 shadow-2xs">
                  <CategoryIcon name={cat.iconName} className="w-5 h-5 stroke-[2]" />
                </div>
                <span className="text-xs font-bold text-gray-800 group-hover:text-[#9E0B55] line-clamp-1">
                  {cat.name}
                </span>
                <span className="text-[10px] text-gray-600 mt-0.5 font-medium">
                  {liveCount} {liveCount === 1 ? 'produto' : 'produtos'}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* AI Customer Service Banner */}
      <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-r from-[#8F0A4F] via-[#C20E6D] to-[#6E063C] text-white shadow-[0_14px_34px_rgba(194,14,109,0.28)] border border-[#FF5FA8]/30 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-xl bg-white/15 backdrop-blur-xs flex items-center justify-center shrink-0 border border-white/25">
            <Headphones className="w-6 h-6 text-[#FFE0EE] animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-black uppercase tracking-wider bg-white/20 px-2 py-0.5 rounded-full">
                Atendimento Virtual
              </span>
              <span className="text-[10px] text-white/85 font-medium">Compras, Lojas &amp; Entregas</span>
            </div>
            <h3 className="text-sm sm:text-base font-bold text-white mt-0.5">
              Dúvidas sobre encomendas, entregas ou lojas em Luanda?
            </h3>
            <p className="text-xs text-white/90 line-clamp-1">
              Atendimento acolhedor da Sem Saída ou contacto direto com os nossos consultores.
            </p>
          </div>
        </div>
        {onOpenAIAssistant && (
          <button
            type="button"
            onClick={onOpenAIAssistant}
            className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-white text-[#9E0B55] font-bold text-xs hover:bg-[#FFF0F7] active:scale-95 transition shadow-xs flex items-center justify-center gap-1.5 shrink-0"
          >
            <Headphones className="w-3.5 h-3.5 text-[#9E0B55]" />
            <span>Falar com o Atendimento</span>
          </button>
        )}
      </div>

      {/* Storytelling - Cena 02: Desejo (Banners & Campanhas) */}
      {activeBanners.length > 0 && (
        <div className="space-y-3 pt-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-[#ECA172]" />
              <span className="text-[10px] font-black uppercase tracking-widest text-[#9E0B55]/85">
                Cena 02 • Desejo &amp; Campanhas Especiais
              </span>
            </div>
            <span className="text-[10px] font-semibold text-gray-600">Ofertas Oficiais</span>
          </div>

          <div className="flex items-center gap-2">
            <span className="bg-[#9E0B55] text-white p-1.5 rounded-xl shadow-xs">
              <Megaphone className="w-4 h-4 text-[#ECA172]" />
            </span>
            <div>
              <h2 className="text-base sm:text-lg font-black text-[#222222] tracking-tight">
                Publicidades &amp; Campanhas de Alto Impacto
              </h2>
              <p className="text-xs text-gray-600">Destaques promocionais atualizados pela equipa Sem Saída</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {activeBanners.map((banner, idx) => {
              const cleanImageUrl = banner.imageUrl?.trim();
              const hasValidImage = Boolean(cleanImageUrl && !brokenBannerIds[banner.id]);
              const isWideBanner = activeBanners.length % 2 === 1 && idx === 0;
              const gradientClass =
                !banner.bgGradient ||
                /#(70375E|5D2C4E|5A2548|451B38|401633)/i.test(banner.bgGradient)
                  ? 'from-[#8F0A4F] via-[#C20E6D] to-[#6E063C]'
                  : banner.bgGradient;

              return (
                <div
                  key={banner.id}
                  onClick={() => {
                    if (banner.categoryTarget) {
                      onSelectCategory(banner.categoryTarget);
                    } else {
                      onOpenSearch();
                    }
                  }}
                  className={`cursor-pointer rounded-3xl p-5 sm:p-7 text-white bg-gradient-to-r ${gradientClass} shadow-xl hover:shadow-2xl transition-all duration-300 relative overflow-hidden group flex flex-col justify-between ${
                    isWideBanner
                      ? 'md:col-span-2 min-h-[215px] sm:min-h-[250px]'
                      : 'min-h-[200px] sm:min-h-[225px]'
                  } border border-white/15`}
                >
                  {hasValidImage && (
                    <>
                      <img
                        src={cleanImageUrl}
                        alt={banner.title}
                        loading={idx === 0 ? 'eager' : 'lazy'}
                        decoding="async"
                        onError={() =>
                          setBrokenBannerIds((prev) =>
                            prev[banner.id] ? prev : { ...prev, [banner.id]: true }
                          )
                        }
                        className="absolute inset-0 w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-700 pointer-events-none"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/35 to-black/15 pointer-events-none" />
                      <div className="absolute inset-0 bg-gradient-to-r from-black/55 via-black/20 to-transparent pointer-events-none" />
                    </>
                  )}

                  {/* Specular sheen on banner hover */}
                  <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000 pointer-events-none" />

                  <div className="relative z-10 space-y-1.5 max-w-xl">
                    {banner.badgeText && (
                      <span className="text-[10px] font-black uppercase tracking-wider bg-white/20 backdrop-blur-md px-3 py-0.5 rounded-full inline-block border border-white/25 shadow-xs">
                        {banner.badgeText}
                      </span>
                    )}
                    <h3
                      className={`${
                        isWideBanner ? 'text-xl sm:text-2xl' : 'text-lg sm:text-xl'
                      } font-black leading-tight text-white drop-shadow-md`}
                    >
                      {banner.title}
                    </h3>
                    {banner.subtitle && (
                      <p className="text-xs sm:text-sm text-white/95 line-clamp-2 drop-shadow-sm">
                        {banner.subtitle}
                      </p>
                    )}
                  </div>

                  <div className="relative z-10 pt-4 flex items-center justify-between text-xs">
                    <span className="font-extrabold bg-white text-[#9E0B55] px-4 py-1.5 rounded-xl shadow-md group-hover:scale-105 group-hover:bg-[#FAF6F8] transition-all">
                      {banner.buttonText || 'Ver Ofertas'}
                    </span>
                    <div className="w-8 h-8 rounded-full bg-white/20 backdrop-blur-xs flex items-center justify-center group-hover:bg-white/30 transition">
                      <ArrowRight className="w-4 h-4 text-white group-hover:translate-x-0.5 transition" />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Flash Deals / Promoções */}
      {promoProducts.length > 0 && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="bg-[#E27B88] text-white p-1 rounded-lg">
                <Flame className="w-4 h-4 fill-white" />
              </span>
              <div>
                <h2 className="text-base sm:text-lg font-black text-[#222222] tracking-tight">
                  Super Saldos &amp; Promoções
                </h2>
                <p className="text-xs text-gray-600">Descontos especiais com stock limitado</p>
              </div>
            </div>
            <button
              onClick={onOpenSearch}
              className="text-xs font-bold text-[#70375E] hover:underline flex items-center gap-1"
            >
              <span>Ver todas</span>
              <ArrowRight className="w-3 h-3" />
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
            {promoProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onSelect={onSelectProduct}
                onAddToCart={onAddToCart}
                isFavorite={isFavorite(product.id)}
                onToggleFavorite={onToggleFavorite}
                isInCart={cartProductIds.includes(product.id)}
              />
            ))}
          </div>
        </div>
      )}

      {/* Featured Products */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="bg-[#70375E] text-white p-1 rounded-lg">
              <Sparkles className="w-4 h-4" />
            </span>
            <div>
              <h2 className="text-base sm:text-lg font-black text-[#222222] tracking-tight">
                Produtos em Destaque
              </h2>
              <p className="text-xs text-gray-600">Os artigos mais procurados na loja física</p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
          {featuredProducts.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              onSelect={onSelectProduct}
              onAddToCart={onAddToCart}
              isFavorite={isFavorite(product.id)}
              onToggleFavorite={onToggleFavorite}
              isInCart={cartProductIds.includes(product.id)}
            />
          ))}
        </div>
      </div>

      {/* Storytelling - Cena 04: Feedbacks dos Clientes, Embaixador Ali e Vídeos da Loja */}
      {activeVideos.length > 0 && (
        <div className="space-y-3.5 pt-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
              <span className="text-[10px] font-black uppercase tracking-widest text-[#70375E]/80">
                Vídeos Oficiais • Feedbacks &amp; Embaixador Ali
              </span>
            </div>
            <span className="text-[10px] font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
              {activeVideos.length} Vídeos Disponíveis
            </span>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
            <div className="flex items-center gap-2">
              <span className="bg-[#70375E] text-white p-1.5 rounded-xl shadow-xs shrink-0">
                <Video className="w-4 h-4 text-emerald-300" />
              </span>
              <div>
                <h2 className="text-base sm:text-lg font-black text-[#222222] tracking-tight">
                  Feedbacks de Clientes &amp; Ali Sem Saída
                </h2>
                <p className="text-xs text-gray-600">
                  Depoimentos reais, apresentação de produtos e o Ali como embaixador oficial da Massa Ginga
                </p>
              </div>
            </div>

            {/* Filtros Rápidos dos Vídeos */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0 scrollbar-none">
              <button
                type="button"
                onClick={() => setVideoFilter('all')}
                className={`px-3 py-1 rounded-full text-xs font-bold transition whitespace-nowrap ${
                  videoFilter === 'all'
                    ? 'bg-[#70375E] text-white shadow-xs'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                Todos ({activeVideos.length})
              </button>
              <button
                type="button"
                onClick={() => setVideoFilter('feedback')}
                className={`px-3 py-1 rounded-full text-xs font-bold transition whitespace-nowrap ${
                  videoFilter === 'feedback'
                    ? 'bg-[#70375E] text-white shadow-xs'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                Feedbacks de Clientes
              </button>
              <button
                type="button"
                onClick={() => setVideoFilter('ali')}
                className={`px-3 py-1 rounded-full text-xs font-bold transition whitespace-nowrap ${
                  videoFilter === 'ali'
                    ? 'bg-[#70375E] text-white shadow-xs'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                Embaixador Massa Ginga
              </button>
              <button
                type="button"
                onClick={() => setVideoFilter('loja')}
                className={`px-3 py-1 rounded-full text-xs font-bold transition whitespace-nowrap ${
                  videoFilter === 'loja'
                    ? 'bg-[#70375E] text-white shadow-xs'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                Novidades da Loja
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-4 gap-3.5">
            {displayedVideos.map((video) => {
              const videoThumb =
                video.thumbnailUrl ||
                getYouTubeThumbnail(video.videoUrl) ||
                'https://images.unsplash.com/photo-1555421689-491a97ff2040?w=800&q=80';

              return (
                <div
                  key={video.id}
                  onClick={() => setSelectedVideoToPlay(video)}
                  className="group cursor-pointer bg-white rounded-3xl border border-gray-200/80 shadow-xs hover:shadow-md transition overflow-hidden flex flex-col hover:border-[#70375E]/30"
                >
                  <div className="aspect-video relative bg-gray-950 overflow-hidden">
                    {videoThumb ? (
                      <img
                        src={videoThumb}
                        alt={video.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                        loading="lazy"
                      />
                    ) : (
                      <div className="w-full h-full bg-neutral-900 flex items-center justify-center text-white/50">
                        <Video className="w-8 h-8" />
                      </div>
                    )}

                    {/* Badge destacado no topo do vídeo */}
                    {video.badge && (
                      <span className="absolute top-2.5 left-2.5 text-[10px] font-black text-white bg-[#70375E]/90 px-2.5 py-0.5 rounded-lg backdrop-blur-md shadow-xs border border-white/20">
                        {video.badge}
                      </span>
                    )}

                    <div className="absolute inset-0 bg-black/35 group-hover:bg-black/20 transition flex items-center justify-center">
                      <div className="w-12 h-12 rounded-full bg-red-600 text-white flex items-center justify-center shadow-lg group-hover:scale-110 group-hover:bg-red-700 transition">
                        <Play className="w-5 h-5 fill-current ml-0.5" />
                      </div>
                    </div>

                    {video.category && (
                      <span className="absolute bottom-2 left-2 text-[10px] font-bold text-white bg-black/70 px-2 py-0.5 rounded-md backdrop-blur-xs capitalize">
                        {video.category.replace('-', ' ')}
                      </span>
                    )}
                  </div>

                  <div className="p-3.5 flex-1 flex flex-col justify-between space-y-2">
                    <div>
                      <h3 className="font-bold text-gray-900 text-xs sm:text-sm line-clamp-2 group-hover:text-[#70375E] transition leading-snug">
                        {video.title}
                      </h3>
                      {video.description && (
                        <p className="text-[11px] text-gray-500 line-clamp-2 mt-1 leading-relaxed">
                          {video.description}
                        </p>
                      )}
                    </div>
                    <div className="pt-2 text-[11px] font-bold text-[#70375E] flex items-center gap-1">
                      <span>Assistir vídeo</span>
                      <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition" />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Video Playback Modal */}
      {selectedVideoToPlay && (() => {
        const media = resolveVideoMedia(selectedVideoToPlay.videoUrl);
        const iframeSrc =
          media.mode === 'iframe'
            ? media.platform === 'youtube' || media.platform === 'vimeo'
              ? `${media.src}${media.src.includes('?') ? '&' : '?'}autoplay=1`
              : media.src
            : '';

        const actionBtnClass =
          media.platform === 'youtube'
            ? 'bg-red-600 hover:bg-red-700'
            : media.platform === 'tiktok'
            ? 'bg-neutral-800 hover:bg-black border border-white/15'
            : media.platform === 'instagram'
            ? 'bg-pink-600 hover:bg-pink-700'
            : media.platform === 'facebook'
            ? 'bg-blue-600 hover:bg-blue-700'
            : 'bg-[#70375E] hover:bg-[#582749]';

        const renderPlatformIcon = () => {
          if (media.platform === 'youtube') return <YouTubeIcon className="w-4 h-4 rounded-xs" />;
          if (media.platform === 'tiktok') return <TikTokIcon className="w-4 h-4 rounded-xs" />;
          if (media.platform === 'instagram') return <InstagramIcon className="w-4 h-4 rounded-xs" />;
          if (media.platform === 'facebook') return <FacebookIcon className="w-4 h-4 rounded-xs" />;
          return <Play className="w-3.5 h-3.5" />;
        };

        return (
          <div
            id="video-player-modal"
            className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/85 backdrop-blur-xs"
            onClick={() => setSelectedVideoToPlay(null)}
          >
            <div
              className="w-full max-w-2xl bg-neutral-950 rounded-3xl overflow-hidden shadow-2xl border border-white/10"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="p-3 sm:p-4 bg-gradient-to-r from-[#8F0A4F] via-[#C20E6D] to-[#6E063C] text-white flex items-center justify-between">
                <div className="flex items-center gap-2 min-w-0">
                  <Video className="w-4 h-4 text-emerald-300 shrink-0" />
                  <h3 className="font-bold text-xs sm:text-sm truncate">
                    {selectedVideoToPlay.title}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedVideoToPlay(null)}
                  className="p-1 rounded-full bg-white/10 hover:bg-white/20 text-white transition"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="aspect-video bg-black">
                {media.mode === 'iframe' ? (
                  <iframe
                    src={iframeSrc}
                    title={selectedVideoToPlay.title}
                    className="w-full h-full border-0"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                ) : media.mode === 'video' ? (
                  <video
                    src={media.src}
                    controls
                    autoPlay
                    poster={selectedVideoToPlay.thumbnailUrl}
                    className="w-full h-full object-contain"
                  />
                ) : (
                  <div className="w-full h-full relative flex flex-col items-center justify-center text-center p-6 bg-neutral-900">
                    {selectedVideoToPlay.thumbnailUrl && (
                      <img
                        src={selectedVideoToPlay.thumbnailUrl}
                        alt={selectedVideoToPlay.title}
                        className="absolute inset-0 w-full h-full object-cover opacity-30"
                      />
                    )}
                    <div className="relative z-10 space-y-3 max-w-sm">
                      <span className="inline-block px-3 py-1 rounded-full bg-white/15 text-white text-[11px] font-bold">
                        {media.platformLabel}
                      </span>
                      <p className="text-xs text-gray-200">
                        Clique no botão abaixo para assistir este vídeo diretamente na rede oficial.
                      </p>
                      <a
                        href={media.originalUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-white font-bold text-xs shadow-lg transition ${actionBtnClass}`}
                      >
                        {renderPlatformIcon()}
                        <span>{media.actionLabel}</span>
                      </a>
                    </div>
                  </div>
                )}
              </div>

              <div className="p-4 bg-neutral-900 text-white/90 border-t border-white/10 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 flex-wrap">
                    {selectedVideoToPlay.badge && (
                      <span className="text-[11px] font-bold text-white bg-[#70375E] px-2.5 py-0.5 rounded-md border border-pink-400/30">
                        {selectedVideoToPlay.badge}
                      </span>
                    )}
                    {selectedVideoToPlay.category && (
                      <span className="text-[10px] font-bold text-gray-300 bg-white/10 px-2 py-0.5 rounded-md capitalize">
                        {selectedVideoToPlay.category.replace('-', ' ')}
                      </span>
                    )}
                  </div>
                  {media.originalUrl && !media.originalUrl.startsWith('data:video/') && (
                    <a
                      href={media.originalUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-white font-bold text-xs shadow-xs transition ${actionBtnClass}`}
                    >
                      {renderPlatformIcon()}
                      <span>{media.actionLabel}</span>
                    </a>
                  )}
                </div>
                {selectedVideoToPlay.description && (
                  <p className="text-xs text-gray-300 leading-relaxed">
                    {selectedVideoToPlay.description}
                  </p>
                )}
                {media.mode === 'iframe' &&
                  (media.platform === 'tiktok' ||
                    media.platform === 'instagram' ||
                    media.platform === 'facebook') && (
                    <p className="text-[11px] text-gray-400">
                      Se a rede social restringir a reprodução incorporada neste navegador, clique em <strong>{media.actionLabel}</strong>.
                    </p>
                  )}
              </div>
            </div>
          </div>
        );
      })()}

      {/* Storytelling - Cena 03: Confiança & Garantia Absoluta */}
      <div className="space-y-3 pt-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500" />
            <span className="text-[10px] font-black uppercase tracking-widest text-[#70375E]/80">
              Cena 03 • Confiança, Lojas Físicas &amp; Garantia
            </span>
          </div>
          <span className="text-[10px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
            Pagamento Seguro na Entrega
          </span>
        </div>

        {/* Store Location & Service Trust Badges */}
        <div className="bg-gradient-to-br from-[#FAF6F8] to-white rounded-3xl p-6 border border-[#F2E8ED] shadow-sm space-y-4">
          <div className="flex items-center gap-2 text-[#70375E]">
            <MapPin className="w-5 h-5 text-[#E27B88]" />
            <h3 className="font-black text-sm sm:text-base">
              Onde Estamos Localizados em Luanda
            </h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-xs text-gray-700">
            <div className="p-4 bg-white rounded-2xl border border-gray-100 shadow-xs space-y-2.5 hover:shadow-md transition">
              <div>
                <span className="font-extrabold text-[#70375E] block text-sm">LOJA MORRO BENTO (Principal)</span>
                <p className="text-gray-600 mt-0.5">Localizada no Morro Bento, de frente ao Hotel Fleuma.</p>
              </div>
              <div className="flex items-center gap-2 pt-2 border-t border-gray-100">
                <a
                  href={`tel:${STORE_CONFIG.phonePrimary}`}
                  data-magnetic="true"
                  className="px-3 py-1.5 rounded-lg bg-gray-50 hover:bg-gray-100 text-[#70375E] border border-gray-200 font-bold inline-flex items-center gap-1.5 text-[11px] transition active:scale-95"
                  title="Ligar para 951 000 202"
                >
                  <Phone className="w-3.5 h-3.5" />
                  <span>951 000 202</span>
                </a>
                <a
                  href={`https://wa.me/${STORE_CONFIG.phonePrimary.replace(/[^0-9]/g, '')}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-magnetic="true"
                  className="px-3 py-1.5 rounded-lg bg-[#25D366]/15 hover:bg-[#25D366]/25 text-[#075E54] font-bold inline-flex items-center gap-1.5 text-[11px] transition active:scale-95 border border-[#25D366]/20"
                  title="WhatsApp Ali Khatoun"
                >
                  <WhatsAppIcon className="w-3.5 h-3.5 shrink-0" />
                  <span>WhatsApp</span>
                </a>
              </div>
            </div>

            <div className="p-4 bg-white rounded-2xl border border-gray-100 shadow-xs space-y-2.5 hover:shadow-md transition">
              <div>
                <span className="font-extrabold text-[#70375E] block text-sm">SEDE SÃO PAULO</span>
                <p className="text-gray-600 mt-0.5">Rua Cônego Manuel das Neves, Bairro São Paulo.</p>
              </div>
              <div className="flex items-center gap-2 pt-2 border-t border-gray-100">
                <a
                  href={`tel:${STORE_CONFIG.phonePrimary}`}
                  data-magnetic="true"
                  className="px-3 py-1.5 rounded-lg bg-gray-50 hover:bg-gray-100 text-gray-800 border border-gray-200 font-bold inline-flex items-center gap-1.5 text-[11px] transition active:scale-95"
                  title="Ligar para 951 000 202"
                >
                  <Phone className="w-3.5 h-3.5 text-gray-600" />
                  <span>951 000 202</span>
                </a>
                <a
                  href={`https://wa.me/${STORE_CONFIG.phonePrimary.replace(/[^0-9]/g, '')}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-magnetic="true"
                  className="px-3 py-1.5 rounded-lg bg-[#25D366]/15 hover:bg-[#25D366]/25 text-[#075E54] font-bold inline-flex items-center gap-1.5 text-[11px] transition active:scale-95 border border-[#25D366]/20"
                  title="WhatsApp Sem Saída"
                >
                  <WhatsAppIcon className="w-3.5 h-3.5 shrink-0" />
                  <span>WhatsApp</span>
                </a>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2.5 pt-3 border-t border-gray-200/60 text-center">
            <div className="flex flex-col items-center p-2 rounded-xl bg-white/60">
              <Truck className="w-5 h-5 text-[#70375E] mb-1" />
              <span className="text-[11px] font-bold text-gray-900">Entregas em Luanda</span>
              <span className="text-[10px] text-gray-500">Multicaixa ou Dinheiro</span>
            </div>
            <div className="flex flex-col items-center p-2 rounded-xl bg-white/60">
              <ShieldCheck className="w-5 h-5 text-emerald-600 mb-1" />
              <span className="text-[11px] font-bold text-gray-900">Garantia Sem Saída</span>
              <span className="text-[10px] text-gray-500">Teste na Entrega</span>
            </div>
            <div className="flex flex-col items-center p-2 rounded-xl bg-white/60">
              <PhoneCall className="w-5 h-5 text-[#E27B88] mb-1" />
              <span className="text-[11px] font-bold text-gray-900">Apoio VIP Luanda</span>
              <span className="text-[10px] text-gray-500">Atendimento WhatsApp</span>
            </div>
          </div>
        </div>
      </div>

      {/* Storytelling - Cena 05: Conversão & Catálogo Oficial Luanda */}
      {popularProducts.length > 0 && (
        <div className="space-y-3 pt-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-[#70375E]" />
              <span className="text-[10px] font-black uppercase tracking-widest text-[#70375E]/80">
                Mais Procurados em Luanda
              </span>
            </div>
            <span className="text-[10px] font-semibold text-gray-600">Alta Procura</span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
            {popularProducts.map((product) => (
              <ProductCard
                key={`pop-${product.id}`}
                product={product}
                onSelect={onSelectProduct}
                onAddToCart={onAddToCart}
                isFavorite={isFavorite(product.id)}
                onToggleFavorite={onToggleFavorite}
                isInCart={cartProductIds.includes(product.id)}
              />
            ))}
          </div>
        </div>
      )}

      {/* Catálogo Completo — garante que todos os produtos publicados pelo admin apareçam na loja */}
      <div className="space-y-3 pt-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-[#70375E]" />
            <span className="text-[10px] font-black uppercase tracking-widest text-[#70375E]/80">
              Cena 05 • Catálogo Completo da Loja
            </span>
          </div>
          <span className="text-[10px] font-bold text-[#70375E]">
            {sortedProducts.length} {sortedProducts.length === 1 ? 'produto' : 'produtos'}
          </span>
        </div>

        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base sm:text-lg font-black text-[#222222] tracking-tight">
              Todos os Produtos Disponíveis
            </h2>
            <p className="text-xs text-gray-600">
              Ordenados das últimas novidades e atualizações publicadas pela loja
            </p>
          </div>
        </div>

        {sortedProducts.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
            {sortedProducts.map((product) => (
              <ProductCard
                key={`all-${product.id}`}
                product={product}
                onSelect={onSelectProduct}
                onAddToCart={onAddToCart}
                isFavorite={isFavorite(product.id)}
                onToggleFavorite={onToggleFavorite}
                isInCart={cartProductIds.includes(product.id)}
              />
            ))}
          </div>
        ) : loadError ? (
          <div className="py-10 px-4 text-center bg-white rounded-2xl border border-rose-100 space-y-3">
            <p className="text-sm font-bold text-gray-800">{loadError}</p>
            {onRetryLoad && (
              <button
                type="button"
                onClick={onRetryLoad}
                className="px-5 py-2.5 rounded-xl bg-[#70375E] hover:bg-[#5A2548] text-white text-xs font-bold active:scale-95 transition"
              >
                Tentar novamente
              </button>
            )}
          </div>
        ) : isLoading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3" aria-busy="true" aria-label="A carregar produtos">
            {Array.from({ length: 8 }).map((_, idx) => (
              <div
                key={`home-skel-${idx}`}
                className="bg-white rounded-2xl border border-gray-100 overflow-hidden animate-pulse"
              >
                <div className="w-full aspect-square bg-gray-100" />
                <div className="p-3.5 space-y-2">
                  <div className="h-3 w-1/3 bg-gray-100 rounded" />
                  <div className="h-4 w-5/6 bg-gray-100 rounded" />
                  <div className="h-4 w-2/5 bg-gray-100 rounded" />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="py-10 px-4 text-center bg-gray-50 rounded-2xl border border-gray-100 text-xs text-gray-500">
            Nenhum produto disponível no momento.
          </div>
        )}
      </div>
    </div>
  );
};
