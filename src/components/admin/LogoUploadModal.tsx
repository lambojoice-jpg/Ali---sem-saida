import React, { useState, useRef, useEffect } from 'react';
import {
  X,
  UploadCloud,
  Image as ImageIcon,
  CheckCircle2,
  RefreshCw,
  AlertCircle,
  Sparkles,
  Link,
  ShieldCheck,
  Eye,
} from 'lucide-react';
import { BrandLogo } from '../BrandLogo';
import { optimizeLogoImage, ProcessedImageResult } from '../../lib/imageUtils';
import { getStoredLogo } from '../../lib/productsStore';

interface LogoUploadModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSaveLogo: (logoDataUrl: string) => void;
  onResetToDefault: () => void;
}

export const LogoUploadModal: React.FC<LogoUploadModalProps> = ({
  isOpen,
  onClose,
  onSaveLogo,
  onResetToDefault,
}) => {
  const [activeTab, setActiveTab] = useState<'upload' | 'url'>('upload');
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [imageUrlInput, setImageUrlInput] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [fileDetails, setFileDetails] = useState<ProcessedImageResult | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [hasCustomStored, setHasCustomStored] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      const stored = getStoredLogo();
      setHasCustomStored(!!stored);
      setPreviewUrl(stored || null);
      setErrorMessage(null);
      setFileDetails(null);
      setImageUrlInput('');
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleFileProcess = async (file: File) => {
    if (!file) return;
    setErrorMessage(null);
    setIsProcessing(true);

    try {
      if (!file.type.startsWith('image/')) {
        throw new Error('Por favor, selecione um ficheiro de imagem válido (PNG, JPG, WebP ou SVG).');
      }

      if (file.size > 15 * 1024 * 1024) {
        throw new Error('O ficheiro é demasiado grande. Escolha uma imagem de até 15MB.');
      }

      const processed = await optimizeLogoImage(file, 512, 0.9);
      setPreviewUrl(processed.dataUrl);
      setFileDetails(processed);
    } catch (err: any) {
      setErrorMessage(err?.message || 'Erro ao processar imagem. Tente novamente com outro ficheiro.');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      handleFileProcess(file);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      handleFileProcess(file);
    }
  };

  const handleApplyUrl = () => {
    if (!imageUrlInput.trim()) {
      setErrorMessage('Insira uma URL de imagem válida.');
      return;
    }
    const cleanUrl = imageUrlInput.trim();
    setPreviewUrl(cleanUrl);
    setFileDetails({
      dataUrl: cleanUrl,
      sizeKb: 0,
      width: 0,
      height: 0,
      format: 'url',
    });
    setErrorMessage(null);
  };

  const handleSave = () => {
    if (!previewUrl) {
      setErrorMessage('Nenhum logotipo selecionado para guardar.');
      return;
    }
    onSaveLogo(previewUrl);
    onClose();
  };

  const handleReset = () => {
    const confirmed = window.confirm(
      'Tem a certeza que deseja repor o logotipo oficial original de fábrica da Sem Saída?'
    );
    if (confirmed) {
      onResetToDefault();
      setPreviewUrl(null);
      setFileDetails(null);
      setHasCustomStored(false);
      onClose();
    }
  };

  return (
    <div
      id="logo-upload-modal-backdrop"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/75 backdrop-blur-xs overflow-y-auto animate-fade-in"
      onClick={onClose}
    >
      <div
        id="logo-upload-modal-content"
        className="w-full max-w-xl bg-white rounded-3xl shadow-2xl border border-gray-100 overflow-hidden my-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="bg-gradient-to-r from-[#70375E] via-[#5D2C4E] to-[#451B38] text-white p-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-white/15 border border-white/20 flex items-center justify-center text-[#ECA172]">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[10px] font-black uppercase tracking-widest text-[#ECA172]">
                Identidade Visual
              </span>
              <h2 className="text-lg font-black text-white leading-tight">
                Atualizar Logotipo da Loja
              </h2>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition active:scale-95"
            title="Fechar"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-5 sm:p-6 space-y-5">
          {/* Method Tabs */}
          <div className="flex bg-gray-100 p-1 rounded-2xl gap-1 text-xs font-bold">
            <button
              type="button"
              onClick={() => setActiveTab('upload')}
              className={`flex-1 py-2 px-3 rounded-xl transition flex items-center justify-center gap-1.5 ${
                activeTab === 'upload'
                  ? 'bg-white text-[#70375E] shadow-xs'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <UploadCloud className="w-4 h-4" />
              <span>Upload do Telemóvel / PC</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('url')}
              className={`flex-1 py-2 px-3 rounded-xl transition flex items-center justify-center gap-1.5 ${
                activeTab === 'url'
                  ? 'bg-white text-[#70375E] shadow-xs'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <Link className="w-4 h-4" />
              <span>Link de Imagem (URL)</span>
            </button>
          </div>

          {/* Upload Method Form */}
          {activeTab === 'upload' && (
            <div
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              className={`border-2 border-dashed rounded-3xl p-6 sm:p-8 text-center cursor-pointer transition flex flex-col items-center justify-center gap-3 ${
                isDragging
                  ? 'border-[#70375E] bg-[#FAF6F8]'
                  : 'border-gray-200 hover:border-[#70375E]/50 hover:bg-gray-50'
              }`}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept="image/png,image/jpeg,image/jpg,image/webp,image/svg+xml"
                className="hidden"
                onChange={handleFileInputChange}
              />

              <div className="w-14 h-14 rounded-2xl bg-[#FAF6F8] text-[#70375E] flex items-center justify-center border border-[#70375E]/15 shadow-xs">
                {isProcessing ? (
                  <RefreshCw className="w-6 h-6 animate-spin text-[#70375E]" />
                ) : (
                  <UploadCloud className="w-7 h-7 text-[#70375E]" />
                )}
              </div>

              <div>
                <p className="font-bold text-gray-900 text-sm">
                  {isProcessing ? 'A otimizar imagem...' : 'Clique para selecionar foto ou arraste o ficheiro'}
                </p>
                <p className="text-xs text-gray-500 mt-1">
                  Formatos suportados: PNG, JPG, WebP ou SVG (máx. 15MB)
                </p>
                <p className="text-[11px] text-[#70375E] font-medium mt-0.5">
                  A imagem é otimizada automaticamente com alta resolução e baixo peso
                </p>
              </div>

              <button
                type="button"
                className="mt-1 px-4 py-2 bg-[#70375E] text-white text-xs font-bold rounded-xl shadow-xs pointer-events-none"
              >
                Escolher Ficheiro
              </button>
            </div>
          )}

          {/* URL Method Form */}
          {activeTab === 'url' && (
            <div className="space-y-3">
              <label className="text-xs font-bold text-gray-700 block">
                Endereço Web da Imagem do Logotipo:
              </label>
              <div className="flex gap-2">
                <input
                  type="url"
                  placeholder="https://exemplo.com/logo-sem-saida.png"
                  value={imageUrlInput}
                  onChange={(e) => setImageUrlInput(e.target.value)}
                  className="flex-1 px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-xs font-medium focus:outline-none focus:ring-2 focus:ring-[#70375E]"
                />
                <button
                  type="button"
                  onClick={handleApplyUrl}
                  className="px-4 py-2.5 bg-[#70375E] hover:bg-[#5D2C4E] text-white text-xs font-bold rounded-xl transition shrink-0"
                >
                  Carregar
                </button>
              </div>
              <p className="text-[11px] text-gray-500">
                Pode utilizar links do Google Imagens, Imgur, Supabase Storage ou outros servidores.
              </p>
            </div>
          )}

          {/* Error Message */}
          {errorMessage && (
            <div className="p-3 bg-rose-50 border border-rose-200 rounded-2xl flex items-center gap-2 text-xs text-rose-800 font-medium animate-fade-in">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          {/* Live Preview Section */}
          <div className="bg-gray-50 rounded-2xl p-4 border border-gray-100 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-xs font-bold text-gray-700">
                <Eye className="w-4 h-4 text-[#70375E]" />
                <span>Pré-visualização em Tempo Real na Loja</span>
              </div>
              {fileDetails && (
                <span className="text-[10px] font-mono bg-emerald-100 text-emerald-800 font-bold px-2 py-0.5 rounded-full">
                  {fileDetails.width}x{fileDetails.height}px ({fileDetails.sizeKb} KB)
                </span>
              )}
            </div>

            {/* Simulação do Cabeçalho Real */}
            <div className="bg-white p-3 rounded-xl border border-gray-200 shadow-xs flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <BrandLogo
                  overrideSrc={previewUrl}
                  size="lg"
                  shape="rounded"
                  withRing
                  withShadow
                />
                <div>
                  <div className="font-black text-sm text-[#70375E] leading-none">
                    SEM SAÍDA
                  </div>
                  <div className="text-[10px] text-[#E27B88] font-bold mt-0.5">
                    Ali Sem Saída • Luanda
                  </div>
                </div>
              </div>
              <span className="text-[10px] text-gray-400 font-medium">Exemplo no Cabeçalho</span>
            </div>

            {/* Variações de Fundo e Formato */}
            <div className="grid grid-cols-2 gap-3 pt-1">
              {/* Fundo Claro */}
              <div className="bg-white p-3 rounded-xl border border-gray-200 flex items-center justify-center gap-3">
                <BrandLogo overrideSrc={previewUrl} size="md" shape="rounded" />
                <BrandLogo overrideSrc={previewUrl} size="md" shape="circle" withRing />
                <span className="text-[10px] font-medium text-gray-500">Fundo Claro</span>
              </div>

              {/* Fundo Escuro / Roxo Marca */}
              <div className="bg-[#70375E] p-3 rounded-xl flex items-center justify-center gap-3 text-white">
                <BrandLogo overrideSrc={previewUrl} size="md" shape="rounded" />
                <BrandLogo overrideSrc={previewUrl} size="md" shape="circle" withRing />
                <span className="text-[10px] font-medium text-white/80">Fundo Escuro</span>
              </div>
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="p-4 sm:p-5 bg-gray-50 border-t border-gray-100 flex flex-wrap items-center justify-between gap-2.5">
          {hasCustomStored ? (
            <button
              type="button"
              onClick={handleReset}
              className="px-3.5 py-2 text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 rounded-xl text-xs font-bold transition flex items-center gap-1.5"
              title="Restaurar imagem padrão original"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Restaurar Padrão de Fábrica</span>
            </button>
          ) : (
            <div className="text-[11px] text-gray-500 flex items-center gap-1 font-medium">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
              <span>A usar logotipo oficial de fábrica</span>
            </div>
          )}

          <div className="flex items-center gap-2 ml-auto">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-white hover:bg-gray-100 text-gray-700 font-bold text-xs rounded-xl border border-gray-200 transition"
            >
              Cancelar
            </button>

            <button
              type="button"
              disabled={isProcessing || !previewUrl}
              onClick={handleSave}
              className="px-5 py-2 bg-[#70375E] hover:bg-[#5D2C4E] disabled:opacity-50 text-white font-black text-xs rounded-xl transition flex items-center gap-1.5 shadow-md active:scale-95"
            >
              <CheckCircle2 className="w-4 h-4 text-[#ECA172]" />
              <span>Guardar Logotipo na Loja</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
