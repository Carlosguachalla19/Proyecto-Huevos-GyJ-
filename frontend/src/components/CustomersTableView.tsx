import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { DatabaseStatus, UserAccount } from '../types';
import { api } from '../services/api';
import {
  PasswordStrengthMeter,
  evaluateLocalPasswordStrength,
} from './PasswordStrengthMeter';
import {
  Users,
  Search,
  Building2,
  Home,
  Phone,
  Mail,
  MapPin,
  Download,
  Plus,
  X,
  ExternalLink,
  MessageCircle,
  Trash2,
  LogOut,
  KeyRound,
  AlertCircle,
  FileDown,
  Database,
  RotateCcw,
  Archive,
} from 'lucide-react';

export const CustomersTableView: React.FC = () => {
  const {
    registeredUsers,
    refreshUsers,
    currentUser,
    createCustomerByAdmin,
    deleteCustomerByAdmin,
    restoreCustomerByAdmin,
    deliveryZones,
    logoutAdmin,
    setIsChangePinModalOpen,
    downloadSalesPdf,
  } = useApp();

  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState<
    'all' | 'hogar' | 'mayorista_negocio' | 'deleted'
  >('all');
  const [selectedUserForDetail, setSelectedUserForDetail] = useState<UserAccount | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [isNewUserModalOpen, setIsNewUserModalOpen] = useState(false);

  // Form states for new customer
  const [newName, setNewName] = useState('');
  const [newPhone, setNewPhone] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [newAccountType, setNewAccountType] = useState<'hogar' | 'mayorista_negocio'>('hogar');
  const [newBusinessName, setNewBusinessName] = useState('');
  const [newTaxId, setNewTaxId] = useState('');
  const [newStreet, setNewStreet] = useState('');
  const [newZoneId, setNewZoneId] = useState(deliveryZones[0]?.id || 'zone-sur');
  const [newNotes, setNewNotes] = useState('');
  const [createError, setCreateError] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const [dbStatus, setDbStatus] = useState<DatabaseStatus | null>(null);

  useEffect(() => {
    refreshUsers();
    if (currentUser?.role === 'admin') {
      api
        .getDatabaseStatus()
        .then(setDbStatus)
        .catch(() => setDbStatus(null));
    }
  }, [refreshUsers, currentUser?.role]);

  const activeUsers = registeredUsers.filter((u) => !u.isDeleted);
  const deletedUsers = registeredUsers.filter((u) => Boolean(u.isDeleted));

  const filteredUsers = registeredUsers.filter((user) => {
    const matchesSearch =
      user.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      user.phone.includes(searchQuery) ||
      user.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (user.businessName && user.businessName.toLowerCase().includes(searchQuery.toLowerCase()));

    if (filterType === 'deleted') {
      return matchesSearch && Boolean(user.isDeleted);
    }
    const matchesType =
      !user.isDeleted && (filterType === 'all' || user.accountType === filterType);
    return matchesSearch && matchesType;
  });

  const totalUsersCount = activeUsers.length;
  const wholesaleCount = activeUsers.filter((u) => u.accountType === 'mayorista_negocio').length;
  const retailCount = activeUsers.filter((u) => u.accountType === 'hogar').length;
  const deletedCount = deletedUsers.length;
  const totalRevenue = activeUsers.reduce((sum, u) => sum + (u.totalSpent || 0), 0);

  const handleExportCSV = () => {
    const headers = [
      'ID',
      'Nombre',
      'Rol',
      'Estado',
      'Tipo',
      'Empresa / Negocio',
      'NIT/RUC',
      'Telefono',
      'Email',
      'Zona Principal',
      'Direccion',
      'Pedidos',
      'Total Gastado (Bs)',
      'Fecha Registro',
    ];
    const rows = registeredUsers.map((u) => [
      u.id,
      `"${u.name.replace(/"/g, '""')}"`,
      u.role || 'cliente',
      u.isDeleted ? 'Eliminado Logico' : 'Activo',
      u.accountType === 'mayorista_negocio' ? 'Mayorista B2B' : 'Hogar',
      `"${(u.businessName || '-').replace(/"/g, '""')}"`,
      `"${(u.taxId || '-').replace(/"/g, '""')}"`,
      `"${u.phone}"`,
      `"${u.email}"`,
      `"${u.addresses[0]?.zoneId || '-'}"`,
      `"${(u.addresses[0]?.street || '-').replace(/"/g, '""')}"`,
      u.totalOrdersCount || 0,
      (u.totalSpent || 0).toFixed(2),
      u.registeredAt || '-',
    ]);

    const csvContent = '\uFEFF' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `clientes_huevos_gyj_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const handleCreateCustomer = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreateError(null);

    const strength = evaluateLocalPasswordStrength(newPassword);
    if (!strength.isAcceptable) {
      setCreateError('La contraseña inicial debe tener nivel Intermedio o Fuerte (mín. 8 caracteres, mayúsculas y números).');
      return;
    }

    setCreating(true);
    try {
      await createCustomerByAdmin({
        name: newName.trim(),
        phone: newPhone.trim(),
        email: newEmail.trim(),
        password: newPassword,
        accountType: newAccountType,
        businessName: newAccountType === 'mayorista_negocio' ? newBusinessName.trim() : undefined,
        taxId: newAccountType === 'mayorista_negocio' ? newTaxId.trim() : undefined,
        street: newStreet.trim() || undefined,
        zoneId: newZoneId,
        notes: newNotes.trim() || undefined,
      });

      setNewName('');
      setNewPhone('');
      setNewEmail('');
      setNewPassword('');
      setNewBusinessName('');
      setNewTaxId('');
      setNewStreet('');
      setNewNotes('');
      setIsNewUserModalOpen(false);
    } catch (err) {
      setCreateError(err instanceof Error ? err.message : 'No se pudo registrar el cliente.');
    } finally {
      setCreating(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Cabecera */}
      <div className="bg-white rounded-2xl border border-stone-200 p-4 sm:p-5 shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 bg-amber-100 text-amber-800 rounded-xl">
              <Users className="w-5 h-5 text-amber-600" />
            </span>
            <h2 className="text-lg sm:text-xl font-bold text-stone-900">
              Tabla de Usuarios y Clientes Registrados
            </h2>
          </div>
          <p className="text-xs text-stone-500 mt-1">
            Directorio exclusivo administrativo. Visualiza cuentas, consumos, contactos y reportes.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
          <button
            type="button"
            onClick={downloadSalesPdf}
            className="px-3 py-2 rounded-xl bg-stone-900 hover:bg-stone-800 text-white text-xs font-bold flex items-center gap-1.5 transition-colors"
          >
            <FileDown className="w-3.5 h-3.5 text-amber-400" />
            <span>Reporte PDF</span>
          </button>

          <button
            type="button"
            onClick={handleExportCSV}
            className="px-3 py-2 rounded-xl border border-stone-200 hover:bg-stone-50 text-stone-700 text-xs font-bold flex items-center gap-1.5 transition-colors"
          >
            <Download className="w-3.5 h-3.5 text-stone-500" />
            <span>CSV</span>
          </button>

          <button
            type="button"
            onClick={() => setIsNewUserModalOpen(true)}
            className="px-3 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold flex items-center gap-1.5 shadow-xs transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Registrar Cliente</span>
          </button>

          <button
            type="button"
            onClick={() => setIsChangePinModalOpen(true)}
            className="px-3 py-2 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200/80 text-xs font-semibold flex items-center gap-1 transition-colors"
          >
            <KeyRound className="w-3.5 h-3.5 text-amber-700" />
            <span className="hidden sm:inline">Cambiar Clave</span>
          </button>

          <button
            type="button"
            onClick={logoutAdmin}
            className="px-3 py-2 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-700 text-xs font-semibold flex items-center gap-1 transition-colors"
          >
            <LogOut className="w-3.5 h-3.5 text-stone-500" />
            <span className="hidden sm:inline">Salir</span>
          </button>
        </div>
      </div>

      {/* Estado de Base de Datos (huevosgj / XAMPP) */}
      {dbStatus && (
        <div
          className={`rounded-2xl border p-3.5 sm:px-5 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-3 text-xs ${
            dbStatus.connected
              ? 'bg-emerald-50/70 border-emerald-200 text-emerald-950'
              : 'bg-amber-50/70 border-amber-200 text-amber-950'
          }`}
        >
          <div className="flex items-start sm:items-center gap-2.5">
            <span
              className={`p-2 rounded-xl shrink-0 ${
                dbStatus.connected
                  ? 'bg-emerald-100 text-emerald-700'
                  : 'bg-amber-100 text-amber-700'
              }`}
            >
              <Database className="w-4 h-4" />
            </span>
            <div>
              <div className="font-bold flex flex-wrap items-center gap-2">
                <span>
                  Base de datos: <code className="font-mono">{dbStatus.database}</code>
                </span>
                <span
                  className={`px-2 py-0.5 rounded-md text-[10px] font-extrabold uppercase ${
                    dbStatus.connected
                      ? 'bg-emerald-600 text-white'
                      : 'bg-amber-600 text-white'
                  }`}
                >
                  {dbStatus.connected ? 'MySQL / XAMPP Activo' : 'Respaldo JSON Local'}
                </span>
              </div>
              <p className="text-[11px] opacity-80 mt-0.5">{dbStatus.note}</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {dbStatus.tables.map((t) => (
              <span
                key={t.name}
                className="px-2 py-1 rounded-lg bg-white/80 border border-stone-200/80 text-[10px] font-semibold text-stone-700"
              >
                {t.name}: <strong className="text-stone-900">{t.rows}</strong>
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Métricas */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="bg-white rounded-2xl border border-stone-200 p-4 shadow-xs">
          <span className="text-[11px] font-semibold text-stone-500 uppercase">Total Registrados</span>
          <div className="text-2xl font-black text-stone-900 mt-0.5">{totalUsersCount}</div>
          <span className="text-[10px] text-stone-400">Usuarios en base de datos</span>
        </div>

        <div className="bg-white rounded-2xl border border-stone-200 p-4 shadow-xs">
          <span className="text-[11px] font-semibold text-amber-700 uppercase flex items-center gap-1">
            <Building2 className="w-3.5 h-3.5" /> Mayoristas B2B
          </span>
          <div className="text-2xl font-black text-amber-900 mt-0.5">{wholesaleCount}</div>
          <span className="text-[10px] text-stone-400">Panaderías y comercios</span>
        </div>

        <div className="bg-white rounded-2xl border border-stone-200 p-4 shadow-xs">
          <span className="text-[11px] font-semibold text-emerald-700 uppercase flex items-center gap-1">
            <Home className="w-3.5 h-3.5" /> Hogar / Menor
          </span>
          <div className="text-2xl font-black text-emerald-900 mt-0.5">{retailCount}</div>
          <span className="text-[10px] text-stone-400">Consumo familiar directo</span>
        </div>

        <div className="bg-white rounded-2xl border border-stone-200 p-4 shadow-xs">
          <span className="text-[11px] font-semibold text-stone-500 uppercase">Facturación</span>
          <div className="text-2xl font-black text-stone-900 mt-0.5">Bs. {totalRevenue.toFixed(2)}</div>
          <span className="text-[10px] text-stone-400">Total acumulado</span>
        </div>
      </div>

      {/* Filtros */}
      <div className="bg-white rounded-2xl border border-stone-200 p-3 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="relative w-full sm:max-w-xs">
          <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Buscar por nombre, teléfono, empresa..."
            className="w-full pl-9 pr-3 py-1.5 rounded-xl bg-stone-50 border border-stone-200 text-xs text-stone-900 focus:outline-none focus:ring-2 focus:ring-amber-500/20"
          />
        </div>

        <div className="flex items-center gap-1.5 w-full sm:w-auto overflow-x-auto text-xs">
          <button
            type="button"
            onClick={() => setFilterType('all')}
            className={`px-3 py-1.5 rounded-xl font-bold transition-colors shrink-0 ${
              filterType === 'all'
                ? 'bg-stone-900 text-white'
                : 'bg-stone-100 hover:bg-stone-200 text-stone-700'
            }`}
          >
            Activos ({totalUsersCount})
          </button>

          <button
            type="button"
            onClick={() => setFilterType('mayorista_negocio')}
            className={`px-3 py-1.5 rounded-xl font-bold flex items-center gap-1 transition-colors shrink-0 ${
              filterType === 'mayorista_negocio'
                ? 'bg-amber-600 text-white'
                : 'bg-stone-100 hover:bg-stone-200 text-stone-700'
            }`}
          >
            <Building2 className="w-3.5 h-3.5" />
            <span>Mayoristas ({wholesaleCount})</span>
          </button>

          <button
            type="button"
            onClick={() => setFilterType('hogar')}
            className={`px-3 py-1.5 rounded-xl font-bold flex items-center gap-1 transition-colors shrink-0 ${
              filterType === 'hogar'
                ? 'bg-emerald-600 text-white'
                : 'bg-stone-100 hover:bg-stone-200 text-stone-700'
            }`}
          >
            <Home className="w-3.5 h-3.5" />
            <span>Hogar ({retailCount})</span>
          </button>

          <button
            type="button"
            onClick={() => setFilterType('deleted')}
            className={`px-3 py-1.5 rounded-xl font-bold flex items-center gap-1 transition-colors shrink-0 ${
              filterType === 'deleted'
                ? 'bg-rose-600 text-white'
                : 'bg-rose-50 hover:bg-rose-100 text-rose-700'
            }`}
          >
            <Archive className="w-3.5 h-3.5" />
            <span>Eliminados ({deletedCount})</span>
          </button>
        </div>
      </div>

      {/* Tarjetas Móviles */}
      <div className="grid grid-cols-1 gap-3 md:hidden">
        {filteredUsers.length === 0 ? (
          <div className="bg-white rounded-2xl border border-stone-200 p-6 text-center text-xs text-stone-500">
            No se encontraron clientes con los filtros aplicados.
          </div>
        ) : (
          filteredUsers.map((user) => (
            <div
              key={user.id}
              className="bg-white rounded-2xl border border-stone-200 p-4 shadow-xs space-y-2.5 text-xs"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="font-bold text-stone-900">{user.name}</div>
                  <div className="text-[11px] text-stone-500">{user.email}</div>
                  <div className="text-[11px] text-stone-600 font-medium">{user.phone}</div>
                </div>
                <span
                  className={`px-2 py-0.5 rounded-lg text-[10px] font-bold shrink-0 ${
                    user.accountType === 'mayorista_negocio'
                      ? 'bg-amber-100 text-amber-800'
                      : 'bg-emerald-100 text-emerald-800'
                  }`}
                >
                  {user.accountType === 'mayorista_negocio' ? 'Mayorista B2B' : 'Hogar'}
                </span>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-stone-100">
                <div>
                  <span className="font-bold text-stone-900">
                    Bs. {(user.totalSpent || 0).toFixed(2)}
                  </span>
                  <span className="text-[10px] text-stone-400 ml-1">
                    ({user.totalOrdersCount || 0} ped.)
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  {user.isDeleted && (
                    <button
                      type="button"
                      onClick={() => restoreCustomerByAdmin(user.id)}
                      className="px-2.5 py-1 rounded-lg bg-emerald-600 text-white font-bold text-[11px] flex items-center gap-1"
                    >
                      <RotateCcw className="w-3 h-3" />
                      <span>Restaurar</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setConfirmDeleteId(null);
                      setSelectedUserForDetail(user);
                    }}
                    className="px-3 py-1 rounded-lg bg-stone-900 text-white font-bold text-[11px]"
                  >
                    Ver Detalle
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Tabla Escritorio */}
      <div className="hidden md:block bg-white rounded-2xl border border-stone-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-stone-50 text-stone-500 font-bold uppercase tracking-wider text-[10px] border-b border-stone-200">
              <tr>
                <th className="py-3 px-4">Cliente / Razón Social</th>
                <th className="py-3 px-3">Tipo</th>
                <th className="py-3 px-3">Contacto</th>
                <th className="py-3 px-3">Zona & Dirección</th>
                <th className="py-3 px-3 text-center">Compras</th>
                <th className="py-3 px-3 text-right">Total Bs.</th>
                <th className="py-3 px-4 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {filteredUsers.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-stone-500">
                    No se encontraron clientes con los filtros aplicados.
                  </td>
                </tr>
              ) : (
                filteredUsers.map((user) => {
                  const isCurrent = currentUser?.id === user.id;
                  const defaultAddress = user.addresses[0];
                  const userZone = deliveryZones.find((z) => z.id === defaultAddress?.zoneId);

                  return (
                    <tr
                      key={user.id}
                      className={`hover:bg-amber-50/40 transition-colors ${
                        isCurrent ? 'bg-amber-50/70' : ''
                      }`}
                    >
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-2.5">
                          <div
                            className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs shrink-0 ${
                              user.accountType === 'mayorista_negocio'
                                ? 'bg-amber-100 text-amber-800 border border-amber-200'
                                : 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                            }`}
                          >
                            {user.name.charAt(0)}
                          </div>
                          <div>
                            <div className="font-bold text-stone-900 flex items-center gap-1.5">
                              <span>{user.name}</span>
                              {user.role === 'admin' && (
                                <span className="bg-stone-900 text-amber-400 text-[9px] font-extrabold px-1.5 rounded-md">
                                  ADMIN
                                </span>
                              )}
                            </div>
                            {user.businessName && (
                              <div className="text-[11px] text-amber-800 font-medium">
                                {user.businessName}
                              </div>
                            )}
                          </div>
                        </div>
                      </td>

                      <td className="py-3.5 px-3">
                        {user.accountType === 'mayorista_negocio' ? (
                          <span className="inline-flex items-center gap-1 bg-amber-100 text-amber-800 font-bold px-2 py-0.5 rounded-lg text-[10px]">
                            <Building2 className="w-3 h-3" />
                            <span>Mayorista B2B</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 bg-emerald-100 text-emerald-800 font-bold px-2 py-0.5 rounded-lg text-[10px]">
                            <Home className="w-3 h-3" />
                            <span>Hogar</span>
                          </span>
                        )}
                      </td>

                      <td className="py-3.5 px-3">
                        <div className="space-y-0.5">
                          <div className="flex items-center gap-1 text-stone-700 font-medium">
                            <Phone className="w-3 h-3 text-stone-400" />
                            <span>{user.phone}</span>
                          </div>
                          <div className="flex items-center gap-1 text-[11px] text-stone-500">
                            <Mail className="w-3 h-3 text-stone-400" />
                            <span className="truncate max-w-[140px]">{user.email}</span>
                          </div>
                        </div>
                      </td>

                      <td className="py-3.5 px-3">
                        <div className="max-w-[180px]">
                          <div className="font-semibold text-stone-800 text-[11px] truncate flex items-center gap-1">
                            <MapPin className="w-3 h-3 text-amber-600 shrink-0" />
                            <span>{userZone?.name || 'Zona General'}</span>
                          </div>
                          <div className="text-[10px] text-stone-500 truncate mt-0.5">
                            {defaultAddress?.street || 'Sin dirección registrada'}
                          </div>
                        </div>
                      </td>

                      <td className="py-3.5 px-3 text-center">
                        <span className="font-bold text-stone-800 bg-stone-100 px-2 py-0.5 rounded-md text-[11px]">
                          {user.totalOrdersCount || 0} ped.
                        </span>
                      </td>

                      <td className="py-3.5 px-3 text-right">
                        <div className="font-extrabold text-stone-900 text-xs">
                          Bs. {(user.totalSpent || 0).toFixed(2)}
                        </div>
                      </td>

                      <td className="py-3.5 px-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          {user.isDeleted && (
                            <button
                              type="button"
                              onClick={() => restoreCustomerByAdmin(user.id)}
                              className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[10px] flex items-center gap-1 transition-colors"
                              title="Restaurar cliente eliminado lógicamente"
                            >
                              <RotateCcw className="w-3 h-3" />
                              <span>Restaurar</span>
                            </button>
                          )}

                          <a
                            href={`https://wa.me/${user.phone.replace(/[^0-9]/g, '')}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="p-1.5 rounded-lg bg-emerald-50 text-emerald-700 hover:bg-emerald-100 transition-colors"
                            title={`Contactar a ${user.name} por WhatsApp`}
                          >
                            <MessageCircle className="w-3.5 h-3.5" />
                          </a>

                          <button
                            type="button"
                            onClick={() => {
                              setConfirmDeleteId(null);
                              setSelectedUserForDetail(user);
                            }}
                            className="p-1.5 rounded-lg border border-stone-200 text-stone-600 hover:bg-stone-50 transition-colors"
                            title="Ver ficha completa"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* MODAL: REGISTRAR NUEVO CLIENTE POR ADMIN */}
      {isNewUserModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs"
          onClick={() => setIsNewUserModalOpen(false)}
        >
          <div
            className="bg-white rounded-3xl max-w-lg w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-stone-200 p-6 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-stone-100 pb-3">
              <div>
                <h3 className="font-bold text-base text-stone-900">Registrar Nuevo Cliente / Usuario</h3>
                <p className="text-xs text-stone-500">
                  Alta administrativa con contraseña evaluada y encriptada.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsNewUserModalOpen(false)}
                className="p-1.5 rounded-xl hover:bg-stone-100 text-stone-400 hover:text-stone-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateCustomer} className="space-y-3.5 text-xs">
              <div>
                <label className="font-bold text-stone-700 block mb-1">Tipo de Cliente:</label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setNewAccountType('hogar')}
                    className={`p-2.5 rounded-xl border text-left font-semibold flex items-center gap-2 ${
                      newAccountType === 'hogar'
                        ? 'border-amber-500 bg-amber-50 text-amber-900'
                        : 'border-stone-200 text-stone-600 hover:bg-stone-50'
                    }`}
                  >
                    <Home className="w-4 h-4 text-emerald-600" />
                    <span>Particular (Hogar)</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setNewAccountType('mayorista_negocio')}
                    className={`p-2.5 rounded-xl border text-left font-semibold flex items-center gap-2 ${
                      newAccountType === 'mayorista_negocio'
                        ? 'border-amber-500 bg-amber-50 text-amber-900'
                        : 'border-stone-200 text-stone-600 hover:bg-stone-50'
                    }`}
                  >
                    <Building2 className="w-4 h-4 text-amber-600" />
                    <span>Mayorista (B2B)</span>
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-stone-700 block mb-1">Nombre Completo *:</label>
                  <input
                    type="text"
                    required
                    minLength={3}
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    placeholder="Ej. Juan Pérez"
                    className="w-full p-2.5 rounded-xl border border-stone-200 bg-stone-50 focus:bg-white"
                  />
                </div>

                <div>
                  <label className="font-bold text-stone-700 block mb-1">Teléfono / Celular *:</label>
                  <input
                    type="tel"
                    required
                    value={newPhone}
                    onChange={(e) => setNewPhone(e.target.value)}
                    placeholder="Ej. +591 76512345"
                    className="w-full p-2.5 rounded-xl border border-stone-200 bg-stone-50 focus:bg-white"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold text-stone-700 block mb-1">Correo Electrónico *:</label>
                <input
                  type="email"
                  required
                  value={newEmail}
                  onChange={(e) => setNewEmail(e.target.value)}
                  placeholder="cliente@ejemplo.com"
                  className="w-full p-2.5 rounded-xl border border-stone-200 bg-stone-50 focus:bg-white"
                />
              </div>

              <div>
                <label className="font-bold text-stone-700 block mb-1">Contraseña Inicial *:</label>
                <input
                  type="password"
                  required
                  minLength={8}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Mínimo 8 caracteres (Intermedio o Fuerte)"
                  className="w-full p-2.5 rounded-xl border border-stone-200 bg-stone-50 focus:bg-white"
                />
              </div>

              <PasswordStrengthMeter password={newPassword} />

              {newAccountType === 'mayorista_negocio' && (
                <div className="p-3 bg-amber-50/50 rounded-2xl border border-amber-200/80 space-y-2.5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <div>
                      <label className="text-[11px] font-semibold text-stone-600 block mb-1">
                        Nombre del Negocio:
                      </label>
                      <input
                        type="text"
                        value={newBusinessName}
                        onChange={(e) => setNewBusinessName(e.target.value)}
                        placeholder="Ej. Panadería San Gabriel"
                        className="w-full p-2 rounded-xl border border-amber-200 bg-white"
                      />
                    </div>

                    <div>
                      <label className="text-[11px] font-semibold text-stone-600 block mb-1">
                        NIT / RUC:
                      </label>
                      <input
                        type="text"
                        value={newTaxId}
                        onChange={(e) => setNewTaxId(e.target.value)}
                        placeholder="Ej. NIT: 102948102"
                        className="w-full p-2 rounded-xl border border-amber-200 bg-white"
                      />
                    </div>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <div>
                  <label className="font-bold text-stone-700 block mb-1">Zona de Entrega:</label>
                  <select
                    value={newZoneId}
                    onChange={(e) => setNewZoneId(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-stone-200 bg-stone-50 font-medium"
                  >
                    {deliveryZones.map((z) => (
                      <option key={z.id} value={z.id}>
                        {z.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="font-bold text-stone-700 block mb-1">Dirección / Calle:</label>
                  <input
                    type="text"
                    value={newStreet}
                    onChange={(e) => setNewStreet(e.target.value)}
                    placeholder="Ej. Av. Ballivián #520"
                    className="w-full p-2.5 rounded-xl border border-stone-200 bg-stone-50"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold text-stone-700 block mb-1">Observaciones:</label>
                <textarea
                  rows={2}
                  value={newNotes}
                  onChange={(e) => setNewNotes(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-stone-200 bg-stone-50"
                />
              </div>

              {createError && (
                <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-[11px] font-semibold flex items-center gap-1.5">
                  <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
                  <span>{createError}</span>
                </div>
              )}

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-stone-100">
                <button
                  type="button"
                  onClick={() => setIsNewUserModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-stone-200 font-semibold text-stone-600"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={creating}
                  className="px-5 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-bold shadow-xs"
                >
                  {creating ? 'Guardando...' : 'Guardar Cliente'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: DETALLE COMPLETO DEL CLIENTE */}
      {selectedUserForDetail && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs"
          onClick={() => setSelectedUserForDetail(null)}
        >
          <div
            className="bg-white rounded-3xl max-w-lg w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-stone-200 p-6 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-stone-100 pb-3">
              <div className="flex items-center gap-3">
                <div
                  className={`w-10 h-10 rounded-2xl flex items-center justify-center font-bold text-sm ${
                    selectedUserForDetail.accountType === 'mayorista_negocio'
                      ? 'bg-amber-500 text-white'
                      : 'bg-emerald-600 text-white'
                  }`}
                >
                  {selectedUserForDetail.name.charAt(0)}
                </div>
                <div>
                  <h3 className="font-bold text-base text-stone-900">
                    {selectedUserForDetail.name}
                  </h3>
                  <p className="text-xs text-stone-500">
                    {selectedUserForDetail.accountType === 'mayorista_negocio'
                      ? 'Cliente Mayorista (B2B)'
                      : 'Cliente Particular'}{' '}
                    • Registrado el {selectedUserForDetail.registeredAt || 'N/A'}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setSelectedUserForDetail(null)}
                className="p-1.5 rounded-xl hover:bg-stone-100 text-stone-400 hover:text-stone-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="bg-stone-50 p-3 rounded-2xl border border-stone-100">
                <span className="text-[10px] text-stone-500 block">Teléfono:</span>
                <span className="font-bold text-stone-900">{selectedUserForDetail.phone}</span>
              </div>

              <div className="bg-stone-50 p-3 rounded-2xl border border-stone-100">
                <span className="text-[10px] text-stone-500 block">Correo Electrónico:</span>
                <span className="font-bold text-stone-900 truncate block">
                  {selectedUserForDetail.email}
                </span>
              </div>

              <div className="bg-stone-50 p-3 rounded-2xl border border-stone-100">
                <span className="text-[10px] text-stone-500 block">Total Comprado:</span>
                <span className="font-bold text-stone-900">
                  Bs. {(selectedUserForDetail.totalSpent || 0).toFixed(2)}
                </span>
              </div>

              <div className="bg-stone-50 p-3 rounded-2xl border border-stone-100">
                <span className="text-[10px] text-stone-500 block">Pedidos Realizados:</span>
                <span className="font-bold text-stone-900">
                  {selectedUserForDetail.totalOrdersCount || 0} pedidos
                </span>
              </div>
            </div>

            <div className="space-y-2 text-xs">
              <span className="font-bold text-stone-800 block">Direcciones de Entrega:</span>
              {selectedUserForDetail.addresses.map((addr) => (
                <div
                  key={addr.id}
                  className="p-3 bg-stone-50 rounded-xl border border-stone-200 flex items-start gap-2"
                >
                  <MapPin className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                  <div>
                    <div className="font-bold text-stone-900">{addr.label}</div>
                    <div className="text-stone-600 text-[11px]">{addr.street}</div>
                  </div>
                </div>
              ))}
            </div>

            {selectedUserForDetail.notes && (
              <div className="p-3 bg-amber-50/70 border border-amber-200 rounded-2xl text-xs">
                <span className="font-bold text-amber-900 block text-[11px]">
                  Observaciones:
                </span>
                <p className="text-stone-700 mt-1">{selectedUserForDetail.notes}</p>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-stone-100 text-xs">
              {selectedUserForDetail.id !== currentUser?.id &&
                (selectedUserForDetail.isDeleted ? (
                  <button
                    type="button"
                    onClick={async () => {
                      await restoreCustomerByAdmin(selectedUserForDetail.id);
                      setSelectedUserForDetail(null);
                    }}
                    className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold flex items-center gap-1.5"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Restaurar Cliente</span>
                  </button>
                ) : confirmDeleteId === selectedUserForDetail.id ? (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={async () => {
                        await deleteCustomerByAdmin(selectedUserForDetail.id);
                        setSelectedUserForDetail(null);
                      }}
                      className="px-3 py-1.5 rounded-xl bg-rose-600 text-white font-bold"
                    >
                      Confirmar Baja Lógica
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(null)}
                      className="px-2 py-1.5 text-stone-500 font-semibold"
                    >
                      Cancelar
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmDeleteId(selectedUserForDetail.id)}
                    className="text-rose-600 hover:text-rose-700 flex items-center gap-1 font-semibold"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Eliminar Cliente (Lógico)</span>
                  </button>
                ))}

              <a
                href={`https://wa.me/${selectedUserForDetail.phone.replace(/[^0-9]/g, '')}`}
                target="_blank"
                rel="noopener noreferrer"
                className="ml-auto px-3 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl flex items-center gap-1.5"
              >
                <MessageCircle className="w-3.5 h-3.5" />
                <span>Enviar WhatsApp</span>
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
