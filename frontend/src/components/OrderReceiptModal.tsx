import React from 'react';
import { Order } from '../types';
import { useApp } from '../context/AppContext';
import { X, Printer, Egg, ShieldCheck, FileDown } from 'lucide-react';

interface OrderReceiptModalProps {
  order: Order | null;
  onClose: () => void;
}

export const OrderReceiptModal: React.FC<OrderReceiptModalProps> = ({ order, onClose }) => {
  const { downloadOrderPdf } = useApp();

  if (!order) return null;

  const totalEggs = order.items.reduce((acc, item) => acc + item.totalEggs, 0);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-3xl max-w-lg w-full max-h-[92vh] overflow-y-auto shadow-2xl border border-stone-200 flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Actions Bar */}
        <div className="p-4 border-b border-stone-100 flex items-center justify-between bg-stone-50 print:hidden">
          <span className="text-xs font-bold text-stone-500 uppercase tracking-wider">
            Comprobante Oficial de Compra
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => downloadOrderPdf(order.id, order.orderNumber)}
              className="px-3 py-1.5 rounded-xl bg-stone-900 hover:bg-stone-800 text-white text-xs font-bold flex items-center gap-1.5"
              title="Vista previa y descarga del comprobante PDF"
            >
              <FileDown className="w-3.5 h-3.5 text-amber-400" />
              <span>Vista Previa PDF</span>
            </button>

            <button
              type="button"
              onClick={() => window.print()}
              className="p-2 rounded-xl text-stone-600 hover:text-stone-900 hover:bg-stone-200/60 transition-colors"
              title="Imprimir"
            >
              <Printer className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-xl text-stone-400 hover:text-stone-700 hover:bg-stone-200/60 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Receipt Paper Design */}
        <div className="p-6 sm:p-8 space-y-6 text-stone-800">
          <div className="text-center border-b border-dashed border-stone-300 pb-4 space-y-1">
            <div className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-amber-500 text-white shadow-xs mb-1">
              <Egg className="w-5 h-5" />
            </div>
            <h2 className="text-lg font-black text-stone-900 tracking-tight">Huevos GyJ</h2>
            <p className="text-xs text-stone-500">
              Venta de Huevos Frescos por Mayor y Menor
            </p>
          </div>

          <div className="grid grid-cols-2 gap-2 text-xs py-1 border-b border-dashed border-stone-300 pb-4">
            <div>
              <span className="text-stone-400 block text-[10px] uppercase font-bold">N° Pedido:</span>
              <span className="font-mono font-bold text-stone-900">{order.orderNumber}</span>
            </div>
            <div className="text-right">
              <span className="text-stone-400 block text-[10px] uppercase font-bold">Fecha / Hora:</span>
              <span className="text-stone-700 font-medium">{order.date}</span>
            </div>
            <div className="mt-2">
              <span className="text-stone-400 block text-[10px] uppercase font-bold">Cliente:</span>
              <span className="font-bold text-stone-800">{order.customerName}</span>
              <div className="text-[11px] text-stone-500">{order.customerPhone}</div>
            </div>
            <div className="mt-2 text-right">
              <span className="text-stone-400 block text-[10px] uppercase font-bold">Método Pago:</span>
              <span className="font-bold text-stone-800 capitalize">
                {order.paymentMethod === 'qr_transferencia' ? 'Pago QR / Bancario' : order.paymentMethod}
              </span>
            </div>
          </div>

          <div className="text-xs bg-stone-50 p-3 rounded-xl border border-stone-100">
            <span className="text-stone-400 block text-[10px] uppercase font-bold">Lugar de Entrega:</span>
            <div className="font-medium text-stone-800">{order.deliveryAddress}</div>
            <div className="text-[11px] text-stone-500">
              {order.zoneName} {order.deliverySlot ? `(${order.deliverySlot})` : ''}
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex justify-between text-[11px] font-bold text-stone-400 uppercase tracking-wider border-b border-stone-200 pb-1">
              <span>Descripción</span>
              <span>Total</span>
            </div>

            <div className="divide-y divide-stone-100 text-xs">
              {order.items.map((item) => (
                <div key={item.id} className="py-2.5 flex justify-between items-start">
                  <div>
                    <div className="font-bold text-stone-900">
                      {item.quantity}x {item.selectedTier.name}
                    </div>
                    <div className="text-[11px] text-stone-500">
                      {item.product.name.split('-')[0]} • {item.totalEggs} huevos
                    </div>
                    <div className="text-[10px] text-stone-400">
                      Bs. {item.unitPrice.toFixed(2)} c/u
                    </div>
                  </div>
                  <div className="font-bold text-stone-900 text-sm">
                    Bs. {item.subtotal.toFixed(2)}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="border-t border-dashed border-stone-300 pt-3 space-y-1.5 text-xs">
            <div className="flex justify-between text-stone-600">
              <span>Subtotal Productos:</span>
              <span className="font-mono">Bs. {order.subtotal.toFixed(2)}</span>
            </div>

            {order.tierDiscount > 0 && (
              <div className="flex justify-between text-emerald-700">
                <span>Descuento Aplicado:</span>
                <span className="font-mono font-bold">- Bs. {order.tierDiscount.toFixed(2)}</span>
              </div>
            )}

            <div className="flex justify-between text-stone-600">
              <span>Flete Refrigerado:</span>
              <span className="font-mono">
                {order.deliveryFee === 0 ? 'GRATIS' : `Bs. ${order.deliveryFee.toFixed(2)}`}
              </span>
            </div>

            <div className="pt-2 border-t border-stone-300 flex justify-between items-baseline font-black text-sm">
              <span className="text-stone-900">TOTAL PAGADO:</span>
              <span className="text-xl text-amber-700 font-mono">
                Bs. {order.total.toFixed(2)}
              </span>
            </div>
          </div>

          <div className="p-3 bg-amber-50 rounded-2xl border border-amber-200 flex items-center gap-3 text-xs text-amber-900">
            <ShieldCheck className="w-5 h-5 text-amber-700 shrink-0" />
            <div className="text-[11px]">
              <strong>Garantía de Frescura 100%:</strong> Huevos inspeccionados con ovoscopía antes del despacho. Total huevos en este pedido: <strong>{totalEggs} uds</strong>.
            </div>
          </div>

          <div className="text-center text-[10px] text-stone-400">
            Gracias por confiar en huevos frescos directos de granja.
            <br />
            Para consultas o pedidos: +591 762-99014
          </div>
        </div>

        <div className="p-4 border-t border-stone-100 bg-stone-50 flex justify-end gap-2 print:hidden">
          <button
            type="button"
            onClick={() => downloadOrderPdf(order.id, order.orderNumber)}
            className="px-4 py-2 rounded-xl text-xs font-bold bg-amber-600 hover:bg-amber-700 text-white flex items-center gap-1.5"
          >
            <FileDown className="w-3.5 h-3.5" />
            <span>Vista Previa / Guardar PDF</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 rounded-xl text-xs font-bold bg-stone-900 text-white hover:bg-stone-800"
          >
            Cerrar Recibo
          </button>
        </div>
      </div>
    </div>
  );
};
