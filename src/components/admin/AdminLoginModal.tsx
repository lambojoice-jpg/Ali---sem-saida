import React, { useState } from 'react';
import {
  ShieldCheck,
  X,
  Mail,
  Key,
  AlertCircle,
  CheckCircle2,
  Lock,
  UserCheck,
  Link as LinkIcon,
  Sparkles,
} from 'lucide-react';
import {
  PRIMARY_ADMIN_EMAIL,
  SECONDARY_ADMIN_EMAIL,
  AUTHORIZED_ADMIN_EMAILS,
  ADMIN_DIRECT_SECRET_TOKEN,
} from '../../config/adminConfig';

interface AdminLoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccessLogin: () => void;
  loginFn?: (email: string, pin?: string) => { success: boolean; message: string };
  loginWithGoogleFn?: (email: string) => { success: boolean; message: string };
  loginWithDirectTokenFn?: (token: string) => { success: boolean; message: string };
}

type LoginTab = 'google' | 'email' | 'token';

export const AdminLoginModal: React.FC<AdminLoginModalProps> = ({
  isOpen,
  onClose,
  onSuccessLogin,
  loginFn,
  loginWithGoogleFn,
  loginWithDirectTokenFn,
}) => {
  const [activeTab, setActiveTab] = useState<LoginTab>('google');
  const [email, setEmail] = useState(PRIMARY_ADMIN_EMAIL);
  const [pin, setPin] = useState('2026');
  const [directTokenInput, setDirectTokenInput] = useState('');
  const [customGoogleEmail, setCustomGoogleEmail] = useState('');
  const [showCustomGoogleInput, setShowCustomGoogleInput] = useState(false);

  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  if (!isOpen) return null;

  const handleExecuteGoogleLogin = (targetEmail: string) => {
    setErrorMsg(null);
    setSuccessMsg(null);
    setIsLoading(true);

    setTimeout(() => {
      if (loginWithGoogleFn) {
        const result = loginWithGoogleFn(targetEmail);
        setIsLoading(false);
        if (result.success) {
          setSuccessMsg(result.message);
          setTimeout(() => {
            onSuccessLogin();
            onClose();
          }, 600);
        } else {
          setErrorMsg(result.message);
        }
      } else if (loginFn) {
        const result = loginFn(targetEmail, '2026');
        setIsLoading(false);
        if (result.success) {
          setSuccessMsg(result.message);
          setTimeout(() => {
            onSuccessLogin();
            onClose();
          }, 600);
        } else {
          setErrorMsg(result.message);
        }
      } else {
        setIsLoading(false);
        setErrorMsg('Sistema de autenticação temporariamente indisponível.');
      }
    }, 400);
  };

  const handleTokenSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);
    setIsLoading(true);

    setTimeout(() => {
      if (loginWithDirectTokenFn) {
        const result = loginWithDirectTokenFn(directTokenInput);
        setIsLoading(false);
        if (result.success) {
          setSuccessMsg(result.message);
          setTimeout(() => {
            onSuccessLogin();
            onClose();
          }, 600);
        } else {
          setErrorMsg(result.message);
        }
      } else if (loginFn) {
        const result = loginFn(PRIMARY_ADMIN_EMAIL, directTokenInput);
        setIsLoading(false);
        if (result.success) {
          setSuccessMsg(result.message);
          setTimeout(() => {
            onSuccessLogin();
            onClose();
          }, 600);
        } else {
          setErrorMsg(result.message);
        }
      }
    }, 300);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);
    setIsLoading(true);

    setTimeout(() => {
      if (loginFn) {
        const result = loginFn(email, pin);
        setIsLoading(false);

        if (result.success) {
          setSuccessMsg(result.message);
          setTimeout(() => {
            onSuccessLogin();
            onClose();
          }, 600);
        } else {
          setErrorMsg(result.message);
        }
      } else {
        setIsLoading(false);
        setErrorMsg('Método de login não configurado.');
      }
    }, 300);
  };

  return (
    <div
      id="admin-login-modal-overlay"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/75 backdrop-blur-xs animate-fade-in"
      onClick={onClose}
    >
      <div
        id="admin-login-modal-content"
        className="w-full max-w-md bg-white rounded-3xl shadow-2xl overflow-hidden border border-gray-100 animate-scale-up"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-[#70375E] via-[#5F2B4E] to-[#451B38] text-white p-5 sm:p-6 relative">
          <button
            type="button"
            onClick={onClose}
            className="absolute top-4 right-4 p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition active:scale-90"
            aria-label="Fechar"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="flex items-center gap-3 mb-2">
            <div className="w-11 h-11 rounded-2xl bg-white/15 border border-white/20 flex items-center justify-center shadow-xs">
              <ShieldCheck className="w-6 h-6 text-[#ECA172]" />
            </div>
            <div>
              <span className="text-[10px] font-black uppercase tracking-widest text-[#E27B88] bg-white/10 px-2.5 py-0.5 rounded-full">
                Área Exclusiva da Gerência
              </span>
              <h2 className="text-lg sm:text-xl font-black tracking-tight text-white mt-0.5">
                Autenticação do Administrador
              </h2>
            </div>
          </div>
          <p className="text-xs text-white/80 leading-relaxed">
            Gestão do catálogo de artigos, preços, zonas de motoboy e publicidades da <strong>Sem Saída Luanda</strong>.
          </p>
        </div>

        {/* Navigation Tabs for Login Mode */}
        <div className="flex border-b border-gray-200 bg-gray-50/80 p-1.5 gap-1 text-xs font-bold">
          <button
            type="button"
            onClick={() => {
              setActiveTab('google');
              setErrorMsg(null);
            }}
            className={`flex-1 py-2 px-3 rounded-xl transition flex items-center justify-center gap-1.5 ${
              activeTab === 'google'
                ? 'bg-white text-[#70375E] shadow-xs'
                : 'text-gray-500 hover:text-gray-800'
            }`}
          >
            <svg className="w-3.5 h-3.5" viewBox="0 0 24 24">
              <path
                fill="#4285F4"
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
              />
              <path
                fill="#34A853"
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
              />
              <path
                fill="#FBBC05"
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
              />
              <path
                fill="#EA4335"
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
              />
            </svg>
            <span>Conta Google</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setActiveTab('token');
              setErrorMsg(null);
            }}
            className={`flex-1 py-2 px-3 rounded-xl transition flex items-center justify-center gap-1.5 ${
              activeTab === 'token'
                ? 'bg-white text-[#70375E] shadow-xs'
                : 'text-gray-500 hover:text-gray-800'
            }`}
          >
            <LinkIcon className="w-3.5 h-3.5 text-[#70375E]" />
            <span>Link / Chave Única</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setActiveTab('email');
              setErrorMsg(null);
            }}
            className={`flex-1 py-2 px-3 rounded-xl transition flex items-center justify-center gap-1.5 ${
              activeTab === 'email'
                ? 'bg-white text-[#70375E] shadow-xs'
                : 'text-gray-500 hover:text-gray-800'
            }`}
          >
            <Key className="w-3.5 h-3.5 text-gray-600" />
            <span>Senha / PIN</span>
          </button>
        </div>

        {/* Form Body */}
        <div className="p-5 sm:p-6 space-y-4">
          {/* Security Notice */}
          <div className="p-3 bg-amber-50 border border-amber-200 rounded-2xl flex items-start gap-2.5 text-xs text-amber-950">
            <Lock className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
            <div>
              <span className="font-bold block text-amber-950">Acesso Restrito:</span>
              <span>
                Apenas as contas autorizadas (<strong className="font-mono">{PRIMARY_ADMIN_EMAIL}</strong> e{' '}
                <strong className="font-mono">{SECONDARY_ADMIN_EMAIL}</strong>) ou quem possui o Link Único Secreto têm permissão para abrir este painel.
              </span>
            </div>
          </div>

          {/* Feedback messages */}
          {errorMsg && (
            <div className="p-3 bg-rose-50 border border-rose-200 rounded-2xl flex items-start gap-2.5 text-xs text-rose-800">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              <div className="leading-relaxed font-medium">{errorMsg}</div>
            </div>
          )}

          {successMsg && (
            <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-2xl flex items-center gap-2.5 text-xs text-emerald-800">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <div className="font-bold">{successMsg}</div>
            </div>
          )}

          {/* TAB 1: GOOGLE / GMAIL LOGIN */}
          {activeTab === 'google' && (
            <div className="space-y-3">
              <p className="text-xs text-gray-600">
                Aceda diretamente com a sua conta Google registada na plataforma:
              </p>

              {/* Fast Login Button for Primary Owner */}
              <button
                type="button"
                disabled={isLoading}
                onClick={() => handleExecuteGoogleLogin(PRIMARY_ADMIN_EMAIL)}
                className="w-full p-3.5 rounded-2xl border-2 border-[#70375E]/30 hover:border-[#70375E] bg-white hover:bg-[#FAF6F8] transition flex items-center justify-between group active:scale-98 shadow-xs"
              >
                <div className="flex items-center gap-3 text-left">
                  <div className="w-9 h-9 rounded-xl bg-white border border-gray-200 flex items-center justify-center shrink-0 shadow-2xs">
                    <svg className="w-5 h-5" viewBox="0 0 24 24">
                      <path
                        fill="#4285F4"
                        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                      />
                      <path
                        fill="#34A853"
                        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                      />
                      <path
                        fill="#FBBC05"
                        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                      />
                      <path
                        fill="#EA4335"
                        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                      />
                    </svg>
                  </div>
                  <div>
                    <div className="text-xs font-black text-gray-900 flex items-center gap-1.5">
                      <span>Joice Lambo</span>
                      <span className="text-[9px] bg-emerald-100 text-emerald-800 font-bold px-1.5 py-0.2 rounded">
                        Titular
                      </span>
                    </div>
                    <div className="text-[11px] text-gray-500 font-mono">{PRIMARY_ADMIN_EMAIL}</div>
                  </div>
                </div>
                <span className="text-xs font-black text-[#70375E] group-hover:translate-x-0.5 transition-transform">
                  Entrar &rarr;
                </span>
              </button>

              {/* Fast Login Button for Secondary Admin */}
              <button
                type="button"
                disabled={isLoading}
                onClick={() => handleExecuteGoogleLogin(SECONDARY_ADMIN_EMAIL)}
                className="w-full p-3.5 rounded-2xl border border-gray-200 hover:border-[#70375E]/50 bg-white hover:bg-[#FAF6F8] transition flex items-center justify-between group active:scale-98"
              >
                <div className="flex items-center gap-3 text-left">
                  <div className="w-9 h-9 rounded-xl bg-white border border-gray-200 flex items-center justify-center shrink-0">
                    <svg className="w-5 h-5" viewBox="0 0 24 24">
                      <path
                        fill="#4285F4"
                        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                      />
                      <path
                        fill="#34A853"
                        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                      />
                      <path
                        fill="#FBBC05"
                        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                      />
                      <path
                        fill="#EA4335"
                        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                      />
                    </svg>
                  </div>
                  <div>
                    <div className="text-xs font-black text-gray-900">Aliança de Deus (Lambo)</div>
                    <div className="text-[11px] text-gray-500 font-mono">{SECONDARY_ADMIN_EMAIL}</div>
                  </div>
                </div>
                <span className="text-xs font-semibold text-gray-600 group-hover:text-[#70375E]">
                  Entrar &rarr;
                </span>
              </button>

              {/* Custom Google Email input toggle */}
              {!showCustomGoogleInput ? (
                <button
                  type="button"
                  onClick={() => setShowCustomGoogleInput(true)}
                  className="w-full text-center py-2 text-[11px] font-bold text-[#70375E] hover:underline"
                >
                  Entrar com outro e-mail Google (Gmail)...
                </button>
              ) : (
                <div className="p-3 bg-gray-50 rounded-2xl border border-gray-200 space-y-2">
                  <label className="text-[11px] font-bold text-gray-700 block">
                    Introduza a sua conta Gmail:
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="email"
                      value={customGoogleEmail}
                      onChange={(e) => setCustomGoogleEmail(e.target.value)}
                      placeholder="seuemail@gmail.com"
                      className="flex-1 px-3 py-2 text-xs bg-white border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#70375E]"
                    />
                    <button
                      type="button"
                      disabled={!customGoogleEmail.trim() || isLoading}
                      onClick={() => handleExecuteGoogleLogin(customGoogleEmail)}
                      className="px-3.5 py-2 bg-[#70375E] text-white text-xs font-bold rounded-xl hover:bg-[#582749] disabled:opacity-50"
                    >
                      Validar
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 2: LINK OU CHAVE ÚNICA DE ACESSO */}
          {activeTab === 'token' && (
            <form onSubmit={handleTokenSubmit} className="space-y-3 text-xs sm:text-sm">
              <div className="space-y-1.5">
                <label className="font-bold text-gray-700 flex items-center gap-1.5">
                  <LinkIcon className="w-3.5 h-3.5 text-[#70375E]" />
                  <span>Código Secreto do Link Único</span>
                </label>
                <input
                  type="text"
                  required
                  value={directTokenInput}
                  onChange={(e) => {
                    setDirectTokenInput(e.target.value);
                    setErrorMsg(null);
                  }}
                  placeholder="Ex: semsaida2026"
                  className="w-full px-3.5 py-2.5 text-sm bg-gray-50 border border-gray-200 rounded-xl font-mono focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#70375E]"
                />
                <p className="text-[11px] text-gray-500">
                  Chave padrão da gerência: <strong className="font-mono text-[#70375E]">{ADMIN_DIRECT_SECRET_TOKEN}</strong>
                </p>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-3 px-4 rounded-xl bg-[#70375E] hover:bg-[#582749] text-white font-bold text-xs shadow-md transition flex items-center justify-center gap-2 disabled:opacity-50"
              >
                <Sparkles className="w-4 h-4 text-[#ECA172]" />
                <span>Desbloquear Painel do Administrador</span>
              </button>
            </form>
          )}

          {/* TAB 3: SENHA / PIN */}
          {activeTab === 'email' && (
            <form onSubmit={handleSubmit} className="space-y-3.5">
              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-gray-700 flex items-center gap-1.5">
                    <Mail className="w-3.5 h-3.5 text-[#70375E]" />
                    <span>E-mail do Administrador</span>
                  </label>
                  <button
                    type="button"
                    onClick={() => setEmail(PRIMARY_ADMIN_EMAIL)}
                    className="text-[10px] font-bold text-[#70375E] hover:underline"
                  >
                    Usar lambojoice
                  </button>
                </div>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    setErrorMsg(null);
                  }}
                  placeholder="lambojoice@gmail.com"
                  className="w-full px-3.5 py-2.5 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#70375E] font-medium"
                />
              </div>

              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-gray-700 flex items-center gap-1.5">
                    <Key className="w-3.5 h-3.5 text-[#70375E]" />
                    <span>Código PIN / Senha</span>
                  </label>
                  <span className="text-[10px] text-gray-500 font-mono">PIN: 2026</span>
                </div>
                <input
                  type="password"
                  value={pin}
                  onChange={(e) => {
                    setPin(e.target.value);
                    setErrorMsg(null);
                  }}
                  placeholder="PIN de acesso (ex: 2026)"
                  className="w-full px-3.5 py-2.5 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#70375E] font-medium"
                />
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-3 px-4 rounded-xl bg-[#70375E] hover:bg-[#582749] text-white font-bold text-xs shadow-md transition flex items-center justify-center gap-2 disabled:opacity-50"
              >
                <UserCheck className="w-4 h-4" />
                <span>Entrar no Painel</span>
              </button>
            </form>
          )}

          {/* Close Button */}
          <button
            type="button"
            onClick={onClose}
            className="w-full py-2 px-4 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold text-xs transition"
          >
            Voltar à Loja
          </button>
        </div>
      </div>
    </div>
  );
};

