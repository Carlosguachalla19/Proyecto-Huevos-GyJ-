import React, { useState } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Navbar } from './components/Navbar';
import { ProductCard } from './components/ProductCard';
import { ProductModal } from './components/ProductModal';
import { OrderHistoryView } from './components/OrderHistoryView';
import { AccountView } from './components/AccountView';
import { CustomersTableView } from './components/CustomersTableView';
import { AdminLoginModal } from './components/AdminLoginModal';
import { EditProductModal } from './components/EditProductModal';
import { ChangeAdminPinModal } from './components/ChangeAdminPinModal';
import { CartDrawer } from './components/CartDrawer';
import { CheckoutModal } from './components/CheckoutModal';
import { OrderReceiptModal } from './components/OrderReceiptModal';
import { AuthModal } from './components/AuthModal';
import { StatsAndReportsView } from './components/StatsAndReportsView';
import { AccessLogsView } from './components/AccessLogsView';
import { PdfPreviewModal } from './components/PdfPreviewModal';
import { Product } from './types';
import {
  Egg,
  Building2,
  Search,
  Truck,
  Lock,
  Plus,
  KeyRound,
  FileCode2,
  FileDown,
  RotateCcw,
  Archive,
} from 'lucide-react';

const MainAppContent: React.FC = () => {
  const {
    products,
    deletedProducts,
    restoreProduct,
    activeMode,
    setActiveMode,
    activeTab,
    activeReceiptOrder,
    setActiveReceiptOrder,
    notification,
    isAdmin,
    setIsAdminModalOpen,
    logoutAdmin,
    setEditingProduct,
    setIsChangePinModalOpen,
    downloadSalesPdf,
  } = useApp();

  const [selectedProductForModal, setSelectedProductForModal] = useState<Product | null>(null);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [showDeletedProducts, setShowDeletedProducts] = useState(false);

  const filteredProducts = products.filter(
    (p) =>
      searchQuery === '' ||
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.tagline.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  return (
    <div className="min-h-screen bg-stone-50 font-sans text-stone-900 flex flex-col">
      {notification && (
        <div className="fixed bottom-5 right-4 left-4 sm:left-auto z-50 bg-stone-900 text-white px-4 py-2.5 rounded-xl text-xs font-semibold shadow-lg flex items-center gap-2 max-w-md ml-auto">
          <span className="w-2 h-2 rounded-full bg-emerald-400 shrink-0" />
          <span>{notification}</span>
        </div>
      )}

      <Navbar />

      <main className="flex-1 max-w-5xl w-full mx-auto px-3 sm:px-4 py-5 sm:py-6">
        {/* PESTAÑA: COMPRAR HUEVOS */}
        {activeTab === 'catalogo' && (
          <div className="space-y-6">
            {isAdmin && (
              <div className="bg-stone-900 text-white rounded-2xl p-4 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs border border-stone-800">
                <div className="flex items-center gap-2.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-400 animate-pulse shrink-0" />
                  <div>
                    <span className="font-extrabold text-amber-300">Modo Administrador Activo</span>
                    <p className="text-stone-300 text-[11px]">
                      Edita precios desde cualquier tarjeta o descarga el reporte ejecutivo en PDF.
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
                  <button
                    type="button"
                    onClick={() =>
                      setEditingProduct({
                        id: `new-${Date.now()}`,
                        name: 'Nuevo Huevo Seleccionado',
                        type: 'blanco',
                        tagline: 'Huevos frescos de granja',
                        description: 'Descripción del nuevo producto avícola.',
                        origin: 'Granja Los Álamos, Cochabamba',
                        freshnessGuarantee: 'Recolectado hoy - Max 48 hrs',
                        weightClass: '60g - 68g por huevo',
                        yolkColor: 'Intensa dorada 100% natural',
                        image:
                          'https://images.unsplash.com/photo-1582722872445-44dc5f7e3c8f?auto=format&fit=crop&w=800&q=80',
                        stockMaples: 150,
                        rating: 5.0,
                        reviewsCount: 1,
                        retailOptions: [
                          {
                            id: `r1-${Date.now()}`,
                            name: 'Docena (12 uds)',
                            eggCount: 12,
                            price: 18.0,
                            unitPricePerEgg: 1.5,
                            minUnits: 1,
                          },
                          {
                            id: `r2-${Date.now()}`,
                            name: 'Maple (30 uds)',
                            eggCount: 30,
                            price: 42.0,
                            unitPricePerEgg: 1.4,
                            minUnits: 1,
                          },
                        ],
                        wholesaleOptions: [
                          {
                            id: `w1-${Date.now()}`,
                            name: 'Caja 6 Maples (180 uds)',
                            eggCount: 180,
                            price: 215.0,
                            unitPricePerEgg: 1.19,
                            minUnits: 1,
                          },
                          {
                            id: `w2-${Date.now()}`,
                            name: 'Caja Master (360 uds)',
                            eggCount: 360,
                            price: 395.0,
                            unitPricePerEgg: 1.1,
                            minUnits: 1,
                          },
                        ],
                      })
                    }
                    className="flex-1 sm:flex-initial px-3.5 py-2 bg-amber-500 hover:bg-amber-400 text-stone-950 font-black rounded-xl flex items-center justify-center gap-1.5 shadow-xs transition-colors"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Agregar Producto</span>
                  </button>

                  <button
                    type="button"
                    onClick={downloadSalesPdf}
                    className="px-3 py-2 bg-stone-800 hover:bg-stone-700 text-stone-200 border border-stone-700 rounded-xl flex items-center justify-center gap-1.5 font-semibold"
                    title="Vista previa y descarga del reporte PDF"
                  >
                    <FileDown className="w-3.5 h-3.5 text-amber-400" />
                    <span>PDF</span>
                  </button>

                  <a
                    href="/api/docs"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3 py-2 bg-stone-800 hover:bg-stone-700 text-stone-200 border border-stone-700 rounded-xl flex items-center justify-center gap-1.5 font-semibold"
                  >
                    <FileCode2 className="w-3.5 h-3.5 text-amber-400" />
                    <span>Swagger API</span>
                  </a>

                  <button
                    type="button"
                    onClick={() => setIsChangePinModalOpen(true)}
                    className="px-3 py-2 bg-stone-800 hover:bg-stone-700 text-stone-200 border border-stone-700 rounded-xl flex items-center justify-center gap-1.5 font-semibold"
                  >
                    <KeyRound className="w-3.5 h-3.5 text-amber-400" />
                    <span>Cambiar Clave</span>
                  </button>
                </div>
              </div>
            )}

            {/* Banner entrega */}
            <div className="bg-amber-50 border border-amber-200/80 rounded-2xl p-4 flex items-center justify-between gap-3 text-xs">
              <div className="flex items-center gap-2.5 text-stone-800">
                <Truck className="w-5 h-5 text-amber-600 shrink-0" />
                <span>
                  <strong>Entrega a domicilio:</strong> Llevamos tus huevos frescos directo a tu puerta o negocio.
                </span>
              </div>
            </div>

            {/* Selector Menor vs Mayor */}
            <div className="bg-white rounded-2xl border border-stone-200 p-2 shadow-xs">
              <div className="text-xs font-bold text-stone-500 px-3 pt-2 pb-1">
                Selecciona cómo deseas comprar:
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setActiveMode('menor')}
                  className={`p-3 rounded-xl text-left transition-all ${
                    activeMode === 'menor'
                      ? 'bg-amber-500 text-white shadow-xs font-bold'
                      : 'bg-stone-50 hover:bg-stone-100 text-stone-700'
                  }`}
                >
                  <div className="flex items-center gap-2 text-sm font-bold">
                    <Egg className="w-4 h-4" />
                    <span>Precio al Menor</span>
                  </div>
                  <p className={`text-xs mt-0.5 ${activeMode === 'menor' ? 'text-amber-100' : 'text-stone-500'}`}>
                    Docenas y Maples (para el consumo de casa)
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveMode('mayor')}
                  className={`p-3 rounded-xl text-left transition-all ${
                    activeMode === 'mayor'
                      ? 'bg-amber-600 text-white shadow-xs font-bold'
                      : 'bg-stone-50 hover:bg-stone-100 text-stone-700'
                  }`}
                >
                  <div className="flex items-center gap-2 text-sm font-bold">
                    <Building2 className="w-4 h-4" />
                    <span>Precio por Mayor</span>
                  </div>
                  <p className={`text-xs mt-0.5 ${activeMode === 'mayor' ? 'text-amber-100' : 'text-stone-500'}`}>
                    Cajas de 180 y 360 huevos con descuento
                  </p>
                </button>
              </div>
            </div>

            {/* Buscador */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="relative flex-1 sm:max-w-sm">
                <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Buscar tipo de huevo..."
                  className="w-full pl-9 pr-3 py-2 rounded-xl bg-white border border-stone-200 text-xs text-stone-900 focus:outline-none focus:ring-2 focus:ring-amber-500/20"
                />
              </div>

              <div className="text-xs text-stone-500">
                Mostrando <strong>{filteredProducts.length}</strong> productos
              </div>
            </div>

            {/* Catálogo */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {filteredProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  onOpenDetails={setSelectedProductForModal}
                />
              ))}
            </div>

            {isAdmin && deletedProducts.length > 0 && (
              <div className="bg-white rounded-2xl border border-rose-200/80 p-4 shadow-xs space-y-3 text-xs">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-rose-900 font-bold">
                    <Archive className="w-4 h-4 text-rose-600" />
                    <span>
                      Papelera Lógica de Productos ({deletedProducts.length})
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowDeletedProducts((v) => !v)}
                    className="px-3 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-800 font-bold transition-colors"
                  >
                    {showDeletedProducts ? 'Ocultar Papelera' : 'Ver Eliminados y Restaurar'}
                  </button>
                </div>

                {showDeletedProducts && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2 border-t border-rose-100">
                    {deletedProducts.map((prod) => (
                      <div
                        key={prod.id}
                        className="flex items-center justify-between gap-3 p-3 rounded-xl bg-stone-50 border border-stone-200"
                      >
                        <div className="min-w-0">
                          <div className="font-bold text-stone-800 truncate">
                            {prod.name}
                          </div>
                          <div className="text-[11px] text-stone-500">
                            Baja lógica:{' '}
                            {prod.deletedAt
                              ? new Date(prod.deletedAt).toLocaleString('es-BO')
                              : 'Reciente'}
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => restoreProduct(prod.id)}
                          className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold flex items-center gap-1 shrink-0"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                          <span>Restaurar</span>
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {activeTab === 'historial' && <OrderHistoryView />}

        {activeTab === 'estadisticas' && <StatsAndReportsView />}

        {activeTab === 'clientes' &&
          (isAdmin ? (
            <CustomersTableView />
          ) : (
            <ProtectedAdminFallback onUnlock={() => setIsAdminModalOpen(true)} />
          ))}

        {activeTab === 'accesos' &&
          (isAdmin ? (
            <AccessLogsView />
          ) : (
            <ProtectedAdminFallback onUnlock={() => setIsAdminModalOpen(true)} />
          ))}

        {activeTab === 'cuenta' && <AccountView />}
      </main>

      {/* Footer */}
      <footer className="mt-12 bg-white border-t border-stone-200 py-6 text-center text-xs text-stone-500">
        <div className="max-w-5xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-3">
          <span>
            <strong>Huevos GyJ</strong> • Venta de huevos por mayor y menor
          </span>

          <div className="flex flex-wrap items-center justify-center gap-3">
            <span>Pedidos: +591 762-99014</span>
            {isAdmin && (
              <>
                <span className="text-stone-300">•</span>
                <a
                  href="/api/docs"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-stone-500 hover:text-stone-900 flex items-center gap-1 transition-colors"
                >
                  <FileCode2 className="w-3.5 h-3.5 text-amber-600" />
                  <span>Swagger API</span>
                </a>
              </>
            )}
            <span className="text-stone-300">•</span>
            {isAdmin ? (
              <button
                type="button"
                onClick={logoutAdmin}
                className="text-amber-800 font-bold hover:underline flex items-center gap-1"
              >
                <span>Modo Admin Activo (Cerrar)</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setIsAdminModalOpen(true)}
                className="text-stone-400 hover:text-stone-700 flex items-center gap-1 transition-colors"
              >
                <Lock className="w-3 h-3" />
                <span>Acceso Admin</span>
              </button>
            )}
          </div>
        </div>
      </footer>

      {/* Modales */}
      <CartDrawer onOpenCheckout={() => setIsCheckoutOpen(true)} />

      <CheckoutModal
        isOpen={isCheckoutOpen}
        onClose={() => setIsCheckoutOpen(false)}
        onSuccess={(createdOrder) => {
          setIsCheckoutOpen(false);
          setActiveReceiptOrder(createdOrder);
        }}
      />

      <ProductModal
        product={selectedProductForModal}
        onClose={() => setSelectedProductForModal(null)}
      />

      <OrderReceiptModal
        order={activeReceiptOrder}
        onClose={() => setActiveReceiptOrder(null)}
      />

      <AuthModal />
      <AdminLoginModal />
      <EditProductModal />
      <ChangeAdminPinModal />
      <PdfPreviewModal />
    </div>
  );
};

const ProtectedAdminFallback: React.FC<{ onUnlock: () => void }> = ({ onUnlock }) => (
  <div className="bg-white rounded-3xl border border-stone-200 p-8 sm:p-12 text-center space-y-4 max-w-md mx-auto shadow-sm my-8">
    <div className="w-14 h-14 bg-amber-100 text-amber-800 rounded-2xl flex items-center justify-center mx-auto shadow-xs">
      <Lock className="w-7 h-7 text-amber-700" />
    </div>
    <div className="space-y-1.5">
      <h3 className="font-extrabold text-stone-900 text-lg">Área Exclusiva de Administración</h3>
      <p className="text-xs text-stone-500 leading-relaxed">
        Esta sección está protegida por rol administrativo. Inicia sesión como administrador para acceder.
      </p>
    </div>
    <button
      type="button"
      onClick={onUnlock}
      className="w-full py-2.5 px-4 bg-stone-900 hover:bg-stone-800 text-white font-bold text-xs rounded-xl shadow-md"
    >
      Ingresar como Administrador
    </button>
  </div>
);

export default function App() {
  return (
    <AppProvider>
      <MainAppContent />
    </AppProvider>
  );
}
