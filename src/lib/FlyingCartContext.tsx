import React, { createContext, useContext, useState, useCallback, useRef } from 'react';

interface FlyingItem {
  id: string;
  imageUrl: string;
  startX: number;
  startY: number;
  targetX: number;
  targetY: number;
}

interface FlyingCartContextType {
  triggerFlyToCart: (imageUrl: string, sourceElement: HTMLElement | null) => void;
}

const FlyingCartContext = createContext<FlyingCartContextType>({
  triggerFlyToCart: () => {},
});

export const useFlyingCart = () => useContext(FlyingCartContext);

export const FlyingCartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [flyingItems, setFlyingItems] = useState<FlyingItem[]>([]);
  const idCounter = useRef(0);

  const triggerFlyToCart = useCallback((imageUrl: string, sourceElement: HTMLElement | null) => {
    if (!sourceElement || typeof window === 'undefined') return;

    // Localizar o alvo do carrinho: ou no header ou na bottom nav
    const headerCart = document.getElementById('header-cart-btn');
    const bottomNavCart = document.getElementById('nav-tab-cart');
    const targetElement = (headerCart && headerCart.offsetParent !== null)
      ? headerCart
      : bottomNavCart || headerCart;

    if (!targetElement) return;

    const sourceRect = sourceElement.getBoundingClientRect();
    const targetRect = targetElement.getBoundingClientRect();

    const startX = sourceRect.left + sourceRect.width / 2;
    const startY = sourceRect.top + sourceRect.height / 2;
    const targetX = targetRect.left + targetRect.width / 2;
    const targetY = targetRect.top + targetRect.height / 2;

    const itemId = `fly-${Date.now()}-${idCounter.current++}`;
    const newItem: FlyingItem = {
      id: itemId,
      imageUrl: imageUrl || '/favicon.ico',
      startX,
      startY,
      targetX,
      targetY,
    };

    setFlyingItems((prev) => [...prev, newItem]);

    // Animar vibração / impacto no ícone do carrinho após 650ms
    setTimeout(() => {
      targetElement.classList.remove('cart-bounce-impact');
      // Forçar reflow
      void targetElement.offsetWidth;
      targetElement.classList.add('cart-bounce-impact');
    }, 650);

    // Remover elemento após término da trajetória
    setTimeout(() => {
      setFlyingItems((prev) => prev.filter((i) => i.id !== itemId));
    }, 850);
  }, []);

  return (
    <FlyingCartContext.Provider value={{ triggerFlyToCart }}>
      {children}

      {/* Camada flutuante dos produtos voando para o carrinho */}
      {flyingItems.length > 0 && (
        <div className="fixed inset-0 pointer-events-none z-50 overflow-hidden">
          {flyingItems.map((item) => {
            const deltaX = item.targetX - item.startX;
            const deltaY = item.targetY - item.startY;

            return (
              <div
                key={item.id}
                className="absolute w-14 h-14 rounded-2xl overflow-hidden border-2 border-[#ECA172] shadow-2xl bg-white animate-flying-product"
                style={
                  {
                    left: `${item.startX}px`,
                    top: `${item.startY}px`,
                    '--fly-x': `${deltaX}px`,
                    '--fly-y': `${deltaY}px`,
                  } as React.CSSProperties
                }
              >
                <img
                  src={item.imageUrl}
                  alt="Item adicionado"
                  className="w-full h-full object-cover"
                />
              </div>
            );
          })}
        </div>
      )}
    </FlyingCartContext.Provider>
  );
};
