import React, { useState, useRef, useEffect } from 'react';
import {
  X,
  Video,
  Check,
  Upload,
  Link as LinkIcon,
  Play,
  Image as ImageIcon,
  AlertCircle,
  FileVideo,
  ExternalLink,
} from 'lucide-react';
import { PromoVideo, ProductCategory, Product } from '../../types';
import { CATEGORIES } from '../../data/catalog';
import { resolveVideoMedia, getYouTubeThumbnail } from '../../lib/productsStore';
import { processVideoFile, optimizeThumbnailImage } from '../../lib/imageUtils';

interface VideoFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (video: PromoVideo) => void;
  videoToEdit?: PromoVideo | null;
  products?: Product[];
}

export const VideoFormModal: React.FC<VideoFormModalProps> = ({
  isOpen,
  onClose,
  onSave,
  videoToEdit,
  products = [],
}) => {
  const isEditing = Boolean(videoToEdit);

  const DEFAULT_THUMB =
    'https://images.unsplash.com/photo-1555421689-491a97ff2040?w=800&q=80';

  const [videoSourceMode, setVideoSourceMode] = useState<'upload' | 'url'>(
    videoToEdit?.videoUrl?.startsWith('data:video') ? 'upload' : 'url'
  );

  const [title, setTitle] = useState(videoToEdit?.title || '');
  const [description, setDescription] = useState(videoToEdit?.description || '');
  const [badge, setBadge] = useState(videoToEdit?.badge || '');
  const [videoUrl, setVideoUrl] = useState(videoToEdit?.videoUrl || '');
  const [thumbnailUrl, setThumbnailUrl] = useState(
    videoToEdit?.thumbnailUrl || DEFAULT_THUMB
  );
  const [category, setCategory] = useState<ProductCategory | ''>(videoToEdit?.category || '');
  const [productId, setProductId] = useState<string>(videoToEdit?.productId || '');
  const [isActive, setIsActive] = useState(videoToEdit?.isActive ?? true);

  // Estados de processamento e feedback de upload
  const [isProcessingVideo, setIsProcessingVideo] = useState(false);
  const [videoFileInfo, setVideoFileInfo] = useState<{
    name: string;
    sizeMb: number;
  } | null>(
    videoToEdit?.videoUrl?.startsWith('data:video')
      ? { name: 'Vídeo Carregado', sizeMb: 1.2 }
      : null
  );
  const [isProcessingThumbnail, setIsProcessingThumbnail] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const videoFileInputRef = useRef<HTMLInputElement>(null);
  const thumbnailFileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    setVideoSourceMode(videoToEdit?.videoUrl?.startsWith('data:video') ? 'upload' : 'url');
    setTitle(videoToEdit?.title || '');
    setDescription(videoToEdit?.description || '');
    setBadge(videoToEdit?.badge || '');
    setVideoUrl(videoToEdit?.videoUrl || '');
    setThumbnailUrl(videoToEdit?.thumbnailUrl || DEFAULT_THUMB);
    setCategory(videoToEdit?.category || '');
    setProductId(videoToEdit?.productId || '');
    setIsActive(videoToEdit?.isActive ?? true);
    setVideoFileInfo(
      videoToEdit?.videoUrl?.startsWith('data:video')
        ? { name: 'Vídeo Carregado', sizeMb: 1.2 }
        : null
    );
    setUploadError(null);
  }, [isOpen, videoToEdit]);

  if (!isOpen) return null;

  const mediaInfo = resolveVideoMedia(videoUrl);

  // Manipulador de upload de vídeo direto
  const handleVideoFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadError(null);
    setIsProcessingVideo(true);

    try {
      const result = await processVideoFile(file, 1.8);
      setVideoUrl(result.dataUrl);
      setVideoFileInfo({
        name: result.fileName,
        sizeMb: result.sizeMb,
      });

      // Se ainda não tiver título, sugere com base no nome do ficheiro
      if (!title.trim()) {
        const suggested = file.name
          .replace(/\.[^/.]+$/, '')
          .replace(/[_-]+/g, ' ')
          .replace(/\b\w/g, (l) => l.toUpperCase());
        setTitle(suggested);
      }
    } catch (err: unknown) {
      const errorMsg =
        err instanceof Error ? err.message : 'Falha ao processar o vídeo selecionado.';
      setUploadError(errorMsg);
    } finally {
      setIsProcessingVideo(false);
      if (e.target) e.target.value = '';
    }
  };

  // Manipulador de upload de capa (thumbnail)
  const handleThumbnailFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsProcessingThumbnail(true);
    setUploadError(null);

    try {
      const result = await optimizeThumbnailImage(file, 800, 0.82);
      setThumbnailUrl(result.dataUrl);
    } catch (err: unknown) {
      const errorMsg =
        err instanceof Error ? err.message : 'Falha ao processar a capa do vídeo.';
      setUploadError(errorMsg);
    } finally {
      setIsProcessingThumbnail(false);
      if (e.target) e.target.value = '';
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setUploadError('Informe o título do vídeo de demonstração.');
      return;
    }
    if (!videoUrl.trim()) {
      setUploadError('Faça o upload do vídeo ou informe um link válido.');
      return;
    }
    setUploadError(null);

    const video: PromoVideo = {
      id: videoToEdit?.id || `video-${Date.now()}`,
      title: title.trim(),
      description: description.trim() || undefined,
      videoUrl: videoUrl.trim(),
      thumbnailUrl: thumbnailUrl.trim() || undefined,
      badge: badge.trim() || undefined,
      category: category ? (category as ProductCategory) : undefined,
      productId: productId.trim() || undefined,
      isActive,
      createdAt: videoToEdit?.createdAt || new Date().toISOString(),
    };

    onSave(video);
    onClose();
  };

  return (
    <div
      id="video-form-modal-overlay"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        id="video-form-modal-container"
        className="w-full max-w-xl bg-white rounded-3xl shadow-2xl overflow-hidden border border-gray-100 flex flex-col max-h-[92vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-[#70375E] via-[#5D2C4E] to-[#451B38] text-white p-4 sm:p-5 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-white/15 flex items-center justify-center shadow-inner">
              <Video className="w-5 h-5 text-[#ECA172]" />
            </div>
            <div>
              <span className="text-[10px] font-black uppercase tracking-wider text-[#E27B88] bg-white/10 px-2 py-0.5 rounded-full inline-block">
                {isEditing ? 'Gestão de Vídeo' : 'Upload de Vídeo pelo Administrador'}
              </span>
              <h2 className="text-base sm:text-lg font-black text-white mt-0.5">
                {isEditing ? 'Actualizar Vídeo de Demonstração' : 'Subir Vídeo de Demonstração ou Apresentação'}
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
          {/* Mensagem de Erro (se houver) */}
          {uploadError && (
            <div className="p-3 bg-rose-50 border border-rose-200 rounded-2xl text-rose-700 text-xs flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{uploadError}</span>
            </div>
          )}

          {/* 1. SELEÇÃO DO MÉTODO DE VÍDEO (UPLOAD DIRETO OU LINK) */}
          <div className="space-y-2">
            <label className="font-black text-gray-800 flex items-center gap-1.5">
              <Video className="w-4 h-4 text-[#70375E]" />
              <span>Como deseja disponibilizar o vídeo? *</span>
            </label>

            <div className="grid grid-cols-2 gap-2 p-1 bg-gray-100 rounded-2xl">
              <button
                type="button"
                onClick={() => setVideoSourceMode('upload')}
                className={`py-2 px-3 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 transition ${
                  videoSourceMode === 'upload'
                    ? 'bg-white text-[#70375E] shadow-xs'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                <Upload className="w-3.5 h-3.5" />
                <span>Upload de Ficheiro (MP4)</span>
              </button>

              <button
                type="button"
                onClick={() => setVideoSourceMode('url')}
                className={`py-2 px-3 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 transition ${
                  videoSourceMode === 'url'
                    ? 'bg-white text-[#70375E] shadow-xs'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                <LinkIcon className="w-3.5 h-3.5" />
                <span>Link (Redes Sociais / YouTube)</span>
              </button>
            </div>

            {/* A) Upload Direto */}
            {videoSourceMode === 'upload' && (
              <div className="space-y-2">
                <input
                  ref={videoFileInputRef}
                  type="file"
                  accept="video/mp4,video/webm,video/quicktime,video/m4v"
                  className="hidden"
                  onChange={handleVideoFileChange}
                />

                <div
                  onClick={() => videoFileInputRef.current?.click()}
                  className="border-2 border-dashed border-[#70375E]/30 hover:border-[#70375E] rounded-2xl p-4 bg-[#FAF6F8] hover:bg-[#FAF0F5] transition cursor-pointer flex flex-col items-center justify-center text-center gap-2 group"
                >
                  <div className="w-12 h-12 rounded-2xl bg-white shadow-xs flex items-center justify-center text-[#70375E] group-hover:scale-110 transition">
                    <FileVideo className="w-6 h-6" />
                  </div>
                  <div>
                    <span className="font-bold text-gray-900 block text-xs sm:text-sm">
                      {isProcessingVideo
                        ? 'A processar vídeo do dispositivo...'
                        : 'Clique para selecionar vídeo curto do dispositivo (até 1.8MB)'}
                    </span>
                    <span className="text-[11px] text-gray-500 block mt-0.5">
                      Para vídeos mais longos com sincronização rápida no domínio, publique no YouTube, TikTok, Instagram ou Facebook e cole o link ao lado.
                    </span>
                  </div>

                  {videoFileInfo && !isProcessingVideo && (
                    <div className="mt-1 px-3 py-1 bg-emerald-100 text-emerald-800 rounded-lg text-[11px] font-bold flex items-center gap-1">
                      <Check className="w-3.5 h-3.5" />
                      <span>
                        Ficheiro pronto: {videoFileInfo.name} ({videoFileInfo.sizeMb}MB)
                      </span>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* B) Link URL (YouTube, TikTok, Instagram, Facebook, Vimeo, Google Drive, MP4) */}
            {videoSourceMode === 'url' && (
              <div className="space-y-1.5">
                <input
                  type="url"
                  required
                  value={videoUrl}
                  onChange={(e) => {
                    const newUrl = e.target.value;
                    setVideoUrl(newUrl);
                    setVideoFileInfo(null);
                    const ytThumb = getYouTubeThumbnail(newUrl);
                    if (
                      ytThumb &&
                      (!thumbnailUrl ||
                        thumbnailUrl.includes('unsplash.com') ||
                        thumbnailUrl.includes('img.youtube.com'))
                    ) {
                      setThumbnailUrl(ytThumb);
                    }
                  }}
                  placeholder="https://www.youtube.com/watch?v=... | https://www.tiktok.com/@.../video/... | https://www.instagram.com/reel/... | Facebook"
                  className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-[#70375E] focus:outline-none font-mono text-xs"
                />
                <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-gray-500">
                  <span>
                    Aceita links do <strong>YouTube</strong> (Normal, Shorts, Live), <strong>TikTok</strong>, <strong>Instagram Reels</strong>, <strong>Facebook</strong>, <strong>Vimeo</strong>, <strong>Google Drive</strong> e <strong>.mp4</strong>.
                  </span>
                  {videoUrl.trim() && mediaInfo.mode !== 'none' && (
                    <span className="px-2 py-0.5 rounded-full bg-[#FAF0F5] text-[#70375E] border border-[#70375E]/20 font-bold text-[10px]">
                      Detetado: {mediaInfo.platformLabel}
                    </span>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* PRÉ-VISUALIZAÇÃO DO REPRODUTOR DE VÍDEO */}
          {videoUrl.trim() && mediaInfo.mode !== 'none' && (
            <div className="space-y-1.5 pt-1">
              <div className="flex items-center justify-between gap-2">
                <span className="font-bold text-gray-800 flex items-center gap-1 text-xs">
                  <Play className="w-3.5 h-3.5 text-[#70375E]" />
                  <span>Pré-visualização do Reprodutor na Loja ({mediaInfo.platformLabel}):</span>
                </span>
                <a
                  href={mediaInfo.originalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[11px] font-bold text-[#70375E] hover:underline flex items-center gap-1"
                >
                  <span>Testar link</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
              <div className="relative aspect-video rounded-2xl overflow-hidden bg-black border border-gray-200 shadow-inner">
                {mediaInfo.mode === 'iframe' ? (
                  <iframe
                    src={mediaInfo.src}
                    title="Pré-visualização do Vídeo"
                    className="w-full h-full border-0"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                ) : mediaInfo.mode === 'video' ? (
                  <video
                    src={mediaInfo.src}
                    controls
                    poster={thumbnailUrl}
                    className="w-full h-full object-contain"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center gap-2 p-4 text-center text-white bg-neutral-900">
                    <span className="text-xs font-bold">{mediaInfo.platformLabel}</span>
                    <p className="text-[11px] text-gray-300 max-w-sm">
                      Este link abre diretamente na rede social para os clientes assistirem sem restrições. Recomendamos definir também uma imagem de capa abaixo.
                    </p>
                    <a
                      href={mediaInfo.originalUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-3.5 py-1.5 rounded-xl bg-[#70375E] text-white text-xs font-bold inline-flex items-center gap-1.5"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      <span>{mediaInfo.actionLabel}</span>
                    </a>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* 2. TÍTULO E DESCRIÇÃO */}
          <div className="space-y-1">
            <label className="font-bold text-gray-700">Título do Vídeo de Demonstração *</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Ex: Feedback de Clientes • Compras na Loja Sem Saída"
              className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-[#70375E] focus:outline-none font-bold"
            />
          </div>

          {/* Etiqueta / Destaque / Badge */}
          <div className="space-y-1">
            <div className="flex items-center justify-between">
              <label className="font-bold text-gray-700">Etiqueta de Destaque (Badge)</label>
              <span className="text-[11px] text-gray-500">Exibido na capa do vídeo</span>
            </div>
            <input
              type="text"
              value={badge}
              onChange={(e) => setBadge(e.target.value)}
              placeholder="Ex: Feedback dos Clientes, Ali • Embaixador Massa Ginga, Novidades da Loja"
              className="w-full px-3.5 py-2 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-[#70375E] focus:outline-none text-xs font-semibold"
            />
            <div className="flex flex-wrap gap-1.5 pt-1">
              {[
                'Feedback dos Clientes',
                'Ali • Embaixador Massa Ginga',
                'Novidades da Loja',
                'Cliente Satisfeito',
                'Demonstração Prática',
              ].map((suggestion) => (
                <button
                  key={suggestion}
                  type="button"
                  onClick={() => setBadge(suggestion)}
                  className="px-2.5 py-0.5 rounded-md text-[10px] font-bold bg-gray-100 hover:bg-[#70375E]/10 hover:text-[#70375E] text-gray-700 transition"
                >
                  + {suggestion}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1">
            <label className="font-bold text-gray-700">Descrição / Dicas de Apresentação</label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Explique os benefícios, depoimento do cliente ou informações do produto..."
              className="w-full px-3.5 py-2 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-[#70375E] focus:outline-none"
            />
          </div>

          {/* 3. CAPA / THUMBNAIL COM UPLOAD OU LINK */}
          <div className="space-y-2 pt-1 border-t border-gray-100">
            <div className="flex items-center justify-between">
              <label className="font-bold text-gray-700 flex items-center gap-1.5">
                <ImageIcon className="w-3.5 h-3.5 text-[#70375E]" />
                <span>Capa / Imagem de Apresentação (Thumbnail)</span>
              </label>
              <input
                ref={thumbnailFileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleThumbnailFileChange}
              />
              <button
                type="button"
                onClick={() => thumbnailFileInputRef.current?.click()}
                className="text-[11px] font-bold text-[#70375E] hover:underline flex items-center gap-1"
              >
                <Upload className="w-3 h-3" />
                <span>{isProcessingThumbnail ? 'A processar...' : 'Subir foto do telemóvel'}</span>
              </button>
            </div>

            <div className="flex gap-2 items-center">
              <input
                type="url"
                value={thumbnailUrl}
                onChange={(e) => setThumbnailUrl(e.target.value)}
                placeholder="https://images.unsplash.com/..."
                className="flex-1 px-3.5 py-2 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-[#70375E] focus:outline-none font-mono text-xs"
              />
              {thumbnailUrl && (
                <div className="w-12 h-10 rounded-lg overflow-hidden border border-gray-200 shrink-0 bg-gray-100">
                  <img
                    src={thumbnailUrl}
                    alt="Capa"
                    className="w-full h-full object-cover"
                  />
                </div>
              )}
            </div>
          </div>

          {/* 4. RELAÇÃO COM CATEGORIA OU PRODUTO ESPECÍFICO */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1 border-t border-gray-100">
            <div className="space-y-1">
              <label className="font-bold text-gray-700">Categoria do Vídeo</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as ProductCategory)}
                className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-[#70375E] focus:outline-none font-medium"
              >
                <option value="">Apresentação Geral da Loja</option>
                {CATEGORIES.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label className="font-bold text-gray-700">Vincular a um Artigo do Catálogo</label>
              <select
                value={productId}
                onChange={(e) => setProductId(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-[#70375E] focus:outline-none font-medium text-xs"
              >
                <option value="">Nenhum (Vídeo independente)</option>
                {products.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* 5. VISIBILIDADE */}
          <label className="flex items-center gap-2 p-3 bg-gray-50 rounded-2xl border border-gray-200 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={isActive}
              onChange={(e) => setIsActive(e.target.checked)}
              className="w-4 h-4 text-[#70375E] rounded"
            />
            <div>
              <span className="font-bold text-gray-800 block">Vídeo Activo e Disponível aos Clientes</span>
              <span className="text-[11px] text-gray-500">
                Aparecerá no carrossel de demonstrações da Página Inicial e na ficha do artigo.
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
              disabled={isProcessingVideo}
              className="px-5 py-2 bg-[#70375E] hover:bg-[#582749] text-white font-bold rounded-xl flex items-center gap-1.5 shadow-md active:scale-95 transition disabled:opacity-50"
            >
              <Check className="w-4 h-4" />
              <span>{isEditing ? 'Guardar Alterações' : 'Publicar Vídeo na Loja'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
