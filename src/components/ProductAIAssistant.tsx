import React, { useState } from 'react';
import {
  Send,
  Loader2,
  RotateCcw,
  Headphones,
  Truck,
  CreditCard,
  MapPin,
  ShoppingBag,
} from 'lucide-react';
import { WhatsAppIcon } from './SocialIcons';
import { Product } from '../types';
import { askProductAI, ChatMessage, sanitizeAIText } from '../lib/aiService';
import { STORE_CONFIG } from '../config/storeConfig';

interface ProductAIAssistantProps {
  product: Product;
  onClose?: () => void;
}

export const ProductAIAssistant: React.FC<ProductAIAssistantProps> = ({ product }) => {
  const [inputQuestion, setInputQuestion] = useState('');
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome-msg',
      sender: 'assistant',
      text: 'Olá! Seja bem-vindo à Sem Saída Luanda. Sou o assistente de atendimento da loja.\n\nEstou aqui para te orientar sobre compras, opções de entrega com motoboy em Luanda, pagamentos na entrega e localização das nossas lojas físicas.\n\nPara ver detalhes e modo de uso deste artigo, consulte as abas ao lado aqui na ficha do produto. Como posso te atender hoje?',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    },
  ]);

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
      const response = await askProductAI(product, q, messages);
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
        text: 'Não foi possível responder no momento. Por favor, fale diretamente com a nossa equipa no WhatsApp pelos números 947 876 304 ou 947 495 751.',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages((prev) => [...prev, fallbackMessage]);
    } finally {
      setLoading(false);
    }
  };

  const handleWhatsAppConsult = (issueText?: string) => {
    const text = encodeURIComponent(
      `Olá, Sem Saída! Gostaria de falar com um atendente da loja para encomendar o produto ${product.name} (SKU: ${product.sku}) com entrega em Luanda:\n\n${
        issueText || 'Como posso agendar a entrega?'
      }`
    );
    window.open(
      `https://wa.me/${STORE_CONFIG.phonePrimary.replace(/[^0-9]/g, '')}?text=${text}`,
      '_blank'
    );
  };

  return (
    <div className="bg-[#FAF7F9] border border-[#EADBEE] rounded-2xl p-3 sm:p-4.5 flex flex-col gap-3">
      {/* AI Header */}
      <div className="flex items-center justify-between border-b border-[#E8D9EC] pb-2.5">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-[#70375E] to-[#9A4C84] flex items-center justify-center text-white shadow-xs">
            <Headphones className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <h4 className="text-xs sm:text-sm font-bold text-[#70375E]">
                Atendimento Sem Saída
              </h4>
              <span className="text-[10px] font-semibold bg-[#70375E]/10 text-[#70375E] px-1.5 py-0.2 rounded-full">
                Balcão Digital
              </span>
            </div>
            <p className="text-[11px] text-gray-500">
              Apoio sobre encomendas, entregas em Luanda e lojas físicas
            </p>
          </div>
        </div>

        {messages.length > 1 && (
          <button
            type="button"
            onClick={() =>
              setMessages([
                {
                  id: 'welcome-reset',
                  sender: 'assistant',
                  text: 'Histórico limpo. Como posso ajudar com as informações da loja e entregas?',
                  timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                },
              ])
            }
            className="text-[11px] text-gray-500 hover:text-[#70375E] flex items-center gap-1 px-2 py-1 rounded-lg hover:bg-white transition"
            title="Limpar conversa"
          >
            <RotateCcw className="w-3 h-3" />
            <span>Limpar</span>
          </button>
        )}
      </div>

      {/* Suggested Quick Prompt Pills */}
      <div className="flex flex-wrap gap-1.5">
        <button
          type="button"
          onClick={() => handleSend('Como funcionam as entregas com motoboy em Luanda?')}
          className="text-[11px] font-semibold bg-white border border-[#E4D2E8] hover:border-[#70375E] text-[#552548] px-2.5 py-1.5 rounded-xl flex items-center gap-1.5 transition shadow-2xs hover:bg-[#FAF4F9] active:scale-95"
        >
          <Truck className="w-3.5 h-3.5 text-emerald-600" />
          <span>Como funciona a entrega?</span>
        </button>

        <button
          type="button"
          onClick={() => handleSend('Quais são as formas de pagamento aceites?')}
          className="text-[11px] font-semibold bg-white border border-[#E4D2E8] hover:border-[#70375E] text-[#552548] px-2.5 py-1.5 rounded-xl flex items-center gap-1.5 transition shadow-2xs hover:bg-[#FAF4F9] active:scale-95"
        >
          <CreditCard className="w-3.5 h-3.5 text-amber-600" />
          <span>Formas de pagamento</span>
        </button>

        <button
          type="button"
          onClick={() => handleSend('Onde ficam as lojas físicas no Morro Bento e São Paulo?')}
          className="text-[11px] font-semibold bg-white border border-[#E4D2E8] hover:border-[#70375E] text-[#552548] px-2.5 py-1.5 rounded-xl flex items-center gap-1.5 transition shadow-2xs hover:bg-[#FAF4F9] active:scale-95"
        >
          <MapPin className="w-3.5 h-3.5 text-[#70375E]" />
          <span>Onde ficam as lojas?</span>
        </button>

        <button
          type="button"
          onClick={() => handleSend('Como faço para fazer um pedido pelo site?')}
          className="text-[11px] font-semibold bg-white border border-[#E4D2E8] hover:border-[#70375E] text-[#552548] px-2.5 py-1.5 rounded-xl flex items-center gap-1.5 transition shadow-2xs hover:bg-[#FAF4F9] active:scale-95"
        >
          <ShoppingBag className="w-3.5 h-3.5 text-[#70375E]" />
          <span>Como encomendar?</span>
        </button>
      </div>

      {/* Messages Conversation Log */}
      <div className="max-h-64 sm:max-h-80 overflow-y-auto space-y-2.5 pr-1 text-xs no-scrollbar">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}
          >
            <div
              className={`max-w-[92%] sm:max-w-[85%] rounded-2xl p-3 leading-relaxed shadow-2xs ${
                msg.sender === 'user'
                  ? 'bg-[#70375E] text-white rounded-br-xs font-medium'
                  : 'bg-white border border-[#EADEEC] text-[#222222] rounded-bl-xs'
              }`}
            >
              <div className="whitespace-pre-line text-xs sm:text-[13px]">
                {msg.text.replace(/\*/g, '')}
              </div>

              <div className="mt-2 pt-1.5 border-t border-gray-100 flex items-center justify-between text-[10px] text-gray-500">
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
          <div className="flex items-center gap-2 p-3 bg-white border border-[#EADEEC] rounded-2xl rounded-bl-xs text-xs text-[#70375E] w-fit">
            <Loader2 className="w-4 h-4 animate-spin text-[#70375E]" />
            <span>A preparar a resposta de atendimento...</span>
          </div>
        )}
      </div>

      {/* Input Field & Submit Button */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSend();
        }}
        className="flex items-center gap-2 pt-1"
      >
        <div className="relative flex-1">
          <input
            type="text"
            value={inputQuestion}
            onChange={(e) => setInputQuestion(e.target.value)}
            placeholder="Dúvidas sobre entregas, pagamentos, lojas ou encomendas..."
            className="w-full bg-white border border-[#DCC7DF] focus:border-[#70375E] focus:ring-2 focus:ring-[#70375E]/15 rounded-xl px-3.5 py-2.5 text-xs text-[#222222] placeholder:text-gray-500 outline-none transition"
            disabled={loading}
          />
        </div>

        <button
          type="submit"
          disabled={!inputQuestion.trim() || loading}
          className={`h-10 px-3.5 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 transition ${
            !inputQuestion.trim() || loading
              ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
              : 'bg-[#70375E] hover:bg-[#5a284a] active:scale-95 text-white shadow-xs'
          }`}
          title="Enviar pergunta para o atendente"
        >
          <Send className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Perguntar</span>
        </button>
      </form>

      {/* WhatsApp Escalation for Human Confirmation */}
      <div className="pt-1 flex items-center justify-between border-t border-[#EDE0EF] text-[11px] text-gray-500">
        <span>Ficou alguma dúvida ou quer encomendar?</span>
        <button
          type="button"
          onClick={() => handleWhatsAppConsult()}
          className="text-[#075E54] hover:underline font-bold flex items-center gap-1"
        >
          <WhatsAppIcon className="w-3.5 h-3.5 shrink-0" />
          <span>Falar no WhatsApp da loja</span>
        </button>
      </div>
    </div>
  );
};
