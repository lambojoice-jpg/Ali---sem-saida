import React, { useState } from 'react';
import {
  Sparkles,
  Send,
  Loader2,
  Wrench,
  BookOpen,
  ShieldCheck,
  RotateCcw,
  MessageCircle,
  HelpCircle,
  Zap,
} from 'lucide-react';
import { Product } from '../types';
import { askProductAI, ChatMessage } from '../lib/aiService';
import { CATEGORY_GUIDANCE } from '../data/productGuidance';
import { STORE_CONFIG } from '../config/storeConfig';

interface ProductAIAssistantProps {
  product: Product;
  onClose?: () => void;
}

export const ProductAIAssistant: React.FC<ProductAIAssistantProps> = ({ product }) => {
  const guidance = CATEGORY_GUIDANCE[product.category] || CATEGORY_GUIDANCE['variedades-utilidades'];

  const [inputQuestion, setInputQuestion] = useState('');
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome-msg',
      sender: 'assistant',
      text: `Olá! Sou a **IA Especialista em Produtos da Sem Saída**. Estou aqui para explicar o **modo correto de utilização** e ajudar a **resolver problemas ou dúvidas técnicas** sobre o item **${product.name}**.\n\nEscolha um tópico abaixo ou digite a sua dúvida específica!`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    },
  ]);

  const handleSend = async (questionText?: string) => {
    const q = (questionText || inputQuestion).trim();
    if (!q || loading) return;

    const userMessage: ChatMessage = {
      id: `user-${Date.now()}`,
      sender: 'user',
      text: q,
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
        text: response.answer,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        source: response.source,
      };
      setMessages((prev) => [...prev, assistantMessage]);
    } catch {
      const fallbackMessage: ChatMessage = {
        id: `ai-err-${Date.now()}`,
        sender: 'assistant',
        text: 'Não foi possível completar a consulta no momento. Por favor, tente novamente ou fale com a nossa equipa física pelo WhatsApp.',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages((prev) => [...prev, fallbackMessage]);
    } finally {
      setLoading(false);
    }
  };

  const handleWhatsAppConsult = (issueText?: string) => {
    const text = encodeURIComponent(
      `Olá, Sem Saída! Consultei a IA da loja sobre o produto *${product.name}* (SKU: ${product.sku}) e gostaria de suporte com um atendente humano:\n\n${
        issueText || 'Poderiam me ajudar com este material?'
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
            <Sparkles className="w-4 h-4 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <h4 className="text-xs sm:text-sm font-bold text-[#70375E]">
                IA Especialista de Materiais
              </h4>
              <span className="text-[10px] font-semibold bg-[#70375E]/10 text-[#70375E] px-1.5 py-0.2 rounded-full">
                Gemini 3.8 Flash
              </span>
            </div>
            <p className="text-[11px] text-gray-500">
              Modo de utilização & Diagnóstico de problemas em Luanda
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
                  text: `Histórico limpo. Como posso ajudar com **${product.name}**?`,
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
          onClick={() => handleSend(`Qual é o modo correto e passo a passo de utilização de ${product.name}?`)}
          className="text-[11px] font-semibold bg-white border border-[#E4D2E8] hover:border-[#70375E] text-[#552548] px-2.5 py-1.5 rounded-xl flex items-center gap-1.5 transition shadow-2xs hover:bg-[#FAF4F9] active:scale-95"
        >
          <BookOpen className="w-3.5 h-3.5 text-[#70375E]" />
          <span>Como usar passo a passo?</span>
        </button>

        <button
          type="button"
          onClick={() => handleSend(`Quais são os problemas mais comuns em ${product.name} e como resolver cada um?`)}
          className="text-[11px] font-semibold bg-white border border-[#E4D2E8] hover:border-[#70375E] text-[#552548] px-2.5 py-1.5 rounded-xl flex items-center gap-1.5 transition shadow-2xs hover:bg-[#FAF4F9] active:scale-95"
        >
          <Wrench className="w-3.5 h-3.5 text-amber-600" />
          <span>Como resolver problemas & falhas?</span>
        </button>

        <button
          type="button"
          onClick={() => handleSend(`Quais os cuidados de conservação para ${product.name} durar mais tempo no clima de Luanda?`)}
          className="text-[11px] font-semibold bg-white border border-[#E4D2E8] hover:border-[#70375E] text-[#552548] px-2.5 py-1.5 rounded-xl flex items-center gap-1.5 transition shadow-2xs hover:bg-[#FAF4F9] active:scale-95"
        >
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
          <span>Cuidados de durabilidade</span>
        </button>

        {guidance.faqSuggestions?.[0] && (
          <button
            type="button"
            onClick={() => handleSend(guidance.faqSuggestions[0])}
            className="text-[11px] font-semibold bg-white border border-[#E4D2E8] hover:border-[#70375E] text-[#552548] px-2.5 py-1.5 rounded-xl flex items-center gap-1.5 transition shadow-2xs hover:bg-[#FAF4F9] active:scale-95"
          >
            <HelpCircle className="w-3.5 h-3.5 text-blue-600" />
            <span>{guidance.faqSuggestions[0]}</span>
          </button>
        )}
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
                {msg.text}
              </div>

              {msg.source && (
                <div className="mt-2 pt-1.5 border-t border-gray-100 flex items-center justify-between text-[10px] text-gray-500">
                  <span className="flex items-center gap-1">
                    <Zap className="w-3 h-3 text-[#70375E]" />
                    {msg.source === 'gemini-3.8-flash' ? 'Processado por Gemini 3.8 Flash' : 'Base de Conhecimento Sem Saída'}
                  </span>
                  <span>{msg.timestamp}</span>
                </div>
              )}
            </div>
          </div>
        ))}

        {loading && (
          <div className="flex items-center gap-2 p-3 bg-white border border-[#EADEEC] rounded-2xl rounded-bl-xs text-xs text-[#70375E] w-fit">
            <Loader2 className="w-4 h-4 animate-spin text-[#70375E]" />
            <span>A analisar materiais e a gerar diagnóstico...</span>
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
            placeholder="Ex: O que fazer se encravar? Como regular?"
            className="w-full bg-white border border-[#DCC7DF] focus:border-[#70375E] focus:ring-2 focus:ring-[#70375E]/15 rounded-xl px-3.5 py-2.5 text-xs text-[#222222] placeholder:text-gray-600 outline-none transition"
            disabled={loading}
          />
        </div>

        <button
          type="submit"
          disabled={!inputQuestion.trim() || loading}
          className={`h-10 px-3.5 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 transition ${
            !inputQuestion.trim() || loading
              ? 'bg-gray-200 text-gray-600 cursor-not-allowed'
              : 'bg-[#70375E] hover:bg-[#5a284a] active:scale-95 text-white shadow-xs'
          }`}
          title="Enviar pergunta para a IA"
        >
          <Send className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Perguntar</span>
        </button>
      </form>

      {/* WhatsApp Escalation for Human Confirmation */}
      <div className="pt-1 flex items-center justify-between border-t border-[#EDE0EF] text-[11px] text-gray-500">
        <span>Ficou alguma dúvida ou precisa de peças?</span>
        <button
          type="button"
          onClick={() => handleWhatsAppConsult()}
          className="text-[#075E54] hover:underline font-bold flex items-center gap-1"
        >
          <MessageCircle className="w-3.5 h-3.5 text-[#25D366]" />
          <span>Falar com especialista no WhatsApp</span>
        </button>
      </div>
    </div>
  );
};
