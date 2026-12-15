import React from 'react';
import { useApp } from '../context/AppContext';
import {
  TrendingDown,
  Layers,
  CheckCircle2,
  ShoppingCart,
  Sparkles,
  ShieldCheck,
  Building2,
  Egg
} from 'lucide-react';

export const PriceComparisonTable: React.FC = () => {
  const { products, addToCart, setActiveTab } = useApp();

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-gradient-to-br from-stone-900 via-stone-800 to-amber-950 text-white rounded-3xl p-6 sm:p-8 relative overflow-hidden shadow-xl">
        <div className="absolute right-0 top-0 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
        
        <div className="relative max-w-3xl space-y-3">
          <div className="inline-flex items-center gap-2 bg-amber-500/20 text-amber-300 border border-amber-500/30 px-3 py-1 rounded-full text-xs font-bold">
            <TrendingDown className="w-4 h-4" />
            Transparencia de Precios Garantizada
          </div>
          <h2 className="text-2xl sm:text-3xl font-black tracking-tight leading-tight">
            Tabla Comparativa de Precios: Menor vs Mayor
          </h2>
          <p className="text-sm text-stone-300 leading-relaxed">
            Compara cuánto cuesta cada huevo comprando por docena o maple (al menor) frente a cajas de distribución de 180 o 360 unidades (al por mayor). Descuentos de hasta 25% directo de granja.
          </p>

          <div className="pt-2 flex flex-wrap items-center gap-4 text-xs text-stone-300">
            <span className="flex items-center gap-1.5 font-medium">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" /> Sin intermediarios
            </span>
            <span className="flex items-center gap-1.5 font-medium">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" /> Entrega refrigerada certificada
            </span>
            <span className="flex items-center gap-1.5 font-medium">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" /> Facturación con crédito fiscal B2B
            </span>
          </div>
        </div>
      </div>

      {/* Comparison Grid / Table */}
      <div className="bg-white rounded-3xl border border-stone-200 shadow-sm overflow-hidden">
        <div className="p-4 sm:p-6 border-b border-stone-100 flex items-center justify-between">
          <div>
            <h3 className="font-bold text-stone-900 text-lg">
              Precios Vigentes en Granja (Actualizados Hoy)
            </h3>
            <p className="text-xs text-stone-500">
              Todos los precios en Bolivianos (Bs.) con IVA incluido
            </p>
          </div>
        </div>

        {/* Responsive Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-stone-50 text-stone-500 font-bold uppercase tracking-wider text-[10px] border-b border-stone-100">
              <tr>
                <th className="py-3.5 px-4 sm:px-6">Variedad de Huevo</th>
                <th className="py-3.5 px-4 bg-amber-50/50 text-amber-900">
                  <div className="flex items-center gap-1">
                    <Egg className="w-3.5 h-3.5 text-amber-600" />
                    <span>Precio al Menor</span>
                  </div>
                </th>
                <th className="py-3.5 px-4 bg-emerald-50/50 text-emerald-900">
                  <div className="flex items-center gap-1">
                    <Building2 className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Precio Mayorista</span>
                  </div>
                </th>
                <th className="py-3.5 px-4 text-center">Ahorro %</th>
                <th className="py-3.5 px-4 text-right">Ahorro por Caja Master</th>
                <th className="py-3.5 px-4 text-right">Comprar Rápido</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {products.map(prod => {
                const retailTier = prod.retailOptions[prod.retailOptions.length - 1] || prod.retailOptions[0];
                const wholesaleTier = prod.wholesaleOptions[prod.wholesaleOptions.length - 1] || prod.wholesaleOptions[0];

                const retailEggPrice = prod.retailOptions[0].unitPricePerEgg;
                const wholesaleEggPrice = wholesaleTier.unitPricePerEgg;
                const percentSaved = Math.round(((retailEggPrice - wholesaleEggPrice) / retailEggPrice) * 100);
                const moneySavedPerMasterBox = (retailEggPrice * wholesaleTier.eggCount - wholesaleTier.price).toFixed(2);

                return (
                  <tr key={prod.id} className="hover:bg-stone-50/80 transition-colors">
                    {/* Product Name & Specs */}
                    <td className="py-4 px-4 sm:px-6">
                      <div className="flex items-center gap-3">
                        <img
                          src={prod.image}
                          alt={prod.name}
                          className="w-12 h-12 rounded-xl object-cover shrink-0 border border-stone-100 shadow-xs"
                        />
                        <div>
                          <div className="font-bold text-stone-900 text-sm">
                            {prod.name.split('-')[0]}
                          </div>
                          <div className="text-[11px] text-stone-500">
                            {prod.weightClass} • {prod.freshnessGuarantee}
                          </div>
                        </div>
                      </div>
                    </td>

                    {/* Retail Prices */}
                    <td className="py-4 px-4 bg-amber-50/20">
                      <div className="space-y-1">
                        {prod.retailOptions.map(t => (
                          <div key={t.id} className="flex items-center justify-between gap-2">
                            <span className="text-stone-600 text-[11px]">{t.name}:</span>
                            <div className="text-right">
                              <span className="font-bold text-stone-900">Bs. {t.price.toFixed(2)}</span>
                              <span className="text-[10px] text-stone-400 block font-normal">
                                (Bs. {t.unitPricePerEgg.toFixed(2)} / u)
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </td>

                    {/* Wholesale Prices */}
                    <td className="py-4 px-4 bg-emerald-50/20">
                      <div className="space-y-1">
                        {prod.wholesaleOptions.map(t => (
                          <div key={t.id} className="flex items-center justify-between gap-2">
                            <span className="text-emerald-900 font-medium text-[11px]">{t.name}:</span>
                            <div className="text-right">
                              <span className="font-extrabold text-emerald-800">Bs. {t.price.toFixed(2)}</span>
                              <span className="text-[10px] text-emerald-600 block font-bold">
                                (Bs. {t.unitPricePerEgg.toFixed(2)} / u)
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </td>

                    {/* Percent Saved */}
                    <td className="py-4 px-4 text-center">
                      <span className="inline-block bg-emerald-100 text-emerald-800 font-extrabold px-2.5 py-1 rounded-full text-xs">
                        -{percentSaved}%
                      </span>
                    </td>

                    {/* Money Saved */}
                    <td className="py-4 px-4 text-right">
                      <div className="font-black text-emerald-700 text-sm">
                        Bs. {moneySavedPerMasterBox}
                      </div>
                      <div className="text-[10px] text-stone-400">
                        en caja {wholesaleTier.eggCount} uds
                      </div>
                    </td>

                    {/* Buy button */}
                    <td className="py-4 px-4 text-right">
                      <div className="flex flex-col items-end gap-1.5">
                        <button
                          onClick={() => addToCart(prod, retailTier, 'menor', 1)}
                          className="px-2.5 py-1 bg-amber-50 hover:bg-amber-100 text-amber-900 font-bold rounded-lg text-[11px] transition-colors"
                        >
                          + {retailTier.name.split('(')[0]}
                        </button>
                        <button
                          onClick={() => addToCart(prod, wholesaleTier, 'mayor', 1)}
                          className="px-2.5 py-1 bg-emerald-700 hover:bg-emerald-800 text-white font-bold rounded-lg text-[11px] transition-colors shadow-xs"
                        >
                          + {wholesaleTier.name.split('(')[0]} Mayor
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Benefits breakdown */}
        <div className="p-4 sm:p-6 bg-stone-50 border-t border-stone-100 grid grid-cols-1 md:grid-cols-3 gap-4 text-xs text-stone-600">
          <div className="flex items-start gap-3 bg-white p-3.5 rounded-2xl border border-stone-200">
            <Egg className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            <div>
              <div className="font-bold text-stone-900">¿Eres comprador particular?</div>
              <p className="mt-0.5 text-stone-500">
                Lleva desde 1 docena o 1 maple con entrega en menos de 45 minutos a la puerta de tu hogar.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3 bg-white p-3.5 rounded-2xl border border-stone-200">
            <Building2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
            <div>
              <div className="font-bold text-stone-900">¿Negocio, Panadería o Restaurante?</div>
              <p className="mt-0.5 text-stone-500">
                Precios B2B desde 1 caja de 180 huevos. Factura computarizada y entrega con programación fija semanal.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3 bg-white p-3.5 rounded-2xl border border-stone-200">
            <Sparkles className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
            <div>
              <div className="font-bold text-stone-900">Programa Puntos Granja</div>
              <p className="mt-0.5 text-stone-500">
                Acumula puntos con cada compra canjeables por descuentos directos en tus siguientes pedidos.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
