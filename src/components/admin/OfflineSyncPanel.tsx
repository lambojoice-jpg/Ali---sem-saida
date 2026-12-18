import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  Database,
  RefreshCw,
  Download,
  Upload,
  ShieldCheck,
  Wifi,
  WifiOff,
  Clock,
  AlertTriangle,
  CheckCircle2,
  Loader2,
  History,
  Trash2,
  RotateCcw,
  Cloud,
  LogOut,
} from 'lucide-react';
import {
  pushFullCatalogToFirestore,
  signInFirebaseWithGoogle,
  signOutFirebase,
  subscribeFirebaseAuth,
} from '../../lib/firebase';
import {
  getStoredBanners,
  getStoredCampaigns,
  getStoredDeliveryZones,
  getStoredLogo,
  getStoredProducts,
  getStoredVideos,
  getStoredBankDetails,
} from '../../lib/productsStore';
import {
  createAutoBackup,
  exportFullBackupJson,
  getLocalDbStats,
  listLocalBackups,
  restoreFromBackupPayload,
  validateBackupEnvelope,
  type LocalBackupSnapshot,
  type SyncQueueItem,
} from '../../lib/localDb';
import {
  clearSyncedQueueHistory,
  listSyncQueueItems,
  processSyncQueue,
  subscribeSyncStatus,
  type SyncStatusSnapshot,
} from '../../lib/syncEngine';
import { getAdminAuthHeaders } from '../../hooks/useAdminAuth';

interface ServerPersistenceStatus {
  online: boolean;
  engine: string;
  persistent: boolean;
  externalDbConfigured?: boolean;
  catalogVersion?: number;
  totalProducts?: number;
  totalOrders?: number;
}

interface OfflineSyncPanelProps {
  showNotification: (msg: string, type?: 'success' | 'info' | 'warning') => void;
}

