import React, { useState } from 'react';
import {
  X,
  Smartphone,
  Download,
  ExternalLink,
  CheckCircle,
  Copy,
  Info,
  Layers,
  Sparkles,
  ChevronRight,
  ShieldCheck,
  Globe,
} from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { BrandLogo } from './BrandLogo';
import { STORE_CONFIG } from '../config/storeConfig';

interface APKInstallModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const APKInstallModal: React.FC<APKInstallModalProps> = ({ isOpen, onClose }) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [copiedUrl, setCopiedUrl] = useState(false);
  const [copiedCli, setCopiedCli] = useState(false);
  const [installSuccess, setInstallSuccess] = useState(false);
  const [activeTab, setActiveTab] = useState<'direct' | 'apk' | 'manual'>('direct');

  if (!isOpen) return null;

  const appPublicUrl = window.location.origin;
  const pwabuilderUrl = `https://www.pwabuilder.com/?url=${encodeURIComponent(appPublicUrl)}`;
  const bubblewrapCommand = `npm i -g @bubblewrap/cli && bubblewrap init --manifest="${appPublicUrl}/manifest.webmanifest" && bubblewrap build`;

  const handleDirectInstall = async () => {
    const success = await install();
    if (success) {
      setInstallSuccess(true);
    }
  };

  const handleCopyUrl = () => {
    navigator.clipboard.writeText(appPublicUrl);
    setCopiedUrl(true);
    setTimeout(() => setCopiedUrl(false), 2500);
  };

  const handleCopyCli = () => {
    navigator.clipboard.writeText(bubblewrapCommand);
    setCopiedCli(true);
    setTimeout(() => setCopiedCli(false), 2500);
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
        {/* Header com Identidade Visual Sem Saída */}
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
                  Instalar App &amp; Gerar APK
                </h3>
                <span className="bg-[#ECA172] text-[#222222] text-[10px] font-black px-2 py-0.5 rounded uppercase shadow-2xs">
                  Android
                </span>
              </div>
              <p className="text-xs text-white/80 mt-0.5">
                Sem Saída — Loja Oficial em Luanda ({STORE_CONFIG.androidPackageId})
              </p>
            </div>
          </div>

          {/* Abas de Navegação interna */}
          <div className="flex items-center gap-2 mt-4 pt-3 border-t border-white/15">
            <button
              type="button"
              onClick={() => setActiveTab('direct')}
              className={`flex-1 py-1.5 px-2.5 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 ${
                activeTab === 'direct'
                  ? 'bg-white text-[#70375E] shadow-sm'
                  : 'bg-white/10 text-white/80 hover:bg-white/15'
              }`}
            >
              <Smartphone className="w-3.5 h-3.5" />
              <span>Instalar Agora</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('apk')}
              className={`flex-1 py-1.5 px-2.5 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 ${
                activeTab === 'apk'
                  ? 'bg-white text-[#70375E] shadow-sm'
                  : 'bg-white/10 text-white/80 hover:bg-white/15'
              }`}
            >
              <Download className="w-3.5 h-3.5" />
              <span>APK (Brevemente)</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('manual')}
              className={`flex-1 py-1.5 px-2.5 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 ${
                activeTab === 'manual'
                  ? 'bg-white text-[#70375E] shadow-sm'
                  : 'bg-white/10 text-white/80 hover:bg-white/15'
              }`}
            >
              <Info className="w-3.5 h-3.5" />
              <span>Passo a Passo</span>
            </button>
          </div>
        </div>

        {/* Corpo do Modal */}
        <div className="p-5 sm:p-6 overflow-y-auto space-y-5 text-gray-800 text-sm">
          {/* TAB 1: INSTALAÇÃO DIRETA (1 TOQUE NO ANDROID) */}
          {activeTab === 'direct' && (
            <div className="space-y-4">
              <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 flex items-start gap-3">
                <div className="p-2 bg-emerald-500 text-white rounded-xl shrink-0 mt-0.5">
                  <Sparkles className="w-4 h-4" />
                </div>
                <div className="text-xs sm:text-sm">
                  <h4 className="font-extrabold text-emerald-900">
                    Tecnologia Nativa WebAPK / PWA
                  </h4>
                  <p className="text-emerald-800 mt-0.5 leading-relaxed">
                    No Android, esta aplicação instala-se diretamente na tela inicial com o ícone oficial da Sem Saída, abre em tela inteira (sem barra de navegador) e funciona de forma instantânea.
                  </p>
                </div>
              </div>

              {isInstalled || installSuccess ? (
                <div className="p-4 bg-gray-50 border border-gray-200 rounded-2xl text-center space-y-2">
                  <div className="w-10 h-10 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto">
                    <CheckCircle className="w-6 h-6" />
                  </div>
                  <h4 className="font-bold text-gray-900">Aplicação Instalada com Sucesso!</h4>
                  <p className="text-xs text-gray-500">
                    O aplicativo já se encontra ativo no seu dispositivo. Pode aceder diretamente pelo menu de apps do seu telemóvel.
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
                  <span>Instalar Agora no Android (1 Toque)</span>
                </button>
              ) : (
                <div className="p-4 bg-amber-50 border border-amber-200 rounded-2xl space-y-2">
                  <div className="flex items-center gap-2 text-amber-900 font-bold text-xs sm:text-sm">
                    <Info className="w-4 h-4 text-amber-600 shrink-0" />
                    <span>Dica para Instalar no Android:</span>
                  </div>
                  <p className="text-xs text-amber-800 leading-relaxed">
                    Se estiver a visualizar este ecrã no computador ou dentro do preview: abra o link abaixo no navegador <strong>Chrome do seu telemóvel Android</strong>. Lá surgirá o botão imediato de instalação.
                  </p>
                </div>
              )}

              {/* Ficha Técnica Rápida */}
              <div className="bg-gray-50 rounded-2xl p-4 border border-gray-200/80 space-y-2.5 text-xs">
                <div className="flex justify-between items-center py-1 border-b border-gray-200">
                  <span className="text-gray-500 font-medium">Nome da Aplicação:</span>
                  <span className="font-bold text-gray-900">Sem Saída</span>
                </div>
                <div className="flex justify-between items-center py-1 border-b border-gray-200">
                  <span className="text-gray-500 font-medium">Package Identifier:</span>
                  <code className="bg-white px-2 py-0.5 rounded border border-gray-200 text-[#70375E] font-bold font-mono">
                    {STORE_CONFIG.androidPackageId}
                  </code>
                </div>
                <div className="flex justify-between items-center py-1 border-b border-gray-200">
                  <span className="text-gray-500 font-medium">Modo de Exibição:</span>
                  <span className="font-bold text-gray-900">Standalone (Full-screen nativo)</span>
                </div>
                <div className="flex justify-between items-center py-1">
                  <span className="text-gray-500 font-medium">Versão:</span>
                  <span className="font-bold text-emerald-700">v1.0.0 Oficial</span>
                </div>
              </div>

              {/* Copiar Link para o Telemóvel */}
              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-gray-700">
                  Link Oficial para Abrir no Telemóvel:
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    readOnly
                    value={appPublicUrl}
                    className="flex-1 bg-gray-50 border border-gray-200 rounded-xl px-3 py-2 text-xs font-mono text-gray-700 truncate select-all focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={handleCopyUrl}
                    className="px-3 py-2 bg-[#70375E] text-white rounded-xl text-xs font-bold flex items-center gap-1 hover:bg-[#582749] transition active:scale-95 shrink-0"
                  >
                    {copiedUrl ? <CheckCircle className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                    <span>{copiedUrl ? 'Copiado!' : 'Copiar'}</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: GERAR FICHEIRO .APK OFICIAL */}
          {activeTab === 'apk' && (
            <div className="space-y-4">
              <div className="p-4 bg-amber-50 border border-amber-200 rounded-2xl text-xs sm:text-sm text-amber-950 space-y-2">
                <div className="flex items-center gap-2 font-bold text-amber-900">
                  <Layers className="w-4 h-4 text-amber-600 shrink-0" />
                  <span>Ficheiro .APK Direto: Brevemente Disponível</span>
                </div>
                <p className="text-amber-900 leading-relaxed text-xs">
                  O pacote instalador direto <strong>.APK</strong> para Android estará disponível para download direto brevemente. Enquanto isso, pode utilizar a <strong>Instalação em 1 Toque (WebAPK)</strong> na primeira aba, ou gerar o pacote através das ferramentas oficiais abaixo.
                </p>
              </div>

              {/* Opção 1: PWABuilder (Oficial e Automático) */}
              <div className="border border-gray-200 rounded-2xl p-4 space-y-3 hover:border-[#70375E]/30 transition bg-white shadow-2xs">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="bg-emerald-100 text-emerald-800 text-[10px] font-extrabold px-2 py-0.5 rounded uppercase">
                      Método Mais Fácil (Sem Código)
                    </span>
                    <h4 className="font-black text-gray-900 text-sm mt-1">
                      1. Gerador Automático PWABuilder
                    </h4>
                    <p className="text-xs text-gray-600 mt-0.5">
                      Empacota automaticamente o site num ficheiro <strong>.apk</strong> ou <strong>.aab</strong> pronto para partilhar por WhatsApp ou publicar na Google Play Store.
                    </p>
                  </div>
                </div>

                <a
                  href={pwabuilderUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-[#70375E] to-[#582749] text-white text-xs font-bold flex items-center justify-center gap-2 hover:opacity-95 transition shadow-xs"
                >
                  <span>Abrir PWABuilder e Baixar APK</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>

              {/* Opção 2: Bubblewrap (CLI Google Oficial) */}
              <div className="border border-gray-200 rounded-2xl p-4 space-y-2.5 bg-gray-50">
                <div className="flex items-center justify-between">
                  <h4 className="font-bold text-gray-900 text-xs sm:text-sm">
                    2. Google Bubblewrap CLI (Para Desenvolvedores)
                  </h4>
                  <button
                    type="button"
                    onClick={handleCopyCli}
                    className="text-xs text-[#70375E] hover:underline font-bold flex items-center gap-1"
                  >
                    {copiedCli ? <CheckCircle className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                    <span>{copiedCli ? 'Copiado!' : 'Copiar comando'}</span>
                  </button>
                </div>
                <pre className="p-3 bg-gray-900 text-emerald-400 font-mono text-[11px] rounded-xl overflow-x-auto select-all leading-relaxed">
                  {bubblewrapCommand}
                </pre>
                <p className="text-[11px] text-gray-500">
                  Gera imediatamente o arquivo <code>app-release-signed.apk</code> e o projeto Android Studio completo.
                </p>
              </div>
            </div>
          )}

          {/* TAB 3: PASSO A PASSO NO DISPOSITIVO */}
          {activeTab === 'manual' && (
            <div className="space-y-4">
              <div className="space-y-3">
                <div className="flex items-start gap-3 p-3.5 rounded-2xl bg-gray-50 border border-gray-200">
                  <span className="w-6 h-6 rounded-full bg-[#70375E] text-white font-black text-xs flex items-center justify-center shrink-0">
                    1
                  </span>
                  <div>
                    <h5 className="font-bold text-xs sm:text-sm text-gray-900">
                      No Android (Google Chrome ou Samsung Internet)
                    </h5>
                    <p className="text-xs text-gray-600 mt-1 leading-relaxed">
                      Abra o endereço da loja no telemóvel, toque no menu de <strong>3 pontos</strong> no canto superior direito e selecione <strong>&ldquo;Instalar aplicação&rdquo;</strong> ou <strong>&ldquo;Adicionar ao ecrã principal&rdquo;</strong>.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3 p-3.5 rounded-2xl bg-gray-50 border border-gray-200">
                  <span className="w-6 h-6 rounded-full bg-[#70375E] text-white font-black text-xs flex items-center justify-center shrink-0">
                    2
                  </span>
                  <div>
                    <h5 className="font-bold text-xs sm:text-sm text-gray-900">
                      Instalação Imediata do Ícone
                    </h5>
                    <p className="text-xs text-gray-600 mt-1 leading-relaxed">
                      O sistema Android baixa os dados em segundo plano e coloca o ícone da Sem Saída na gaveta de aplicativos junto ao WhatsApp, Instagram e Facebook.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3 p-3.5 rounded-2xl bg-gray-50 border border-gray-200">
                  <span className="w-6 h-6 rounded-full bg-[#70375E] text-white font-black text-xs flex items-center justify-center shrink-0">
                    3
                  </span>
                  <div>
                    <h5 className="font-bold text-xs sm:text-sm text-gray-900">
                      No iPhone / iPad (iOS Safari)
                    </h5>
                    <p className="text-xs text-gray-600 mt-1 leading-relaxed">
                      Toque no botão de <strong>Partilha</strong> (ícone de quadrado com seta para cima no Safari) e escolha <strong>&ldquo;Adicionar ao Ecrã Principal&rdquo;</strong>.
                    </p>
                  </div>
                </div>
              </div>

              <div className="p-3.5 bg-gray-50 rounded-2xl border border-gray-200 text-xs text-gray-600 flex items-center gap-2.5">
                <ShieldCheck className="w-5 h-5 text-emerald-600 shrink-0" />
                <span>
                  Não consome memória pesada do telemóvel, carrega em menos de 1 segundo e tem atualizações automáticas sempre que você adicionar novos produtos.
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Rodapé do Modal */}
        <div className="p-4 bg-gray-50 border-t border-gray-100 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-1.5 text-xs text-gray-500">
            <Globe className="w-3.5 h-3.5 text-gray-400" />
            <span className="truncate max-w-[180px] sm:max-w-xs">{appPublicUrl}</span>
          </div>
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
