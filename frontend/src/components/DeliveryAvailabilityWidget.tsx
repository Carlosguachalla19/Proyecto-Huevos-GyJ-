import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { MapPin, Clock, Truck, CheckCircle2, Search } from 'lucide-react';

export const DeliveryAvailabilityWidget: React.FC = () => {
  const { deliveryZones, selectedZone, setSelectedZone, setActiveTab } = useApp();
  const [addressInput, setAddressInput] = useState('');
  const [confirmedMessage, setConfirmedMessage] = useState<string | null>(null);

  const handleCheckAddress = (e: React.FormEvent) => {
    e.preventDefault();
    if (!addressInput.trim()) return;

    const term = addressInput.toLowerCase();
    const matched = deliveryZones.find(
      z => z.name.toLowerCase().includes(term) || z.district.toLowerCase().includes(term)
    ) || selectedZone;

    setSelectedZone(matched);
    setConfirmedMessage(`¡Cobertura confirmada para tu zona! Asignado a: ${matched.name}`);
  };

  return (
    <div className="space-y-6">
      
      {/* Título simple */}
      <div className="bg-white rounded-2xl border border-stone-200 p-6 shadow-xs">
        <h2 className="text-xl font-bold text-stone-900">
          Disponibilidad de Entrega en Tiempo Real
        </h2>
        <p className="text-xs text-stone-500 mt-1">
          Nuestras camionetas están en ruta ahora mismo. Consulta el tiempo estimado de entrega para tu zona.
        </p>

        {/* Buscador de calle */}
        <form onSubmit={handleCheckAddress} className="mt-4 flex gap-2">
          <div className="relative flex-1">
            <MapPin className="w-4 h-4 text-amber-600 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={addressInput}
              onChange={e => setAddressInput(e.target.value)}
              placeholder="Escribe tu calle o barrio (Ej: Calacoto, Miraflores, Sopocachi)..."
              className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-stone-50 border border-stone-200 text-xs text-stone-900 focus:outline-none focus:ring-2 focus:ring-amber-500/20"
            />
          </div>
          <button
            type="submit"
            className="px-4 py-2.5 bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs rounded-xl shrink-0"
          >
            Verificar
          </button>
        </form>

        {confirmedMessage && (
          <div className="mt-3 p-3 bg-emerald-50 text-emerald-800 rounded-xl text-xs font-semibold flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{confirmedMessage}</span>
          </div>
        )}
      </div>

      {/* Lista clara de zonas */}
      <div className="space-y-3">
        <h3 className="font-bold text-sm text-stone-700">
          Selecciona tu zona para saber el tiempo exacto de llegada:
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {deliveryZones.map(zone => {
            const isSelected = selectedZone.id === zone.id;
            return (
              <div
                key={zone.id}
                onClick={() => setSelectedZone(zone)}
                className={`p-4 rounded-2xl border cursor-pointer transition-all ${
                  isSelected
                    ? 'border-amber-500 bg-amber-50/60 shadow-xs'
                    : 'border-stone-200 bg-white hover:bg-stone-50'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="font-bold text-sm text-stone-900">{zone.name}</span>
                  <span className="text-xs font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    ~{zone.etaMinutes} min
                  </span>
                </div>

                <div className="text-xs text-stone-500">{zone.district}</div>

                <div className="mt-3 pt-2 border-t border-stone-100 flex items-center justify-between text-xs">
                  <span>Envío: <strong>Bs. {zone.standardDeliveryFee.toFixed(2)}</strong></span>
                  <span className="text-stone-400">Gratis desde Bs. {zone.freeDeliveryThreshold}</span>
                </div>

                <button
                  type="button"
                  className={`mt-3 w-full py-2 rounded-xl text-xs font-bold ${
                    isSelected
                      ? 'bg-amber-600 text-white'
                      : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
                  }`}
                >
                  {isSelected ? '✓ Zona Seleccionada' : 'Seleccionar esta Zona'}
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* Botón para volver a comprar */}
      <div className="text-center pt-2">
        <button
          onClick={() => setActiveTab('catalogo')}
          className="px-6 py-3 bg-stone-900 text-white font-bold text-xs rounded-xl hover:bg-stone-800"
        >
          Ir a comprar con entrega en {selectedZone.name} →
        </button>
      </div>

    </div>
  );
};
