import React from 'react';
import { Home, Grid, Search, ShoppingBag, Menu } from 'lucide-react';

export type NavTab = 'home' | 'categories' | 'search' | 'cart' | 'more';

interface BottomNavProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  cartItemCount: number;
}

export const BottomNav: React.FC<BottomNavProps> = ({
  activeTab,
  onSelectTab,
  cartItemCount,
}) => {
  const tabs = [
    {
      id: 'home' as NavTab,
      label: 'Início',
      icon: Home,
    },
    {
      id: 'categories' as NavTab,
      label: 'Categorias',
      icon: Grid,
    },
    {
      id: 'search' as NavTab,
      label: 'Pesquisar',
      icon: Search,
    },
    {
      id: 'cart' as NavTab,
      label: 'Carrinho',
      icon: ShoppingBag,
      badge: cartItemCount,
    },
    {
      id: 'more' as NavTab,
      label: 'Mais',
      icon: Menu,
    },
  ];

  return (
    <nav
      id="app-bottom-nav"
      className="fixed bottom-0 left-0 right-0 z-40 bg-white/85 backdrop-blur-xl border-t border-gray-200/50 shadow-[0_-8px_32px_rgba(112,55,94,0.06)] pb-[env(safe-area-inset-bottom)]"
    >
      <div className="max-w-md mx-auto flex items-center justify-around h-16 px-2">
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id;
          const Icon = tab.icon;

          return (
            <button
              key={tab.id}
              id={`nav-tab-${tab.id}`}
              onClick={() => onSelectTab(tab.id)}
              className={`flex-1 flex flex-col items-center justify-center h-full relative transition-all duration-200 focus:outline-none ${
                isActive ? 'text-[#70375E]' : 'text-gray-500 hover:text-gray-800'
              }`}
            >
              {/* Active pill background effect */}
              {isActive && (
                <span className="absolute top-1.5 w-8 h-1 bg-[#E27B88] rounded-full" />
              )}

              <div className="relative mt-1">
                <Icon
                  className={`w-5 h-5 transition-transform ${
                    isActive ? 'scale-110 stroke-[2.4]' : 'stroke-[1.8]'
                  }`}
                />
                {tab.badge !== undefined && tab.badge > 0 && (
                  <span
                    id="bottom-nav-cart-badge"
                    className="absolute -top-1.5 -right-2.5 bg-[#E27B88] text-white text-[10px] font-extrabold rounded-full min-w-4 h-4 px-1 flex items-center justify-center shadow-xs"
                  >
                    {tab.badge > 99 ? '99+' : tab.badge}
                  </span>
                )}
              </div>

              <span
                className={`text-[11px] mt-1 font-medium transition-all ${
                  isActive ? 'font-bold text-[#70375E]' : 'text-gray-500'
                }`}
              >
                {tab.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
