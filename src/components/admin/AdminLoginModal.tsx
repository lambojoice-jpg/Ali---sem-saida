import React, { useRef, useState } from 'react';
import {
  ShieldCheck,
  X,
  KeyRound,
  AlertCircle,
  CheckCircle2,
  Lock,
  Eye,
  EyeOff,
  Smartphone,
  ArrowRight,
  Loader2,
  UserCheck,
  Crown,
  QrCode,
  Copy,
} from 'lucide-react';
import type { InitialTotpSetupResult, LoginStepResult } from '../../hooks/useAdminAuth';

interface AdminLoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccessLogin: () => void;
  loginThreeLayersFn: (
    layer1: string,
    layer2: string,
    layer3: string
  ) => Promise<LoginStepResult>;
  enterAsJuniorFn: (challengeToken: string, rememberDevice?: boolean, rememberDays?: number) => Promise<LoginStepResult>;
  verifyTotpLayerFn: (challengeToken: string, code: string, rememberDevice?: boolean, rememberDays?: number) => Promise<LoginStepResult>;
  startInitialMasterTotpFn: (challengeToken: string) => Promise<InitialTotpSetupResult>;
  confirmInitialMasterTotpFn: (
    challengeToken: string,
    code: string,
    rememberDevice?: boolean,
    rememberDays?: number,
    setupToken?: string | null
  ) => Promise<LoginStepResult>;
}

