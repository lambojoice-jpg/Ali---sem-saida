import React from 'react';
import {
  Trash2,
  Plus,
  Minus,
  ShoppingBag,
  ArrowRight,
  ShieldCheck,
  Truck,
} from 'lucide-react';
import { WhatsAppIcon } from '../components/SocialIcons';
import { CartItem, DeliveryZone } from '../types';
import { formatKwanza } from '../config/storeConfig';
import { DeliveryZoneSelector } from '../components/DeliveryZoneSelector';

interface CartViewProps {
  items: CartItem[];
  onUpdateQuantity: (productId: string, quantity: number) => void;
  onRemoveItem: (productId: string) => void;
  onClearCart: () => void;
  selectedZone: DeliveryZone;
  onSelectZone: (zone: DeliveryZone) => void;
  subtotal: number;
  deliveryFee: number;
  total: number;
  onProceedToCheckout: () => void;
  onContinueShopping: () => void;
}

export const CartView: React.FC<CartViewProps> = ({
  items,
  onUpdateQuantity,
  onRemoveItem,
  onClearCart,
  selectedZone,
  onSelectZone,
  subtotal,
  deliveryFee,
  total,
  onProceedToCheckout,
  onContinueShopping,
}) => {
  if (items.length === 0) {
    return (
      <div id="cart-empty-state" className="pb-24 max-w-lg mx-auto px-4 pt-12 text-center space-y-4">
        <div className="w-20 h-20 bg-[#FAF6F8] rounded-full flex items-center justify-center mx-auto text-[#70375E]">
          <ShoppingBag className="w-10 h-10 stroke-[1.5]" />
        </div>
        <h2 className="text-xl font-black text-[#222222] tracking-tight">
          O seu carrinho está vazio
        </h2>
        <p className="text-xs sm:text-sm text-gray-500 leading-relaxed max-w-sm mx-auto">
          Explore o nosso catálogo com eletrodomésticos, utensílios de cozinha e eletrónicos com entregas em Luanda.
        </p>
        <button
          id="cart-start-shopping-btn"
          type="button"
          onClick={onContinueShopping}
          className="mt-2 inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#70375E] hover:bg-[#582749] text-white font-bold text-sm shadow-md transition active:scale-95"
        >
          <span>Ver Produtos Disponíveis</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    );
  }

  return (
    <div id="cart-view-container" className="pb-28 max-w-4xl mx-auto px-3 sm:px-6 pt-3 space-y-5">
      {/* Header with item count & clear all */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-[#222222] tracking-tight">
            Carrinho de Compras
          </h1>
          <p className="text-xs text-gray-500">
            {items.reduce((acc, i) => acc + i.quantity, 0)} itens selecionados
          </p>
        </div>

        <button
          onClick={onClearCart}
          className="text-xs font-semibold text-red-500 hover:text-red-700 flex items-center gap-1 transition"
        >
          <Trash2 className="w-3.5 h-3.5" />
          <span>Esvaziar</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left Column: Cart Items List */}
        <div className="lg:col-span-7 space-y-3">
          {items.map((item) => (
            <div
              key={item.product.id}
              id={`cart-item-${item.product.id}`}
              className="bg-white rounded-2xl p-3 sm:p-4 border border-gray-100 shadow-xs flex items-center gap-3.5"
            >
              {/* Thumbnail */}
              <div className="w-20 h-20 rounded-xl bg-gray-50 overflow-hidden shrink-0 border border-gray-100">
                <img
                  src={item.product.mainImage}
                  alt={item.product.name}
                  className="w-full h-full object-cover"
                />
              </div>

              {/* Info */}
              <div className="flex-1 min-w-0">
                <span className="text-[10px] text-gray-600 font-semibold uppercase tracking-wider block">
                  {item.product.sku}
                </span>
                <h3 className="text-xs sm:text-sm font-bold text-gray-900 truncate">
                  {item.product.name}
                </h3>
                <div className="text-xs sm:text-sm font-extrabold text-[#70375E] mt-0.5">
                  {formatKwanza(item.product.currentPrice)}
                </div>

                {/* Quantity adjustment & Delete */}
                <div className="flex items-center justify-between mt-2">
                  <div className="flex items-center bg-gray-50 border border-gray-200 rounded-lg p-0.5">
                    <button
                      type="button"
                      onClick={() => onUpdateQuantity(item.product.id, item.quantity - 1)}
                      className="w-6 h-6 rounded flex items-center justify-center text-gray-600 hover:bg-gray-200 transition"
                      aria-label="Diminuir quantidade"
                    >
                      <Minus className="w-3 h-3" />
                    </button>
                    <span className="w-8 text-center text-xs font-bold text-gray-900">
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => onUpdateQuantity(item.product.id, item.quantity + 1)}
                      disabled={item.quantity >= item.product.stock}
                      className="w-6 h-6 rounded flex items-center justify-center text-gray-600 hover:bg-gray-200 disabled:opacity-30 transition"
                      aria-label="Aumentar quantidade"
                    >
                      <Plus className="w-3 h-3" />
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => onRemoveItem(item.product.id)}
                    className="p-1.5 text-gray-400 hover:text-red-500 rounded-lg transition"
                    title="Remover item"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Right Column: Zone Selection and Price Breakdown */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-white rounded-3xl p-5 border border-gray-100 shadow-sm space-y-4">
            {/* Delivery Zone Selector */}
            <DeliveryZoneSelector
              selectedZone={selectedZone}
              onSelectZone={onSelectZone}
            />

            {/* Price Calculations */}
            <div className="space-y-2 pt-3 border-t border-gray-100 text-xs sm:text-sm text-gray-700">
              <div className="flex justify-between">
                <span>Subtotal dos Produtos:</span>
                <span className="font-semibold text-gray-900">{formatKwanza(subtotal)}</span>
              </div>
              <div className="flex justify-between text-emerald-800">
                <span className="flex items-center gap-1">
                  <Truck className="w-4 h-4" />
                  <span>Taxa de Entrega ({selectedZone?.name || 'Luanda'}):</span>
                </span>
                <span className="font-semibold">{formatKwanza(deliveryFee)}</span>
              </div>
              <div className="pt-2 border-t border-gray-200 flex justify-between text-base sm:text-lg font-black text-[#70375E]">
                <span>TOTAL A PAGAR:</span>
                <span>{formatKwanza(total)}</span>
              </div>
            </div>

            {/* Main Action Button */}
            <button
              id="cart-checkout-proceed-btn"
              type="button"
              onClick={onProceedToCheckout}
              className="w-full py-3.5 px-4 rounded-xl bg-[#70375E] hover:bg-[#582749] active:scale-98 text-white font-extrabold text-sm flex items-center justify-center gap-2 shadow-md transition"
            >
              <WhatsAppIcon className="w-5 h-5 shrink-0" />
              <span>Avançar para Dados &amp; WhatsApp</span>
            </button>

            <div className="flex items-center justify-center gap-2 text-[11px] text-gray-500 pt-1">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
              <span>Pagamento seguro e conferência na entrega em Luanda</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
