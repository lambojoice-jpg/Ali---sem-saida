import React, { useState, useEffect } from 'react';
import {
  X,
  MapPin,
  Clock,
  CheckCircle2,
  Package,
  Bike,
  Phone,
  Share2,
  AlertCircle,
  Search,
  Printer,
  ChevronRight,
  ShieldCheck,
  CreditCard,
  Banknote,
  Navigation,
} from 'lucide-react';
import { WhatsAppIcon } from './SocialIcons';
import { Order, OrderStatus } from '../types';
import { formatKwanza, STORE_CONFIG } from '../config/storeConfig';
import { findOrderByNumber } from '../utils/customerHistory';
import { trackOrderPublic } from '../lib/supabase';
import { ThermalReceiptModal } from './admin/ThermalReceiptModal';

interface OrderTrackingModalProps {
  order?: Order | null;
  orderNumberQuery?: string;
  isOpen: boolean;
  onClose: () => void;
}

// Coordenadas das Zonas de Luanda no mapa SVG ilustrado (viewBox: 0 0 600 600)
const LUANDA_ZONE_COORDS: Record<string, { x: number; y: number; label: string }> = {
  'morro-bento': { x: 230, y: 310, label: 'Morro Bento' },
  'sao-paulo': { x: 330, y: 190, label: 'São Paulo' },
  'talatona': { x: 220, y: 390, label: 'Talatona' },
  'maianga': { x: 290, y: 240, label: 'Maianga' },
  'mutamba': { x: 310, y: 150, label: 'Mutamba' },
  'samba': { x: 260, y: 270, label: 'Samba' },
  'palanca': { x: 340, y: 290, label: 'Palanca' },
  'kilamba': { x: 200, y: 510, label: 'Kilamba' },
  'benfica': { x: 180, y: 460, label: 'Benfica' },
  'viana': { x: 440, y: 330, label: 'Viana' },
  'cacuaco': { x: 470, y: 130, label: 'Cacuaco' },
};

