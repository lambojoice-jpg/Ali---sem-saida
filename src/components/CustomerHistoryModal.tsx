import React, { useState } from 'react';
import {
  X,
  Phone,
  Search,
  Package,
  Calendar,
  MapPin,
  ChevronRight,
  ExternalLink,
  ShoppingBag,
  CreditCard,
  Banknote,
  CheckCircle2,
} from 'lucide-react';
import { Order } from '../types';
import { formatKwanza } from '../config/storeConfig';
import { getCustomerOrdersByPhone, findCustomerByPhone } from '../utils/customerHistory';

interface CustomerHistoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  onTrackOrder: (order: Order) => void;
}

export const CustomerHistoryModal: React.FC<CustomerHistoryModalProps> = ({
  isOpen,
  onClose,
  onTrackOrder,
}) => {
  const [phoneInput, setPhoneInput] = useState('');
  const [orders, setOrders] = useState<Order[] | null>(null);
  const [customerName, setCustomerName] = useState<string | null>(null);
  const [hasSearched, setHasSearched] = useState(false);

  if (!isOpen) return null;

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!phoneInput.trim()) return;

    const matchedOrders = getCustomerOrdersByPhone(phoneInput.trim());
    const matchedCustomer = findCustomerByPhone(phoneInput.trim());

    setOrders(matchedOrders);
    setCustomerName(matchedCustomer?.name || null);
    setHasSearched(true);
  };

  return (
    <div
      id="customer-history-modal-overlay"
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4 overflow-y-auto animate-in fade-in duration-200"
    >
      <div
        id="customer-history-modal-card"
        className="bg-white w-full max-w-lg rounded-t-3xl sm:rounded-3xl shadow-2xl overflow-hidden max-h-[90vh] flex flex-col animate-in slide-in-from-bottom duration-300"
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-[#8F0A4F] via-[#C20E6D] to-[#6E063C] text-white px-5 py-4 flex items-center justify-between shrink-0 shadow-md">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-white/10 flex items-center justify-center text-white border border-white/20">
              <ShoppingBag className="w-5 h-5 text-[#ECA172]" />
            </div>
            <div>
              <h3 className="font-bold text-base sm:text-lg">Meus Pedidos por Telefone</h3>
              <p className="text-[11px] text-white/80">
                Consulte o histórico de compras e acompanhe encomendas
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-full text-white/80 hover:text-white hover:bg-white/10 transition"
            aria-label="Fechar"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="overflow-y-auto p-4 sm:p-6 space-y-5 flex-1 bg-gray-50/50">
          {/* Phone Search Form */}
          <form onSubmit={handleSearch} className="space-y-3">
            <label className="block text-xs font-bold text-gray-700">
              Introduza o seu número de telefone angolano:
            </label>
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Phone className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="tel"
                  value={phoneInput}
                  onChange={(e) => setPhoneInput(e.target.value)}
                  placeholder="Ex: 951 000 202 ou 923 000 000"
                  className="w-full pl-10 pr-4 py-2.5 bg-white border border-gray-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-[#70375E] font-medium"
                />
              </div>
              <button
                type="submit"
                className="px-4 py-2.5 bg-[#70375E] hover:bg-[#582749] text-white rounded-xl text-xs sm:text-sm font-bold transition shadow-xs flex items-center gap-1.5 shrink-0"
              >
                <Search className="w-4 h-4" />
                <span>Consultar</span>
              </button>
            </div>
          </form>

          {/* Results Display */}
          {hasSearched && (
            <div className="space-y-3">
              {customerName && (
                <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-3 flex items-center gap-2.5 text-xs text-emerald-900">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>
                    Cliente identificado:{' '}
                    <strong className="font-black text-emerald-950">{customerName}</strong>
                  </span>
                </div>
              )}

              {orders && orders.length > 0 ? (
                <div className="space-y-3">
                  <span className="text-xs font-bold text-gray-500 uppercase tracking-wider block">
                    {orders.length} Encomenda(s) Encontrada(s):
                  </span>

                  {orders.map((order) => (
                    <div
                      key={order.id}
                      className="bg-white rounded-2xl p-4 border border-gray-200 shadow-xs hover:border-[#70375E]/40 transition space-y-2.5"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="font-black text-[#70375E] text-sm sm:text-base">
                            {order.orderNumber}
                          </span>
                          <span
                            className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${
                              order.status === 'ENTREGUE'
                                ? 'bg-emerald-100 text-emerald-800'
                                : order.status === 'A_CAMINHO'
                                ? 'bg-sky-100 text-sky-800 animate-pulse'
                                : order.status === 'EM_PREPARACAO'
                                ? 'bg-purple-100 text-purple-800'
                                : order.status === 'CANCELADO'
                                ? 'bg-rose-100 text-rose-800'
                                : 'bg-amber-100 text-amber-800'
                            }`}
                          >
                            {order.status === 'A_CAMINHO'
                              ? 'A Caminho'
                              : order.status === 'EM_PREPARACAO'
                              ? 'Em Separação'
                              : order.status === 'ENTREGUE'
                              ? 'Entregue'
                              : order.status === 'CANCELADO'
                              ? 'Cancelado'
                              : 'Pendente'}
                          </span>
                        </div>

                        <span className="font-black text-gray-900 text-sm">
                          {formatKwanza(order.total)}
                        </span>
                      </div>

                      <div className="text-xs text-gray-500 space-y-1">
                        <div className="flex items-center gap-1.5">
                          <Calendar className="w-3.5 h-3.5 text-gray-400" />
                          <span>
                            {new Date(order.createdAt).toLocaleDateString('pt-AO', {
                              day: '2-digit',
                              month: 'short',
                              year: 'numeric',
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                          </span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <MapPin className="w-3.5 h-3.5 text-gray-400" />
                          <span>{order.customer.zoneName} • {order.customer.address}</span>
                        </div>
                      </div>

                      {/* Artigos resumidos */}
                      <div className="text-[11px] text-gray-600 bg-gray-50 rounded-lg p-2">
                        {order.items.map((it) => `${it.quantity}x ${it.name}`).join(', ')}
                      </div>

                      {/* Botão de Acompanhar no Mapa */}
                      <button
                        type="button"
                        onClick={() => {
                          onTrackOrder(order);
                          onClose();
                        }}
                        className="w-full py-2 bg-[#70375E] hover:bg-[#582749] text-white rounded-xl text-xs font-bold transition flex items-center justify-center gap-2 shadow-xs cursor-pointer active:scale-98"
                      >
                        <MapPin className="w-3.5 h-3.5 text-[#ECA172]" />
                        <span>Rastrear no Mapa de Luanda</span>
                        <ChevronRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 bg-white rounded-2xl border border-gray-200 p-6 space-y-2">
                  <Package className="w-10 h-10 text-gray-300 mx-auto" />
                  <p className="font-bold text-gray-700 text-xs sm:text-sm">
                    Nenhuma encomenda encontrada para o telefone {phoneInput}.
                  </p>
                  <p className="text-[11px] text-gray-500">
                    Certifique-se de que inseriu o mesmo número de telefone utilizado durante o checkout.
                  </p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
