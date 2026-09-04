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
  MessageCircle,
  Facebook,
  Instagram,
  Youtube,
  Music,
  Phone,
  Megaphone,
  Video,
  Play,
  X,
} from 'lucide-react';
import { Product, ProductCategory, AdBanner, PromoVideo } from '../types';
import { CATEGORIES } from '../data/catalog';
import { ProductCard } from '../components/ProductCard';
import { PWAInstallBanner } from '../components/PWAInstallBanner';
import { BrandLogo } from '../components/BrandLogo';
import { STORE_CONFIG } from '../config/storeConfig';
import { getEmbedVideoUrl } from '../lib/productsStore';

interface HomeViewProps {
  products: Product[];
  banners?: AdBanner[];
  videos?: PromoVideo[];
  onSelectProduct: (product: Product) => void;
  onAddToCart: (product: Product) => void;
  isFavorite: (id: string) => boolean;
  onToggleFavorite: (id: string) => void;
  onSelectCategory: (categoryId: ProductCategory) => void;
  onOpenCart: () => void;
  onOpenSearch: () => void;
  onOpenAIAssistant?: () => void;
  cartProductIds: string[];
}

export const HomeView: React.FC<HomeViewProps> = ({
  products,
  banners = [],
  videos = [],
  onSelectProduct,
  onAddToCart,
  isFavorite,
  onToggleFavorite,
  onSelectCategory,
  onOpenSearch,
  onOpenAIAssistant,
  cartProductIds,
}) => {
  const [selectedVideoToPlay, setSelectedVideoToPlay] = useState<PromoVideo | null>(null);

  const activeBanners = banners.filter((b) => b.isActive);
  const activeVideos = videos.filter((v) => v.isActive);
  const promoProducts = products.filter((p) => p.isPromo && p.stock > 0).slice(0, 4);
  const featuredProducts = products.filter((p) => p.isFeatured).slice(0, 6);
  const popularProducts = products.filter((p) => p.isPopular).slice(0, 6);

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
      <PWAInstallBanner />

      {/* Main Hero Promotion Banner */}
      <div className="relative rounded-3xl overflow-hidden bg-gradient-to-r from-[#70375E] via-[#5F2B4E] to-[#4F1E3F] text-white p-5 sm:p-8 shadow-xl border border-[#E27B88]/20">
        {/* Background decorative circles */}
        <div className="absolute -right-10 -bottom-10 w-48 h-48 rounded-full bg-[#E27B88]/20 blur-2xl pointer-events-none" />
        <div className="absolute right-20 -top-10 w-36 h-36 rounded-full bg-[#ECA172]/20 blur-xl pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <div className="max-w-lg space-y-3">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#E27B88]/20 border border-[#E27B88]/40 text-[#ECA172] text-xs font-black tracking-wider uppercase">
              <Sparkles className="w-3.5 h-3.5 text-[#ECA172]" />
              <span>Abre, Abre, Abre! • Preços Especiais</span>
            </div>

            <h1 className="text-2xl sm:text-4xl font-black tracking-tight leading-tight">
              A Loja Mais Completa de Luanda na Palma da Sua Mão
            </h1>

            <p className="text-xs sm:text-sm text-white/80 leading-relaxed">
              Eletrodomésticos, utensílios de cozinha, pequenos eletrónicos, malas, material escolar, escritório e plásticos com entrega em Luanda e finalização direta pelo WhatsApp.
            </p>

            <div className="pt-2 flex flex-wrap gap-2.5 items-center">
              <button
                id="hero-explore-btn"
                onClick={onOpenSearch}
                className="px-5 py-2.5 rounded-xl bg-[#E27B88] hover:bg-[#d86f7c] active:scale-95 text-white font-bold text-xs sm:text-sm shadow-md flex items-center gap-2 transition"
              >
                <span>Explorar Ofertas</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <a
                href={`https://wa.me/${STORE_CONFIG.phonePrimary.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(
                  'Olá, Sem Saída! Gostaria de ver as ofertas do dia na loja.'
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="px-3.5 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 active:scale-95 text-white font-semibold text-xs sm:text-sm border border-white/20 flex items-center gap-1.5 transition"
              >
                <MessageCircle className="w-4 h-4 text-[#25D366]" />
                <span>WhatsApp</span>
              </a>

              <a
                href={`tel:${STORE_CONFIG.phonePrimary}`}
                className="px-3.5 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 active:scale-95 text-white font-semibold text-xs sm:text-sm border border-white/20 flex items-center gap-1.5 transition"
                title="Ligar para a loja: 947 876 304"
              >
                <Phone className="w-4 h-4 text-[#ECA172]" />
                <span>947 876 304</span>
              </a>
            </div>

            {/* Quick Hero Social Channel Badges */}
            <div className="pt-1 flex flex-wrap items-center gap-2 text-[11px] text-white/90">
              <span className="text-[10px] text-white/60 font-bold uppercase tracking-wider">Redes:</span>
              <a
                href={STORE_CONFIG.tiktokUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="px-2.5 py-1 rounded-lg bg-black/30 hover:bg-black/50 text-white font-medium flex items-center gap-1 transition"
                title={`TikTok: ${STORE_CONFIG.tiktok}`}
              >
                <Music className="w-3 h-3 text-[#ECA172]" />
                <span>TikTok</span>
              </a>
              <a
                href={STORE_CONFIG.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="px-2.5 py-1 rounded-lg bg-black/30 hover:bg-black/50 text-white font-medium flex items-center gap-1 transition"
                title={`Instagram: ${STORE_CONFIG.instagram}`}
              >
                <Instagram className="w-3 h-3 text-[#E27B88]" />
                <span>Instagram</span>
              </a>
              <a
                href={STORE_CONFIG.youtubeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="px-2.5 py-1 rounded-lg bg-black/30 hover:bg-black/50 text-white font-medium flex items-center gap-1 transition"
                title="YouTube: @AliKhatoun13"
              >
                <Youtube className="w-3 h-3 text-red-400" />
                <span>YouTube</span>
              </a>
              <a
                id="hero-facebook-btn"
                href={STORE_CONFIG.facebookUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="px-2.5 py-1 rounded-lg bg-black/30 hover:bg-black/50 text-white font-medium flex items-center gap-1 transition"
                title="Facebook: Ali - Sem Saída"
              >
                <Facebook className="w-3 h-3 text-sky-400" />
                <span>Facebook</span>
              </a>
            </div>
          </div>

          {/* Official Brand Logo Emblem Badge */}
          <div className="flex flex-col items-center justify-center p-3.5 sm:p-5 rounded-2xl sm:rounded-3xl bg-white/10 backdrop-blur-sm border border-white/20 shadow-xl text-center shrink-0 self-center">
            <BrandLogo size="xl" shape="rounded" withRing withShadow className="bg-white p-1" />
            <span className="mt-2 text-xs sm:text-sm font-black tracking-wider uppercase text-[#ECA172]">
              Ali - Sem Saída
            </span>
            <span className="text-[10px] sm:text-xs text-white/80 font-medium">Marca Oficial Luanda</span>
          </div>
        </div>
      </div>

      {/* Quick Category Navigation Pills */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-base font-black text-[#222222] tracking-tight">
            Categorias Principais
          </h2>
          <span className="text-xs font-semibold text-[#70375E]">5 Departamentos</span>
        </div>

        <div className="grid grid-cols-2 xs:grid-cols-3 sm:grid-cols-5 gap-2.5">
          {CATEGORIES.map((cat) => {
            const Icon = getCategoryIcon(cat.iconName);
            return (
              <button
                key={cat.id}
                id={`cat-card-${cat.id}`}
                onClick={() => onSelectCategory(cat.id)}
                className="flex flex-col items-center justify-center p-3 rounded-2xl bg-white border border-gray-100 hover:border-[#E27B88]/50 hover:shadow-md transition-all text-center group active:scale-95"
              >
                <div className="w-10 h-10 rounded-xl bg-[#FAF6F8] group-hover:bg-[#70375E] text-[#70375E] group-hover:text-white flex items-center justify-center transition-colors mb-2 shadow-2xs">
                  <Icon className="w-5 h-5 stroke-[2]" />
                </div>
                <span className="text-xs font-bold text-gray-800 group-hover:text-[#70375E] line-clamp-1">
                  {cat.name}
                </span>
                <span className="text-[10px] text-gray-600 mt-0.5 font-medium">
                  {cat.itemCount} produtos
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* AI Assistant Banner */}
      <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-r from-[#70375E] via-[#853f70] to-[#E27B88] text-white shadow-md flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-xl bg-white/15 backdrop-blur-xs flex items-center justify-center shrink-0 border border-white/20">
            <Sparkles className="w-6 h-6 text-amber-300 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-black uppercase tracking-wider bg-white/20 px-2 py-0.5 rounded-full">
                Inteligência Artificial
              </span>
              <span className="text-[10px] text-white/80 font-medium">Uso &amp; Soluções</span>
            </div>
            <h3 className="text-sm sm:text-base font-bold text-white mt-0.5">
              Dúvidas sobre como usar ou resolver problemas nos materiais?
            </h3>
            <p className="text-xs text-white/85 line-clamp-1">
              Consulte guias passo a passo, boas práticas e tire dúvidas com a nossa IA.
            </p>
          </div>
        </div>
        {onOpenAIAssistant && (
          <button
            type="button"
            onClick={onOpenAIAssistant}
            className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-white text-[#70375E] font-bold text-xs hover:bg-gray-100 active:scale-95 transition shadow-xs flex items-center justify-center gap-1.5 shrink-0"
          >
            <Sparkles className="w-3.5 h-3.5 text-[#70375E]" />
            <span>Consultar IA de Materiais</span>
          </button>
        )}
      </div>

      {/* Dynamic Ad Banners (Gestão de Publicidades) */}
      {activeBanners.length > 0 && (
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <span className="bg-[#70375E] text-white p-1 rounded-lg">
              <Megaphone className="w-4 h-4 text-[#ECA172]" />
            </span>
            <div>
              <h2 className="text-base sm:text-lg font-black text-[#222222] tracking-tight">
                Publicidades &amp; Campanhas Especiais
              </h2>
              <p className="text-xs text-gray-600">Destaques promocionais atualizados pela loja</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {activeBanners.map((banner) => (
              <div
                key={banner.id}
                onClick={() => {
                  if (banner.categoryTarget) {
                    onSelectCategory(banner.categoryTarget);
                  } else {
                    onOpenSearch();
                  }
                }}
                className={`cursor-pointer rounded-3xl p-5 text-white bg-gradient-to-r ${
                  banner.bgGradient || 'from-[#70375E] via-[#5A2548] to-[#401633]'
                } shadow-lg hover:shadow-xl transition relative overflow-hidden group flex flex-col justify-between min-h-[140px]`}
              >
                {banner.imageUrl && (
                  <div className="absolute right-0 top-0 bottom-0 w-1/3 opacity-20 group-hover:opacity-30 transition pointer-events-none overflow-hidden">
                    <img
                      src={banner.imageUrl}
                      alt={banner.title}
                      className="w-full h-full object-cover"
                    />
                  </div>
                )}
                <div className="relative z-10 space-y-1">
                  {banner.badgeText && (
                    <span className="text-[10px] font-black uppercase tracking-wider bg-white/20 px-2.5 py-0.5 rounded-full inline-block">
                      {banner.badgeText}
                    </span>
                  )}
                  <h3 className="text-base sm:text-lg font-black leading-tight text-white">
                    {banner.title}
                  </h3>
                  {banner.subtitle && (
                    <p className="text-xs text-white/85 line-clamp-2">{banner.subtitle}</p>
                  )}
                </div>

                <div className="relative z-10 pt-3 flex items-center justify-between text-xs">
                  <span className="font-bold bg-white text-[#70375E] px-3 py-1 rounded-xl shadow-xs group-hover:scale-105 transition">
                    {banner.buttonText || 'Ver Ofertas'}
                  </span>
                  <ArrowRight className="w-4 h-4 text-white group-hover:translate-x-1 transition" />
                </div>
              </div>
            ))}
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

      {/* Dynamic Videos & Reels Demonstrativos */}
      {activeVideos.length > 0 && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="bg-[#70375E] text-white p-1.5 rounded-xl shadow-xs">
                <Video className="w-4 h-4 text-emerald-300" />
              </span>
              <div>
                <h2 className="text-base sm:text-lg font-black text-[#222222] tracking-tight">
                  Vídeos &amp; Demonstrações Práticas
                </h2>
                <p className="text-xs text-gray-600">Veja o funcionamento dos materiais e utilidades da Sem Saída</p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3.5">
            {activeVideos.map((video) => (
              <div
                key={video.id}
                onClick={() => setSelectedVideoToPlay(video)}
                className="group cursor-pointer bg-white rounded-3xl border border-gray-200/80 shadow-xs hover:shadow-md transition overflow-hidden flex flex-col"
              >
                <div className="aspect-video relative bg-gray-900 overflow-hidden">
                  <img
                    src={video.thumbnailUrl || 'https://images.unsplash.com/photo-1555421689-491a97ff2040?w=800&q=80'}
                    alt={video.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                  />
                  <div className="absolute inset-0 bg-black/35 group-hover:bg-black/20 transition flex items-center justify-center">
                    <div className="w-12 h-12 rounded-full bg-white/90 text-[#70375E] flex items-center justify-center shadow-lg group-hover:scale-110 transition">
                      <Play className="w-5 h-5 fill-current ml-0.5" />
                    </div>
                  </div>
                  {video.category && (
                    <span className="absolute bottom-2 left-2 text-[10px] font-bold text-white bg-black/60 px-2 py-0.5 rounded-md backdrop-blur-xs capitalize">
                      {video.category.replace('-', ' ')}
                    </span>
                  )}
                </div>

                <div className="p-3.5 flex-1 flex flex-col justify-between">
                  <div>
                    <h3 className="font-bold text-gray-900 text-xs sm:text-sm line-clamp-2 group-hover:text-[#70375E] transition">
                      {video.title}
                    </h3>
                    {video.description && (
                      <p className="text-[11px] text-gray-500 line-clamp-2 mt-1">
                        {video.description}
                      </p>
                    )}
                  </div>
                  <div className="pt-2 text-[11px] font-bold text-[#70375E] flex items-center gap-1">
                    <span>Assistir demonstração</span>
                    <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Video Playback Modal */}
      {selectedVideoToPlay && (
        <div
          id="video-player-modal"
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/85 backdrop-blur-xs"
          onClick={() => setSelectedVideoToPlay(null)}
        >
          <div
            className="w-full max-w-2xl bg-black rounded-3xl overflow-hidden shadow-2xl border border-white/10"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-3 sm:p-4 bg-[#70375E] text-white flex items-center justify-between">
              <div className="flex items-center gap-2 min-w-0">
                <Video className="w-4 h-4 text-emerald-300 shrink-0" />
                <h3 className="font-bold text-xs sm:text-sm truncate">
                  {selectedVideoToPlay.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedVideoToPlay(null)}
                className="p-1 rounded-full bg-white/10 hover:bg-white/20 text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="aspect-video bg-black">
              {getEmbedVideoUrl(selectedVideoToPlay.videoUrl) &&
              getEmbedVideoUrl(selectedVideoToPlay.videoUrl)!.includes('youtube.com/embed') ? (
                <iframe
                  src={`${getEmbedVideoUrl(selectedVideoToPlay.videoUrl)}?autoplay=1`}
                  title={selectedVideoToPlay.title}
                  className="w-full h-full border-0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              ) : (
                <video
                  src={selectedVideoToPlay.videoUrl}
                  controls
                  autoPlay
                  className="w-full h-full object-contain"
                />
              )}
            </div>

            {selectedVideoToPlay.description && (
              <div className="p-4 bg-neutral-900 text-white/90 text-xs">
                <p>{selectedVideoToPlay.description}</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Store Location & Service Trust Badges */}
      <div className="bg-[#FAF6F8] rounded-3xl p-5 border border-[#F2E8ED] space-y-4">
        <div className="flex items-center gap-2 text-[#70375E]">
          <MapPin className="w-5 h-5" />
          <h3 className="font-black text-sm sm:text-base">
            Onde Estamos Localizados em Luanda
          </h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-gray-700">
          <div className="p-3.5 bg-white rounded-2xl border border-gray-100 space-y-2">
            <div>
              <span className="font-extrabold text-[#70375E] block">LOJA MORRO BENTO (Principal)</span>
              <p className="text-gray-600">Localizada no Morro Bento, de frente ao Hotel Fleuma.</p>
            </div>
            <div className="flex items-center gap-2 pt-1 border-t border-gray-100">
              <a
                href={`tel:${STORE_CONFIG.phonePrimary}`}
                className="px-2.5 py-1.5 rounded-lg bg-gray-50 hover:bg-gray-100 text-[#70375E] border border-gray-200 font-bold inline-flex items-center gap-1 text-[11px] transition active:scale-95"
                title="Ligar para 947 876 304"
              >
                <Phone className="w-3 h-3" />
                <span>947 876 304</span>
              </a>
              <a
                href={`https://wa.me/${STORE_CONFIG.phonePrimary.replace(/[^0-9]/g, '')}`}
                target="_blank"
                rel="noopener noreferrer"
                className="px-2.5 py-1.5 rounded-lg bg-[#25D366]/10 hover:bg-[#25D366]/20 text-[#075E54] font-bold inline-flex items-center gap-1 text-[11px] transition active:scale-95"
                title="WhatsApp Ali Khatoun"
              >
                <MessageCircle className="w-3 h-3 text-[#25D366]" />
                <span>WhatsApp</span>
              </a>
            </div>
          </div>

          <div className="p-3.5 bg-white rounded-2xl border border-gray-100 space-y-2">
            <div>
              <span className="font-extrabold text-[#70375E] block">SEDE SÃO PAULO</span>
              <p className="text-gray-600">Rua Cônego Manuel das Neves, Bairro São Paulo.</p>
            </div>
            <div className="flex items-center gap-2 pt-1 border-t border-gray-100">
              <a
                href={`tel:${STORE_CONFIG.phoneSecondary}`}
                className="px-2.5 py-1.5 rounded-lg bg-gray-50 hover:bg-gray-100 text-gray-800 border border-gray-200 font-bold inline-flex items-center gap-1 text-[11px] transition active:scale-95"
                title="Ligar para 947 495 751"
              >
                <Phone className="w-3 h-3 text-gray-600" />
                <span>947 495 751</span>
              </a>
              <a
                href={`https://wa.me/${STORE_CONFIG.phoneSecondary.replace(/[^0-9]/g, '')}`}
                target="_blank"
                rel="noopener noreferrer"
                className="px-2.5 py-1.5 rounded-lg bg-[#25D366]/10 hover:bg-[#25D366]/20 text-[#075E54] font-bold inline-flex items-center gap-1 text-[11px] transition active:scale-95"
                title="WhatsApp Joselito Belo"
              >
                <MessageCircle className="w-3 h-3 text-[#25D366]" />
                <span>WhatsApp</span>
              </a>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2 pt-2 border-t border-gray-200/60 text-center">
          <div className="flex flex-col items-center">
            <Truck className="w-5 h-5 text-[#70375E] mb-1" />
            <span className="text-[11px] font-bold text-gray-800">Entregas em Luanda</span>
            <span className="text-[10px] text-gray-600">Motoboy expresso</span>
          </div>
          <div className="flex flex-col items-center">
            <ShieldCheck className="w-5 h-5 text-[#70375E] mb-1" />
            <span className="text-[11px] font-bold text-gray-800">Garantia Sem Saída</span>
            <span className="text-[10px] text-gray-600">Produtos testados</span>
          </div>
          <div className="flex flex-col items-center">
            <PhoneCall className="w-5 h-5 text-[#70375E] mb-1" />
            <span className="text-[11px] font-bold text-gray-800">Apoio WhatsApp</span>
            <span className="text-[10px] text-gray-600">Resposta rápida</span>
          </div>
        </div>
      </div>

      {/* Popular Products */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base sm:text-lg font-black text-[#222222] tracking-tight">
              Novidades e Populares
            </h2>
            <p className="text-xs text-gray-600">Equipamentos e utilidades que acabaram de chegar</p>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
          {popularProducts.map((product) => (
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
    </div>
  );
};
