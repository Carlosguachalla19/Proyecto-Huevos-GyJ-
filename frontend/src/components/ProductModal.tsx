import React from 'react';
import { Product } from '../types';
import { useApp } from '../context/AppContext';
import {
  X,
  ShieldCheck,
  Award,
  CheckCircle2,
  Package,
  Layers,
  Sparkles,
  Truck,
  Heart
} from 'lucide-react';

interface ProductModalProps {
  product: Product | null;
  onClose: () => void;
}

export const ProductModal: React.FC<ProductModalProps> = ({ product, onClose }) => {
  const { addToCart, activeMode } = useApp();

  if (!product) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div
        className="bg-white rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-stone-100 flex flex-col"
        onClick={e => e.stopPropagation()}
      >
        {/* Header with image */}
        <div className="relative aspect-16/9 w-full bg-stone-100 overflow-hidden">
          <img
            src={product.image}
            alt={product.name}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
          
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-2 rounded-full bg-black/50 hover:bg-black/80 text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="absolute bottom-4 left-4 right-4 text-white">
            <span className="bg-amber-500 text-stone-900 text-xs font-black px-2.5 py-1 rounded-md uppercase tracking-wider">
              {product.weightClass}
            </span>
            <h2 className="text-xl sm:text-2xl font-black mt-1 leading-tight">
              {product.name}
            </h2>
          </div>
        </div>

        {/* Content body */}
        <div className="p-6 space-y-6">
          {/* Description */}
          <div>
            <h4 className="text-xs font-bold text-stone-400 uppercase tracking-wider mb-1">
              Descripción & Características
            </h4>
            <p className="text-sm text-stone-700 leading-relaxed">
              {product.description}
            </p>
          </div>

          {/* Quick Specifications Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 bg-stone-50 p-4 rounded-2xl border border-stone-200/70 text-xs">
            <div>
              <div className="text-stone-400 font-medium">Origen de Granja</div>
              <div className="font-bold text-stone-800 mt-0.5">{product.origin}</div>
            </div>
            <div>
              <div className="text-stone-400 font-medium">Garantía Frescura</div>
              <div className="font-bold text-stone-800 mt-0.5">{product.freshnessGuarantee}</div>
            </div>
            <div>
              <div className="text-stone-400 font-medium">Calidad de Yema</div>
              <div className="font-bold text-stone-800 mt-0.5">{product.yolkColor}</div>
            </div>
            <div>
              <div className="text-stone-400 font-medium">Calibre / Peso</div>
              <div className="font-bold text-stone-800 mt-0.5">{product.weightClass}</div>
            </div>
            <div>
              <div className="text-stone-400 font-medium">Stock Almacén</div>
              <div className="font-bold text-emerald-700 mt-0.5">
                {product.stockMaples} maples disponibles
              </div>
            </div>
            <div>
              <div className="text-stone-400 font-medium">Control Sanitario</div>
              <div className="font-bold text-stone-800 mt-0.5">SENASAG / Certificado A</div>
            </div>
          </div>

          {/* Pricing Options Comparison */}
          <div>
            <h4 className="text-xs font-bold text-stone-400 uppercase tracking-wider mb-2">
              Presentaciones Disponibles (Menor y Mayor)
            </h4>

            <div className="space-y-2">
              <div className="text-[11px] font-bold text-amber-800 bg-amber-50 px-3 py-1 rounded-lg">
                Consumo Hogar & Menor:
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {product.retailOptions.map(tier => (
                  <div
                    key={tier.id}
                    className="border border-stone-200 p-3 rounded-xl flex items-center justify-between"
                  >
                    <div>
                      <div className="text-xs font-bold text-stone-800">{tier.name}</div>
                      <div className="text-[11px] text-stone-500">
                        Bs. {tier.unitPricePerEgg.toFixed(2)} por huevo
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-sm font-black text-stone-900">
                        Bs. {tier.price.toFixed(2)}
                      </div>
                      <button
                        onClick={() => {
                          addToCart(product, tier, 'menor', 1);
                          onClose();
                        }}
                        className="text-[11px] font-bold text-amber-700 hover:underline mt-0.5"
                      >
                        + Añadir
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <div className="text-[11px] font-bold text-emerald-800 bg-emerald-50 px-3 py-1 rounded-lg mt-3">
                Distribución y Mayoristas B2B:
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {product.wholesaleOptions.map(tier => (
                  <div
                    key={tier.id}
                    className="border border-emerald-200 bg-emerald-50/30 p-3 rounded-xl flex items-center justify-between"
                  >
                    <div>
                      <div className="text-xs font-bold text-stone-800 flex items-center gap-1.5">
                        <span>{tier.name}</span>
                        {tier.badge && (
                          <span className="bg-emerald-600 text-white text-[9px] px-1.5 py-0.2 rounded font-extrabold">
                            {tier.badge}
                          </span>
                        )}
                      </div>
                      <div className="text-[11px] text-emerald-700 font-semibold">
                        Bs. {tier.unitPricePerEgg.toFixed(2)} por huevo
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-sm font-black text-stone-900">
                        Bs. {tier.price.toFixed(2)}
                      </div>
                      <button
                        onClick={() => {
                          addToCart(product, tier, 'mayor', 1);
                          onClose();
                        }}
                        className="text-[11px] font-bold text-emerald-700 hover:underline mt-0.5"
                      >
                        + Añadir Mayor
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Delivery & Handling Guarantee */}
          <div className="flex items-start gap-3 bg-stone-50 p-3.5 rounded-2xl text-xs text-stone-600">
            <Truck className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            <div>
              <span className="font-bold text-stone-900">Garantía Cero Roturas:</span>
              <p className="mt-0.5 text-stone-500">
                Todos los huevos viajan en maples amortiguados y furgonetas refrigeradas con suspensión suave. Si algún huevo llega con fisura, lo reponemos inmediatamente sin costo.
              </p>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-stone-100 bg-stone-50 flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-xl text-xs font-bold bg-stone-900 hover:bg-stone-800 text-white"
          >
            Cerrar Ficha
          </button>
        </div>
      </div>
    </div>
  );
};
