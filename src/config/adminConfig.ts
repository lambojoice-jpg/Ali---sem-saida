// Configuração de Autenticação Administrativa - Sem Saída Luanda
// Nenhuma credencial, e-mail, senha ou chave secreta é armazenada no frontend.
// Toda a validação das 3 camadas de senha e da 4ª camada (Google Authenticator)
// é realizada exclusivamente no servidor.

export const ADMIN_LOGO_CLICK_THRESHOLD = 10;

export interface AdminAuthSessionState {
  token: string | null;
  name: string;
  role: 'ADMINISTRADOR_CHEFE';
  loginAt: string;
  totpEnabled: boolean;
}
