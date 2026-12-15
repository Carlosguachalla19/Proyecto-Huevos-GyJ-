import React, { useState } from 'react';
import { Product, PriceTier } from '../types';
import { useApp } from '../context/AppContext';
import { Plus, Minus, ShoppingCart, Check, Info, Edit3 } from 'lucide-react';

interface ProductCardProps {
  product: Product;
  onOpenDetails: (product: Product) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product, onOpenDetails }) => {
  const { activeMode, addToCart, isAdmin, setEditingProduct } = useApp();

  const options = activeMode === 'mayor' ? product.wholesaleOptions : product.retailOptions;
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [justAdded, setJustAdded] = useState(false);

  const activeTier: PriceTier = options[selectedIndex] || options[0];

  const handleAdd = () => {
    addToCart(product, activeTier, activeMode, quantity);
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1000);
  };

  return (
    <div className="bg-white rounded-2xl border border-stone-200 overflow-hidden shadow-xs hover:shadow-md transition-shadow flex flex-col justify-between">
      
      {/* Imagen limpia */}
      <div className="relative aspect-16/10 w-full bg-stone-100 overflow-hidden">
        <img
          src={product.image}
          alt={product.name}
          className="w-full h-full object-cover"
          loading="lazy"
        />
        <div className="absolute top-2.5 left-2.5 bg-black/60 text-white text-[10px] font-bold px-2 py-0.5 rounded-md backdrop-blur-xs">
          {product.freshnessGuarantee}
        </div>

        {isAdmin && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setEditingProduct(product);
            }}
            className="absolute top-2.5 right-2.5 bg-stone-900/90 hover:bg-stone-900 text-amber-400 px-2.5 py-1 rounded-xl backdrop-blur-xs flex items-center gap-1.5 shadow-md border border-amber-400/40 text-xs font-bold transition-transform active:scale-95 z-10"
            title="Editar producto y precios"
          >
            <Edit3 className="w-3.5 h-3.5" />
            <span>Editar</span>
          </button>
        )}
      </div>

      {/* Contenido */}
      <div className="p-4 flex-1 flex flex-col justify-between">
        <div>
          <h3 className="font-bold text-stone-900 text-sm leading-snug">
            {product.name.split('-')[0]}
          </h3>
          <p className="text-xs text-stone-500 mt-1 line-clamp-2">
            {product.tagline}
          </p>

          {/* Opciones de presentación sencillas */}
          <div className="mt-3">
            <span className="text-[11px] font-bold text-stone-400 uppercase tracking-wider block mb-1">
              Presentación:
            </span>
            <div className="grid grid-cols-2 gap-1.5">
              {options.map((opt, idx) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setSelectedIndex(idx)}
                  className={`p-2 rounded-xl text-left border text-xs transition-all ${
                    selectedIndex === idx
                      ? 'border-amber-500 bg-amber-50 text-amber-950 font-bold'
                      : 'border-stone-200 hover:bg-stone-50 text-stone-700'
                  }`}
                >
                  <div className="truncate">{opt.name.split('(')[0]}</div>
                  <div className="text-[10px] text-stone-500 font-normal">
                    {opt.eggCount} huevos
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Precios y botón */}
        <div className="mt-4 pt-3 border-t border-stone-100">
          <div className="flex items-baseline justify-between mb-3">
            <div>
              <div className="text-xl font-black text-stone-900">
                Bs. {activeTier.price.toFixed(2)}
              </div>
              <div className="text-[11px] text-emerald-700 font-semibold">
                Bs. {activeTier.unitPricePerEgg.toFixed(2)} por huevo
              </div>
            </div>

            <button
              type="button"
              onClick={() => onOpenDetails(product)}
              className="text-xs text-amber-700 hover:underline font-semibold"
            >
              Ver detalles
            </button>
          </div>

          <div className="flex items-center gap-2">
            {/* Cantidad */}
            <div className="flex items-center bg-stone-100 rounded-xl p-1 border border-stone-200">
              <button
                type="button"
                onClick={() => setQuantity(Math.max(1, quantity - 1))}
                className="w-6 h-6 flex items-center justify-center text-stone-600 hover:bg-white rounded"
              >
                <Minus className="w-3 h-3" />
              </button>
              <span className="w-7 text-center text-xs font-bold text-stone-900">
                {quantity}
              </span>
              <button
                type="button"
                onClick={() => setQuantity(quantity + 1)}
                className="w-6 h-6 flex items-center justify-center text-stone-600 hover:bg-white rounded"
              >
                <Plus className="w-3 h-3" />
              </button>
            </div>

            {/* Botón Comprar */}
            <button
              type="button"
              onClick={handleAdd}
              className={`flex-1 py-2.5 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-colors ${
                justAdded
                  ? 'bg-emerald-600 text-white'
                  : 'bg-amber-600 hover:bg-amber-700 text-white'
              }`}
            >
              {justAdded ? (
                <>
                  <Check className="w-4 h-4" />
                  <span>¡Listo!</span>
                </>
              ) : (
                <>
                  <ShoppingCart className="w-4 h-4" />
                  <span>Añadir</span>
                </>
              )}
            </button>
          </div>

          {/* Botón Administrador */}
          {isAdmin && (
            <button
              type="button"
              onClick={() => setEditingProduct(product)}
              className="w-full mt-2.5 py-1.5 rounded-xl border border-dashed border-amber-400 bg-amber-50/70 hover:bg-amber-100 text-amber-900 font-bold text-[11px] flex items-center justify-center gap-1.5 transition-colors"
            >
              <Edit3 className="w-3.5 h-3.5 text-amber-700" />
              <span>Editar Precios & Producto</span>
            </button>
          )}
        </div>

      </div>

    </div>
  );
};
