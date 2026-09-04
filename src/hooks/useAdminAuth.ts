import { useState, useEffect, useCallback } from 'react';
import { AdminUser } from '../types';
import {
  PRIMARY_ADMIN_EMAIL,
  AUTHORIZED_ADMIN_EMAILS,
  ADMIN_DIRECT_SECRET_TOKEN,
  isAuthorizedAdmin,
  validateAdminLogin,
  validateGoogleAdminLogin,
  validateAdminDirectToken,
} from '../config/adminConfig';

const STORAGE_KEY_ADMIN = 'semsaida_admin_session_v3';

export function useAdminAuth() {
  const [adminUser, setAdminUser] = useState<AdminUser | null>(() => {
    if (typeof window === 'undefined') return null;
    try {
      const raw = localStorage.getItem(STORAGE_KEY_ADMIN);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && isAuthorizedAdmin(parsed.email)) {
          return parsed;
        } else {
          localStorage.removeItem(STORAGE_KEY_ADMIN);
        }
      }
    } catch {
      // Ignora erro de parse
    }
    return null;
  });

  const [hasDirectLinkAccess, setHasDirectLinkAccess] = useState(false);

  const isAuthenticated = Boolean(adminUser && isAuthorizedAdmin(adminUser.email));

  const saveAdminSession = (user: AdminUser) => {
    setAdminUser(user);
    try {
      localStorage.setItem(STORAGE_KEY_ADMIN, JSON.stringify(user));
    } catch (e) {
      console.error('Erro ao guardar sessão de administrador:', e);
    }
  };

  const login = useCallback((email: string, passOrPin?: string) => {
    const validation = validateAdminLogin(email, passOrPin);
    if (!validation.success) {
      return { success: false, message: validation.message };
    }

    const cleanEmail = (email || '').trim().toLowerCase();
    const effectiveEmail = isAuthorizedAdmin(cleanEmail) ? cleanEmail : PRIMARY_ADMIN_EMAIL;

    const user: AdminUser = {
      email: effectiveEmail,
      name: validation.adminName || 'Joice Lambo (Administrador Chefe)',
      role: 'ADMINISTRADOR_CHEFE',
      loginAt: new Date().toISOString(),
    };

    saveAdminSession(user);

    return {
      success: true,
      message: `Bem-vindo(a) de volta, ${user.name}!`,
    };
  }, []);

  const loginWithGoogle = useCallback((email: string) => {
    const validation = validateGoogleAdminLogin(email);
    if (!validation.success) {
      return { success: false, message: validation.message };
    }

    const cleanEmail = email.trim().toLowerCase();
    const user: AdminUser = {
      email: cleanEmail,
      name: validation.adminName || 'Joice Lambo (Administrador Chefe)',
      role: 'ADMINISTRADOR_CHEFE',
      loginAt: new Date().toISOString(),
    };

    saveAdminSession(user);

    return {
      success: true,
      message: `Acesso Concedido via Google! Bem-vindo(a), ${user.name}.`,
    };
  }, []);

  const loginWithDirectToken = useCallback((token: string) => {
    if (!validateAdminDirectToken(token)) {
      return {
        success: false,
        message: 'Link Único Inválido ou Chave de Acesso Expirada.',
      };
    }

    const user: AdminUser = {
      email: PRIMARY_ADMIN_EMAIL,
      name: 'Joice Lambo (Acesso Direto Seguro)',
      role: 'ADMINISTRADOR_CHEFE',
      loginAt: new Date().toISOString(),
    };

    saveAdminSession(user);

    return {
      success: true,
      message: 'Acesso Seguro Ativado com Sucesso via Link Único do Administrador!',
    };
  }, []);

  const logout = useCallback(() => {
    setAdminUser(null);
    setHasDirectLinkAccess(false);
    try {
      localStorage.removeItem(STORAGE_KEY_ADMIN);
      // Remove parâmetros de admin da URL para segurança após logout
      if (typeof window !== 'undefined' && window.history) {
        const url = new URL(window.location.href);
        url.searchParams.delete('admin');
        url.searchParams.delete('adminToken');
        url.searchParams.delete('token');
        window.history.replaceState({}, '', url.toString());
      }
    } catch {
      // ignore
    }
  }, []);

  // Gera a URL única e segura de acesso direto
  const generateDirectAccessLink = useCallback(() => {
    if (typeof window === 'undefined') return `/?adminToken=${ADMIN_DIRECT_SECRET_TOKEN}`;
    const base = window.location.origin + window.location.pathname;
    return `${base}?adminToken=${ADMIN_DIRECT_SECRET_TOKEN}`;
  }, []);

  // Verificação automática de parâmetros na URL ao carregar o aplicativo
  useEffect(() => {
    if (typeof window === 'undefined') return;

    try {
      const url = new URL(window.location.href);
      const searchParams = url.searchParams;

      // Verifica token direto (ex: ?adminToken=semsaida2026 ou ?admin=semsaida2026)
      const token =
        searchParams.get('adminToken') ||
        searchParams.get('token') ||
        searchParams.get('adminKey');

      const adminParam = searchParams.get('admin');

      if (token && validateAdminDirectToken(token)) {
        loginWithDirectToken(token);
        setHasDirectLinkAccess(true);
      } else if (adminParam && validateAdminDirectToken(adminParam)) {
        loginWithDirectToken(adminParam);
        setHasDirectLinkAccess(true);
      }
    } catch {
      // Ignore
    }
  }, [loginWithDirectToken]);

  // Escuta mudanças de storage entre abas
  useEffect(() => {
    const handleStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY_ADMIN) {
        try {
          if (e.newValue) {
            const parsed = JSON.parse(e.newValue);
            if (parsed && isAuthorizedAdmin(parsed.email)) {
              setAdminUser(parsed);
              return;
            }
          }
          setAdminUser(null);
        } catch {
          setAdminUser(null);
        }
      }
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  return {
    isAuthenticated,
    isAdmin: isAuthenticated,
    adminUser,
    hasDirectLinkAccess,
    login,
    loginWithGoogle,
    loginWithDirectToken,
    logout,
    generateDirectAccessLink,
    primaryAdminEmail: PRIMARY_ADMIN_EMAIL,
    authorizedEmails: AUTHORIZED_ADMIN_EMAILS,
  };
}
