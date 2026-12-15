import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { api } from '../services/api';
import {
  User,
  MapPin,
  Save,
  Plus,
  Trash2,
  Users,
  KeyRound,
  LogIn,
  UserPlus,
  LogOut,
  ShieldCheck,
  CheckCircle2,
  Clock,
  FileCode2,
  BarChart3,
  Shield,
} from 'lucide-react';
import { Address, PendingRecoveryNotice } from '../types';

export const AccountView: React.FC = () => {
  const {
    currentUser,
    isLoggedIn,
    updateUserProfile,
    updateUserAddresses,
    deliveryZones,
    setActiveTab,
    registeredUsers,
    accessLogs,
    refreshAccessLogs,
    isAdmin,
    setIsAdminModalOpen,
    logoutAdmin,
    setIsChangePinModalOpen,
    setIsAuthModalOpen,
    setAuthMode,
    logout,
  } = useApp();

  const [name, setName] = useState(currentUser?.name || '');
  const [email, setEmail] = useState(currentUser?.email || '');
  const [phone, setPhone] = useState(currentUser?.phone || '');
  const [recoveryNotices, setRecoveryNotices] = useState<PendingRecoveryNotice[]>([]);

  const [newStreet, setNewStreet] = useState('');
  const [newZoneId, setNewZoneId] = useState(deliveryZones[0]?.id || '');
  const [showAddAddr, setShowAddAddr] = useState(false);

  useEffect(() => {
    if (currentUser) {
      setName(currentUser.name);
      setEmail(currentUser.email);
      setPhone(currentUser.phone);
      refreshAccessLogs();
    }
  }, [currentUser, refreshAccessLogs]);

  useEffect(() => {
    if (!isAdmin) {
      setRecoveryNotices([]);
      return;
    }
    api.getRecoveryNotices().then(setRecoveryNotices).catch(() => {});
  }, [isAdmin]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) return;
    await updateUserProfile({ name, email, phone });
  };

  const handleAddAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser || !newStreet.trim()) return;

    const newAddr: Address = {
      id: `addr-${Date.now()}`,
      label: 'Mi Dirección',
      street: newStreet.trim(),
      reference: '',
      zoneId: newZoneId || deliveryZones[0]?.id || '',
      isDefault: false,
    };

    await updateUserAddresses([...currentUser.addresses, newAddr]);
    setNewStreet('');
    setShowAddAddr(false);
  };

  const handleDeleteAddress = async (id: string) => {
    if (!currentUser) return;
    await updateUserAddresses(currentUser.addresses.filter((a) => a.id !== id));
  };

  if (!isLoggedIn || !currentUser) {
    return (
      <div className="space-y-6">
        <div className="bg-gradient-to-br from-amber-500/10 via-amber-500/5 to-transparent bg-white rounded-3xl border border-amber-200/80 p-6 sm:p-8 text-center max-w-xl mx-auto shadow-xs space-y-6">
          <div className="w-16 h-16 bg-amber-500 text-stone-950 rounded-2xl flex items-center justify-center mx-auto shadow-sm">
            <User className="w-8 h-8" />
          </div>

          <div className="space-y-2">
            <h3 className="text-xl font-extrabold text-stone-900">
              Bienvenido a Huevos GyJ
            </h3>
            <p className="text-xs text-stone-600 max-w-md mx-auto leading-relaxed">
              Inicia sesión con tu cuenta existente o regístrate para realizar pedidos de huevos frescos de granja con entrega a domicilio y comprobante PDF.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 max-w-md mx-auto">
            <button
              type="button"
              onClick={() => {
                setAuthMode('login');
                setIsAuthModalOpen(true);
              }}
              className="w-full sm:w-auto flex-1 py-3 px-5 rounded-xl bg-stone-900 hover:bg-stone-800 text-white font-bold text-xs shadow-md transition-all active:scale-[0.98] flex items-center justify-center gap-2"
            >
              <LogIn className="w-4 h-4 text-amber-400" />
              <span>Iniciar Sesión</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setAuthMode('register');
                setIsAuthModalOpen(true);
              }}
              className="w-full sm:w-auto flex-1 py-3 px-5 rounded-xl bg-amber-500 hover:bg-amber-400 text-stone-950 font-extrabold text-xs shadow-md transition-all active:scale-[0.98] flex items-center justify-center gap-2"
            >
              <UserPlus className="w-4 h-4" />
              <span>Crear Cuenta Nueva</span>
            </button>
          </div>

          <div className="pt-6 border-t border-stone-200/70 text-left grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div className="flex items-start gap-2 text-stone-700">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              <span><strong>Cuenta única</strong> por correo o celular con contraseña encriptada.</span>
            </div>
            <div className="flex items-start gap-2 text-stone-700">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              <span><strong>Verificación CAPTCHA</strong> y protección contra intentos fallidos.</span>
            </div>
            <div className="flex items-start gap-2 text-stone-700">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              <span><strong>Precios por mayor y menor</strong> en docenas, maples y cajas master.</span>
            </div>
            <div className="flex items-start gap-2 text-stone-700">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              <span><strong>Recibos PDF e historial</strong> disponibles en cualquier dispositivo.</span>
            </div>
          </div>

          <div className="pt-3 border-t border-stone-200/70 flex flex-wrap items-center justify-center gap-3 text-[11px]">
            <button
              type="button"
              onClick={() => {
                setAuthMode('forgot');
                setIsAuthModalOpen(true);
              }}
              className="font-bold text-amber-800 hover:underline"
            >
              ¿Olvidaste tu contraseña? Recupérala aquí
            </button>
          </div>
        </div>

        {/* Barra inferior: Mi Cuenta y Acceso Administrativo */}
        <div className="bg-white rounded-2xl border border-stone-200 p-4 sm:p-5 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-stone-900">Mi Cuenta en Huevos GyJ</h2>
            <p className="text-xs text-stone-500 mt-0.5">
              Inicia sesión o crea una cuenta para disfrutar de entregas directas y seguimiento en PDF.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">

            <button
              type="button"
              onClick={() => setIsAdminModalOpen(true)}
              className="px-3.5 py-2 bg-stone-50 hover:bg-stone-100 text-stone-700 hover:text-stone-900 font-semibold text-xs rounded-xl border border-stone-200 flex items-center gap-1.5 transition-colors"
            >
              <ShieldCheck className="w-4 h-4 text-amber-600" />
              <span>Acceso Administrativo</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Cabecera Usuario Autenticado */}
      <div className="bg-white rounded-2xl border border-stone-200 p-4 sm:p-5 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-amber-500 text-stone-950 font-black text-lg flex items-center justify-center shadow-xs shrink-0">
              {currentUser.name.charAt(0).toUpperCase()}
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-lg sm:text-xl font-bold text-stone-900 truncate">
                  {currentUser.name}
                </h2>
                <span
                  className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${
                    isAdmin
                      ? 'bg-stone-900 text-amber-400'
                      : currentUser.accountType === 'mayorista_negocio'
                      ? 'bg-amber-100 text-amber-900 border border-amber-300'
                      : 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                  }`}
                >
                  {isAdmin
                    ? 'Administrador'
                    : currentUser.accountType === 'mayorista_negocio'
                    ? 'Mayorista B2B'
                    : 'Hogar / Particular'}
                </span>
              </div>
              <p className="text-xs text-stone-500 mt-0.5 truncate">
                {currentUser.email} • {currentUser.phone}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
            <button
              type="button"
              onClick={() => setIsChangePinModalOpen(true)}
              className="px-3 py-2 bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200/80 font-semibold text-xs rounded-xl flex items-center gap-1"
            >
              <KeyRound className="w-3.5 h-3.5 text-amber-700" />
              <span>Cambiar Clave</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('estadisticas')}
              className="px-3 py-2 bg-stone-100 hover:bg-stone-200 text-stone-800 font-semibold text-xs rounded-xl flex items-center gap-1"
            >
              <BarChart3 className="w-3.5 h-3.5 text-amber-600" />
              <span>Estadísticas</span>
            </button>

            {isAdmin && (
              <>
                <button
                  type="button"
                  onClick={() => setActiveTab('clientes')}
                  className="px-3 py-2 bg-stone-900 hover:bg-stone-800 text-white font-bold text-xs rounded-xl flex items-center gap-1.5"
                >
                  <Users className="w-3.5 h-3.5 text-amber-400" />
                  <span>Clientes ({registeredUsers.length})</span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab('accesos')}
                  className="px-3 py-2 bg-stone-900 hover:bg-stone-800 text-white font-bold text-xs rounded-xl flex items-center gap-1.5"
                >
                  <Shield className="w-3.5 h-3.5 text-amber-400" />
                  <span>Bitácora</span>
                </button>
              </>
            )}

            <button
              type="button"
              onClick={isAdmin ? logoutAdmin : logout}
              className="px-3 py-2 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 font-bold text-xs rounded-xl flex items-center gap-1 transition-colors"
            >
              <LogOut className="w-3.5 h-3.5 text-rose-600" />
              <span>Cerrar Sesión</span>
            </button>
          </div>
        </div>

        <div className="mt-4 pt-4 border-t border-stone-100 grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="p-3 bg-stone-50 rounded-xl border border-stone-200 flex items-center justify-between text-xs">
            <div>
              <span className="font-bold text-stone-900 block">
                {currentUser.accountType === 'mayorista_negocio'
                  ? 'Comercio / Negocio Mayorista'
                  : 'Consumidor Particular'}
              </span>
              <span className="text-[11px] text-stone-500">
                {currentUser.businessName
                  ? `${currentUser.businessName} ${currentUser.taxId ? `(NIT: ${currentUser.taxId})` : ''}`
                  : 'Consumo familiar diario'}
              </span>
            </div>
            <span className="px-2 py-0.5 rounded-md bg-amber-100 text-amber-900 font-bold text-[10px]">
              {currentUser.accountType === 'mayorista_negocio' ? 'Tarifa B2B' : 'Tarifa Menor'}
            </span>
          </div>

          <div className="p-3 bg-amber-50/70 rounded-xl border border-amber-200/80 flex items-center justify-between text-xs gap-2">
            <div className="min-w-0">
              <span className="font-bold text-amber-950 block">Dirección Predeterminada</span>
              <span className="text-[11px] text-amber-800 truncate block">
                {currentUser.addresses[0]?.street || 'Sin dirección asignada'}
              </span>
            </div>
            <span className="text-[11px] font-bold text-stone-600 bg-white px-2 py-1 rounded-lg border border-amber-200 shrink-0">
              {currentUser.addresses.length}{' '}
              {currentUser.addresses.length === 1 ? 'dirección' : 'direcciones'}
            </span>
          </div>
        </div>

        {isAdmin && (
          <div className="mt-4 pt-4 border-t border-stone-100 flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="text-stone-500">
              Documentación técnica de la API NestJS disponible en tiempo real:
            </span>
            <a
              href="/api/docs"
              target="_blank"
              rel="noopener noreferrer"
              className="px-3 py-1.5 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-900 font-bold inline-flex items-center gap-1.5"
            >
              <FileCode2 className="w-4 h-4 text-amber-600" />
              <span>Abrir Swagger UI (/api/docs)</span>
            </a>
          </div>
        )}
      </div>

      {/* Solicitudes activas de recuperación OTP (Solo Admin) */}
      {isAdmin && recoveryNotices.length > 0 && (
        <div className="bg-amber-50 rounded-2xl border border-amber-200 p-4 sm:p-5 space-y-3 text-xs">
          <div className="font-extrabold text-amber-950 flex items-center gap-2">
            <KeyRound className="w-4 h-4 text-amber-700" />
            <span>Códigos OTP de Recuperación Activos (Mesa de Ayuda Admin)</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {recoveryNotices.map((notice) => (
              <div
                key={notice.recoverySessionId}
                className="p-3 bg-white rounded-xl border border-amber-200 flex items-center justify-between gap-2"
              >
                <div className="min-w-0">
                  <div className="font-bold text-stone-900 truncate">{notice.userName}</div>
                  <div className="text-[11px] text-stone-500 truncate">{notice.email}</div>
                </div>
                <span className="font-mono font-black text-sm px-2.5 py-1 rounded-lg bg-stone-900 text-amber-400">
                  {notice.otpCode}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* Datos Personales */}
        <div className="bg-white rounded-2xl border border-stone-200 p-5 shadow-xs space-y-4">
          <h3 className="font-bold text-sm text-stone-900 flex items-center gap-2">
            <User className="w-4 h-4 text-amber-600" />
            <span>Datos Personales</span>
          </h3>

          <form onSubmit={handleSave} className="space-y-3 text-xs">
            <div>
              <label className="text-stone-600 font-semibold block mb-1">Nombre Completo:</label>
              <input
                type="text"
                required
                minLength={3}
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3 py-2 bg-stone-50 border border-stone-200 rounded-xl"
              />
            </div>

            <div>
              <label className="text-stone-600 font-semibold block mb-1">Correo Electrónico:</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3 py-2 bg-stone-50 border border-stone-200 rounded-xl"
              />
            </div>

            <div>
              <label className="text-stone-600 font-semibold block mb-1">Teléfono / WhatsApp:</label>
              <input
                type="text"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full px-3 py-2 bg-stone-50 border border-stone-200 rounded-xl"
              />
            </div>

            <button
              type="submit"
              className="w-full py-2.5 bg-amber-600 hover:bg-amber-700 text-white font-bold rounded-xl flex items-center justify-center gap-1.5 transition-colors"
            >
              <Save className="w-3.5 h-3.5" />
              <span>Guardar Cambios</span>
            </button>
          </form>
        </div>

        {/* Direcciones Guardadas */}
        <div className="bg-white rounded-2xl border border-stone-200 p-5 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-sm text-stone-900 flex items-center gap-2">
              <MapPin className="w-4 h-4 text-amber-600" />
              <span>Mis Direcciones de Entrega</span>
            </h3>

            <button
              type="button"
              onClick={() => setShowAddAddr(!showAddAddr)}
              className="text-xs font-bold text-amber-700 hover:underline flex items-center gap-1"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Añadir</span>
            </button>
          </div>

          <div className="space-y-2">
            {currentUser.addresses.map((a) => (
              <div
                key={a.id}
                className="p-3 bg-stone-50 rounded-xl border border-stone-200 flex items-center justify-between text-xs"
              >
                <div>
                  <div className="font-bold text-stone-900">{a.label}</div>
                  <div className="text-stone-600 mt-0.5">{a.street}</div>
                </div>

                {currentUser.addresses.length > 1 && (
                  <button
                    type="button"
                    onClick={() => handleDeleteAddress(a.id)}
                    className="p-1 text-stone-400 hover:text-rose-600"
                    title="Eliminar"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            ))}
          </div>

          {showAddAddr && (
            <form onSubmit={handleAddAddress} className="pt-2 border-t border-stone-100 space-y-2 text-xs">
              <div>
                <label className="text-stone-600 font-semibold block mb-1">Zona:</label>
                <select
                  value={newZoneId}
                  onChange={(e) => setNewZoneId(e.target.value)}
                  className="w-full px-3 py-2 bg-stone-50 border border-stone-200 rounded-xl"
                >
                  {deliveryZones.map((z) => (
                    <option key={z.id} value={z.id}>
                      {z.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-stone-600 font-semibold block mb-1">Dirección exacta:</label>
                <input
                  type="text"
                  required
                  placeholder="Calle, número, edificio..."
                  value={newStreet}
                  onChange={(e) => setNewStreet(e.target.value)}
                  className="w-full px-3 py-2 bg-stone-50 border border-stone-200 rounded-xl"
                />
              </div>

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddAddr(false)}
                  className="px-3 py-1.5 border border-stone-200 rounded-lg text-stone-600"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-3 py-1.5 bg-amber-600 text-white rounded-lg font-bold"
                >
                  Guardar
                </button>
              </div>
            </form>
          )}
        </div>
      </div>

      {/* Últimos accesos personales */}
      <div className="bg-white rounded-2xl border border-stone-200 p-5 shadow-xs space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="font-bold text-sm text-stone-900 flex items-center gap-2">
            <Clock className="w-4 h-4 text-amber-600" />
            <span>Mi Historial Reciente de Ingresos y Salidas</span>
          </h3>
          {isAdmin && (
            <button
              type="button"
              onClick={() => setActiveTab('accesos')}
              className="text-xs font-bold text-amber-700 hover:underline"
            >
              Ver bitácora completa
            </button>
          )}
        </div>

        {accessLogs.length === 0 ? (
          <p className="text-xs text-stone-400">Sin eventos registrados en esta sesión.</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
            {accessLogs.slice(0, 6).map((log) => (
              <div
                key={log.id}
                className="p-2.5 rounded-xl bg-stone-50 border border-stone-200 flex items-center justify-between gap-2"
              >
                <div className="min-w-0">
                  <div className="font-bold text-stone-800 truncate">
                    {log.fecha} • {log.hora}
                  </div>
                  <div className="text-[11px] text-stone-500 truncate">
                    {log.browser} • IP: {log.ip}
                  </div>
                </div>
                <span
                  className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase shrink-0 ${
                    log.evento === 'ingreso'
                      ? 'bg-emerald-100 text-emerald-800'
                      : 'bg-amber-100 text-amber-900'
                  }`}
                >
                  {log.evento}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
