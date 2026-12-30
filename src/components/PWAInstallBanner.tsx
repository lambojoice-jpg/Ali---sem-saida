import React, { useState } from 'react';
import { Download, X, CheckCircle, Smartphone, ExternalLink } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { BrandLogo } from './BrandLogo';

interface PWAInstallBannerProps {
  onOpenAPKModal?: () => void;
}

export const PWAInstallBanner: React.FC<PWAInstallBannerProps> = ({ onOpenAPKModal }) => {
  const { isInstallable, isInstalled, install } = usePWAInstall();
  const [dismissed, setDismissed] = useState(false);
  const [installSuccess, setInstallSuccess] = useState(false);

  if (isInstalled || dismissed) {
    return null;
  }

  const handleInstallClick = async () => {
    if (isInstallable) {
      const success = await install();
      if (success) {
        setInstallSuccess(true);
        setTimeout(() => setDismissed(true), 3000);
      }
    } else if (onOpenAPKModal) {
      onOpenAPKModal();
    }
  };

  return (
    <div
      id="pwa-install-banner"
      className="bg-gradient-to-r from-[#8F0A4F] via-[#C20E6D] to-[#6E063C] text-white p-3 sm:p-4 rounded-2xl shadow-[0_12px_30px_rgba(194,14,109,0.28)] border border-[#FF5FA8]/30 mb-5 relative overflow-hidden"
    >
      <button
        type="button"
        onClick={() => setDismissed(true)}
        className="absolute top-2.5 right-2.5 p-1 rounded-full text-white/70 hover:text-white hover:bg-white/10 transition"
        aria-label="Dispensar aviso"
      >
        <X className="w-4 h-4" />
      </button>

      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pr-6">
        <div className="flex items-start sm:items-center gap-3">
          <BrandLogo size="md" shape="rounded" withRing withShadow className="shrink-0 p-0.5" />

          <div>
            <div className="flex items-center gap-2">
              <h4 className="text-sm font-black tracking-tight text-white">
                Aplicativo Sem Saída para Android
              </h4>
              <span className="bg-[#ECA172] text-[#222222] text-[9px] font-black px-1.5 py-0.2 rounded uppercase">
                APK Brevemente
              </span>
            </div>
            <p className="text-xs text-white/80 mt-0.5 leading-snug">
              Instale agora a aplicação com 1 toque no telemóvel. Ficheiro .APK direto brevemente.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
          {onOpenAPKModal && (
            <button
              type="button"
              onClick={onOpenAPKModal}
              className="text-xs text-[#ECA172] hover:text-white underline font-bold px-2 py-1 transition"
            >
              Gerar APK / Info
            </button>
          )}

          {installSuccess ? (
            <div className="flex items-center gap-1.5 bg-emerald-500 text-white text-xs font-bold px-3 py-2 rounded-xl">
              <CheckCircle className="w-4 h-4" />
              <span>Instalado!</span>
            </div>
          ) : (
            <button
              id="pwa-install-action-btn"
              type="button"
              onClick={handleInstallClick}
              className="bg-white hover:bg-[#FFF0F7] active:scale-95 text-[#9E0B55] font-bold text-xs px-3.5 py-2 rounded-xl shadow-md flex items-center gap-1.5 transition"
            >
              {isInstallable ? (
                <>
                  <Download className="w-3.5 h-3.5 stroke-[2.5]" />
                  <span>Instalar App</span>
                </>
              ) : (
                <>
                  <Smartphone className="w-3.5 h-3.5" />
                  <span>Instalar / APK</span>
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
