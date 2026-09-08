import { useState, useEffect } from 'react';
import { CartItem, DeliveryZone, Product } from '../types';
import { getStoredDeliveryZones } from '../lib/productsStore';

const CART_STORAGE_KEY = 'semsaida_cart_v1';
const ZONE_STORAGE_KEY = 'semsaida_zone_v1';

export function useCart() {
  const [items, setItems] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem(CART_STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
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
        const match = zones.find((z) => z.id === parsed.id && z.status !== 'INATIVO');
        if (match) return match;
      }
    } catch {
      // fallback default
    }
    const activeFirst = zones.find((z) => z.status !== 'INATIVO') || zones[0];
    return activeFirst;
  });

  // Manter a taxa atualizada se o administrador alterar no painel de controlo
  useEffect(() => {
    const handleCatalogUpdate = () => {
      const zones = getStoredDeliveryZones();
      setSelectedZone((prev) => {
        const updatedMatch = zones.find((z) => z.id === prev.id);
        if (updatedMatch) {
          return updatedMatch;
        }
        return zones.find((z) => z.status !== 'INATIVO') || zones[0] || prev;
      });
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
    try {
      localStorage.setItem(ZONE_STORAGE_KEY, JSON.stringify(selectedZone));
    } catch (e) {
      console.warn('Erro ao salvar zona de entrega:', e);
    }
  }, [selectedZone]);

  const addToCart = (product: Product, quantity = 1) => {
    if (product.stock <= 0 || product.status === 'ESGOTADO') {
      return false;
    }

    setItems((currentItems) => {
      const existingIndex = currentItems.findIndex((item) => item.product.id === product.id);

      if (existingIndex > -1) {
        const updated = [...currentItems];
        const newQty = updated[existingIndex].quantity + quantity;
        // Não exceder stock
        updated[existingIndex].quantity = Math.min(newQty, product.stock);
        return updated;
      }

      return [...currentItems, { product, quantity: Math.min(quantity, product.stock) }];
    });

    return true;
  };

  const updateQuantity = (productId: string, newQuantity: number) => {
    if (newQuantity <= 0) {
      removeFromCart(productId);
      return;
    }

    setItems((currentItems) =>
      currentItems.map((item) => {
        if (item.product.id === productId) {
          const clampedQty = Math.min(newQuantity, item.product.stock);
          return { ...item, quantity: clampedQty };
        }
        return item;
      })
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
