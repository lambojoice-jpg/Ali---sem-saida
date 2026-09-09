import React, { useState, useEffect, useRef } from 'react';
import {
  Clock,
  Heart,
  Phone,
  MapPin,
  Building,
  Smartphone,
  Download,
  ExternalLink,
  ChevronRight,
  Database,
  ArrowLeft,
  CheckCircle,
  ShieldCheck,
  Lock,
  Navigation,
  Printer,
  ShoppingBag,
  Search,
} from 'lucide-react';
import {
  TikTokIcon,
  InstagramIcon,
  YouTubeIcon,
  FacebookIcon,
  WhatsAppIcon,
} from '../components/SocialIcons';
import { Order, Product } from '../types';
import { STORE_CONFIG, formatKwanza } from '../config/storeConfig';
import { getLocalOrders, getSupabaseConfig, EVENT_ORDERS_UPDATED } from '../lib/supabase';
import { ProductCard } from '../components/ProductCard';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { BrandLogo } from '../components/BrandLogo';
import { OrderTrackingModal } from '../components/OrderTrackingModal';
import { ThermalReceiptModal } from '../components/admin/ThermalReceiptModal';
import { CustomerHistoryModal } from '../components/CustomerHistoryModal';

interface MoreViewProps {
  onSelectProduct: (product: Product) => void;
  onAddToCart: (product: Product) => void;
  favoriteProducts: Product[];
  isFavorite: (id: string) => boolean;
  onToggleFavorite: (id: string) => void;
  cartProductIds: string[];
  isAdmin?: boolean;
  onOpenAdmin?: () => void;
  onOpenAdminLogin?: () => void;
  onOpenAPKModal?: () => void;
}

type SubSection = 'menu' | 'orders' | 'favorites' | 'locations' | 'about' | 'android' | 'supabase';