export const AdminLoginModal: React.FC<AdminLoginModalProps> = ({
  isOpen,
  onClose,
  onSuccessLogin,
  loginThreeLayersFn,
  enterAsJuniorFn,
  verifyTotpLayerFn,
  startInitialMasterTotpFn,
  confirmInitialMasterTotpFn,
}) => {
  const [layer1, setLayer1] = useState('');
  const [layer2, setLayer2] = useState('');
  const [layer3, setLayer3] = useState('');

  const [showL1, setShowL1] = useState(false);
  const [showL2, setShowL2] = useState(false);
  const [showL3, setShowL3] = useState(false);

  // Step 2: Role choice (Gestor Júnior OR Master Admin 4th layer Google Authenticator)
  const [challengeToken, setChallengeToken] = useState<string | null>(null);
  const [matchedManagerName, setMatchedManagerName] = useState<string>('Gestor Júnior');
  const [totpEnabled, setTotpEnabled] = useState(false);
  const [totpCode, setTotpCode] = useState('');
  const [roleView, setRoleView] = useState<'master' | 'junior'>('master');

  // First-time Google Authenticator binding for Master Admin
  const [setupQr, setSetupQr] = useState<string | null>(null);
  const [setupSecret, setSetupSecret] = useState<string | null>(null);
  const [setupToken, setSetupToken] = useState<string | null>(null);
  const [setupCode, setSetupCode] = useState('');

  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [rememberJuniorDevice, setRememberJuniorDevice] = useState(true);
  const [rememberJuniorDays, setRememberJuniorDays] = useState<number>(1825);
  const [rememberMasterDevice, setRememberMasterDevice] = useState(false);
  const [rememberMasterDays, setRememberMasterDays] = useState<number>(365);
  const bodyScrollRef = useRef<HTMLDivElement>(null);

  if (!isOpen) return null;

  const resetFieldsOnly = () => {
    setLayer1('');
    setLayer2('');
    setLayer3('');
    setTotpCode('');
    setSetupQr(null);
    setSetupSecret(null);
    setSetupToken(null);
    setSetupCode('');
    setChallengeToken(null);
    setErrorMsg(null);
    setSuccessMsg(null);
  };

  const resetAndClose = () => {
    resetFieldsOnly();
    onClose();
  };

  const showError = (msg: string) => {
    setErrorMsg(msg);
    setSuccessMsg(null);
    requestAnimationFrame(() => {
      bodyScrollRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
    });
  };

  const completeLoginTransition = () => {
    resetFieldsOnly();
    onSuccessLogin();
  };

  const handleThreeLayerSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    if (!layer1 || !layer2 || !layer3) {
      showError('Preencha todas as 3 camadas de senha obrigatórias.');
      return;
    }

    setIsLoading(true);
    const result = await loginThreeLayersFn(layer1, layer2, layer3);
    setIsLoading(false);

    if (!result.success || !result.challengeToken) {
      showError(result.message);
      return;
    }

    setLayer1('');
    setLayer2('');
    setLayer3('');
    setChallengeToken(result.challengeToken);
    setMatchedManagerName(result.managerName || 'Gestor Júnior');
    const isTotpAlreadyBound = Boolean(result.totpEnabled);
    setTotpEnabled(isTotpAlreadyBound);
    setRoleView('master');
    setSuccessMsg(result.message);
    requestAnimationFrame(() => {
      bodyScrollRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
    });

    // If Google Authenticator is not yet permanently bound, display the QR Code right away
    if (!isTotpAlreadyBound) {
      setIsLoading(true);
      const setupRes = await startInitialMasterTotpFn(result.challengeToken);
      setIsLoading(false);
      if (setupRes.success && setupRes.qrDataUrl) {
        setSetupQr(setupRes.qrDataUrl);
        setSetupSecret(setupRes.secret || null);
        setSetupToken(setupRes.setupToken || null);
        setSetupCode('');
      } else if (setupRes.totpAlreadyEnabled) {
        setTotpEnabled(true);
      } else if (setupRes.error) {
        showError(setupRes.error);
      }
    }
  };

  const handleEnterJunior = async () => {
    if (!challengeToken || isLoading) return;
    setErrorMsg(null);
    setIsLoading(true);
    const result = await enterAsJuniorFn(challengeToken, rememberJuniorDevice, rememberJuniorDays);
    setIsLoading(false);
    if (!result.success) {
      showError(result.message);
      return;
    }
    completeLoginTransition();
  };

  const handleMasterTotpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!challengeToken || isLoading) return;
    setErrorMsg(null);
    const cleanCode = totpCode.replace(/\D/g, '');
    if (cleanCode.length !== 6) {
      showError('Introduza o código de 6 dígitos do Google Authenticator.');
      return;
    }
    setIsLoading(true);
    const result = await verifyTotpLayerFn(challengeToken, cleanCode, rememberMasterDevice, rememberMasterDays);
    setIsLoading(false);
    if (!result.success) {
      if (result.totpNotEnabled) {
        setTotpEnabled(false);
        setTotpCode('');
      }
      showError(result.message);
      return;
    }
    completeLoginTransition();
  };

  const handleStartInitialSetup = async () => {
    if (!challengeToken || isLoading) return;
    setErrorMsg(null);
    setIsLoading(true);
    const res = await startInitialMasterTotpFn(challengeToken);
    setIsLoading(false);
    if (!res.success || !res.qrDataUrl) {
      if (res.totpAlreadyEnabled) {
        setTotpEnabled(true);
        setSetupQr(null);
        setSetupSecret(null);
        setSetupToken(null);
      }
      showError(res.error || 'Falha ao gerar QR Code.');
      return;
    }
    setSetupQr(res.qrDataUrl);
    setSetupSecret(res.secret || null);
    setSetupToken(res.setupToken || null);
    setSetupCode('');
    setRoleView('master');
    requestAnimationFrame(() => {
      bodyScrollRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
    });
  };

  const handleConfirmInitialSetup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!challengeToken || isLoading) return;
    setErrorMsg(null);
    const cleanCode = setupCode.replace(/\D/g, '');
    if (cleanCode.length !== 6) {
      showError('Introduza o código de 6 dígitos gerado no Google Authenticator.');
      return;
    }
    setIsLoading(true);
    const result = await confirmInitialMasterTotpFn(
      challengeToken,
      cleanCode,
      rememberMasterDevice,
      rememberMasterDays,
      setupToken
    );
    setIsLoading(false);
    if (!result.success) {
      if (result.totpAlreadyEnabled) {
        setTotpEnabled(true);
        setSetupQr(null);
        setSetupSecret(null);
        setSetupToken(null);
        setTotpCode(cleanCode);
      }
      showError(result.message);
      return;
    }
    completeLoginTransition();
  };

  const isRoleChoiceStep = Boolean(challengeToken);

  return (
    <div
      id="admin-login-modal-overlay"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-xs animate-fade-in"
      onClick={resetAndClose}
    >
      <div
        id="admin-login-modal-content"
        className="w-full max-w-md bg-white rounded-3xl shadow-2xl overflow-hidden border border-gray-100 animate-scale-up max-h-[92vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-[#8F0A4F] via-[#C20E6D] to-[#6E063C] text-white p-5 sm:p-6 relative shrink-0">
          <button
            type="button"
            onClick={resetAndClose}
            className="absolute top-4 right-4 p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition active:scale-90"
            aria-label="Fechar"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="flex items-center gap-3 mb-2">
            <div className="w-11 h-11 rounded-2xl bg-white/15 border border-white/20 flex items-center justify-center shadow-xs">
              {isRoleChoiceStep ? (
                <Crown className="w-6 h-6 text-[#ECA172]" />
              ) : (
                <ShieldCheck className="w-6 h-6 text-[#ECA172]" />
              )}
            </div>
            <div>
              <span className="text-[10px] font-black uppercase tracking-widest text-[#ECA172] bg-white/10 px-2.5 py-0.5 rounded-full">
                {isRoleChoiceStep ? '3 Camadas Confirmadas' : 'Acesso Restrito • 3 Camadas'}
              </span>
              <h2 className="text-lg sm:text-xl font-black tracking-tight text-white mt-0.5">
                {isRoleChoiceStep ? 'Escolha o Nível de Acesso' : 'Painel da Gerência'}
              </h2>
            </div>
          </div>
          <p className="text-xs text-white/80 leading-relaxed">
            {isRoleChoiceStep
              ? 'Entre como Gestor Júnior (3 camadas) ou use o Google Authenticator (4ª camada) para entrar como Master Admin.'
              : 'Introduza as 3 camadas de senha do Gestor Júnior (sem e-mail).'}
          </p>
        </div>

        {/* Body */}
        <div ref={bodyScrollRef} className="p-5 sm:p-6 space-y-4 overflow-y-auto">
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

          {!isRoleChoiceStep ? (
            <form onSubmit={handleThreeLayerSubmit} className="space-y-3.5" autoComplete="off">
              <div className="space-y-1">
                <label className="text-xs font-bold text-gray-800 flex items-center gap-1.5">
                  <KeyRound className="w-3.5 h-3.5 text-[#70375E]" />
                  <span>1ª Camada de Senha</span>
                </label>
                <div className="relative">
                  <input
                    type={showL1 ? 'text' : 'password'}
                    required
                    value={layer1}
                    onChange={(e) => {
                      setLayer1(e.target.value);
                      setErrorMsg(null);
                    }}
                    placeholder="Introduza a 1ª senha..."
                    autoComplete="new-password"
                    className="w-full px-3.5 py-2.5 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#70375E] font-mono pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowL1((v) => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-700"
                    tabIndex={-1}
                  >
                    {showL1 ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-gray-800 flex items-center gap-1.5">
                  <Lock className="w-3.5 h-3.5 text-[#70375E]" />
                  <span>2ª Camada de Senha</span>
                </label>
                <div className="relative">
                  <input
                    type={showL2 ? 'text' : 'password'}
                    required
                    value={layer2}
                    onChange={(e) => {
                      setLayer2(e.target.value);
                      setErrorMsg(null);
                    }}
                    placeholder="Introduza a 2ª senha..."
                    autoComplete="new-password"
                    className="w-full px-3.5 py-2.5 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#70375E] font-mono pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowL2((v) => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-700"
                    tabIndex={-1}
                  >
                    {showL2 ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-gray-800 flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#70375E]" />
                  <span>3ª Camada de Senha</span>
                </label>
                <div className="relative">
                  <input
                    type={showL3 ? 'text' : 'password'}
                    required
                    value={layer3}
                    onChange={(e) => {
                      setLayer3(e.target.value);
                      setErrorMsg(null);
                    }}
                    placeholder="Introduza a 3ª senha..."
                    autoComplete="new-password"
                    className="w-full px-3.5 py-2.5 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#70375E] font-mono pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowL3((v) => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-700"
                    tabIndex={-1}
                  >
                    {showL3 ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoading || !layer1 || !layer2 || !layer3}
                className="w-full py-3.5 px-4 rounded-xl bg-[#70375E] hover:bg-[#582749] text-white font-bold text-sm shadow-md transition flex items-center justify-center gap-2 active:scale-98 disabled:opacity-50 cursor-pointer"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>A validar as 3 camadas...</span>
                  </>
                ) : (
                  <>
                    <span>Validar as 3 Camadas</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>
          ) : (
            <div className="space-y-3.5">
              {/* Compact Level Switcher — both Master Admin (Google Auth) & Gestor Júnior always visible right after 3 codes */}
              <div className="grid grid-cols-2 gap-2 p-1 rounded-2xl bg-gray-100 border border-gray-200">
                <button
                  type="button"
                  onClick={() => {
                    setRoleView('master');
                    setErrorMsg(null);
                  }}
                  className={`py-2.5 px-2 rounded-xl text-xs font-black flex flex-col items-center justify-center gap-0.5 transition ${
                    roleView === 'master'
                      ? 'bg-amber-600 text-white shadow-sm'
                      : 'text-gray-700 hover:bg-white/70'
                  }`}
                >
                  <span className="flex items-center gap-1">
                    <Crown className="w-3.5 h-3.5" />
                    <span>Master Admin</span>
                  </span>
                  <span
                    className={`text-[10px] font-bold ${
                      roleView === 'master' ? 'text-amber-100' : 'text-amber-700'
                    }`}
                  >
                    {totpEnabled ? 'Google Auth • 6 díg.' : 'Vincular QR Code'}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setRoleView('junior');
                    setErrorMsg(null);
                  }}
                  className={`py-2.5 px-2 rounded-xl text-xs font-black flex flex-col items-center justify-center gap-0.5 transition ${
                    roleView === 'junior'
                      ? 'bg-[#70375E] text-white shadow-sm'
                      : 'text-gray-700 hover:bg-white/70'
                  }`}
                >
                  <span className="flex items-center gap-1">
                    <UserCheck className="w-3.5 h-3.5" />
                    <span>Gestor Júnior</span>
                  </span>
                  <span
                    className={`text-[10px] font-bold truncate max-w-full px-1 ${
                      roleView === 'junior' ? 'text-white/85' : 'text-gray-500'
                    }`}
                  >
                    {matchedManagerName}
                  </span>
                </button>
              </div>

              {/* OPTION 1: ENTRAR COMO GESTOR JÚNIOR */}
              {roleView === 'junior' && (
              <div className="p-4 rounded-2xl border-2 border-[#70375E]/25 bg-[#FAF6F8] space-y-3">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-[#70375E] text-white flex items-center justify-center shrink-0">
                    <UserCheck className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="font-black text-gray-900 text-sm">
                      Entrar como Gestor Júnior
                    </h4>
                    <p className="text-[11px] text-gray-600">
                      Conta reconhecida: <strong>{matchedManagerName}</strong>
                    </p>
                  </div>
                </div>
                <div className="p-2.5 rounded-xl bg-white/90 border border-[#70375E]/15 space-y-2">
                  <label className="flex items-start gap-2.5 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={rememberJuniorDevice}
                      onChange={(e) => setRememberJuniorDevice(e.target.checked)}
                      className="mt-0.5 w-4 h-4 accent-[#70375E] rounded cursor-pointer shrink-0"
                    />
                    <span className="text-[11px] leading-snug text-gray-700 font-medium">
                      <strong className="text-gray-900">Reconhecer este dispositivo</strong>
                      <span className="block text-[10px] text-gray-500">
                        Não pedir senhas novamente neste aparelho (sem conta Google).
                      </span>
                    </span>
                  </label>
                  {rememberJuniorDevice && (
                    <div className="space-y-1 pl-6">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[10px] font-bold text-gray-600">Duração neste aparelho:</span>
                        <select
                          value={rememberJuniorDays}
                          onChange={(e) => setRememberJuniorDays(Number(e.target.value))}
                          className="px-2 py-1 text-[11px] font-bold bg-[#FAF6F8] border border-[#70375E]/20 rounded-lg text-[#70375E] focus:outline-none"
                        >
                          <option value={90}>3 meses</option>
                          <option value={180}>6 meses</option>
                          <option value={365}>1 ano</option>
                          <option value={730}>2 anos</option>
                          <option value={1095}>3 anos</option>
                          <option value={1825}>5 anos (máximo)</option>
                        </select>
                      </div>
                      <p className="text-[9px] text-gray-500 leading-tight">
                        Renovação automática ao abrir o painel até completar o prazo escolhido (pode ser revogado pelo Master Admin a qualquer momento).
                      </p>
                    </div>
                  )}
                </div>
                <button
                  type="button"
                  disabled={isLoading}
                  onClick={handleEnterJunior}
                  className="w-full py-3 px-4 rounded-xl bg-[#70375E] hover:bg-[#582749] text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-sm transition active:scale-98 disabled:opacity-50"
                >
                  {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <ArrowRight className="w-4 h-4" />}
                  <span>Entrar como Gestor Júnior</span>
                </button>
              </div>
              )}

              {/* OPTION 2: MASTER ADMIN (4ª CAMADA GOOGLE AUTHENTICATOR) */}
              {roleView === 'master' && (
              <div className="p-4 rounded-2xl border-2 border-amber-300 bg-amber-50/70 space-y-3">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-amber-600 text-white flex items-center justify-center shrink-0">
                    <Crown className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="font-black text-amber-950 text-sm">
                      Master Admin (4ª Camada — Google Authenticator)
                    </h4>
                    <p className="text-[11px] text-amber-900">
                      Poder total: gerir gestores, trocar senhas, ver quem está ativo e exportar vendas em Excel.
                    </p>
                  </div>
                </div>

                {totpEnabled ? (
                  <form onSubmit={handleMasterTotpSubmit} className="space-y-2.5">
                    <div className="flex items-center gap-2 text-xs font-bold text-amber-950">
                      <Smartphone className="w-3.5 h-3.5" />
                      <span>Google Authenticator vinculado • Digite o código de 6 dígitos:</span>
                    </div>
                    <input
                      type="text"
                      inputMode="numeric"
                      autoComplete="one-time-code"
                      maxLength={12}
                      required
                      value={totpCode}
                      onChange={(e) => {
                        setTotpCode(e.target.value.replace(/\D/g, '').slice(0, 6));
                        setErrorMsg(null);
                      }}
                      placeholder="000000"
                      className="w-full px-4 py-2.5 text-center text-xl tracking-[0.45em] font-black font-mono bg-white border border-amber-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-600"
                    />
                    <div className="px-2 py-1.5 rounded-lg bg-white/70 border border-amber-200/80 space-y-1.5">
                      <label className="flex items-center gap-2 cursor-pointer select-none">
                        <input
                          type="checkbox"
                          checked={rememberMasterDevice}
                          onChange={(e) => setRememberMasterDevice(e.target.checked)}
                          className="w-3.5 h-3.5 accent-amber-700 rounded cursor-pointer shrink-0"
                        />
                        <span className="text-[11px] text-amber-950 font-medium">
                          Reconhecer este dispositivo também como Master Admin
                        </span>
                      </label>
                      {rememberMasterDevice && (
                        <div className="flex items-center justify-between gap-2 pl-5">
                          <span className="text-[10px] font-bold text-amber-900">Duração:</span>
                          <select
                            value={rememberMasterDays}
                            onChange={(e) => setRememberMasterDays(Number(e.target.value))}
                            className="px-2 py-0.5 text-[11px] font-bold bg-white border border-amber-300 rounded-md text-amber-950 focus:outline-none"
                          >
                            <option value={90}>3 meses</option>
                            <option value={180}>6 meses</option>
                            <option value={365}>1 ano</option>
                            <option value={730}>2 anos</option>
                            <option value={1095}>3 anos</option>
                            <option value={1825}>5 anos</option>
                          </select>
                        </div>
                      )}
                    </div>
                    <button
                      type="submit"
                      disabled={isLoading || totpCode.length !== 6}
                      className="w-full py-3 px-4 rounded-xl bg-amber-700 hover:bg-amber-800 text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-sm transition disabled:opacity-50"
                    >
                      {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Crown className="w-4 h-4" />}
                      <span>{isLoading ? 'A validar código...' : 'Confirmar e Entrar como Master Admin'}</span>
                    </button>
                  </form>
                ) : setupQr ? (
                  <form onSubmit={handleConfirmInitialSetup} className="space-y-3">
                    <div className="flex flex-col items-center gap-2 bg-white p-3 rounded-xl border border-amber-200">
                      <img src={setupQr} alt="QR Code Google Authenticator" className="w-40 h-40" />
                      {setupSecret && (
                        <div className="flex items-center gap-1.5 text-[10px]">
                          <code className="px-2 py-1 bg-gray-100 rounded font-mono font-bold text-gray-800 select-all">
                            {setupSecret}
                          </code>
                          <button
                            type="button"
                            onClick={() => navigator.clipboard.writeText(setupSecret)}
                            className="p-1 text-gray-600 hover:text-gray-900"
                            title="Copiar chave"
                          >
                            <Copy className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      )}
                      <p className="text-[11px] text-gray-600 text-center">
                        Leia este QR Code no <strong>Google Authenticator</strong> e introduza o código de 6 dígitos abaixo. Esta vinculação é <strong>permanente</strong> — nas próximas vezes (inclusive noutro navegador) só precisará do código de 6 dígitos.
                      </p>
                    </div>
                    <input
                      type="text"
                      inputMode="numeric"
                      autoComplete="one-time-code"
                      maxLength={12}
                      required
                      value={setupCode}
                      onChange={(e) => {
                        setSetupCode(e.target.value.replace(/\D/g, '').slice(0, 6));
                        setErrorMsg(null);
                      }}
                      placeholder="000000"
                      className="w-full px-4 py-2.5 text-center text-xl tracking-[0.45em] font-black font-mono bg-white border border-amber-300 rounded-xl"
                    />
                    <div className="px-2 py-1.5 rounded-lg bg-white/70 border border-amber-200/80 space-y-1.5">
                      <label className="flex items-center gap-2 cursor-pointer select-none">
                        <input
                          type="checkbox"
                          checked={rememberMasterDevice}
                          onChange={(e) => setRememberMasterDevice(e.target.checked)}
                          className="w-3.5 h-3.5 accent-amber-700 rounded cursor-pointer shrink-0"
                        />
                        <span className="text-[11px] text-amber-950 font-medium">
                          Reconhecer este dispositivo também como Master Admin
                        </span>
                      </label>
                      {rememberMasterDevice && (
                        <div className="flex items-center justify-between gap-2 pl-5">
                          <span className="text-[10px] font-bold text-amber-900">Duração:</span>
                          <select
                            value={rememberMasterDays}
                            onChange={(e) => setRememberMasterDays(Number(e.target.value))}
                            className="px-2 py-0.5 text-[11px] font-bold bg-white border border-amber-300 rounded-md text-amber-950 focus:outline-none"
                          >
                            <option value={90}>3 meses</option>
                            <option value={180}>6 meses</option>
                            <option value={365}>1 ano</option>
                            <option value={730}>2 anos</option>
                            <option value={1095}>3 anos</option>
                            <option value={1825}>5 anos</option>
                          </select>
                        </div>
                      )}
                    </div>
                    {errorMsg && (
                      <div className="p-2.5 bg-rose-50 border border-rose-200 rounded-xl flex items-start gap-2 text-[11px] text-rose-800">
                        <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                        <span className="font-medium leading-snug">{errorMsg}</span>
                      </div>
                    )}
                    <button
                      type="submit"
                      disabled={isLoading || setupCode.length !== 6}
                      className="w-full py-2.5 px-4 rounded-xl bg-amber-700 hover:bg-amber-800 text-white font-bold text-xs flex items-center justify-center gap-2 disabled:opacity-50"
                    >
                      {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />}
                      <span>{isLoading ? 'A vincular e entrar...' : 'Vincular e Entrar como Master Admin'}</span>
                    </button>
                  </form>
                ) : (
                  <button
                    type="button"
                    disabled={isLoading}
                    onClick={handleStartInitialSetup}
                    className="w-full py-2.5 px-4 rounded-xl bg-amber-700 hover:bg-amber-800 text-white font-bold text-xs flex items-center justify-center gap-2 transition disabled:opacity-50"
                  >
                    {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <QrCode className="w-4 h-4" />}
                    <span>{isLoading ? 'A gerar QR Code...' : 'Vincular Google Authenticator (Ativar Master Admin)'}</span>
                  </button>
                )}
              </div>
              )}

              <button
                type="button"
                onClick={() => {
                  setChallengeToken(null);
                  setTotpCode('');
                  setSetupQr(null);
                  setSetupSecret(null);
                  setSetupToken(null);
                  setErrorMsg(null);
                  setSuccessMsg(null);
                }}
                className="w-full py-1.5 text-xs font-semibold text-gray-500 hover:text-[#70375E]"
              >
                Voltar às 3 camadas de senha
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={resetAndClose}
            className="w-full py-2 px-4 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold text-xs transition"
          >
            Voltar à Loja
          </button>
        </div>
      </div>
    </div>
  );
};
