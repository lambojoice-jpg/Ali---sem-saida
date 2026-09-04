import React, { useState } from 'react';
import {
  X,
  Sparkles,
  Send,
  Loader2,
  Wrench,
  BookOpen,
  ShieldCheck,
  RotateCcw,
  MessageCircle,
  Package,
  Layers,
  Zap,
} from 'lucide-react';
import { Product, ProductCategory } from '../types';
import { PRODUCTS_CATALOG, CATEGORIES } from '../data/catalog';
import { askProductAI, ChatMessage } from '../lib/aiService';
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
  onSelectProduct,
  products = PRODUCTS_CATALOG,
}) => {
  const [selectedCategoryId, setSelectedCategoryId] = useState<ProductCategory | 'todas'>('todas');
  const [selectedProductId, setSelectedProductId] = useState<string>('geral');
  const [inputQuestion, setInputQuestion] = useState('');
  const [loading, setLoading] = useState(false);

  const filteredProducts =
    selectedCategoryId === 'todas'
      ? products
      : products.filter((p) => p.category === selectedCategoryId);

  const currentProduct =
    selectedProductId === 'geral'
      ? filteredProducts[0] || PRODUCTS_CATALOG[0]
      : PRODUCTS_CATALOG.find((p) => p.id === selectedProductId) || PRODUCTS_CATALOG[0];

  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome-general',
      sender: 'assistant',
      text: '👋 Olá! Sou o **Assistente IA de Materiais e Produtos da Sem Saída Angola**.\n\nPosso explicar o **modo correto de utilização** de qualquer material da loja e ajudar no **diagnóstico e resolução de problemas** (manchas, engasgos de papel, falhas de baterias, fones Bluetooth, voltagem 220V em Luanda, fechos de malas, etc.).\n\nEscolha um produto ou digite a sua pergunta abaixo!',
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
      text: q,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInputQuestion('');
    setLoading(true);

    try {
      const response = await askProductAI(currentProduct, q, messages);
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
        text: 'Não foi possível responder no momento. Por favor, tente novamente ou fale com o nosso apoio ao cliente no WhatsApp.',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages((prev) => [...prev, fallbackMessage]);
    } finally {
      setLoading(false);
    }
  };

  const handleWhatsAppHelp = (issue?: string) => {
    const text = encodeURIComponent(
      `Olá, Sem Saída! Estive a consultar a IA de Materiais da loja sobre *${currentProduct.name}* e gostaria de ajuda de um atendente:\n\n${
        issue || 'Gostaria de saber mais sobre este produto e entrega em Luanda.'
      }`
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
              <Sparkles className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base sm:text-lg font-black tracking-tight">
                  IA Especialista em Materiais
                </h3>
                <span className="text-[10px] font-bold bg-white/25 px-2 py-0.5 rounded-full uppercase tracking-wider">
                  Gemini 3.8 Flash
                </span>
              </div>
              <p className="text-xs text-white/85">
                Modo de utilização, manutenção e resolução de problemas
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-white/20 hover:bg-white/30 text-white flex items-center justify-center transition active:scale-95"
            aria-label="Fechar assistente IA"
          >
            <X className="w-5 h-5 stroke-[2.5]" />
          </button>
        </div>

        {/* Product & Category Selector Filter Bar */}
        <div className="bg-[#FAF5F8] border-b border-[#F0E2EC] p-3 space-y-2">
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1 text-xs">
            <span className="text-[11px] font-bold text-gray-500 uppercase tracking-wider shrink-0 flex items-center gap-1">
              <Layers className="w-3 h-3 text-[#70375E]" />
              Departamento:
            </span>
            <button
              type="button"
              onClick={() => {
                setSelectedCategoryId('todas');
                setSelectedProductId('geral');
              }}
              className={`px-2.5 py-1 rounded-lg font-semibold shrink-0 transition text-xs ${
                selectedCategoryId === 'todas'
                  ? 'bg-[#70375E] text-white shadow-2xs'
                  : 'bg-white border border-gray-200 text-gray-700 hover:bg-gray-50'
              }`}
            >
              Todos os Materiais
            </button>
            {CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => {
                  setSelectedCategoryId(cat.id);
                  setSelectedProductId('geral');
                }}
                className={`px-2.5 py-1 rounded-lg font-semibold shrink-0 transition text-xs ${
                  selectedCategoryId === cat.id
                    ? 'bg-[#70375E] text-white shadow-2xs'
                    : 'bg-white border border-gray-200 text-gray-700 hover:bg-gray-50'
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>

          {/* Specific Product Dropdown */}
          <div className="flex items-center gap-2 text-xs">
            <span className="text-[11px] font-bold text-gray-500 uppercase tracking-wider shrink-0 flex items-center gap-1">
              <Package className="w-3 h-3 text-[#70375E]" />
              Material Focado:
            </span>
            <select
              value={selectedProductId}
              onChange={(e) => setSelectedProductId(e.target.value)}
              className="flex-1 bg-white border border-gray-200 rounded-xl px-2.5 py-1.5 text-xs text-gray-800 font-medium focus:border-[#70375E] outline-none"
            >
              <option value="geral">Qualquer produto / Dúvida geral da categoria</option>
              {filteredProducts.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} ({p.sku})
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Quick Suggestion Pills */}
        <div className="px-4 pt-3 pb-1 flex flex-wrap gap-1.5 border-b border-gray-100">
          <button
            type="button"
            onClick={() =>
              handleSend(`Qual é o modo correto e passo a passo de utilização de ${currentProduct.name}?`)
            }
            className="text-[11px] font-semibold bg-[#FAF4F9] border border-[#E9D6EA] hover:border-[#70375E] text-[#632953] px-2.5 py-1 rounded-xl flex items-center gap-1 transition shadow-2xs active:scale-95"
          >
            <BookOpen className="w-3 h-3 text-[#70375E]" />
            <span>Como usar corretamente?</span>
          </button>

          <button
            type="button"
            onClick={() =>
              handleSend(
                `Quais são as falhas e problemas mais comuns em ${currentProduct.name} e como resolver passo a passo?`
              )
            }
            className="text-[11px] font-semibold bg-[#FAF4F9] border border-[#E9D6EA] hover:border-[#70375E] text-[#632953] px-2.5 py-1 rounded-xl flex items-center gap-1 transition shadow-2xs active:scale-95"
          >
            <Wrench className="w-3 h-3 text-amber-600" />
            <span>Como resolver problemas & falhas?</span>
          </button>

          <button
            type="button"
            onClick={() =>
              handleSend(
                `Como fazer ${currentProduct.name} durar mais tempo e resistir ao calor e poeira de Luanda?`
              )
            }
            className="text-[11px] font-semibold bg-[#FAF4F9] border border-[#E9D6EA] hover:border-[#70375E] text-[#632953] px-2.5 py-1 rounded-xl flex items-center gap-1 transition shadow-2xs active:scale-95"
          >
            <ShieldCheck className="w-3 h-3 text-emerald-600" />
            <span>Dicas de conservação</span>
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
                className={`max-w-[90%] sm:max-w-[85%] rounded-2xl p-3.5 leading-relaxed shadow-2xs ${
                  msg.sender === 'user'
                    ? 'bg-[#70375E] text-white rounded-br-xs font-medium'
                    : 'bg-[#F9F7F9] border border-[#E9DEEA] text-[#222222] rounded-bl-xs'
                }`}
              >
                <div className="whitespace-pre-line text-xs sm:text-[13px]">
                  {msg.text}
                </div>

                {msg.source && (
                  <div className="mt-2 pt-1.5 border-t border-gray-200/60 flex items-center justify-between text-[10px] text-gray-500">
                    <span className="flex items-center gap-1">
                      <Zap className="w-3 h-3 text-[#70375E]" />
                      {msg.source === 'gemini-3.8-flash'
                        ? 'Processado por Gemini 3.8 Flash'
                        : 'Base de Conhecimento Sem Saída'}
                    </span>
                    <span>{msg.timestamp}</span>
                  </div>
                )}
              </div>
            </div>
          ))}

          {loading && (
            <div className="flex items-center gap-2 p-3 bg-[#FAF4F9] border border-[#E9D7EA] rounded-2xl rounded-bl-xs text-xs text-[#70375E] w-fit">
              <Loader2 className="w-4 h-4 animate-spin text-[#70375E]" />
              <span>A consultar base de materiais e a gerar resolução técnica...</span>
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
              placeholder="Digite a sua dúvida ou descreva o problema (ex: resma encravou, fecho travou)..."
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
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  setMessages([
                    {
                      id: 'welcome-reset',
                      sender: 'assistant',
                      text: 'Histórico limpo. Qual material deseja consultar agora?',
                      timestamp: new Date().toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit',
                      }),
                    },
                  ])
                }
                className="hover:text-[#70375E] flex items-center gap-1"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Limpar chat</span>
              </button>

              {onSelectProduct && currentProduct && selectedProductId !== 'geral' && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onSelectProduct(currentProduct);
                  }}
                  className="text-[#70375E] font-bold hover:underline"
                >
                  Ver ficha deste produto
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={() => handleWhatsAppHelp()}
              className="text-[#075E54] hover:underline font-bold flex items-center gap-1"
            >
              <MessageCircle className="w-3.5 h-3.5 text-[#25D366]" />
              <span className="hidden xs:inline">Falar com atendente no WhatsApp</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
