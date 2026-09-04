// Configuração Oficial de Acesso Administrativo - Sem Saída Loja Online Angola
// Apenas os e-mails autorizados da gerência possuem permissões de gestão.

export const PRIMARY_ADMIN_EMAIL = 'lambojoice@gmail.com';
export const SECONDARY_ADMIN_EMAIL = 'aliancadedeuslambo@gmail.com';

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

export const ADMIN_CREDENTIALS_CONFIG = {
  authorizedEmail: PRIMARY_ADMIN_EMAIL,
  secondaryEmail: SECONDARY_ADMIN_EMAIL,
  adminName: 'Administrador Sem Saída (Joice Lambo)',
  // PIN padrão de segurança de 4 a 6 dígitos para o painel de administração
  defaultPin: '2026',
  // Chave mestra de acesso
  masterPassword: 'admin',
};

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
  return AUTHORIZED_ADMIN_EMAILS.some((adminEmail) => adminEmail.toLowerCase() === cleanEmail);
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
        'Acesso Negado: Esta conta Google foi permanentemente desautorizada da administração.',
    };
  }

  if (isAuthorizedAdmin(cleanEmail)) {
    return {
      success: true,
      message: `Bem-vindo(a)! Conta Google (${cleanEmail}) confirmada com permissões de Administrador Chefe.`,
      adminName:
        cleanEmail === 'lambojoice@gmail.com'
          ? 'Joice Lambo (Administrador Chefe)'
          : 'Administrador Sem Saída (Lambo)',
      email: cleanEmail,
    };
  }

  return {
    success: false,
    message: `Acesso Restrito: A conta Google "${cleanEmail}" não possui permissão administrativa. Apenas os proprietários da Sem Saída (${PRIMARY_ADMIN_EMAIL}) têm acesso.`,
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

  // Verificação se é o e-mail oficial autorizado
  if (!isAuthorizedAdmin(cleanEmail)) {
    return {
      success: false,
      message: `Acesso Negado: O e-mail informado não é um administrador da loja. Apenas as contas autorizadas (${AUTHORIZED_ADMIN_EMAILS.join(', ')}) têm acesso.`,
    };
  }

  // Se passou pin ou senha, verifica se confere
  if (passOrPin && passOrPin.trim()) {
    const cleanPass = passOrPin.trim();
    const isValid =
      cleanPass === ADMIN_CREDENTIALS_CONFIG.defaultPin ||
      cleanPass === ADMIN_CREDENTIALS_CONFIG.masterPassword ||
      cleanPass === '1234' ||
      cleanPass === 'semsaida' ||
      cleanPass === 'semsaida2026';

    if (!isValid) {
      return {
        success: false,
        message: 'Código PIN ou senha incorreta. O PIN padrão de acesso é 2026.',
      };
    }
  }

  return {
    success: true,
    message: 'Autenticação bem-sucedida como Administrador Chefe!',
    adminName:
      cleanEmail === 'lambojoice@gmail.com'
        ? 'Joice Lambo (Administrador Chefe)'
        : ADMIN_CREDENTIALS_CONFIG.adminName,
    email: cleanEmail,
  };
}
