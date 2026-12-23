import React, { useState, useEffect } from 'react';
import {
  X,
  Heart,
  Share2,
  Check,
  ShoppingBag,
  ShieldCheck,
  Truck,
  Minus,
  Plus,
  Zap,
  ChevronLeft,
  ChevronRight,
  Maximize2,
  Images,
  BookOpen,
  Wrench,
  Sparkles,
  Info,
  AlertCircle,
  Video,
  Edit3,
  Play,
  Headphones,
} from 'lucide-react';
import { WhatsAppIcon } from './SocialIcons';
import { Product } from '../types';
import { formatKwanza, STORE_CONFIG } from '../config/storeConfig';
import { CATEGORY_GUIDANCE } from '../data/productGuidance';
import { ProductAIAssistant } from './ProductAIAssistant';
import { resolveVideoMedia } from '../lib/productsStore';
import { openWhatsAppChat } from '../utils/whatsapp';

type ModalTab = 'detalhes' | 'modo-uso' | 'problemas' | 'ia-assistente' | 'video';

interface ProductDetailModalProps {
  product: Product | null;
  onClose: () => void;
  onAddToCart: (product: Product, quantity: number) => void;
  onBuyNow: (product: Product, quantity: number) => void;
  isFavorite: boolean;
  onToggleFavorite: (productId: string) => void;
  isAdmin?: boolean;
  onEditProduct?: (product: Product) => void;
}

