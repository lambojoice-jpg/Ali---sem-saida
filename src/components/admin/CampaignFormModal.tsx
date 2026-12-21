import React, { useRef, useState } from 'react';
import {
  AlertCircle,
  Check,
  Image as ImageIcon,
  Link as LinkIcon,
  Megaphone,
  Play,
  Sparkles,
  Tag,
  Upload,
  Video,
  X,
} from 'lucide-react';
import { Campaign, CampaignSeason } from '../../types';
import { resolveVideoMedia } from '../../lib/productsStore';
import { optimizeThumbnailImage } from '../../lib/imageUtils';

interface CampaignFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (campaign: Campaign) => void;
  campaignToEdit?: Campaign | null;
}

const SEASON_PRESETS: Array<{
  id: CampaignSeason;
  label: string;
  bgColor: string;
  textColor: string;
  sampleTitle: string;
  sampleText: string;
}> = [
  {
    id: 'PROMOCAO',
    label: 'Promoção',
    bgColor: '#70375E',
    textColor: '#FFFFFF',
    sampleTitle: 'Super Promoção Sem Saída',
    sampleText: 'PROMOÇÃO IMPERDÍVEL na Sem Saída! Descontos especiais em eletrodomésticos, cozinha e utilidades em Luanda.',
  },
  {
    id: 'BLACK_FRIDAY',
    label: 'Black Friday',
    bgColor: '#111827',
    textColor: '#FBBF24',
    sampleTitle: 'Black Friday Sem Saída',
    sampleText: 'BLACK FRIDAY SEM SAÍDA: Preços baixos de verdade em toda a loja! Aproveite antes que esgote.',
  },
  {
    id: 'NATAL',
    label: 'Natal',
    bgColor: '#991B1B',
    textColor: '#FEF3C7',
    sampleTitle: 'Especial de Natal Sem Saída',
    sampleText: 'FELIZ NATAL COM A SEM SAÍDA: Presentes e ofertas festivas para a sua família com entrega rápida em Luanda!',
  },
  {
    id: 'ANO_NOVO',
    label: 'Ano Novo',
    bgColor: '#1E3A8A',
    textColor: '#FFFFFF',
    sampleTitle: 'Campanha de Ano Novo',
    sampleText: 'FELIZ ANO NOVO! Renove a sua casa com as melhores novidades e promoções da Sem Saída.',
  },
  {
    id: 'CAMPANHA',
    label: 'Campanha',
    bgColor: '#065F46',
    textColor: '#FFFFFF',
    sampleTitle: 'Campanha Especial',
    sampleText: 'Campanha ativa na Sem Saída — visite as nossas lojas no Morro Bento e São Paulo ou peça pelo WhatsApp!',
  },
  {
    id: 'ANUNCIO',
    label: 'Anúncio',
    bgColor: '#B45309',
    textColor: '#FFFFFF',
    sampleTitle: 'Anúncio Oficial',
    sampleText: 'Novidades acabadas de chegar à Sem Saída Luanda! Confira o nosso catálogo atualizado.',
  },
];

