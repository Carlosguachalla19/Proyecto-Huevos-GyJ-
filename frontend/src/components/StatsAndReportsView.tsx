import React, { useEffect } from 'react';
import { useApp } from '../context/AppContext';
import {
  BarChart3,
  FileDown,
  TrendingUp,
  Egg,
  ShoppingBag,
  Users,
  RefreshCw,
  PieChart,
  PackageCheck,
} from 'lucide-react';

export const StatsAndReportsView: React.FC = () => {
  const { stats, refreshStats, downloadSalesPdf, isAdmin } = useApp();

  useEffect(() => {
    refreshStats();
  }, [refreshStats]);

  if (!stats) {
    return (
      <div className="bg-white rounded-2xl border border-stone-200 p-8 text-center text-xs text-stone-500 space-y-2">
        <BarChart3 className="w-8 h-8 text-amber-500 mx-auto" />
        <p>Cargando estadísticas en tiempo real...</p>
      </div>
    );
  }

  const maxProductRevenue = Math.max(
    1,
    ...stats.salesByProduct.map((p) => p.revenue),
  );
  const maxDailyRevenue = Math.max(
    1,
    ...stats.dailyTrend.map((d) => d.revenue),
  );

  const totalChannelRevenue = stats.channelSplit.menor + stats.channelSplit.mayor;
  const menorPct =
    totalChannelRevenue > 0
      ? Math.round((stats.channelSplit.menor / totalChannelRevenue) * 100)
      : 0;
  const mayorPct = totalChannelRevenue > 0 ? 100 - menorPct : 0;

  // Donut SVG geometry
  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  const menorDash = (menorPct / 100) * circumference;

  const statusEntries = [
    { key: 'recibido', label: 'Recibidos', count: stats.statusCounts.recibido, color: 'bg-stone-500' },
    { key: 'clasificando', label: 'Clasificando', count: stats.statusCounts.clasificando, color: 'bg-sky-500' },
    { key: 'en_camino', label: 'En Camino', count: stats.statusCounts.en_camino, color: 'bg-amber-500' },
    { key: 'entregado', label: 'Entregados', count: stats.statusCounts.entregado, color: 'bg-emerald-500' },
  ];

  return (
    <div className="space-y-6">
      {/* Cabecera */}
      <div className="bg-white rounded-2xl border border-stone-200 p-4 sm:p-5 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 bg-amber-100 text-amber-800 rounded-xl">
              <BarChart3 className="w-5 h-5 text-amber-600" />
            </span>
            <h2 className="text-lg sm:text-xl font-bold text-stone-900">
              {stats.scope === 'global'
                ? 'Estadísticas y Reportes PDF'
                : 'Resumen de Mis Compras'}
            </h2>
          </div>
          <p className="text-xs text-stone-500 mt-1">
            {stats.scope === 'global'
              ? 'Indicadores ejecutivos de facturación, productos más vendidos, canales y exportación en PDF.'
              : 'Visualiza el comportamiento histórico de tus compras en Huevos GyJ.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={refreshStats}
            className="px-3 py-2 rounded-xl border border-stone-200 hover:bg-stone-50 text-stone-700 text-xs font-bold flex items-center gap-1.5"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Actualizar</span>
          </button>

          {isAdmin && (
            <button
              type="button"
              onClick={downloadSalesPdf}
              className="px-4 py-2 rounded-xl bg-stone-900 hover:bg-stone-800 text-white text-xs font-bold flex items-center gap-2 shadow-sm"
            >
              <FileDown className="w-4 h-4 text-amber-400" />
              <span>Vista Previa / Descargar PDF</span>
            </button>
          )}
        </div>
      </div>

      {/* Tarjetas KPI */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="bg-white rounded-2xl border border-stone-200 p-4 shadow-xs">
          <span className="text-[11px] font-semibold text-stone-500 uppercase flex items-center gap-1">
            <TrendingUp className="w-3.5 h-3.5 text-amber-600" />
            <span>Ingresos Totales</span>
          </span>
          <div className="text-xl sm:text-2xl font-black text-stone-900 mt-1">
            Bs. {stats.kpis.totalRevenue.toFixed(2)}
          </div>
          <span className="text-[10px] text-stone-400">Facturación acumulada</span>
        </div>

        <div className="bg-white rounded-2xl border border-stone-200 p-4 shadow-xs">
          <span className="text-[11px] font-semibold text-stone-500 uppercase flex items-center gap-1">
            <ShoppingBag className="w-3.5 h-3.5 text-emerald-600" />
            <span>Pedidos</span>
          </span>
          <div className="text-xl sm:text-2xl font-black text-stone-900 mt-1">
            {stats.kpis.totalOrders}
          </div>
          <span className="text-[10px] text-stone-400">Órdenes registradas</span>
        </div>

        <div className="bg-white rounded-2xl border border-stone-200 p-4 shadow-xs">
          <span className="text-[11px] font-semibold text-stone-500 uppercase flex items-center gap-1">
            <Egg className="w-3.5 h-3.5 text-amber-600" />
            <span>Huevos Despachados</span>
          </span>
          <div className="text-xl sm:text-2xl font-black text-stone-900 mt-1">
            {stats.kpis.totalEggsSold.toLocaleString('es-BO')}
          </div>
          <span className="text-[10px] text-stone-400">Unidades vendidas</span>
        </div>

        <div className="bg-white rounded-2xl border border-stone-200 p-4 shadow-xs">
          <span className="text-[11px] font-semibold text-stone-500 uppercase flex items-center gap-1">
            {isAdmin ? (
              <Users className="w-3.5 h-3.5 text-sky-600" />
            ) : (
              <PackageCheck className="w-3.5 h-3.5 text-sky-600" />
            )}
            <span>{isAdmin ? 'Clientes / Stock' : 'Stock Disponible'}</span>
          </span>
          <div className="text-xl sm:text-2xl font-black text-stone-900 mt-1">
            {isAdmin
              ? `${stats.kpis.registeredUsersCount ?? 0} usr`
              : `${stats.kpis.stockMaplesTotal} maples`}
          </div>
          <span className="text-[10px] text-stone-400">
            {isAdmin
              ? `${stats.kpis.stockMaplesTotal} maples en stock`
              : 'Maples disponibles hoy'}
          </span>
        </div>
      </div>

      {/* Gráficos Estadísticos */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Gráfico 1: Barras por Producto */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-stone-200 p-5 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-bold text-sm text-stone-900 flex items-center gap-1.5">
                <BarChart3 className="w-4 h-4 text-amber-600" />
                <span>Ingresos por Tipo de Producto (Bs.)</span>
              </h3>
              <p className="text-[11px] text-stone-500">
                Comparativa estadística de ventas acumuladas por variedad
              </p>
            </div>
          </div>

          {stats.salesByProduct.length === 0 ? (
            <div className="py-10 text-center text-xs text-stone-400">
              Aún no hay ventas registradas para graficar.
            </div>
          ) : (
            <div className="space-y-3">
              {stats.salesByProduct.map((item) => {
                const pct = Math.max(4, Math.round((item.revenue / maxProductRevenue) * 100));
                return (
                  <div key={item.productId} className="space-y-1 text-xs">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-stone-800 truncate">{item.name}</span>
                      <span className="font-mono font-bold text-stone-900 shrink-0">
                        Bs. {item.revenue.toFixed(2)}{' '}
                        <span className="text-[10px] text-stone-400 font-normal">
                          ({item.eggs} huevos)
                        </span>
                      </span>
                    </div>
                    <div className="w-full h-3 bg-stone-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-amber-500 to-amber-600 rounded-full transition-all duration-500"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Gráfico 2: Donut Por Menor vs Por Mayor */}
        <div className="bg-white rounded-2xl border border-stone-200 p-5 shadow-xs space-y-4 flex flex-col justify-between">
          <div>
            <h3 className="font-bold text-sm text-stone-900 flex items-center gap-1.5">
              <PieChart className="w-4 h-4 text-amber-600" />
              <span>Canal de Venta: Menor vs Mayor</span>
            </h3>
            <p className="text-[11px] text-stone-500">Distribución porcentual de ingresos</p>
          </div>

          <div className="flex flex-col items-center justify-center py-2">
            <svg viewBox="0 0 140 140" className="w-36 h-36 -rotate-90">
              <circle
                cx="70"
                cy="70"
                r={radius}
                fill="transparent"
                stroke="#e7e5e4"
                strokeWidth="18"
              />
              {totalChannelRevenue > 0 && (
                <>
                  <circle
                    cx="70"
                    cy="70"
                    r={radius}
                    fill="transparent"
                    stroke="#059669"
                    strokeWidth="18"
                    strokeDasharray={`${circumference} ${circumference}`}
                  />
                  <circle
                    cx="70"
                    cy="70"
                    r={radius}
                    fill="transparent"
                    stroke="#d97706"
                    strokeWidth="18"
                    strokeDasharray={`${menorDash} ${circumference}`}
                  />
                </>
              )}
            </svg>
            <div className="text-center -mt-22 mb-10">
              <div className="text-[10px] font-bold text-stone-400 uppercase">Total</div>
              <div className="text-sm font-black text-stone-900">
                Bs. {totalChannelRevenue.toFixed(0)}
              </div>
            </div>
          </div>

          <div className="space-y-2 text-xs">
            <div className="flex items-center justify-between p-2 rounded-xl bg-amber-50 border border-amber-200">
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-amber-600" />
                <span className="font-bold text-stone-800">Hogar / Menor</span>
              </div>
              <span className="font-mono font-bold text-stone-900">
                {menorPct}% (Bs. {stats.channelSplit.menor.toFixed(2)})
              </span>
            </div>

            <div className="flex items-center justify-between p-2 rounded-xl bg-emerald-50 border border-emerald-200">
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-emerald-600" />
                <span className="font-bold text-stone-800">Mayorista B2B</span>
              </div>
              <span className="font-mono font-bold text-stone-900">
                {mayorPct}% (Bs. {stats.channelSplit.mayor.toFixed(2)})
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Gráfico 3: Tendencia de Pedidos y Estados */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 bg-white rounded-2xl border border-stone-200 p-5 shadow-xs space-y-4">
          <h3 className="font-bold text-sm text-stone-900 flex items-center gap-1.5">
            <TrendingUp className="w-4 h-4 text-amber-600" />
            <span>Tendencia de Ventas Recientes</span>
          </h3>

          {stats.dailyTrend.length === 0 ? (
            <div className="py-8 text-center text-xs text-stone-400">
              Sin movimientos diarios registrados aún.
            </div>
          ) : (
            <div className="w-full overflow-x-auto">
              <div className="min-w-[320px] flex items-end gap-3 h-44 pt-4 pb-2 px-2 border-b border-stone-200">
                {stats.dailyTrend.map((point) => {
                  const barHeightPct = Math.max(
                    12,
                    Math.round((point.revenue / maxDailyRevenue) * 100),
                  );
                  return (
                    <div
                      key={point.dateLabel}
                      className="flex-1 flex flex-col items-center justify-end h-full gap-1.5"
                    >
                      <span className="text-[10px] font-mono font-bold text-stone-700">
                        Bs.{point.revenue.toFixed(0)}
                      </span>
                      <div
                        className="w-full max-w-[44px] bg-stone-900 hover:bg-amber-600 transition-colors rounded-t-xl"
                        style={{ height: `${barHeightPct}%` }}
                        title={`${point.dateLabel}: Bs. ${point.revenue.toFixed(2)} (${point.orders} pedidos)`}
                      />
                      <span className="text-[10px] text-stone-500 font-semibold truncate max-w-full">
                        {point.dateLabel}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        <div className="bg-white rounded-2xl border border-stone-200 p-5 shadow-xs space-y-3">
          <h3 className="font-bold text-sm text-stone-900">Estado de Pedidos</h3>
          <div className="space-y-2.5 text-xs">
            {statusEntries.map((st) => (
              <div
                key={st.key}
                className="flex items-center justify-between p-2.5 rounded-xl bg-stone-50 border border-stone-200"
              >
                <div className="flex items-center gap-2">
                  <span className={`w-2.5 h-2.5 rounded-full ${st.color}`} />
                  <span className="font-semibold text-stone-800">{st.label}</span>
                </div>
                <span className="font-mono font-black text-stone-900">{st.count}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
