import React, { useState, useEffect } from 'react';
import {
  ShieldCheck,
  UserPlus,
  Trash2,
  AlertCircle,
  CheckCircle2,
  AlertTriangle,
  Mail,
  User,
  Shield,
  Clock,
  Sparkles,
  Lock,
} from 'lucide-react';
import {
  PRIMARY_ADMIN_EMAIL,
  getAuthorizedAdminRecords,
  addAuthorizedAdminEmail,
  removeAuthorizedAdminEmail,
  AdminUserRecord,
  EVENT_ADMINS_UPDATED,
} from '../../config/adminConfig';

interface AdminUsersManagerProps {
  showNotification: (msg: string) => void;
  onLogout?: () => void;
}

export const AdminUsersManager: React.FC<AdminUsersManagerProps> = ({
  showNotification,
  onLogout,
}) => {
  const [adminRecords, setAdminRecords] = useState<AdminUserRecord[]>(() =>
    getAuthorizedAdminRecords()
  );
  const [newEmail, setNewEmail] = useState('');
  const [newName, setNewName] = useState('');
  const [newRole, setNewRole] = useState<'ADMINISTRADOR_CHEFE' | 'GESTOR_LOJA'>('GESTOR_LOJA');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  useEffect(() => {
    const handleSync = () => {
      setAdminRecords(getAuthorizedAdminRecords());
    };
    window.addEventListener(EVENT_ADMINS_UPDATED, handleSync);
    window.addEventListener('storage', handleSync);
    return () => {
      window.removeEventListener(EVENT_ADMINS_UPDATED, handleSync);
      window.removeEventListener('storage', handleSync);
    };
  }, []);

  const handleAddAdmin = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    const cleanEmail = newEmail.trim().toLowerCase();
    if (!cleanEmail) {
      setErrorMsg('Por favor, introduza o endereço Gmail do novo administrador.');
      return;
    }

    if (!cleanEmail.includes('@') || !cleanEmail.includes('.')) {
      setErrorMsg('Endereço de e-mail inválido. Por favor forneça uma conta válida (ex: exemplo@gmail.com).');
      return;
    }

    const res = addAuthorizedAdminEmail(
      cleanEmail,
      newName.trim() || undefined,
      newRole
    );

    if (!res.success) {
      setErrorMsg(res.message);
      return;
    }

    setNewEmail('');
    setNewName('');
    setSuccessMsg(res.message);
    showNotification(`Administrador ${cleanEmail} adicionado com sucesso!`);
    setAdminRecords(getAuthorizedAdminRecords());
  };

  const handleRemove = (targetEmail: string, adminName: string) => {
    const confirmed = window.confirm(
      `Confirma que deseja revogar o acesso do administrador ${adminName} (${targetEmail})? Esta conta perderá imediatamente o acesso ao painel de gerência.`
    );
    if (!confirmed) return;

    const res = removeAuthorizedAdminEmail(targetEmail);
    if (!res.success) {
      setErrorMsg(res.message);
      return;
    }

    showNotification(`Acesso de ${targetEmail} removido com sucesso.`);
    setSuccessMsg(`O administrador ${targetEmail} foi desautorizado.`);
    setAdminRecords(getAuthorizedAdminRecords());
  };

  return (
    <div id="admin-users-manager-root" className="space-y-6">
      {/* Box: Gestão e Adição de Administradores */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-gray-200 shadow-xs space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-gray-100">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-[#70375E]/10 text-[#70375E] flex items-center justify-center shrink-0">
              <ShieldCheck className="w-6 h-6 text-[#70375E]" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-lg font-black text-gray-900">
                  Gestão de Administradores &amp; Contas Google
                </h3>
                <span className="text-[10px] bg-[#70375E] text-white font-extrabold px-2.5 py-0.5 rounded-full">
                  {adminRecords.length} Autorizados
                </span>
              </div>
              <p className="text-xs text-gray-500 mt-0.5">
                O administrador titular tem autorização total para adicionar ou revogar contas Gmail que podem aceder à gerência.
              </p>
            </div>
          </div>
        </div>

        {/* Feedback Messages */}
        {errorMsg && (
          <div className="p-3.5 bg-rose-50 border border-rose-200 rounded-2xl flex items-start gap-2.5 text-xs text-rose-800">
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
            <div className="leading-relaxed font-medium">{errorMsg}</div>
          </div>
        )}

        {successMsg && (
          <div className="p-3.5 bg-emerald-50 border border-emerald-200 rounded-2xl flex items-center gap-2.5 text-xs text-emerald-800">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <div className="font-bold">{successMsg}</div>
          </div>
        )}

        {/* Formulário: Adicionar Novo Gmail como Administrador */}
        <div className="bg-[#FAF6F8] rounded-2xl p-5 border border-[#70375E]/15 space-y-4">
          <div className="flex items-center gap-2">
            <UserPlus className="w-4 h-4 text-[#70375E]" />
            <h4 className="text-sm font-black text-gray-900">
              Adicionar Novo Gmail como Administrador
            </h4>
          </div>

          <form onSubmit={handleAddAdmin} className="space-y-3">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {/* E-mail Gmail */}
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">
                  E-mail Gmail / Google <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    required
                    value={newEmail}
                    onChange={(e) => setNewEmail(e.target.value)}
                    placeholder="novo.adm@gmail.com"
                    className="w-full pl-9 pr-3 py-2.5 bg-white border border-gray-300 rounded-xl text-xs font-medium text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#70375E] focus:border-transparent"
                  />
                </div>
              </div>

              {/* Nome do Administrador */}
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">
                  Nome / Identificação <span className="text-gray-400 font-normal">(Opcional)</span>
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    placeholder="ex: Gestor Marcos"
                    className="w-full pl-9 pr-3 py-2.5 bg-white border border-gray-300 rounded-xl text-xs font-medium text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#70375E] focus:border-transparent"
                  />
                </div>
              </div>

              {/* Função / Cargo */}
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">
                  Função / Permissão
                </label>
                <div className="relative">
                  <Shield className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <select
                    value={newRole}
                    onChange={(e) =>
                      setNewRole(e.target.value as 'ADMINISTRADOR_CHEFE' | 'GESTOR_LOJA')
                    }
                    className="w-full pl-9 pr-3 py-2.5 bg-white border border-gray-300 rounded-xl text-xs font-medium text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#70375E] focus:border-transparent"
                  >
                    <option value="GESTOR_LOJA">Gestor de Loja (Acesso ao Painel)</option>
                    <option value="ADMINISTRADOR_CHEFE">Administrador Chefe (Acesso Total)</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="submit"
                className="px-4 py-2.5 bg-[#70375E] hover:bg-[#5A2548] text-white font-bold text-xs rounded-xl transition flex items-center gap-2 active:scale-95 shadow-xs cursor-pointer"
              >
                <UserPlus className="w-4 h-4 text-[#ECA172]" />
                <span>Autorizar e Adicionar Administrador</span>
              </button>
            </div>
          </form>
        </div>

        {/* Lista de Administradores Registados */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-bold uppercase tracking-wider text-gray-500">
              Administradores Ativos com Acesso à Gerência
            </h4>
            <span className="text-xs text-gray-400">
              {adminRecords.length} {adminRecords.length === 1 ? 'conta' : 'contas'}
            </span>
          </div>

          <div className="divide-y divide-gray-100 border border-gray-200 rounded-2xl overflow-hidden bg-white shadow-2xs">
            {adminRecords.map((record) => {
              const isPrimary =
                record.isPrimary ||
                record.email.toLowerCase() === PRIMARY_ADMIN_EMAIL.toLowerCase();

              return (
                <div
                  key={record.email}
                  className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-gray-50/60 transition"
                >
                  <div className="flex items-start sm:items-center gap-3.5">
                    {/* Google Icon Pill */}
                    <div className="w-10 h-10 rounded-xl bg-white border border-gray-200 flex items-center justify-center shrink-0 shadow-2xs">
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
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-bold text-gray-900 text-sm">{record.name}</span>
                        {isPrimary ? (
                          <span className="text-[10px] bg-emerald-100 text-emerald-900 font-extrabold px-2 py-0.5 rounded-full uppercase">
                            Titular • Principal
                          </span>
                        ) : (
                          <span className="text-[10px] bg-purple-100 text-purple-900 font-bold px-2 py-0.5 rounded-full">
                            {record.role === 'ADMINISTRADOR_CHEFE' ? 'Administrador' : 'Gestor de Loja'}
                          </span>
                        )}
                        <span className="text-[10px] bg-gray-100 text-gray-600 font-mono px-1.5 py-0.5 rounded">
                          Ativo
                        </span>
                      </div>
                      <div className="font-mono text-xs text-gray-600 mt-0.5">{record.email}</div>
                      {record.addedAt && (
                        <div className="text-[10px] text-gray-400 mt-0.5 flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          <span>Adicionado em: {new Date(record.addedAt).toLocaleDateString('pt-AO')}</span>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 self-end sm:self-center">
                    {isPrimary ? (
                      <span className="text-xs text-emerald-800 bg-emerald-50 border border-emerald-200 font-bold px-3 py-1 rounded-xl flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Protegido</span>
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleRemove(record.email, record.name)}
                        className="px-3 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 hover:text-rose-800 border border-rose-200 font-bold text-xs rounded-xl transition flex items-center gap-1.5 active:scale-95 cursor-pointer"
                        title={`Remover acesso de ${record.email}`}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Revogar Acesso</span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Informação sobre E-mail Desautorizado e Bloqueado */}
        <div className="p-4 bg-rose-50 border border-rose-200 rounded-2xl space-y-1.5 text-xs text-rose-900">
          <div className="font-bold flex items-center gap-1.5 text-rose-950">
            <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
            <span>Contas Bloqueadas &amp; Segurança:</span>
          </div>
          <p className="text-rose-800 leading-relaxed">
            O e-mail <strong className="font-mono">alikhatoun.socialmedia@gmail.com</strong> foi permanentemente revogado e excluído do sistema administrativo. Quaisquer tentativas de autenticação com este endereço são bloqueadas na origem.
          </p>
        </div>

        {onLogout && (
          <div className="pt-3 flex justify-between items-center border-t border-gray-100">
            <span className="text-xs text-gray-500 font-medium">
              Sessão de gerência salva com segurança neste dispositivo.
            </span>
            <button
              type="button"
              onClick={onLogout}
              className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold transition flex items-center gap-1.5 shadow-xs cursor-pointer"
            >
              <span>Terminar Sessão</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
