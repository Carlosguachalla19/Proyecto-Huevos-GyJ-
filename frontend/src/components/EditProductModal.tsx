import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { Product, PriceTier, EggType } from '../types';
import {
  X,
  Save,
  Trash2,
  Plus,
  Egg,
  Building2,
  AlertCircle,
} from 'lucide-react';

export const EditProductModal: React.FC = () => {
  const {
    editingProduct,
    setEditingProduct,
    updateProduct,
    addProduct,
    deleteProduct,
  } = useApp();

  const [name, setName] = useState('');
  const [type, setType] = useState<EggType>('blanco');
  const [tagline, setTagline] = useState('');
  const [description, setDescription] = useState('');
  const [origin, setOrigin] = useState('');
  const [freshnessGuarantee, setFreshnessGuarantee] = useState('');
  const [weightClass, setWeightClass] = useState('');
  const [yolkColor, setYolkColor] = useState('');
  const [image, setImage] = useState('');
  const [stockMaples, setStockMaples] = useState(100);
  const [retailTiers, setRetailTiers] = useState<PriceTier[]>([]);
  const [wholesaleTiers, setWholesaleTiers] = useState<PriceTier[]>([]);
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (editingProduct) {
      setName(editingProduct.name || '');
      setType(editingProduct.type || 'blanco');
      setTagline(editingProduct.tagline || '');
      setDescription(editingProduct.description || '');
      setOrigin(editingProduct.origin || 'Granja Los Álamos, Cochabamba');
      setFreshnessGuarantee(editingProduct.freshnessGuarantee || 'Recolectado hoy - Max 48 hrs');
      setWeightClass(editingProduct.weightClass || '60g - 68g por huevo');
      setYolkColor(editingProduct.yolkColor || 'Intensa dorada 100% natural');
      setImage(editingProduct.image || '');
      setStockMaples(editingProduct.stockMaples || 100);
      setRetailTiers(
        editingProduct.retailOptions ? JSON.parse(JSON.stringify(editingProduct.retailOptions)) : [],
      );
      setWholesaleTiers(
        editingProduct.wholesaleOptions
          ? JSON.parse(JSON.stringify(editingProduct.wholesaleOptions))
          : [],
      );
      setConfirmingDelete(false);
      setErrorMsg(null);
    }
  }, [editingProduct]);

  if (!editingProduct) return null;

  const isCreatingNew = editingProduct.id.startsWith('new-');

  const handleUpdateRetailTier = (index: number, field: keyof PriceTier, value: string | number) => {
    const updated = [...retailTiers];
    const current = { ...updated[index], [field]: value };
    if (field === 'price' || field === 'eggCount') {
      const p = field === 'price' ? Number(value) : current.price;
      const c = field === 'eggCount' ? Number(value) : current.eggCount;
      current.unitPricePerEgg = c > 0 ? Number((p / c).toFixed(2)) : 0;
    }
    updated[index] = current;
    setRetailTiers(updated);
  };

  const handleAddRetailTier = () => {
    setRetailTiers([
      ...retailTiers,
      {
        id: `tier-retail-${Date.now()}`,
        name: 'Nueva Presentación (30 uds)',
        eggCount: 30,
        price: 36.0,
        unitPricePerEgg: 1.2,
        minUnits: 1,
      },
    ]);
  };

  const handleRemoveRetailTier = (index: number) => {
    setRetailTiers(retailTiers.filter((_, i) => i !== index));
  };

  const handleUpdateWholesaleTier = (index: number, field: keyof PriceTier, value: string | number) => {
    const updated = [...wholesaleTiers];
    const current = { ...updated[index], [field]: value };
    if (field === 'price' || field === 'eggCount') {
      const p = field === 'price' ? Number(value) : current.price;
      const c = field === 'eggCount' ? Number(value) : current.eggCount;
      current.unitPricePerEgg = c > 0 ? Number((p / c).toFixed(2)) : 0;
    }
    updated[index] = current;
    setWholesaleTiers(updated);
  };

  const handleAddWholesaleTier = () => {
    setWholesaleTiers([
      ...wholesaleTiers,
      {
        id: `tier-ws-${Date.now()}`,
        name: 'Caja Mayorista (180 uds)',
        eggCount: 180,
        price: 190.0,
        unitPricePerEgg: 1.05,
        minUnits: 1,
      },
    ]);
  };

  const handleRemoveWholesaleTier = (index: number) => {
    setWholesaleTiers(wholesaleTiers.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setErrorMsg(null);
    setSaving(true);

    const productPayload: Product = {
      ...editingProduct,
      name: name.trim(),
      type,
      tagline: tagline.trim(),
      description: description.trim(),
      origin: origin.trim(),
      freshnessGuarantee: freshnessGuarantee.trim(),
      weightClass: weightClass.trim(),
      yolkColor: yolkColor.trim(),
      image:
        image.trim() ||
        'https://images.unsplash.com/photo-1582722872445-44dc5f7e3c8f?auto=format&fit=crop&w=800&q=80',
      stockMaples: Number(stockMaples) || 100,
      retailOptions: retailTiers,
      wholesaleOptions: wholesaleTiers,
    };

    try {
      if (isCreatingNew) {
        await addProduct(productPayload);
      } else {
        await updateProduct(editingProduct.id, productPayload);
      }
      setEditingProduct(null);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'No se pudo guardar el producto.');
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    setSaving(true);
    try {
      await deleteProduct(editingProduct.id);
      setEditingProduct(null);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'No se pudo eliminar el producto.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/70 backdrop-blur-xs"
      onClick={() => setEditingProduct(null)}
    >
      <div
        className="bg-white rounded-3xl max-w-2xl w-full max-h-[92vh] overflow-y-auto shadow-2xl border border-stone-200 flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-5 border-b border-stone-100 flex items-center justify-between sticky top-0 bg-white/95 backdrop-blur-xs z-10">
          <div>
            <span className="bg-amber-100 text-amber-800 text-[10px] font-extrabold px-2.5 py-0.5 rounded-full uppercase tracking-wider">
              Modo Administrador
            </span>
            <h3 className="font-black text-lg text-stone-900 mt-1">
              {isCreatingNew
                ? 'Agregar Nuevo Producto'
                : `Editar Producto & Precios: ${editingProduct.name.split('-')[0]}`}
            </h3>
          </div>

          <button
            type="button"
            onClick={() => setEditingProduct(null)}
            className="p-1.5 rounded-xl hover:bg-stone-100 text-stone-400 hover:text-stone-700"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 sm:p-6 space-y-6 text-xs flex-1">
          <div className="space-y-3">
            <h4 className="font-extrabold text-stone-900 text-sm flex items-center gap-1.5">
              <Egg className="w-4 h-4 text-amber-600" />
              <span>Información General del Huevo</span>
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="font-bold text-stone-700 block mb-1">Nombre del Producto *:</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-stone-200 bg-stone-50 focus:bg-white font-medium"
                />
              </div>

              <div>
                <label className="font-bold text-stone-700 block mb-1">Tipo de Huevo:</label>
                <select
                  value={type}
                  disabled={!isCreatingNew}
                  onChange={(e) => setType(e.target.value as EggType)}
                  className="w-full p-2.5 rounded-xl border border-stone-200 bg-stone-50 focus:bg-white font-medium disabled:opacity-60"
                >
                  <option value="blanco">Huevo Blanco</option>
                  <option value="colorado">Huevo Colorado / Rojo</option>
                  <option value="pastoreo">Pastoreo Libre (Campero)</option>
                  <option value="organico">Ecológico / Orgánico</option>
                  <option value="jumbo">Jumbo / Gigante</option>
                  <option value="codorniz">Codorniz</option>
                  <option value="claras">Claras Pasteurizadas</option>
                </select>
              </div>
            </div>

            <div>
              <label className="font-bold text-stone-700 block mb-1">Subtítulo / Frase Promocional:</label>
              <input
                type="text"
                required
                value={tagline}
                onChange={(e) => setTagline(e.target.value)}
                className="w-full p-2.5 rounded-xl border border-stone-200 bg-stone-50 focus:bg-white"
              />
            </div>

            <div>
              <label className="font-bold text-stone-700 block mb-1">Descripción Completa:</label>
              <textarea
                rows={2}
                required
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full p-2.5 rounded-xl border border-stone-200 bg-stone-50 focus:bg-white"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="font-bold text-stone-700 block mb-1">Frescura / Cosecha:</label>
                <input
                  type="text"
                  required
                  value={freshnessGuarantee}
                  onChange={(e) => setFreshnessGuarantee(e.target.value)}
                  className="w-full p-2 rounded-xl border border-stone-200 bg-stone-50 focus:bg-white"
                />
              </div>

              <div>
                <label className="font-bold text-stone-700 block mb-1">Peso / Calibre:</label>
                <input
                  type="text"
                  required
                  value={weightClass}
                  onChange={(e) => setWeightClass(e.target.value)}
                  className="w-full p-2 rounded-xl border border-stone-200 bg-stone-50 focus:bg-white"
                />
              </div>

              <div>
                <label className="font-bold text-stone-700 block mb-1">Stock Disponible (Maples):</label>
                <input
                  type="number"
                  min="0"
                  value={stockMaples}
                  onChange={(e) => setStockMaples(Number(e.target.value))}
                  className="w-full p-2 rounded-xl border border-stone-200 bg-stone-50 focus:bg-white font-mono"
                />
              </div>
            </div>

            <div>
              <label className="font-bold text-stone-700 block mb-1">URL de la Imagen:</label>
              <div className="flex gap-2">
                <input
                  type="url"
                  required
                  value={image}
                  onChange={(e) => setImage(e.target.value)}
                  className="flex-1 p-2 rounded-xl border border-stone-200 bg-stone-50 focus:bg-white font-mono text-[11px]"
                />
                {image && (
                  <img
                    src={image}
                    alt="Vista previa"
                    className="w-10 h-10 rounded-xl object-cover border border-stone-200 shrink-0"
                  />
                )}
              </div>
            </div>
          </div>

          {/* PRECIOS AL POR MENOR */}
          <div className="p-4 bg-amber-50/50 rounded-2xl border border-amber-200/80 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h4 className="font-extrabold text-amber-950 text-sm flex items-center gap-1.5">
                  <Egg className="w-4 h-4 text-amber-600" />
                  <span>Precios al Menor (Para Hogar)</span>
                </h4>
              </div>

              <button
                type="button"
                onClick={handleAddRetailTier}
                className="px-2.5 py-1 bg-white hover:bg-amber-100 text-amber-900 border border-amber-300 rounded-lg text-xs font-bold flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Agregar</span>
              </button>
            </div>

            <div className="space-y-2">
              {retailTiers.map((tier, idx) => (
                <div
                  key={tier.id || idx}
                  className="p-3 bg-white rounded-xl border border-amber-200 grid grid-cols-12 gap-2 items-center"
                >
                  <div className="col-span-12 sm:col-span-5">
                    <label className="text-[10px] text-stone-400 block">Presentación:</label>
                    <input
                      type="text"
                      value={tier.name}
                      onChange={(e) => handleUpdateRetailTier(idx, 'name', e.target.value)}
                      className="w-full p-1.5 rounded-lg border border-stone-200 font-semibold"
                    />
                  </div>

                  <div className="col-span-4 sm:col-span-2">
                    <label className="text-[10px] text-stone-400 block">Huevos:</label>
                    <input
                      type="number"
                      min="1"
                      value={tier.eggCount}
                      onChange={(e) => handleUpdateRetailTier(idx, 'eggCount', Number(e.target.value))}
                      className="w-full p-1.5 rounded-lg border border-stone-200 font-mono text-center font-bold"
                    />
                  </div>

                  <div className="col-span-4 sm:col-span-2">
                    <label className="text-[10px] text-stone-400 block">Precio (Bs.):</label>
                    <input
                      type="number"
                      step="0.5"
                      min="0.5"
                      value={tier.price}
                      onChange={(e) => handleUpdateRetailTier(idx, 'price', Number(e.target.value))}
                      className="w-full p-1.5 rounded-lg border border-amber-300 font-mono text-center font-bold text-amber-900 bg-amber-50/30"
                    />
                  </div>

                  <div className="col-span-3 sm:col-span-2 text-center">
                    <label className="text-[10px] text-stone-400 block">Unidad:</label>
                    <span className="font-extrabold text-emerald-700 text-xs font-mono">
                      Bs. {tier.unitPricePerEgg.toFixed(2)}
                    </span>
                  </div>

                  <div className="col-span-1 text-right">
                    {retailTiers.length > 1 && (
                      <button
                        type="button"
                        onClick={() => handleRemoveRetailTier(idx)}
                        className="p-1.5 text-stone-400 hover:text-rose-600 rounded-lg hover:bg-rose-50"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* PRECIOS AL POR MAYOR */}
          <div className="p-4 bg-emerald-50/50 rounded-2xl border border-emerald-200/80 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h4 className="font-extrabold text-emerald-950 text-sm flex items-center gap-1.5">
                  <Building2 className="w-4 h-4 text-emerald-600" />
                  <span>Precios por Mayor (Para Negocios B2B)</span>
                </h4>
              </div>

              <button
                type="button"
                onClick={handleAddWholesaleTier}
                className="px-2.5 py-1 bg-white hover:bg-emerald-100 text-emerald-900 border border-emerald-300 rounded-lg text-xs font-bold flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Agregar</span>
              </button>
            </div>

            <div className="space-y-2">
              {wholesaleTiers.map((tier, idx) => (
                <div
                  key={tier.id || idx}
                  className="p-3 bg-white rounded-xl border border-emerald-200 grid grid-cols-12 gap-2 items-center"
                >
                  <div className="col-span-12 sm:col-span-5">
                    <label className="text-[10px] text-stone-400 block">Presentación B2B:</label>
                    <input
                      type="text"
                      value={tier.name}
                      onChange={(e) => handleUpdateWholesaleTier(idx, 'name', e.target.value)}
                      className="w-full p-1.5 rounded-lg border border-stone-200 font-semibold"
                    />
                  </div>

                  <div className="col-span-4 sm:col-span-2">
                    <label className="text-[10px] text-stone-400 block">Huevos:</label>
                    <input
                      type="number"
                      min="1"
                      value={tier.eggCount}
                      onChange={(e) => handleUpdateWholesaleTier(idx, 'eggCount', Number(e.target.value))}
                      className="w-full p-1.5 rounded-lg border border-stone-200 font-mono text-center font-bold"
                    />
                  </div>

                  <div className="col-span-4 sm:col-span-2">
                    <label className="text-[10px] text-stone-400 block">Precio (Bs.):</label>
                    <input
                      type="number"
                      step="1"
                      min="0.5"
                      value={tier.price}
                      onChange={(e) => handleUpdateWholesaleTier(idx, 'price', Number(e.target.value))}
                      className="w-full p-1.5 rounded-lg border border-emerald-300 font-mono text-center font-bold text-emerald-900 bg-emerald-50/30"
                    />
                  </div>

                  <div className="col-span-3 sm:col-span-2 text-center">
                    <label className="text-[10px] text-stone-400 block">Unidad:</label>
                    <span className="font-extrabold text-emerald-800 text-xs font-mono">
                      Bs. {tier.unitPricePerEgg.toFixed(2)}
                    </span>
                  </div>

                  <div className="col-span-1 text-right">
                    {wholesaleTiers.length > 1 && (
                      <button
                        type="button"
                        onClick={() => handleRemoveWholesaleTier(idx)}
                        className="p-1.5 text-stone-400 hover:text-rose-600 rounded-lg hover:bg-rose-50"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {errorMsg && (
            <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-[11px] font-semibold flex items-center gap-1.5">
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
              <span>{errorMsg}</span>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-2 pt-4 border-t border-stone-100">
            {!isCreatingNew ? (
              confirmingDelete ? (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={saving}
                    onClick={handleConfirmDelete}
                    className="px-3 py-2 rounded-xl bg-rose-600 text-white font-bold"
                  >
                    Confirmar Baja Lógica
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmingDelete(false)}
                    className="px-2 py-2 text-stone-500 font-semibold"
                  >
                    Cancelar
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmingDelete(true)}
                  className="text-rose-600 hover:text-rose-700 font-bold flex items-center gap-1.5 p-2 rounded-xl hover:bg-rose-50"
                >
                  <Trash2 className="w-4 h-4" />
                  <span>Eliminar (Lógico)</span>
                </button>
              )
            ) : (
              <div />
            )}

            <div className="flex items-center gap-2 ml-auto">
              <button
                type="button"
                onClick={() => setEditingProduct(null)}
                className="px-4 py-2.5 rounded-xl border border-stone-200 font-semibold text-stone-600 hover:bg-stone-50"
              >
                Cancelar
              </button>

              <button
                type="submit"
                disabled={saving}
                className="px-6 py-2.5 rounded-xl bg-stone-900 hover:bg-stone-800 text-white font-bold flex items-center gap-2 shadow-md"
              >
                <Save className="w-4 h-4 text-amber-400" />
                <span>{saving ? 'Guardando...' : 'Guardar Cambios'}</span>
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
