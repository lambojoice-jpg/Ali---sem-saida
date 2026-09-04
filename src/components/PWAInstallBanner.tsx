import React, { useState } from 'react';
import { Download, X, CheckCircle } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { BrandLogo } from './BrandLogo';

export const PWAInstallBanner: React.FC = () => {
  const { isInstallable, isInstalled, install } = usePWAInstall();
  const [dismissed, setDismissed] = useState(false);
  const [installSuccess, setInstallSuccess] = useState(false);

  if (isInstalled || dismissed || (!isInstallable && !installSuccess)) {
    return null;
  }

  const handleInstallClick = async () => {
    const success = await install();
    if (success) {
      setInstallSuccess(true);
      setTimeout(() => setDismissed(true), 3000);
    }
  };

  return (
    <div
      id="pwa-install-banner"
      className="bg-gradient-to-r from-[#70375E] to-[#582749] text-white p-3 sm:p-4 rounded-2xl shadow-lg border border-[#E27B88]/30 mb-5 relative overflow-hidden"
    >
      <button
        type="button"
        onClick={() => setDismissed(true)}
        className="absolute top-2.5 right-2.5 p-1 rounded-full text-white/70 hover:text-white hover:bg-white/10 transition"
        aria-label="Dispensar aviso"
      >
        <X className="w-4 h-4" />
      </button>

      <div className="flex items-start sm:items-center gap-3 pr-6">
        <BrandLogo size="md" shape="rounded" withRing withShadow className="shrink-0 p-0.5" />

        <div className="flex-1">
          <div className="flex items-center gap-2">
            <h4 className="text-sm font-black tracking-tight text-white">
              Instalar App Sem Saída no seu Android
            </h4>
            <span className="bg-[#ECA172] text-[#222222] text-[9px] font-extrabold px-1.5 py-0.2 rounded uppercase">
              APK / PWA
            </span>
          </div>
          <p className="text-xs text-white/80 mt-0.5 leading-snug">
            Acesso com 1 toque na tela inicial, compras mais rápidas e navegação fluida em Luanda.
          </p>
        </div>

        <div className="shrink-0 mt-2 sm:mt-0">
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
              className="bg-[#E27B88] hover:bg-[#d46a78] active:scale-95 text-white font-bold text-xs px-3.5 py-2 rounded-xl shadow-md flex items-center gap-1.5 transition"
            >
              <Download className="w-3.5 h-3.5 stroke-[2.5]" />
              <span>Instalar</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
