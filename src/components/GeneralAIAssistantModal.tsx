import React, { useState } from 'react';
import {
  X,
  Send,
  Loader2,
  ShieldCheck,
  RotateCcw,
  Headphones,
  MapPin,
  Truck,
  CreditCard,
  ShoppingBag,
  Clock,
} from 'lucide-react';
import { WhatsAppIcon } from './SocialIcons';
import { Product } from '../types';
import { askProductAI, ChatMessage, sanitizeAIText } from '../lib/aiService';
import { STORE_CONFIG } from '../config/storeConfig';

interface GeneralAIAssistantModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectProduct?: (product: Product) => void;
  products?: Product[];
}

export const GeneralAIAssistantModal: React.FC<GeneralAIAssistantModalProps> = ({
  isOpen,
  onClose,
}) => {
  const [inputQuestion, setInputQuestion] = useState('');
  const [loading, setLoading] = useState(false);

  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome-general',
      sender: 'assistant',
      text: 'Olá! Seja muito bem-vindo à Sem Saída Luanda. É um prazer atender você!\n\nSou o assistente do balcão de atendimento da loja. Estou aqui para te ajudar com informações sobre as nossas lojas físicas no Morro Bento e São Paulo, como funcionam as entregas em Luanda, formas de pagamento ou apoio ao cliente.\n\nComo posso te atender hoje?',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    },
  ]);

  if (!isOpen) return null;

  const handleSend = async (questionText?: string) => {
    const q = (questionText || inputQuestion).trim();
    if (!q || loading) return;

    const userMessage: ChatMessage = {
      id: `user-${Date.now()}`,
      sender: 'user',
      text: sanitizeAIText(q),
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInputQuestion('');
    setLoading(true);

    try {
      const dummyProduct: Product = {
        id: 'loja-sem-saida',
        name: 'Loja Sem Saída Luanda',
        sku: 'SEM-SAIDA-INFO',
        slug: 'loja-sem-saida-luanda',
        originalPrice: 0,
        currentPrice: 0,
        stock: 999,
        status: 'ATIVO',
        category: 'variedades-utilidades',
        description: 'Atendimento geral da loja Sem Saída Luanda',
        mainImage: '',
        gallery: [],
        features: [],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      const response = await askProductAI(dummyProduct, q, messages);
      const assistantMessage: ChatMessage = {
        id: `ai-${Date.now()}`,
        sender: 'assistant',
        text: sanitizeAIText(response.answer),
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        source: response.source,
      };
      setMessages((prev) => [...prev, assistantMessage]);
    } catch {
      const fallbackMessage: ChatMessage = {
        id: `ai-err-${Date.now()}`,
        sender: 'assistant',
        text: 'Não foi possível completar a resposta no momento. Por favor, tente novamente ou fale diretamente com a nossa equipa no WhatsApp pelos números 947 876 304 ou 947 495 751.',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages((prev) => [...prev, fallbackMessage]);
    } finally {
      setLoading(false);
    }
  };

  const handleWhatsAppHelp = (customText?: string) => {
    const text = encodeURIComponent(
      customText ||
        'Olá, Sem Saída! Gostaria de falar com um atendente da loja para tirar dúvidas e fazer encomendas com entrega em Luanda.'
    );
    window.open(
      `https://wa.me/${STORE_CONFIG.phonePrimary.replace(/[^0-9]/g, '')}?text=${text}`,
      '_blank'
    );
  };

  return (
    <div
      id="general-ai-modal-overlay"
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4 overflow-y-auto animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        id="general-ai-modal-container"
        className="bg-white w-full sm:max-w-2xl rounded-t-3xl sm:rounded-3xl max-h-[92vh] flex flex-col shadow-2xl overflow-hidden animate-in slide-in-from-bottom-6 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-[#70375E] to-[#9A4C84] p-4 text-white flex items-center justify-between shadow-xs">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-white/20 backdrop-blur-xs flex items-center justify-center text-white shadow-xs">
              <Headphones className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base sm:text-lg font-black tracking-tight">
                  Atendimento Sem Saída Luanda
                </h3>
                <span className="text-[10px] font-bold bg-white/25 px-2 py-0.5 rounded-full uppercase tracking-wider">
                  Balcão Digital
                </span>
              </div>
              <p className="text-xs text-white/85">
                Apoio ao cliente, compras, entregas rápidas e lojas físicas
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-white/20 hover:bg-white/30 text-white flex items-center justify-center transition active:scale-95"
            aria-label="Fechar atendimento"
          >
            <X className="w-5 h-5 stroke-[2.5]" />
          </button>
        </div>

        {/* Informative Highlights Bar */}
        <div className="bg-[#FAF5F8] border-b border-[#F0E2EC] px-4 py-2.5 flex items-center justify-between text-[11px] text-gray-700">
          <div className="flex items-center gap-1.5 font-semibold text-[#70375E]">
            <MapPin className="w-3.5 h-3.5" />
            <span>Morro Bento & São Paulo</span>
          </div>
          <div className="flex items-center gap-1.5 font-medium text-gray-600 hidden xs:flex">
            <Truck className="w-3.5 h-3.5 text-emerald-600" />
            <span>Entregas em toda Luanda</span>
          </div>
          <div className="flex items-center gap-1.5 font-medium text-gray-600">
            <CreditCard className="w-3.5 h-3.5 text-amber-600" />
            <span>Pague ao receber</span>
          </div>
        </div>

        {/* Quick Suggestion Pills */}
        <div className="px-4 pt-3 pb-2 flex flex-wrap gap-1.5 border-b border-gray-100">
          <button
            type="button"
            onClick={() => handleSend('Onde ficam localizadas as vossas lojas físicas em Luanda?')}
            className="text-[11px] font-semibold bg-[#FAF4F9] border border-[#E9D6EA] hover:border-[#70375E] text-[#632953] px-2.5 py-1.5 rounded-xl flex items-center gap-1.5 transition shadow-2xs active:scale-95"
          >
            <MapPin className="w-3 h-3 text-[#70375E]" />
            <span>Onde ficam as lojas?</span>
          </button>

          <button
            type="button"
            onClick={() => handleSend('Como funcionam as entregas com motoboy em Luanda e qual o prazo?')}
            className="text-[11px] font-semibold bg-[#FAF4F9] border border-[#E9D6EA] hover:border-[#70375E] text-[#632953] px-2.5 py-1.5 rounded-xl flex items-center gap-1.5 transition shadow-2xs active:scale-95"
          >
            <Truck className="w-3 h-3 text-emerald-600" />
            <span>Como funcionam as entregas?</span>
          </button>

          <button
            type="button"
            onClick={() => handleSend('Quais são as formas de pagamento aceites na loja e na entrega?')}
            className="text-[11px] font-semibold bg-[#FAF4F9] border border-[#E9D6EA] hover:border-[#70375E] text-[#632953] px-2.5 py-1.5 rounded-xl flex items-center gap-1.5 transition shadow-2xs active:scale-95"
          >
            <CreditCard className="w-3 h-3 text-amber-600" />
            <span>Formas de pagamento</span>
          </button>

          <button
            type="button"
            onClick={() => handleSend('Como posso fazer uma encomenda pelo site ou WhatsApp?')}
            className="text-[11px] font-semibold bg-[#FAF4F9] border border-[#E9D6EA] hover:border-[#70375E] text-[#632953] px-2.5 py-1.5 rounded-xl flex items-center gap-1.5 transition shadow-2xs active:scale-95"
          >
            <ShoppingBag className="w-3 h-3 text-[#70375E]" />
            <span>Como fazer um pedido?</span>
          </button>
        </div>

        {/* Chat Log */}
        <div className="flex-1 p-4 overflow-y-auto space-y-3 min-h-[260px] max-h-[420px] no-scrollbar">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}
            >
              <div
                className={`max-w-[92%] sm:max-w-[85%] rounded-2xl p-3.5 leading-relaxed shadow-2xs ${
                  msg.sender === 'user'
                    ? 'bg-[#70375E] text-white rounded-br-xs font-medium'
                    : 'bg-[#F9F7F9] border border-[#E9DEEA] text-[#222222] rounded-bl-xs'
                }`}
              >
                <div className="whitespace-pre-line text-xs sm:text-[13px]">
                  {msg.text.replace(/\*/g, '')}
                </div>

                <div className="mt-2 pt-1.5 border-t border-gray-200/60 flex items-center justify-between text-[10px] text-gray-500">
                  <span className="flex items-center gap-1">
                    <Headphones className="w-3 h-3 text-[#70375E]" />
                    Atendimento Sem Saída
                  </span>
                  <span>{msg.timestamp}</span>
                </div>
              </div>
            </div>
          ))}

          {loading && (
            <div className="flex items-center gap-2 p-3 bg-[#FAF4F9] border border-[#E9D7EA] rounded-2xl rounded-bl-xs text-xs text-[#70375E] w-fit">
              <Loader2 className="w-4 h-4 animate-spin text-[#70375E]" />
              <span>A preparar as informações do atendimento para você...</span>
            </div>
          )}
        </div>

        {/* Input Form Footer */}
        <div className="border-t border-gray-100 p-3 bg-white space-y-2">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
            className="flex items-center gap-2"
          >
            <input
              type="text"
              value={inputQuestion}
              onChange={(e) => setInputQuestion(e.target.value)}
              placeholder="Digite a sua dúvida sobre compras, entregas, pagamentos ou lojas..."
              className="flex-1 bg-gray-50 border border-gray-200 focus:border-[#70375E] focus:ring-2 focus:ring-[#70375E]/15 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm text-[#222222] placeholder:text-gray-400 outline-none transition"
              disabled={loading}
            />

            <button
              type="submit"
              disabled={!inputQuestion.trim() || loading}
              className={`h-10 px-4 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 transition ${
                !inputQuestion.trim() || loading
                  ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
                  : 'bg-[#70375E] hover:bg-[#5a284a] active:scale-95 text-white shadow-xs'
              }`}
            >
              <Send className="w-4 h-4" />
              <span className="hidden sm:inline">Perguntar</span>
            </button>
          </form>

          <div className="flex items-center justify-between text-[11px] text-gray-500 px-1">
            <button
              type="button"
              onClick={() =>
                setMessages([
                  {
                    id: 'welcome-reset',
                    sender: 'assistant',
                    text: 'Histórico limpo. Como posso te ajudar com o atendimento da loja Sem Saída?',
                    timestamp: new Date().toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit',
                    }),
                  },
                ])
              }
              className="hover:text-[#70375E] flex items-center gap-1 text-gray-500 hover:underline"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Limpar conversa</span>
            </button>

            <button
              type="button"
              onClick={() => handleWhatsAppHelp()}
              className="text-[#075E54] hover:underline font-bold flex items-center gap-1"
            >
              <WhatsAppIcon className="w-3.5 h-3.5 shrink-0" />
              <span>Falar no WhatsApp da loja</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
