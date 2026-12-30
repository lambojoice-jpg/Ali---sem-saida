import React, { useState, useEffect, useCallback } from 'react';
import {
  ShieldCheck,
  Smartphone,
  QrCode,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Lock,
  Copy,
  Power,
  Users,
  UserPlus,
  KeyRound,
  Trash2,
  RefreshCw,
  FileSpreadsheet,
  TrendingUp,
  Package,
  ClipboardList,
  Activity,
  Crown,
  Eye,
  EyeOff,
  Calendar,
} from 'lucide-react';
import { getAdminAuthHeaders, setAdminBearerToken } from '../../hooks/useAdminAuth';
import { AdminAuditEvent, JuniorManagerRecord, Order, Product } from '../../types';
import {
  exportOrdersAccountingCSV,
  exportCatalogInventoryCSV,
  exportTopSellingProductsCSV,
  exportAuditLogCSV,
} from '../../utils/exportUtils';

interface ActiveSessionSummary {
  managerId: string;
  name: string;
  role: 'MASTER_ADMIN' | 'GESTOR_JUNIOR';
  lastSeenAt: number;
}

interface AdminUsersManagerProps {
  showNotification: (msg: string, type?: 'success' | 'info' | 'warning') => void;
  orders?: Order[];
  products?: Product[];
  isMasterAdmin?: boolean;
  onLogout?: () => void;
}

async function safeJson(res: Response): Promise<Record<string, any>> {
  try {
    const text = await res.text();
    if (!text) return {};
    return JSON.parse(text) as Record<string, any>;
  } catch {
    return {};
  }
}

const ACTION_LABELS: Record<string, string> = {
  LOGIN_JUNIOR: 'Entrou como Gestor Júnior',
  LOGIN_MASTER: 'Entrou como Master Admin',
  LOGOUT: 'Terminou sessão',
  CREATE_MANAGER: 'Criou Gestor Júnior',
  UPDATE_MANAGER: 'Atualizou Gestor Júnior',
  ROTATE_PASSWORDS: 'Alterou as 3 senhas',
  DELETE_MANAGER: 'Eliminou Gestor Júnior',
  REVOKE_DEVICES: 'Desligou dispositivos reconhecidos',
  REVOKE_ALL_DEVICES: 'Desligou todos os dispositivos',
  TOTP_ENABLED: 'Ativou 4ª camada (Authenticator)',
  TOTP_DISABLED: 'Desativou 4ª camada',
  DAILY_CLOSING_CONFIRMED: 'Confirmou e selou Fecho do Dia',
  DAILY_CLOSING_DUPLICATE_BLOCKED: 'Tentou fecho duplicado (bloqueado)',
  DAILY_CLOSING_PERMISSION_DENIED: 'Acesso negado ao Fecho retroativo',
  DAILY_CLOSING_TAMPER_BLOCKED: 'Tentativa de alteração retroativa bloqueada',
  DAILY_ORDERS_DELETED: 'Eliminou pedidos e dados do dia no Fecho do Dia',
  PUSH_FULL_CATALOG: 'Sincronizou catálogo completo com o servidor',
};