export const ProductDetailModal: React.FC<ProductDetailModalProps> = ({
  product,
  onClose,
  onAddToCart,
  onBuyNow,
  isFavorite,
  onToggleFavorite,
  isAdmin = false,
  onEditProduct,
}) => {
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);
  const [quantity, setQuantity] = useState(1);
  const [copiedLink, setCopiedLink] = useState(false);
  const [activeModalTab, setActiveModalTab] = useState<ModalTab>('detalhes');

  useEffect(() => {
    setSelectedImageIndex(0);
    setQuantity(1);
    setActiveModalTab('detalhes');
    setIsLightboxOpen(false);
  }, [product?.id]);

  if (!product) return null;

  const guidance = CATEGORY_GUIDANCE[product.category] || CATEGORY_GUIDANCE['variedades-utilidades'];
  const usageSteps = product.usageGuide || guidance.defaultUsage;
  const troubleshootingList = product.troubleshootingTips || guidance.defaultTroubleshooting;
  const careList = product.careInstructions || guidance.careInstructions;

  const isOutOfStock = product.stock <= 0 || product.status === 'ESGOTADO';
  const allImages = [product.mainImage, ...(product.gallery || [])]
    .filter((img): img is string => typeof img === 'string' && img.trim().length > 0)
    .filter((img, index, self) => self.indexOf(img) === index);

  const activeImage = allImages[selectedImageIndex] || allImages[0] || '/icon-192.png';

  const handlePrevImage = (e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    setSelectedImageIndex((prev) => (prev > 0 ? prev - 1 : allImages.length - 1));
  };

  const handleNextImage = (e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    setSelectedImageIndex((prev) => (prev < allImages.length - 1 ? prev + 1 : 0));
  };

  const handleShare = async () => {
    const shareData = {
      title: `${product.name} | Sem Saída Angola`,
      text: `Confira ${product.name} por apenas ${formatKwanza(product.currentPrice)} na Loja Sem Saída Luanda!`,
      url: window.location.href,
    };

    if (navigator.share) {
      try {
        await navigator.share(shareData);
      } catch (err) {
        // User cancelled or share failed
      }
    } else {
      // Fallback: Copy URL to clipboard
      try {
        await navigator.clipboard.writeText(window.location.href);
        setCopiedLink(true);
        setTimeout(() => setCopiedLink(false), 2500);
      } catch {
        // clipboard error
      }
    }
  };

  const handleAskOnWhatsApp = () => {
    openWhatsAppChat(
      `Olá, Sem Saída! Gostaria de tirar uma dúvida sobre o produto:\n\n*${product.name}*\nCódigo/SKU: ${product.sku}\nPreço: ${formatKwanza(product.currentPrice)}\n\nPoderiam me confirmar a disponibilidade na loja de Luanda?`
    );
  };

  return (
    <div
      id="product-detail-modal-overlay"
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4 overflow-y-auto animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        id="product-detail-modal-card"
        className="bg-[#FFFFFF] w-full max-w-2xl rounded-t-3xl sm:rounded-3xl shadow-2xl overflow-hidden max-h-[92vh] flex flex-col animate-in slide-in-from-bottom duration-300"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Sticky Header */}
        <div className="sticky top-0 z-20 bg-white/95 backdrop-blur-xs px-4 py-3 border-b border-gray-100 flex items-center justify-between">
          <span className="text-xs font-bold text-gray-500 tracking-wider uppercase truncate max-w-[200px]">
            {product.sku}
          </span>
          <div className="flex items-center gap-2">
            <button
              onClick={() => onToggleFavorite(product.id)}
              className="p-2 rounded-full hover:bg-gray-100 text-gray-500 transition"
              title={isFavorite ? 'Remover dos favoritos' : 'Favoritar'}
            >
              <Heart
                className={`w-5 h-5 ${
                  isFavorite ? 'fill-[#E27B88] text-[#E27B88]' : 'stroke-[2]'
                }`}
              />
            </button>
            <button
              onClick={handleShare}
              className="p-2 rounded-full hover:bg-gray-100 text-gray-500 transition relative"
              title="Partilhar produto"
            >
              <Share2 className="w-5 h-5 stroke-[2]" />
              {copiedLink && (
                <span className="absolute -bottom-7 right-0 bg-gray-900 text-white text-[10px] px-2 py-0.5 rounded shadow whitespace-nowrap">
                  Link copiado!
                </span>
              )}
            </button>
            <button
              onClick={onClose}
              className="p-2 rounded-full hover:bg-gray-100 text-gray-700 transition"
              aria-label="Fechar"
            >
              <X className="w-6 h-6 stroke-[2]" />
            </button>
          </div>
        </div>

        {/* Modal Scrollable Body */}
        <div className="overflow-y-auto p-4 sm:p-6 space-y-5">
          {/* Main Gallery Display */}
          <div className="space-y-3">
            <div className="relative aspect-4/3 w-full bg-gray-50 rounded-2xl overflow-hidden border border-gray-100 group/image">
              <img
                src={activeImage}
                alt={`${product.name} - Imagem ${selectedImageIndex + 1}`}
                referrerPolicy="no-referrer"
                onError={(e) => {
                  const img = e.currentTarget;
                  if (img.dataset.fallbackApplied !== '1') {
                    img.dataset.fallbackApplied = '1';
                    img.src = '/icon-192.png';
                  }
                }}
                className={`w-full h-full object-cover transition-opacity duration-200 cursor-zoom-in ${
                  isOutOfStock ? 'opacity-60 grayscale' : ''
                }`}
                onClick={() => setIsLightboxOpen(true)}
              />

              {/* Discount pill badge */}
              {product.discountPercentage && product.discountPercentage > 0 && (
                <div className="absolute top-3 left-3 z-10 bg-[#E27B88] text-white text-xs font-extrabold px-2.5 py-1 rounded-full shadow-md">
                  Economize {product.discountPercentage}%
                </div>
              )}

              {/* Counter and Fullscreen Zoom action */}
              <div className="absolute top-3 right-3 z-10 flex items-center gap-1.5">
                {allImages.length > 1 && (
                  <span className="bg-black/60 backdrop-blur-xs text-white text-[11px] font-bold px-2.5 py-1 rounded-full shadow-xs flex items-center gap-1">
                    <Images className="w-3 h-3" />
                    <span>{selectedImageIndex + 1} / {allImages.length}</span>
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => setIsLightboxOpen(true)}
                  className="w-8 h-8 rounded-full bg-white/90 hover:bg-white text-gray-700 shadow-sm flex items-center justify-center transition-all active:scale-95"
                  title="Ampliar foto em ecrã inteiro"
                >
                  <Maximize2 className="w-4 h-4" />
                </button>
              </div>

              {/* Navigation Arrows for Multiple Images */}
              {allImages.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={handlePrevImage}
                    className="absolute left-2.5 top-1/2 -translate-y-1/2 z-10 w-9 h-9 rounded-full bg-white/90 hover:bg-white text-gray-800 shadow-md flex items-center justify-center transition-all active:scale-95 opacity-90 sm:opacity-0 group-hover/image:opacity-100"
                    aria-label="Foto anterior"
                  >
                    <ChevronLeft className="w-5 h-5 stroke-[2.5]" />
                  </button>
                  <button
                    type="button"
                    onClick={handleNextImage}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 z-10 w-9 h-9 rounded-full bg-white/90 hover:bg-white text-gray-800 shadow-md flex items-center justify-center transition-all active:scale-95 opacity-90 sm:opacity-0 group-hover/image:opacity-100"
                    aria-label="Próxima foto"
                  >
                    <ChevronRight className="w-5 h-5 stroke-[2.5]" />
                  </button>
                </>
              )}

              {/* Out of Stock overlay */}
              {isOutOfStock && (
                <div className="absolute inset-0 bg-black/40 flex items-center justify-center pointer-events-none">
                  <span className="bg-red-600 text-white font-extrabold text-sm px-4 py-1.5 rounded-full uppercase tracking-wider shadow-lg">
                    Esgotado no Momento
                  </span>
                </div>
              )}
            </div>

            {/* Thumbnail selector with photo counter badges */}
            {allImages.length > 1 && (
              <div className="flex gap-2.5 overflow-x-auto pb-1 no-scrollbar">
                {allImages.map((img, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setSelectedImageIndex(idx)}
                    className={`relative w-16 h-16 rounded-xl overflow-hidden border-2 shrink-0 transition-all cursor-pointer ${
                      selectedImageIndex === idx
                        ? 'border-[#70375E] scale-95 shadow-sm ring-2 ring-[#70375E]/20'
                        : 'border-transparent opacity-65 hover:opacity-100'
                    }`}
                    title={`Ver foto ${idx + 1}`}
                  >
                    <img src={img} alt={`Vista ${idx + 1}`} className="w-full h-full object-cover" />
                    <span className="absolute bottom-0.5 right-0.5 bg-black/60 text-white text-[9px] font-bold px-1 rounded-sm">
                      {idx + 1}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Product Title and Stock Info */}
          <div>
            <div className="flex items-center justify-between gap-2 mb-1.5 flex-wrap">
              <div className="flex items-center gap-2">
                {isOutOfStock ? (
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-red-100 text-red-700">
                    Sem stock disponível
                  </span>
                ) : (
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800">
                    <Check className="w-3.5 h-3.5 mr-1" />
                    Em Stock ({product.stock} unidades disponíveis)
                  </span>
                )}
              </div>

              {isAdmin && onEditProduct && (
                <div className="flex items-center gap-1.5 flex-wrap">
                  <button
                    type="button"
                    onClick={() => onEditProduct(product)}
                    className="px-2.5 py-1 rounded-lg bg-[#70375E]/10 hover:bg-[#70375E]/20 text-[#70375E] text-xs font-bold transition flex items-center gap-1.5"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    <span>Editar Artigo</span>
                  </button>

                  {!product.videoUrl && (
                    <button
                      type="button"
                      onClick={() => onEditProduct(product)}
                      className="px-2.5 py-1 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 text-xs font-bold transition flex items-center gap-1.5 border border-emerald-200"
                      title="Adicionar link de vídeo demonstrativo de utilização"
                    >
                      <Video className="w-3.5 h-3.5" />
                      <span>+ Vídeo de Utilização</span>
                    </button>
                  )}
                </div>
              )}
            </div>

            <h2 className="text-xl sm:text-2xl font-black text-[#222222] tracking-tight leading-snug">
              {product.name}
            </h2>
          </div>

          {/* Price Block */}
          <div className="bg-[#FAF6F8] p-4 rounded-2xl border border-[#F2E8ED] flex items-center justify-between flex-wrap gap-2">
            <div>
              <span className="text-xs text-gray-500 font-medium block">Preço Comercial:</span>
              <div className="flex items-baseline gap-2">
                <span className="text-2xl sm:text-3xl font-black text-[#70375E]">
                  {formatKwanza(product.currentPrice)}
                </span>
                {product.originalPrice > product.currentPrice && (
                  <span className="text-sm text-gray-600 line-through">
                    {formatKwanza(product.originalPrice)}
                  </span>
                )}
              </div>
            </div>

            {/* Quantity Selector */}
            {!isOutOfStock && (
              <div className="flex items-center bg-white border border-gray-200 rounded-xl p-1 shadow-xs">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="w-8 h-8 rounded-lg flex items-center justify-center text-gray-600 hover:bg-gray-100 active:scale-95 transition"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="w-10 text-center font-bold text-sm text-[#222222]">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(product.stock, q + 1))}
                  className="w-8 h-8 rounded-lg flex items-center justify-center text-gray-600 hover:bg-gray-100 active:scale-95 transition"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>

          {/* Tab Navigation Strip */}
          <div className="border-b border-gray-200">
            <div className="flex gap-1 overflow-x-auto no-scrollbar py-1">
              <button
                type="button"
                onClick={() => setActiveModalTab('detalhes')}
                className={`flex items-center gap-1.5 px-3 py-2 text-xs font-bold rounded-xl whitespace-nowrap transition ${
                  activeModalTab === 'detalhes'
                    ? 'bg-[#70375E] text-white shadow-2xs'
                    : 'text-gray-600 hover:bg-gray-100'
                }`}
              >
                <Info className="w-3.5 h-3.5" />
                <span>Detalhes</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveModalTab('modo-uso')}
                className={`flex items-center gap-1.5 px-3 py-2 text-xs font-bold rounded-xl whitespace-nowrap transition ${
                  activeModalTab === 'modo-uso'
                    ? 'bg-[#70375E] text-white shadow-2xs'
                    : 'text-gray-600 hover:bg-gray-100'
                }`}
              >
                <BookOpen className="w-3.5 h-3.5 text-[#E27B88]" />
                <span>Modo de Utilização</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveModalTab('problemas')}
                className={`flex items-center gap-1.5 px-3 py-2 text-xs font-bold rounded-xl whitespace-nowrap transition ${
                  activeModalTab === 'problemas'
                    ? 'bg-[#70375E] text-white shadow-2xs'
                    : 'text-gray-600 hover:bg-gray-100'
                }`}
              >
                <Wrench className="w-3.5 h-3.5 text-amber-600" />
                <span>Resolução de Problemas</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveModalTab('ia-assistente')}
                className={`flex items-center gap-1.5 px-3 py-2 text-xs font-bold rounded-xl whitespace-nowrap transition ${
                  activeModalTab === 'ia-assistente'
                    ? 'bg-gradient-to-r from-[#70375E] to-[#9A4C84] text-white shadow-2xs'
                    : 'bg-[#70375E]/10 text-[#70375E] hover:bg-[#70375E]/20'
                }`}
              >
                <Headphones className="w-3.5 h-3.5 text-amber-300" />
                <span>Atendimento da Loja</span>
              </button>

              {product.videoUrl && (
                <button
                  type="button"
                  onClick={() => setActiveModalTab('video')}
                  className={`flex items-center gap-1.5 px-3 py-2 text-xs font-bold rounded-xl whitespace-nowrap transition ${
                    activeModalTab === 'video'
                      ? 'bg-emerald-700 text-white shadow-2xs'
                      : 'text-emerald-700 bg-emerald-50 hover:bg-emerald-100'
                  }`}
                >
                  <Video className="w-3.5 h-3.5 text-emerald-500" />
                  <span>Vídeo de Utilização</span>
                </button>
              )}
            </div>
          </div>

          {/* TAB 1: DETALHES GERAIS */}
          {activeModalTab === 'detalhes' && (
            <div className="space-y-4 animate-in fade-in duration-150">
              {/* Description */}
              <div>
                <h3 className="text-xs font-bold text-gray-600 uppercase tracking-wider mb-1.5">
                  Descrição do Material
                </h3>
                <p className="text-sm text-gray-700 leading-relaxed">
                  {product.description}
                </p>
              </div>

              {/* Technical Specs / Features */}
              {product.features && product.features.length > 0 && (
                <div>
                  <h3 className="text-xs font-bold text-gray-600 uppercase tracking-wider mb-2">
                    Especificações e Vantagens
                  </h3>
                  <div className="space-y-2">
                    {product.features.map((feat, i) => (
                      <div key={i} className="flex items-start gap-2 text-xs sm:text-sm text-gray-700">
                        <Check className="w-4 h-4 text-[#70375E] shrink-0 mt-0.5 stroke-[2.5]" />
                        <span>{feat}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Quick AI & Usage Teaser Card */}
              <div className="p-3 rounded-2xl bg-gradient-to-br from-[#FAF3F8] to-[#F5EAF3] border border-[#E9D5E8] flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-xl bg-[#70375E] text-white flex items-center justify-center shrink-0">
                    <Sparkles className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-[#70375E]">
                      Precisa de apoio ou informações da loja?
                    </h4>
                    <p className="text-[11px] text-gray-600">
                      Veja o passo a passo de uso ou fale com o nosso atendimento.
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => setActiveModalTab('modo-uso')}
                    className="px-2.5 py-1.5 rounded-lg bg-white border border-[#E3CEE2] hover:bg-[#FAF4F9] text-xs font-bold text-[#70375E] transition"
                  >
                    Ver Como Usar
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveModalTab('ia-assistente')}
                    className="px-2.5 py-1.5 rounded-lg bg-[#70375E] hover:bg-[#5a284a] text-white text-xs font-bold transition flex items-center gap-1 shadow-2xs"
                  >
                    <Headphones className="w-3 h-3 text-amber-300" />
                    <span>Atendimento</span>
                  </button>
                </div>
              </div>

              {/* Store Guarantee and Delivery Notice */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                <div className="flex items-center gap-2.5 p-3 rounded-xl bg-gray-50 border border-gray-100 text-xs text-gray-600">
                  <Truck className="w-4 h-4 text-[#70375E] shrink-0" />
                  <span>Entrega rápida em Luanda com motoboy de confiança</span>
                </div>
                <div className="flex items-center gap-2.5 p-3 rounded-xl bg-gray-50 border border-gray-100 text-xs text-gray-600">
                  <ShieldCheck className="w-4 h-4 text-[#70375E] shrink-0" />
                  <span>Garantia oficial e verificação Sem Saída</span>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: MODO DE UTILIZAÇÃO */}
          {activeModalTab === 'modo-uso' && (
            <div className="space-y-4 animate-in fade-in duration-150">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-xs font-bold text-gray-600 uppercase tracking-wider">
                    Instruções Práticas de Uso
                  </h3>
                  <p className="text-xs text-gray-500">
                    Siga o passo a passo para obter a máxima performance e durabilidade
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveModalTab('ia-assistente')}
                  className="text-xs font-bold text-[#70375E] hover:underline flex items-center gap-1"
                >
                  <Headphones className="w-3 h-3" />
                  <span>Dúvidas sobre encomendas? Fale com o Atendimento</span>
                </button>
              </div>

              {/* Video usage callout if videoUrl exists */}
              {product.videoUrl && (
                <div className="p-3 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0 shadow-xs">
                      <Play className="w-4 h-4 fill-current ml-0.5" />
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-emerald-950">
                        Vídeo Demonstrativo de Utilização Disponível
                      </h4>
                      <p className="text-[11px] text-emerald-800">
                        Assista ao funcionamento prático e montagem do artigo em vídeo.
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveModalTab('video')}
                    className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold whitespace-nowrap transition shadow-xs flex items-center gap-1"
                  >
                    <span>Ver Vídeo</span>
                    <Play className="w-3 h-3 fill-current" />
                  </button>
                </div>
              )}

              {/* Numbered Steps */}
              <div className="space-y-2.5">
                {usageSteps.map((step, idx) => (
                  <div
                    key={idx}
                    className="p-3 rounded-xl bg-gray-50 border border-gray-100 flex items-start gap-3"
                  >
                    <span className="w-6 h-6 rounded-full bg-[#70375E] text-white text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                      {idx + 1}
                    </span>
                    <p className="text-xs sm:text-sm text-gray-800 leading-relaxed font-medium">
                      {step}
                    </p>
                  </div>
                ))}
              </div>

              {/* Angolan Climate & Energy Best Practices */}
              {careList && careList.length > 0 && (
                <div className="p-3 rounded-2xl bg-amber-50/70 border border-amber-200/70 space-y-2">
                  <div className="flex items-center gap-2 text-amber-900 font-bold text-xs">
                    <ShieldCheck className="w-4 h-4 text-amber-700" />
                    <span>Cuidados Especiais e Durabilidade em Luanda</span>
                  </div>
                  <ul className="space-y-1 text-xs text-amber-950">
                    {careList.map((c, i) => (
                      <li key={i} className="flex items-start gap-1.5">
                        <span className="text-amber-600 font-bold">•</span>
                        <span>{c}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}

          {/* TAB 3: RESOLUÇÃO DE PROBLEMAS */}
          {activeModalTab === 'problemas' && (
            <div className="space-y-4 animate-in fade-in duration-150">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-xs font-bold text-gray-600 uppercase tracking-wider">
                    Diagnóstico & Resolução de Falhas
                  </h3>
                  <p className="text-xs text-gray-500">
                    Soluções rápidas para problemas frequentes neste tipo de material
                  </p>
                </div>
              </div>

              <div className="space-y-3">
                {troubleshootingList.map((tip, idx) => (
                  <div
                    key={idx}
                    className="p-3.5 rounded-2xl bg-white border border-gray-200 hover:border-[#70375E]/40 shadow-2xs space-y-2 transition"
                  >
                    <div className="flex items-start gap-2 text-xs sm:text-sm font-bold text-gray-900">
                      <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                      <span>{tip.problem}</span>
                    </div>

                    <div className="pl-6 text-xs text-gray-700 leading-relaxed bg-[#FAF8FA] p-2.5 rounded-xl border border-gray-100">
                      <span className="font-bold text-[#70375E] block mb-1">Como resolver:</span>
                      {tip.solution}
                    </div>
                  </div>
                ))}
              </div>

              {/* Call to Action for AI or WhatsApp */}
              <div className="p-3.5 rounded-2xl bg-gradient-to-br from-[#FAF3F8] to-[#F3E7F1] border border-[#E9D4E8] flex flex-col sm:flex-row items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 text-center sm:text-left">
                  <div className="w-9 h-9 rounded-xl bg-[#70375E] text-white flex items-center justify-center shrink-0">
                    <Sparkles className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-xs sm:text-sm font-bold text-[#70375E]">
                      O seu problema é diferente ou persiste?
                    </h4>
                    <p className="text-[11px] text-gray-600">
                      Fale com o nosso atendimento ou contacte a nossa equipa física no WhatsApp.
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 w-full sm:w-auto">
                  <button
                    type="button"
                    onClick={() => setActiveModalTab('ia-assistente')}
                    className="flex-1 sm:flex-initial px-3 py-2 rounded-xl bg-[#70375E] hover:bg-[#5a284a] text-white text-xs font-bold transition shadow-xs flex items-center justify-center gap-1.5"
                  >
                    <Headphones className="w-3.5 h-3.5" />
                    <span>Atendimento da Loja</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleAskOnWhatsApp}
                    className="flex-1 sm:flex-initial px-3 py-2 rounded-xl bg-[#25D366] hover:bg-[#20ba5a] text-white text-xs font-bold transition flex items-center justify-center gap-1 shadow-xs"
                  >
                    <WhatsAppIcon className="w-3.5 h-3.5" />
                    <span>WhatsApp</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: ASSISTENTE IA */}
          {activeModalTab === 'ia-assistente' && (
            <div className="animate-in fade-in duration-150">
              <ProductAIAssistant product={product} />
            </div>
          )}

          {/* TAB 5: VÍDEO DEMONSTRATIVO */}
          {activeModalTab === 'video' && product.videoUrl && (() => {
            const productMedia = resolveVideoMedia(product.videoUrl);
            return (
              <div className="space-y-3 animate-in fade-in duration-150">
                <div className="flex items-center justify-between gap-2 text-xs font-bold text-gray-700">
                  <div className="flex items-center gap-2">
                    <Video className="w-4 h-4 text-emerald-600" />
                    <span>Vídeo &amp; Demonstração Prática ({productMedia.platformLabel})</span>
                  </div>
                  {productMedia.originalUrl && !productMedia.originalUrl.startsWith('data:video/') && (
                    <a
                      href={productMedia.originalUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[11px] font-bold text-[#70375E] hover:underline"
                    >
                      {productMedia.actionLabel}
                    </a>
                  )}
                </div>

                <div className="aspect-video w-full rounded-2xl overflow-hidden bg-black border border-gray-200 shadow-inner">
                  {productMedia.mode === 'iframe' ? (
                    <iframe
                      src={productMedia.src}
                      title={product.name}
                      className="w-full h-full border-0"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                    />
                  ) : productMedia.mode === 'video' ? (
                    <video
                      src={productMedia.src}
                      controls
                      className="w-full h-full object-contain"
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center text-white gap-3 bg-neutral-900">
                      <span className="text-xs font-bold">{productMedia.platformLabel}</span>
                      <a
                        href={productMedia.originalUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-4 py-2 rounded-xl bg-[#70375E] hover:bg-[#582749] text-white font-bold text-xs inline-flex items-center gap-2 transition"
                      >
                        <Play className="w-3.5 h-3.5" />
                        <span>{productMedia.actionLabel}</span>
                      </a>
                    </div>
                  )}
                </div>

                <p className="text-xs text-gray-500">
                  Demonstração de funcionamento e dicas de utilização deste artigo na Sem Saída.
                </p>
              </div>
            );
          })()}

          {/* WhatsApp Direct Product Inquiry (Always handy) */}
          <button
            type="button"
            onClick={handleAskOnWhatsApp}
            className="w-full py-2.5 px-4 rounded-xl border border-[#25D366]/40 bg-[#25D366]/5 hover:bg-[#25D366]/15 text-[#075E54] text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition"
          >
            <WhatsAppIcon className="w-4 h-4 shrink-0" />
            <span>Falar com a equipa Sem Saída no WhatsApp sobre este produto</span>
          </button>
        </div>

        {/* Modal Sticky Bottom Action Footer */}
        <div className="sticky bottom-0 bg-white border-t border-gray-100 p-3 sm:p-4 flex gap-2.5">
          <button
            type="button"
            disabled={isOutOfStock}
            onClick={() => {
              onAddToCart(product, quantity);
              onClose();
            }}
            className={`flex-1 py-3 px-4 rounded-xl font-bold text-sm flex items-center justify-center gap-2 transition-all ${
              isOutOfStock
                ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
                : 'bg-white border-2 border-[#70375E] text-[#70375E] hover:bg-[#70375E]/5 active:scale-98'
            }`}
          >
            <ShoppingBag className="w-4 h-4" />
            <span>Adicionar</span>
          </button>

          <button
            type="button"
            disabled={isOutOfStock}
            onClick={() => {
              onBuyNow(product, quantity);
              onClose();
            }}
            className={`flex-1 py-3 px-4 rounded-xl font-bold text-sm flex items-center justify-center gap-2 text-white shadow-md transition-all ${
              isOutOfStock
                ? 'bg-gray-300 cursor-not-allowed'
                : 'bg-[#70375E] hover:bg-[#582749] active:scale-98'
            }`}
          >
            <Zap className="w-4 h-4 fill-white" />
            <span>Comprar Já</span>
          </button>
        </div>
      </div>

      {/* Fullscreen HD Lightbox Modal */}
      {isLightboxOpen && (
        <div
          id="product-image-lightbox"
          className="fixed inset-0 z-60 bg-black/95 backdrop-blur-md flex flex-col justify-between p-3 sm:p-6 animate-in fade-in duration-200"
          onClick={() => setIsLightboxOpen(false)}
        >
          {/* Lightbox Top Header */}
          <div
            className="flex items-center justify-between text-white pb-3 border-b border-white/10"
            onClick={(e) => e.stopPropagation()}
          >
            <div>
              <p className="text-xs text-gray-400 font-medium">{product.sku}</p>
              <h4 className="text-sm sm:text-base font-bold text-white truncate max-w-xs sm:max-w-md">
                {product.name}
              </h4>
            </div>

            <div className="flex items-center gap-3">
              <span className="text-xs sm:text-sm font-semibold bg-white/15 px-3 py-1 rounded-full text-white/90">
                {selectedImageIndex + 1} / {allImages.length}
              </span>
              <button
                type="button"
                onClick={() => setIsLightboxOpen(false)}
                className="w-9 h-9 rounded-full bg-white/15 hover:bg-white/30 text-white flex items-center justify-center transition-colors"
                aria-label="Fechar ampliação"
              >
                <X className="w-5 h-5 stroke-[2.5]" />
              </button>
            </div>
          </div>

          {/* Lightbox Main Image Display & Prev/Next Controls */}
          <div
            className="relative flex-1 flex items-center justify-center my-3 sm:my-4 select-none"
            onClick={(e) => e.stopPropagation()}
          >
            {allImages.length > 1 && (
              <button
                type="button"
                onClick={handlePrevImage}
                className="absolute left-2 sm:left-4 z-20 w-11 h-11 rounded-full bg-white/20 hover:bg-white/40 text-white flex items-center justify-center transition-all backdrop-blur-xs active:scale-90"
                aria-label="Foto anterior"
              >
                <ChevronLeft className="w-6 h-6 stroke-[2.5]" />
              </button>
            )}

            <img
              src={activeImage}
              alt={`${product.name} - Vista ampliada ${selectedImageIndex + 1}`}
              referrerPolicy="no-referrer"
              onError={(e) => {
                const img = e.currentTarget;
                if (img.dataset.fallbackApplied !== '1') {
                  img.dataset.fallbackApplied = '1';
                  img.src = '/icon-192.png';
                }
              }}
              className="max-h-[75vh] max-w-full object-contain rounded-lg shadow-2xl transition-all duration-200"
            />

            {allImages.length > 1 && (
              <button
                type="button"
                onClick={handleNextImage}
                className="absolute right-2 sm:right-4 z-20 w-11 h-11 rounded-full bg-white/20 hover:bg-white/40 text-white flex items-center justify-center transition-all backdrop-blur-xs active:scale-90"
                aria-label="Próxima foto"
              >
                <ChevronRight className="w-6 h-6 stroke-[2.5]" />
              </button>
            )}
          </div>

          {/* Lightbox Bottom Thumbnails Strip */}
          {allImages.length > 1 && (
            <div
              className="flex justify-center items-center gap-2 overflow-x-auto pt-2 border-t border-white/10 no-scrollbar"
              onClick={(e) => e.stopPropagation()}
            >
              {allImages.map((img, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setSelectedImageIndex(idx)}
                  className={`relative w-14 h-14 sm:w-16 sm:h-16 rounded-lg overflow-hidden border-2 shrink-0 transition-all ${
                    selectedImageIndex === idx
                      ? 'border-white scale-105 shadow-lg'
                      : 'border-transparent opacity-50 hover:opacity-100'
                  }`}
                >
                  <img src={img} alt={`Miniatura ${idx + 1}`} className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
