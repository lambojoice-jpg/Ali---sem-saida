import React, { useState, useEffect, useRef } from 'react';
import {
  X,
  CheckCircle2,
  Send,
  ShieldCheck,
  User,
  Phone,
  MapPin,
  Compass,
  FileText,
  AlertCircle,
  Truck,
  Printer,
  Download,
  CreditCard,
  Banknote,
  Copy,
  UploadCloud,
  Check,
  Navigation,
  Sparkles,
  RefreshCw,
} from 'lucide-react';
import { WhatsAppIcon } from '../components/SocialIcons';
import { BankAccountDetails, CartItem, CustomerInfo, DeliveryZone, Order, PaymentMethod } from '../types';
import { STORE_CONFIG, formatKwanza } from '../config/storeConfig';
import { getStoredDeliveryZones, getStoredBankDetails } from '../lib/productsStore';
import { generateNextOrderNumber, registerOrder, saveOrderLocally } from '../lib/supabase';
import { BrandLogo } from '../components/BrandLogo';
import { ThermalReceiptModal } from '../components/admin/ThermalReceiptModal';
import { OrderTrackingModal } from '../components/OrderTrackingModal';
import { findCustomerByPhone } from '../utils/customerHistory';
import { buildWhatsAppUrl, openWhatsAppUrl } from '../utils/whatsapp';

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
  bankDetails?: BankAccountDetails[];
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
  bankDetails,
}) => {
  const effectiveBankDetails = bankDetails && bankDetails.length > 0 ? bankDetails : getStoredBankDetails();
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    address: '',
    reference: '',
    notes: '',
  });

  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('DINHEIRO');
  const [cashChangeFor, setCashChangeFor] = useState<string>('none');
  const [customChangeAmount, setCustomChangeAmount] = useState<string>('');
  const [paymentReceiptUrl, setPaymentReceiptUrl] = useState<string>('');
  const [receiptFileName, setReceiptFileName] = useState<string>('');
  const [copiedIban, setCopiedIban] = useState<string | null>(null);

  // Reconhecimento de cliente frequente
  const [recognizedCustomer, setRecognizedCustomer] = useState<CustomerInfo | null>(null);
  const [hasAppliedRecognition, setHasAppliedRecognition] = useState(false);

  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [completedOrder, setCompletedOrder] = useState<Order | null>(null);
  const [isReceiptOpen, setIsReceiptOpen] = useState(false);
  const [isTrackingOpen, setIsTrackingOpen] = useState(false);

  // Stable ID for this checkout session so auto-captured drafts & final submit never duplicate
  const draftOrderIdRef = useRef<string>(
    `ord_${Date.now()}_${Math.random().toString(36).substring(2, 10)}`
  );
  const draftOrderNumberRef = useRef<string>(generateNextOrderNumber());
  const lastDraftSignatureRef = useRef<string>('');

  // Reset draft identifiers whenever a new checkout opens
  useEffect(() => {
    if (isOpen && !completedOrder) {
      draftOrderIdRef.current = `ord_${Date.now()}_${Math.random().toString(36).substring(2, 10)}`;
      draftOrderNumberRef.current = generateNextOrderNumber();
      lastDraftSignatureRef.current = '';
    }
  }, [isOpen, completedOrder]);

  // Efeito de escuta para telefone: reconhece cliente frequente automaticamente
  useEffect(() => {
    const clean = formData.phone.replace(/\D/g, '');
    if (clean.length >= 9 && !hasAppliedRecognition) {
      const found = findCustomerByPhone(clean);
      if (found) {
        setRecognizedCustomer(found);
      } else {
        setRecognizedCustomer(null);
      }
    } else if (clean.length < 9) {
      setRecognizedCustomer(null);
    }
  }, [formData.phone, hasAppliedRecognition]);

  // Auto-registo instantâneo assim que o cliente termina de preencher os dados obrigatórios
  // Mesmo que não clique ou não conclua no WhatsApp, o pedido fica visível para os ADMs
  useEffect(() => {
    if (!isOpen || completedOrder || cartItems.length === 0) return;

    const cleanName = formData.name.trim();
    const cleanPhone = formData.phone.replace(/\D/g, '');
    const cleanAddress = formData.address.trim();
    const cleanRef = formData.reference.trim();

    if (
      cleanName.length < 3 ||
      cleanPhone.length < 9 ||
      cleanAddress.length < 4 ||
      cleanRef.length < 3
    ) {
      return;
    }

    const signature = JSON.stringify({
      name: cleanName,
      phone: formData.phone.trim(),
      zoneId: selectedZone?.id || '',
      address: cleanAddress,
      reference: cleanRef,
      notes: formData.notes.trim(),
      paymentMethod,
      cashChangeFor,
      customChangeAmount,
      receiptLen: paymentReceiptUrl ? paymentReceiptUrl.length : 0,
      receiptTail: paymentReceiptUrl ? paymentReceiptUrl.slice(-24) : '',
      total,
      items: cartItems.map((i) => `${i.product.id}:${i.quantity}`),
    });

    if (signature === lastDraftSignatureRef.current) return;

    const timer = setTimeout(() => {
      if (completedOrder) return;
      lastDraftSignatureRef.current = signature;

      const customerInfo: CustomerInfo = {
        name: cleanName,
        phone: formData.phone.trim(),
        zoneId: selectedZone.id,
        zoneName: selectedZone.name,
        address: cleanAddress,
        reference: cleanRef,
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

      let changeNum: number | undefined;
      if (paymentMethod === 'DINHEIRO' && cashChangeFor !== 'none') {
        const parsed =
          cashChangeFor === 'custom'
            ? parseFloat(customChangeAmount.replace(/\D/g, ''))
            : parseFloat(cashChangeFor);
        if (!isNaN(parsed)) changeNum = parsed;
      }

      const draftOrder: Order = {
        id: draftOrderIdRef.current,
        orderNumber: draftOrderNumberRef.current,
        customer: customerInfo,
        items: orderItems,
        subtotal,
        deliveryFee,
        total,
        status: 'PENDENTE',
        paymentMethod,
        cashChangeFor: changeNum,
        paymentReceiptUrl: paymentReceiptUrl || undefined,
        createdAt: new Date().toISOString(),
        whatsappSent: false,
      };

      void registerOrder(draftOrder, { silent: true }).then((res) => {
        if (res.order?.orderNumber) {
          draftOrderNumberRef.current = res.order.orderNumber;
        }
      });
    }, 850);

    return () => clearTimeout(timer);
  }, [
    isOpen,
    completedOrder,
    cartItems,
    formData,
    selectedZone,
    paymentMethod,
    cashChangeFor,
    customChangeAmount,
    paymentReceiptUrl,
    subtotal,
    deliveryFee,
    total,
  ]);

  if (!isOpen) return null;

  const handleApplyRecognizedCustomer = () => {
    if (!recognizedCustomer) return;
    setFormData((prev) => ({
      ...prev,
      name: recognizedCustomer.name || prev.name,
      address: recognizedCustomer.address || prev.address,
      reference: recognizedCustomer.reference || prev.reference,
    }));

    if (recognizedCustomer.zoneId) {
      const allZones = getStoredDeliveryZones();
      const match = allZones.find(
        (z) =>
          z.id === recognizedCustomer.zoneId ||
          z.name.toLowerCase() === recognizedCustomer.zoneName.toLowerCase()
      );
      if (match) {
        onZoneChange(match);
      }
    }

    setHasAppliedRecognition(true);
    setRecognizedCustomer(null);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setReceiptFileName(file.name);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setPaymentReceiptUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleCopyIban = (iban: string) => {
    const done = () => {
      setCopiedIban(iban);
      setTimeout(() => setCopiedIban(null), 2500);
    };
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      navigator.clipboard.writeText(iban).then(done).catch(() => {
        try {
          const ta = document.createElement('textarea');
          ta.value = iban;
          ta.style.position = 'fixed';
          ta.style.opacity = '0';
          document.body.appendChild(ta);
          ta.select();
          document.execCommand('copy');
          document.body.removeChild(ta);
          done();
        } catch {
          // ignore clipboard restrictions
        }
      });
    } else {
      try {
        const ta = document.createElement('textarea');
        ta.value = iban;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
        done();
      } catch {
        // ignore clipboard restrictions
      }
    }
  };

  const validateForm = () => {
    const errors: Record<string, string> = {};

    if (!formData.name.trim() || formData.name.trim().length < 3) {
      errors.name = 'Por favor, insira o seu nome completo.';
    }

    const cleanPhone = formData.phone.replace(/[^0-9]/g, '');
    if (!cleanPhone || cleanPhone.length < 9) {
      errors.phone = 'Insira um número de telefone válido com pelo menos 9 dígitos (ex: 951 000 202).';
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

  const calculateChangeAmountNumber = (): number | undefined => {
    if (paymentMethod !== 'DINHEIRO') return undefined;
    if (cashChangeFor === 'none') return undefined;
    if (cashChangeFor === 'custom') {
      const parsed = parseFloat(customChangeAmount.replace(/\D/g, ''));
      return isNaN(parsed) ? undefined : parsed;
    }
    const parsed = parseFloat(cashChangeFor);
    return isNaN(parsed) ? undefined : parsed;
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

    let paymentDesc = 'Dinheiro na Entrega';
    const changeNum = calculateChangeAmountNumber();
    if (paymentMethod === 'DINHEIRO') {
      paymentDesc = changeNum
        ? `Dinheiro na Entrega (Troco para ${formatKwanza(changeNum)})`
        : 'Dinheiro na Entrega (Valor exato / Sem troco)';
    } else if (paymentMethod === 'TPA_ENTREGA') {
      paymentDesc = 'Pagamento com Cartão TPA na Entrega';
    } else if (paymentMethod === 'TRANSFERENCIA_MCX') {
      paymentDesc = 'Transferência Bancária / Multicaixa Express (MCX)';
    }

    let text = `Olá, Sem Saída!\n\n`;
    text += `Gostaria de realizar o seguinte pedido:\n\n`;
    text += `PEDIDO ${orderNumber}\n\n`;
    text += `Produtos:\n${itemsList}\n\n`;
    text += `Subtotal: ${formatKwanza(subtotal)}\n`;
    text += `Entrega: ${formatKwanza(deliveryFee)}\n\n`;
    text += `TOTAL: ${formatKwanza(total)}\n\n`;
    text += `Pagamento: ${paymentDesc}\n\n`;
    text += `Cliente:\n`;
    text += `Nome: ${customer.name}\n`;
    text += `Telefone: ${customer.phone}\n`;
    text += `Zona: ${customer.zoneName}\n`;
    text += `Endereço: ${customer.address}\n`;
    text += `Referência: ${customer.reference}\n`;
    if (customer.notes && customer.notes.trim()) {
      text += `Observações: ${customer.notes.trim()}\n`;
    }
    text += `\nRastreio em Tempo Real: ${window.location.origin}${window.location.pathname}?track=${orderNumber.replace(
      /^#/,
      ''
    )}\n`;

    return text;
  };

  const finalizeOrder = (sendViaWhatsApp: boolean) => {
    if (isSubmitting || !validateForm()) return;

    setIsSubmitting(true);

    try {
      const orderNumber = draftOrderNumberRef.current || generateNextOrderNumber();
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

      const changeNum = calculateChangeAmountNumber();
      const nowIso = new Date().toISOString();

      const newOrder: Order = {
        id: draftOrderIdRef.current,
        orderNumber,
        customer: customerInfo,
        items: orderItems,
        subtotal,
        deliveryFee,
        total,
        status: 'PENDENTE',
        paymentMethod,
        cashChangeFor: changeNum,
        paymentReceiptUrl: paymentReceiptUrl || undefined,
        createdAt: nowIso,
        whatsappSent: sendViaWhatsApp,
        whatsappSentAt: sendViaWhatsApp ? nowIso : undefined,
      };

      // 1. Se for envio via WhatsApp, abrir SINCRONAMENTE dentro do clique (zero atrasos)
      if (sendViaWhatsApp) {
        const rawMessage = buildWhatsAppMessage(orderNumber, customerInfo);
        const whatsappUrl = buildWhatsAppUrl(rawMessage);
        openWhatsAppUrl(whatsappUrl);
      }

      // 2. Guardar imediatamente no dispositivo e concluir checkout sem esperar por rede
      saveOrderLocally(newOrder);
      setCompletedOrder(newOrder);
      onOrderCompleted();

      // 3. Registar/confirmar no servidor em segundo plano com keepalive
      void registerOrder(newOrder);
    } catch (err) {
      console.error('Erro ao finalizar pedido:', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    finalizeOrder(true);
  };

  const completedWhatsAppUrl = completedOrder
    ? buildWhatsAppUrl(buildWhatsAppMessage(completedOrder.orderNumber, completedOrder.customer))
    : buildWhatsAppUrl();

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
        <div className="bg-gradient-to-r from-[#8F0A4F] via-[#C20E6D] to-[#6E063C] text-white px-5 py-3.5 flex items-center justify-between shrink-0">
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
                <p className="text-gray-600">
                  <strong>Forma de Pagamento:</strong>{' '}
                  <span className="font-bold text-[#70375E]">
                    {completedOrder.paymentMethod === 'TRANSFERENCIA_MCX'
                      ? 'Transferência / Multicaixa Express'
                      : completedOrder.paymentMethod === 'TPA_ENTREGA'
                      ? 'TPA no ato da entrega'
                      : 'Dinheiro na entrega'}
                  </span>
                </p>
                <div className="pt-2 border-t border-gray-200 flex justify-between font-bold text-sm text-[#70375E]">
                  <span>Total com Entrega:</span>
                  <span>{formatKwanza(completedOrder.total)}</span>
                </div>
              </div>

              <p className="text-xs text-gray-600 px-4">
                {completedOrder.whatsappSent === false
                  ? 'O seu pedido foi registado no sistema para a nossa equipa! Pode acompanhar a entrega no mapa, imprimir o recibo ou abrir no WhatsApp se preferir:'
                  : 'O seu pedido foi registado no sistema e a janela do WhatsApp foi iniciada. Acompanhe a entrega no mapa ou reimprima o recibo:'}
              </p>

              <div className="space-y-2 pt-2">
                {/* RASTREAMENTO NO MAPA EM TEMPO REAL */}
                <button
                  type="button"
                  onClick={() => setIsTrackingOpen(true)}
                  className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-[#70375E] to-[#8E4477] hover:brightness-110 active:scale-98 text-white font-extrabold text-sm flex items-center justify-center gap-2 shadow-md transition"
                >
                  <Navigation className="w-5 h-5 text-[#ECA172] animate-pulse" />
                  <span>Acompanhar Pedido em Tempo Real (com Mapa)</span>
                </button>

                <a
                  href={completedWhatsAppUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-2.5 px-4 rounded-xl bg-[#25D366] hover:bg-[#20ba5a] active:scale-98 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-xs transition"
                >
                  <WhatsAppIcon className="w-4 h-4" />
                  <span>Reabrir Mensagem no WhatsApp</span>
                </a>

                <button
                  type="button"
                  onClick={() => setIsReceiptOpen(true)}
                  className="w-full py-2.5 px-4 rounded-xl border border-gray-300 text-gray-700 font-bold text-xs hover:bg-gray-50 flex items-center justify-center gap-2 transition"
                >
                  <Printer className="w-4 h-4" />
                  <span>Ver / Imprimir Recibo e Guia (PDF/Térmica)</span>
                </button>

                <button
                  type="button"
                  onClick={onClose}
                  className="w-full py-2 px-4 rounded-xl text-gray-500 font-semibold text-xs hover:bg-gray-100 transition"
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
                  <span className="font-bold">Compra Rápida sem necessidade de login!</span>
                  <p className="text-gray-600 text-[11px] mt-0.5">
                    Preencha os seus dados de entrega em Luanda. Aceitamos Dinheiro, TPA e Multicaixa Express.
                  </p>
                </div>
              </div>

              {/* RECONHECIMENTO AUTOMÁTICO DE CLIENTE FREQUENTE */}
              {recognizedCustomer && (
                <div className="bg-amber-50 border-2 border-amber-300 rounded-2xl p-3.5 shadow-xs flex items-start justify-between gap-3 animate-fade-in">
                  <div className="flex items-start gap-2.5">
                    <Sparkles className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                    <div>
                      <h5 className="font-black text-amber-950 text-xs">
                        Cliente habitual reconhecido: {recognizedCustomer.name}!
                      </h5>
                      <p className="text-[11px] text-amber-800 mt-0.5">
                        Encontrámos a sua morada em <strong>{recognizedCustomer.zoneName}</strong> ({recognizedCustomer.address}).
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={handleApplyRecognizedCustomer}
                    className="px-3 py-1.5 bg-amber-600 hover:bg-amber-700 text-white rounded-xl text-xs font-black shadow-xs shrink-0 cursor-pointer active:scale-95 transition"
                  >
                    Preencher em 1 seg!
                  </button>
                </div>
              )}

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
                    placeholder="Ex: 951 000 202 ou 923 000 000"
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
                  Ponto de Referência (Obrigatório para o Motoboy) *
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

              {/* MÚLTIPLOS MÉTODOS DE PAGAMENTO EM KWANZAS */}
              <div className="space-y-2 pt-1">
                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider">
                  Método de Pagamento em Kwanzas *
                </label>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('DINHEIRO')}
                    className={`p-3 rounded-xl border text-left flex flex-col justify-between transition ${
                      paymentMethod === 'DINHEIRO'
                        ? 'border-[#70375E] bg-[#70375E]/5 ring-2 ring-[#70375E]'
                        : 'border-gray-200 bg-white hover:bg-gray-50'
                    }`}
                  >
                    <div className="flex items-center justify-between w-full mb-1">
                      <Banknote className="w-4 h-4 text-emerald-600" />
                      {paymentMethod === 'DINHEIRO' && (
                        <span className="w-2 h-2 rounded-full bg-[#70375E]" />
                      )}
                    </div>
                    <span className="font-bold text-xs text-gray-900 block">Dinheiro na Entrega</span>
                    <span className="text-[10px] text-gray-500">Pague ao motoboy</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setPaymentMethod('TPA_ENTREGA')}
                    className={`p-3 rounded-xl border text-left flex flex-col justify-between transition ${
                      paymentMethod === 'TPA_ENTREGA'
                        ? 'border-[#70375E] bg-[#70375E]/5 ring-2 ring-[#70375E]'
                        : 'border-gray-200 bg-white hover:bg-gray-50'
                    }`}
                  >
                    <div className="flex items-center justify-between w-full mb-1">
                      <CreditCard className="w-4 h-4 text-sky-600" />
                      {paymentMethod === 'TPA_ENTREGA' && (
                        <span className="w-2 h-2 rounded-full bg-[#70375E]" />
                      )}
                    </div>
                    <span className="font-bold text-xs text-gray-900 block">TPA / Multicaixa</span>
                    <span className="text-[10px] text-gray-500">Cartão na entrega</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setPaymentMethod('TRANSFERENCIA_MCX')}
                    className={`p-3 rounded-xl border text-left flex flex-col justify-between transition ${
                      paymentMethod === 'TRANSFERENCIA_MCX'
                        ? 'border-[#70375E] bg-[#70375E]/5 ring-2 ring-[#70375E]'
                        : 'border-gray-200 bg-white hover:bg-gray-50'
                    }`}
                  >
                    <div className="flex items-center justify-between w-full mb-1">
                      <CreditCard className="w-4 h-4 text-purple-600" />
                      {paymentMethod === 'TRANSFERENCIA_MCX' && (
                        <span className="w-2 h-2 rounded-full bg-[#70375E]" />
                      )}
                    </div>
                    <span className="font-bold text-xs text-gray-900 block">MCX / Transferência</span>
                    <span className="text-[10px] text-gray-500">Comprovativo anexo</span>
                  </button>
                </div>

                {/* Sub-opções se for DINHEIRO (Troco) */}
                {paymentMethod === 'DINHEIRO' && (
                  <div className="bg-emerald-50/70 border border-emerald-200 rounded-xl p-3 space-y-2 text-xs text-emerald-950 animate-in fade-in">
                    <span className="font-bold block">Precisa de troco para a entrega?</span>
                    <div className="flex flex-wrap gap-2">
                      {[
                        { id: 'none', label: 'Não preciso de troco' },
                        { id: '5000', label: '5.000 Kz' },
                        { id: '10000', label: '10.000 Kz' },
                        { id: '20000', label: '20.000 Kz' },
                        { id: '50000', label: '50.000 Kz' },
                        { id: 'custom', label: 'Outro valor' },
                      ].map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => setCashChangeFor(opt.id)}
                          className={`px-2.5 py-1 rounded-lg font-bold text-[11px] transition ${
                            cashChangeFor === opt.id
                              ? 'bg-emerald-700 text-white shadow-xs'
                              : 'bg-white text-emerald-900 border border-emerald-300 hover:bg-emerald-100'
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>

                    {cashChangeFor === 'custom' && (
                      <div className="pt-1">
                        <input
                          type="text"
                          placeholder="Informe a nota que tem (ex: 30.000 Kz)"
                          value={customChangeAmount}
                          onChange={(e) => setCustomChangeAmount(e.target.value)}
                          className="w-full px-3 py-1.5 bg-white border border-emerald-300 rounded-lg text-xs text-gray-800"
                        />
                      </div>
                    )}
                  </div>
                )}

                {/* Sub-opções se for TPA */}
                {paymentMethod === 'TPA_ENTREGA' && (
                  <div className="bg-sky-50 border border-sky-200 rounded-xl p-3 text-xs text-sky-900 animate-in fade-in">
                    <p className="font-bold">Terminal Multicaixa com o Estafeta:</p>
                    <p className="text-[11px] text-sky-800 mt-0.5">
                      O motoboy levará a máquina de TPA portátil autorizada para efetuar o pagamento com cartão Multicaixa no momento da receção.
                    </p>
                  </div>
                )}

                {/* Sub-opções se for TRANSFERÊNCIA / MCX (Dados Bancários & Upload de Comprovativo) */}
                {paymentMethod === 'TRANSFERENCIA_MCX' && (
                  <div className="bg-purple-50/80 border border-purple-200 rounded-2xl p-3.5 space-y-3 text-xs text-purple-950 animate-in fade-in">
                    <div className="flex items-center justify-between">
                      <span className="font-black text-xs uppercase tracking-wider">
                        Contas Oficiais para Transferência / MCX
                      </span>
                      <span className="text-[10px] bg-purple-200 text-purple-900 font-black px-2 py-0.5 rounded-full">
                        Titular: Azenide (SU), LDA
                      </span>
                    </div>

                    {effectiveBankDetails?.map((bank, i) => (
                      <div key={i} className="bg-white rounded-xl p-2.5 border border-purple-200 space-y-1">
                        <div className="flex justify-between items-center">
                          <span className="font-bold text-gray-900">{bank.bankName}</span>
                          <span className="text-[10px] text-gray-500 font-mono">
                            MCX: {bank.mcxPhone}
                          </span>
                        </div>
                        <div className="flex items-center justify-between bg-gray-50 px-2 py-1 rounded-lg">
                          <span className="font-mono text-[11px] text-gray-800 select-all font-bold">
                            {bank.iban}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleCopyIban(bank.iban)}
                            className="text-[10px] text-[#70375E] font-bold hover:underline flex items-center gap-1"
                          >
                            {copiedIban === bank.iban ? (
                              <span className="text-emerald-600 flex items-center gap-0.5 font-bold">
                                <Check className="w-3 h-3" /> Copiado
                              </span>
                            ) : (
                              <span className="flex items-center gap-0.5">
                                <Copy className="w-3 h-3" /> Copiar
                              </span>
                            )}
                          </button>
                        </div>
                      </div>
                    ))}

                    {/* Campo de Upload de Comprovativo */}
                    <div className="pt-1">
                      <label className="block text-[11px] font-black text-purple-950 mb-1">
                        Anexar Comprovativo de Pagamento / Print MCX (Opcional ou via WhatsApp):
                      </label>
                      <label className="border-2 border-dashed border-purple-300 hover:border-purple-500 bg-white rounded-xl p-3 flex items-center justify-center gap-2 cursor-pointer transition">
                        <UploadCloud className="w-4 h-4 text-purple-600" />
                        <span className="text-xs font-bold text-purple-900">
                          {receiptFileName ? `Anexado: ${receiptFileName}` : 'Carregar imagem do comprovativo'}
                        </span>
                        <input
                          type="file"
                          accept="image/*,application/pdf"
                          onChange={handleFileUpload}
                          className="hidden"
                        />
                      </label>
                      {paymentReceiptUrl && (
                        <div className="mt-2 flex items-center gap-2">
                          <img
                            src={paymentReceiptUrl}
                            alt="Prévia do comprovativo"
                            className="w-12 h-12 object-cover rounded-lg border border-purple-300"
                          />
                          <span className="text-[11px] text-purple-800 font-medium">
                            Comprovativo pronto para envio à equipa.
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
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

              {/* Submit Buttons */}
              <div className="space-y-2">
                <button
                  id="checkout-confirm-whatsapp-btn"
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-3.5 px-4 rounded-xl bg-[#25D366] hover:bg-[#20ba5a] active:scale-98 text-white font-extrabold text-sm flex items-center justify-center gap-2 shadow-lg transition disabled:opacity-50"
                >
                  <WhatsAppIcon className="w-5 h-5" />
                  <span>
                    {isSubmitting ? 'A abrir WhatsApp...' : 'Enviar Pedido para WhatsApp'}
                  </span>
                </button>

                <button
                  id="checkout-confirm-direct-btn"
                  type="button"
                  disabled={isSubmitting}
                  onClick={() => finalizeOrder(false)}
                  className="w-full py-2.5 px-4 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-800 font-bold text-xs flex items-center justify-center gap-1.5 transition disabled:opacity-50"
                >
                  <Send className="w-3.5 h-3.5 text-[#70375E]" />
                  <span>Concluir Pedido Sem WhatsApp</span>
                </button>
              </div>
            </form>
          )}
        </div>
      </div>

      {/* Modal de Impressão Térmica / Recibo PDF do Cliente */}
      {completedOrder && (
        <ThermalReceiptModal
          order={completedOrder}
          isOpen={isReceiptOpen}
          onClose={() => setIsReceiptOpen(false)}
        />
      )}

      {/* Modal de Acompanhamento no Mapa em Tempo Real */}
      {completedOrder && (
        <OrderTrackingModal
          order={completedOrder}
          isOpen={isTrackingOpen}
          onClose={() => setIsTrackingOpen(false)}
        />
      )}
    </div>
  );
};
