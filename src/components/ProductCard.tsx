import React from 'react';
import { Heart, Plus, Check, Images, Play } from 'lucide-react';
import { Product } from '../types';
import { formatKwanza } from '../config/storeConfig';

interface ProductCardProps {
  product: Product;
  onSelect: (product: Product) => void;
  onAddToCart: (product: Product) => void;
  isFavorite: boolean;
  onToggleFavorite: (productId: string) => void;
  isInCart?: boolean;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  onSelect,
  onAddToCart,
  isFavorite,
  onToggleFavorite,
  isInCart,
}) => {
  const isOutOfStock = product.stock <= 0 || product.status === 'ESGOTADO';
  const allImages = [product.mainImage, ...(product.gallery || [])].filter(
    (img, index, self) => self.indexOf(img) === index
  );
  const secondImage = allImages.length > 1 ? allImages[1] : null;

  return (
    <div
      id={`product-card-${product.id}`}
      className="group relative bg-[#FFFFFF] rounded-2xl border border-gray-100 shadow-xs hover:shadow-md transition-all duration-200 flex flex-col overflow-hidden"
    >
      {/* Badges container */}
      <div className="absolute top-2.5 left-2.5 z-10 flex flex-col gap-1 items-start pointer-events-none">
        {isOutOfStock ? (
          <span className="bg-gray-800 text-white text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider shadow-xs">
            Esgotado
          </span>
        ) : product.discountPercentage && product.discountPercentage > 0 ? (
          <span className="bg-[#E27B88] text-white text-[11px] font-extrabold px-2 py-0.5 rounded-full shadow-xs">
            -{product.discountPercentage}%
          </span>
        ) : null}

        {product.isFeatured && !isOutOfStock && (
          <span className="bg-[#70375E] text-white text-[9px] font-bold px-2 py-0.5 rounded-full tracking-wider uppercase shadow-xs">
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
        className="absolute top-2.5 right-2.5 z-10 w-8 h-8 rounded-full bg-white/90 backdrop-blur-xs flex items-center justify-center text-gray-400 hover:text-[#E27B88] shadow-xs transition-colors active:scale-95"
        aria-label={isFavorite ? 'Remover dos favoritos' : 'Adicionar aos favoritos'}
      >
        <Heart
          className={`w-4 h-4 transition-transform ${
            isFavorite ? 'fill-[#E27B88] text-[#E27B88] scale-110' : 'stroke-[2]'
          }`}
        />
      </button>

      {/* Clickable Image Container */}
      <button
        type="button"
        onClick={() => onSelect(product)}
        className="w-full aspect-square bg-gray-50 overflow-hidden relative text-left focus:outline-none cursor-pointer"
      >
        <img
          src={product.mainImage}
          alt={product.name}
          loading="lazy"
          className={`w-full h-full object-cover group-hover:scale-105 transition-all duration-300 ${
            isOutOfStock ? 'opacity-60 grayscale' : ''
          } ${secondImage ? 'group-hover:opacity-0' : ''}`}
        />

        {/* Second Image Angle on Desktop Hover */}
        {secondImage && !isOutOfStock && (
          <img
            src={secondImage}
            alt={`${product.name} - Detalhe`}
            loading="lazy"
            className="absolute inset-0 w-full h-full object-cover opacity-0 group-hover:opacity-100 group-hover:scale-105 transition-all duration-300 pointer-events-none"
          />
        )}

        {/* Video demonstration badge */}
        {product.videoUrl && (
          <div className="absolute bottom-2 left-2 z-10 bg-black/75 backdrop-blur-xs text-emerald-300 text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1 shadow-xs pointer-events-none border border-emerald-500/30">
            <Play className="w-2.5 h-2.5 fill-current" />
            <span>Vídeo de Uso</span>
          </div>
        )}

        {/* Gallery Count Pill Badge */}
        {allImages.length > 1 && (
          <div className="absolute bottom-2 right-2 z-10 bg-black/65 backdrop-blur-xs text-white text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1 shadow-xs pointer-events-none">
            <Images className="w-3 h-3 text-white/90" />
            <span>{allImages.length} fotos</span>
          </div>
        )}
      </button>

      {/* Content Container */}
      <div className="p-3 flex-1 flex flex-col justify-between">
        {/* SKU & Category */}
        <div>
          <div className="flex items-center justify-between text-[11px] text-gray-500 mb-1">
            <span className="truncate">{product.sku}</span>
            {isOutOfStock ? (
              <span className="text-red-500 font-bold">Sem stock</span>
            ) : (
              <span className="text-emerald-700 font-medium">Em stock ({product.stock})</span>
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
        <div className="mt-3 pt-2 border-t border-gray-50 flex items-center justify-between gap-2">
          <div>
            {product.originalPrice > product.currentPrice && (
              <span className="block text-[11px] text-gray-600 line-through leading-none">
                {formatKwanza(product.originalPrice)}
              </span>
            )}
            <span className="text-sm sm:text-base font-extrabold text-[#70375E] tracking-tight">
              {formatKwanza(product.currentPrice)}
            </span>
          </div>

          {/* Quick Add Button */}
          <button
            id={`quick-add-${product.id}`}
            type="button"
            disabled={isOutOfStock}
            onClick={(e) => {
              e.stopPropagation();
              onAddToCart(product);
            }}
            className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 transition-all ${
              isOutOfStock
                ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                : isInCart
                ? 'bg-emerald-600 text-white shadow-xs hover:bg-emerald-700'
                : 'bg-[#70375E] hover:bg-[#582749] active:scale-95 text-white shadow-xs'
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
