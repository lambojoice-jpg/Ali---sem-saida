import { useState, useCallback, useEffect } from 'react';
import { AdminUser } from '../types';

/**
 * Autenticação RBAC em 2 níveis:
 * - Gestor Júnior: 3 camadas de senha
 * - Master Admin: 3 camadas de senha + 4ª camada (Google Authenticator)
 * O token Bearer é mantido EXCLUSIVAMENTE em memória React (nunca em localStorage).
 */

let memoryAdminToken: string | null = null;

export function getAdminBearerToken(): string | null {
  return memoryAdminToken;
}

export function getAdminAuthHeaders(): Record<string, string> {
  if (!memoryAdminToken) return {};
  return { Authorization: `Bearer ${memoryAdminToken}` };
}

export interface LoginStepResult {
  success: boolean;
  chooseRole?: boolean;
  totpEnabled?: boolean;
  managerName?: string;
  challengeToken?: string;
  message: string;
}

export interface InitialTotpSetupResult {
  success: boolean;
  qrDataUrl?: string;
  secret?: string;
  error?: string;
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

export function useAdminAuth() {
  const [adminUser, setAdminUser] = useState<AdminUser | null>(null);
  const [totpEnabled, setTotpEnabled] = useState<boolean>(false);

  useEffect(() => {
    try {
      localStorage.removeItem('semsaida_admin_session_v3');
      localStorage.removeItem('semsaida_authorized_admins_v2');
    } catch {
      // ignore
    }
    const handleExpired = () => {
      memoryAdminToken = null;
      setAdminUser(null);
      setTotpEnabled(false);
    };
    window.addEventListener('semsaida:admin_session_expired', handleExpired);
    return () => {
      window.removeEventListener('semsaida:admin_session_expired', handleExpired);
    };
  }, []);

  const loginThreeLayers = useCallback(
    async (layer1: string, layer2: string, layer3: string): Promise<LoginStepResult> => {
      try {
        const res = await fetch('/api/admin/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ layer1, layer2, layer3 }),
        });
        const data = await safeJson(res);

        if (!res.ok || !data.success) {
          return {
            success: false,
            message:
              data.error ||
              (res.status === 404
                ? 'Serviço de autenticação indisponível neste domínio (404).'
                : 'Uma ou mais das 3 camadas de senha estão incorretas.'),
          };
        }

        return {
          success: true,
          chooseRole: true,
          challengeToken: data.challengeToken,
          managerName: data.managerName,
          totpEnabled: Boolean(data.totpEnabled),
          message:
            data.message ||
            '3 camadas confirmadas! Escolha entrar como Gestor Júnior ou Master Admin.',
        };
      } catch {
        return {
          success: false,
          message: 'Erro de ligação ao servidor de autenticação.',
        };
      }
    },
    []
  );

  const enterAsJunior = useCallback(async (challengeToken: string): Promise<LoginStepResult> => {
    try {
      const res = await fetch('/api/admin/auth/enter-junior', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ challengeToken }),
      });
      const data = await safeJson(res);
      if (!res.ok || !data.success) {
        return {
          success: false,
          message: data.error || 'Sessão expirada. Introduza novamente as 3 senhas.',
        };
      }
      memoryAdminToken = data.token;
      setAdminUser(data.admin);
      setTotpEnabled(Boolean(data.admin?.totpEnabled));
      window.dispatchEvent(new CustomEvent('semsaida:admin_auth_changed'));
      return {
        success: true,
        message: data.message || 'Sessão iniciada como Gestor Júnior!',
      };
    } catch {
      return {
        success: false,
        message: 'Erro de ligação ao servidor.',
      };
    }
  }, []);

  const verifyTotpLayer = useCallback(
    async (challengeToken: string, code: string): Promise<LoginStepResult> => {
      try {
        const res = await fetch('/api/admin/auth/verify-totp', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ challengeToken, code }),
        });
        const data = await safeJson(res);

        if (!res.ok || !data.success) {
          return {
            success: false,
            message: data.error || 'Código do Google Authenticator inválido ou expirado.',
          };
        }

        memoryAdminToken = data.token;
        setAdminUser(data.admin);
        setTotpEnabled(true);
        window.dispatchEvent(new CustomEvent('semsaida:admin_auth_changed'));

        return {
          success: true,
          message: data.message || 'Bem-vindo(a), Master Admin!',
        };
      } catch {
        return {
          success: false,
          message: 'Erro de ligação ao servidor ao validar código.',
        };
      }
    },
    []
  );

  const startInitialMasterTotpSetup = useCallback(
    async (challengeToken: string): Promise<InitialTotpSetupResult> => {
      try {
        const res = await fetch('/api/admin/auth/setup-totp-initial', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ challengeToken }),
        });
        const data = await safeJson(res);
        if (!res.ok || !data.success) {
          return { success: false, error: data.error || 'Não foi possível gerar o QR Code.' };
        }
        return { success: true, qrDataUrl: data.qrDataUrl, secret: data.secret };
      } catch {
        return { success: false, error: 'Erro de ligação ao servidor.' };
      }
    },
    []
  );

  const confirmInitialMasterTotp = useCallback(
    async (challengeToken: string, code: string): Promise<LoginStepResult> => {
      try {
        const res = await fetch('/api/admin/auth/confirm-totp-initial', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ challengeToken, code }),
        });
        const data = await safeJson(res);
        if (!res.ok || !data.success) {
          return { success: false, message: data.error || 'Código inválido.' };
        }
        memoryAdminToken = data.token;
        setAdminUser(data.admin);
        setTotpEnabled(true);
        window.dispatchEvent(new CustomEvent('semsaida:admin_auth_changed'));
        return {
          success: true,
          message: data.message || 'Master Admin ativado com sucesso!',
        };
      } catch {
        return { success: false, message: 'Erro de ligação ao servidor.' };
      }
    },
    []
  );

  const logout = useCallback(async () => {
    const token = memoryAdminToken;
    memoryAdminToken = null;
    setAdminUser(null);
    setTotpEnabled(false);
    window.dispatchEvent(new CustomEvent('semsaida:admin_auth_changed'));

    if (token) {
      try {
        await fetch('/api/admin/auth/logout', {
          method: 'POST',
          headers: { Authorization: `Bearer ${token}` },
        });
      } catch {
        // ignore network error on logout
      }
    }
  }, []);

  const refreshTotpStatus = useCallback(async () => {
    if (!memoryAdminToken) return false;
    try {
      const res = await fetch('/api/admin/totp/status', {
        headers: getAdminAuthHeaders(),
      });
      if (!res.ok) return false;
      const data = await safeJson(res);
      setTotpEnabled(Boolean(data.enabled));
      return Boolean(data.enabled);
    } catch {
      return false;
    }
  }, []);

  const isAuthenticated = Boolean(adminUser && memoryAdminToken);
  const isMasterAdmin = isAuthenticated && adminUser?.role === 'MASTER_ADMIN';

  return {
    isAuthenticated,
    isAdmin: isAuthenticated,
    isMasterAdmin,
    adminUser,
    totpEnabled,
    setTotpEnabled,
    loginThreeLayers,
    enterAsJunior,
    verifyTotpLayer,
    startInitialMasterTotpSetup,
    confirmInitialMasterTotp,
    logout,
    refreshTotpStatus,
  };
}
