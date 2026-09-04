import React, { useState, useEffect } from 'react';
import { WifiOff, RefreshCw } from 'lucide-react';

export const OfflineBadge: React.FC = () => {
  const [isOnline, setIsOnline] = useState(typeof navigator !== 'undefined' ? navigator.onLine : true);

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  if (isOnline) return null;

  return (
    <div
      id="offline-status-banner"
      className="sticky top-0 z-50 bg-[#70375E] text-white px-4 py-2 text-xs flex items-center justify-between shadow-md transition-all"
    >
      <div className="flex items-center gap-2 font-medium">
        <WifiOff className="w-4 h-4 text-[#ECA172] animate-pulse" />
        <span>Modo Offline Ativo — O catálogo e o seu carrinho continuam disponíveis.</span>
      </div>
      <button
        onClick={() => window.location.reload()}
        className="flex items-center gap-1 bg-white/20 hover:bg-white/30 text-white px-2.5 py-1 rounded text-[11px] font-semibold transition"
      >
        <RefreshCw className="w-3 h-3" />
        <span>Reconectar</span>
      </button>
    </div>
  );
};
