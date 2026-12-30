import React, { useState } from 'react';
import {
  Flame,
  ChefHat,
  Speaker,
  Briefcase,
  Layers,
  Sparkles,
  BookOpen,
  FileText,
  Package,
  ArrowLeft,
  Filter,
} from 'lucide-react';
import { CategoryInfo, Product, ProductCategory } from '../types';
import { CATEGORIES } from '../data/catalog';
import { ProductCard } from '../components/ProductCard';
import { CategoryIcon } from '../components/CategoryIcon';

interface CategoriesViewProps {
  products: Product[];
  categories?: CategoryInfo[];
  isLoading?: boolean;
  loadError?: string | null;
  onRetryLoad?: () => void;
  selectedCategory: ProductCategory | null;
  onSelectCategory: (category: ProductCategory | null) => void;
  onSelectProduct: (product: Product) => void;
  onAddToCart: (product: Product) => void;
  isFavorite: (id: string) => boolean;
  onToggleFavorite: (id: string) => void;
  cartProductIds: string[];
}

export const CategoriesView: React.FC<CategoriesViewProps> = ({
  products,
  categories,
  isLoading = false,
  loadError = null,
  onRetryLoad,
  selectedCategory,
  onSelectCategory,
  onSelectProduct,
  onAddToCart,
  isFavorite,
  onToggleFavorite,
  cartProductIds,
}) => {
  const [filterInStockOnly, setFilterInStockOnly] = useState(false);
  const [filterPromoOnly, setFilterPromoOnly] = useState(false);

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

  const displayedCategories = categories && categories.length > 0 ? categories : CATEGORIES;
  const activeCategoryInfo = displayedCategories.find((c) => c.id === selectedCategory);

  const filteredProducts = selectedCategory
    ? products.filter((p) => {
        if (p.category !== selectedCategory) return false;
        if (filterInStockOnly && (p.stock <= 0 || p.status === 'ESGOTADO')) return false;
        if (filterPromoOnly && !p.isPromo) return false;
        return true;
      })
    : [];

  return (
    <div id="categories-view-container" className="pb-24 max-w-7xl mx-auto px-3 sm:px-6 pt-3 space-y-5">
      {selectedCategory && activeCategoryInfo ? (
        /* DETAIL CATEGORY VIEW */
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <button
              onClick={() => onSelectCategory(null)}
              className="p-2 rounded-xl bg-white border border-gray-200 text-gray-700 hover:bg-gray-50 active:scale-95 transition"
              aria-label="Voltar para todas as categorias"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div>
              <h1 className="text-xl sm:text-2xl font-black text-[#222222] tracking-tight">
                {activeCategoryInfo.name}
              </h1>
              <p className="text-xs text-gray-500">{activeCategoryInfo.description}</p>
            </div>
          </div>

          {/* Filters row */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar text-xs">
            <div className="flex items-center gap-1 text-gray-500 font-bold px-2">
              <Filter className="w-3.5 h-3.5" />
              <span>Filtros:</span>
            </div>

            <button
              onClick={() => setFilterInStockOnly(!filterInStockOnly)}
              className={`px-3 py-1.5 rounded-full font-semibold transition shrink-0 ${
                filterInStockOnly
                  ? 'bg-[#70375E] text-white shadow-xs'
                  : 'bg-white border border-gray-200 text-gray-700 hover:bg-gray-50'
              }`}
            >
              Apenas em Stock
            </button>

            <button
              onClick={() => setFilterPromoOnly(!filterPromoOnly)}
              className={`px-3 py-1.5 rounded-full font-semibold transition shrink-0 ${
                filterPromoOnly
                  ? 'bg-[#E27B88] text-white shadow-xs'
                  : 'bg-white border border-gray-200 text-gray-700 hover:bg-gray-50'
              }`}
            >
              Apenas com Desconto
            </button>
          </div>

          {/* Product Grid */}
          {filteredProducts.length > 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
              {filteredProducts.map((product) => (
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
          ) : products.length === 0 && loadError ? (
            <div className="text-center py-12 bg-white rounded-2xl border border-rose-100 p-6 space-y-3">
              <p className="font-bold text-gray-800 text-sm">{loadError}</p>
              {onRetryLoad && (
                <button
                  type="button"
                  onClick={onRetryLoad}
                  className="px-4 py-2 bg-[#70375E] text-white text-xs font-bold rounded-xl"
                >
                  Tentar novamente
                </button>
              )}
            </div>
          ) : products.length === 0 && isLoading ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3" aria-busy="true">
              {Array.from({ length: 4 }).map((_, idx) => (
                <div
                  key={`cat-skel-${idx}`}
                  className="bg-white rounded-2xl border border-gray-100 overflow-hidden animate-pulse"
                >
                  <div className="w-full aspect-square bg-gray-100" />
                  <div className="p-3.5 space-y-2">
                    <div className="h-3 w-1/3 bg-gray-100 rounded" />
                    <div className="h-4 w-5/6 bg-gray-100 rounded" />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12 bg-white rounded-2xl border border-gray-100 p-6 space-y-2">
              <p className="font-bold text-gray-800 text-sm">Nenhum produto encontrado com os filtros selecionados.</p>
              <p className="text-xs text-gray-500">Tente desativar os filtros de stock ou desconto.</p>
              <button
                onClick={() => {
                  setFilterInStockOnly(false);
                  setFilterPromoOnly(false);
                }}
                className="mt-3 px-4 py-2 bg-[#70375E] text-white text-xs font-bold rounded-xl"
              >
                Limpar Filtros
              </button>
            </div>
          )}
        </div>
      ) : (
        /* ALL CATEGORIES LIST VIEW */
        <div className="space-y-4">
          <div>
            <h1 className="text-xl sm:text-2xl font-black text-[#222222] tracking-tight">
              Departamentos da Loja
            </h1>
            <p className="text-xs text-gray-500">
              Escolha uma categoria para navegar no catálogo completo de Luanda
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {displayedCategories.map((cat) => {
              const count = products.filter((p) => p.category === cat.id).length;

              return (
                <button
                  key={cat.id}
                  onClick={() => onSelectCategory(cat.id)}
                  className="flex items-center gap-4 p-4 rounded-2xl bg-white border border-gray-100 hover:border-[#E27B88] shadow-xs hover:shadow-md transition text-left group active:scale-98"
                >
                  <div className="w-14 h-14 rounded-2xl bg-[#FAF6F8] group-hover:bg-[#9E0B55] text-[#9E0B55] group-hover:text-white flex items-center justify-center shrink-0 transition-colors shadow-2xs">
                    <CategoryIcon name={cat.iconName} className="w-7 h-7 stroke-[2]" />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-black text-base text-[#222222] group-hover:text-[#9E0B55] transition-colors">
                      {cat.name}
                    </h3>
                    <p className="text-xs text-gray-500 line-clamp-1 mt-0.5">
                      {cat.description}
                    </p>
                    <span className="inline-block mt-2 text-[11px] font-bold text-[#E27B88]">
                      {products.length === 0 && isLoading ? 'A carregar...' : `${count} artigos disponíveis →`}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