export const MoreView: React.FC<MoreViewProps> = ({
  onSelectProduct,
  onAddToCart,
  favoriteProducts,
  isFavorite,
  onToggleFavorite,
  cartProductIds,
  isAdmin = false,
  onOpenAdmin,
  onOpenAdminLogin,
  onOpenAPKModal,
}) => {
  const [activeSubSection, setActiveSubSection] = useState<SubSection>('menu');
  const [orders, setOrders] = useState<Order[]>(() => getLocalOrders());
  const { isInstallable, isInstalled, install } = usePWAInstall();
  const supabaseConfig = getSupabaseConfig();

  // Estados dos Modais Premium
  const [trackingOrder, setTrackingOrder] = useState<Order | null>(null);
  const [receiptOrder, setReceiptOrder] = useState<Order | null>(null);
  const [isCustomerHistoryOpen, setIsCustomerHistoryOpen] = useState(false);

  // Contador síncrono de 12 cliques no cadeado para abrir o painel de login dos administradores
  const clicksRef = useRef(0);
  const secretTimerRef = useRef<NodeJS.Timeout | null>(null);
  const [clickCount, setClickCount] = useState(0);

  const handleRightsClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (secretTimerRef.current) {
      clearTimeout(secretTimerRef.current);
    }

    clicksRef.current += 1;
    const current = clicksRef.current;
    setClickCount(current);

    // Quando atinge exatamente ou mais de 12 cliques: abre o painel de login dos administradores!
    if (current >= 12) {
      clicksRef.current = 0;
      setClickCount(0);
      if (secretTimerRef.current) {
        clearTimeout(secretTimerRef.current);
      }

      try {
        if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
          navigator.vibrate(80);
        }
      } catch (_) {}

      if (onOpenAdminLogin) {
        onOpenAdminLogin();
      } else if (onOpenAdmin) {
        onOpenAdmin();
      }
      return;
    }

    // Reinicia a contagem se o utilizador parar por 5 segundos
    secretTimerRef.current = setTimeout(() => {
      clicksRef.current = 0;
      setClickCount(0);
    }, 5000);
  };

  useEffect(() => {
    const refreshOrders = () => {
      setOrders(getLocalOrders());
    };

    window.addEventListener(EVENT_ORDERS_UPDATED, refreshOrders);
    window.addEventListener('storage', refreshOrders);
    return () => {
      window.removeEventListener(EVENT_ORDERS_UPDATED, refreshOrders);
      window.removeEventListener('storage', refreshOrders);
    };
  }, []);

  const handleOpenWhatsAppContact = (phone: string) => {
    const cleanPhone = phone.replace(/[^0-9]/g, '');
    const url = `https://wa.me/${cleanPhone}?text=${encodeURIComponent(
      'Olá, Sem Saída! Gostaria de obter informações sobre os produtos e encomendas.'
    )}`;
    window.open(url, '_blank');
  };

  const handleOpenMap = (location: string) => {
    const query = encodeURIComponent(`${location}, Luanda, Angola`);
    window.open(`https://www.google.com/maps/search/?api=1&query=${query}`, '_blank');
  };

  return (
    <div id="more-view-container" className="pb-28 max-w-4xl mx-auto px-3 sm:px-6 pt-3 space-y-5">
      {/* Sub-section Header when inside an item */}
      {activeSubSection !== 'menu' && (
        <button
          onClick={() => setActiveSubSection('menu')}
          className="inline-flex items-center gap-2 text-xs font-bold text-[#70375E] bg-white border border-gray-200 px-3.5 py-2 rounded-xl hover:bg-gray-50 active:scale-95 transition"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Voltar ao Menu Principal</span>
        </button>
      )}

      {/* 1. MEUS PEDIDOS */}
      {activeSubSection === 'orders' && (
        <div className="space-y-4">
          <div>
            <h2 className="text-xl font-black text-[#222222] tracking-tight">
              Histórico de Encomendas
            </h2>
            <p className="text-xs text-gray-500">
              Pedidos realizados neste telemóvel e registados na loja
            </p>
          </div>

          {orders.length > 0 ? (
            <div className="space-y-3">
              {orders.map((order) => (
                <div
                  key={order.id}
                  className="bg-white rounded-2xl p-4 border border-gray-100 shadow-xs space-y-2.5"
                >
                  <div className="flex items-center justify-between border-b border-gray-100 pb-2">
                    <div>
                      <span className="font-extrabold text-sm text-[#70375E]">
                        {order.orderNumber}
                      </span>
                      <span className="block text-[10px] text-gray-600">
                        {new Date(order.createdAt).toLocaleDateString('pt-AO', {
                          day: '2-digit',
                          month: 'long',
                          year: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </span>
                    </div>
                    <span className="bg-amber-100 text-amber-800 text-[10px] font-extrabold px-2 py-0.5 rounded-full uppercase">
                      {order.status}
                    </span>
                  </div>

                  <div className="text-xs text-gray-700 space-y-1">
                    <p>
                      <strong>Zona:</strong> {order.customer.zoneName}
                    </p>
                    <p>
                      <strong>Artigos:</strong> {order.items.length} produto(s)
                    </p>
                    <div className="flex justify-between font-bold text-[#70375E] pt-1">
                      <span>Total:</span>
                      <span>{formatKwanza(order.total)}</span>
                    </div>
                  </div>

                  <div className="flex flex-col sm:flex-row gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => setTrackingOrder(order)}
                      className="flex-1 py-2 px-3 bg-[#70375E] hover:bg-[#582749] text-white font-bold text-xs rounded-xl flex items-center justify-center gap-1.5 transition active:scale-98 shadow-xs"
                    >
                      <Navigation className="w-3.5 h-3.5 text-[#ECA172]" />
                      <span>Rastrear no Mapa</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setReceiptOrder(order)}
                      className="py-2 px-3 bg-gray-100 hover:bg-gray-200 text-gray-800 font-bold text-xs rounded-xl flex items-center justify-center gap-1.5 transition active:scale-98"
                    >
                      <Printer className="w-3.5 h-3.5 text-gray-600" />
                      <span>Recibo</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        const text = encodeURIComponent(
                          `Olá, Sem Saída! Gostaria de consultar o estado da minha encomenda ${order.orderNumber} realizada em ${order.customer.zoneName}.`
                        );
                        window.open(
                          `https://wa.me/${STORE_CONFIG.phonePrimary.replace(/[^0-9]/g, '')}?text=${text}`,
                          '_blank'
                        );
                      }}
                      className="py-2 px-3 bg-[#25D366]/15 hover:bg-[#25D366]/25 text-[#075E54] font-bold text-xs rounded-xl flex items-center justify-center gap-1.5 transition"
                    >
                      <WhatsAppIcon className="w-3.5 h-3.5 shrink-0" />
                      <span>WhatsApp</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12 bg-white rounded-3xl border border-gray-100 p-6 space-y-2">
              <Clock className="w-10 h-10 text-gray-300 mx-auto" />
              <h3 className="font-bold text-gray-800 text-sm">Nenhum pedido recente encontrado</h3>
              <p className="text-xs text-gray-500">
                Assim que finalizar uma compra pelo WhatsApp, ela aparecerá aqui para fácil consulta.
              </p>
            </div>
          )}
        </div>
      )}

      {/* 2. FAVORITOS */}
      {activeSubSection === 'favorites' && (
        <div className="space-y-4">
          <div>
            <h2 className="text-xl font-black text-[#222222] tracking-tight">
              Os Meus Favoritos ({favoriteProducts.length})
            </h2>
            <p className="text-xs text-gray-500">
              Produtos que você guardou para consultar ou encomendar mais tarde
            </p>
          </div>

          {favoriteProducts.length > 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
              {favoriteProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  onSelect={onSelectProduct}
                  onAddToCart={onAddToCart}
                  isFavorite={isFavorite(product.id)}
                  onToggleFavorite={onToggleFavorite}
                  isInCart={cartProductIds.includes(product.id)}
                />
              ))}
            </div>
          ) : (
            <div className="text-center py-12 bg-white rounded-3xl border border-gray-100 p-6 space-y-2">
              <Heart className="w-10 h-10 text-gray-300 mx-auto" />
              <h3 className="font-bold text-gray-800 text-sm">Nenhum produto nos favoritos</h3>
              <p className="text-xs text-gray-500">
                Toque no ícone de coração nos produtos para guardá-los nesta secção.
              </p>
            </div>
          )}
        </div>
      )}

      {/* 3. ONDE ESTAMOS */}
      {activeSubSection === 'locations' && (
        <div className="space-y-4">
          <div>
            <h2 className="text-xl font-black text-[#222222] tracking-tight">
              Lojas Físicas em Luanda
            </h2>
            <p className="text-xs text-gray-500">
              Visite os nossos estabelecimentos físicos para atendimento presencial
            </p>
          </div>

          <div className="space-y-3">
            <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-xs space-y-3">
              <div className="flex items-center gap-2 text-[#70375E]">
                <MapPin className="w-5 h-5 shrink-0" />
                <h3 className="font-black text-base">Loja Morro Bento (Principal)</h3>
              </div>
              <p className="text-xs text-gray-700 leading-relaxed">
                A loja Sem Saída neste momento encontra-se localizada no <strong>Morro Bento</strong>, de frente ao <strong>Hotel Fleuma</strong>.
              </p>
              <div className="text-xs text-gray-600">
                <strong>Contacto no local:</strong> Ali Khatoun (+244 947 876 304)
              </div>
              <button
                onClick={() => handleOpenMap('Hotel Fleuma Morro Bento')}
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#70375E] hover:bg-[#582749] text-white rounded-xl text-xs font-bold transition active:scale-95"
              >
                <span>Ver no Google Maps</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-xs space-y-3">
              <div className="flex items-center gap-2 text-[#70375E]">
                <Building className="w-5 h-5 shrink-0" />
                <h3 className="font-black text-base">Sede Comercial São Paulo</h3>
              </div>
              <p className="text-xs text-gray-700 leading-relaxed">
                Rua Cônego Manuel das Neves, Bairro São Paulo, Luanda, Angola.
              </p>
              <div className="text-xs text-gray-600">
                <strong>Contacto no local:</strong> Joselito Belo (+244 947 495 751)
              </div>
              <button
                onClick={() => handleOpenMap('Rua Conego Manuel das Neves Sao Paulo Luanda')}
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-gray-800 hover:bg-black text-white rounded-xl text-xs font-bold transition active:scale-95"
              >
                <span>Ver no Google Maps</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 4. SOBRE A EMPRESA */}
      {activeSubSection === 'about' && (
        <div className="space-y-4">
          <div>
            <h2 className="text-xl font-black text-[#222222] tracking-tight">
              Sobre a Sem Saída
            </h2>
            <p className="text-xs text-gray-500">
              Identificação fiscal, compromisso com a qualidade e atendimento em Angola
            </p>
          </div>

          <div className="bg-white rounded-3xl p-5 sm:p-6 border border-gray-100 shadow-xs space-y-4 text-xs sm:text-sm text-gray-700 leading-relaxed">
            <div className="p-4 rounded-2xl bg-[#FAF6F8] border border-[#F2E8ED] space-y-1 text-xs">
              <p>
                <strong>Razão Social Oficial:</strong> {STORE_CONFIG.legalName}
              </p>
              <p>
                <strong>NIF (Número de Identificação Fiscal):</strong> {STORE_CONFIG.nif}
              </p>
              <p>
                <strong>Marca Comercial:</strong> {STORE_CONFIG.brandName} ({STORE_CONFIG.brandSubname})
              </p>
              <p>
                <strong>Sede:</strong> Luanda, República de Angola
              </p>
            </div>

            <p>
              A <strong>Sem Saída</strong> é uma referência no comércio em Luanda, oferecendo as melhores marcas e preços em eletrodomésticos, panelas de alto padrão, eletrónicos, utilidades domésticas e malas de viagem.
            </p>

            <p>
              O nosso lema <em>&ldquo;Abre, abre, abre!&rdquo;</em> simboliza a facilidade de acesso a produtos de qualidade com atendimento direto, transparente e entrega ágil na sua residência ou empresa em Luanda.
            </p>

            <div className="pt-2 border-t border-gray-100 flex flex-wrap gap-2.5 text-xs">
              <a
                href={STORE_CONFIG.facebookUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="px-3 py-1.5 rounded-lg bg-[#1877F2] text-white font-bold inline-flex items-center gap-1.5 shadow-xs hover:bg-[#166fe5] transition"
              >
                <FacebookIcon className="w-3.5 h-3.5" />
                <span>Facebook: Ali - Sem Saída</span>
                <ExternalLink className="w-3 h-3" />
              </a>
              <a
                href={STORE_CONFIG.tiktokUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="px-3 py-1.5 rounded-lg bg-gray-900 text-white font-bold inline-flex items-center gap-1.5 hover:bg-black transition shadow-xs"
              >
                <TikTokIcon className="w-3.5 h-3.5" />
                <span>TikTok: {STORE_CONFIG.tiktok}</span>
                <ExternalLink className="w-3 h-3" />
              </a>
              <a
                href={STORE_CONFIG.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="px-3 py-1.5 rounded-lg bg-gradient-to-r from-[#833ab4] via-[#fd1d1d] to-[#fcb045] text-white font-bold inline-flex items-center gap-1.5 shadow-xs hover:opacity-90 transition"
              >
                <InstagramIcon className="w-3.5 h-3.5" />
                <span>Instagram: {STORE_CONFIG.instagram}</span>
                <ExternalLink className="w-3 h-3" />
              </a>
              <a
                href={STORE_CONFIG.youtubeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="px-3 py-1.5 rounded-lg bg-[#FF0000] text-white font-bold inline-flex items-center gap-1.5 shadow-xs hover:bg-red-700 transition"
              >
                <YouTubeIcon className="w-3.5 h-3.5 rounded-xs" />
                <span>YouTube: @AliKhatoun13</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </div>
        </div>
      )}

      {/* 5. INSTALAÇÃO ANDROID & APK */}
      {activeSubSection === 'android' && (
        <div className="space-y-4">
          <div>
            <h2 className="text-xl font-black text-[#222222] tracking-tight">
              Instalação Android &amp; Google Play
            </h2>
            <p className="text-xs text-gray-500">
              Instale a aplicação nativa no seu telemóvel Android
            </p>
          </div>

          <div className="bg-white rounded-3xl p-5 sm:p-6 border border-gray-100 shadow-xs space-y-4 text-xs sm:text-sm text-gray-700">
            <div className="flex items-center gap-3 p-3.5 bg-[#FAF6F8] rounded-2xl border border-[#F2E8ED]">
              <BrandLogo size="md" shape="rounded" withRing withShadow className="shrink-0 p-0.5" />
              <div>
                <h4 className="font-extrabold text-sm text-gray-900">
                  Sem Saída — Loja Online Angola
                </h4>
                <p className="text-xs text-gray-500">
                  Pacote: <code className="text-[#70375E] font-mono">{STORE_CONFIG.androidPackageId}</code> (v1.0.0)
                </p>
              </div>
            </div>

            {isInstallable && !isInstalled ? (
              <button
                type="button"
                onClick={install}
                className="w-full py-3 px-4 bg-[#70375E] hover:bg-[#582749] text-white font-bold text-sm rounded-xl shadow-md flex items-center justify-center gap-2 active:scale-98 transition"
              >
                <Smartphone className="w-4 h-4" />
                <span>Instalar Agora no Android (1 Toque)</span>
              </button>
            ) : null}

            {onOpenAPKModal && (
              <button
                type="button"
                onClick={onOpenAPKModal}
                className="w-full py-2.5 px-4 bg-white border-2 border-[#70375E] text-[#70375E] hover:bg-[#FAF6F8] font-bold text-xs rounded-xl shadow-xs flex items-center justify-center gap-2 active:scale-98 transition"
              >
                <Download className="w-4 h-4" />
                <span>Gerar Ficheiro .APK Oficial &amp; Guia Completo</span>
              </button>
            )}

            <div className="space-y-2 text-xs">
              <h4 className="font-bold text-gray-900 text-sm">Como instalar manualmente no telemóvel:</h4>
              <ol className="list-decimal pl-5 space-y-1.5 text-gray-600">
                <li>No navegador Chrome do Android, toque no menu de <strong>3 pontos</strong> (canto superior direito).</li>
                <li>Selecione a opção <strong>&ldquo;Instalar aplicação&rdquo;</strong> ou <strong>&ldquo;Adicionar ao ecrã principal&rdquo;</strong>.</li>
                <li>O ícone oficial da Sem Saída aparecerá no seu menu de aplicações Android como um app nativo, sem barra de endereços e com carregamento instantâneo.</li>
              </ol>
            </div>
          </div>
        </div>
      )}

      {/* 6. CONFIGURAÇÃO DO SUPABASE */}
      {activeSubSection === 'supabase' && (
        <div className="space-y-4">
          <div>
            <h2 className="text-xl font-black text-[#222222] tracking-tight">
              Backend Supabase &amp; Sincronização
            </h2>
            <p className="text-xs text-gray-500">
              Estado da infraestrutura do banco de dados na nuvem
            </p>
          </div>

          <div className="bg-white rounded-3xl p-5 border border-gray-100 shadow-xs space-y-3 text-xs sm:text-sm text-gray-700">
            <div className="flex items-center gap-2">
              <span
                className={`w-3 h-3 rounded-full ${
                  supabaseConfig.isConfigured ? 'bg-emerald-500 animate-pulse' : 'bg-amber-500'
                }`}
              />
              <span className="font-bold text-sm text-gray-900">
                {supabaseConfig.isConfigured
                  ? 'Supabase Conectado (Produção)'
                  : 'Modo Armazenamento Local Seguro Ativo'}
              </span>
            </div>

            <p className="text-xs text-gray-600 leading-relaxed">
              O arquivo de schema SQL completo e pronto para execução no Supabase Dashboard está disponível em{' '}
              <code className="bg-gray-100 text-[#70375E] px-1.5 py-0.5 rounded font-mono font-bold">
                supabase-schema.sql
              </code>{' '}
              com todas as tabelas (<code>products</code>, <code>categories</code>, <code>orders</code>, <code>delivery_zones</code>), políticas RLS e índices de pesquisa.
            </p>

            <div className="p-3 bg-gray-50 rounded-xl border border-gray-200 text-xs font-mono space-y-1">
              <div>VITE_SUPABASE_URL: {supabaseConfig.url || '(Utilizando fallback local)'}</div>
              <div>MODO OFFLINE: Ativo e Resiliente</div>
              <div>TOTAL PEDIDOS GRAVADOS: {orders.length}</div>
            </div>
          </div>
        </div>
      )}

      {/* MAIN MENU LIST */}
      {activeSubSection === 'menu' && (
        <div className="space-y-4">
          {/* Official Brand Hero Profile Card */}
          <div className="bg-gradient-to-br from-[#70375E] to-[#4F1E3F] text-white p-5 rounded-3xl shadow-lg border border-[#E27B88]/20 flex items-center gap-4">
            <BrandLogo size="xl" shape="rounded" withRing withShadow className="bg-white p-1 shrink-0" />
            <div>
              <h2 className="text-lg font-black tracking-tight">Sem Saída Luanda</h2>
              <p className="text-xs text-white/80">Azenide - Comércio e Serviços (SU), LDA</p>
              <div className="flex items-center gap-2 mt-2">
                <span className="bg-[#E27B88] text-white text-[10px] font-extrabold px-2 py-0.5 rounded-full">
                  NIF: {STORE_CONFIG.nif}
                </span>
                <span className="bg-emerald-500 text-white text-[10px] font-extrabold px-2 py-0.5 rounded-full flex items-center gap-1">
                  <CheckCircle className="w-3 h-3" />
                  Loja Oficial
                </span>
              </div>
            </div>
          </div>

          {/* Quick Direct Contacts */}
          <div className="bg-white rounded-3xl p-4 border border-gray-100 shadow-xs space-y-3">
            <span className="text-xs font-bold text-gray-500 uppercase tracking-wider block px-1">
              Contactos Telefónicos &amp; WhatsApp
            </span>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {/* Ali Khatoun (Principal: 947 876 304) */}
              <div className="p-3.5 rounded-2xl bg-[#FAF6F8] border border-[#F2E8ED] flex flex-col justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-[#70375E] text-white flex items-center justify-center shrink-0 shadow-xs">
                    <Phone className="w-4 h-4 text-[#ECA172]" />
                  </div>
                  <div>
                    <span className="text-xs font-black text-gray-900 block">Ali Khatoun (Principal)</span>
                    <span className="text-xs font-bold text-[#70375E]">947 876 304</span>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <a
                    href={`tel:${STORE_CONFIG.phonePrimary}`}
                    className="flex-1 py-2 px-3 rounded-xl bg-white border border-gray-200 hover:bg-gray-50 text-[#70375E] text-xs font-bold transition flex items-center justify-center gap-1.5 active:scale-95 shadow-2xs"
                    title="Ligar para 947 876 304"
                  >
                    <Phone className="w-3.5 h-3.5" />
                    <span>Ligar</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => handleOpenWhatsAppContact(STORE_CONFIG.phonePrimary)}
                    className="flex-1 py-2 px-3 rounded-xl bg-[#25D366] hover:bg-[#20ba5a] text-white text-xs font-bold transition flex items-center justify-center gap-1.5 active:scale-95 shadow-xs"
                    title="Conversar no WhatsApp"
                  >
                    <WhatsAppIcon className="w-3.5 h-3.5 shrink-0" />
                    <span>WhatsApp</span>
                  </button>
                </div>
              </div>

              {/* Joselito Belo (Apoio: 947 495 751) */}
              <div className="p-3.5 rounded-2xl bg-gray-50 border border-gray-100 flex flex-col justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-gray-700 text-white flex items-center justify-center shrink-0 shadow-xs">
                    <Phone className="w-4 h-4 text-gray-200" />
                  </div>
                  <div>
                    <span className="text-xs font-black text-gray-900 block">Joselito Belo (Apoio)</span>
                    <span className="text-xs font-bold text-gray-700">947 495 751</span>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <a
                    href={`tel:${STORE_CONFIG.phoneSecondary}`}
                    className="flex-1 py-2 px-3 rounded-xl bg-white border border-gray-200 hover:bg-gray-50 text-gray-800 text-xs font-bold transition flex items-center justify-center gap-1.5 active:scale-95 shadow-2xs"
                    title="Ligar para 947 495 751"
                  >
                    <Phone className="w-3.5 h-3.5" />
                    <span>Ligar</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => handleOpenWhatsAppContact(STORE_CONFIG.phoneSecondary)}
                    className="flex-1 py-2 px-3 rounded-xl bg-[#25D366] hover:bg-[#20ba5a] text-white text-xs font-bold transition flex items-center justify-center gap-1.5 active:scale-95 shadow-xs"
                    title="Conversar no WhatsApp"
                  >
                    <WhatsAppIcon className="w-3.5 h-3.5 shrink-0" />
                    <span>WhatsApp</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Redes Sociais Oficiais Atualizadas */}
            <div className="pt-2 border-t border-gray-100 space-y-2">
              <span className="text-xs font-bold text-gray-500 uppercase tracking-wider block px-1">
                Redes Sociais Oficiais
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {/* TikTok */}
                <a
                  id="more-menu-tiktok-btn"
                  href={STORE_CONFIG.tiktokUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between p-3 rounded-xl bg-gray-900 hover:bg-black text-white text-xs font-bold transition active:scale-98 shadow-xs"
                >
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-lg bg-white/15 flex items-center justify-center shrink-0">
                      <TikTokIcon className="w-5 h-5" />
                    </div>
                    <div className="text-left">
                      <span className="font-bold block">TikTok Oficial</span>
                      <span className="text-[11px] font-normal text-gray-300">
                        {STORE_CONFIG.tiktok}
                      </span>
                    </div>
                  </div>
                  <ExternalLink className="w-3.5 h-3.5 opacity-70" />
                </a>

                {/* Instagram */}
                <a
                  id="more-menu-instagram-btn"
                  href={STORE_CONFIG.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between p-3 rounded-xl bg-gradient-to-r from-[#833ab4] via-[#fd1d1d] to-[#fcb045] text-white text-xs font-bold transition active:scale-98 shadow-xs"
                >
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-lg bg-white/20 flex items-center justify-center shrink-0">
                      <InstagramIcon className="w-5 h-5" />
                    </div>
                    <div className="text-left">
                      <span className="font-bold block">Instagram Oficial</span>
                      <span className="text-[11px] font-normal text-white/90">
                        {STORE_CONFIG.instagram}
                      </span>
                    </div>
                  </div>
                  <ExternalLink className="w-3.5 h-3.5 opacity-70" />
                </a>

                {/* YouTube */}
                <a
                  id="more-menu-youtube-btn"
                  href={STORE_CONFIG.youtubeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between p-3 rounded-xl bg-[#FF0000] hover:bg-red-700 text-white text-xs font-bold transition active:scale-98 shadow-xs"
                >
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-lg bg-white/20 flex items-center justify-center shrink-0">
                      <YouTubeIcon className="w-5 h-5 rounded-xs" />
                    </div>
                    <div className="text-left">
                      <span className="font-bold block">YouTube Oficial</span>
                      <span className="text-[11px] font-normal text-white/90">
                        @AliKhatoun13
                      </span>
                    </div>
                  </div>
                  <ExternalLink className="w-3.5 h-3.5 opacity-70" />
                </a>

                {/* Facebook */}
                <a
                  id="more-menu-facebook-btn"
                  href={STORE_CONFIG.facebookUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between p-3 rounded-xl bg-[#1877F2] hover:bg-[#166fe5] text-white text-xs font-bold transition active:scale-98 shadow-xs"
                >
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-lg bg-white/20 flex items-center justify-center shrink-0">
                      <FacebookIcon className="w-5 h-5" />
                    </div>
                    <div className="text-left">
                      <span className="font-bold block">Facebook Oficial</span>
                      <span className="text-[11px] font-normal text-white/90">
                        Ali - Sem Saída
                      </span>
                    </div>
                  </div>
                  <ExternalLink className="w-3.5 h-3.5 opacity-70" />
                </a>
              </div>
            </div>
          </div>

          {/* Navigation Options List */}
          <div className="bg-white rounded-3xl border border-gray-100 shadow-xs divide-y divide-gray-100 overflow-hidden text-sm">
            {/* PAINEL DO ADMINISTRADOR - Visível apenas para administradores autenticados */}
            {isAdmin && onOpenAdmin && (
              <button
                id="more-menu-admin-btn"
                onClick={onOpenAdmin}
                className="w-full p-4 flex items-center justify-between text-left bg-gradient-to-r from-[#70375E]/10 via-[#E27B88]/10 to-transparent hover:from-[#70375E]/15 hover:via-[#E27B88]/15 transition active:scale-99 border-b border-[#70375E]/10"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-[#70375E] text-[#ECA172] flex items-center justify-center shadow-xs">
                    <ShieldCheck className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-black text-gray-900 block">
                        Painel de Gestão (Administrador)
                      </span>
                      <span className="text-[10px] bg-emerald-100 text-emerald-800 font-extrabold px-2 py-0.5 rounded-full">
                        Sessão Ativa
                      </span>
                    </div>
                    <span className="text-xs text-gray-500">
                      Gerir catálogo, fotos, preços, taxas de motoboy e publicidades
                    </span>
                  </div>
                </div>
                <ChevronRight className="w-5 h-5 text-[#70375E]" />
              </button>
            )}

            {/* RASTREIO EM TEMPO REAL NO MAPA */}
            <button
              onClick={() => {
                if (orders.length > 0) {
                  setTrackingOrder(orders[0]);
                } else {
                  setIsCustomerHistoryOpen(true);
                }
              }}
              className="w-full p-4 flex items-center justify-between text-left hover:bg-gray-50 transition active:scale-99 bg-gradient-to-r from-sky-50/50 to-transparent"
            >
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-sky-100 text-sky-700 flex items-center justify-center">
                  <Navigation className="w-5 h-5 text-sky-600 animate-pulse" />
                </div>
                <div>
                  <span className="font-bold text-gray-900 block">Rastreio em Tempo Real (com Mapa)</span>
                  <span className="text-xs text-gray-500">Acompanhe a rota do motoboy em Luanda</span>
                </div>
              </div>
              <ChevronRight className="w-5 h-5 text-gray-400" />
            </button>

            {/* CONSULTA POR NÚMERO DE TELEFONE */}
            <button
              onClick={() => setIsCustomerHistoryOpen(true)}
              className="w-full p-4 flex items-center justify-between text-left hover:bg-gray-50 transition active:scale-99 bg-gradient-to-r from-purple-50/50 to-transparent"
            >
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-purple-100 text-purple-700 flex items-center justify-center">
                  <ShoppingBag className="w-5 h-5 text-purple-700" />
                </div>
                <div>
                  <span className="font-bold text-gray-900 block">Meus Pedidos por Telefone</span>
                  <span className="text-xs text-gray-500">Reconhecimento de cliente em 1 segundo</span>
                </div>
              </div>
              <ChevronRight className="w-5 h-5 text-gray-400" />
            </button>

            <button
              onClick={() => setActiveSubSection('orders')}
              className="w-full p-4 flex items-center justify-between text-left hover:bg-gray-50 transition active:scale-99"
            >
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-[#FAF6F8] text-[#70375E] flex items-center justify-center">
                  <Clock className="w-5 h-5" />
                </div>
                <div>
                  <span className="font-bold text-gray-900 block">Meus Pedidos Locais</span>
                  <span className="text-xs text-gray-500">Histórico salvo no navegador</span>
                </div>
              </div>
              <ChevronRight className="w-5 h-5 text-gray-400" />
            </button>

            <button
              onClick={() => setActiveSubSection('favorites')}
              className="w-full p-4 flex items-center justify-between text-left hover:bg-gray-50 transition active:scale-99"
            >
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-[#FAF6F8] text-[#E27B88] flex items-center justify-center">
                  <Heart className="w-5 h-5" />
                </div>
                <div>
                  <span className="font-bold text-gray-900 block">Produtos Favoritos</span>
                  <span className="text-xs text-gray-500">{favoriteProducts.length} artigos salvos</span>
                </div>
              </div>
              <ChevronRight className="w-5 h-5 text-gray-400" />
            </button>

            <button
              onClick={() => setActiveSubSection('locations')}
              className="w-full p-4 flex items-center justify-between text-left hover:bg-gray-50 transition active:scale-99"
            >
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-[#FAF6F8] text-[#70375E] flex items-center justify-center">
                  <MapPin className="w-5 h-5" />
                </div>
                <div>
                  <span className="font-bold text-gray-900 block">Onde Estamos (Morro Bento &amp; São Paulo)</span>
                  <span className="text-xs text-gray-500">Localização exata das lojas no mapa</span>
                </div>
              </div>
              <ChevronRight className="w-5 h-5 text-gray-400" />
            </button>

            <button
              onClick={() => setActiveSubSection('android')}
              className="w-full p-4 flex items-center justify-between text-left hover:bg-gray-50 transition active:scale-99"
            >
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-[#FAF6F8] text-[#70375E] flex items-center justify-center">
                  <Smartphone className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-gray-900 block">Aplicação Android</span>
                    <span className="text-[9px] bg-[#ECA172] text-[#222222] font-black px-1.5 py-0.2 rounded uppercase">
                      APK Brevemente
                    </span>
                  </div>
                  <span className="text-xs text-gray-500">Instalação imediata em 1 toque no telemóvel</span>
                </div>
              </div>
              <ChevronRight className="w-5 h-5 text-gray-400" />
            </button>

            <button
              onClick={() => setActiveSubSection('about')}
              className="w-full p-4 flex items-center justify-between text-left hover:bg-gray-50 transition active:scale-99"
            >
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-[#FAF6F8] text-[#70375E] flex items-center justify-center">
                  <Building className="w-5 h-5" />
                </div>
                <div>
                  <span className="font-bold text-gray-900 block">Sobre a Empresa (Azenide LDA)</span>
                  <span className="text-xs text-gray-500">NIF 5000481572, políticas e termos</span>
                </div>
              </div>
              <ChevronRight className="w-5 h-5 text-gray-400" />
            </button>

            <button
              onClick={() => setActiveSubSection('supabase')}
              className="w-full p-4 flex items-center justify-between text-left hover:bg-gray-50 transition active:scale-99"
            >
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-[#FAF6F8] text-[#70375E] flex items-center justify-center">
                  <Database className="w-5 h-5" />
                </div>
                <div>
                  <span className="font-bold text-gray-900 block">Backend &amp; Supabase Schema</span>
                  <span className="text-xs text-gray-500">Tabelas, RLS e dados técnicos</span>
                </div>
              </div>
              <ChevronRight className="w-5 h-5 text-gray-400" />
            </button>
          </div>

          {/* Rodapé: Apenas o cadeado discreto (12 cliques para abrir o login de administrador) */}
          <div className="pt-8 pb-8 text-center select-none flex flex-col items-center justify-center">
            <button
              id="secret-lock-trigger-btn"
              type="button"
              onClick={handleRightsClick}
              className="inline-flex flex-col items-center justify-center p-3 rounded-full text-gray-300 hover:text-gray-500 active:text-[#70375E] transition-all select-none cursor-pointer active:scale-90 focus:outline-none"
              style={{ touchAction: 'manipulation' }}
              aria-label="Cadeado de Segurança"
              title=""
            >
              <Lock className="w-4 h-4" />
              {clickCount > 2 && clickCount < 12 && (
                <span className="text-[10px] text-[#70375E] font-mono font-bold mt-1 animate-pulse">
                  {12 - clickCount === 1 ? '1' : `${12 - clickCount}`}
                </span>
              )}
            </button>
          </div>
        </div>
      )}

      {/* MODAL: Rastreamento no Mapa de Luanda */}
      {trackingOrder && (
        <OrderTrackingModal
          order={trackingOrder}
          isOpen={Boolean(trackingOrder)}
          onClose={() => setTrackingOrder(null)}
        />
      )}

      {/* MODAL: Recibo Térmico / Talão */}
      {receiptOrder && (
        <ThermalReceiptModal
          order={receiptOrder}
          isOpen={Boolean(receiptOrder)}
          onClose={() => setReceiptOrder(null)}
        />
      )}

      {/* MODAL: Histórico e Consulta por Telefone */}
      <CustomerHistoryModal
        isOpen={isCustomerHistoryOpen}
        onClose={() => setIsCustomerHistoryOpen(false)}
        onTrackOrder={(ord) => setTrackingOrder(ord)}
      />
    </div>
  );
};
