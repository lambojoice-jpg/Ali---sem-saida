import React, { useState, useRef, useEffect, useMemo } from 'react';
import { Heart, Plus, Check, Images, Play, Sparkles } from 'lucide-react';
import { Product } from '../types';
import { formatKwanza } from '../config/storeConfig';
import { useFlyingCart } from '../lib/FlyingCartContext';
import { optimizeImageUrl } from '../utils/imageOptimize';

interface ProductCardProps {
  product: Product;
  onSelect: (product: Product) => void;
  onAddToCart: (product: Product) => void;
  isFavorite: boolean;
  onToggleFavorite: (productId: string) => void;
  isInCart?: boolean;
}

const ProductCardInner: React.FC<ProductCardProps> = ({
  product,
  onSelect,
  onAddToCart,
  isFavorite,
  onToggleFavorite,
  isInCart,
}) => {
  const { triggerFlyToCart } = useFlyingCart();
  const cardRef = useRef<HTMLDivElement>(null);
  const shineRef = useRef<HTMLDivElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);
  const addButtonRef = useRef<HTMLButtonElement>(null);

  const [imageLoaded, setImageLoaded] = useState(false);
  const [isHovered, setIsHovered] = useState(false);

  const isOutOfStock = product.stock <= 0 || product.status === 'ESGOTADO';
  const allImages = useMemo(
    () =>
      [product.mainImage, ...(product.gallery || [])]
        .filter((img): img is string => typeof img === 'string' && img.trim().length > 0)
        .filter((img, index, self) => self.indexOf(img) === index),
    [product.mainImage, product.gallery]
  );
  const primaryImage = allImages[0] || '/icon-192.png';
  const secondImage = allImages.length > 1 ? allImages[1] : null;

  useEffect(() => {
    const el = imgRef.current;
    if (el && el.complete && el.naturalWidth > 0) {
      setImageLoaded(true);
    } else {
      setImageLoaded(false);
    }
  }, [primaryImage]);

  // 3D Real Tilt via direct DOM refs (zero React re-renders per pixel moved)
  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (isOutOfStock || e.pointerType !== 'mouse') return;
    if (!isHovered) setIsHovered(true);
    const card = cardRef.current;
    if (!card) return;

    const rect = card.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    const mouseX = e.clientX;
    const mouseY = e.clientY;

    const rotateX = -((mouseY - centerY) / 16);
    const rotateY = (mouseX - centerX) / 16;

    card.style.transform = `perspective(900px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.025, 1.025, 1.025)`;
    card.style.transition = 'transform 0.08s ease-out';

    const shine = shineRef.current;
    if (shine) {
      const xPercent = ((mouseX - rect.left) / rect.width) * 100;
      const yPercent = ((mouseY - rect.top) / rect.height) * 100;
      shine.style.background = `radial-gradient(circle at ${xPercent}% ${yPercent}%, rgba(255, 255, 255, 0.35) 0%, rgba(255, 255, 255, 0) 70%)`;
      shine.style.opacity = '1';
      shine.style.transition = 'opacity 0.2s ease';
    }
  };

  const handlePointerLeave = () => {
    const card = cardRef.current;
    if (card) {
      card.style.transform = 'perspective(900px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)';
      card.style.transition = 'transform 0.5s cubic-bezier(0.16, 1, 0.3, 1)';
    }
    if (isHovered) setIsHovered(false);
    const shine = shineRef.current;
    if (shine) {
      shine.style.opacity = '0';
      shine.style.transition = 'opacity 0.4s ease';
    }
  };

  const handleAddClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (isOutOfStock) return;

    triggerFlyToCart(product.mainImage, addButtonRef.current);
    onAddToCart(product);
  };

  return (
    <div
      ref={cardRef}
      id={`product-card-${product.id}`}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className="group relative bg-[#FFFFFF] rounded-2xl border border-gray-100/90 shadow-[0_2px_12px_rgba(0,0,0,0.03)] hover:shadow-[0_12px_30px_rgba(112,55,94,0.12)] flex flex-col overflow-hidden will-change-transform transform-gpu cursor-pointer"
      data-interactive="true"
    >
      {/* Camada de Reflexo Especular Dinâmico (Shine Overlay) */}
      <div
        ref={shineRef}
        className="absolute inset-0 pointer-events-none z-20 rounded-2xl opacity-0"
      />

      {/* Badges container */}
      <div className="absolute top-2.5 left-2.5 z-10 flex flex-col gap-1 items-start pointer-events-none">
        {isOutOfStock ? (
          <span className="bg-gray-900/90 backdrop-blur-xs text-white text-[10px] font-bold px-2.5 py-0.5 rounded-full uppercase tracking-wider shadow-xs border border-white/10">
            Esgotado
          </span>
        ) : product.discountPercentage && product.discountPercentage > 0 ? (
          <span className="bg-gradient-to-r from-[#E27B88] to-[#d46573] text-white text-[11px] font-extrabold px-2.5 py-0.5 rounded-full shadow-xs flex items-center gap-1 border border-white/20">
            <Sparkles className="w-2.5 h-2.5 text-amber-200" />
            <span>-{product.discountPercentage}%</span>
          </span>
        ) : null}

        {product.isFeatured && !isOutOfStock && (
          <span className="bg-gradient-to-r from-[#70375E] to-[#873e70] text-white text-[9px] font-extrabold px-2.5 py-0.5 rounded-full tracking-wider uppercase shadow-xs border border-white/20">
            Destaque
          </span>
        )}
      </div>

      {/* Favorite button */}
      <button
        id={`fav-btn-${product.id}`}
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onToggleFavorite(product.id);
        }}
        className="absolute top-2.5 right-2.5 z-20 w-8 h-8 rounded-full bg-white/90 backdrop-blur-md flex items-center justify-center text-gray-400 hover:text-[#E27B88] shadow-xs transition-transform active:scale-90 hover:scale-110 border border-white/60"
        aria-label={isFavorite ? 'Remover dos favoritos' : 'Adicionar aos favoritos'}
      >
        <Heart
          className={`w-4 h-4 transition-all duration-200 ${
            isFavorite ? 'fill-[#E27B88] text-[#E27B88] scale-115' : 'stroke-[2]'
          }`}
        />
      </button>

      {/* Clickable Image Container com Efeito Wow de Revelação */}
      <button
        type="button"
        onClick={() => onSelect(product)}
        className="w-full aspect-square bg-gray-50 overflow-hidden relative text-left focus:outline-none cursor-pointer group/img"
      >
        <img
          ref={imgRef}
          src={optimizeImageUrl(primaryImage, 480, 72)}
          alt={product.name}
          loading="lazy"
          decoding="async"
          referrerPolicy="no-referrer"
          onLoad={() => setImageLoaded(true)}
          onError={(e) => {
            const img = e.currentTarget;
            if (img.dataset.fallbackApplied !== '1') {
              img.dataset.fallbackApplied = '1';
              img.src = '/icon-192.png';
            }
            setImageLoaded(true);
          }}
          className={`w-full h-full object-cover group-hover:scale-105 transition-all duration-300 ease-out ${
            imageLoaded ? 'opacity-100' : 'opacity-0'
          } ${isOutOfStock ? 'opacity-60 grayscale' : ''} ${secondImage && isHovered ? 'group-hover:opacity-0' : ''}`}
        />

        {/* Second Image Angle loaded ONLY on desktop hover so mobile saves bandwidth */}
        {secondImage && isHovered && !isOutOfStock && (
          <img
            src={optimizeImageUrl(secondImage, 480, 70)}
            alt={`${product.name} - Detalhe`}
            decoding="async"
            referrerPolicy="no-referrer"
            onError={(e) => {
              e.currentTarget.style.display = 'none';
            }}
            className="absolute inset-0 w-full h-full object-cover opacity-0 group-hover:opacity-100 group-hover:scale-105 transition-all duration-300 ease-out pointer-events-none"
          />
        )}

        {/* Video demonstration badge */}
        {product.videoUrl && (
          <div className="absolute bottom-2 left-2 z-10 bg-black/80 backdrop-blur-md text-emerald-300 text-[10px] font-bold px-2.5 py-0.5 rounded-full flex items-center gap-1 shadow-sm pointer-events-none border border-emerald-400/30">
            <Play className="w-2.5 h-2.5 fill-current" />
            <span>Vídeo de Uso</span>
          </div>
        )}

        {/* Gallery Count Pill Badge */}
        {allImages.length > 1 && (
          <div className="absolute bottom-2 right-2 z-10 bg-black/70 backdrop-blur-md text-white text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1 shadow-xs pointer-events-none border border-white/10">
            <Images className="w-3 h-3 text-white/90" />
            <span>{allImages.length} fotos</span>
          </div>
        )}
      </button>

      {/* Content Container */}
      <div className="p-3.5 flex-1 flex flex-col justify-between relative z-10 bg-white/90 backdrop-blur-xs">
        {/* SKU & Category */}
        <div>
          <div className="flex items-center justify-between text-[11px] text-gray-500 mb-1">
            <span className="truncate">{product.sku}</span>
            {isOutOfStock ? (
              <span className="text-red-500 font-bold">Sem stock</span>
            ) : (
              <span className="text-emerald-700 font-semibold flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                Em stock ({product.stock})
              </span>
            )}
          </div>

          {/* Product Name */}
          <button
            type="button"
            onClick={() => onSelect(product)}
            className="text-left font-bold text-sm text-[#222222] hover:text-[#70375E] line-clamp-2 leading-snug transition-colors focus:outline-none"
          >
            {product.name}
          </button>
        </div>

        {/* Price & Action Row */}
        <div className="mt-3.5 pt-2.5 border-t border-gray-100/90 flex items-center justify-between gap-2">
          <div>
            {product.originalPrice > product.currentPrice && (
              <span className="block text-[11px] text-gray-400 line-through leading-none mb-0.5">
                {formatKwanza(product.originalPrice)}
              </span>
            )}
            <span className="text-sm sm:text-base font-black text-[#70375E] tracking-tight">
              {formatKwanza(product.currentPrice)}
            </span>
          </div>

          {/* Quick Add Button com Microinteração Magnética */}
          <button
            ref={addButtonRef}
            id={`quick-add-${product.id}`}
            type="button"
            disabled={isOutOfStock}
            onClick={handleAddClick}
            data-magnetic="true"
            className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 transition-all ${
              isOutOfStock
                ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                : isInCart
                ? 'bg-emerald-600 text-white shadow-md hover:bg-emerald-700'
                : 'bg-gradient-to-r from-[#70375E] to-[#8E4477] hover:from-[#582749] hover:to-[#743560] active:scale-90 text-white shadow-[0_3px_10px_rgba(112,55,94,0.3)]'
            }`}
            title={
              isOutOfStock
                ? 'Produto esgotado'
                : isInCart
                ? 'Já está no carrinho'
                : 'Adicionar ao carrinho'
            }
          >
            {isInCart ? <Check className="w-4 h-4" /> : <Plus className="w-5 h-5 stroke-[2.5]" />}
          </button>
        </div>
      </div>
    </div>
  );
};

export const ProductCard = React.memo(ProductCardInner);
