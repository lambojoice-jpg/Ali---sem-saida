import React, { useState, useMemo } from 'react';
import { Search as SearchIcon, X, SlidersHorizontal } from 'lucide-react';
import { CategoryInfo, Product, ProductCategory } from '../types';
import { CATEGORIES } from '../data/catalog';
import { ProductCard } from '../components/ProductCard';

interface SearchViewProps {
  products: Product[];
  categories?: CategoryInfo[];
  isLoading?: boolean;
  loadError?: string | null;
  onRetryLoad?: () => void;
  onSelectProduct: (product: Product) => void;
  onAddToCart: (product: Product) => void;
  isFavorite: (id: string) => boolean;
  onToggleFavorite: (id: string) => void;
  cartProductIds: string[];
}

type SortOption = 'recent' | 'price-asc' | 'price-desc' | 'discount';

export const SearchView: React.FC<SearchViewProps> = ({
  products,
  categories,
  isLoading = false,
  loadError = null,
  onRetryLoad,
  onSelectProduct,
  onAddToCart,
  isFavorite,
  onToggleFavorite,
  cartProductIds,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<ProductCategory | 'ALL'>('ALL');
  const [sortBy, setSortBy] = useState<SortOption>('recent');
  const [inStockOnly, setInStockOnly] = useState(false);
  const [promoOnly, setPromoOnly] = useState(false);

  const filteredAndSortedProducts = useMemo(() => {
    const normalize = (v: unknown) =>
      String(v || '')
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '');

    let result = products.filter((item) => {
      if (item.status === 'INATIVO') return false;
      // Search term matching
      if (searchTerm.trim()) {
        const query = normalize(searchTerm.trim());
        const matchesName = normalize(item.name).includes(query);
        const matchesSku = normalize(item.sku).includes(query);
        const matchesDesc = normalize(item.description).includes(query);
        if (!matchesName && !matchesSku && !matchesDesc) return false;
      }

      // Category filter
      if (selectedCategory !== 'ALL' && item.category !== selectedCategory) {
        return false;
      }

      // In Stock filter
      if (inStockOnly && (item.stock <= 0 || item.status === 'ESGOTADO')) {
        return false;
      }

      // Promo filter
      if (promoOnly && !item.isPromo) {
        return false;
      }

      return true;
    });

    // Sorting
    return result.sort((a, b) => {
      if (sortBy === 'price-asc') {
        return a.currentPrice - b.currentPrice;
      }
      if (sortBy === 'price-desc') {
        return b.currentPrice - a.currentPrice;
      }
      if (sortBy === 'discount') {
        return (b.discountPercentage || 0) - (a.discountPercentage || 0);
      }
      // 'recent'
      const tsB = Date.parse(b.updatedAt || b.createdAt || '') || 0;
      const tsA = Date.parse(a.updatedAt || a.createdAt || '') || 0;
      return tsB - tsA;
    });
  }, [products, searchTerm, selectedCategory, sortBy, inStockOnly, promoOnly]);

  const handleClearFilters = () => {
    setSearchTerm('');
    setSelectedCategory('ALL');
    setSortBy('recent');
    setInStockOnly(false);
    setPromoOnly(false);
  };

  return (
    <div id="search-view-container" className="pb-24 max-w-7xl mx-auto px-3 sm:px-6 pt-3 space-y-4">
      {/* Search Input Bar */}
      <div className="relative">
        <input
          id="search-main-input"
          type="search"
          autoFocus
          placeholder="Pesquisar eletrodomésticos, material escolar, escritório, plásticos, malas..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full pl-11 pr-10 py-3 bg-white border border-gray-200 rounded-2xl text-sm text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#70375E] shadow-xs"
        />
        <SearchIcon className="w-5 h-5 text-[#70375E] absolute left-3.5 top-3.5" />
        {searchTerm && (
          <button
            onClick={() => setSearchTerm('')}
            className="absolute right-3.5 top-3.5 text-gray-400 hover:text-gray-700"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Filter and Sort Controls */}
      <div className="space-y-2.5">
        {/* Category Pills Scroller */}
        <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar text-xs">
          <button
            onClick={() => setSelectedCategory('ALL')}
            className={`px-3.5 py-1.5 rounded-xl font-bold whitespace-nowrap transition ${
              selectedCategory === 'ALL'
                ? 'bg-[#70375E] text-white shadow-xs'
                : 'bg-white border border-gray-200 text-gray-700 hover:bg-gray-50'
            }`}
          >
            Todos os Produtos
          </button>

          {(categories && categories.length > 0 ? categories : CATEGORIES).map((cat) => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className={`px-3.5 py-1.5 rounded-xl font-bold whitespace-nowrap transition ${
                selectedCategory === cat.id
                  ? 'bg-[#70375E] text-white shadow-xs'
                  : 'bg-white border border-gray-200 text-gray-700 hover:bg-gray-50'
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>

        {/* Secondary Filters Bar */}
        <div className="flex items-center justify-between gap-2 flex-wrap text-xs">
          <div className="flex items-center gap-2 flex-wrap">
            <button
              onClick={() => setInStockOnly(!inStockOnly)}
              className={`px-3 py-1 rounded-lg font-semibold transition ${
                inStockOnly
                  ? 'bg-emerald-600 text-white'
                  : 'bg-white border border-gray-200 text-gray-700 hover:bg-gray-50'
              }`}
            >
              Disponíveis ({products.filter((p) => p.stock > 0 && p.status !== 'ESGOTADO' && p.status !== 'INATIVO').length})
            </button>

            <button
              onClick={() => setPromoOnly(!promoOnly)}
              className={`px-3 py-1 rounded-lg font-semibold transition ${
                promoOnly
                  ? 'bg-[#E27B88] text-white'
                  : 'bg-white border border-gray-200 text-gray-700 hover:bg-gray-50'
              }`}
            >
              Em Saldo (-X%)
            </button>
          </div>

          {/* Sort Selector */}
          <div className="flex items-center gap-1.5">
            <SlidersHorizontal className="w-3.5 h-3.5 text-gray-500" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="bg-white border border-gray-200 rounded-lg px-2.5 py-1 text-xs font-semibold text-gray-700 focus:outline-none focus:ring-1 focus:ring-[#70375E]"
            >
              <option value="recent">Mais Recentes</option>
              <option value="price-asc">Menor Preço</option>
              <option value="price-desc">Maior Preço</option>
              <option value="discount">Maior Desconto</option>
            </select>
          </div>
        </div>
      </div>

      {/* Results Header */}
      <div className="flex items-center justify-between text-xs text-gray-500 pt-1">
        <span>
          Encontrados <strong>{filteredAndSortedProducts.length}</strong> produtos
        </span>
        {(searchTerm || selectedCategory !== 'ALL' || inStockOnly || promoOnly) && (
          <button
            onClick={handleClearFilters}
            className="text-[#E27B88] font-bold hover:underline"
          >
            Limpar Filtros
          </button>
        )}
      </div>

      {/* Products Grid */}
      {filteredAndSortedProducts.length > 0 ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
          {filteredAndSortedProducts.map((product) => (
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
        <div className="text-center py-12 bg-white rounded-3xl border border-rose-100 p-6 space-y-3">
          <p className="font-bold text-gray-800 text-sm">{loadError}</p>
          {onRetryLoad && (
            <button
              type="button"
              onClick={onRetryLoad}
              className="px-4 py-2 bg-[#70375E] text-white text-xs font-bold rounded-xl active:scale-95 transition"
            >
              Tentar novamente
            </button>
          )}
        </div>
      ) : products.length === 0 && isLoading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3" aria-busy="true">
          {Array.from({ length: 8 }).map((_, idx) => (
            <div
              key={`search-skel-${idx}`}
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
        <div className="text-center py-16 bg-white rounded-3xl border border-gray-100 p-6 space-y-3">
          <div className="w-12 h-12 rounded-full bg-gray-100 text-gray-400 flex items-center justify-center mx-auto">
            <SearchIcon className="w-6 h-6" />
          </div>
          <h3 className="font-bold text-gray-800 text-sm">
            Nenhum resultado para a sua busca
          </h3>
          <p className="text-xs text-gray-500 max-w-sm mx-auto">
            Verifique se a palavra está escrita corretamente ou tente pesquisar termos como fogão, panela, coluna ou mochila.
          </p>
          <button
            onClick={handleClearFilters}
            className="mt-2 px-4 py-2 bg-[#70375E] text-white text-xs font-bold rounded-xl active:scale-95 transition"
          >
            Ver Catálogo Geral
          </button>
        </div>
      )}
    </div>
  );
};
