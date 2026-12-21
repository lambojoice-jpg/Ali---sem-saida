import { useState, useEffect } from 'react';
import { CartItem, DeliveryZone, Product } from '../types';
import { getStoredDeliveryZones, getStoredProducts, hasStoredProducts } from '../lib/productsStore';

const CART_STORAGE_KEY = 'semsaida_cart_v1';
const ZONE_STORAGE_KEY = 'semsaida_zone_v1';

export function useCart() {
  const [items, setItems] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem(CART_STORAGE_KEY);
      const parsed = saved ? JSON.parse(saved) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });

  const [selectedZone, setSelectedZone] = useState<DeliveryZone>(() => {
    const zones = getStoredDeliveryZones();
    try {
      const saved = localStorage.getItem(ZONE_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        const match = zones.find((z) => z.id === parsed?.id && z.status !== 'INATIVO');
        if (match) return match;
      }
    } catch {
      // fallback default
    }
    const activeFirst = zones.find((z) => z.status !== 'INATIVO') || zones[0];
    return activeFirst;
  });

  // Manter preços, stock, produtos e taxa de entrega atualizados quando o catálogo muda
  useEffect(() => {
    const handleCatalogUpdate = () => {
      const zones = getStoredDeliveryZones();
      setSelectedZone((prev) => {
        const updatedMatch = prev ? zones.find((z) => z.id === prev.id && z.status !== 'INATIVO') : undefined;
        if (updatedMatch) {
          return updatedMatch;
        }
        return zones.find((z) => z.status !== 'INATIVO') || zones[0] || prev;
      });

      const latestProducts = getStoredProducts();
      if (hasStoredProducts()) {
        const byId = new Map(latestProducts.map((p) => [p.id, p]));
        setItems((currentItems) => {
          let changed = false;
          const next: CartItem[] = [];
          for (const item of currentItems) {
            const latest = byId.get(item?.product?.id);
            if (!latest || latest.status === 'INATIVO') {
              changed = true;
              continue;
            }
            const maxStock = Number(latest.stock) || 0;
            const clampedQty = maxStock > 0 ? Math.min(item.quantity, maxStock) : 0;
            if (clampedQty <= 0) {
              changed = true;
              continue;
            }
            if (
              clampedQty !== item.quantity ||
              latest.currentPrice !== item.product.currentPrice ||
              latest.stock !== item.product.stock ||
              latest.name !== item.product.name ||
              latest.mainImage !== item.product.mainImage ||
              latest.status !== item.product.status
            ) {
              changed = true;
              next.push({ product: latest, quantity: clampedQty });
            } else {
              next.push(item);
            }
          }
          return changed ? next : currentItems;
        });
      }
    };

    window.addEventListener('semsaida:catalog_updated', handleCatalogUpdate);
    window.addEventListener('storage', handleCatalogUpdate);
    return () => {
      window.removeEventListener('semsaida:catalog_updated', handleCatalogUpdate);
      window.removeEventListener('storage', handleCatalogUpdate);
    };
  }, []);

  // Salvar no localStorage sempre que o carrinho alterar
  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
    } catch (e) {
      console.warn('Erro ao salvar carrinho no armazenamento local:', e);
    }
  }, [items]);

  // Salvar zona de entrega selecionada
  useEffect(() => {
    if (!selectedZone) return;
    try {
      localStorage.setItem(ZONE_STORAGE_KEY, JSON.stringify(selectedZone));
    } catch (e) {
      console.warn('Erro ao salvar zona de entrega:', e);
    }
  }, [selectedZone]);

  const addToCart = (product: Product, quantity = 1) => {
    const latest = getStoredProducts().find((p) => p.id === product.id) || product;
    if (latest.stock <= 0 || latest.status === 'ESGOTADO' || latest.status === 'INATIVO') {
      return false;
    }

    setItems((currentItems) => {
      const existingIndex = currentItems.findIndex((item) => item.product.id === latest.id);

      if (existingIndex > -1) {
        const updated = [...currentItems];
        const newQty = updated[existingIndex].quantity + quantity;
        updated[existingIndex] = {
          product: latest,
          quantity: Math.min(newQty, latest.stock),
        };
        return updated;
      }

      return [...currentItems, { product: latest, quantity: Math.min(Math.max(1, quantity), latest.stock) }];
    });

    return true;
  };

  const updateQuantity = (productId: string, newQuantity: number) => {
    if (newQuantity <= 0) {
      removeFromCart(productId);
      return;
    }

    const latest = getStoredProducts().find((p) => p.id === productId);
    setItems((currentItems) =>
      currentItems.map((item) => {
        if (item.product.id === productId) {
          const prod = latest || item.product;
          const clampedQty = Math.min(newQuantity, Math.max(0, prod.stock));
          return { product: prod, quantity: clampedQty };
        }
        return item;
      }).filter((item) => item.quantity > 0)
    );
  };

  const removeFromCart = (productId: string) => {
    setItems((currentItems) => currentItems.filter((item) => item.product.id !== productId));
  };

  const clearCart = () => {
    setItems([]);
  };

  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);

  const subtotal = items.reduce(
    (sum, item) => sum + item.product.currentPrice * item.quantity,
    0
  );

  const deliveryFee = items.length > 0 && selectedZone ? selectedZone.fee : 0;
  const total = subtotal + deliveryFee;

  return {
    items,
    addToCart,
    updateQuantity,
    removeFromCart,
    clearCart,
    totalItems,
    subtotal,
    selectedZone,
    setSelectedZone,
    deliveryFee,
    total,
  };
}
