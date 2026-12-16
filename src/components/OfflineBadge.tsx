import React, { useState, useEffect } from 'react';
import {
  WifiOff,
  RefreshCw,
  AlertTriangle,
  Clock,
  ShieldCheck,
  Loader2,
} from 'lucide-react';
import {
  clearErrorQueueItems,
  initSyncEngine,
  processSyncQueue,
  subscribeSyncStatus,
  type SyncStatusSnapshot,
} from '../lib/syncEngine';

interface OfflineBadgeProps {
  isAdmin?: boolean;
}

export const OfflineBadge: React.FC<OfflineBadgeProps> = ({ isAdmin = false }) => {
  const [status, setStatus] = useState<SyncStatusSnapshot | null>(null);

  useEffect(() => {
    initSyncEngine();
    const unsub = subscribeSyncStatus((snap) => setStatus(snap));
    return unsub;
  }, []);

  if (!status) return null;

  // Customers NEVER see sync notifications, queues, errors, or retry badges.
  // They only see a calm offline indicator when the device truly has no internet.
  if (!isAdmin) {
    if (status.isOnline) return null;
    return (
      <div
        id="offline-status-banner"
        className="sticky top-0 z-50 bg-[#70375E] text-white px-4 py-2 text-xs flex items-center justify-center gap-2 shadow-md transition-all"
      >
        <WifiOff className="w-3.5 h-3.5 text-[#ECA172] shrink-0" />
        <span className="font-medium">
          Sem ligação à internet — Pode continuar a navegar na loja.
        </span>
      </div>
    );
  }

  // Admins see full real-time sync notifications only when something needs attention
  if (status.state === 'ONLINE' || status.state === 'PROTECTED_LOCAL') {
    return null;
  }

  const config = {
    OFFLINE: {
      bg: 'bg-[#70375E]',
      icon: <WifiOff className="w-4 h-4 text-[#ECA172] animate-pulse shrink-0" />,
      text: `OFFLINE — Os dados locais estão protegidos e pode continuar a trabalhar${
        status.pendingCount > 0 ? ` (${status.pendingCount} pendente(s))` : ''
      }.`,
      btnLabel: 'Tentar ligar',
      onClick: () => void processSyncQueue(true),
    },
    SYNCING: {
      bg: 'bg-sky-700',
      icon: <Loader2 className="w-4 h-4 text-sky-200 animate-spin shrink-0" />,
      text: `A SINCRONIZAR — A enviar ${status.pendingCount} operação(ões) local(is) com segurança...`,
      btnLabel: '',
      onClick: () => {},
    },
    PENDING_SYNC: {
      bg: 'bg-amber-600',
      icon: <Clock className="w-4 h-4 text-amber-100 shrink-0" />,
      text: `SINCRONIZAÇÃO PENDENTE — ${status.pendingCount} alteração(ões) guardada(s) localmente.`,
      btnLabel: 'Sincronizar agora',
      onClick: () => void processSyncQueue(),
    },
    SYNC_ERROR: {
      bg: 'bg-rose-700',
      icon: <AlertTriangle className="w-4 h-4 text-rose-100 shrink-0" />,
      text: `ERRO DE SINCRONIZAÇÃO — ${status.errorCount} operação(ões) aguardam nova tentativa.`,
      btnLabel: 'Retentar',
      onClick: () => void processSyncQueue(true),
    },
  }[status.state];

  if (!config) return null;

  return (
    <div
      id="offline-status-banner"
      className={`sticky top-0 z-50 ${config.bg} text-white px-4 py-2 text-xs flex items-center justify-between gap-3 shadow-md transition-all`}
    >
      <div className="flex items-center gap-2 font-semibold min-w-0">
        {config.icon}
        <span className="truncate">{config.text}</span>
      </div>
      <div className="flex items-center gap-2 shrink-0">
        <span className="hidden sm:inline-flex items-center gap-1 text-[10px] font-bold bg-black/20 px-2 py-0.5 rounded-full">
          <ShieldCheck className="w-3 h-3" />
          <span>Dados locais protegidos</span>
        </span>
        {status.state === 'SYNC_ERROR' && (
          <button
            type="button"
            onClick={() => void clearErrorQueueItems()}
            className="flex items-center gap-1 bg-black/25 hover:bg-black/40 text-white px-2.5 py-1 rounded text-[11px] font-bold transition"
          >
            <span>Limpar</span>
          </button>
        )}
        {config.btnLabel && (
          <button
            type="button"
            onClick={config.onClick}
            className="flex items-center gap-1 bg-white/20 hover:bg-white/30 text-white px-2.5 py-1 rounded text-[11px] font-bold transition"
          >
            <RefreshCw className="w-3 h-3" />
            <span>{config.btnLabel}</span>
          </button>
        )}
      </div>
    </div>
  );
};
