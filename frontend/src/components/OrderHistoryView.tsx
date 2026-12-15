import React from 'react';
import { useApp } from '../context/AppContext';
import { Repeat, FileText, MapPin, FileDown, Lock, LogIn } from 'lucide-react';

export const OrderHistoryView: React.FC = () => {
  const {
    orders,
    repeatOrder,
    setActiveReceiptOrder,
    setActiveTab,
    downloadOrderPdf,
    isLoggedIn,
    setAuthMode,
    setIsAuthModalOpen,
  } = useApp();

  if (!isLoggedIn) {
    return (
      <div className="bg-white rounded-3xl border border-stone-200 p-8 text-center space-y-4 max-w-md mx-auto shadow-xs my-6">
        <div className="w-12 h-12 bg-amber-100 text-amber-800 rounded-2xl flex items-center justify-center mx-auto">
          <Lock className="w-6 h-6" />
        </div>
        <div className="space-y-1">
          <h3 className="font-extrabold text-stone-900 text-base">
            Inicia sesión para ver tus compras
          </h3>
          <p className="text-xs text-stone-500">
            Tu historial de pedidos y comprobantes en PDF están protegidos en tu cuenta personal.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setAuthMode('login');
            setIsAuthModalOpen(true);
          }}
          className="px-5 py-2.5 rounded-xl bg-stone-900 hover:bg-stone-800 text-white font-bold text-xs inline-flex items-center gap-2"
        >
          <LogIn className="w-4 h-4 text-amber-400" />
          <span>Iniciar Sesión</span>
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Cabecera */}
      <div className="bg-white rounded-2xl border border-stone-200 p-4 sm:p-5 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-stone-900">Historial de Compras</h2>
          <p className="text-xs text-stone-500 mt-0.5">
            Tus pedidos registrados en Huevos GyJ y descarga de comprobantes PDF.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setActiveTab('catalogo')}
          className="self-start sm:self-auto px-3.5 py-2 bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs rounded-xl"
        >
          Hacer nuevo pedido
        </button>
      </div>

      {/* Lista de pedidos */}
      {orders.length === 0 ? (
        <div className="bg-white rounded-2xl border border-stone-200 p-8 text-center text-xs text-stone-500">
          Aún no tienes pedidos registrados en esta cuenta.
        </div>
      ) : (
        <div className="space-y-3">
          {orders.map((order) => (
            <div
              key={order.id}
              className="bg-white rounded-2xl border border-stone-200 p-4 shadow-xs space-y-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-stone-100 text-xs">
                <div>
                  <span className="font-mono font-bold text-stone-900 text-sm">
                    {order.orderNumber}
                  </span>
                  <span className="text-stone-400 ml-2">({order.date})</span>
                </div>

                <span className="bg-emerald-100 text-emerald-800 font-bold px-2.5 py-0.5 rounded-full text-[10px] uppercase">
                  {order.status.replace('_', ' ')}
                </span>
              </div>

              <div className="space-y-1.5 text-xs text-stone-700">
                {order.items.map((it) => (
                  <div key={it.id} className="flex justify-between gap-2">
                    <span className="truncate">
                      {it.quantity}x {it.selectedTier.name} ({it.product.name.split('-')[0]})
                    </span>
                    <span className="font-bold shrink-0">Bs. {it.subtotal.toFixed(2)}</span>
                  </div>
                ))}
              </div>

              <div className="pt-2 border-t border-stone-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                <div className="text-stone-500 flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-stone-400 shrink-0" />
                  <span className="truncate">{order.deliveryAddress}</span>
                </div>

                <div className="sm:text-right">
                  <span className="text-stone-500 mr-2">Total pagado:</span>
                  <span className="font-black text-stone-900 text-sm">
                    Bs. {order.total.toFixed(2)}
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => downloadOrderPdf(order.id, order.orderNumber)}
                  className="px-3 py-1.5 bg-stone-900 hover:bg-stone-800 text-white rounded-lg text-xs font-bold flex items-center gap-1"
                >
                  <FileDown className="w-3.5 h-3.5 text-amber-400" />
                  <span>PDF</span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveReceiptOrder(order)}
                  className="px-3 py-1.5 border border-stone-200 rounded-lg text-xs font-semibold hover:bg-stone-50 text-stone-700 flex items-center gap-1"
                >
                  <FileText className="w-3 h-3 text-stone-400" />
                  <span>Ver Recibo</span>
                </button>

                <button
                  type="button"
                  onClick={() => repeatOrder(order)}
                  className="px-3 py-1.5 bg-amber-600 hover:bg-amber-700 text-white rounded-lg text-xs font-bold flex items-center gap-1"
                >
                  <Repeat className="w-3 h-3" />
                  <span>Repetir pedido</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
