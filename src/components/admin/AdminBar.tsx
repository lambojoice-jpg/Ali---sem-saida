import React from 'react';
import { ShieldCheck, Plus, Megaphone, Video, LogOut, LayoutDashboard, Truck } from 'lucide-react';
import { PRIMARY_ADMIN_EMAIL } from '../../config/adminConfig';

interface AdminBarProps {
  onOpenDashboard: () => void;
  onOpenNewProduct: () => void;
  onOpenNewBanner: () => void;
  onOpenNewVideo: () => void;
  onOpenDeliveryZones?: () => void;
  onLogout: () => void;
}

export const AdminBar: React.FC<AdminBarProps> = ({
  onOpenDashboard,
  onOpenNewProduct,
  onOpenNewBanner,
  onOpenNewVideo,
  onOpenDeliveryZones,
  onLogout,
}) => {
  return (
    <aside
      id="admin-top-bar"
      aria-label="Barra de Ferramentas de Administração"
      className="bg-[#2D1225] text-white border-b border-[#E27B88]/30 py-2 px-3 sm:px-6 shadow-md z-40 relative"
    >
      <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-2">
          <span className="flex h-2 w-2 relative">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
          </span>
          <div className="flex items-center gap-1.5 font-bold">
            <ShieldCheck className="w-4 h-4 text-[#ECA172]" />
            <span className="hidden sm:inline text-white/90">Sessão de Administrador:</span>
            <span className="text-[#ECA172] font-mono text-[11px] sm:text-xs">
              {PRIMARY_ADMIN_EMAIL}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={onOpenDashboard}
            className="px-2.5 py-1.5 rounded-lg bg-white/15 hover:bg-white/25 text-white font-bold transition flex items-center gap-1 text-[11px]"
          >
            <LayoutDashboard className="w-3.5 h-3.5 text-[#ECA172]" />
            <span>Painel Completo</span>
          </button>

          <button
            type="button"
            onClick={onOpenNewProduct}
            className="px-2.5 py-1.5 rounded-lg bg-[#E27B88] hover:bg-[#d86f7c] text-white font-black transition flex items-center gap-1 text-[11px]"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>+ Artigo</span>
          </button>

          {onOpenDeliveryZones && (
            <button
              type="button"
              onClick={onOpenDeliveryZones}
              className="hidden lg:flex px-2 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white font-semibold transition items-center gap-1 text-[11px]"
              title="Ajustar preços e taxas de entrega por bairro"
            >
              <Truck className="w-3 h-3 text-sky-300" />
              <span>Taxas de Entrega</span>
            </button>
          )}

          <button
            type="button"
            onClick={onOpenNewBanner}
            className="hidden md:flex px-2 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white font-semibold transition items-center gap-1 text-[11px]"
          >
            <Megaphone className="w-3 h-3 text-[#ECA172]" />
            <span>+ Banner</span>
          </button>

          <button
            type="button"
            onClick={onOpenNewVideo}
            className="hidden md:flex px-2 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white font-semibold transition items-center gap-1 text-[11px]"
          >
            <Video className="w-3 h-3 text-emerald-400" />
            <span>+ Vídeo</span>
          </button>

          <button
            type="button"
            onClick={onLogout}
            className="p-1.5 rounded-lg bg-rose-900/50 hover:bg-rose-900 text-rose-200 transition"
            title="Sair da Administração"
          >
            <LogOut className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </aside>
  );
};