export const OrderTrackingModal: React.FC<OrderTrackingModalProps> = ({
  order: initialOrder,
  orderNumberQuery,
  isOpen,
  onClose,
}) => {
  const [searchInput, setSearchInput] = useState('');
  const [currentOrder, setCurrentOrder] = useState<Order | null>(null);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [isSearching, setIsSearching] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [isReceiptModalOpen, setIsReceiptModalOpen] = useState(false);

  useEffect(() => {
    setSearchError(null);
    if (initialOrder) {
      setCurrentOrder(initialOrder);
      setSearchInput(initialOrder.orderNumber);
    } else if (orderNumberQuery) {
      setSearchInput(orderNumberQuery);
      const found = findOrderByNumber(orderNumberQuery);
      setCurrentOrder(found || null);
      // Refresh live status from server so tracking links work across devices
      let cancelled = false;
      setIsSearching(true);
      void trackOrderPublic(orderNumberQuery)
        .then((remote) => {
          if (cancelled) return;
          if (remote) {
            setCurrentOrder((prev) => ({ ...(prev || {}), ...remote } as Order));
            setSearchError(null);
          } else if (!found) {
            setSearchError(
              `Não encontramos nenhuma encomenda com o identificador "${orderNumberQuery}". Verifique o número ou confirme se a encomenda foi concluída.`
            );
          }
        })
        .finally(() => {
          if (!cancelled) setIsSearching(false);
        });
      return () => {
        cancelled = true;
      };
    }
  }, [initialOrder, orderNumberQuery]);

  if (!isOpen) return null;

  const handleSearchOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    const query = searchInput.trim();
    if (!query) return;
    setSearchError(null);
    setIsSearching(true);

    const localFound = findOrderByNumber(query);
    if (localFound) {
      setCurrentOrder(localFound);
    }

    try {
      const remoteFound = await trackOrderPublic(query);
      if (remoteFound) {
        setCurrentOrder((prev) =>
          localFound
            ? ({ ...localFound, ...remoteFound } as Order)
            : ({ ...(prev || {}), ...remoteFound } as Order)
        );
        return;
      }
      if (!localFound) {
        setSearchError(
          `Não encontramos nenhuma encomenda com o identificador "${query}". Verifique o número digitado.`
        );
      }
    } finally {
      setIsSearching(false);
    }
  };

  const handleCopyTrackingLink = () => {
    if (!currentOrder) return;
    const cleanNum = currentOrder.orderNumber.replace(/^#/, '');
    const url = `${window.location.origin}${window.location.pathname}?track=${encodeURIComponent(cleanNum)}`;
    const done = () => {
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 3000);
    };
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      navigator.clipboard.writeText(url).then(done).catch(() => {
        try {
          const ta = document.createElement('textarea');
          ta.value = url;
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
    }
  };

  // Coordenadas da Loja (Morro Bento)
  const storeCoord = { x: 230, y: 310, label: 'Sem Saída (Morro Bento)' };

  // Coordenadas do Destino
  const zoneKey = (currentOrder?.customer.zoneId || '').toLowerCase();
  const destCoord =
    LUANDA_ZONE_COORDS[zoneKey] ||
    Object.entries(LUANDA_ZONE_COORDS).find(([key]) =>
      (currentOrder?.customer.zoneName || '').toLowerCase().includes(key)
    )?.[1] || { x: 290, y: 250, label: currentOrder?.customer.zoneName || 'Luanda' };

  // Posição calculada do estafeta ao longo da rota
  const getCourierPosition = (status?: OrderStatus) => {
    if (status === 'PENDENTE') return { x: storeCoord.x, y: storeCoord.y };
    if (status === 'EM_PREPARACAO') return { x: storeCoord.x + 10, y: storeCoord.y - 10 };
    if (status === 'A_CAMINHO') {
      return {
        x: storeCoord.x + (destCoord.x - storeCoord.x) * 0.65,
        y: storeCoord.y + (destCoord.y - storeCoord.y) * 0.65,
      };
    }
    if (status === 'ENTREGUE') return { x: destCoord.x, y: destCoord.y };
    return { x: storeCoord.x, y: storeCoord.y };
  };

  const courierPos = getCourierPosition(currentOrder?.status);

  // Status Stepper Data
  const steps = [
    {
      id: 'PENDENTE',
      title: 'Pedido Recebido',
      desc: 'Registado no sistema e aguardando confirmação da loja',
      icon: Clock,
      isActive: currentOrder?.status === 'PENDENTE',
      isCompleted:
        currentOrder?.status === 'EM_PREPARACAO' ||
        currentOrder?.status === 'A_CAMINHO' ||
        currentOrder?.status === 'ENTREGUE',
    },
    {
      id: 'EM_PREPARACAO',
      title: 'Em Separação no Armazém',
      desc: 'Artigos conferidos, embalados e preparados para entrega',
      icon: Package,
      isActive: currentOrder?.status === 'EM_PREPARACAO',
      isCompleted:
        currentOrder?.status === 'A_CAMINHO' || currentOrder?.status === 'ENTREGUE',
    },
    {
      id: 'A_CAMINHO',
      title: 'A Caminho com o Motoboy',
      desc: 'Estafeta em trânsito com a sua encomenda em Luanda',
      icon: Bike,
      isActive: currentOrder?.status === 'A_CAMINHO',
      isCompleted: currentOrder?.status === 'ENTREGUE',
    },
    {
      id: 'ENTREGUE',
      title: 'Entregue com Sucesso',
      desc: 'Mercadoria entregue no destino e confirmada',
      icon: CheckCircle2,
      isActive: currentOrder?.status === 'ENTREGUE',
      isCompleted: currentOrder?.status === 'ENTREGUE',
    },
  ];

  return (
    <div
      id="tracking-modal-overlay"
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4 overflow-y-auto animate-in fade-in duration-200"
    >
      <div
        id="tracking-modal-card"
        className="bg-white w-full max-w-2xl rounded-t-3xl sm:rounded-3xl shadow-2xl overflow-hidden max-h-[94vh] flex flex-col animate-in slide-in-from-bottom duration-300"
      >
        {/* Top Header */}
        <div className="bg-gradient-to-r from-[#8F0A4F] via-[#C20E6D] to-[#6E063C] text-white px-5 py-4 flex items-center justify-between shrink-0 shadow-md">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-white/10 flex items-center justify-center text-white border border-white/20">
              <Navigation className="w-5 h-5 text-[#ECA172] animate-pulse" />
            </div>
            <div>
              <h3 className="font-bold text-base sm:text-lg flex items-center gap-2">
                <span>Rastreio de Encomenda em Tempo Real</span>
              </h3>
              <p className="text-[11px] text-white/80">
                Acompanhamento com mapa interativo de entregas de Luanda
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

        {/* Modal Body */}
        <div className="overflow-y-auto p-4 sm:p-6 space-y-6 flex-1 bg-gray-50/50">
          {/* Campo de Pesquisa Rápida de Encomenda */}
          <form onSubmit={handleSearchOrder} className="relative">
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  placeholder="Introduza o N.º da Encomenda (ex: #LS-000124)..."
                  className="w-full pl-10 pr-4 py-2.5 bg-white border border-gray-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-[#70375E] font-mono"
                />
              </div>
              <button
                type="submit"
                disabled={isSearching}
                className="px-4 py-2.5 bg-[#70375E] hover:bg-[#582749] disabled:opacity-60 text-white rounded-xl text-xs sm:text-sm font-bold transition shadow-xs flex items-center gap-1.5 shrink-0"
              >
                <span>{isSearching ? 'A procurar...' : 'Localizar'}</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
            {searchError && (
              <div className="mt-2.5 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{searchError}</span>
              </div>
            )}
          </form>

          {currentOrder ? (
            <>
              {/* Order Status Highlight Card */}
              <div className="bg-white rounded-2xl p-4 sm:p-5 border border-gray-200 shadow-xs">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-gray-100">
                  <div>
                    <span className="text-[10px] font-black uppercase tracking-wider text-gray-400">
                      Código de Rastreamento
                    </span>
                    <h4 className="text-xl sm:text-2xl font-black text-[#70375E] tracking-tight">
                      {currentOrder.orderNumber}
                    </h4>
                    <p className="text-xs text-gray-500 mt-0.5">
                      Registada em{' '}
                      {new Date(currentOrder.createdAt).toLocaleDateString('pt-AO', {
                        day: '2-digit',
                        month: 'short',
                        year: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <span
                      className={`px-3 py-1.5 rounded-xl text-xs font-black uppercase tracking-wider border shadow-2xs ${
                        currentOrder.status === 'ENTREGUE'
                          ? 'bg-emerald-100 text-emerald-900 border-emerald-300'
                          : currentOrder.status === 'A_CAMINHO'
                          ? 'bg-sky-100 text-sky-900 border-sky-300 animate-pulse'
                          : currentOrder.status === 'EM_PREPARACAO'
                          ? 'bg-purple-100 text-purple-900 border-purple-300'
                          : currentOrder.status === 'CANCELADO'
                          ? 'bg-rose-100 text-rose-900 border-rose-300'
                          : 'bg-amber-100 text-amber-900 border-amber-300'
                      }`}
                    >
                      {currentOrder.status === 'A_CAMINHO'
                        ? '🏍️ A CAMINHO DO DESTINO'
                        : currentOrder.status === 'EM_PREPARACAO'
                        ? '📦 EM SEPARAÇÃO'
                        : currentOrder.status === 'ENTREGUE'
                        ? '✅ ENTREGUE'
                        : currentOrder.status === 'CANCELADO'
                        ? '❌ CANCELADO'
                        : '⏳ AGUARDANDO CONFIRMAÇÃO'}
                    </span>

                    <button
                      type="button"
                      onClick={handleCopyTrackingLink}
                      className="p-2 text-gray-500 hover:text-[#70375E] hover:bg-gray-100 rounded-xl border border-gray-200 transition"
                      title="Copiar link direto de rastreio"
                    >
                      <Share2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {copiedLink && (
                  <div className="mt-2 py-1.5 px-3 bg-emerald-50 text-emerald-800 border border-emerald-200 rounded-lg text-xs font-bold text-center animate-in fade-in">
                    Link de rastreio copiado! Pode partilhar pelo WhatsApp.
                  </div>
                )}

                {/* Stepper Visual */}
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-2.5 pt-4">
                  {steps.map((step, idx) => {
                    const Icon = step.icon;
                    return (
                      <div
                        key={step.id}
                        className={`p-3 rounded-xl border transition-all ${
                          step.isActive
                            ? 'bg-[#70375E]/5 border-[#70375E] shadow-xs'
                            : step.isCompleted
                            ? 'bg-emerald-50/50 border-emerald-200'
                            : 'bg-gray-50/50 border-gray-200 opacity-60'
                        }`}
                      >
                        <div className="flex items-center gap-2 mb-1.5">
                          <div
                            className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                              step.isActive
                                ? 'bg-[#70375E] text-white shadow-xs'
                                : step.isCompleted
                                ? 'bg-emerald-600 text-white'
                                : 'bg-gray-300 text-gray-700'
                            }`}
                          >
                            {step.isCompleted && !step.isActive ? '✓' : idx + 1}
                          </div>
                          <span
                            className={`text-xs font-bold truncate ${
                              step.isActive
                                ? 'text-[#70375E]'
                                : step.isCompleted
                                ? 'text-emerald-900'
                                : 'text-gray-600'
                            }`}
                          >
                            {step.title}
                          </span>
                        </div>
                        <p className="text-[10px] text-gray-500 line-clamp-2 leading-relaxed">
                          {step.desc}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* MAPA ILUSTRADO INTERATIVO DE LUANDA COM PIN EM TEMPO REAL */}
              <div className="bg-white rounded-2xl p-4 sm:p-5 border border-gray-200 shadow-xs space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-[#70375E]" />
                    <h5 className="font-bold text-gray-900 text-sm">
                      Itinerário da Entrega em Luanda
                    </h5>
                  </div>
                  <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-200 flex items-center gap-1">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
                    <span>Tempo estimado: ~35 a 45 min</span>
                  </span>
                </div>

                {/* SVG MAP CONTAINER */}
                <div className="relative w-full h-[280px] sm:h-[320px] bg-[#E8F1F5] rounded-2xl overflow-hidden border border-gray-200 shadow-inner">
                  <svg
                    viewBox="0 0 600 600"
                    className="w-full h-full object-cover select-none"
                    preserveAspectRatio="xMidYMid slice"
                  >
                    <defs>
                      {/* Gradiente do Oceano Atlântico */}
                      <linearGradient id="oceanGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor="#C4E0E5" />
                        <stop offset="100%" stopColor="#98D1DA" />
                      </linearGradient>

                      {/* Gradiente da Costa de Luanda */}
                      <linearGradient id="landGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor="#F9F7F4" />
                        <stop offset="100%" stopColor="#EFECE6" />
                      </linearGradient>

                      {/* Gradiente da Linha de Rota */}
                      <linearGradient id="routeGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor="#70375E" />
                        <stop offset="100%" stopColor="#E27B88" />
                      </linearGradient>

                      <filter id="shadowFilter" x="-20%" y="-20%" width="140%" height="140%">
                        <feDropShadow dx="0" dy="2" stdDeviation="3" floodOpacity="0.3" />
                      </filter>
                    </defs>

                    {/* Fundo do Oceano Atlântico */}
                    <rect width="600" height="600" fill="url(#oceanGrad)" />

                    {/* Forma da Terra / Costa de Luanda */}
                    <path
                      d="M 100 600 
                         L 150 480 
                         Q 190 420 220 360 
                         T 240 270 
                         Q 270 200 310 160 
                         Q 360 130 430 110 
                         L 600 90 
                         L 600 600 Z"
                      fill="url(#landGrad)"
                      stroke="#DDD6CE"
                      strokeWidth="2"
                    />

                    {/* Ilha de Luanda (Cabo da Ilha) */}
                    <path
                      d="M 270 220 
                         Q 260 160 300 120 
                         Q 315 110 320 125 
                         Q 290 170 285 220 Z"
                      fill="#FAF8F5"
                      stroke="#C8C0B5"
                      strokeWidth="1.5"
                    />

                    {/* Principais Vias Rodoviárias de Luanda */}
                    {/* Estrada da Samba / 21 de Janeiro */}
                    <path
                      d="M 180 500 Q 220 390 260 270 L 300 180"
                      fill="none"
                      stroke="#CBD5E1"
                      strokeWidth="5"
                      strokeLinecap="round"
                    />
                    {/* Av. Deolinda Rodrigues / Estrada de Catete */}
                    <path
                      d="M 300 180 Q 360 260 480 320"
                      fill="none"
                      stroke="#CBD5E1"
                      strokeWidth="5"
                      strokeLinecap="round"
                    />
                    {/* Via Expressa Fidel Castro */}
                    <path
                      d="M 160 490 Q 260 460 450 340 L 520 200"
                      fill="none"
                      stroke="#E2E8F0"
                      strokeWidth="4"
                      strokeDasharray="4,4"
                    />

                    {/* Labels de Bairros de Luanda */}
                    {Object.entries(LUANDA_ZONE_COORDS).map(([key, zone]) => (
                      <g key={key} opacity="0.75">
                        <circle cx={zone.x} cy={zone.y} r="2.5" fill="#94A3B8" />
                        <text
                          x={zone.x + 4}
                          y={zone.y + 3}
                          fontSize="9"
                          fontFamily="sans-serif"
                          fontWeight="bold"
                          fill="#64748B"
                        >
                          {zone.label}
                        </text>
                      </g>
                    ))}

                    {/* ROTA ATIVA: Da Loja ao Destino */}
                    <path
                      d={`M ${storeCoord.x} ${storeCoord.y} Q ${(storeCoord.x + destCoord.x) / 2 + 20} ${
                        (storeCoord.y + destCoord.y) / 2 - 20
                      } ${destCoord.x} ${destCoord.y}`}
                      fill="none"
                      stroke="url(#routeGrad)"
                      strokeWidth="4"
                      strokeDasharray="6,4"
                      className="animate-dash"
                    />

                    {/* PIN DA LOJA (ORIGEM) */}
                    <g transform={`translate(${storeCoord.x}, ${storeCoord.y})`} filter="url(#shadowFilter)">
                      <circle r="12" fill="#70375E" opacity="0.2" className="animate-ping" />
                      <circle r="8" fill="#70375E" stroke="#FFFFFF" strokeWidth="2" />
                      <circle r="3" fill="#ECA172" />
                    </g>

                    {/* PIN DO DESTINO (CLIENTE) */}
                    <g transform={`translate(${destCoord.x}, ${destCoord.y})`} filter="url(#shadowFilter)">
                      <circle r="14" fill="#E27B88" opacity="0.25" className="animate-ping" />
                      <circle r="9" fill="#E27B88" stroke="#FFFFFF" strokeWidth="2" />
                      <circle r="3.5" fill="#FFFFFF" />
                    </g>

                    {/* ESTAFETA / MOTO EM TRÂNSITO */}
                    <g
                      transform={`translate(${courierPos.x}, ${courierPos.y})`}
                      filter="url(#shadowFilter)"
                      className="transition-all duration-1000"
                    >
                      <circle r="15" fill="#0284C7" stroke="#FFFFFF" strokeWidth="2.5" />
                      {/* Ícone simplificado de moto em SVG */}
                      <circle cx="-5" cy="4" r="3" fill="none" stroke="#FFFFFF" strokeWidth="1.5" />
                      <circle cx="5" cy="4" r="3" fill="none" stroke="#FFFFFF" strokeWidth="1.5" />
                      <path d="M -5 4 L 0 0 L 5 4 M -2 0 L 2 -4" stroke="#FFFFFF" strokeWidth="1.5" />
                    </g>
                  </svg>

                  {/* Legenda Flutuante sobre o Mapa */}
                  <div className="absolute bottom-3 left-3 right-3 bg-white/95 backdrop-blur-xs rounded-xl p-2.5 border border-gray-200 shadow-sm flex items-center justify-between text-xs">
                    <div className="flex items-center gap-3">
                      <div className="flex items-center gap-1.5">
                        <span className="w-3 h-3 rounded-full bg-[#70375E] border border-white shrink-0" />
                        <span className="font-bold text-gray-800 text-[11px]">Loja Sem Saída</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <span className="w-3 h-3 rounded-full bg-[#E27B88] border border-white shrink-0" />
                        <span className="font-bold text-gray-800 text-[11px]">
                          {currentOrder.customer.zoneName}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center gap-1 text-[#0284C7] font-bold text-[11px]">
                      <span>Estafeta em trânsito</span>
                    </div>
                  </div>
                </div>

                {/* Detalhes de Morada & Contato do Entregador */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                  <div className="bg-gray-50 rounded-xl p-3 border border-gray-100 text-xs space-y-1">
                    <span className="font-bold text-gray-800 block text-[11px] uppercase tracking-wider">
                      Destinatário &amp; Morada
                    </span>
                    <p className="font-bold text-gray-900">{currentOrder.customer.name}</p>
                    <p className="text-gray-600">
                      {currentOrder.customer.address} ({currentOrder.customer.zoneName})
                    </p>
                    <p className="text-gray-500 italic">
                      Ref: {currentOrder.customer.reference}
                    </p>
                  </div>

                  <div className="bg-gray-50 rounded-xl p-3 border border-gray-100 text-xs space-y-1">
                    <span className="font-bold text-gray-800 block text-[11px] uppercase tracking-wider">
                      Contacto de Apoio / Estafeta
                    </span>
                    <p className="font-bold text-gray-900">
                      {currentOrder.driverName || 'António Manuel (Estafeta Sem Saída)'}
                    </p>
                    <p className="text-gray-600">
                      Telefone:{' '}
                      <a
                        href={`tel:${currentOrder.driverPhone || STORE_CONFIG.phonePrimary}`}
                        className="text-[#70375E] font-bold hover:underline"
                      >
                        {currentOrder.driverPhone || STORE_CONFIG.phonePrimary}
                      </a>
                    </p>
                    <div className="pt-1 flex gap-2">
                      <a
                        href={`https://wa.me/${STORE_CONFIG.phonePrimary.replace(
                          /\D/g,
                          ''
                        )}?text=${encodeURIComponent(
                          `Olá, estou a acompanhar a encomenda ${currentOrder.orderNumber} para ${currentOrder.customer.zoneName}. Gostaria de informações.`
                        )}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-2.5 py-1 bg-[#25D366] text-white rounded-lg font-bold text-[11px] flex items-center gap-1 hover:bg-[#1EBE5D] transition"
                      >
                        <WhatsAppIcon className="w-3.5 h-3.5" />
                        <span>WhatsApp Loja</span>
                      </a>
                    </div>
                  </div>
                </div>
              </div>

              {/* Informações de Pagamento & Itens */}
              <div className="bg-white rounded-2xl p-4 sm:p-5 border border-gray-200 shadow-xs space-y-3">
                <div className="flex items-center justify-between border-b border-gray-100 pb-3">
                  <div className="flex items-center gap-2">
                    {currentOrder.paymentMethod === 'TRANSFERENCIA_MCX' ? (
                      <CreditCard className="w-4 h-4 text-purple-600" />
                    ) : (
                      <Banknote className="w-4 h-4 text-emerald-600" />
                    )}
                    <span className="text-xs font-bold text-gray-800 uppercase">
                      Método de Pagamento:
                    </span>
                    <span className="text-xs font-black text-[#70375E]">
                      {currentOrder.paymentMethod === 'TRANSFERENCIA_MCX'
                        ? 'Transferência / Multicaixa Express'
                        : currentOrder.paymentMethod === 'TPA_ENTREGA'
                        ? 'TPA / Cartão na Entrega'
                        : 'Dinheiro na Entrega'}
                      {currentOrder.cashChangeFor
                        ? ` (Troco para ${formatKwanza(currentOrder.cashChangeFor)})`
                        : ''}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => setIsReceiptModalOpen(true)}
                    className="px-3 py-1.5 bg-gray-100 hover:bg-gray-200 text-gray-800 rounded-xl text-xs font-bold transition flex items-center gap-1.5"
                  >
                    <Printer className="w-3.5 h-3.5" />
                    <span>Ver Recibo / Guia</span>
                  </button>
                </div>

                {/* Comprovativo MCX se houver */}
                {currentOrder.paymentReceiptUrl && (
                  <div className="p-3 bg-purple-50 rounded-xl border border-purple-200 text-xs">
                    <span className="font-bold text-purple-900 block mb-1">
                      Comprovativo de Pagamento Multicaixa Anexado:
                    </span>
                    <img
                      src={currentOrder.paymentReceiptUrl}
                      alt="Comprovativo MCX"
                      className="max-h-36 rounded-lg border border-purple-300 object-contain bg-white"
                    />
                  </div>
                )}

                {/* Resumo de Artigos */}
                <div className="space-y-1.5 pt-1">
                  <span className="text-xs font-bold text-gray-500 uppercase tracking-wider block">
                    Artigos Encomendados ({currentOrder.items.length})
                  </span>
                  {currentOrder.items.map((item, idx) => (
                    <div key={idx} className="flex justify-between text-xs py-1 border-b border-gray-50">
                      <span className="text-gray-800">
                        <strong className="text-[#70375E]">{item.quantity}x</strong> {item.name}
                      </span>
                      <span className="font-bold text-gray-900">{formatKwanza(item.subtotal)}</span>
                    </div>
                  ))}

                  <div className="pt-2 flex justify-between text-xs text-gray-600">
                    <span>Taxa de Entrega ({currentOrder.customer.zoneName})</span>
                    <span>{formatKwanza(currentOrder.deliveryFee)}</span>
                  </div>

                  <div className="pt-1 flex justify-between text-sm font-black text-[#70375E] border-t border-gray-200">
                    <span>Total a Cobrar</span>
                    <span>{formatKwanza(currentOrder.total)}</span>
                  </div>
                </div>
              </div>
            </>
          ) : (
            <div className="text-center py-10 bg-white rounded-2xl border border-gray-200 p-6 space-y-3">
              <Package className="w-12 h-12 text-gray-300 mx-auto" />
              <h4 className="font-bold text-gray-800 text-sm">Pesquisar Encomenda</h4>
              <p className="text-xs text-gray-500 max-w-sm mx-auto">
                Introduza o número da sua encomenda (ex: <strong>#LS-000124</strong>) no campo acima para acompanhar a rota do motoboy no mapa de Luanda.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Recibo / Guia Térmica Modal */}
      {currentOrder && isReceiptModalOpen && (
        <ThermalReceiptModal
          order={currentOrder}
          isOpen={isReceiptModalOpen}
          onClose={() => setIsReceiptModalOpen(false)}
        />
      )}
    </div>
  );
};
