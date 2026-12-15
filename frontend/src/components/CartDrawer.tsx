import React from 'react';
import { useApp } from '../context/AppContext';
import {
  X,
  Trash2,
  Plus,
  Minus,
  ShoppingCart,
  ArrowRight,
  Truck,
  Egg,
  Lock,
  LogIn,
  UserCheck
} from 'lucide-react';

interface CartDrawerProps {
  onOpenCheckout: () => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({ onOpenCheckout }) => {
  const {
    isCartOpen,
    setIsCartOpen,
    cart,
    updateCartQuantity,
    removeFromCart,
    clearCart,
    cartSubtotal,
    cartTotalEggs,
    isLoggedIn,
    currentUser,
    setIsAuthModalOpen,
    setAuthMode
  } = useApp();

  if (!isCartOpen) return null;

  const isFreeDelivery = cartSubtotal >= 100;
  const deliveryFee = isFreeDelivery ? 0 : 8.00;
  const finalTotal = Number((cartSubtotal + deliveryFee).toFixed(2));

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      {/* Fondo */}
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-xs transition-opacity"
        onClick={() => setIsCartOpen(false)}
      />

      <div className="fixed inset-y-0 right-0 max-w-full flex pl-10">
        <div className="w-screen max-w-md bg-white shadow-xl flex flex-col justify-between">
          
          {/* Cabecera */}
          <div className="p-4 border-b border-stone-200 flex items-center justify-between bg-stone-50">
            <div className="flex items-center gap-2">
              <ShoppingCart className="w-5 h-5 text-amber-600" />
              <div>
                <h3 className="font-bold text-stone-900 text-sm">Tu Canasta de Huevos</h3>
                <span className="text-[11px] text-stone-500">
                  {cartTotalEggs} huevos seleccionados
                </span>
              </div>
            </div>

            <button
              onClick={() => setIsCartOpen(false)}
              className="p-1.5 rounded-lg text-stone-400 hover:text-stone-700 hover:bg-stone-100 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Lista de productos */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3 divide-y divide-stone-100">
            {cart.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center p-6 space-y-2">
                <Egg className="w-10 h-10 text-stone-300" />
                <h4 className="font-bold text-stone-700 text-sm">Tu carrito está vacío</h4>
                <p className="text-xs text-stone-400">
                  Elige los huevos que desees al por mayor o por menor.
                </p>
              </div>
            ) : (
              <>
                <div className="flex items-center justify-between text-xs pb-1">
                  <span className="font-bold text-stone-400">Productos ({cart.length})</span>
                  <button
                    onClick={clearCart}
                    className="text-stone-400 hover:text-rose-600 text-[11px]"
                  >
                    Vaciar todo
                  </button>
                </div>

                {cart.map(item => (
                  <div key={item.id} className="pt-3 flex items-start gap-3">
                    <img
                      src={item.product.image}
                      alt={item.product.name}
                      className="w-12 h-12 rounded-xl object-cover shrink-0 border border-stone-200"
                    />

                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-1">
                        <div>
                          <div className="font-bold text-stone-900 text-xs truncate">
                            {item.product.name.split('-')[0]}
                          </div>
                          <div className="text-[11px] text-stone-500">
                            {item.selectedTier.name} ({item.totalEggs} u)
                          </div>
                        </div>

                        <button
                          onClick={() => removeFromCart(item.id)}
                          className="text-stone-300 hover:text-rose-600 p-1 transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <div className="flex items-center justify-between mt-2">
                        <div className="flex items-center bg-stone-100 rounded-lg p-0.5 border border-stone-200">
                          <button
                            onClick={() => updateCartQuantity(item.id, -1)}
                            className="w-5 h-5 flex items-center justify-center text-stone-600 hover:bg-white rounded transition-colors"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="w-6 text-center text-xs font-bold text-stone-900">
                            {item.quantity}
                          </span>
                          <button
                            onClick={() => updateCartQuantity(item.id, 1)}
                            className="w-5 h-5 flex items-center justify-center text-stone-600 hover:bg-white rounded transition-colors"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>

                        <div className="font-bold text-stone-900 text-xs">
                          Bs. {item.subtotal.toFixed(2)}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </>
            )}
          </div>

          {/* Pie de Carrito */}
          {cart.length > 0 && (
            <div className="p-4 border-t border-stone-200 bg-stone-50 space-y-3">
              <div className="space-y-1 text-xs">
                <div className="flex justify-between text-stone-600">
                  <span>Subtotal productos:</span>
                  <span className="font-bold">Bs. {cartSubtotal.toFixed(2)}</span>
                </div>

                <div className="flex justify-between text-stone-600">
                  <span className="flex items-center gap-1">
                    <Truck className="w-3.5 h-3.5" />
                    <span>Entrega a domicilio:</span>
                  </span>
                  <span className="font-bold">
                    {isFreeDelivery ? 'GRATIS' : `Bs. ${deliveryFee.toFixed(2)}`}
                  </span>
                </div>

                <div className="pt-2 border-t border-stone-200 flex justify-between items-baseline font-black">
                  <span className="text-sm">TOTAL:</span>
                  <span className="text-xl text-amber-700">Bs. {finalTotal.toFixed(2)}</span>
                </div>
              </div>

              {/* Mensaje de cuenta requerida o cuenta activa */}
              {!isLoggedIn ? (
                <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl space-y-1 text-xs">
                  <div className="flex items-center gap-1.5 font-bold text-amber-900">
                    <Lock className="w-3.5 h-3.5 text-amber-700 shrink-0" />
                    <span>Cuenta requerida para comprar</span>
                  </div>
                  <p className="text-[11px] text-amber-800 leading-tight">
                    Para hacer pedidos necesitas tener una cuenta (solo una por correo o celular).
                  </p>
                </div>
              ) : (
                <div className="px-3 py-1.5 bg-emerald-50 border border-emerald-200 rounded-xl flex items-center gap-2 text-xs text-emerald-900">
                  <UserCheck className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                  <span className="text-[11px] truncate">
                    Comprando como: <strong>{currentUser?.name}</strong>
                  </span>
                </div>
              )}

              {/* Botón de acción */}
              {!isLoggedIn ? (
                <div className="space-y-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      setIsCartOpen(false);
                      setAuthMode('login');
                      setIsAuthModalOpen(true);
                    }}
                    className="w-full py-3 rounded-xl bg-stone-900 hover:bg-stone-800 text-white font-bold text-xs flex items-center justify-center gap-2 transition-all shadow-md active:scale-[0.98]"
                  >
                    <LogIn className="w-4 h-4 text-amber-400" />
                    <span>Iniciar Sesión para Comprar</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setIsCartOpen(false);
                      setAuthMode('register');
                      setIsAuthModalOpen(true);
                    }}
                    className="w-full py-2 text-center text-xs font-bold text-amber-700 hover:underline"
                  >
                    ¿No tienes cuenta? Crear una aquí
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setIsCartOpen(false);
                    onOpenCheckout();
                  }}
                  className="w-full py-3 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs flex items-center justify-center gap-1.5 transition-all shadow-md active:scale-[0.98]"
                >
                  <span>Pedir a Domicilio</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              )}
            </div>
          )}

        </div>
      </div>
    </div>
  );
};
