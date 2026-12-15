import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import {
  Shield,
  Search,
  LogIn,
  LogOut,
  Monitor,
  Globe,
  Clock,
  Calendar,
  RefreshCw,
} from 'lucide-react';

export const AccessLogsView: React.FC = () => {
  const { accessLogs, refreshAccessLogs } = useApp();
  const [eventoFilter, setEventoFilter] = useState<'todos' | 'ingreso' | 'salida'>('todos');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    refreshAccessLogs({
      evento: eventoFilter === 'todos' ? undefined : eventoFilter,
      search: searchQuery.trim() || undefined,
    });
  }, [eventoFilter, searchQuery, refreshAccessLogs]);

  return (
    <div className="space-y-5">
      {/* Cabecera */}
      <div className="bg-white rounded-2xl border border-stone-200 p-4 sm:p-5 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 bg-stone-900 text-amber-400 rounded-xl">
              <Shield className="w-5 h-5" />
            </span>
            <h2 className="text-lg sm:text-xl font-bold text-stone-900">
              Bitácora de Accesos (Ingreso y Salida)
            </h2>
          </div>
          <p className="text-xs text-stone-500 mt-1">
            Auditoría automática de usuario, IP, evento (ingreso / salida), navegador, fecha y hora.
          </p>
        </div>

        <button
          type="button"
          onClick={() =>
            refreshAccessLogs({
              evento: eventoFilter === 'todos' ? undefined : eventoFilter,
              search: searchQuery.trim() || undefined,
            })
          }
          className="self-start sm:self-auto px-3.5 py-2 rounded-xl border border-stone-200 hover:bg-stone-50 text-stone-700 text-xs font-bold flex items-center gap-1.5"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Actualizar Bitácora</span>
        </button>
      </div>

      {/* Filtros */}
      <div className="bg-white rounded-2xl border border-stone-200 p-3 shadow-xs flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="relative flex-1 sm:max-w-xs">
          <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Filtrar por usuario, IP o navegador..."
            className="w-full pl-9 pr-3 py-2 rounded-xl bg-stone-50 border border-stone-200 text-xs text-stone-900 focus:outline-none focus:ring-2 focus:ring-amber-500/20"
          />
        </div>

        <div className="flex items-center gap-1.5 text-xs overflow-x-auto">
          <button
            type="button"
            onClick={() => setEventoFilter('todos')}
            className={`px-3 py-1.5 rounded-xl font-bold transition-colors ${
              eventoFilter === 'todos'
                ? 'bg-stone-900 text-white'
                : 'bg-stone-100 hover:bg-stone-200 text-stone-700'
            }`}
          >
            Todos
          </button>
          <button
            type="button"
            onClick={() => setEventoFilter('ingreso')}
            className={`px-3 py-1.5 rounded-xl font-bold flex items-center gap-1 transition-colors ${
              eventoFilter === 'ingreso'
                ? 'bg-emerald-600 text-white'
                : 'bg-stone-100 hover:bg-stone-200 text-stone-700'
            }`}
          >
            <LogIn className="w-3.5 h-3.5" />
            <span>Ingreso</span>
          </button>
          <button
            type="button"
            onClick={() => setEventoFilter('salida')}
            className={`px-3 py-1.5 rounded-xl font-bold flex items-center gap-1 transition-colors ${
              eventoFilter === 'salida'
                ? 'bg-amber-600 text-white'
                : 'bg-stone-100 hover:bg-stone-200 text-stone-700'
            }`}
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Salida</span>
          </button>
        </div>
      </div>

      {/* Vista Móvil en Tarjetas */}
      <div className="grid grid-cols-1 gap-3 md:hidden">
        {accessLogs.length === 0 ? (
          <div className="bg-white rounded-2xl border border-stone-200 p-6 text-center text-xs text-stone-500">
            No hay registros de acceso con los filtros seleccionados.
          </div>
        ) : (
          accessLogs.map((log) => (
            <div
              key={log.id}
              className="bg-white rounded-2xl border border-stone-200 p-4 shadow-xs space-y-2 text-xs"
            >
              <div className="flex items-center justify-between gap-2">
                <div>
                  <div className="font-bold text-stone-900">{log.usuario}</div>
                  <div className="text-[11px] text-stone-500">{log.email}</div>
                </div>
                <span
                  className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase ${
                    log.evento === 'ingreso'
                      ? 'bg-emerald-100 text-emerald-800'
                      : 'bg-amber-100 text-amber-900'
                  }`}
                >
                  {log.evento}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2 pt-2 border-t border-stone-100 text-[11px] text-stone-600">
                <div className="flex items-center gap-1">
                  <Globe className="w-3.5 h-3.5 text-stone-400 shrink-0" />
                  <span className="font-mono truncate">{log.ip}</span>
                </div>
                <div className="flex items-center gap-1">
                  <Monitor className="w-3.5 h-3.5 text-stone-400 shrink-0" />
                  <span className="truncate">{log.browser}</span>
                </div>
                <div className="flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5 text-stone-400 shrink-0" />
                  <span>{log.fecha}</span>
                </div>
                <div className="flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5 text-stone-400 shrink-0" />
                  <span className="font-mono">{log.hora}</span>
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
                <th className="py-3 px-4">Usuario</th>
                <th className="py-3 px-3">Evento</th>
                <th className="py-3 px-3">IP</th>
                <th className="py-3 px-3">Browser</th>
                <th className="py-3 px-3">Fecha</th>
                <th className="py-3 px-4">Hora</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {accessLogs.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-stone-500">
                    No hay eventos de acceso registrados.
                  </td>
                </tr>
              ) : (
                accessLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-stone-50/80 transition-colors">
                    <td className="py-3 px-4">
                      <div className="font-bold text-stone-900">{log.usuario}</div>
                      <div className="text-[11px] text-stone-500">
                        {log.email} • <span className="uppercase">{log.role}</span>
                      </div>
                    </td>
                    <td className="py-3 px-3">
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase ${
                          log.evento === 'ingreso'
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-amber-100 text-amber-900'
                        }`}
                      >
                        {log.evento === 'ingreso' ? (
                          <LogIn className="w-3 h-3" />
                        ) : (
                          <LogOut className="w-3 h-3" />
                        )}
                        <span>{log.evento}</span>
                      </span>
                    </td>
                    <td className="py-3 px-3 font-mono text-stone-700">{log.ip}</td>
                    <td className="py-3 px-3 text-stone-700">{log.browser}</td>
                    <td className="py-3 px-3 text-stone-700">{log.fecha}</td>
                    <td className="py-3 px-4 font-mono font-semibold text-stone-800">
                      {log.hora}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
