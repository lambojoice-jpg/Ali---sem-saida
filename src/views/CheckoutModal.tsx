import React, { useState } from 'react';
import {
  X,
  CheckCircle2,
  Send,
  MessageCircle,
  ShieldCheck,
  User,
  Phone,
  MapPin,
  Compass,
  FileText,
  AlertCircle,
  Truck,
} from 'lucide-react';
import { CartItem, CustomerInfo, DeliveryZone, Order } from '../types';
import { STORE_CONFIG, formatKwanza } from '../config/storeConfig';
import { getStoredDeliveryZones } from '../lib/productsStore';
import { generateNextOrderNumber, registerOrder } from '../lib/supabase';
import { BrandLogo } from '../components/BrandLogo';

interface CheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  cartItems: CartItem[];
  selectedZone: DeliveryZone;
  onZoneChange: (zone: DeliveryZone) => void;
  subtotal: number;
  deliveryFee: number;
  total: number;
  onOrderCompleted: () => void;
}

export const CheckoutModal: React.FC<CheckoutModalProps> = ({
  isOpen,
  onClose,
  cartItems,
  selectedZone,
  onZoneChange,
  subtotal,
  deliveryFee,
  total,
  onOrderCompleted,
}) => {
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    address: '',
    reference: '',
    notes: '',
  });

  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [completedOrder, setCompletedOrder] = useState<Order | null>(null);

  if (!isOpen) return null;

  const validateForm = () => {
    const errors: Record<string, string> = {};

    if (!formData.name.trim() || formData.name.trim().length < 3) {
      errors.name = 'Por favor, insira o seu nome completo.';
    }

    const cleanPhone = formData.phone.replace(/[^0-9]/g, '');
    if (!cleanPhone || cleanPhone.length < 9) {
      errors.phone = 'Insira um número de telefone válido com pelo menos 9 dígitos (ex: 947 876 304).';
    }

    if (!formData.address.trim() || formData.address.trim().length < 4) {
      errors.address = 'Informe a rua, número ou detalhes da sua morada.';
    }

    if (!formData.reference.trim() || formData.reference.trim().length < 3) {
      errors.reference = 'O ponto de referência é essencial para o motoboy (ex: Próximo à padaria).';
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleInputChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (formErrors[field]) {
      setFormErrors((prev) => {
        const copy = { ...prev };
        delete copy[field];
        return copy;
      });
    }
  };

  const buildWhatsAppMessage = (orderNumber: string, customer: CustomerInfo): string => {
    const itemsList = cartItems
      .map(
        (item) =>
          `• ${item.product.name} — ${item.quantity}x — ${formatKwanza(
            item.product.currentPrice * item.quantity
          )}`
      )
      .join('\n');

    let text = `Olá, Sem Saída!\n\n`;
    text += `Gostaria de realizar o seguinte pedido:\n\n`;
    text += `PEDIDO ${orderNumber}\n\n`;
    text += `Produtos:\n${itemsList}\n\n`;
    text += `Subtotal: ${formatKwanza(subtotal)}\n`;
    text += `Entrega: ${formatKwanza(deliveryFee)}\n\n`;
    text += `TOTAL: ${formatKwanza(total)}\n\n`;
    text += `Cliente:\n`;
    text += `Nome: ${customer.name}\n`;
    text += `Telefone: ${customer.phone}\n`;
    text += `Zona: ${customer.zoneName}\n`;
    text += `Endereço: ${customer.address}\n`;
    text += `Referência: ${customer.reference}\n`;
    if (customer.notes && customer.notes.trim()) {
      text += `Observações: ${customer.notes.trim()}\n`;
    }

    return text;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    setIsSubmitting(true);

    try {
      const orderNumber = generateNextOrderNumber();
      const customerInfo: CustomerInfo = {
        name: formData.name.trim(),
        phone: formData.phone.trim(),
        zoneId: selectedZone.id,
        zoneName: selectedZone.name,
        address: formData.address.trim(),
        reference: formData.reference.trim(),
        notes: formData.notes.trim() || undefined,
      };

      const orderItems = cartItems.map((item) => ({
        productId: item.product.id,
        name: item.product.name,
        sku: item.product.sku,
        quantity: item.quantity,
        unitPrice: item.product.currentPrice,
        subtotal: item.product.currentPrice * item.quantity,
      }));

      const newOrder: Order = {
        id: `ord_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
        orderNumber,
        customer: customerInfo,
        items: orderItems,
        subtotal,
        deliveryFee,
        total,
        status: 'PENDENTE',
        createdAt: new Date().toISOString(),
        whatsappSentAt: new Date().toISOString(),
      };

      // 1. Salvar no Supabase & Armazenamento Local de Segurança
      await registerOrder(newOrder);

      // 2. Montar mensagem formatada e abrir WhatsApp
      const rawMessage = buildWhatsAppMessage(orderNumber, customerInfo);
      const whatsappUrl = `https://wa.me/${STORE_CONFIG.phonePrimary.replace(
        /[^0-9]/g,
        ''
      )}?text=${encodeURIComponent(rawMessage)}`;

      // Abre o WhatsApp
      window.open(whatsappUrl, '_blank');

      // 3. Atualizar estado de conclusão e limpar carrinho
      setCompletedOrder(newOrder);
      onOrderCompleted();
    } catch (err) {
      console.error('Erro ao finalizar pedido:', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReopenWhatsApp = () => {
    if (!completedOrder) return;
    const rawMessage = buildWhatsAppMessage(completedOrder.orderNumber, completedOrder.customer);
    const whatsappUrl = `https://wa.me/${STORE_CONFIG.phonePrimary.replace(
      /[^0-9]/g,
      ''
    )}?text=${encodeURIComponent(rawMessage)}`;
    window.open(whatsappUrl, '_blank');
  };

  return (
    <div
      id="checkout-modal-overlay"
      className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4 overflow-y-auto animate-in fade-in duration-200"
    >
      <div
        id="checkout-modal-card"
        className="bg-[#FFFFFF] w-full max-w-xl rounded-t-3xl sm:rounded-3xl shadow-2xl overflow-hidden max-h-[94vh] flex flex-col animate-in slide-in-from-bottom duration-300"
      >
        {/* Modal Top Bar */}
        <div className="bg-[#70375E] text-white px-5 py-3.5 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2.5">
            <BrandLogo size="xs" shape="rounded" className="bg-white p-0.5 shrink-0" />
            <h3 className="font-bold text-base sm:text-lg">
              {completedOrder ? 'Pedido Concluído!' : 'Finalizar Pedido • Sem Saída'}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-full text-white/80 hover:text-white hover:bg-white/10 transition"
            aria-label="Fechar modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Content */}
        <div className="overflow-y-auto p-4 sm:p-6 flex-1">
          {completedOrder ? (
            /* SUCCESS CONFIRMATION VIEW */
            <div className="text-center py-4 space-y-4">
              <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto shadow-sm">
                <CheckCircle2 className="w-10 h-10" />
              </div>

              <div>
                <span className="text-xs font-bold text-gray-500 uppercase tracking-widest">
                  Número do Pedido
                </span>
                <h4 className="text-2xl font-black text-[#70375E] tracking-tight">
                  {completedOrder.orderNumber}
                </h4>
                <p className="text-xs text-gray-500 mt-1">
                  Status atual: <span className="font-bold text-amber-600">PENDENTE</span> (Aguardando confirmação na loja)
                </p>
              </div>

              <div className="bg-[#FAF6F8] p-4 rounded-2xl border border-[#F2E8ED] text-left text-xs space-y-2">
                <p className="font-bold text-gray-800 text-sm">Resumo da Entrega:</p>
                <p className="text-gray-600">
                  <strong>Cliente:</strong> {completedOrder.customer.name} ({completedOrder.customer.phone})
                </p>
                <p className="text-gray-600">
                  <strong>Zona:</strong> {completedOrder.customer.zoneName}
                </p>
                <p className="text-gray-600">
                  <strong>Endereço:</strong> {completedOrder.customer.address}
                </p>
                <p className="text-gray-600">
                  <strong>Referência:</strong> {completedOrder.customer.reference}
                </p>
                <div className="pt-2 border-t border-gray-200 flex justify-between font-bold text-sm text-[#70375E]">
                  <span>Total com Entrega:</span>
                  <span>{formatKwanza(completedOrder.total)}</span>
                </div>
              </div>

              <p className="text-xs text-gray-600 px-4">
                O seu pedido foi registrado no sistema e a janela do WhatsApp foi iniciada. Caso a mensagem não tenha sido enviada automaticamente, clique no botão abaixo:
              </p>

              <div className="space-y-2 pt-2">
                <button
                  type="button"
                  onClick={handleReopenWhatsApp}
                  className="w-full py-3 px-4 rounded-xl bg-[#25D366] hover:bg-[#20ba5a] active:scale-98 text-white font-bold text-sm flex items-center justify-center gap-2 shadow-md transition"
                >
                  <MessageCircle className="w-5 h-5 fill-white" />
                  <span>Reabrir Mensagem no WhatsApp</span>
                </button>

                <button
                  type="button"
                  onClick={onClose}
                  className="w-full py-2.5 px-4 rounded-xl border border-gray-300 text-gray-700 font-semibold text-xs hover:bg-gray-50 transition"
                >
                  Voltar às Compras
                </button>
              </div>
            </div>
          ) : (
            /* CHECKOUT FORM VIEW */
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Frictionless Notice */}
              <div className="bg-[#FFF5F6] border border-[#FCDADE] p-3 rounded-xl flex items-start gap-2 text-xs text-[#70375E]">
                <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5 text-[#E27B88]" />
                <div>
                  <span className="font-bold">Compra Rápida sem necessidade de conta!</span>
                  <p className="text-gray-600 text-[11px] mt-0.5">
                    Preencha os dados de entrega em Luanda. O pedido será enviado diretamente para a nossa equipa via WhatsApp.
                  </p>
                </div>
              </div>

              {/* Customer Name */}
              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                  Nome Completo *
                </label>
                <div className="relative">
                  <input
                    type="text"
                    required
                    placeholder="Ex: Manuel António"
                    value={formData.name}
                    onChange={(e) => handleInputChange('name', e.target.value)}
                    className={`w-full pl-10 pr-4 py-2.5 bg-white border rounded-xl text-sm text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#70375E] ${
                      formErrors.name ? 'border-red-500' : 'border-gray-300'
                    }`}
                  />
                  <User className="w-4 h-4 text-gray-400 absolute left-3.5 top-3" />
                </div>
                {formErrors.name && (
                  <p className="text-[11px] text-red-500 mt-1 flex items-center gap-1">
                    <AlertCircle className="w-3 h-3" /> {formErrors.name}
                  </p>
                )}
              </div>

              {/* Phone (+244) */}
              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                  Telefone / WhatsApp (Angola) *
                </label>
                <div className="relative">
                  <input
                    type="tel"
                    required
                    placeholder="Ex: 947 876 304 ou 923 000 000"
                    value={formData.phone}
                    onChange={(e) => handleInputChange('phone', e.target.value)}
                    className={`w-full pl-10 pr-4 py-2.5 bg-white border rounded-xl text-sm text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#70375E] ${
                      formErrors.phone ? 'border-red-500' : 'border-gray-300'
                    }`}
                  />
                  <Phone className="w-4 h-4 text-gray-400 absolute left-3.5 top-3" />
                </div>
                {formErrors.phone && (
                  <p className="text-[11px] text-red-500 mt-1 flex items-center gap-1">
                    <AlertCircle className="w-3 h-3" /> {formErrors.phone}
                  </p>
                )}
              </div>

              {/* Delivery Zone Selector */}
              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                  Zona / Bairro de Luanda *
                </label>
                <div className="relative">
                  <select
                    value={selectedZone.id}
                    onChange={(e) => {
                      const allZones = getStoredDeliveryZones();
                      const found = allZones.find((z) => z.id === e.target.value);
                      if (found) onZoneChange(found);
                    }}
                    className="w-full pl-10 pr-8 py-2.5 bg-white border border-gray-300 rounded-xl text-sm font-semibold text-gray-800 focus:outline-none focus:ring-2 focus:ring-[#70375E]"
                  >
                    {getStoredDeliveryZones()
                      .filter((zone) => zone.status !== 'INATIVO')
                      .map((zone) => (
                        <option key={zone.id} value={zone.id}>
                          {zone.name} — {formatKwanza(zone.fee)} ({zone.estimatedTime})
                        </option>
                      ))}
                  </select>
                  <MapPin className="w-4 h-4 text-[#70375E] absolute left-3.5 top-3" />
                </div>
              </div>

              {/* Detailed Address */}
              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                  Endereço / Rua / Edifício *
                </label>
                <div className="relative">
                  <input
                    type="text"
                    required
                    placeholder="Ex: Rua Direita, Prédio 14, 2º Andar, Apt 5"
                    value={formData.address}
                    onChange={(e) => handleInputChange('address', e.target.value)}
                    className={`w-full pl-10 pr-4 py-2.5 bg-white border rounded-xl text-sm text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#70375E] ${
                      formErrors.address ? 'border-red-500' : 'border-gray-300'
                    }`}
                  />
                  <Compass className="w-4 h-4 text-gray-400 absolute left-3.5 top-3" />
                </div>
                {formErrors.address && (
                  <p className="text-[11px] text-red-500 mt-1 flex items-center gap-1">
                    <AlertCircle className="w-3 h-3" /> {formErrors.address}
                  </p>
                )}
              </div>

              {/* Reference Point */}
              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                  Ponto de Referência (Obrigatório para entrega rápida) *
                </label>
                <div className="relative">
                  <input
                    type="text"
                    required
                    placeholder="Ex: De frente à Farmácia Popular, próximo à paragem"
                    value={formData.reference}
                    onChange={(e) => handleInputChange('reference', e.target.value)}
                    className={`w-full pl-10 pr-4 py-2.5 bg-white border rounded-xl text-sm text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#70375E] ${
                      formErrors.reference ? 'border-red-500' : 'border-gray-300'
                    }`}
                  />
                  <MapPin className="w-4 h-4 text-gray-400 absolute left-3.5 top-3" />
                </div>
                {formErrors.reference && (
                  <p className="text-[11px] text-red-500 mt-1 flex items-center gap-1">
                    <AlertCircle className="w-3 h-3" /> {formErrors.reference}
                  </p>
                )}
              </div>

              {/* Optional Notes */}
              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                  Observações para a Entrega (Opcional)
                </label>
                <div className="relative">
                  <textarea
                    rows={2}
                    placeholder="Ex: Entregar após as 14h, ligar antes de sair"
                    value={formData.notes}
                    onChange={(e) => handleInputChange('notes', e.target.value)}
                    className="w-full pl-10 pr-4 py-2 bg-white border border-gray-300 rounded-xl text-sm text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#70375E]"
                  />
                  <FileText className="w-4 h-4 text-gray-400 absolute left-3.5 top-3" />
                </div>
              </div>

              {/* Order Summary breakdown */}
              <div className="bg-[#FAF6F8] p-3.5 rounded-2xl border border-[#F2E8ED] space-y-1.5 text-xs text-gray-700">
                <div className="flex justify-between">
                  <span>Itens no Pedido:</span>
                  <span className="font-semibold">{cartItems.reduce((acc, i) => acc + i.quantity, 0)} unidades</span>
                </div>
                <div className="flex justify-between">
                  <span>Subtotal:</span>
                  <span className="font-semibold">{formatKwanza(subtotal)}</span>
                </div>
                <div className="flex justify-between text-emerald-800">
                  <span className="flex items-center gap-1">
                    <Truck className="w-3.5 h-3.5" />
                    <span>Entrega ({selectedZone.name}):</span>
                  </span>
                  <span className="font-semibold">{formatKwanza(deliveryFee)}</span>
                </div>
                <div className="pt-2 border-t border-gray-200 flex justify-between text-sm font-black text-[#70375E]">
                  <span>TOTAL A PAGAR:</span>
                  <span>{formatKwanza(total)}</span>
                </div>
              </div>

              {/* Submit Button */}
              <button
                id="checkout-confirm-whatsapp-btn"
                type="submit"
                disabled={isSubmitting}
                className="w-full py-3.5 px-4 rounded-xl bg-[#25D366] hover:bg-[#20ba5a] active:scale-98 text-white font-extrabold text-sm flex items-center justify-center gap-2 shadow-lg transition disabled:opacity-50"
              >
                <MessageCircle className="w-5 h-5 fill-white" />
                <span>
                  {isSubmitting ? 'Registrando Pedido...' : 'Enviar Pedido para WhatsApp'}
                </span>
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