export const OfflineSyncPanel: React.FC<OfflineSyncPanelProps> = ({ showNotification }) => {
  const [status, setStatus] = useState<SyncStatusSnapshot | null>(null);
  const [stats, setStats] = useState({
    products: 0,
    orders: 0,
    customers: 0,
    deliveryZones: 0,
    pendingSync: 0,
    errorSync: 0,
    backups: 0,
  });
  const [queue, setQueue] = useState<SyncQueueItem[]>([]);
  const [backups, setBackups] = useState<LocalBackupSnapshot[]>([]);
  const [busy, setBusy] = useState(false);
  const [cloudBusy, setCloudBusy] = useState(false);
  const [cloudEmail, setCloudEmail] = useState<string | null>(null);
  const [serverStatus, setServerStatus] = useState<ServerPersistenceStatus | null>(null);
  const [serverStatusLoading, setServerStatusLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const refreshServerStatus = useCallback(async () => {
    setServerStatusLoading(true);
    try {
      const res = await fetch(`/api/store-status?_t=${Date.now()}`, { cache: 'no-store' });
      if (res.ok) {
        const data = await res.json();
        setServerStatus(data);
      }
    } catch {
      // ignore offline error
    } finally {
      setServerStatusLoading(false);
    }
  }, []);

  useEffect(() => {
    const unsub = subscribeFirebaseAuth((user) => {
      setCloudEmail(user?.email || null);
    });
    return unsub;
  }, []);

  const handleConnectCloud = async () => {
    setCloudBusy(true);
    setErrorMsg(null);
    try {
      const user = await signInFirebaseWithGoogle();
      setCloudEmail(user.email || null);
      showNotification(`Nuvem ligada com ${user.email}. As edições passam a refletir no domínio em tempo real.`, 'success');
    } catch (err: any) {
      setErrorMsg(err?.message || 'Não foi possível ligar a conta Google à nuvem.');
    } finally {
      setCloudBusy(false);
    }
  };

  const handlePublishCatalogToCloud = async () => {
    setCloudBusy(true);
    setErrorMsg(null);
    try {
      const result = await pushFullCatalogToFirestore({
        products: getStoredProducts(),
        banners: getStoredBanners(),
        videos: getStoredVideos(),
        campaigns: getStoredCampaigns(),
        deliveryZones: getStoredDeliveryZones(),
        customLogo: getStoredLogo(),
        bankDetails: getStoredBankDetails(),
      });
      if (result.skipped > 0) {
        showNotification(
          `Catálogo publicado na nuvem (${result.uploaded} registo(s)). ${result.skipped} ficheiro(s) locais >1MB foram ignorados — use links (YouTube/TikTok/Instagram) para vídeos grandes.`,
          'warning'
        );
      } else {
        showNotification(
          `Catálogo publicado na nuvem com sucesso (${result.uploaded} registo(s) sincronizado(s)).`,
          'success'
        );
      }
    } catch (err: any) {
      setErrorMsg(err?.message || 'Falha ao publicar catálogo na nuvem.');
    } finally {
      setCloudBusy(false);
    }
  };

  const handleDisconnectCloud = async () => {
    await signOutFirebase();
    setCloudEmail(null);
    showNotification('Sessão na nuvem terminada.', 'info');
  };

  const refreshData = useCallback(async () => {
    const [st, q, b] = await Promise.all([
      getLocalDbStats(),
      listSyncQueueItems(40),
      listLocalBackups(),
    ]);
    setStats(st);
    setQueue(q);
    setBackups(b);
  }, []);

  useEffect(() => {
    const unsub = subscribeSyncStatus((snap) => {
      setStatus(snap);
      void refreshData();
    });
    void refreshData();
    void refreshServerStatus();
    return unsub;
  }, [refreshData, refreshServerStatus]);

  const pushSnapshotToServerApi = async () => {
    const adminHeaders = getAdminAuthHeaders();
    if (!adminHeaders.Authorization) return null;
    const res = await fetch('/api/admin/push-catalog', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...adminHeaders,
      },
      body: JSON.stringify({
        products: getStoredProducts(),
        banners: getStoredBanners(),
        videos: getStoredVideos(),
        campaigns: getStoredCampaigns(),
        deliveryZones: getStoredDeliveryZones(),
        customLogo: getStoredLogo(),
        bankDetails: getStoredBankDetails(),
      }),
    });
    if (!res.ok) {
      const errData = await res.json().catch(() => ({}));
      throw new Error(errData.error || `Servidor respondeu ${res.status}`);
    }
    return res.json();
  };

  const handleSyncNow = async () => {
    setBusy(true);
    setErrorMsg(null);
    try {
      const res = await processSyncQueue(true);
      const snapshotRes = await pushSnapshotToServerApi();
      await Promise.all([refreshData(), refreshServerStatus()]);
      if (snapshotRes?.success) {
        if (snapshotRes.persistent) {
          showNotification(
            `Catálogo sincronizado no servidor permanente (versão ${snapshotRes.version}, ${snapshotRes.counts?.products ?? 0} produtos, ${snapshotRes.counts?.videos ?? 0} vídeos).`,
            'success'
          );
        } else {
          showNotification(
            'Catálogo enviado ao servidor, mas a Vercel está em modo temporário (sem KV/Supabase). Ligue a Conta Google (Firebase) ou configure Vercel KV.',
            'warning'
          );
        }
      } else if (res.processed === 0) {
        showNotification('Nenhuma operação pendente para sincronizar.', 'info');
      } else {
        showNotification(
          `Sincronização concluída: ${res.succeeded} confirmada(s), ${res.failed} com erro.`,
          res.failed > 0 ? 'warning' : 'success'
        );
      }
    } catch (err: any) {
      setErrorMsg(err?.message || 'Falha ao enviar catálogo para o servidor.');
    } finally {
      setBusy(false);
    }
  };

  const handleCreateBackup = async () => {
    setBusy(true);
    setErrorMsg(null);
    try {
      const snap = await createAutoBackup('Backup manual no painel');
      await refreshData();
      if (snap) {
        showNotification(
          `Snapshot local criado (${snap.counts.products} produtos, ${snap.counts.orders} encomendas).`,
          'success'
        );
      }
    } finally {
      setBusy(false);
    }
  };

  const handleExportJson = async () => {
    setBusy(true);
    setErrorMsg(null);
    try {
      const env = await exportFullBackupJson();
      showNotification(
        `Backup exportado com verificação SHA-256 (${env.checksum.slice(0, 8)}...).`,
        'success'
      );
    } catch {
      setErrorMsg('Não foi possível exportar o backup.');
    } finally {
      setBusy(false);
    }
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setBusy(true);
    setErrorMsg(null);
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      const validation = await validateBackupEnvelope(parsed);
      if (!validation.valid || !validation.envelope) {
        setErrorMsg(validation.error || 'Backup inválido.');
        return;
      }
      const confirmRestore = window.confirm(
        `Backup válido (SHA-256 verificado)!\nContém ${validation.envelope.counts.products} produtos e ${validation.envelope.counts.orders} encomendas.\nDeseja restaurar estes dados? Um snapshot de segurança será guardado antes.`
      );
      if (!confirmRestore) return;
      await restoreFromBackupPayload(validation.envelope.data, file.name);
      await refreshData();
      showNotification('Backup validado e restaurado com sucesso!', 'success');
    } catch {
      setErrorMsg('Erro ao ler ficheiro JSON de backup.');
    } finally {
      setBusy(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleRestoreSnapshot = async (snap: LocalBackupSnapshot) => {
    const ok = window.confirm(
      `Restaurar o snapshot local de ${new Date(snap.createdAt).toLocaleString('pt-AO')}? Um novo snapshot de segurança será criado antes.`
    );
    if (!ok) return;
    setBusy(true);
    setErrorMsg(null);
    try {
      await restoreFromBackupPayload(snap.data, `Snapshot ${new Date(snap.createdAt).toLocaleString('pt-AO')}`);
      await refreshData();
      showNotification('Dados restaurados a partir do snapshot local!', 'success');
    } finally {
      setBusy(false);
    }
  };

  const handleClearSynced = async () => {
    const removed = await clearSyncedQueueHistory();
    await refreshData();
    showNotification(`${removed} registo(s) sincronizado(s) limpos da fila.`, 'info');
  };

  const stateBadges: Array<{
    key: SyncStatusSnapshot['state'];
    label: string;
    icon: React.ReactNode;
    activeClass: string;
  }> = [
    {
      key: 'ONLINE',
      label: 'ONLINE',
      icon: <Wifi className="w-3 h-3" />,
      activeClass: 'bg-emerald-100 text-emerald-800 border-emerald-300',
    },
    {
      key: 'OFFLINE',
      label: 'OFFLINE',
      icon: <WifiOff className="w-3 h-3" />,
      activeClass: 'bg-[#70375E] text-white border-[#70375E]',
    },
    {
      key: 'PENDING_SYNC',
      label: 'SINCRONIZAÇÃO PENDENTE',
      icon: <Clock className="w-3 h-3" />,
      activeClass: 'bg-amber-100 text-amber-900 border-amber-300',
    },
    {
      key: 'SYNCING',
      label: 'A SINCRONIZAR',
      icon: <Loader2 className="w-3 h-3 animate-spin" />,
      activeClass: 'bg-sky-100 text-sky-900 border-sky-300',
    },
    {
      key: 'SYNC_ERROR',
      label: 'ERRO DE SINCRONIZAÇÃO',
      icon: <AlertTriangle className="w-3 h-3" />,
      activeClass: 'bg-rose-100 text-rose-900 border-rose-300',
    },
    {
      key: 'PROTECTED_LOCAL',
      label: 'DADOS LOCAIS PROTEGIDOS',
      icon: <ShieldCheck className="w-3 h-3" />,
      activeClass: 'bg-indigo-100 text-indigo-900 border-indigo-300',
    },
  ];

  return (
    <div className="bg-white rounded-3xl p-6 border border-gray-200 shadow-xs space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-[#70375E]/10 text-[#70375E] flex items-center justify-center shrink-0">
            <Database className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-black text-gray-900">
              Autonomia Offline-First, Sincronização &amp; Backups
            </h3>
            <p className="text-xs text-gray-500">
              Base local IndexedDB (Dexie.js) com fila idempotente, retry automático e validação SHA-256.
            </p>
          </div>
        </div>

        <button
          type="button"
          disabled={busy}
          onClick={handleSyncNow}
          className="px-4 py-2 rounded-xl bg-[#70375E] hover:bg-[#582749] text-white text-xs font-bold flex items-center justify-center gap-2 transition disabled:opacity-50 shrink-0"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${busy || status?.isSyncing ? 'animate-spin' : ''}`} />
          <span>Sincronizar Agora</span>
        </button>
      </div>

      {/* Real-time Server Persistence Status Banner */}
      {serverStatus && (
        <div
          className={`p-3.5 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs ${
            serverStatus.persistent
              ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
              : 'bg-amber-50 border-amber-200 text-amber-900'
          }`}
        >
          <div className="flex items-start gap-2.5">
            {serverStatus.persistent ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
            ) : (
              <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
            )}
            <div className="space-y-0.5">
              <p className="font-black">
                {serverStatus.persistent
                  ? `Persistência Permanente Ativa no Domínio (${serverStatus.engine})`
                  : 'Servidor Vercel sem Base Externa (KV / Redis / Supabase)'}
              </p>
              <p className="text-[11px] opacity-90">
                {serverStatus.persistent
                  ? `Versão do catálogo no servidor: v${serverStatus.catalogVersion ?? 1} • ${serverStatus.totalProducts ?? 0} produtos públicos. Alterações de qualquer admin ficam gravadas para todos os visitantes.`
                  : 'Sem KV_REST_API_* / UPSTASH_REDIS_REST_* ou SUPABASE_* na Vercel, o servidor usa cache temporário (/tmp). Para garantir permanência no domínio alisemsaida.com, ligue a Conta Google (Firebase) abaixo ou configure o Redis/KV na Vercel.'}
              </p>
            </div>
          </div>
          <button
            type="button"
            disabled={serverStatusLoading}
            onClick={() => void refreshServerStatus()}
            className="px-2.5 py-1.5 rounded-xl bg-white/80 hover:bg-white border border-black/10 text-[11px] font-bold shrink-0 self-start sm:self-center"
          >
            {serverStatusLoading ? 'A verificar...' : 'Reverificar'}
          </button>
        </div>
      )}

      {/* Live Cloud Sync Card (Firebase Firestore — reflects across Vercel & all domains) */}
      <div className="p-4 rounded-2xl border border-[#70375E]/20 bg-[#70375E]/5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-start gap-3">
          <div className="w-9 h-9 rounded-xl bg-white text-[#70375E] flex items-center justify-center shadow-sm shrink-0">
            <Cloud className="w-4 h-4" />
          </div>
          <div>
            <p className="text-xs font-black text-gray-900">
              {cloudEmail ? `Nuvem ativa (${cloudEmail})` : 'Publicação em Tempo Real no Domínio (Firebase)'}
            </p>
            <p className="text-[11px] text-gray-600">
              {cloudEmail
                ? 'Qualquer alteração de foto, produto, banner ou preço feita aqui atualiza automaticamente todos os clientes.'
                : 'Ligue a sua conta Google autorizada para gravar fotos e alterações diretamente na nuvem (funciona também na Vercel).'}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {!cloudEmail ? (
            <button
              type="button"
              disabled={cloudBusy}
              onClick={handleConnectCloud}
              className="px-3.5 py-2 rounded-xl bg-[#70375E] hover:bg-[#582749] text-white text-xs font-bold flex items-center gap-1.5 transition disabled:opacity-50"
            >
              {cloudBusy ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Cloud className="w-3.5 h-3.5" />}
              <span>Ligar Conta Google</span>
            </button>
          ) : (
            <>
              <button
                type="button"
                disabled={cloudBusy}
                onClick={handlePublishCatalogToCloud}
                className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center gap-1.5 transition disabled:opacity-50"
              >
                {cloudBusy ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Upload className="w-3.5 h-3.5" />}
                <span>Publicar Catálogo</span>
              </button>
              <button
                type="button"
                disabled={cloudBusy}
                onClick={handleDisconnectCloud}
                className="px-3 py-2 rounded-xl bg-white border border-gray-200 hover:bg-gray-50 text-gray-700 text-xs font-bold flex items-center gap-1 transition disabled:opacity-50"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Sair</span>
              </button>
            </>
          )}
        </div>
      </div>

      {/* 6 System State Indicators */}
      <div className="flex flex-wrap gap-2">
        {stateBadges.map((b) => {
          const isCurrent =
            status?.state === b.key || (b.key === 'PROTECTED_LOCAL' && Boolean(status?.dbReady));
          return (
            <span
              key={b.key}
              className={`px-2.5 py-1 rounded-full border text-[10px] font-black flex items-center gap-1.5 transition ${
                isCurrent ? b.activeClass : 'bg-gray-50 text-gray-400 border-gray-200 opacity-60'
              }`}
            >
              {b.icon}
              <span>{b.label}</span>
            </span>
          );
        })}
      </div>

      {/* Local Storage Summary */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 text-center">
        <div className="p-3 rounded-2xl bg-gray-50 border border-gray-100">
          <div className="text-lg font-black text-[#70375E]">{stats.products}</div>
          <div className="text-[10px] font-bold text-gray-500 uppercase">Produtos</div>
        </div>
        <div className="p-3 rounded-2xl bg-gray-50 border border-gray-100">
          <div className="text-lg font-black text-[#70375E]">{stats.orders}</div>
          <div className="text-[10px] font-bold text-gray-500 uppercase">Encomendas</div>
        </div>
        <div className="p-3 rounded-2xl bg-gray-50 border border-gray-100">
          <div className="text-lg font-black text-[#70375E]">{stats.customers}</div>
          <div className="text-[10px] font-bold text-gray-500 uppercase">Clientes</div>
        </div>
        <div className="p-3 rounded-2xl bg-amber-50 border border-amber-200">
          <div className="text-lg font-black text-amber-800">{stats.pendingSync}</div>
          <div className="text-[10px] font-bold text-amber-700 uppercase">Pendentes</div>
        </div>
        <div className="p-3 rounded-2xl bg-rose-50 border border-rose-200 col-span-2 sm:col-span-1">
          <div className="text-lg font-black text-rose-800">{stats.errorSync}</div>
          <div className="text-[10px] font-bold text-rose-700 uppercase">Erros Sync</div>
        </div>
      </div>

      {errorMsg && (
        <div className="p-3 bg-rose-50 border border-rose-200 rounded-2xl flex items-start gap-2 text-xs text-rose-800">
          <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Backup Controls */}
      <div className="p-4 bg-[#FAF6F8] border border-[#E9D6EA] rounded-2xl space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h4 className="text-xs font-black text-[#70375E] uppercase tracking-wider">
              Backups &amp; Recuperação de Desastres
            </h4>
            <p className="text-[11px] text-gray-600">
              Snapshots automáticos locais ({backups.length}/5) e exportação JSON com verificação SHA-256.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              disabled={busy}
              onClick={handleCreateBackup}
              className="px-3 py-1.5 rounded-xl bg-white hover:bg-gray-50 border border-gray-200 text-xs font-bold text-gray-800 flex items-center gap-1.5"
            >
              <History className="w-3.5 h-3.5 text-[#70375E]" />
              <span>Snapshot Local</span>
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={handleExportJson}
              className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center gap-1.5"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Exportar Backup</span>
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={() => fileInputRef.current?.click()}
              className="px-3 py-1.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold flex items-center gap-1.5"
            >
              <Upload className="w-3.5 h-3.5" />
              <span>Importar &amp; Validar</span>
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json,.json"
              onChange={handleImportFile}
              className="hidden"
            />
          </div>
        </div>

        {backups.length > 0 && (
          <div className="space-y-1.5 pt-2 border-t border-[#E9D6EA]">
            {backups.map((b) => (
              <div
                key={b.id}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 bg-white px-3 py-2 rounded-xl border border-gray-200 text-[11px]"
              >
                <div>
                  <span className="font-bold text-gray-900">
                    {new Date(b.createdAt).toLocaleString('pt-AO')}
                  </span>{' '}
                  <span className="text-gray-500">— {b.reason}</span>
                  <span className="block text-[10px] text-gray-400 font-mono">
                    {b.counts.products} prod. • {b.counts.orders} enc. • SHA-256: {b.checksum.slice(0, 12)}…
                  </span>
                </div>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => handleRestoreSnapshot(b)}
                  className="px-2.5 py-1 rounded-lg bg-[#FAF6F8] hover:bg-[#70375E] hover:text-white border border-[#70375E]/30 text-[#70375E] font-bold flex items-center gap-1 self-start sm:self-auto transition"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>Restaurar</span>
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Persistent Sync Queue Viewer */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between">
          <h4 className="text-xs font-black text-gray-800 uppercase tracking-wider">
            Fila Persistente de Sincronização ({queue.length})
          </h4>
          {queue.some((q) => q.status === 'SYNCED') && (
            <button
              type="button"
              onClick={handleClearSynced}
              className="text-[11px] font-bold text-gray-500 hover:text-rose-600 flex items-center gap-1"
            >
              <Trash2 className="w-3 h-3" />
              <span>Limpar concluídos</span>
            </button>
          )}
        </div>

        {queue.length === 0 ? (
          <div className="p-4 rounded-2xl bg-gray-50 border border-gray-100 text-xs text-gray-500 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>Tudo sincronizado. Nenhuma operação pendente na fila local.</span>
          </div>
        ) : (
          <div className="max-h-56 overflow-y-auto divide-y divide-gray-100 border border-gray-200 rounded-2xl">
            {queue.map((item) => (
              <div
                key={item.id}
                className="px-3.5 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-[11px]"
              >
                <div className="space-y-0.5 min-w-0">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span
                      className={`px-2 py-0.5 rounded-full text-[9px] font-black uppercase ${
                        item.status === 'SYNCED'
                          ? 'bg-emerald-100 text-emerald-800'
                          : item.status === 'PROCESSING'
                          ? 'bg-sky-100 text-sky-800'
                          : item.status === 'ERROR'
                          ? 'bg-rose-100 text-rose-800'
                          : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {item.status}
                    </span>
                    <span className="font-bold text-gray-900 uppercase">{item.entity}</span>
                    <span className="text-gray-600">{item.action}</span>
                    <span className="text-gray-400 font-mono truncate">{item.entityId}</span>
                  </div>
                  {item.lastError && (
                    <div className="text-[10px] text-rose-600 font-medium">{item.lastError}</div>
                  )}
                </div>
                <span className="text-[10px] text-gray-400 font-mono shrink-0">
                  Tentativas: {item.attempts}/{item.maxAttempts}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Security reminder */}
      <div className="p-3 bg-amber-50 border border-amber-200 rounded-2xl text-[11px] text-amber-900 flex items-start gap-2">
        <ShieldCheck className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
        <span>
          <strong>Regra de Segurança:</strong> Encomendas registadas em modo offline nunca são consideradas pagamentos confirmados nem emitem fatura/recibo local. A validação fiscal ocorre exclusivamente no servidor após aprovação administrativa.
        </span>
      </div>
    </div>
  );
};