export const AdminUsersManager: React.FC<AdminUsersManagerProps> = ({
  showNotification,
  orders = [],
  products = [],
  isMasterAdmin = false,
  onLogout,
}) => {
  // TOTP State (Layer 4 - Master Admin)
  const [totpEnabled, setTotpEnabled] = useState(false);
  const [enabledAt, setEnabledAt] = useState<string | null>(null);
  const [totpLoading, setTotpLoading] = useState(true);
  const [totpActionLoading, setTotpActionLoading] = useState(false);
  const [qrDataUrl, setQrDataUrl] = useState<string | null>(null);
  const [secretKey, setSecretKey] = useState<string | null>(null);
  const [setupToken, setSetupToken] = useState<string | null>(null);
  const [verifyCode, setVerifyCode] = useState('');
  const [disableCode, setDisableCode] = useState('');
  const [showDisableForm, setShowDisableForm] = useState(false);
  const [totpError, setTotpError] = useState<string | null>(null);

  // Junior Managers & Audit State
  const [managers, setManagers] = useState<JuniorManagerRecord[]>([]);
  const [activeSessions, setActiveSessions] = useState<ActiveSessionSummary[]>([]);
  const [auditLogs, setAuditLogs] = useState<AdminAuditEvent[]>([]);
  const [managersLoading, setManagersLoading] = useState(false);
  const [managersError, setManagersError] = useState<string | null>(null);

  // Create Manager Form
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [newName, setNewName] = useState('');
  const [newLayer1, setNewLayer1] = useState('');
  const [newLayer2, setNewLayer2] = useState('');
  const [newLayer3, setNewLayer3] = useState('');
  const [newDurationDays, setNewDurationDays] = useState<number>(1825);
  const [showNewPasswords, setShowNewPasswords] = useState(false);
  const [creating, setCreating] = useState(false);

  // Rotate Passwords Inline Form
  const [rotatingManagerId, setRotatingManagerId] = useState<string | null>(null);
  const [rotLayer1, setRotLayer1] = useState('');
  const [rotLayer2, setRotLayer2] = useState('');
  const [rotLayer3, setRotLayer3] = useState('');
  const [showRotPasswords, setShowRotPasswords] = useState(false);
  const [rotating, setRotating] = useState(false);

  // Device Revocation & Extension State
  const [revokingId, setRevokingId] = useState<string | null>(null);
  const [extendingId, setExtendingId] = useState<string | null>(null);
  const [pendingRevokeId, setPendingRevokeId] = useState<string | null>(null);
  const [revokingAll, setRevokingAll] = useState(false);
  const [pendingRevokeAll, setPendingRevokeAll] = useState(false);

  const loadTotpStatus = useCallback(async () => {
    if (!isMasterAdmin) {
      setTotpLoading(false);
      return;
    }
    setTotpLoading(true);
    try {
      const res = await fetch('/api/admin/totp/status', {
        headers: getAdminAuthHeaders(),
      });
      if (res.ok) {
        const data = await res.json();
        setTotpEnabled(Boolean(data.enabled));
        setEnabledAt(data.enabledAt || null);
      }
    } catch {
      // ignore
    } finally {
      setTotpLoading(false);
    }
  }, [isMasterAdmin]);

  const loadManagers = useCallback(async () => {
    if (!isMasterAdmin) return;
    setManagersLoading(true);
    setManagersError(null);
    try {
      const res = await fetch('/api/admin/managers', {
        headers: getAdminAuthHeaders(),
      });
      const data = await safeJson(res);
      if (!res.ok) {
        setManagersError(data.error || `Sem permissão para carregar gestores (HTTP ${res.status}).`);
        return;
      }
      setManagers(Array.isArray(data.managers) ? data.managers : []);
      setActiveSessions(Array.isArray(data.activeSessions) ? data.activeSessions : []);
      setAuditLogs(Array.isArray(data.auditLogs) ? data.auditLogs : []);
    } catch {
      setManagersError('Erro de ligação ao servidor.');
    } finally {
      setManagersLoading(false);
    }
  }, [isMasterAdmin]);

  useEffect(() => {
    loadTotpStatus();
    loadManagers();
  }, [loadTotpStatus, loadManagers]);

  if (!isMasterAdmin) {
    return (
      <div
        id="google-authenticator-card"
        className="bg-white rounded-3xl p-6 border border-amber-200 shadow-xs space-y-4"
      >
        <div className="flex items-start gap-3">
          <div className="w-11 h-11 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
            <Lock className="w-5 h-5" />
          </div>
          <div className="space-y-1.5">
            <h3 className="text-base font-black text-gray-900">
              Área Exclusiva do Master Admin — Google Authenticator (4ª Camada)
            </h3>
            <p className="text-xs text-gray-600 leading-relaxed">
              Está autenticado como <strong>Gestor Júnior</strong>. Para <strong>vincular o Google Authenticator</strong> ou gerir gestores, auditoria e exportação em Excel, saia da sessão Júnior e inicie sessão com as <strong>3 senhas</strong> escolhendo a opção <strong>Master Admin (4ª Camada — Google Authenticator)</strong>.
            </p>
          </div>
        </div>
        {onLogout && (
          <button
            type="button"
            onClick={onLogout}
            className="px-4 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold flex items-center gap-2 transition active:scale-95"
          >
            <QrCode className="w-4 h-4" />
            <span>Sair e Entrar / Vincular Master Admin</span>
          </button>
        )}
      </div>
    );
  }

  const handleStartSetup = async () => {
    setTotpError(null);
    setTotpActionLoading(true);
    try {
      const res = await fetch('/api/admin/totp/setup', {
        method: 'POST',
        headers: getAdminAuthHeaders(),
      });
      const data = await safeJson(res);
      if (!res.ok) {
        setTotpError(data.error || 'Não foi possível gerar o QR Code.');
        return;
      }
      setQrDataUrl(data.qrDataUrl || null);
      setSecretKey(data.secret || null);
      setSetupToken(data.setupToken || null);
      setVerifyCode('');
      setShowDisableForm(false);
    } catch {
      setTotpError('Erro de ligação ao servidor.');
    } finally {
      setTotpActionLoading(false);
    }
  };

  const handleConfirmSetup = async (e: React.FormEvent) => {
    e.preventDefault();
    setTotpError(null);
    setTotpActionLoading(true);
    try {
      const res = await fetch('/api/admin/totp/confirm', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...getAdminAuthHeaders(),
        },
        body: JSON.stringify({
          code: verifyCode,
          ...(setupToken ? { setupToken } : {}),
        }),
      });
      const data = await safeJson(res);
      if (!res.ok || !data.success) {
        setTotpError(data.error || 'Código inválido.');
        return;
      }
      setTotpEnabled(true);
      setEnabledAt(new Date().toISOString());
      setQrDataUrl(null);
      setSecretKey(null);
      setSetupToken(null);
      setVerifyCode('');
      showNotification(
        '4ª camada ativada! O acesso Master Admin exige o código do Google Authenticator.',
        'success'
      );
      loadManagers();
    } catch {
      setTotpError('Erro de ligação ao servidor.');
    } finally {
      setTotpActionLoading(false);
    }
  };

  const handleDisableTotp = async (e: React.FormEvent) => {
    e.preventDefault();
    setTotpError(null);
    setTotpActionLoading(true);
    try {
      const res = await fetch('/api/admin/totp/disable', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...getAdminAuthHeaders(),
        },
        body: JSON.stringify({ code: disableCode }),
      });
      const data = await safeJson(res);
      if (!res.ok || !data.success) {
        setTotpError(data.error || 'Código incorreto.');
        return;
      }
      setTotpEnabled(false);
      setEnabledAt(null);
      setDisableCode('');
      setShowDisableForm(false);
      showNotification('4ª camada (Google Authenticator) desativada.', 'info');
      loadManagers();
    } catch {
      setTotpError('Erro de ligação ao servidor.');
    } finally {
      setTotpActionLoading(false);
    }
  };

  const handleCreateManager = async (e: React.FormEvent) => {
    e.preventDefault();
    setManagersError(null);
    const cleanName = newName.trim();
    const l1 = newLayer1.trim();
    const l2 = newLayer2.trim();
    const l3 = newLayer3.trim();
    if (!cleanName) {
      setManagersError('Informe o nome do Gestor Júnior.');
      return;
    }
    if (l1.length < 4 || l2.length < 4 || l3.length < 4) {
      setManagersError('Cada uma das 3 camadas de senha deve ter pelo menos 4 caracteres (sem espaços extras).');
      return;
    }
    setCreating(true);
    try {
      const res = await fetch('/api/admin/managers', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...getAdminAuthHeaders(),
        },
        body: JSON.stringify({
          name: cleanName,
          layer1: l1,
          layer2: l2,
          layer3: l3,
          durationDays: newDurationDays,
        }),
      });
      const data = await safeJson(res);
      if (!res.ok) {
        setManagersError(data.error || `Não foi possível criar o Gestor Júnior (HTTP ${res.status}).`);
        return;
      }
      setNewName('');
      setNewLayer1('');
      setNewLayer2('');
      setNewLayer3('');
      setNewDurationDays(1825);
      setShowCreateForm(false);
      showNotification(`Gestor Júnior "${data.manager?.name || cleanName}" criado com sucesso!`, 'success');
      loadManagers();
    } catch {
      setManagersError('Erro de ligação ao servidor.');
    } finally {
      setCreating(false);
    }
  };

  const handleToggleManagerActive = async (manager: JuniorManagerRecord) => {
    setManagersError(null);
    try {
      const res = await fetch(`/api/admin/managers/${manager.id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          ...getAdminAuthHeaders(),
        },
        body: JSON.stringify({ active: !manager.active }),
      });
      const data = await res.json();
      if (!res.ok) {
        setManagersError(data.error || 'Erro ao atualizar estado do gestor.');
        return;
      }
      showNotification(
        `${manager.name} ${!manager.active ? 'ativado' : 'desativado'} com sucesso.`,
        'success'
      );
      loadManagers();
    } catch {
      setManagersError('Erro de ligação ao servidor.');
    }
  };

  const handleRotatePasswords = async (e: React.FormEvent, manager: JuniorManagerRecord) => {
    e.preventDefault();
    setManagersError(null);
    const l1 = rotLayer1.trim();
    const l2 = rotLayer2.trim();
    const l3 = rotLayer3.trim();
    if (l1.length < 4 || l2.length < 4 || l3.length < 4) {
      setManagersError('As 3 novas senhas devem ter pelo menos 4 caracteres cada.');
      return;
    }
    setRotating(true);
    try {
      const res = await fetch(`/api/admin/managers/${manager.id}/passwords`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          ...getAdminAuthHeaders(),
        },
        body: JSON.stringify({
          layer1: l1,
          layer2: l2,
          layer3: l3,
        }),
      });
      const data = await safeJson(res);
      if (!res.ok) {
        setManagersError(data.error || `Erro ao atualizar as 3 senhas (HTTP ${res.status}).`);
        return;
      }
      setRotatingManagerId(null);
      setRotLayer1('');
      setRotLayer2('');
      setRotLayer3('');
      showNotification(
        data.message || `Senhas de "${manager.name}" alteradas com sucesso! Sessões antigas foram terminadas.`,
        'success'
      );
      loadManagers();
    } catch {
      setManagersError('Erro de ligação ao servidor.');
    } finally {
      setRotating(false);
    }
  };

  const handleExtendManagerAccess = async (manager: JuniorManagerRecord, days = 1825) => {
    setManagersError(null);
    setExtendingId(manager.id);
    try {
      const res = await fetch(`/api/admin/managers/${manager.id}/extend`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...getAdminAuthHeaders(),
        },
        body: JSON.stringify({ days }),
      });
      const data = await safeJson(res);
      if (!res.ok) {
        setManagersError(data.error || `Não foi possível estender o acesso (HTTP ${res.status}).`);
        return;
      }
      showNotification(data.message || `Acesso de "${manager.name}" estendido até 5 anos!`, 'success');
      loadManagers();
    } catch {
      setManagersError('Erro de ligação ao servidor.');
    } finally {
      setExtendingId(null);
    }
  };

  const handleDeleteManager = async (manager: JuniorManagerRecord) => {
    if (
      !window.confirm(
        `Tem a certeza que deseja eliminar o Gestor Júnior "${manager.name}"? Esta ação revoga imediatamente o acesso dele.`
      )
    ) {
      return;
    }
    setManagersError(null);
    try {
      const res = await fetch(`/api/admin/managers/${manager.id}`, {
        method: 'DELETE',
        headers: getAdminAuthHeaders(),
      });
      const data = await res.json();
      if (!res.ok) {
        setManagersError(data.error || 'Não foi possível eliminar o gestor.');
        return;
      }
      showNotification(`Gestor Júnior "${manager.name}" eliminado.`, 'info');
      loadManagers();
    } catch {
      setManagersError('Erro de ligação ao servidor.');
    }
  };

  const handleRevokeManagerDevices = async (manager: JuniorManagerRecord) => {
    if (pendingRevokeId !== manager.id) {
      setPendingRevokeId(manager.id);
      return;
    }
    setPendingRevokeId(null);
    setManagersError(null);
    setRevokingId(manager.id);
    try {
      const res = await fetch(`/api/admin/managers/${manager.id}/revoke-devices`, {
        method: 'POST',
        credentials: 'include',
        headers: getAdminAuthHeaders(),
      });
      const data = await res.json();
      if (!res.ok) {
        setManagersError(data.error || 'Não foi possível desligar os dispositivos deste gestor.');
        return;
      }
      showNotification(
        data.message || `Dispositivos reconhecidos de "${manager.name}" desligados.`,
        'info'
      );
      loadManagers();
    } catch {
      setManagersError('Erro de ligação ao servidor.');
    } finally {
      setRevokingId(null);
    }
  };

  const handleRevokeAllDevices = async () => {
    if (!pendingRevokeAll) {
      setPendingRevokeAll(true);
      return;
    }
    setPendingRevokeAll(false);
    setManagersError(null);
    setRevokingAll(true);
    try {
      const res = await fetch('/api/admin/auth/revoke-all-devices', {
        method: 'POST',
        credentials: 'include',
        headers: getAdminAuthHeaders(),
      });
      const data = await res.json();
      if (!res.ok) {
        setManagersError(data.error || 'Não foi possível desligar os dispositivos reconhecidos.');
        return;
      }
      if (typeof data.token === 'string' && data.token) {
        setAdminBearerToken(data.token);
      }
      showNotification(
        data.message || 'Todos os dispositivos reconhecidos foram desligados.',
        'info'
      );
      loadManagers();
    } catch {
      setManagersError('Erro de ligação ao servidor.');
    } finally {
      setRevokingAll(false);
    }
  };

  const renderTotpCard = () => (
    <div
      id="google-authenticator-card"
      className="bg-white rounded-3xl p-6 border border-indigo-200 shadow-xs space-y-4 scroll-mt-24"
    >
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-indigo-50 text-indigo-700 flex items-center justify-center shrink-0">
            <Smartphone className="w-5 h-5" />
          </div>
          <div>
            <h4 className="text-base font-black text-gray-900">
              4ª Camada: Google Authenticator (Master Admin)
            </h4>
            <p className="text-xs text-gray-500">
              Vincule o telemóvel do Master Admin por QR Code. Opcional para Gestores Juniores.
            </p>
          </div>
        </div>
        <span
          className={`px-3 py-1 rounded-full text-xs font-black shrink-0 ${
            totpEnabled ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
          }`}
        >
          {totpEnabled ? 'Ativa' : 'Por Vincular'}
        </span>
      </div>

      {totpError && (
        <div className="p-3 bg-rose-50 border border-rose-200 rounded-2xl flex items-start gap-2 text-xs text-rose-800">
          <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
          <span>{totpError}</span>
        </div>
      )}

      {totpLoading ? (
        <div className="py-6 flex items-center justify-center gap-2 text-xs text-gray-500">
          <Loader2 className="w-4 h-4 animate-spin" />
          <span>A verificar estado da 4ª camada...</span>
        </div>
      ) : qrDataUrl && secretKey ? (
        <div className="space-y-4">
          <div className="p-4 bg-[#FAF6F8] border border-[#E9D6EA] rounded-2xl flex flex-col sm:flex-row items-center gap-5">
            <img
              src={qrDataUrl}
              alt="QR Code Google Authenticator"
              className="w-44 h-44 rounded-2xl border border-gray-200 bg-white p-2 shadow-xs shrink-0"
            />
            <div className="space-y-2.5 text-xs text-gray-700">
              <p className="font-bold text-gray-900 text-sm">
                Passos para vincular no telemóvel:
              </p>
              <ol className="list-decimal pl-4 space-y-1">
                <li>Abra a aplicação <strong>Google Authenticator</strong> no seu telemóvel.</li>
                <li>Toque no ícone <strong>+</strong> e escolha <strong>Ler código QR</strong>.</li>
                <li>Aponte a câmara para o código ao lado (ou insira a chave manual abaixo).</li>
                <li>Introduza o código de 6 dígitos gerado para confirmar e ativar.</li>
              </ol>

              <div className="flex items-center gap-2 pt-1">
                <code className="px-2.5 py-1.5 bg-white border border-gray-200 rounded-lg font-mono text-[11px] font-bold text-[#70375E] select-all break-all">
                  {secretKey}
                </code>
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard.writeText(secretKey);
                    showNotification('Chave manual copiada!', 'success');
                  }}
                  className="p-1.5 rounded-lg bg-white border border-gray-200 hover:bg-gray-100 text-gray-600"
                  title="Copiar chave"
                >
                  <Copy className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>

          <form onSubmit={handleConfirmSetup} className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
            <input
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={12}
              required
              value={verifyCode}
              onChange={(e) => setVerifyCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
              placeholder="Código de 6 dígitos"
              className="sm:w-52 px-4 py-2.5 text-center font-mono text-lg font-black tracking-widest bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#70375E]"
            />
            <button
              type="submit"
              disabled={totpActionLoading || verifyCode.length !== 6}
              className="px-5 py-2.5 bg-[#70375E] hover:bg-[#582749] text-white rounded-xl text-xs font-bold flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {totpActionLoading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <CheckCircle2 className="w-4 h-4" />
              )}
              <span>Confirmar e Ativar 4ª Camada</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setQrDataUrl(null);
                setSecretKey(null);
                setSetupToken(null);
              }}
              className="px-3 py-2 text-xs text-gray-500 hover:text-gray-800"
            >
              Cancelar
            </button>
          </form>
        </div>
      ) : totpEnabled ? (
        <div className="space-y-4">
          <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-2xl text-xs text-emerald-900 space-y-1">
            <div className="font-black flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              <span>Google Authenticator vinculado e ativo</span>
            </div>
            {enabledAt && (
              <div className="text-emerald-700">
                Ativado em: {new Date(enabledAt).toLocaleString('pt-AO')}
              </div>
            )}
            <p className="text-emerald-800 pt-1">
              Vinculação <strong>permanente</strong> ativa: não precisa voltar a escanear o QR Code. Mesmo noutro navegador, basta inserir as 3 senhas + o código de 6 dígitos do Google Authenticator.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              disabled={totpActionLoading}
              onClick={handleStartSetup}
              className="px-4 py-2.5 rounded-xl bg-[#70375E] hover:bg-[#582749] text-white text-xs font-bold flex items-center gap-2 transition active:scale-95 disabled:opacity-50"
            >
              {totpActionLoading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <QrCode className="w-4 h-4 text-[#ECA172]" />
              )}
              <span>Gerar Novo QR Code (Apenas se trocar de telemóvel)</span>
            </button>

            {!showDisableForm && (
              <button
                type="button"
                onClick={() => setShowDisableForm(true)}
                className="px-4 py-2.5 rounded-xl bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-700 text-xs font-bold flex items-center gap-2 transition"
              >
                <Power className="w-4 h-4" />
                <span>Desvincular Google Authenticator</span>
              </button>
            )}
          </div>

          {showDisableForm && (
            <form onSubmit={handleDisableTotp} className="p-4 bg-gray-50 rounded-2xl border border-gray-200 space-y-3">
              <label className="block text-xs font-bold text-gray-800">
                Introduza o código atual de 6 dígitos para desativar a 4ª camada:
              </label>
              <div className="flex flex-wrap gap-2">
                <input
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  maxLength={12}
                  required
                  value={disableCode}
                  onChange={(e) => setDisableCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  placeholder="000000"
                  className="w-36 px-3 py-2 text-center font-mono font-bold bg-white border border-gray-300 rounded-xl"
                />
                <button
                  type="submit"
                  disabled={totpActionLoading || disableCode.length !== 6}
                  className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold disabled:opacity-50"
                >
                  {totpActionLoading ? 'A validar...' : 'Confirmar Desativação'}
                </button>
                <button
                  type="button"
                  onClick={() => setShowDisableForm(false)}
                  className="px-3 py-2 text-xs text-gray-600 hover:text-gray-900"
                >
                  Cancelar
                </button>
              </div>
            </form>
          )}
        </div>
      ) : (
        <div className="space-y-3">
          <p className="text-xs text-gray-600 leading-relaxed">
            De momento, a 4ª camada encontra-se <strong>por vincular</strong>. Clique abaixo para gerar o código QR exclusivo e vincular com o Google Authenticator.
          </p>
          <button
            type="button"
            disabled={totpActionLoading}
            onClick={handleStartSetup}
            className="px-5 py-3 rounded-xl bg-[#70375E] hover:bg-[#582749] text-white text-xs font-bold flex items-center gap-2 shadow-xs transition active:scale-95 disabled:opacity-50"
          >
            {totpActionLoading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <QrCode className="w-4 h-4 text-[#ECA172]" />
            )}
            <span>Configurar Google Authenticator (4ª Camada)</span>
          </button>
        </div>
      )}
    </div>
  );

  const onlineCount = managers.filter((m) => m.isOnline).length;

  return (
    <div className="space-y-5">
      {/* Master Admin Banner */}
      <div className="bg-gradient-to-r from-[#2D1429] via-[#5A2548] to-[#70375E] text-white rounded-3xl p-5 sm:p-6 shadow-md flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-[#ECA172]/20 border border-[#ECA172]/50 text-[#ECA172] flex items-center justify-center shrink-0">
            <Crown className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-[10px] font-black uppercase tracking-widest bg-[#ECA172] text-[#2D1429] px-2.5 py-0.5 rounded-full">
                Exclusivo Master Admin
              </span>
              <span className="text-[11px] text-white/80 font-mono">
                {activeSessions.length} sessão(ões) ativa(s)
              </span>
            </div>
            <h3 className="text-lg font-black mt-1">
              Controlo Total de Gestores, Auditoria &amp; Excel
            </h3>
            <p className="text-xs text-white/80">
              Crie gestores juniores, troque as 3 senhas, veja quem está online agora e exporte todo o histórico em Excel.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 flex-wrap shrink-0">
          <button
            type="button"
            onClick={handleRevokeAllDevices}
            disabled={revokingAll}
            onMouseLeave={() => setPendingRevokeAll(false)}
            className={`px-3.5 py-2 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 transition shrink-0 ${
              pendingRevokeAll
                ? 'bg-rose-600 hover:bg-rose-700 border-rose-400 text-white'
                : 'bg-rose-500/20 hover:bg-rose-500/35 border-rose-300/40 text-white'
            } disabled:opacity-50`}
            title="Obriga todos os telemóveis e computadores a inserir a senha novamente"
          >
            {revokingAll ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Power className="w-3.5 h-3.5 text-rose-200" />
            )}
            <span>
              {pendingRevokeAll ? 'Confirmar Desligar Todos?' : 'Desligar Todos Dispositivos'}
            </span>
          </button>
          <button
            type="button"
            onClick={loadManagers}
            disabled={managersLoading}
            className="px-4 py-2 rounded-xl bg-white/15 hover:bg-white/25 border border-white/20 text-white text-xs font-bold flex items-center justify-center gap-2 transition shrink-0"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${managersLoading ? 'animate-spin' : ''}`} />
            <span>Atualizar Estado</span>
          </button>
        </div>
      </div>

      {/* 4ª Camada: Google Authenticator (Master Admin) — sempre visível no topo */}
      {renderTotpCard()}

      {/* Central de Relatórios Excel (Exclusivo Master Admin) */}
      <div className="bg-white rounded-3xl p-6 border border-gray-200 shadow-xs space-y-4">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0">
            <FileSpreadsheet className="w-5 h-5" />
          </div>
          <div>
            <h4 className="text-base font-black text-gray-900">
              Central de Relatórios Excel (Exclusivo Master Admin)
            </h4>
            <p className="text-xs text-gray-500">
              Ficheiros CSV UTF-8 prontos para abrir diretamente no Microsoft Excel sem erros de acentuação.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <button
            type="button"
            onClick={() => {
              exportOrdersAccountingCSV(orders);
              showNotification('Relatório total de vendas exportado para Excel!', 'success');
            }}
            className="p-4 rounded-2xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-left transition flex flex-col gap-1.5"
          >
            <div className="flex items-center justify-between text-emerald-700">
              <FileSpreadsheet className="w-5 h-5" />
              <span className="text-[10px] font-black uppercase">Excel</span>
            </div>
            <span className="text-xs font-black text-gray-900">Vendas Totais</span>
            <span className="text-[11px] text-gray-600">{orders.length} encomenda(s)</span>
          </button>

          <button
            type="button"
            onClick={() => {
              exportCatalogInventoryCSV(products);
              showNotification('Inventário completo exportado para Excel!', 'success');
            }}
            className="p-4 rounded-2xl bg-sky-50 hover:bg-sky-100 border border-sky-200 text-left transition flex flex-col gap-1.5"
          >
            <div className="flex items-center justify-between text-sky-700">
              <Package className="w-5 h-5" />
              <span className="text-[10px] font-black uppercase">Excel</span>
            </div>
            <span className="text-xs font-black text-gray-900">Inventário &amp; Stock</span>
            <span className="text-[11px] text-gray-600">{products.length} produto(s)</span>
          </button>

          <button
            type="button"
            onClick={() => {
              exportTopSellingProductsCSV(orders, products);
              showNotification('Ranking de mais vendidos exportado para Excel!', 'success');
            }}
            className="p-4 rounded-2xl bg-purple-50 hover:bg-purple-100 border border-purple-200 text-left transition flex flex-col gap-1.5"
          >
            <div className="flex items-center justify-between text-purple-700">
              <TrendingUp className="w-5 h-5" />
              <span className="text-[10px] font-black uppercase">Excel</span>
            </div>
            <span className="text-xs font-black text-gray-900">Mais Vendidos</span>
            <span className="text-[11px] text-gray-600">Ranking por receita</span>
          </button>

          <button
            type="button"
            onClick={() => {
              exportAuditLogCSV(auditLogs, managers);
              showNotification('Relatório de gestores e auditoria exportado para Excel!', 'success');
            }}
            className="p-4 rounded-2xl bg-amber-50 hover:bg-amber-100 border border-amber-200 text-left transition flex flex-col gap-1.5"
          >
            <div className="flex items-center justify-between text-amber-700">
              <ClipboardList className="w-5 h-5" />
              <span className="text-[10px] font-black uppercase">Excel</span>
            </div>
            <span className="text-xs font-black text-gray-900">Atividade Gestores</span>
            <span className="text-[11px] text-gray-600">{auditLogs.length} registo(s)</span>
          </button>
        </div>
      </div>

      {/* Gestão de Gestores Juniores */}
      <div className="bg-white rounded-3xl p-6 border border-gray-200 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-[#70375E]/10 text-[#70375E] flex items-center justify-center shrink-0">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-base font-black text-gray-900">
                Gestores Juniores ({managers.length}) • {onlineCount} Online Agora
              </h4>
              <p className="text-xs text-gray-500">
                Cada Gestor Júnior entra com as suas 3 camadas de senha próprias (sem Google Authenticator).
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setShowCreateForm((prev) => !prev)}
            className="px-4 py-2.5 rounded-xl bg-[#70375E] hover:bg-[#582749] text-white text-xs font-bold flex items-center justify-center gap-2 transition shrink-0"
          >
            <UserPlus className="w-4 h-4 text-[#ECA172]" />
            <span>{showCreateForm ? 'Fechar Formulário' : 'Novo Gestor Júnior'}</span>
          </button>
        </div>

        {managersError && (
          <div className="p-3 bg-rose-50 border border-rose-200 rounded-2xl flex items-start gap-2 text-xs text-rose-800">
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
            <span>{managersError}</span>
          </div>
        )}

        {/* Create New Junior Manager Form */}
        {showCreateForm && (
          <form
            onSubmit={handleCreateManager}
            autoComplete="off"
            className="p-4 bg-[#FAF6F8] border border-[#E9D6EA] rounded-2xl space-y-3"
          >
            <div className="flex items-center justify-between">
              <h5 className="text-xs font-black text-[#70375E] uppercase tracking-wider">
                Criar Novo Gestor Júnior
              </h5>
              <button
                type="button"
                onClick={() => setShowNewPasswords((v) => !v)}
                className="text-[11px] font-bold text-[#70375E] flex items-center gap-1 hover:underline"
              >
                {showNewPasswords ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                <span>{showNewPasswords ? 'Ocultar senhas' : 'Mostrar senhas'}</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <div className="sm:col-span-2">
                <label className="block text-[11px] font-bold text-gray-700 mb-1">
                  Nome do Gestor Júnior
                </label>
                <input
                  type="text"
                  required
                  autoComplete="off"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="Ex: Gestor Turno Tarde / Carlos Mendes"
                  className="w-full px-3.5 py-2 bg-white border border-gray-200 rounded-xl text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-[#70375E]"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-gray-700 mb-1">
                  Validade do Acesso
                </label>
                <select
                  value={newDurationDays}
                  onChange={(e) => setNewDurationDays(Number(e.target.value))}
                  className="w-full px-3 py-2 bg-white border border-gray-200 rounded-xl text-xs font-bold text-[#70375E] focus:outline-none focus:ring-2 focus:ring-[#70375E]"
                >
                  <option value={90}>3 meses</option>
                  <option value={180}>6 meses</option>
                  <option value={365}>1 ano</option>
                  <option value={730}>2 anos</option>
                  <option value={1095}>3 anos</option>
                  <option value={1825}>5 anos (máximo)</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <div>
                <label className="block text-[11px] font-bold text-gray-700 mb-1">1ª Camada</label>
                <input
                  type={showNewPasswords ? 'text' : 'password'}
                  required
                  minLength={4}
                  autoComplete="new-password"
                  value={newLayer1}
                  onChange={(e) => setNewLayer1(e.target.value)}
                  placeholder="Senha camada 1"
                  className="w-full px-3 py-2 bg-white border border-gray-200 rounded-xl text-xs font-mono"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-gray-700 mb-1">2ª Camada</label>
                <input
                  type={showNewPasswords ? 'text' : 'password'}
                  required
                  minLength={4}
                  autoComplete="new-password"
                  value={newLayer2}
                  onChange={(e) => setNewLayer2(e.target.value)}
                  placeholder="Senha camada 2"
                  className="w-full px-3 py-2 bg-white border border-gray-200 rounded-xl text-xs font-mono"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-gray-700 mb-1">3ª Camada</label>
                <input
                  type={showNewPasswords ? 'text' : 'password'}
                  required
                  minLength={4}
                  autoComplete="new-password"
                  value={newLayer3}
                  onChange={(e) => setNewLayer3(e.target.value)}
                  placeholder="Senha camada 3"
                  className="w-full px-3 py-2 bg-white border border-gray-200 rounded-xl text-xs font-mono"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setShowCreateForm(false)}
                className="px-4 py-2 text-xs font-bold text-gray-600 hover:text-gray-900"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={creating}
                className="px-5 py-2 rounded-xl bg-[#70375E] hover:bg-[#582749] text-white text-xs font-bold flex items-center gap-1.5 disabled:opacity-50"
              >
                {creating ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <UserPlus className="w-3.5 h-3.5" />}
                <span>Guardar Gestor</span>
              </button>
            </div>
          </form>
        )}

        {/* Managers List */}
        {managersLoading && managers.length === 0 ? (
          <div className="py-6 flex items-center justify-center gap-2 text-xs text-gray-500">
            <Loader2 className="w-4 h-4 animate-spin" />
            <span>A carregar gestores...</span>
          </div>
        ) : (
          <div className="space-y-3">
            {managers.map((m) => (
              <div
                key={m.id}
                className={`p-4 rounded-2xl border transition space-y-3 ${
                  m.active ? 'bg-gray-50 border-gray-200' : 'bg-gray-100/70 border-gray-200 opacity-80'
                }`}
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-black text-gray-900 text-sm">{m.name}</span>
                      {m.isOnline ? (
                        <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-black flex items-center gap-1">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                          <span>Ativo Agora (Online)</span>
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 rounded-full bg-gray-200 text-gray-700 text-[10px] font-bold">
                          Offline
                        </span>
                      )}
                      {!m.active && (
                        <span className="px-2 py-0.5 rounded-full bg-rose-100 text-rose-800 text-[10px] font-black">
                          Conta Desativada
                        </span>
                      )}
                    </div>
                    <div className="text-[11px] text-gray-600 flex flex-wrap gap-x-4 gap-y-0.5">
                      <span>
                        Último acesso:{' '}
                        <strong>
                          {m.lastLoginAt
                            ? new Date(m.lastLoginAt).toLocaleString('pt-AO')
                            : 'Nunca acedeu'}
                        </strong>
                      </span>
                      <span>
                        Criado em:{' '}
                        <strong>
                          {m.createdAt ? new Date(m.createdAt).toLocaleDateString('pt-AO') : '—'}
                        </strong>
                      </span>
                      <span>
                        Validade:{' '}
                        <strong
                          className={
                            m.expiresAt && Date.parse(m.expiresAt) < Date.now()
                              ? 'text-rose-700'
                              : 'text-emerald-700'
                          }
                        >
                          {m.expiresAt
                            ? `${new Date(m.expiresAt).toLocaleDateString('pt-AO')}${
                                Date.parse(m.expiresAt) < Date.now() ? ' (Expirado)' : ''
                              }`
                            : 'Sem limite (até 5 anos)'}
                        </strong>
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 flex-wrap">
                    <button
                      type="button"
                      onClick={() => handleExtendManagerAccess(m, 1825)}
                      disabled={extendingId === m.id}
                      className="px-3 py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-800 text-xs font-bold flex items-center gap-1 transition disabled:opacity-50"
                      title="Estender a validade deste gestor e dos códigos para 5 anos"
                    >
                      {extendingId === m.id ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <Calendar className="w-3.5 h-3.5" />
                      )}
                      <span>Estender 5 Anos</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        if (rotatingManagerId === m.id) {
                          setRotatingManagerId(null);
                        } else {
                          setRotatingManagerId(m.id);
                          setRotLayer1('');
                          setRotLayer2('');
                          setRotLayer3('');
                        }
                      }}
                      className="px-3 py-1.5 rounded-xl bg-white hover:bg-[#FAF6F8] border border-gray-200 text-[#70375E] text-xs font-bold flex items-center gap-1 transition"
                    >
                      <KeyRound className="w-3.5 h-3.5" />
                      <span>Trocar 3 Senhas</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleRevokeManagerDevices(m)}
                      disabled={revokingId === m.id}
                      onMouseLeave={() => {
                        if (pendingRevokeId === m.id) setPendingRevokeId(null);
                      }}
                      className={`px-3 py-1.5 rounded-xl border text-xs font-bold flex items-center gap-1 transition ${
                        pendingRevokeId === m.id
                          ? 'bg-rose-600 hover:bg-rose-700 border-rose-600 text-white'
                          : 'bg-white hover:bg-rose-50 border-gray-200 text-rose-700'
                      } disabled:opacity-50`}
                      title="Obriga este gestor a inserir novamente as 3 senhas nos dispositivos reconhecidos"
                    >
                      {revokingId === m.id ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <Power className="w-3.5 h-3.5" />
                      )}
                      <span>
                        {pendingRevokeId === m.id ? 'Confirmar Desligar?' : 'Desligar Dispositivos'}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleToggleManagerActive(m)}
                      className={`px-3 py-1.5 rounded-xl border text-xs font-bold transition ${
                        m.active
                          ? 'bg-amber-50 hover:bg-amber-100 border-amber-200 text-amber-800'
                          : 'bg-emerald-50 hover:bg-emerald-100 border-emerald-200 text-emerald-800'
                      }`}
                    >
                      {m.active ? 'Desativar' : 'Ativar'}
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDeleteManager(m)}
                      className="p-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-700 transition"
                      title="Eliminar Gestor Júnior"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Inline Password Rotation Form */}
                {rotatingManagerId === m.id && (
                  <form
                    onSubmit={(e) => handleRotatePasswords(e, m)}
                    autoComplete="off"
                    className="pt-3 border-t border-gray-200 space-y-2.5"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-bold text-[#70375E]">
                        Novas 3 camadas de senha para {m.name} (as sessões atuais serão terminadas)
                      </span>
                      <button
                        type="button"
                        onClick={() => setShowRotPasswords((v) => !v)}
                        className="text-[11px] font-bold text-gray-600 flex items-center gap-1"
                      >
                        {showRotPasswords ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
                        <span>{showRotPasswords ? 'Ocultar' : 'Mostrar'}</span>
                      </button>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                      <input
                        type={showRotPasswords ? 'text' : 'password'}
                        required
                        minLength={4}
                        autoComplete="new-password"
                        value={rotLayer1}
                        onChange={(e) => setRotLayer1(e.target.value)}
                        placeholder="Nova 1ª senha"
                        className="px-3 py-2 bg-white border border-gray-300 rounded-xl text-xs font-mono"
                      />
                      <input
                        type={showRotPasswords ? 'text' : 'password'}
                        required
                        minLength={4}
                        autoComplete="new-password"
                        value={rotLayer2}
                        onChange={(e) => setRotLayer2(e.target.value)}
                        placeholder="Nova 2ª senha"
                        className="px-3 py-2 bg-white border border-gray-300 rounded-xl text-xs font-mono"
                      />
                      <input
                        type={showRotPasswords ? 'text' : 'password'}
                        required
                        minLength={4}
                        autoComplete="new-password"
                        value={rotLayer3}
                        onChange={(e) => setRotLayer3(e.target.value)}
                        placeholder="Nova 3ª senha"
                        className="px-3 py-2 bg-white border border-gray-300 rounded-xl text-xs font-mono"
                      />
                    </div>
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setRotatingManagerId(null)}
                        className="px-3 py-1.5 text-xs text-gray-600"
                      >
                        Cancelar
                      </button>
                      <button
                        type="submit"
                        disabled={rotating}
                        className="px-4 py-1.5 rounded-xl bg-[#70375E] hover:bg-[#582749] text-white text-xs font-bold disabled:opacity-50"
                      >
                        {rotating ? 'A atualizar...' : 'Guardar Novas Senhas'}
                      </button>
                    </div>
                  </form>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Histórico de Atividade (Auditoria) */}
      <div className="bg-white rounded-3xl p-6 border border-gray-200 shadow-xs space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-sky-50 text-sky-700 flex items-center justify-center shrink-0">
              <Activity className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-base font-black text-gray-900">
                Histórico de Atividade &amp; Acessos ({auditLogs.length})
              </h4>
              <p className="text-xs text-gray-500">
                Registo de quem entrou, saiu, criou gestores ou trocou senhas.
              </p>
            </div>
          </div>
        </div>

        {auditLogs.length === 0 ? (
          <p className="text-xs text-gray-500 py-4 text-center">
            Ainda não há registos de atividade.
          </p>
        ) : (
          <div className="max-h-72 overflow-y-auto divide-y divide-gray-100 border border-gray-100 rounded-2xl">
            {auditLogs.slice(0, 50).map((log) => (
              <div
                key={log.id}
                className="px-4 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-xs hover:bg-gray-50"
              >
                <div className="flex items-center gap-2 flex-wrap">
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-black ${
                      log.role === 'MASTER_ADMIN'
                        ? 'bg-[#70375E]/10 text-[#70375E]'
                        : 'bg-sky-100 text-sky-800'
                    }`}
                  >
                    {log.role === 'MASTER_ADMIN' ? 'Master' : 'Júnior'}
                  </span>
                  <span className="font-bold text-gray-900">{log.managerName}</span>
                  <span className="text-gray-600">{ACTION_LABELS[log.action] || log.action}</span>
                  {log.details && (
                    <span className="text-gray-400 text-[11px]">— {log.details}</span>
                  )}
                </div>
                <span className="text-[11px] text-gray-400 font-mono shrink-0">
                  {new Date(log.timestamp).toLocaleString('pt-AO')}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Layers Summary */}
      <div className="bg-white rounded-3xl p-5 border border-gray-200 shadow-xs">
        <div className="flex items-center gap-2 mb-3">
          <ShieldCheck className="w-4 h-4 text-[#70375E]" />
          <span className="text-xs font-black text-gray-900 uppercase">Resumo de Segurança da Plataforma</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 text-xs">
          <div className="p-3 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center gap-2 font-bold text-emerald-900">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>1ª Camada de Senha</span>
          </div>
          <div className="p-3 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center gap-2 font-bold text-emerald-900">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>2ª Camada de Senha</span>
          </div>
          <div className="p-3 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center gap-2 font-bold text-emerald-900">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>3ª Camada de Senha</span>
          </div>
          <div
            className={`p-3 rounded-2xl border flex items-center gap-2 font-bold ${
              totpEnabled
                ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                : 'bg-gray-50 border-gray-200 text-gray-600'
            }`}
          >
            {totpEnabled ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            ) : (
              <Lock className="w-4 h-4 text-gray-400 shrink-0" />
            )}
            <span>4ª Google Authenticator</span>
          </div>
        </div>
      </div>
    </div>
  );
};
