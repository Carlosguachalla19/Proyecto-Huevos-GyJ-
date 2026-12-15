import React, { useState, useEffect } from 'react';
import { Order, OrderStatus } from '../types';
import { useApp } from '../context/AppContext';
import {
  X,
  Truck,
  Phone,
  Clock,
  MapPin,
  CheckCircle2,
  Package,
  ShieldCheck,
  ChevronRight,
  FileText,
  Egg,
  Sparkles
} from 'lucide-react';

interface LiveOrderTrackerModalProps {
  order: Order | null;
  onClose: () => void;
  onOpenReceipt: (order: Order) => void;
}

export const LiveOrderTrackerModal: React.FC<LiveOrderTrackerModalProps> = ({
  order,
  onClose,
  onOpenReceipt
}) => {
  const { orders } = useApp();
  const [currentStep, setCurrentStep] = useState<number>(order?.trackingStep || 2);
  const [simulatedMinutes, setSimulatedMinutes] = useState<number>(24);

  useEffect(() => {
    if (order) {
      setCurrentStep(order.trackingStep || 2);
    }
  }, [order]);

  // Simulated ETA decrease
  useEffect(() => {
    if (currentStep < 4) {
      const interval = setInterval(() => {
        setSimulatedMinutes(prev => (prev > 1 ? prev - 1 : 1));
      }, 4000);
      return () => clearInterval(interval);
    }
  }, [currentStep]);

  if (!order) return null;

  const steps = [
    { num: 1, title: 'Pedido Recibido', desc: 'Validado en el sistema de granja', icon: CheckCircle2 },
    { num: 2, title: 'Embalaje & Control', desc: 'Huevos clasificados y empacados', icon: Package },
    { num: 3, title: 'En Reparto Refrigerado', desc: 'Furgoneta en ruta hacia tu dirección', icon: Truck },
    { num: 4, title: 'Entregado a Satisfacción', desc: 'Revisado y conforme en tu puerta', icon: ShieldCheck }
  ];

  const handleSimulateNextStep = () => {
    if (currentStep < 4) {
      const next = currentStep + 1;
      setCurrentStep(next);
      order.trackingStep = next;
      if (next === 4) {
        order.status = 'entregado';
        order.estimatedDeliveryTime = 'Entregado con éxito';
      }
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div
        className="bg-white rounded-3xl max-w-2xl w-full max-h-[92vh] overflow-y-auto shadow-2xl border border-stone-100 flex flex-col"
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-5 sm:p-6 border-b border-stone-100 bg-stone-900 text-white flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2">
              <span className="bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-[10px] font-extrabold px-2.5 py-0.5 rounded-full flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                Rastreo GPS en Tiempo Real
              </span>
              <span className="text-stone-400 text-xs font-mono">{order.orderNumber}</span>
            </div>
            <h3 className="font-black text-lg sm:text-xl mt-1 text-white">
              {currentStep === 4 ? '¡Tu pedido ha sido entregado!' : 'Huevos Frescos en Camino a tu Domicilio'}
            </h3>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-xl text-stone-400 hover:text-white hover:bg-stone-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Live Map Radar Graphic */}
        <div className="relative h-48 bg-stone-950 p-4 overflow-hidden border-b border-stone-800 text-white flex flex-col justify-between">
          {/* Subtle grid pattern */}
          <div className="absolute inset-0 opacity-20 bg-[radial-gradient(#eab308_1px,transparent_1px)] [background-size:18px_18px]" />

          <div className="relative z-10 flex items-center justify-between text-xs">
            <span className="bg-black/60 backdrop-blur-md px-2.5 py-1 rounded-lg text-emerald-400 font-bold flex items-center gap-1.5 border border-emerald-500/30">
              <Clock className="w-3.5 h-3.5" />
              {currentStep === 4 ? 'Entrega Completada' : `Tiempo estimado: ${simulatedMinutes} minutos`}
            </span>
            <span className="text-[11px] text-stone-400 bg-black/40 px-2 py-0.5 rounded-md font-mono">
              Sensor Térmico: 12°C Óptimo
            </span>
          </div>

          {/* Animated courier track */}
          <div className="relative z-10 my-auto px-4">
            <div className="flex items-center justify-between relative">
              <div className="text-center">
                <div className="w-9 h-9 rounded-full bg-amber-500 text-stone-950 flex items-center justify-center font-bold text-sm shadow-lg shadow-amber-500/50">
                  <Egg className="w-5 h-5" />
                </div>
                <span className="text-[10px] text-stone-300 font-bold block mt-1">Granja</span>
              </div>

              {/* Progress bar line */}
              <div className="flex-1 mx-4 h-1.5 bg-stone-800 rounded-full relative overflow-hidden">
                <div
                  className="bg-gradient-to-r from-amber-500 to-emerald-400 h-full transition-all duration-700 rounded-full"
                  style={{ width: `${(currentStep / 4) * 100}%` }}
                />
              </div>

              <div className="text-center">
                <div className={`w-9 h-9 rounded-full flex items-center justify-center font-bold text-sm shadow-lg transition-colors ${
                  currentStep === 4
                    ? 'bg-emerald-500 text-white shadow-emerald-500/50'
                    : 'bg-stone-800 text-stone-400 border border-stone-700'
                }`}>
                  <MapPin className="w-5 h-5" />
                </div>
                <span className="text-[10px] text-stone-300 font-bold block mt-1">Tu Casa</span>
              </div>
            </div>
          </div>

          <div className="relative z-10 flex items-center justify-between text-[11px] text-stone-400 pt-1 border-t border-stone-800/80">
            <span>Ruta: {order.zoneName}</span>
            <span className="text-emerald-400 font-semibold">{order.deliverySlot}</span>
          </div>
        </div>

        {/* Courier Driver Card */}
        {order.courierName && currentStep < 4 && (
          <div className="p-4 bg-amber-50/70 border-b border-amber-100 flex items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl bg-amber-600 text-white flex items-center justify-center font-bold text-sm shadow-sm">
                <Truck className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[10px] uppercase font-bold text-amber-800">
                  Conductor Asignado
                </span>
                <div className="font-extrabold text-stone-900 text-sm">
                  {order.courierName}
                </div>
                <div className="text-[11px] text-stone-500">
                  {order.courierVehicle}
                </div>
              </div>
            </div>

            <a
              href={`tel:${order.courierPhone}`}
              className="px-3 py-2 rounded-xl bg-white border border-amber-200 text-amber-900 font-bold flex items-center gap-1.5 hover:bg-amber-100/60 shadow-xs"
            >
              <Phone className="w-3.5 h-3.5 text-amber-600" />
              <span>Llamar Chofer</span>
            </a>
          </div>
        )}

        {/* Tracking 4-Steps Visual List */}
        <div className="p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-bold text-stone-400 uppercase tracking-wider">
              Estado de la Preparación
            </h4>
            {currentStep < 4 && (
              <button
                onClick={handleSimulateNextStep}
                className="text-xs font-bold text-amber-700 hover:text-amber-800 bg-amber-100/70 hover:bg-amber-100 px-3 py-1.5 rounded-xl transition-colors flex items-center gap-1"
              >
                <span>Avanzar Simulación</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <div className="space-y-3">
            {steps.map(s => {
              const Icon = s.icon;
              const isDone = currentStep >= s.num;
              const isCurrent = currentStep === s.num;

              return (
                <div
                  key={s.num}
                  className={`p-3.5 rounded-2xl border transition-all flex items-center gap-3.5 ${
                    isCurrent
                      ? 'border-amber-500 bg-amber-50/70 shadow-sm'
                      : isDone
                      ? 'border-emerald-200 bg-emerald-50/30 text-stone-800'
                      : 'border-stone-100 bg-stone-50/50 text-stone-400'
                  }`}
                >
                  <div className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${
                    isDone
                      ? 'bg-emerald-600 text-white'
                      : 'bg-stone-200 text-stone-500'
                  }`}>
                    <Icon className="w-4 h-4" />
                  </div>

                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <span className={`text-xs font-bold ${isCurrent ? 'text-stone-900' : isDone ? 'text-emerald-900' : 'text-stone-400'}`}>
                        {s.title}
                      </span>
                      {isDone && (
                        <span className="text-[10px] font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full">
                          ✓ Completado
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-stone-500 mt-0.5">{s.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Delivery Destination & Notes */}
          <div className="p-4 bg-stone-50 rounded-2xl border border-stone-200/80 text-xs space-y-2">
            <div className="flex items-start gap-2">
              <MapPin className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              <div>
                <span className="font-bold text-stone-900">Destino de Entrega:</span>
                <div className="text-stone-700">{order.deliveryAddress}</div>
              </div>
            </div>
            {order.notes && (
              <div className="text-stone-500 text-[11px] pl-6 italic">
                Indicaciones: "{order.notes}"
              </div>
            )}
          </div>

          {/* Products inside order summary */}
          <div>
            <h4 className="text-xs font-bold text-stone-400 uppercase tracking-wider mb-2">
              Productos en este despacho ({order.items.length})
            </h4>
            <div className="divide-y divide-stone-100 border border-stone-200 rounded-2xl overflow-hidden bg-white text-xs">
              {order.items.map(item => (
                <div key={item.id} className="p-3 flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <img
                      src={item.product.image}
                      alt={item.product.name}
                      className="w-9 h-9 rounded-lg object-cover"
                    />
                    <div>
                      <div className="font-bold text-stone-900">
                        {item.quantity}x {item.selectedTier.name}
                      </div>
                      <div className="text-[10px] text-stone-500">
                        {item.totalEggs} huevos • {item.product.name.split('-')[0]}
                      </div>
                    </div>
                  </div>
                  <div className="font-black text-stone-900">
                    Bs. {item.subtotal.toFixed(2)}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 sm:p-5 border-t border-stone-100 bg-stone-50 flex items-center justify-between">
          <button
            onClick={() => onOpenReceipt(order)}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-stone-200 bg-white hover:bg-stone-100 text-stone-800 text-xs font-bold transition-colors"
          >
            <FileText className="w-4 h-4 text-amber-600" />
            <span>Ver Recibo Digital</span>
          </button>

          <button
            onClick={onClose}
            className="px-6 py-2.5 rounded-xl bg-stone-900 hover:bg-stone-800 text-white text-xs font-bold transition-colors"
          >
            Cerrar Rastreo
          </button>
        </div>
      </div>
    </div>
  );
};
