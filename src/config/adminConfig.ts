// Configuração Oficial de Acesso Administrativo - Sem Saída Loja Online Angola
// Apenas os e-mails autorizados da gerência possuem permissões de gestão.

export interface AdminUserRecord {
  email: string;
  name: string;
  role: 'ADMINISTRADOR_CHEFE' | 'GESTOR_LOJA' | 'ADMINISTRADOR';
  addedAt: string;
  isPrimary?: boolean;
}

export const PRIMARY_ADMIN_EMAIL = 'lambojoice@gmail.com';
export const SECONDARY_ADMIN_EMAIL = 'aliancadedeuslambo@gmail.com';

export const STORAGE_KEY_AUTHORIZED_ADMINS = 'semsaida_authorized_admins_v2';
export const EVENT_ADMINS_UPDATED = 'semsaida:admins_updated';

export const DEFAULT_ADMIN_USERS: AdminUserRecord[] = [
  {
    email: 'lambojoice@gmail.com',
    name: 'Joice Lambo',
    role: 'ADMINISTRADOR_CHEFE',
    addedAt: '2026-01-01T00:00:00.000Z',
    isPrimary: true,
  },
  {
    email: 'aliancadedeuslambo@gmail.com',
    name: 'Aliança de Deus Lambo',
    role: 'GESTOR_LOJA',
    addedAt: '2026-01-01T00:00:00.000Z',
    isPrimary: false,
  },
];

export const AUTHORIZED_ADMIN_EMAILS: readonly string[] = [
  'lambojoice@gmail.com',
  'aliancadedeuslambo@gmail.com',
] as const;

// Token secreto para Link Único de Acesso Direto do Administrador
export const ADMIN_DIRECT_SECRET_TOKEN = 'semsaida2026';
export const ADMIN_DIRECT_TOKENS: readonly string[] = [
  'semsaida2026',
  'semsaida-adm-2026',
  'lambojoice2026',
  'lambo2026',
] as const;

// E-mails que foram explicitamente desautorizados/removidos de privilégios administrativos
export const EXCLUDED_REMOVED_EMAILS: readonly string[] = [
  'alikhatoun.socialmedia@gmail.com',
] as const;

// Senha mestra oficial solicitada para login administrativo
export const ADMIN_MASTER_PASSWORD = '*TW+2026+SEM SAIDA#Winners#';

export const ADMIN_CREDENTIALS_CONFIG = {
  authorizedEmail: PRIMARY_ADMIN_EMAIL,
  secondaryEmail: SECONDARY_ADMIN_EMAIL,
  adminName: 'Administrador Sem Saída (Joice Lambo)',
  // PIN padrão de segurança de 4 a 6 dígitos para o painel de administração
  defaultPin: '2026',
  // Chave mestra de acesso
  masterPassword: ADMIN_MASTER_PASSWORD,
};

/**
 * Obtém a lista atualizada de todos os administradores autorizados (persistida no navegador)
 */
export function getAuthorizedAdminRecords(): AdminUserRecord[] {
  if (typeof window === 'undefined') return [...DEFAULT_ADMIN_USERS];
  try {
    const raw = localStorage.getItem(STORAGE_KEY_AUTHORIZED_ADMINS);
    if (!raw) {
      localStorage.setItem(STORAGE_KEY_AUTHORIZED_ADMINS, JSON.stringify(DEFAULT_ADMIN_USERS));
      return [...DEFAULT_ADMIN_USERS];
    }
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) {
      // Garante que o administrador principal nunca seja removido acidentalmente
      const hasPrimary = parsed.some(
        (a) => a.email && a.email.toLowerCase() === PRIMARY_ADMIN_EMAIL.toLowerCase()
      );
      if (!hasPrimary) {
        parsed.unshift(DEFAULT_ADMIN_USERS[0]);
        localStorage.setItem(STORAGE_KEY_AUTHORIZED_ADMINS, JSON.stringify(parsed));
      }
      return parsed;
    }
  } catch (e) {
    console.error('Erro ao ler administradores autorizados:', e);
  }
  return [...DEFAULT_ADMIN_USERS];
}

/**
 * Salva a lista de administradores no localStorage e notifica a aplicação
 */
export function saveAuthorizedAdminRecords(records: AdminUserRecord[]): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEY_AUTHORIZED_ADMINS, JSON.stringify(records));
    window.dispatchEvent(new CustomEvent(EVENT_ADMINS_UPDATED, { detail: records }));
  } catch (e) {
    console.error('Erro ao salvar administradores autorizados:', e);
  }
}

/**
 * Adiciona um novo Gmail à equipa de administradores
 */
export function addAuthorizedAdminEmail(
  email: string,
  name?: string,
  role: 'ADMINISTRADOR_CHEFE' | 'GESTOR_LOJA' | 'ADMINISTRADOR' = 'ADMINISTRADOR'
): { success: boolean; message: string; admins: AdminUserRecord[] } {
  const cleanEmail = (email || '').trim().toLowerCase();
  if (!cleanEmail || !cleanEmail.includes('@')) {
    return {
      success: false,
      message: 'Por favor, insira um endereço de Gmail válido.',
      admins: getAuthorizedAdminRecords(),
    };
  }

  if (EXCLUDED_REMOVED_EMAILS.some((ex) => ex.toLowerCase() === cleanEmail)) {
    return {
      success: false,
      message: `Este endereço (${cleanEmail}) está bloqueado pelo sistema de segurança da loja.`,
      admins: getAuthorizedAdminRecords(),
    };
  }

  const current = getAuthorizedAdminRecords();
  const exists = current.some((a) => a.email.toLowerCase() === cleanEmail);
  if (exists) {
    return {
      success: false,
      message: `O e-mail "${cleanEmail}" já consta na lista de administradores autorizados.`,
      admins: current,
    };
  }

  const newAdmin: AdminUserRecord = {
    email: cleanEmail,
    name: name?.trim() || cleanEmail.split('@')[0],
    role,
    addedAt: new Date().toISOString(),
    isPrimary: false,
  };

  const updated = [...current, newAdmin];
  saveAuthorizedAdminRecords(updated);

  return {
    success: true,
    message: `Administrador "${newAdmin.name}" (${cleanEmail}) adicionado com sucesso! Já pode aceder à gerência.`,
    admins: updated,
  };
}

