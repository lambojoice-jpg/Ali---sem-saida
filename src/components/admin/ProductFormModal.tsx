import React, { useState } from 'react';
import {
  X,
  Plus,
  Trash2,
  Package,
  DollarSign,
  Image as ImageIcon,
  Video,
  ListChecks,
  Check,
  AlertCircle,
  Wrench,
  BookOpen,
  Sparkles,
  Play,
} from 'lucide-react';
import { CategoryInfo, Product, ProductCategory, ProductStatus, TroubleshootingTip } from '../../types';
import { CATEGORIES } from '../../data/catalog';
import { formatKwanza } from '../../config/storeConfig';
import { resolveVideoMedia } from '../../lib/productsStore';

interface ProductFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (product: Product) => void;
  productToEdit?: Product | null;
  categories?: CategoryInfo[];
  onQuickCreateCategory?: () => void;
}

export const ProductFormModal: React.FC<ProductFormModalProps> = ({
  isOpen,
  onClose,
  onSave,
  productToEdit,
  categories,
  onQuickCreateCategory,
}) => {
  const isEditing = Boolean(productToEdit);
  const availableCategories = categories && categories.length > 0 ? categories : CATEGORIES;

  // Form State
  const [sku, setSku] = useState(productToEdit?.sku || `SS-${Math.floor(1000 + Math.random() * 9000)}`);
  const [name, setName] = useState(productToEdit?.name || '');
  const [category, setCategory] = useState<ProductCategory>(
    productToEdit?.category || 'eletrodomesticos'
  );
  const [originalPrice, setOriginalPrice] = useState<number>(
    productToEdit?.originalPrice || 25000
  );
  const [currentPrice, setCurrentPrice] = useState<number>(
    productToEdit?.currentPrice || 19900
  );
  const [stock, setStock] = useState<number>(productToEdit?.stock || 20);
  const [status, setStatus] = useState<ProductStatus>(productToEdit?.status || 'ATIVO');
  const [description, setDescription] = useState(productToEdit?.description || '');

  // Imagens
  const [mainImage, setMainImage] = useState(
    productToEdit?.mainImage ||
      'https://images.unsplash.com/photo-1556911220-e15b29be8c8f?w=800&q=80'
  );
  const [galleryImages, setGalleryImages] = useState<string[]>(
    productToEdit?.gallery || [
      'https://images.unsplash.com/photo-1556911220-e15b29be8c8f?w=800&q=80',
    ]
  );
  const [newGalleryUrl, setNewGalleryUrl] = useState('');

  // Vídeo
  const [videoUrl, setVideoUrl] = useState(productToEdit?.videoUrl || '');

  // Características
  const [featuresText, setFeaturesText] = useState(
    productToEdit?.features.join('\n') ||
      'Garantia oficial e assistência técnica em Luanda\nVoltagem compatível 220V com tomada padrão angolana\nAlta durabilidade com acabamento reforçado'
  );

  // Modo de uso
  const [usageGuideText, setUsageGuideText] = useState(
    productToEdit?.usageGuide?.join('\n') ||
      'Verifique a voltagem (220V) e remova as embalagens de proteção\nPosicione em superfície plana, limpa e arejada\nLigue ao interruptor ou prepare os materiais antes do primeiro uso'
  );

  // Resolução de problemas
  const [troubleshooting, setTroubleshooting] = useState<TroubleshootingTip[]>(
    productToEdit?.troubleshootingTips || [
      {
        problem: 'Aparelho não liga ao conectar na tomada',
        solution: 'Verifique se a tomada de 220V tem corrente ou teste com outro cabo de extensão.',
      },
    ]
  );
  const [newProb, setNewProb] = useState('');
  const [newSol, setNewSol] = useState('');

  // Flags
  const [isPromo, setIsPromo] = useState(productToEdit?.isPromo ?? true);
  const [isFeatured, setIsFeatured] = useState(productToEdit?.isFeatured ?? true);
  const [isPopular, setIsPopular] = useState(productToEdit?.isPopular ?? false);
  const [formError, setFormError] = useState<string | null>(null);

  if (!isOpen) return null;

  // Cálculo automático do desconto
  const calculatedDiscount =
    originalPrice > currentPrice
      ? Math.round(((originalPrice - currentPrice) / originalPrice) * 100)
      : 0;

  const handleAddGalleryImage = () => {
    if (!newGalleryUrl.trim()) return;
    setGalleryImages([...galleryImages, newGalleryUrl.trim()]);
    setNewGalleryUrl('');
  };

  const handleRemoveGalleryImage = (index: number) => {
    setGalleryImages(galleryImages.filter((_, i) => i !== index));
  };

  const handleAddTroubleshooting = () => {
    if (!newProb.trim() || !newSol.trim()) return;
    setTroubleshooting([
      ...troubleshooting,
      { problem: newProb.trim(), solution: newSol.trim() },
    ]);
    setNewProb('');
    setNewSol('');
  };

  const handleRemoveTroubleshooting = (index: number) => {
    setTroubleshooting(troubleshooting.filter((_, i) => i !== index));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!name.trim()) {
      setFormError('Por favor informe o nome do produto.');
      return;
    }

    if (!mainImage.trim()) {
      setFormError('Por favor informe o link ou upload da imagem principal.');
      return;
    }

    const features = featuresText
      .split('\n')
      .map((f) => f.trim())
      .filter((f) => f.length > 0);

    const usageGuide = usageGuideText
      .split('\n')
      .map((u) => u.trim())
      .filter((u) => u.length > 0);

    const slug =
      name
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)+/g, '') || 'produto';

    const cleanGallery = galleryImages.map((img) => img.trim()).filter(Boolean);

    const finalProduct: Product = {
      id: productToEdit?.id || `prod-${slug}-${Date.now().toString().slice(-4)}`,
      sku: sku.trim(),
      name: name.trim(),
      slug,
      description: description.trim() || name.trim(),
      category,
      originalPrice: Number(originalPrice),
      currentPrice: Number(currentPrice),
      discountPercentage: calculatedDiscount > 0 ? calculatedDiscount : undefined,
      stock: Number(stock),
      status,
      mainImage: mainImage.trim(),
      gallery: cleanGallery.length > 0 ? cleanGallery : [mainImage.trim()],
      features: features.length > 0 ? features : ['Produto com qualidade garantida Sem Saída'],
      usageGuide: usageGuide.length > 0 ? usageGuide : undefined,
      troubleshootingTips: troubleshooting.length > 0 ? troubleshooting : undefined,
      videoUrl: videoUrl.trim() || undefined,
      isPromo: isPromo || calculatedDiscount > 0,
      isFeatured,
      isPopular,
      createdAt: productToEdit?.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    onSave(finalProduct);
    onClose();
  };

  return (
    <div
      id="product-form-modal-overlay"
      className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-black/75 backdrop-blur-xs overflow-y-auto"
      onClick={onClose}
    >
      <div
        id="product-form-modal-container"
        className="w-full max-w-3xl bg-white rounded-3xl shadow-2xl overflow-hidden border border-gray-100 my-4 max-h-[92vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-[#70375E] via-[#5F2B4E] to-[#451B38] text-white p-4 sm:p-5 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/15 border border-white/20 flex items-center justify-center">
              <Package className="w-5 h-5 text-[#ECA172]" />
            </div>
            <div>
              <span className="text-[10px] font-black uppercase tracking-wider text-[#E27B88] bg-white/10 px-2 py-0.5 rounded-full">
                {isEditing ? 'Editar Produto' : 'Novo Produto'}
              </span>
              <h2 className="text-base sm:text-lg font-black text-white mt-0.5">
                {isEditing ? `Modificar: ${productToEdit.name}` : 'Cadastrar Artigo no Catálogo'}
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

        {/* Scrollable Form Body */}
        <form onSubmit={handleSubmit} className="p-4 sm:p-6 overflow-y-auto space-y-6 flex-1 text-xs sm:text-sm">
          {/* 1. Informações Básicas */}
          <div className="space-y-3">
            <h3 className="font-black text-gray-900 text-xs sm:text-sm uppercase tracking-wider text-[#70375E] flex items-center gap-1.5 border-b pb-1">
              <Package className="w-4 h-4" />
              <span>Identificação do Produto</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="sm:col-span-2 space-y-1">
                <label className="font-bold text-gray-700">Nome do Produto *</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Ex: Fritadeira Sem Óleo Air Fryer 6.5L Digital"
                  className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-[#70375E] focus:outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-gray-700">Código SKU</label>
                <input
                  type="text"
                  value={sku}
                  onChange={(e) => setSku(e.target.value)}
                  placeholder="SS-1001"
                  className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-[#70375E] focus:outline-none font-mono"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <label className="font-bold text-gray-700">Categoria da Loja *</label>
                  {onQuickCreateCategory && (
                    <button
                      type="button"
                      onClick={onQuickCreateCategory}
                      className="text-[11px] font-black text-[#9E0B55] hover:underline flex items-center gap-0.5"
                    >
                      <Plus className="w-3 h-3" />
                      <span>Nova Categoria</span>
                    </button>
                  )}
                </div>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as ProductCategory)}
                  className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-[#9E0B55] focus:outline-none font-medium"
                >
                  {availableCategories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="font-bold text-gray-700">Estado de Disponibilidade</label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as ProductStatus)}
                  className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-[#70375E] focus:outline-none font-bold"
                >
                  <option value="ATIVO">ATIVO (Disponível para Compra)</option>
                  <option value="ESGOTADO">ESGOTADO (Sem stock momentâneo)</option>
                  <option value="INATIVO">INATIVO (Oculto aos clientes)</option>
                </select>
              </div>
            </div>

            <div className="space-y-1">
              <label className="font-bold text-gray-700">Descrição Comercial do Produto</label>
              <textarea
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Descreva os principais benefícios, capacidade, uso e acabamento do artigo..."
                className="w-full px-3.5 py-2 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-[#70375E] focus:outline-none"
              />
            </div>
          </div>

          {/* 2. Preços e Stock */}
          <div className="space-y-3">
            <h3 className="font-black text-gray-900 text-xs sm:text-sm uppercase tracking-wider text-[#70375E] flex items-center gap-1.5 border-b pb-1">
              <DollarSign className="w-4 h-4" />
              <span>Preços em Kwanzas (Kz) &amp; Stock</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="space-y-1">
                <label className="font-bold text-gray-700">Preço Normal (Kz) *</label>
                <input
                  type="number"
                  required
                  min={0}
                  step={50}
                  value={originalPrice}
                  onChange={(e) => setOriginalPrice(Number(e.target.value))}
                  className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-[#70375E] focus:outline-none font-bold"
                />
                <span className="text-[10px] text-gray-600">
                  Formatado: {formatKwanza(originalPrice)}
                </span>
              </div>

              <div className="space-y-1">
                <label className="font-bold text-gray-700 text-[#70375E]">
                  Preço Actual / Promocional (Kz) *
                </label>
                <input
                  type="number"
                  required
                  min={0}
                  step={50}
                  value={currentPrice}
                  onChange={(e) => setCurrentPrice(Number(e.target.value))}
                  className="w-full px-3.5 py-2.5 bg-[#FAF6F8] border border-[#70375E]/30 rounded-xl focus:bg-white focus:ring-2 focus:ring-[#70375E] focus:outline-none font-black text-[#70375E]"
                />
                <span className="text-[10px] text-[#70375E] font-bold">
                  Formatado: {formatKwanza(currentPrice)}
                </span>
              </div>

              <div className="space-y-1">
                <label className="font-bold text-gray-700">Quantidade em Stock</label>
                <input
                  type="number"
                  min={0}
                  value={stock}
                  onChange={(e) => setStock(Number(e.target.value))}
                  className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-[#70375E] focus:outline-none font-bold"
                />
                <span className="text-[10px] text-gray-600">
                  {stock > 0 ? `${stock} unidades em stock` : 'Sem stock'}
                </span>
              </div>
            </div>

            {calculatedDiscount > 0 && (
              <div className="p-2.5 bg-rose-50 border border-rose-200 rounded-xl text-rose-800 text-xs flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-rose-600" />
                <span>
                  <strong>Desconto Automático:</strong> -{calculatedDiscount}% de poupança (
                  {formatKwanza(originalPrice - currentPrice)} a menos para o cliente).
                </span>
              </div>
            )}
          </div>

          {/* 3. Fotos & Galeria */}
          <div className="space-y-3">
            <h3 className="font-black text-gray-900 text-xs sm:text-sm uppercase tracking-wider text-[#70375E] flex items-center gap-1.5 border-b pb-1">
              <ImageIcon className="w-4 h-4" />
              <span>Fotografias do Artigo</span>
            </h3>

            <div className="space-y-2">
              <label className="font-bold text-gray-700">Link da Imagem Principal (URL) *</label>
              <div className="flex gap-2">
                <input
                  type="url"
                  required
                  value={mainImage}
                  onChange={(e) => setMainImage(e.target.value)}
                  placeholder="https://images.unsplash.com/..."
                  className="flex-1 px-3.5 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-[#70375E] focus:outline-none font-mono text-xs"
                />
              </div>

              {mainImage && (
                <div className="flex items-center gap-3 p-2 bg-gray-50 rounded-2xl border border-gray-200">
                  <img
                    src={mainImage}
                    alt="Pré-visualização"
                    className="w-16 h-16 rounded-xl object-cover border border-gray-300 bg-white"
                    onError={(e) => {
                      (e.currentTarget as HTMLImageElement).src =
                        'https://images.unsplash.com/photo-1556911220-e15b29be8c8f?w=800&q=80';
                    }}
                  />
                  <div className="text-xs text-gray-600">
                    <span className="font-bold text-gray-800 block">Pré-visualização da Capa</span>
                    <span>Esta imagem aparecerá em primeiro lugar nos cartões da loja.</span>
                  </div>
                </div>
              )}
            </div>

            {/* Galeria de Fotos Adicionais */}
            <div className="space-y-2 pt-2">
              <label className="font-bold text-gray-700 block">Galeria de Fotos Adicionais</label>
              <div className="flex gap-2">
                <input
                  type="url"
                  value={newGalleryUrl}
                  onChange={(e) => setNewGalleryUrl(e.target.value)}
                  placeholder="Cole aqui o link de outra fotografia..."
                  className="flex-1 px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-[#70375E] focus:outline-none font-mono text-xs"
                />
                <button
                  type="button"
                  onClick={handleAddGalleryImage}
                  className="px-3 py-2 bg-[#70375E] text-white rounded-xl font-bold text-xs hover:bg-[#582749] flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Adicionar Foto</span>
                </button>
              </div>

              <div className="flex flex-wrap gap-2 pt-1">
                {galleryImages.map((img, idx) => (
                  <div key={idx} className="relative group w-20 h-20 rounded-xl border border-gray-300 overflow-hidden bg-gray-100">
                    <img src={img} alt={`Foto ${idx + 1}`} className="w-full h-full object-cover" />
                    <button
                      type="button"
                      onClick={() => handleRemoveGalleryImage(idx)}
                      className="absolute top-1 right-1 p-1 bg-red-600/90 hover:bg-red-700 text-white rounded-full transition opacity-90 group-hover:opacity-100"
                      title="Remover foto"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* 4. Vídeo de Utilização & Demonstração */}
          <div className="space-y-3 bg-[#FAF6F8] p-4 rounded-2xl border border-[#F2E8ED]">
            <div className="flex items-center justify-between">
              <h3 className="font-black text-gray-900 text-xs sm:text-sm uppercase tracking-wider text-[#70375E] flex items-center gap-1.5">
                <Video className="w-4 h-4 text-emerald-600" />
                <span>Vídeo de Utilização &amp; Demonstração (Opcional)</span>
              </h3>
              {videoUrl.trim() && (
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 flex items-center gap-1">
                  <Check className="w-3 h-3" />
                  Vídeo Activo
                </span>
              )}
            </div>

            <p className="text-xs text-gray-600">
              Se desejar, adicione aqui o link de um vídeo mostrando o <strong>modo de utilização</strong>, montagem, funcionamento e cuidados deste artigo. Os clientes poderão assistir diretamente na loja!
            </p>

            <div className="space-y-1.5">
              <label className="font-bold text-gray-700 text-xs flex items-center justify-between">
                <span>Link do Vídeo (YouTube, TikTok, Instagram, Facebook, Vimeo ou MP4)</span>
                {videoUrl && (
                  <button
                    type="button"
                    onClick={() => setVideoUrl('')}
                    className="text-[11px] text-rose-600 hover:underline font-semibold"
                  >
                    Remover vídeo
                  </button>
                )}
              </label>
              <input
                type="url"
                value={videoUrl}
                onChange={(e) => setVideoUrl(e.target.value)}
                placeholder="Ex: https://www.youtube.com/watch?v=... | https://www.tiktok.com/@.../video/... | https://www.instagram.com/reel/..."
                className="w-full px-3.5 py-2.5 bg-white border border-gray-300 rounded-xl focus:bg-white focus:ring-2 focus:ring-[#70375E] focus:outline-none font-mono text-xs"
              />
            </div>

            {/* Live Video Preview in Admin Form */}
            {videoUrl.trim() ? (() => {
              const previewMedia = resolveVideoMedia(videoUrl);
              return (
                <div className="space-y-2 pt-2">
                  <div className="flex items-center justify-between gap-2 text-xs font-bold text-gray-800">
                    <div className="flex items-center gap-1.5">
                      <Play className="w-3.5 h-3.5 text-[#70375E]" />
                      <span>Pré-visualização do Vídeo na Loja:</span>
                    </div>
                    <span className="px-2 py-0.5 rounded-full bg-[#FAF0F5] text-[#70375E] border border-[#70375E]/20 text-[10px] font-bold">
                      {previewMedia.platformLabel}
                    </span>
                  </div>
                  <div className="aspect-video w-full rounded-2xl overflow-hidden bg-black border border-gray-300 shadow-inner">
                    {previewMedia.mode === 'iframe' ? (
                      <iframe
                        src={previewMedia.src}
                        title="Pré-visualização de Utilização"
                        className="w-full h-full border-0"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                      />
                    ) : previewMedia.mode === 'video' ? (
                      <video
                        src={previewMedia.src}
                        controls
                        className="w-full h-full object-contain"
                      />
                    ) : (
                      <div className="w-full h-full flex flex-col items-center justify-center p-4 text-center text-white gap-2 bg-neutral-900">
                        <span className="text-xs font-bold">{previewMedia.platformLabel}</span>
                        <a
                          href={previewMedia.originalUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-3 py-1.5 rounded-xl bg-[#70375E] text-white text-xs font-bold"
                        >
                          {previewMedia.actionLabel}
                        </a>
                      </div>
                    )}
                  </div>
                  <p className="text-[11px] text-gray-500">
                    Este reprodutor aparecerá automaticamente na aba <strong>&quot;Vídeo de Uso&quot;</strong> na página do artigo.
                  </p>
                </div>
              );
            })() : (
              <div className="text-[11px] text-gray-500 bg-white/70 p-2.5 rounded-xl border border-gray-200/80 flex items-center gap-2">
                <span className="p-1 rounded-md bg-emerald-50 text-emerald-700 font-bold shrink-0">Dica:</span>
                <span>Pode colar links do YouTube, YouTube Shorts, TikTok, Instagram Reels, Facebook, Vimeo, Google Drive ou ficheiros .mp4.</span>
              </div>
            )}
          </div>

          {/* 5. Características & Modo de Uso */}
          <div className="space-y-3">
            <h3 className="font-black text-gray-900 text-xs sm:text-sm uppercase tracking-wider text-[#70375E] flex items-center gap-1.5 border-b pb-1">
              <BookOpen className="w-4 h-4" />
              <span>Características &amp; Guia de Utilização</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="font-bold text-gray-700 flex items-center gap-1">
                  <ListChecks className="w-3.5 h-3.5 text-[#70375E]" />
                  <span>Características (1 por linha)</span>
                </label>
                <textarea
                  rows={4}
                  value={featuresText}
                  onChange={(e) => setFeaturesText(e.target.value)}
                  placeholder="Garantia oficial&#10;Voltagem 220V&#10;Aço inoxidável"
                  className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-[#70375E] focus:outline-none font-mono text-xs"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-gray-700 flex items-center gap-1">
                  <Wrench className="w-3.5 h-3.5 text-[#70375E]" />
                  <span>Modo de Utilização (Passo a passo, 1 por linha)</span>
                </label>
                <textarea
                  rows={4}
                  value={usageGuideText}
                  onChange={(e) => setUsageGuideText(e.target.value)}
                  placeholder="Passo 1: Retire as películas&#10;Passo 2: Ligue à tomada de 220V&#10;Passo 3: Regule a temperatura"
                  className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-[#70375E] focus:outline-none font-mono text-xs"
                />
              </div>
            </div>
          </div>

          {/* 6. Resolução de Problemas Comuns */}
          <div className="space-y-3">
            <h3 className="font-black text-gray-900 text-xs sm:text-sm uppercase tracking-wider text-[#70375E] flex items-center gap-1.5 border-b pb-1">
              <AlertCircle className="w-4 h-4" />
              <span>Resolução de Problemas Frequentes</span>
            </h3>

            <div className="p-3 bg-gray-50 rounded-2xl border border-gray-200 space-y-2">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <input
                  type="text"
                  value={newProb}
                  onChange={(e) => setNewProb(e.target.value)}
                  placeholder="Problema / Sintoma (ex: Luz não acende)"
                  className="px-3 py-1.5 bg-white border border-gray-200 rounded-lg text-xs focus:ring-1 focus:ring-[#70375E]"
                />
                <input
                  type="text"
                  value={newSol}
                  onChange={(e) => setNewSol(e.target.value)}
                  placeholder="Solução recomendada (ex: Pressionar botão reset)"
                  className="px-3 py-1.5 bg-white border border-gray-200 rounded-lg text-xs focus:ring-1 focus:ring-[#70375E]"
                />
              </div>
              <button
                type="button"
                onClick={handleAddTroubleshooting}
                className="px-3 py-1.5 bg-gray-800 text-white rounded-lg text-xs font-bold hover:bg-black flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Adicionar Dica de Suporte</span>
              </button>
            </div>

            {troubleshooting.length > 0 && (
              <div className="space-y-1.5">
                {troubleshooting.map((t, idx) => (
                  <div key={idx} className="flex items-start justify-between p-2.5 bg-white border border-gray-200 rounded-xl text-xs gap-2">
                    <div>
                      <strong className="text-red-700 block">Problema: {t.problem}</strong>
                      <span className="text-gray-700">Solução: {t.solution}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRemoveTroubleshooting(idx)}
                      className="text-red-500 hover:text-red-700 p-1"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* 7. Destaques e Promoções */}
          <div className="p-4 bg-gray-50 rounded-2xl border border-gray-200 flex flex-wrap gap-4 items-center">
            <label className="flex items-center gap-2 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={isPromo}
                onChange={(e) => setIsPromo(e.target.checked)}
                className="w-4 h-4 text-[#70375E] rounded focus:ring-[#70375E]"
              />
              <span className="font-bold text-gray-800">Selo de Promoção</span>
            </label>

            <label className="flex items-center gap-2 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={isFeatured}
                onChange={(e) => setIsFeatured(e.target.checked)}
                className="w-4 h-4 text-[#70375E] rounded focus:ring-[#70375E]"
              />
              <span className="font-bold text-gray-800">Destaque na Página Principal</span>
            </label>

            <label className="flex items-center gap-2 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={isPopular}
                onChange={(e) => setIsPopular(e.target.checked)}
                className="w-4 h-4 text-[#70375E] rounded focus:ring-[#70375E]"
              />
              <span className="font-bold text-gray-800">Mais Vendido / Popular</span>
            </label>
          </div>

          {/* Footer Actions */}
          <div className="pt-3 border-t border-gray-200 flex flex-col sm:flex-row gap-2 justify-end">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold transition"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-6 py-2.5 rounded-xl bg-[#70375E] hover:bg-[#582749] active:scale-95 text-white font-bold transition shadow-md flex items-center justify-center gap-2"
            >
              <Check className="w-4 h-4" />
              <span>{isEditing ? 'Guardar Alterações' : 'Publicar Produto'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
