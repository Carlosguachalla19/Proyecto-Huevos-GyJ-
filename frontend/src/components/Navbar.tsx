import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { ActiveTab } from '../types';
import {
  Egg,
  ShoppingCart,
  User,
  History,
  Users,
  LogOut,
  KeyRound,
  LogIn,
  UserPlus,
  BarChart3,
  Shield,
  Menu,
  X,
  Lock,
  ShoppingBag,
  FileCode2,
} from 'lucide-react';

const TAB_LABELS: Record<ActiveTab, string> = {
  catalogo: 'Comprar',
  historial: 'Mis Compras',
  estadisticas: 'Estadísticas',
  cuenta: 'Mi Cuenta',
  clientes: 'Clientes',
  accesos: 'Bitácora',
};

export const Navbar: React.FC = () => {
  const {
    activeTab,
    setActiveTab,
    cartCount,
    cartSubtotal,
    setIsCartOpen,
    orders,
    isAdmin,
    logout,
    setIsChangePinModalOpen,
    setIsAdminModalOpen,
    currentUser,
    isLoggedIn,
    setIsAuthModalOpen,
    setAuthMode,
  } = useApp();

  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('keydown', handleKey);
    };
  }, []);

  const navigate = (tab: ActiveTab) => {
    setActiveTab(tab);
    setMenuOpen(false);
  };

  return (
    <>
      <header className="sticky top-0 z-40 bg-white border-b border-stone-200 shadow-xs">
        <div className="max-w-5xl mx-auto px-3 sm:px-4 h-16 flex items-center justify-between gap-4">
          {/* Lado Izquierdo: Botón Menú + Marca */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-expanded={menuOpen}
              aria-haspopup="menu"
              aria-label="Abrir menú principal"
              className={`px-3 py-2 rounded-xl border text-xs font-bold flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 ${
                menuOpen
                  ? 'bg-stone-900 text-white border-stone-900'
                  : 'bg-stone-50 hover:bg-stone-100 text-stone-800 border-stone-200'
              }`}
            >
              {menuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
              <span>Menú</span>
              <span
                className={`hidden md:inline font-medium ${
                  menuOpen ? 'text-stone-300' : 'text-stone-500'
                }`}
              >
                · {TAB_LABELS[activeTab]}
              </span>
            </button>

            <button
              type="button"
              onClick={() => navigate('catalogo')}
              className="flex items-center gap-2 text-left cursor-pointer select-none whitespace-nowrap shrink-0"
            >
              <div className="w-9 h-9 rounded-xl bg-amber-500 text-white flex items-center justify-center shadow-xs shrink-0">
                <Egg className="w-5 h-5" />
              </div>
              <span className="text-lg sm:text-xl font-bold tracking-tight text-stone-900">
                Huevos <span className="text-amber-600">GyJ</span>
              </span>
            </button>
          </div>

          {/* Lado Derecho: Acción Rápida + Carrito */}
          <div className="flex items-center gap-2 shrink-0">
            {!isLoggedIn ? (
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  setAuthMode('login');
                  setIsAuthModalOpen(true);
                }}
                className="hidden sm:flex items-center gap-1.5 px-3 py-2 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200/80 text-xs font-bold transition-colors whitespace-nowrap shrink-0"
              >
                <LogIn className="w-3.5 h-3.5 text-amber-700" />
                <span>Entrar</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => navigate('cuenta')}
                className="hidden sm:flex items-center gap-1.5 px-3 py-2 rounded-xl bg-stone-50 hover:bg-stone-100 border border-stone-200 text-xs font-semibold text-stone-800 whitespace-nowrap shrink-0"
              >
                <User className="w-3.5 h-3.5 text-amber-600" />
                <span className="max-w-[100px] truncate">{currentUser?.name.split(' ')[0]}</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                setMenuOpen(false);
                setIsCartOpen(true);
              }}
              className="flex items-center gap-2 bg-stone-900 hover:bg-stone-800 text-white px-3 py-2 rounded-xl text-xs font-bold transition-transform active:scale-95 shadow-xs whitespace-nowrap shrink-0"
            >
              <div className="relative">
                <ShoppingCart className="w-4 h-4" />
                {cartCount > 0 && (
                  <span className="absolute -top-2 -right-2 bg-amber-500 text-stone-900 text-[10px] font-black w-4 h-4 rounded-full flex items-center justify-center tabular-nums">
                    {cartCount}
                  </span>
                )}
              </div>
              <span className="hidden sm:inline tabular-nums">Bs. {cartSubtotal.toFixed(2)}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Menú Lateral Izquierdo */}
      {menuOpen && (
        <div
          className="fixed inset-0 z-50 flex"
          role="dialog"
          aria-modal="true"
          aria-label="Menú principal"
        >
          {/* Fondo oscuro */}
          <div
            className="fixed inset-0 bg-black/45 backdrop-blur-xs"
            onClick={() => setMenuOpen(false)}
          />

          {/* Panel izquierdo */}
          <aside
            role="menu"
            className="relative z-10 w-72 max-w-[85vw] h-full bg-white border-r border-stone-200 shadow-2xl flex flex-col justify-between overflow-y-auto"
          >
            <div>
              {/* Cabecera del menú */}
              <div className="h-16 px-4 border-b border-stone-200 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-amber-500 text-white flex items-center justify-center">
                    <Egg className="w-4 h-4" />
                  </div>
                  <span className="font-bold text-base text-stone-900">
                    Huevos <span className="text-amber-600">GyJ</span>
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setMenuOpen(false)}
                  className="p-1.5 rounded-xl text-stone-400 hover:text-stone-800 hover:bg-stone-100"
                  aria-label="Cerrar menú"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-3.5 space-y-5 text-xs">
                {/* Sección 1: Tienda y Pedidos */}
                <div className="space-y-1">
                  <div className="px-2.5 pb-1 text-[11px] font-bold text-stone-400">
                    Tienda y Pedidos
                  </div>

                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => navigate('catalogo')}
                    className={`w-full text-left px-3 py-2.5 rounded-xl flex items-center gap-2.5 font-semibold transition-colors ${
                      activeTab === 'catalogo'
                        ? 'bg-amber-50 text-amber-900 font-bold'
                        : 'text-stone-700 hover:bg-stone-50'
                    }`}
                  >
                    <ShoppingBag className="w-4 h-4 text-amber-600 shrink-0" />
                    <span>Comprar Huevos</span>
                  </button>

                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => navigate('historial')}
                    className={`w-full text-left px-3 py-2.5 rounded-xl flex items-center justify-between font-semibold transition-colors ${
                      activeTab === 'historial'
                        ? 'bg-amber-50 text-amber-900 font-bold'
                        : 'text-stone-700 hover:bg-stone-50'
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      <History className="w-4 h-4 text-amber-600 shrink-0" />
                      <span>Mis Compras</span>
                    </span>
                    {orders.length > 0 && (
                      <span className="text-[11px] text-stone-500 tabular-nums">{orders.length}</span>
                    )}
                  </button>

                  {isLoggedIn && (
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => navigate('estadisticas')}
                      className={`w-full text-left px-3 py-2.5 rounded-xl flex items-center gap-2.5 font-semibold transition-colors ${
                        activeTab === 'estadisticas'
                          ? 'bg-amber-50 text-amber-900 font-bold'
                          : 'text-stone-700 hover:bg-stone-50'
                      }`}
                    >
                      <BarChart3 className="w-4 h-4 text-amber-600 shrink-0" />
                      <span>Estadísticas y Gráficos</span>
                    </button>
                  )}
                </div>

                {/* Sección 2: Administración */}
                <div className="space-y-1 pt-3 border-t border-stone-100">
                  <div className="px-2.5 pb-1 text-[11px] font-bold text-stone-400">
                    Administración
                  </div>

                  {isAdmin ? (
                    <>
                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => navigate('clientes')}
                        className={`w-full text-left px-3 py-2.5 rounded-xl flex items-center gap-2.5 font-semibold transition-colors ${
                          activeTab === 'clientes'
                            ? 'bg-stone-900 text-white font-bold'
                            : 'text-stone-700 hover:bg-stone-50'
                        }`}
                      >
                        <Users className="w-4 h-4 text-amber-600 shrink-0" />
                        <span>Clientes Registrados (Admin)</span>
                      </button>

                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => navigate('accesos')}
                        className={`w-full text-left px-3 py-2.5 rounded-xl flex items-center gap-2.5 font-semibold transition-colors ${
                          activeTab === 'accesos'
                            ? 'bg-stone-900 text-white font-bold'
                            : 'text-stone-700 hover:bg-stone-50'
                        }`}
                      >
                        <Shield className="w-4 h-4 text-amber-600 shrink-0" />
                        <span>Bitácora de Accesos (Admin)</span>
                      </button>

                      <a
                        href="/api/docs"
                        target="_blank"
                        rel="noopener noreferrer"
                        role="menuitem"
                        onClick={() => setMenuOpen(false)}
                        className="w-full text-left px-3 py-2.5 rounded-xl flex items-center gap-2.5 font-semibold text-stone-700 hover:bg-stone-50 transition-colors"
                      >
                        <FileCode2 className="w-4 h-4 text-amber-600 shrink-0" />
                        <span>Swagger API (/api/docs)</span>
                      </a>
                    </>
                  ) : (
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setMenuOpen(false);
                        setIsAdminModalOpen(true);
                      }}
                      className="w-full text-left px-3 py-2.5 rounded-xl flex items-center gap-2.5 font-semibold text-stone-700 hover:bg-stone-50 transition-colors"
                    >
                      <Lock className="w-4 h-4 text-stone-500 shrink-0" />
                      <span>Acceso Administrador</span>
                    </button>
                  )}
                </div>

                {/* Sección 3: Cuenta y Seguridad */}
                <div className="space-y-1 pt-3 border-t border-stone-100">
                  <div className="px-2.5 pb-1 text-[11px] font-bold text-stone-400">
                    Cuenta y Seguridad
                  </div>

                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => navigate('cuenta')}
                    className={`w-full text-left px-3 py-2.5 rounded-xl flex items-center justify-between font-semibold transition-colors ${
                      activeTab === 'cuenta'
                        ? 'bg-amber-50 text-amber-900 font-bold'
                        : 'text-stone-700 hover:bg-stone-50'
                    }`}
                  >
                    <span className="flex items-center gap-2.5 min-w-0">
                      <User className="w-4 h-4 text-amber-600 shrink-0" />
                      <span className="truncate">
                        {isLoggedIn && currentUser ? currentUser.name : 'Mi Cuenta'}
                      </span>
                    </span>
                  </button>

                  {!isLoggedIn ? (
                    <div className="grid grid-cols-1 gap-2 pt-2">
                      <button
                        type="button"
                        onClick={() => {
                          setMenuOpen(false);
                          setAuthMode('login');
                          setIsAuthModalOpen(true);
                        }}
                        className="w-full px-3 py-2.5 rounded-xl bg-stone-900 hover:bg-stone-800 text-white font-bold flex items-center justify-center gap-1.5"
                      >
                        <LogIn className="w-3.5 h-3.5 text-amber-400" />
                        <span>Iniciar Sesión</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setMenuOpen(false);
                          setAuthMode('register');
                          setIsAuthModalOpen(true);
                        }}
                        className="w-full px-3 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-stone-950 font-bold flex items-center justify-center gap-1.5"
                      >
                        <UserPlus className="w-3.5 h-3.5" />
                        <span>Crear Cuenta Nueva</span>
                      </button>
                    </div>
                  ) : (
                    <>
                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => {
                          setMenuOpen(false);
                          setIsChangePinModalOpen(true);
                        }}
                        className="w-full text-left px-3 py-2.5 rounded-xl flex items-center gap-2.5 font-semibold text-stone-700 hover:bg-stone-50 transition-colors"
                      >
                        <KeyRound className="w-4 h-4 text-amber-600 shrink-0" />
                        <span>Cambiar Contraseña</span>
                      </button>

                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => {
                          setMenuOpen(false);
                          logout();
                        }}
                        className="w-full text-left px-3 py-2.5 rounded-xl flex items-center gap-2.5 font-semibold text-rose-700 hover:bg-rose-50 transition-colors"
                      >
                        <LogOut className="w-4 h-4 text-rose-600 shrink-0" />
                        <span>Cerrar Sesión</span>
                      </button>
                    </>
                  )}
                </div>
              </div>
            </div>

            <div className="p-3.5 border-t border-stone-100 text-[11px] text-stone-500">
              Huevos GyJ · Venta por mayor y menor
            </div>
          </aside>
        </div>
      )}
    </>
  );
};
