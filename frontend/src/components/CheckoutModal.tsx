import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { Order } from '../types';
import {
  X,
  QrCode,
  Banknote,
  Truck,
  ArrowRight,
  Lock,
  LogIn,
  UserPlus,
  UserCheck,
  AlertCircle,
} from 'lucide-react';

interface CheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (order: Order) => void;
}

export const CheckoutModal: React.FC<CheckoutModalProps> = ({ isOpen, onClose, onSuccess }) => {
  const {
    cartSubtotal,
    selectedZone,
    currentUser,
    isLoggedIn,
    createOrder,
    cartTotalEggs,
    setIsAuthModalOpen,
    setAuthMode,
  } = useApp();

  const [recipientName, setRecipientName] = useState('');
  const [phone, setPhone] = useState('');
  const [selectedAddressIndex, setSelectedAddressIndex] = useState(0);
  const [customAddress, setCustomAddress] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'efectivo' | 'qr_transferencia'>('efectivo');
  const [notes, setNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  useEffect(() => {
    if (currentUser) {
      setRecipientName(currentUser.name);
      setPhone(currentUser.phone);
    }
  }, [currentUser]);

  if (!isOpen) return null;

  if (!isLoggedIn || !currentUser) {
    return (
      <div
        className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-xs"
        onClick={onClose}
      >
        <div
          className="bg-white rounded-3xl max-w-md w-full p-6 text-center space-y-5 shadow-2xl border border-stone-200"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="w-16 h-16 bg-amber-100 text-amber-800 rounded-2xl flex items-center justify-center mx-auto shadow-xs">
            <Lock className="w-8 h-8 text-amber-700" />
          </div>

          <div className="space-y-2">
            <h3 className="font-extrabold text-stone-900 text-lg">
              Debes tener una cuenta para comprar
            </h3>
            <p className="text-xs text-stone-600 leading-relaxed max-w-sm mx-auto">
              Para despachar tus huevos frescos y coordinar la entrega a domicilio en{' '}
              <strong>{selectedZone.name}</strong>, es obligatorio identificarte con tu cuenta. Solo se permite una cuenta por correo electrónico o número de celular.
            </p>
          </div>

          <div className="space-y-2.5 pt-2">
            <button
              type="button"
              onClick={() => {
                onClose();
                setAuthMode('login');
                setIsAuthModalOpen(true);
              }}
              className="w-full py-3 bg-stone-900 hover:bg-stone-800 text-white font-bold text-xs rounded-xl shadow-md transition-all flex items-center justify-center gap-2"
            >
              <LogIn className="w-4 h-4 text-amber-400" />
              <span>Iniciar Sesión con mi Cuenta</span>
            </button>

            <button
              type="button"
              onClick={() => {
                onClose();
                setAuthMode('register');
                setIsAuthModalOpen(true);
              }}
              className="w-full py-3 bg-amber-500 hover:bg-amber-400 text-stone-950 font-extrabold text-xs rounded-xl shadow-md transition-all flex items-center justify-center gap-2"
            >
              <UserPlus className="w-4 h-4" />
              <span>Crear Cuenta Nueva (Rápido)</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              className="w-full py-2 text-stone-400 hover:text-stone-700 text-xs font-semibold"
            >
              Volver a la tienda
            </button>
          </div>
        </div>
      </div>
    );
  }

  const isFreeDelivery = cartSubtotal >= 100;
  const deliveryFee = isFreeDelivery ? 0 : 8.0;
  const finalTotal = Number((cartSubtotal + deliveryFee).toFixed(2));

  const activeAddress =
    currentUser.addresses[selectedAddressIndex]?.street ||
    customAddress.trim() ||
    'Dirección registrada del cliente';

  const handleConfirmOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);
    setIsSubmitting(true);

    try {
      const placedOrder = await createOrder({
        customerName: recipientName.trim(),
        customerPhone: phone.trim(),
        deliveryAddress: activeAddress,
        zoneName: selectedZone.name,
        paymentMethod,
        deliveryType: 'estandar',
        notes: notes.trim() || undefined,
      });

      onSuccess(placedOrder);
    } catch (err) {
      setSubmitError(
        err instanceof Error ? err.message : 'No se pudo procesar tu pedido.',
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-3xl max-w-lg w-full max-h-[92vh] overflow-y-auto shadow-2xl border border-stone-200 flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-4 sm:p-5 border-b border-stone-100 flex items-center justify-between bg-stone-50">
          <div>
            <h3 className="font-extrabold text-stone-900 text-base">
              Huevos GyJ - Confirmar Pedido
            </h3>
            <p className="text-xs text-stone-500">
              Total {cartTotalEggs} huevos para entrega a domicilio en {selectedZone.name}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-xl hover:bg-stone-200 text-stone-400 hover:text-stone-700 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="mx-4 sm:mx-5 mt-4 p-3 bg-emerald-50 border border-emerald-200 rounded-2xl flex items-center justify-between gap-2 text-xs text-emerald-950">
          <div className="flex items-center gap-2 min-w-0">
            <UserCheck className="w-4 h-4 text-emerald-700 shrink-0" />
            <div className="min-w-0">
              <span className="truncate block">
                Cuenta verificada: <strong>{currentUser.name}</strong>
              </span>
              <span className="text-[11px] text-emerald-800 block truncate">
                {currentUser.email} • {currentUser.phone}
              </span>
            </div>
          </div>
          <span className="text-[10px] bg-emerald-200 text-emerald-900 font-bold px-2 py-0.5 rounded-md shrink-0">
            {currentUser.accountType === 'mayorista_negocio' ? 'Mayorista B2B' : 'Hogar'}
          </span>
        </div>

        <form onSubmit={handleConfirmOrder} className="p-4 sm:p-5 space-y-4 text-xs">
          <div className="space-y-2">
            <span className="font-bold text-stone-700 block">1. Datos de Contacto</span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <div>
                <label className="text-stone-500 block mb-1">Nombre completo *:</label>
                <input
                  type="text"
                  required
                  value={recipientName}
                  onChange={(e) => setRecipientName(e.target.value)}
                  className="w-full px-3 py-2 bg-stone-50 border border-stone-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500/20"
                />
              </div>
              <div>
                <label className="text-stone-500 block mb-1">Teléfono / WhatsApp *:</label>
                <input
                  type="text"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full px-3 py-2 bg-stone-50 border border-stone-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500/20"
                />
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <span className="font-bold text-stone-700 block">2. Dirección de Entrega a Domicilio</span>
            {currentUser.addresses && currentUser.addresses.length > 0 ? (
              <div className="space-y-1.5">
                {currentUser.addresses.map((addr, idx) => (
                  <label
                    key={addr.id}
                    className={`p-2.5 rounded-xl border flex items-center gap-2.5 cursor-pointer ${
                      selectedAddressIndex === idx
                        ? 'border-amber-500 bg-amber-50 text-stone-900 font-semibold'
                        : 'border-stone-200 bg-stone-50/50'
                    }`}
                  >
                    <input
                      type="radio"
                      name="deliveryAddress"
                      checked={selectedAddressIndex === idx}
                      onChange={() => setSelectedAddressIndex(idx)}
                      className="accent-amber-600"
                    />
                    <div className="flex-1 truncate">
                      <span className="font-bold">{addr.label}: </span>
                      <span>{addr.street}</span>
                    </div>
                  </label>
                ))}
              </div>
            ) : (
              <input
                type="text"
                required
                placeholder="Calle, número de casa/edificio, piso o referencia..."
                value={customAddress}
                onChange={(e) => setCustomAddress(e.target.value)}
                className="w-full px-3 py-2 bg-stone-50 border border-stone-200 rounded-xl"
              />
            )}
          </div>

          <div className="space-y-2">
            <span className="font-bold text-stone-700 block">3. Método de Pago</span>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setPaymentMethod('efectivo')}
                className={`p-3 rounded-xl text-left border ${
                  paymentMethod === 'efectivo'
                    ? 'border-amber-500 bg-amber-50 font-bold text-amber-950 shadow-xs'
                    : 'border-stone-200 bg-stone-50/50 text-stone-700'
                }`}
              >
                <Banknote className="w-4 h-4 text-emerald-600 mb-1" />
                <div className="font-bold">Efectivo</div>
                <div className="text-[10px] text-stone-500">Pagas en mano al repartidor</div>
              </button>

              <button
                type="button"
                onClick={() => setPaymentMethod('qr_transferencia')}
                className={`p-3 rounded-xl text-left border ${
                  paymentMethod === 'qr_transferencia'
                    ? 'border-amber-500 bg-amber-50 font-bold text-amber-950 shadow-xs'
                    : 'border-stone-200 bg-stone-50/50 text-stone-700'
                }`}
              >
                <QrCode className="w-4 h-4 text-amber-600 mb-1" />
                <div className="font-bold">Pago QR Simple</div>
                <div className="text-[10px] text-stone-500">Escaneas desde tu app bancaria</div>
              </button>
            </div>
          </div>

          <div>
            <label className="text-stone-500 block mb-1">Indicaciones o referencias (opcional):</label>
            <input
              type="text"
              placeholder="Ej: Timbre blanco, reja negra, dejar con portero..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full px-3 py-2 bg-stone-50 border border-stone-200 rounded-xl"
            />
          </div>

          <div className="p-3.5 bg-stone-50 rounded-2xl border border-stone-200 space-y-1.5">
            <div className="flex justify-between text-stone-600">
              <span>Subtotal huevos:</span>
              <span className="font-bold text-stone-900">Bs. {cartSubtotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-stone-600">
              <span className="flex items-center gap-1">
                <Truck className="w-3.5 h-3.5 text-stone-400" />
                <span>Entrega a domicilio:</span>
              </span>
              <span className="font-bold">
                {deliveryFee === 0 ? (
                  <span className="text-emerald-600 font-black">GRATIS</span>
                ) : (
                  `Bs. ${deliveryFee.toFixed(2)}`
                )}
              </span>
            </div>
            <div className="pt-2 border-t border-stone-200 flex justify-between text-sm font-black text-stone-900">
              <span>TOTAL A PAGAR:</span>
              <span className="text-amber-700 text-base">Bs. {finalTotal.toFixed(2)}</span>
            </div>
          </div>

          {submitError && (
            <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-[11px] font-semibold flex items-center gap-1.5">
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
              <span>{submitError}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-3 bg-amber-600 hover:bg-amber-700 disabled:bg-stone-400 text-white font-black text-sm rounded-xl flex items-center justify-center gap-2 shadow-md transition-all active:scale-[0.98]"
          >
            {isSubmitting ? (
              <span>Procesando pedido...</span>
            ) : (
              <>
                <span>Confirmar y Enviar Pedido</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
};
