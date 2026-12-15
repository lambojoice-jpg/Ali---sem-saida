import React, { useState } from 'react';
import {
  X,
  Smartphone,
  Download,
  CheckCircle,
  Info,
  Sparkles,
  ShieldCheck,
} from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { BrandLogo } from './BrandLogo';

interface APKInstallModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const APKInstallModal: React.FC<APKInstallModalProps> = ({ isOpen, onClose }) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [installSuccess, setInstallSuccess] = useState(false);
  const [activeTab, setActiveTab] = useState<'direct' | 'manual'>('direct');

  if (!isOpen) return null;

  const handleDirectInstall = async () => {
    const success = await install();
    if (success) {
      setInstallSuccess(true);
    }
  };

  return (
    <div
      id="apk-install-modal-backdrop"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-sm animate-fade-in"
      onClick={onClose}
    >
      <div
        id="apk-install-modal-content"
        className="bg-white w-full max-w-lg rounded-3xl shadow-2xl overflow-hidden border border-gray-100 flex flex-col max-h-[92vh] animate-scale-up"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header com Identidade Visual Oficial Ali Sem Saída */}
        <div className="bg-gradient-to-r from-[#70375E] via-[#5D2B4E] to-[#70375E] text-white p-5 sm:p-6 relative overflow-hidden shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="absolute top-4 right-4 p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition active:scale-95"
            aria-label="Fechar modal"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="flex items-center gap-3.5 pr-8">
            <BrandLogo size="lg" shape="rounded" withRing withShadow className="shrink-0 bg-white/10 p-1" />
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-lg sm:text-xl font-black tracking-tight text-white">
                  Instalar App Sem Saída
                </h3>
                <span className="bg-[#ECA172] text-[#222222] text-[10px] font-black px-2 py-0.5 rounded uppercase shadow-2xs">
                  Oficial
                </span>
              </div>
              <p className="text-xs text-white/85 mt-0.5">
                Adicione a nossa loja ao ecrã inicial com o ícone oficial da Ali Sem Saída
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 mt-4 pt-3 border-t border-white/15">
            <button
              type="button"
              onClick={() => setActiveTab('direct')}
              className={`flex-1 py-2 px-3 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 ${
                activeTab === 'direct'
                  ? 'bg-white text-[#70375E] shadow-sm'
                  : 'bg-white/10 text-white/85 hover:bg-white/15'
              }`}
            >
              <Smartphone className="w-3.5 h-3.5" />
              <span>Instalar Agora</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('manual')}
              className={`flex-1 py-2 px-3 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 ${
                activeTab === 'manual'
                  ? 'bg-white text-[#70375E] shadow-sm'
                  : 'bg-white/10 text-white/85 hover:bg-white/15'
              }`}
            >
              <Info className="w-3.5 h-3.5" />
              <span>Como Instalar</span>
            </button>
          </div>
        </div>

        {/* Corpo do Modal */}
        <div className="p-5 sm:p-6 overflow-y-auto space-y-5 text-gray-800 text-sm">
          {activeTab === 'direct' && (
            <div className="space-y-4">
              {/* Pré-visualização do ícone no telemóvel */}
              <div className="bg-[#FAF6F8] border border-[#70375E]/15 rounded-2xl p-4 flex items-center gap-4">
                <img
                  src="/icon-192.png"
                  alt="Ícone oficial Ali Sem Saída"
                  className="w-16 h-16 rounded-2xl shadow-md border-2 border-white object-cover shrink-0"
                />
                <div className="text-xs sm:text-sm">
                  <h4 className="font-black text-[#70375E]">
                    Ícone Oficial no Seu Telemóvel
                  </h4>
                  <p className="text-gray-600 mt-0.5 leading-relaxed">
                    Após instalar, o app aparece no seu ecrã inicial com a logótipo oficial da <strong>Ali Sem Saída</strong>, abrindo em ecrã inteiro e de forma rápida.
                  </p>
                </div>
              </div>

              {isInstalled || installSuccess ? (
                <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-2xl text-center space-y-2">
                  <div className="w-10 h-10 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto">
                    <CheckCircle className="w-6 h-6" />
                  </div>
                  <h4 className="font-bold text-emerald-900">Aplicação Instalada com Sucesso!</h4>
                  <p className="text-xs text-emerald-800">
                    A loja Sem Saída já está instalada no seu dispositivo. Aceda diretamente pelo ícone oficial no seu ecrã inicial.
                  </p>
                </div>
              ) : isInstallable ? (
                <button
                  id="modal-direct-install-action-btn"
                  type="button"
                  onClick={handleDirectInstall}
                  className="w-full py-3.5 px-4 rounded-2xl bg-[#70375E] hover:bg-[#582749] active:scale-98 text-white font-extrabold text-sm flex items-center justify-center gap-2 shadow-lg transition"
                >
                  <Download className="w-5 h-5 stroke-[2.5]" />
                  <span>Instalar App no Telemóvel</span>
                </button>
              ) : (
                <div className="p-4 bg-amber-50 border border-amber-200 rounded-2xl space-y-2">
                  <div className="flex items-center gap-2 text-amber-900 font-bold text-xs sm:text-sm">
                    <Sparkles className="w-4 h-4 text-amber-600 shrink-0" />
                    <span>
                      {isIOS ? 'Instalação rápida no iPhone / iPad' : 'Instalação rápida no telemóvel'}
                    </span>
                  </div>
                  <p className="text-xs text-amber-800 leading-relaxed">
                    {isIOS
                      ? 'No Safari, toque no botão de Partilha e escolha "Adicionar ao Ecrã Principal" para guardar o ícone oficial da Ali Sem Saída.'
                      : 'Abra esta loja no Google Chrome do seu telemóvel Android, toque no menu de 3 pontos e escolha "Instalar aplicação" ou "Adicionar ao ecrã principal".'}
                  </p>
                </div>
              )}

              <div className="bg-gray-50 rounded-2xl p-4 border border-gray-200/80 space-y-2.5 text-xs">
                <div className="flex justify-between items-center py-1 border-b border-gray-200">
                  <span className="text-gray-500 font-medium">Aplicação:</span>
                  <span className="font-bold text-gray-900">Sem Saída — Loja Online Angola</span>
                </div>
                <div className="flex justify-between items-center py-1 border-b border-gray-200">
                  <span className="text-gray-500 font-medium">Ícone no Ecrã:</span>
                  <span className="font-bold text-[#70375E]">Logótipo Oficial Ali Sem Saída</span>
                </div>
                <div className="flex justify-between items-center py-1">
                  <span className="text-gray-500 font-medium">Atualizações:</span>
                  <span className="font-bold text-emerald-700">Automáticas e em tempo real</span>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'manual' && (
            <div className="space-y-4">
              <div className="space-y-3">
                <div className="flex items-start gap-3 p-3.5 rounded-2xl bg-gray-50 border border-gray-200">
                  <span className="w-6 h-6 rounded-full bg-[#70375E] text-white font-black text-xs flex items-center justify-center shrink-0">
                    1
                  </span>
                  <div>
                    <h5 className="font-bold text-xs sm:text-sm text-gray-900">
                      No Android (Chrome ou Samsung Internet)
                    </h5>
                    <p className="text-xs text-gray-600 mt-1 leading-relaxed">
                      Toque no menu de <strong>3 pontos</strong> no canto superior direito e selecione <strong>&ldquo;Instalar aplicação&rdquo;</strong> ou <strong>&ldquo;Adicionar ao ecrã principal&rdquo;</strong>.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3 p-3.5 rounded-2xl bg-gray-50 border border-gray-200">
                  <span className="w-6 h-6 rounded-full bg-[#70375E] text-white font-black text-xs flex items-center justify-center shrink-0">
                    2
                  </span>
                  <div>
                    <h5 className="font-bold text-xs sm:text-sm text-gray-900">
                      Confirme a Instalação
                    </h5>
                    <p className="text-xs text-gray-600 mt-1 leading-relaxed">
                      O ícone oficial da <strong>Ali Sem Saída</strong> aparecerá no seu ecrã inicial junto às suas outras aplicações.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3 p-3.5 rounded-2xl bg-gray-50 border border-gray-200">
                  <span className="w-6 h-6 rounded-full bg-[#70375E] text-white font-black text-xs flex items-center justify-center shrink-0">
                    3
                  </span>
                  <div>
                    <h5 className="font-bold text-xs sm:text-sm text-gray-900">
                      No iPhone / iPad (Safari)
                    </h5>
                    <p className="text-xs text-gray-600 mt-1 leading-relaxed">
                      Toque no ícone de <strong>Partilha</strong> e escolha <strong>&ldquo;Adicionar ao Ecrã Principal&rdquo;</strong>.
                    </p>
                  </div>
                </div>
              </div>

              <div className="p-3.5 bg-gray-50 rounded-2xl border border-gray-200 text-xs text-gray-600 flex items-center gap-2.5">
                <ShieldCheck className="w-5 h-5 text-emerald-600 shrink-0" />
                <span>
                  Leve, rápido e sempre atualizado com os preços e promoções da Sem Saída em Luanda.
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Rodapé Limpo */}
        <div className="p-4 bg-gray-50 border-t border-gray-100 flex items-center justify-between gap-3 shrink-0">
          <span className="text-xs font-bold text-gray-500">Sem Saída — Luanda, Angola</span>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 bg-gray-200 hover:bg-gray-300 text-gray-800 rounded-xl text-xs font-bold transition active:scale-95 shrink-0"
          >
            Fechar
          </button>
        </div>
      </div>
    </div>
  );
};