export const CampaignFormModal: React.FC<CampaignFormModalProps> = ({
  isOpen,
  onClose,
  onSave,
  campaignToEdit,
}) => {
  const isEditing = Boolean(campaignToEdit);

  const [title, setTitle] = useState(campaignToEdit?.title || '');
  const [marqueeText, setMarqueeText] = useState(campaignToEdit?.marqueeText || '');
  const [season, setSeason] = useState<CampaignSeason>(campaignToEdit?.season || 'PROMOCAO');
  const [mediaType, setMediaType] = useState<'image' | 'video' | 'none'>(
    campaignToEdit?.mediaType || 'image'
  );
  const [mediaUrl, setMediaUrl] = useState(campaignToEdit?.mediaUrl || '');
  const [linkUrl, setLinkUrl] = useState(campaignToEdit?.linkUrl || '');
  const [bgColor, setBgColor] = useState(campaignToEdit?.bgColor || '#70375E');
  const [textColor, setTextColor] = useState(campaignToEdit?.textColor || '#FFFFFF');
  const [isActive, setIsActive] = useState(campaignToEdit?.isActive ?? true);
  const [isProcessingImg, setIsProcessingImg] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const handleApplyPreset = (preset: (typeof SEASON_PRESETS)[number]) => {
    setSeason(preset.id);
    setBgColor(preset.bgColor);
    setTextColor(preset.textColor);
    if (!title.trim()) setTitle(preset.sampleTitle);
    if (!marqueeText.trim()) setMarqueeText(preset.sampleText);
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsProcessingImg(true);
    setFormError(null);
    try {
      const result = await optimizeThumbnailImage(file, 1200, 0.85);
      setMediaType('image');
      setMediaUrl(result.dataUrl);
    } catch {
      setFormError('Não foi possível processar a imagem selecionada.');
    } finally {
      setIsProcessingImg(false);
      if (e.target) e.target.value = '';
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !marqueeText.trim()) {
      setFormError('Preencha o título e o texto animado da campanha.');
      return;
    }
    setFormError(null);

    const campaign: Campaign = {
      id: campaignToEdit?.id || `campaign-${Date.now()}`,
      title: title.trim(),
      marqueeText: marqueeText.trim(),
      season,
      mediaType,
      mediaUrl: mediaType !== 'none' ? mediaUrl.trim() || undefined : undefined,
      linkUrl: linkUrl.trim() || undefined,
      bgColor,
      textColor,
      isActive,
      createdAt: campaignToEdit?.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    onSave(campaign);
    onClose();
  };

  const campaignVideoPreview =
    mediaType === 'video' && mediaUrl.trim() ? resolveVideoMedia(mediaUrl) : null;

  return (
    <div
      id="campaign-form-modal-overlay"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl bg-white rounded-3xl shadow-2xl overflow-hidden border border-gray-100 flex flex-col max-h-[92vh]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="bg-gradient-to-r from-[#70375E] via-[#5D2C4E] to-[#451B38] text-white p-4 sm:p-5 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-white/15 flex items-center justify-center">
              <Megaphone className="w-5 h-5 text-[#ECA172]" />
            </div>
            <div>
              <span className="text-[10px] font-black uppercase tracking-wider text-[#ECA172]">
                Promoções &amp; Épocas Festivas
              </span>
              <h2 className="text-base sm:text-lg font-black text-white">
                {isEditing ? 'Editar Campanha' : 'Nova Campanha / Anúncio'}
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

        <form onSubmit={handleSubmit} className="p-4 sm:p-6 overflow-y-auto space-y-4 text-xs sm:text-sm">
          {formError && (
            <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl flex items-start gap-2 text-rose-800 text-xs font-semibold">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" />
              <span>{formError}</span>
            </div>
          )}
          {/* Season Presets */}
          <div className="space-y-1.5">
            <label className="font-bold text-gray-800 flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-[#70375E]" />
              <span>Tipo / Época Festiva</span>
            </label>
            <div className="flex flex-wrap gap-1.5">
              {SEASON_PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => handleApplyPreset(preset)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition flex items-center gap-1.5 ${
                    season === preset.id
                      ? 'border-[#70375E] bg-[#70375E] text-white shadow-xs'
                      : 'border-gray-200 bg-gray-50 text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  <Tag className="w-3 h-3" />
                  <span>{preset.label}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1">
            <label className="font-bold text-gray-700">Título da Campanha *</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Ex: Natal Sem Saída 2026 ou Black Friday"
              className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-[#70375E] focus:outline-none font-bold"
            />
          </div>

          <div className="space-y-1">
            <label className="font-bold text-gray-700">
              Texto Animado (passa de um canto para o outro) *
            </label>
            <textarea
              rows={2}
              required
              value={marqueeText}
              onChange={(e) => setMarqueeText(e.target.value)}
              placeholder="Ex: BLACK FRIDAY SEM SAÍDA: Até 40% de desconto em eletrodomésticos em Luanda!"
              className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-[#70375E] focus:outline-none font-medium"
            />
          </div>

          {/* Live Marquee Preview */}
          {marqueeText.trim() && (
            <div className="space-y-1">
              <span className="text-[11px] font-bold text-gray-500">Pré-visualização animada:</span>
              <div
                className="rounded-xl overflow-hidden h-9 flex items-center shadow-inner"
                style={{ backgroundColor: bgColor, color: textColor }}
              >
                <div className="animate-semsaida-marquee text-xs font-bold">
                  <span className="px-6">{marqueeText}</span>
                  <span className="px-6">{marqueeText}</span>
                </div>
              </div>
            </div>
          )}

          {/* Colors */}
          <div className="grid grid-cols-2 gap-3">
            <label className="flex items-center justify-between gap-2 p-2.5 bg-gray-50 border border-gray-200 rounded-xl">
              <span className="font-bold text-gray-700 text-xs">Cor de Fundo</span>
              <input
                type="color"
                value={bgColor}
                onChange={(e) => setBgColor(e.target.value)}
                className="w-9 h-7 rounded cursor-pointer border-0 bg-transparent"
              />
            </label>
            <label className="flex items-center justify-between gap-2 p-2.5 bg-gray-50 border border-gray-200 rounded-xl">
              <span className="font-bold text-gray-700 text-xs">Cor do Texto</span>
              <input
                type="color"
                value={textColor}
                onChange={(e) => setTextColor(e.target.value)}
                className="w-9 h-7 rounded cursor-pointer border-0 bg-transparent"
              />
            </label>
          </div>

          {/* Media Type Selector */}
          <div className="space-y-2 pt-2 border-t border-gray-100">
            <label className="font-bold text-gray-800 block">
              Mídia da Campanha (Flyer / Imagem ou Vídeo)
            </label>
            <div className="grid grid-cols-3 gap-2 p-1 bg-gray-100 rounded-2xl">
              <button
                type="button"
                onClick={() => setMediaType('image')}
                className={`py-2 px-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1 transition ${
                  mediaType === 'image' ? 'bg-white text-[#70375E] shadow-xs' : 'text-gray-600'
                }`}
              >
                <ImageIcon className="w-3.5 h-3.5" />
                <span>Imagem / Flyer</span>
              </button>
              <button
                type="button"
                onClick={() => setMediaType('video')}
                className={`py-2 px-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1 transition ${
                  mediaType === 'video' ? 'bg-white text-[#70375E] shadow-xs' : 'text-gray-600'
                }`}
              >
                <Video className="w-3.5 h-3.5" />
                <span>Vídeo (Link)</span>
              </button>
              <button
                type="button"
                onClick={() => setMediaType('none')}
                className={`py-2 px-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1 transition ${
                  mediaType === 'none' ? 'bg-white text-[#70375E] shadow-xs' : 'text-gray-600'
                }`}
              >
                <span>Só Texto</span>
              </button>
            </div>

            {mediaType === 'image' && (
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={mediaUrl}
                    onChange={(e) => setMediaUrl(e.target.value)}
                    placeholder="https://... ou carregue um flyer do telemóvel"
                    className="flex-1 px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs font-mono focus:bg-white focus:ring-2 focus:ring-[#70375E] focus:outline-none"
                  />
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={handleImageUpload}
                  />
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="px-3 py-2 bg-[#70375E] hover:bg-[#582749] text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shrink-0"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    <span>{isProcessingImg ? 'A carregar...' : 'Subir Flyer'}</span>
                  </button>
                </div>
                {mediaUrl && (
                  <img
                    src={mediaUrl}
                    alt="Pré-visualização do flyer"
                    className="w-full h-36 object-cover rounded-2xl border border-gray-200"
                  />
                )}
              </div>
            )}

            {mediaType === 'video' && (
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <LinkIcon className="w-4 h-4 text-gray-400 shrink-0" />
                  <input
                    type="url"
                    value={mediaUrl}
                    onChange={(e) => setMediaUrl(e.target.value)}
                    placeholder="Cole o link do YouTube, TikTok, Instagram, Facebook, Vimeo ou MP4"
                    className="flex-1 px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs font-mono focus:bg-white focus:ring-2 focus:ring-[#70375E] focus:outline-none"
                  />
                </div>
                {mediaUrl.trim() && campaignVideoPreview && (
                  <div className="aspect-video bg-black rounded-2xl overflow-hidden border border-gray-200">
                    {campaignVideoPreview.mode === 'iframe' ? (
                      <iframe
                        src={campaignVideoPreview.src}
                        title="Pré-visualização do vídeo da campanha"
                        className="w-full h-full border-0"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                      />
                    ) : campaignVideoPreview.mode === 'video' ? (
                      <video
                        src={campaignVideoPreview.src}
                        controls
                        className="w-full h-full object-contain"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-white text-xs gap-2">
                        <Play className="w-4 h-4" />
                        <span>{campaignVideoPreview.platformLabel} — pronto para exibição</span>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="space-y-1">
            <label className="font-bold text-gray-700">Link de Destino (Opcional)</label>
            <input
              type="text"
              value={linkUrl}
              onChange={(e) => setLinkUrl(e.target.value)}
              placeholder="Ex: https://wa.me/244951000202"
              className="w-full px-3.5 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs font-mono focus:bg-white focus:ring-2 focus:ring-[#70375E] focus:outline-none"
            />
          </div>

          <label className="flex items-center gap-2.5 p-3 bg-gray-50 rounded-2xl border border-gray-200 cursor-pointer">
            <input
              type="checkbox"
              checked={isActive}
              onChange={(e) => setIsActive(e.target.checked)}
              className="w-4 h-4 text-[#70375E] rounded"
            />
            <div>
              <span className="font-bold text-gray-900 block">Ativar Campanha na Loja Agora</span>
              <span className="text-[11px] text-gray-500">
                Quando ativa, o texto animado e a mídia aparecem imediatamente para todos os visitantes.
              </span>
            </div>
          </label>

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
              disabled={isProcessingImg}
              className="px-5 py-2 bg-[#70375E] hover:bg-[#582749] text-white font-bold rounded-xl flex items-center gap-1.5 shadow-md disabled:opacity-50"
            >
              <Check className="w-4 h-4" />
              <span>{isEditing ? 'Guardar Campanha' : 'Publicar Campanha'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
