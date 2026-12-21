import React, { useState } from 'react';
import { X, MapPin, Clock, DollarSign, Check, AlertCircle } from 'lucide-react';
import { DeliveryZone } from '../../types';
import { formatKwanza } from '../../config/storeConfig';

interface DeliveryZoneFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (zone: DeliveryZone) => void;
  zoneToEdit?: DeliveryZone | null;
}

export const DeliveryZoneFormModal: React.FC<DeliveryZoneFormModalProps> = ({
  isOpen,
  onClose,
  onSave,
  zoneToEdit,
}) => {
  const isEditing = Boolean(zoneToEdit);

  const [name, setName] = useState(zoneToEdit?.name || '');
  const [fee, setFee] = useState<number>(zoneToEdit?.fee || 3500);
  const [estimatedTime, setEstimatedTime] = useState(
    zoneToEdit?.estimatedTime || 'Mesmo dia (2 a 4h)'
  );
  const [status, setStatus] = useState<'ATIVO' | 'INATIVO'>(zoneToEdit?.status || 'ATIVO');
  const [formError, setFormError] = useState<string | null>(null);

  if (!isOpen) return null;

  const timeSuggestions = [
    '1 a 3 horas (Expresso)',
    '2 a 4 horas',
    'Mesmo dia (2 a 5h)',
    'Mesmo dia',
    '24 horas',
    '1 a 2 dias úteis',
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setFormError('Informe o nome da zona ou município de entrega.');
      return;
    }
    setFormError(null);

    const zoneId =
      zoneToEdit?.id ||
      name
        .trim()
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '') ||
      `zona-${Date.now()}`;

    const zone: DeliveryZone = {
      id: zoneId,
      name: name.trim(),
      fee: Math.max(0, fee),
      estimatedTime: estimatedTime.trim() || 'Mesmo dia',
      status,
    };

    onSave(zone);
    onClose();
  };

  return (
    <div
      id="delivery-zone-form-modal"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/70 backdrop-blur-xs overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg bg-white rounded-3xl shadow-2xl overflow-hidden border border-gray-100 my-8"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-[#70375E] text-white p-4 sm:p-5 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-white/10 flex items-center justify-center">
              <MapPin className="w-5 h-5 text-emerald-300" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-black tracking-tight">
                {isEditing ? 'Editar Zona de Entrega' : 'Nova Zona de Entrega (Luanda)'}
              </h2>
              <p className="text-xs text-white/80">
                Configure a localidade, taxa em Kwanzas e prazo estimado
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-full bg-white/10 hover:bg-white/20 text-white transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-4 sm:p-6 space-y-4 text-xs sm:text-sm">
          {formError && (
            <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl flex items-start gap-2 text-rose-800 text-xs font-semibold">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" />
              <span>{formError}</span>
            </div>
          )}
          {/* Nome da Zona */}
          <div className="space-y-1">
            <label className="font-bold text-gray-700 flex items-center gap-1.5">
              <MapPin className="w-4 h-4 text-[#70375E]" />
              <span>Nome da Zona / Município / Bairro *</span>
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ex: Talatona, Benfica, Cazenga, Cacuaco, Kilamba..."
              className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-[#70375E] focus:outline-none font-semibold text-gray-900"
            />
          </div>

          {/* Taxa de Entrega (Kz) */}
          <div className="space-y-1">
            <label className="font-bold text-gray-700 flex items-center gap-1.5">
              <DollarSign className="w-4 h-4 text-[#70375E]" />
              <span>Taxa de Entrega em Kwanzas (Kz) *</span>
            </label>
            <div className="relative">
              <input
                type="number"
                required
                min={0}
                step={100}
                value={fee}
                onChange={(e) => setFee(Number(e.target.value))}
                className="w-full px-3.5 py-2.5 bg-[#FAF6F8] border border-[#70375E]/30 rounded-xl focus:bg-white focus:ring-2 focus:ring-[#70375E] focus:outline-none font-black text-base text-[#70375E]"
              />
            </div>
            <div className="flex items-center justify-between text-[11px] text-gray-500 pt-0.5">
              <span>Valor formatado:</span>
              <strong className="text-xs text-[#70375E] font-black">{formatKwanza(fee)}</strong>
            </div>
          </div>

          {/* Prazo Estimado */}
          <div className="space-y-1.5">
            <label className="font-bold text-gray-700 flex items-center gap-1.5">
              <Clock className="w-4 h-4 text-[#70375E]" />
              <span>Prazo Estimado de Entrega *</span>
            </label>
            <input
              type="text"
              required
              value={estimatedTime}
              onChange={(e) => setEstimatedTime(e.target.value)}
              placeholder="Ex: 2 a 4 horas ou Mesmo dia"
              className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-[#70375E] focus:outline-none font-semibold"
            />
            {/* Sugestões rápidas */}
            <div className="flex flex-wrap gap-1.5 pt-1">
              {timeSuggestions.map((sug) => (
                <button
                  key={sug}
                  type="button"
                  onClick={() => setEstimatedTime(sug)}
                  className={`text-[10px] px-2 py-0.5 rounded-lg border transition ${
                    estimatedTime === sug
                      ? 'bg-[#70375E] text-white border-[#70375E]'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200 border-gray-200'
                  }`}
                >
                  {sug}
                </button>
              ))}
            </div>
          </div>

          {/* Estado (Ativo / Inativo) */}
          <div className="pt-2 border-t border-gray-100 flex items-center justify-between">
            <div>
              <span className="font-bold text-gray-800 block">Disponibilidade no Checkout</span>
              <span className="text-[11px] text-gray-500">
                Se inativo, a zona não aparecerá para seleção de entrega pelos clientes
              </span>
            </div>
            <button
              type="button"
              onClick={() => setStatus(status === 'ATIVO' ? 'INATIVO' : 'ATIVO')}
              className={`px-3 py-1.5 rounded-xl font-bold text-xs transition ${
                status === 'ATIVO'
                  ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                  : 'bg-gray-100 text-gray-500 border border-gray-300'
              }`}
            >
              {status === 'ATIVO' ? '✓ Activo' : '✕ Inactivo'}
            </button>
          </div>

          {/* Botões */}
          <div className="pt-4 flex items-center justify-end gap-2.5 border-t border-gray-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold rounded-xl transition"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-5 py-2 bg-[#70375E] hover:bg-[#582749] text-white font-bold rounded-xl shadow-md flex items-center gap-1.5 transition"
            >
              <Check className="w-4 h-4" />
              <span>{isEditing ? 'Guardar Alterações' : 'Cadastrar Zona'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
