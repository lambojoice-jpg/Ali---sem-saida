import React, { useState, useRef } from 'react';
import {
  X,
  Megaphone,
  Check,
  Upload,
  Image as ImageIcon,
  Link as LinkIcon,
  AlertCircle,
  Eye,
  Sparkles,
} from 'lucide-react';
import { AdBanner, CategoryInfo, ProductCategory } from '../../types';
import { CATEGORIES } from '../../data/catalog';
import { optimizeBannerImage } from '../../lib/imageUtils';

interface BannerFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (banner: AdBanner) => void;
  bannerToEdit?: AdBanner | null;
  categories?: CategoryInfo[];
}

export const BannerFormModal: React.FC<BannerFormModalProps> = ({
  isOpen,
  onClose,
  onSave,
  bannerToEdit,
  categories,
}) => {
  const isEditing = Boolean(bannerToEdit);
  const availableCategories = categories && categories.length > 0 ? categories : CATEGORIES;

  // Modo de imagem: 'upload' (ficheiro direto do telemóvel/computador) ou 'url' (link web)
  const [imageMode, setImageMode] = useState<'upload' | 'url'>(
    bannerToEdit?.imageUrl?.startsWith('data:image') ? 'upload' : 'upload'
  );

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
    bannerToEdit?.bgGradient || 'from-[#8F0A4F] via-[#C20E6D] to-[#6E063C]'
  );
  const [isActive, setIsActive] = useState(bannerToEdit?.isActive ?? true);

  // Estados de upload
  const [isProcessing, setIsProcessing] = useState(false);
  const [uploadInfo, setUploadInfo] = useState<{
    sizeKb: number;
    width: number;
    height: number;
  } | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [previewFailedUrl, setPreviewFailedUrl] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const gradientOptions = [
    { label: 'Rosa Oficial Ali Sem Saída', value: 'from-[#8F0A4F] via-[#C20E6D] to-[#6E063C]' },
    { label: 'Azul Executivo / Escolar', value: 'from-[#1E3A8A] via-[#1E40AF] to-[#3B82F6]' },
    { label: 'Verde Esmeralda / Casa', value: 'from-[#065F46] via-[#047857] to-[#10B981]' },
    { label: 'Laranja / Pêssego Destaque', value: 'from-[#C2410C] via-[#EA580C] to-[#F97316]' },
    { label: 'Preto Grafite Sofisticado', value: 'from-[#18181B] via-[#27272A] to-[#3F3F46]' },
    { label: 'Escuro Suave / Translúcido', value: 'from-black/70 via-black/50 to-black/80' },
  ];

  // Upload e compressão de arte publicitária
  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setErrorMessage(null);
    setIsProcessing(true);

    try {
      const result = await optimizeBannerImage(file, 1280, 720, 0.85);
      setImageUrl(result.dataUrl);
      setUploadInfo({
        sizeKb: result.sizeKb,
        width: result.width,
        height: result.height,
      });

      // Se o título estiver vazio, preenche com sugestão amigável
      if (!title.trim()) {
        const cleanName = file.name
          .replace(/\.[^/.]+$/, '')
          .replace(/[_-]+/g, ' ')
          .replace(/\b\w/g, (l) => l.toUpperCase());
        setTitle(cleanName);
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Falha ao processar a imagem do banner.';
      setErrorMessage(msg);
    } finally {
      setIsProcessing(false);
      if (e.target) e.target.value = '';
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setErrorMessage('Informe o título do banner de publicidade.');
      return;
    }
    setErrorMessage(null);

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
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        id="banner-form-modal-container"
        className="w-full max-w-xl bg-white rounded-3xl shadow-2xl overflow-hidden border border-gray-100 flex flex-col max-h-[92vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-[#8F0A4F] via-[#C20E6D] to-[#6E063C] text-white p-4 sm:p-5 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-white/15 flex items-center justify-center shadow-inner">
              <Megaphone className="w-5 h-5 text-[#ECA172]" />
            </div>
            <div>
              <span className="text-[10px] font-black uppercase tracking-wider text-[#E27B88] bg-white/10 px-2 py-0.5 rounded-full inline-block">
                {isEditing ? 'Gestão de Publicidade' : 'Upload de Publicidade pelo Administrador'}
              </span>
              <h2 className="text-base sm:text-lg font-black text-white mt-0.5">
                {isEditing ? 'Actualizar Anúncio Publicitário' : 'Subir Nova Publicidade ou Banner'}
              </h2>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition active:scale-95"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-4 sm:p-6 overflow-y-auto space-y-4 text-xs sm:text-sm">
          {errorMessage && (
            <div className="p-3 bg-rose-50 border border-rose-200 rounded-2xl text-rose-700 text-xs flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{errorMessage}</span>
            </div>
          )}

          {/* 1. UPLOAD DA IMAGEM / ARTE PUBLICITÁRIA */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="font-black text-gray-800 flex items-center gap-1.5">
                <ImageIcon className="w-4 h-4 text-[#70375E]" />
                <span>Arte / Imagem Publicitária (Flyer ou Foto) *</span>
              </label>

              <div className="flex items-center gap-1 text-[11px]">
                <button
                  type="button"
                  onClick={() => setImageMode('upload')}
                  className={`px-2.5 py-1 rounded-lg font-bold transition ${
                    imageMode === 'upload'
                      ? 'bg-[#70375E] text-white'
                      : 'bg-gray-100 text-gray-600 hover:text-gray-900'
                  }`}
                >
                  Subir do Telemóvel
                </button>
                <button
                  type="button"
                  onClick={() => setImageMode('url')}
                  className={`px-2.5 py-1 rounded-lg font-bold transition ${
                    imageMode === 'url'
                      ? 'bg-[#70375E] text-white'
                      : 'bg-gray-100 text-gray-600 hover:text-gray-900'
                  }`}
                >
                  Link URL
                </button>
              </div>
            </div>

            {imageMode === 'upload' && (
              <div className="space-y-2">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/png,image/jpeg,image/webp,image/jpg"
                  className="hidden"
                  onChange={handleFileChange}
                />

                <div
                  onClick={() => fileInputRef.current?.click()}
                  className="border-2 border-dashed border-[#70375E]/30 hover:border-[#70375E] rounded-2xl p-4 bg-[#FAF6F8] hover:bg-[#FAF0F5] transition cursor-pointer flex flex-col items-center justify-center text-center gap-2 group"
                >
                  <div className="w-12 h-12 rounded-2xl bg-white shadow-xs flex items-center justify-center text-[#70375E] group-hover:scale-110 transition">
                    <Upload className="w-6 h-6" />
                  </div>
                  <div>
                    <span className="font-bold text-gray-900 block text-xs sm:text-sm">
                      {isProcessing
                        ? 'A optimizar imagem publicitária...'
                        : 'Clique para selecionar o cartaz, flyer ou foto do dispositivo'}
                    </span>
                    <span className="text-[11px] text-gray-500 block mt-0.5">
                      Suporta PNG, JPG, JPEG ou WebP (redimensionamento inteligente e alta nitidez)
                    </span>
                  </div>

                  {uploadInfo && !isProcessing && (
                    <div className="mt-1 px-3 py-1 bg-emerald-100 text-emerald-800 rounded-lg text-[11px] font-bold flex items-center gap-1">
                      <Check className="w-3.5 h-3.5" />
                      <span>
                        Imagem carregada: {uploadInfo.width}x{uploadInfo.height}px ({uploadInfo.sizeKb}KB)
                      </span>
                    </div>
                  )}
                </div>
              </div>
            )}

            {imageMode === 'url' && (
              <div className="space-y-1">
                <input
                  type="url"
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  placeholder="https://images.unsplash.com/..."
                  className="w-full px-3.5 py-2 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-[#70375E] focus:outline-none font-mono text-xs"
                />
              </div>
            )}
          </div>

          {/* PRÉ-VISUALIZAÇÃO EM TEMPO REAL DO BANNER */}
          <div className="space-y-1.5 pt-1">
            <span className="font-bold text-gray-800 block flex items-center gap-1 text-xs">
              <Eye className="w-3.5 h-3.5 text-[#70375E]" />
              <span>Pré-visualização do Banner na Loja:</span>
            </span>

            {(() => {
              const previewImageUrl = imageUrl.trim();
              const hasPreviewImage = Boolean(previewImageUrl && previewFailedUrl !== previewImageUrl);
              const previewGradient =
                !bgGradient || /#(70375E|5D2C4E|5A2548|451B38|401633)/i.test(bgGradient)
                  ? 'from-[#8F0A4F] via-[#C20E6D] to-[#6E063C]'
                  : bgGradient;

              return (
                <div
                  className={`rounded-2xl overflow-hidden shadow-md relative min-h-[180px] flex flex-col justify-between p-4 sm:p-5 text-white bg-gradient-to-r ${previewGradient}`}
                >
                  {hasPreviewImage && (
                    <>
                      <img
                        src={previewImageUrl}
                        alt={title || 'Pré-visualização do banner'}
                        onError={() => setPreviewFailedUrl(previewImageUrl)}
                        className="absolute inset-0 w-full h-full object-cover object-center pointer-events-none"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/35 to-black/15 pointer-events-none" />
                      <div className="absolute inset-0 bg-gradient-to-r from-black/55 via-black/20 to-transparent pointer-events-none" />
                    </>
                  )}

                  <div className="relative z-10 flex items-start justify-between gap-2">
                    <span className="text-[10px] font-black uppercase tracking-wider bg-white/20 backdrop-blur-xs px-2.5 py-0.5 rounded-full border border-white/20">
                      {badgeText || 'PROMOÇÃO'}
                    </span>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500 text-white">
                      {isActive ? 'Activo' : 'Rascunho'}
                    </span>
                  </div>

                  <div className="relative z-10 my-2">
                    <h4 className="text-base sm:text-lg font-black text-white leading-tight drop-shadow-md">
                      {title || 'Título do seu anúncio aqui'}
                    </h4>
                    <p className="text-xs text-white/95 line-clamp-2 mt-0.5 drop-shadow-sm">
                      {subtitle || 'Subtítulo com frase de impacto e detalhes das entregas em Luanda'}
                    </p>
                  </div>

                  <div className="relative z-10 flex items-center justify-between text-xs pt-2 border-t border-white/20">
                    <span className="font-black bg-white text-[#9E0B55] px-3 py-1 rounded-lg shadow-xs">
                      {buttonText || 'Ver Ofertas'}
                    </span>
                    {categoryTarget && (
                      <span className="text-[11px] text-white/90 capitalize drop-shadow-sm">
                        Destino: {categoryTarget}
                      </span>
                    )}
                  </div>
                </div>
              );
            })()}
          </div>

          {/* 2. TEXTOS DA PUBLICIDADE */}
          <div className="space-y-1">
            <label className="font-bold text-gray-700">Título Principal do Anúncio *</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Ex: Mega Liquidação de Air Fryers e Batedeiras"
              className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-[#70375E] focus:outline-none font-bold"
            />
          </div>

          <div className="space-y-1">
            <label className="font-bold text-gray-700">Subtítulo / Mensagem Promocional</label>
            <input
              type="text"
              value={subtitle}
              onChange={(e) => setSubtitle(e.target.value)}
              placeholder="Ex: Entregas em 24h para toda Luanda com garantia e suporte no WhatsApp"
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
              <label className="font-bold text-gray-700">Texto do Botão de Ação</label>
              <input
                type="text"
                value={buttonText}
                onChange={(e) => setButtonText(e.target.value)}
                placeholder="Ex: Ver Ofertas"
                className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-[#70375E] focus:outline-none font-bold"
              />
            </div>
          </div>

          {/* 3. DIRECIONAMENTO E ESTILO DE COR */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1 border-t border-gray-100">
            <div className="space-y-1">
              <label className="font-bold text-gray-700">Direccionar para Categoria</label>
              <select
                value={categoryTarget}
                onChange={(e) => setCategoryTarget(e.target.value as ProductCategory)}
                className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-[#70375E] focus:outline-none font-medium"
              >
                <option value="">Nenhuma (Informativo Geral)</option>
                {availableCategories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label className="font-bold text-gray-700">Estilo de Cores de Fundo</label>
              <select
                value={bgGradient}
                onChange={(e) => setBgGradient(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-[#70375E] focus:outline-none font-medium text-xs"
              >
                {gradientOptions.map((g, idx) => (
                  <option key={idx} value={g.value}>
                    {g.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* 4. VISIBILIDADE */}
          <label className="flex items-center gap-2 p-3 bg-gray-50 rounded-2xl border border-gray-200 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={isActive}
              onChange={(e) => setIsActive(e.target.checked)}
              className="w-4 h-4 text-[#70375E] rounded"
            />
            <div>
              <span className="font-bold text-gray-800 block">Banner Activo e Visível na Loja</span>
              <span className="text-[11px] text-gray-500">
                Aparecerá com destaque na Página Inicial para todos os clientes em Luanda.
              </span>
            </div>
          </label>

          {/* Footer */}
          <div className="pt-3 border-t border-gray-200 flex justify-end gap-2 shrink-0">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold rounded-xl active:scale-95 transition"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={isProcessing}
              className="px-5 py-2 bg-[#70375E] hover:bg-[#582749] text-white font-bold rounded-xl flex items-center gap-1.5 shadow-md active:scale-95 transition disabled:opacity-50"
            >
              <Check className="w-4 h-4" />
              <span>{isEditing ? 'Guardar Publicidade' : 'Publicar Anúncio'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