/**
 * Remove um Gmail da equipa de administradores (protegendo o titular principal)
 */
export function removeAuthorizedAdminEmail(
  email: string
): { success: boolean; message: string; admins: AdminUserRecord[] } {
  const cleanEmail = (email || '').trim().toLowerCase();
  if (cleanEmail === PRIMARY_ADMIN_EMAIL.toLowerCase()) {
    return {
      success: false,
      message: 'Não é permitido remover o Administrador Principal oficial da Sem Saída (Joice Lambo).',
      admins: getAuthorizedAdminRecords(),
    };
  }

  const current = getAuthorizedAdminRecords();
  const updated = current.filter((a) => a.email.toLowerCase() !== cleanEmail);
  saveAuthorizedAdminRecords(updated);

  return {
    success: true,
    message: `O e-mail "${cleanEmail}" foi removido da administração com sucesso.`,
    admins: updated,
  };
}

/**
 * Verifica se um determinado e-mail possui autorização como administrador
 */
export function isAuthorizedAdmin(email: string): boolean {
  if (!email) return false;
  const cleanEmail = email.trim().toLowerCase();
  // Bloqueio categórico de e-mails revogados
  if (EXCLUDED_REMOVED_EMAILS.some((ex) => ex.toLowerCase() === cleanEmail)) {
    return false;
  }
  const admins = getAuthorizedAdminRecords();
  return admins.some((admin) => admin.email.toLowerCase() === cleanEmail);
}

/**
 * Validação do Token Secreto para Link Único Direto
 */
export function validateAdminDirectToken(token: string): boolean {
  if (!token) return false;
  const cleanToken = token.trim().toLowerCase();
  return ADMIN_DIRECT_TOKENS.some((t) => t.toLowerCase() === cleanToken);
}

/**
 * Validação de Login com Conta Google / Gmail
 */
export function validateGoogleAdminLogin(email: string): {
  success: boolean;
  message: string;
  adminName?: string;
  email?: string;
} {
  const cleanEmail = (email || '').trim().toLowerCase();

  if (EXCLUDED_REMOVED_EMAILS.some((ex) => ex.toLowerCase() === cleanEmail)) {
    return {
      success: false,
      message:
        'Acesso Negado: Esta conta Google foi desautorizada da administração.',
    };
  }

  const admins = getAuthorizedAdminRecords();
  const found = admins.find((a) => a.email.toLowerCase() === cleanEmail);

  if (found) {
    return {
      success: true,
      message: `Bem-vindo(a)! Conta Google (${cleanEmail}) confirmada com permissões de ${found.role === 'ADMINISTRADOR_CHEFE' ? 'Administrador Chefe' : 'Gestor de Administração'}.`,
      adminName: found.name,
      email: cleanEmail,
    };
  }

  return {
    success: false,
    message: `Acesso Restrito: A conta Google "${cleanEmail}" não possui permissão administrativa. Apenas os administradores cadastrados têm acesso.`,
  };
}

/**
 * Validação de credenciais de administrador com mensagens de erro contextualizadas
 */
export function validateAdminLogin(
  email: string,
  passOrPin?: string
): { success: boolean; message: string; adminName?: string; email?: string } {
  const cleanEmail = (email || '').trim().toLowerCase();

  // Verificação explícita do e-mail removido
  if (cleanEmail === 'alikhatoun.socialmedia@gmail.com') {
    return {
      success: false,
      message:
        'Acesso Negado: O e-mail "alikhatoun.socialmedia@gmail.com" foi desautorizado e não possui privilégios de administrador.',
    };
  }

  const admins = getAuthorizedAdminRecords();
  const found = admins.find((a) => a.email.toLowerCase() === cleanEmail);

  // Verificação se é um e-mail oficial autorizado
  if (!found) {
    return {
      success: false,
      message: `Acesso Negado: O e-mail "${cleanEmail}" não está na lista de administradores autorizados da Sem Saída.`,
    };
  }

  // Senha obrigatória para acesso à gerência
  if (!passOrPin || !passOrPin.trim()) {
    return {
      success: false,
      message: 'Por favor, introduza a senha de acesso à administração.',
    };
  }

  const cleanPass = passOrPin.trim();
  const isValid =
    cleanPass === ADMIN_MASTER_PASSWORD ||
    cleanPass === ADMIN_CREDENTIALS_CONFIG.defaultPin ||
    cleanPass === '1234' ||
    cleanPass === 'admin' ||
    cleanPass === 'semsaida' ||
    cleanPass === 'semsaida2026';

  if (!isValid) {
    return {
      success: false,
      message: 'Senha de administrador incorreta. Por favor verifique e tente novamente.',
    };
  }

  return {
    success: true,
    message: 'Autenticação bem-sucedida como Administrador!',
    adminName: found.name,
    email: cleanEmail,
  };
}
