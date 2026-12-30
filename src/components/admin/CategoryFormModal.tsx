import React, { useState } from 'react';
import { AlertCircle, Check, FolderPlus, X } from 'lucide-react';
import { CategoryInfo } from '../../types';
import {
  CATEGORY_ICON_OPTIONS,
  CategoryIcon,
  slugifyCategoryId,
} from '../CategoryIcon';

interface CategoryFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (category: CategoryInfo) => void;
  existingCategories: CategoryInfo[];
  categoryToEdit?: CategoryInfo | null;
}

export const CategoryFormModal: React.FC<CategoryFormModalProps> = ({
  isOpen,
  onClose,
  onSave,
  existingCategories,
  categoryToEdit,
}) => {
  const isEditing = Boolean(categoryToEdit);
  const [name, setName] = useState(categoryToEdit?.name || '');
  const [description, setDescription] = useState(categoryToEdit?.description || '');
  const [iconName, setIconName] = useState(categoryToEdit?.iconName || 'Package');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  if (!isOpen) return null;

  const computedSlug = isEditing && categoryToEdit ? categoryToEdit.id : slugifyCategoryId(name);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = name.trim();
    if (cleanName.length < 2) {
      setErrorMessage('O nome da categoria deve ter pelo menos 2 caracteres.');
      return;
    }
    if (cleanName.length > 60) {
      setErrorMessage('O nome da categoria deve ter no máximo 60 caracteres.');
      return;
    }
    if (!computedSlug) {
      setErrorMessage('Escolha um nome válido com letras ou números.');
      return;
    }

    if (!isEditing) {
      const duplicate = existingCategories.some((c) => c.id === computedSlug);
      if (duplicate) {
        setErrorMessage(`Já existe uma categoria com o identificador "${computedSlug}". Escolha outro nome.`);
        return;
      }
    }

    setErrorMessage(null);
    const saved: CategoryInfo = {
      id: computedSlug,
      name: cleanName,
      description: description.trim().slice(0, 180) || `Artigos selecionados de ${cleanName} na Ali Sem Saída`,
      iconName,
      itemCount: categoryToEdit?.itemCount ?? 0,
      isCustom: categoryToEdit ? Boolean(categoryToEdit.isCustom) : true,
    };

    onSave(saved);
    onClose();
  };

  return (
    <div
      id="category-form-modal-overlay"
      className="fixed inset-0 z-[60] flex items-center justify-center p-3 sm:p-4 bg-black/75 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        id="category-form-modal-container"
        className="w-full max-w-lg bg-white rounded-3xl shadow-2xl overflow-hidden border border-gray-100 flex flex-col max-h-[92vh]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="bg-gradient-to-r from-[#8F0A4F] via-[#C20E6D] to-[#6E063C] text-white p-4 sm:p-5 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-white/15 flex items-center justify-center shadow-inner border border-white/20">
              <FolderPlus className="w-5 h-5 text-white" />
            </div>
            <div>
              <span className="text-[10px] font-black uppercase tracking-wider text-white/90 bg-white/15 px-2 py-0.5 rounded-full inline-block">
                Gestão de Categorias
              </span>
              <h2 className="text-base sm:text-lg font-black text-white mt-0.5">
                {isEditing ? 'Editar Categoria' : 'Criar Nova Categoria'}
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-full bg-white/15 hover:bg-white/25 transition text-white"
            aria-label="Fechar janela"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="overflow-y-auto p-4 sm:p-5 space-y-4 text-xs sm:text-sm">
          {errorMessage && (
            <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl flex items-start gap-2 text-rose-800 text-xs font-semibold">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" />
              <span>{errorMessage}</span>
            </div>
          )}

          {/* Pré-visualização */}
          <div className="bg-[#FAF6F8] border border-[#9E0B55]/15 rounded-2xl p-3.5 flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-[#9E0B55] text-white flex items-center justify-center shrink-0 shadow-xs">
              <CategoryIcon name={iconName} className="w-6 h-6" />
            </div>
            <div className="min-w-0">
              <p className="text-[10px] font-black uppercase tracking-wider text-[#9E0B55]">
                Pré-visualização na Loja
              </p>
              <p className="font-black text-gray-900 text-sm truncate">
                {name.trim() || 'Nome da Nova Categoria'}
              </p>
              <p className="text-[11px] text-gray-600 truncate">
                {description.trim() || 'Descrição curta do departamento'}
              </p>
            </div>
          </div>

          <div className="space-y-1">
            <label className="font-bold text-gray-800 block">Nome da Categoria *</label>
            <input
              type="text"
              required
              maxLength={60}
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (errorMessage) setErrorMessage(null);
              }}
              placeholder="Ex: Perfumaria & Beleza, Brinquedos, Ferramentas..."
              className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-[#9E0B55] focus:outline-none font-bold"
            />
            {computedSlug && (
              <p className="text-[11px] text-gray-500">
                Link na loja: <span className="font-mono font-semibold text-[#9E0B55]">/categoria/{computedSlug}</span>
              </p>
            )}
          </div>

          <div className="space-y-1">
            <label className="font-bold text-gray-800 block">Descrição Curta</label>
            <textarea
              rows={2}
              maxLength={180}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Ex: Perfumes importados, cremes hidratantes e maquilhagem original em Luanda"
              className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-[#9E0B55] focus:outline-none resize-none"
            />
          </div>

          <div className="space-y-2">
            <label className="font-bold text-gray-800 block">Escolha o Ícone</label>
            <div className="grid grid-cols-6 gap-2">
              {CATEGORY_ICON_OPTIONS.map((option) => {
                const isSelected = iconName === option.name;
                return (
                  <button
                    key={option.name}
                    type="button"
                    onClick={() => setIconName(option.name)}
                    title={option.label}
                    className={`h-11 rounded-xl border flex items-center justify-center transition ${
                      isSelected
                        ? 'bg-[#9E0B55] text-white border-[#9E0B55] shadow-xs scale-105'
                        : 'bg-gray-50 text-gray-600 border-gray-200 hover:border-[#9E0B55]/50 hover:text-[#9E0B55]'
                    }`}
                  >
                    <CategoryIcon name={option.name} className="w-5 h-5" />
                  </button>
                );
              })}
            </div>
          </div>

          <div className="pt-3 border-t border-gray-200 flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold rounded-xl transition"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-5 py-2 bg-[#9E0B55] hover:bg-[#820946] text-white font-bold rounded-xl flex items-center gap-1.5 shadow-md active:scale-95 transition"
            >
              <Check className="w-4 h-4" />
              <span>{isEditing ? 'Guardar Alterações' : 'Criar Categoria'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
