import React, { useState } from 'react';
import { X, Megaphone, Check } from 'lucide-react';
import { AdBanner, ProductCategory } from '../../types';
import { CATEGORIES } from '../../data/catalog';

interface BannerFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (banner: AdBanner) => void;
  bannerToEdit?: AdBanner | null;
}

export const BannerFormModal: React.FC<BannerFormModalProps> = ({
  isOpen,
  onClose,
  onSave,
  bannerToEdit,
}) => {
  const isEditing = Boolean(bannerToEdit);

  const [title, setTitle] = useState(bannerToEdit?.title || '');
  const [subtitle, setSubtitle] = useState(bannerToEdit?.subtitle || '');
  const [badgeText, setBadgeText] = useState(bannerToEdit?.badgeText || 'OFERTA ESPECIAL');
  const [buttonText, setButtonText] = useState(bannerToEdit?.buttonText || 'Ver Ofertas');
  const [imageUrl, setImageUrl] = useState(
    bannerToEdit?.imageUrl ||
      'https://images.unsplash.com/photo-1556911220-e15b29be8c8f?w=1200&q=80'
  );
  const [categoryTarget, setCategoryTarget] = useState<ProductCategory | ''>(
    bannerToEdit?.categoryTarget || 'eletrodomesticos'
  );
  const [bgGradient, setBgGradient] = useState(
    bannerToEdit?.bgGradient || 'from-[#70375E] via-[#5D2C4E] to-[#451B38]'
  );
  const [isActive, setIsActive] = useState(bannerToEdit?.isActive ?? true);

  if (!isOpen) return null;

  const gradientOptions = [
    { label: 'Vinho / Rosa Sem Saída', value: 'from-[#70375E] via-[#5D2C4E] to-[#451B38]' },
    { label: 'Azul Executivo / Escolar', value: 'from-[#1E3A8A] via-[#1E40AF] to-[#3B82F6]' },
    { label: 'Verde Esmeralda / Casa', value: 'from-[#065F46] via-[#047857] to-[#10B981]' },
    { label: 'Laranja / Pêssego Destaque', value: 'from-[#C2410C] via-[#EA580C] to-[#F97316]' },
    { label: 'Preto Grafite Premium', value: 'from-[#18181B] via-[#27272A] to-[#3F3F46]' },
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      alert('Informe o título do banner de publicidade.');
      return;
    }

    const banner: AdBanner = {
      id: bannerToEdit?.id || `banner-${Date.now()}`,
      title: title.trim(),
      subtitle: subtitle.trim(),
      badgeText: badgeText.trim() || undefined,
      buttonText: buttonText.trim() || 'Ver Mais',
      imageUrl: imageUrl.trim() || undefined,
      categoryTarget: categoryTarget ? (categoryTarget as ProductCategory) : undefined,
      bgGradient,
      isActive,
      order: bannerToEdit?.order || 1,
      createdAt: bannerToEdit?.createdAt || new Date().toISOString(),
    };

    onSave(banner);
    onClose();
  };

  return (
    <div
      id="banner-form-modal-overlay"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/75 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        id="banner-form-modal-container"
        className="w-full max-w-lg bg-white rounded-3xl shadow-2xl overflow-hidden border border-gray-100 flex flex-col max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-[#70375E] to-[#451B38] text-white p-4 sm:p-5 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/15 flex items-center justify-center">
              <Megaphone className="w-5 h-5 text-[#ECA172]" />
            </div>
            <div>
              <span className="text-[10px] font-black uppercase tracking-wider text-[#E27B88] bg-white/10 px-2 py-0.5 rounded-full">
                {isEditing ? 'Editar Publicidade' : 'Novo Banner'}
              </span>
              <h2 className="text-base sm:text-lg font-black text-white mt-0.5">
                {isEditing ? 'Actualizar Anúncio' : 'Publicidade na Loja'}
              </h2>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-4 sm:p-6 overflow-y-auto space-y-4 text-xs sm:text-sm">
          <div className="space-y-1">
            <label className="font-bold text-gray-700">Título Principal do Banner *</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Ex: Super Promoção de Fogões e Micro-ondas"
              className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-[#70375E] focus:outline-none font-bold"
            />
          </div>

          <div className="space-y-1">
            <label className="font-bold text-gray-700">Subtítulo / Frase de Impacto</label>
            <input
              type="text"
              value={subtitle}
              onChange={(e) => setSubtitle(e.target.value)}
              placeholder="Ex: Entregas em 24h para toda Luanda com preços especiais"
              className="w-full px-3.5 py-2 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-[#70375E] focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="font-bold text-gray-700">Etiqueta / Badge</label>
              <input
                type="text"
                value={badgeText}
                onChange={(e) => setBadgeText(e.target.value)}
                placeholder="Ex: OFERTA DA SEMANA"
                className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-[#70375E] focus:outline-none font-bold text-[#70375E]"
              />
            </div>

            <div className="space-y-1">
              <label className="font-bold text-gray-700">Texto do Botão</label>
              <input
                type="text"
                value={buttonText}
                onChange={(e) => setButtonText(e.target.value)}
                placeholder="Ex: Ver Ofertas"
                className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-[#70375E] focus:outline-none font-bold"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="font-bold text-gray-700">Link da Imagem de Fundo (Opcional)</label>
            <input
              type="url"
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              placeholder="https://images.unsplash.com/..."
              className="w-full px-3.5 py-2 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-[#70375E] focus:outline-none font-mono text-xs"
            />
          </div>

          <div className="space-y-1">
            <label className="font-bold text-gray-700">Direccionar para Categoria</label>
            <select
              value={categoryTarget}
              onChange={(e) => setCategoryTarget(e.target.value as ProductCategory)}
              className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-[#70375E] focus:outline-none font-medium"
            >
              <option value="">Nenhuma (Apenas informativo)</option>
              {CATEGORIES.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1">
            <label className="font-bold text-gray-700">Estilo de Gradiente de Cores</label>
            <select
              value={bgGradient}
              onChange={(e) => setBgGradient(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-[#70375E] focus:outline-none font-medium"
            >
              {gradientOptions.map((g, idx) => (
                <option key={idx} value={g.value}>
                  {g.label}
                </option>
              ))}
            </select>
          </div>

          <label className="flex items-center gap-2 p-3 bg-gray-50 rounded-xl border border-gray-200 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={isActive}
              onChange={(e) => setIsActive(e.target.checked)}
              className="w-4 h-4 text-[#70375E] rounded"
            />
            <span className="font-bold text-gray-800">Banner Activo e Visível na Loja</span>
          </label>

          {/* Footer */}
          <div className="pt-3 border-t border-gray-200 flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold rounded-xl"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-5 py-2 bg-[#70375E] hover:bg-[#582749] text-white font-bold rounded-xl flex items-center gap-1.5 shadow-md"
            >
              <Check className="w-4 h-4" />
              <span>{isEditing ? 'Guardar Publicidade' : 'Criar Publicidade'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
