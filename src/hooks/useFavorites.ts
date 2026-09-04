import { useState, useEffect } from 'react';
import { PRODUCTS_CATALOG } from '../data/catalog';
import { Product } from '../types';

const FAVORITES_STORAGE_KEY = 'semsaida_favorites_v1';

export function useFavorites() {
  const [favoriteIds, setFavoriteIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(FAVORITES_STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(favoriteIds));
    } catch (e) {
      console.warn('Erro ao salvar favoritos:', e);
    }
  }, [favoriteIds]);

  const isFavorite = (productId: string): boolean => {
    return favoriteIds.includes(productId);
  };

  const toggleFavorite = (productId: string) => {
    setFavoriteIds((prev) =>
      prev.includes(productId) ? prev.filter((id) => id !== productId) : [...prev, productId]
    );
  };

  const favoriteProducts: Product[] = PRODUCTS_CATALOG.filter((p) =>
    favoriteIds.includes(p.id)
  );

  return {
    favoriteIds,
    favoriteProducts,
    isFavorite,
    toggleFavorite,
  };
}
