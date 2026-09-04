import React from 'react';
import { MapPin, Clock } from 'lucide-react';
import { DeliveryZone } from '../types';
import { formatKwanza } from '../config/storeConfig';
import { getStoredDeliveryZones } from '../lib/productsStore';

interface DeliveryZoneSelectorProps {
  selectedZone: DeliveryZone;
  onSelectZone: (zone: DeliveryZone) => void;
  zones?: DeliveryZone[];
}

export const DeliveryZoneSelector: React.FC<DeliveryZoneSelectorProps> = ({
  selectedZone,
  onSelectZone,
  zones,
}) => {
  const activeZones = (zones || getStoredDeliveryZones()).filter(
    (z) => z.status !== 'INATIVO'
  );

  return (
    <div id="delivery-zone-selector" className="space-y-2">
      <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider">
        Selecione a Zona de Entrega em Luanda
      </label>

      <div className="relative">
        <select
          id="delivery-zone-dropdown"
          value={selectedZone.id}
          onChange={(e) => {
            const found = activeZones.find((z) => z.id === e.target.value);
            if (found) onSelectZone(found);
          }}
          className="w-full pl-10 pr-10 py-2.5 bg-white border border-gray-300 rounded-xl text-sm font-semibold text-gray-800 focus:outline-none focus:ring-2 focus:ring-[#70375E] focus:border-transparent appearance-none shadow-xs"
        >
          {activeZones.map((zone) => (
            <option key={zone.id} value={zone.id}>
              {zone.name} — {formatKwanza(zone.fee)} ({zone.estimatedTime})
            </option>
          ))}
        </select>
        <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-[#70375E]">
          <MapPin className="w-4 h-4" />
        </div>
      </div>

      {/* Selected zone details badge */}
      <div className="flex items-center justify-between text-xs px-3 py-2 bg-[#FAF6F8] rounded-xl border border-[#F2E8ED] text-gray-700">
        <div className="flex items-center gap-1.5">
          <Clock className="w-3.5 h-3.5 text-[#70375E]" />
          <span>Prazo estimado: <strong className="text-gray-900">{selectedZone.estimatedTime}</strong></span>
        </div>
        <div>
          <span>Taxa: <strong className="text-[#70375E]">{formatKwanza(selectedZone.fee)}</strong></span>
        </div>
      </div>
    </div>
  );
};
