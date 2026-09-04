import React, { useState } from 'react';
import { X, Video, Check, Play } from 'lucide-react';
import { PromoVideo, ProductCategory } from '../../types';
import { CATEGORIES } from '../../data/catalog';
import { getEmbedVideoUrl } from '../../lib/productsStore';

interface VideoFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (video: PromoVideo) => void;
  videoToEdit?: PromoVideo | null;
}

export const VideoFormModal: React.FC<VideoFormModalProps> = ({
  isOpen,
  onClose,
  onSave,
  videoToEdit,
}) => {
  const isEditing = Boolean(videoToEdit);

  const [title, setTitle] = useState(videoToEdit?.title || '');
  const [description, setDescription] = useState(videoToEdit?.description || '');
  const [videoUrl, setVideoUrl] = useState(
    videoToEdit?.videoUrl || 'https://www.youtube.com/watch?v=dQw4w9WgXcQ'
  );
  const [thumbnailUrl, setThumbnailUrl] = useState(
    videoToEdit?.thumbnailUrl ||
      'https://images.unsplash.com/photo-1555421689-491a97ff2040?w=800&q=80'
  );
  const [category, setCategory] = useState<ProductCategory | ''>(videoToEdit?.category || '');
  const [isActive, setIsActive] = useState(videoToEdit?.isActive ?? true);

  if (!isOpen) return null;

  const embedUrl = getEmbedVideoUrl(videoUrl);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      alert('Informe o título do vídeo.');
      return;
    }
    if (!videoUrl.trim()) {
      alert('Informe o link do vídeo.');
      return;
    }

    const video: PromoVideo = {
      id: videoToEdit?.id || `video-${Date.now()}`,
      title: title.trim(),
      description: description.trim() || undefined,
      videoUrl: videoUrl.trim(),
      thumbnailUrl: thumbnailUrl.trim() || undefined,
      category: category ? (category as ProductCategory) : undefined,
      isActive,
      createdAt: videoToEdit?.createdAt || new Date().toISOString(),
    };

    onSave(video);
    onClose();
  };

  return (
    <div
      id="video-form-modal-overlay"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/75 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        id="video-form-modal-container"
        className="w-full max-w-lg bg-white rounded-3xl shadow-2xl overflow-hidden border border-gray-100 flex flex-col max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-[#70375E] to-[#451B38] text-white p-4 sm:p-5 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/15 flex items-center justify-center">
              <Video className="w-5 h-5 text-[#ECA172]" />
            </div>
            <div>
              <span className="text-[10px] font-black uppercase tracking-wider text-[#E27B88] bg-white/10 px-2 py-0.5 rounded-full">
                {isEditing ? 'Editar Vídeo' : 'Novo Vídeo da Loja'}
              </span>
              <h2 className="text-base sm:text-lg font-black text-white mt-0.5">
                {isEditing ? 'Actualizar Demonstração' : 'Adicionar Vídeo de Demonstração'}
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
            <label className="font-bold text-gray-700">Título do Vídeo *</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Ex: Como montar e usar a Batedeira Planetária 1000W"
              className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-[#70375E] focus:outline-none font-bold"
            />
          </div>

          <div className="space-y-1">
            <label className="font-bold text-gray-700">Link do Vídeo (YouTube, MP4, Reel) *</label>
            <input
              type="url"
              required
              value={videoUrl}
              onChange={(e) => setVideoUrl(e.target.value)}
              placeholder="https://www.youtube.com/watch?v=... ou link direto .mp4"
              className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-[#70375E] focus:outline-none font-mono text-xs"
            />
          </div>

          {/* Embed Preview */}
          {embedUrl && (
            <div className="space-y-1">
              <span className="font-bold text-gray-700 block">Pré-visualização do Vídeo:</span>
              <div className="relative aspect-video rounded-2xl overflow-hidden bg-black border border-gray-200">
                {embedUrl.includes('youtube.com/embed') ? (
                  <iframe
                    src={embedUrl}
                    title="Pré-visualização do Vídeo"
                    className="w-full h-full border-0"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                ) : (
                  <video src={embedUrl} controls className="w-full h-full object-contain" />
                )}
              </div>
            </div>
          )}

          <div className="space-y-1">
            <label className="font-bold text-gray-700">Capa / Imagem Miniatura (Thumbnail)</label>
            <input
              type="url"
              value={thumbnailUrl}
              onChange={(e) => setThumbnailUrl(e.target.value)}
              placeholder="https://images.unsplash.com/..."
              className="w-full px-3.5 py-2 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-[#70375E] focus:outline-none font-mono text-xs"
            />
          </div>

          <div className="space-y-1">
            <label className="font-bold text-gray-700">Descrição / Dicas do Vídeo</label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Explique o que os clientes vão aprender neste vídeo..."
              className="w-full px-3.5 py-2 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-[#70375E] focus:outline-none"
            />
          </div>

          <div className="space-y-1">
            <label className="font-bold text-gray-700">Categoria Relacionada</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as ProductCategory)}
              className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-[#70375E] focus:outline-none font-medium"
            >
              <option value="">Geral (Todos os produtos)</option>
              {CATEGORIES.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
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
            <span className="font-bold text-gray-800">Vídeo Activo e Disponível aos Clientes</span>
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
              <span>{isEditing ? 'Guardar Vídeo' : 'Publicar Vídeo'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
