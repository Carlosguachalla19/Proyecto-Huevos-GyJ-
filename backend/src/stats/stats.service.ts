import { Injectable, Inject } from '@nestjs/common';
import { DataStoreService } from '../common/store/data-store.service.js';
import { JwtPayload } from '../common/interfaces/domain.types.js';

@Injectable()
export class StatsService {
  constructor(@Inject(DataStoreService) private readonly store: DataStoreService) {}

  getDashboardStats(currentUser: JwtPayload) {
    const allOrders = this.store.getOrders();
    const products = this.store.getProducts().filter((p) => !p.isDeleted);
    const users = this.store.getUsers().filter((u) => !u.isDeleted);
    const logs = this.store.getAccessLogs();

    const isOperator = currentUser.role === 'admin';
    const scopedOrders = isOperator
      ? allOrders
      : allOrders.filter((o) => o.userId === currentUser.sub);

    const totalRevenue = Number(
      scopedOrders.reduce((sum, o) => sum + o.total, 0).toFixed(2),
    );
    const totalOrders = scopedOrders.length;
    const totalEggsSold = scopedOrders.reduce(
      (sum, o) => sum + o.items.reduce((acc, it) => acc + it.totalEggs, 0),
      0,
    );

    // Ventas por tipo de producto (para gráfico de barras)
    const productStatsMap = new Map<
      string,
      { productId: string; name: string; revenue: number; eggs: number; ordersCount: number }
    >();

    for (const prod of products) {
      productStatsMap.set(prod.id, {
        productId: prod.id,
        name: prod.name.split('-')[0].trim(),
        revenue: 0,
        eggs: 0,
        ordersCount: 0,
      });
    }

    for (const order of scopedOrders) {
      for (const item of order.items) {
        const existing = productStatsMap.get(item.productId) || {
          productId: item.productId,
          name: item.product.name.split('-')[0].trim(),
          revenue: 0,
          eggs: 0,
          ordersCount: 0,
        };
        existing.revenue = Number((existing.revenue + item.subtotal).toFixed(2));
        existing.eggs += item.totalEggs;
        existing.ordersCount += item.quantity;
        productStatsMap.set(item.productId, existing);
      }
    }

    const salesByProduct = Array.from(productStatsMap.values()).sort(
      (a, b) => b.revenue - a.revenue,
    );

    // Ventas al por menor vs por mayor (para gráfico circular / donut)
    let retailRevenue = 0;
    let wholesaleRevenue = 0;
    for (const order of scopedOrders) {
      for (const item of order.items) {
        if (item.tierType === 'mayor') {
          wholesaleRevenue += item.subtotal;
        } else {
          retailRevenue += item.subtotal;
        }
      }
    }

    // Tendencia por fecha (para gráfico temporal)
    const dailyMap = new Map<string, { dateLabel: string; revenue: number; orders: number }>();
    for (const order of [...scopedOrders].reverse()) {
      const label = order.date.split(',')[0].trim();
      const prev = dailyMap.get(label) || { dateLabel: label, revenue: 0, orders: 0 };
      prev.revenue = Number((prev.revenue + order.total).toFixed(2));
      prev.orders += 1;
      dailyMap.set(label, prev);
    }

    // Estados de pedidos
    const statusCounts = {
      recibido: scopedOrders.filter((o) => o.status === 'recibido').length,
      clasificando: scopedOrders.filter((o) => o.status === 'clasificando').length,
      en_camino: scopedOrders.filter((o) => o.status === 'en_camino').length,
      entregado: scopedOrders.filter((o) => o.status === 'entregado').length,
    };

    return {
      scope: isOperator ? 'global' : 'personal',
      kpis: {
        totalRevenue,
        totalOrders,
        totalEggsSold,
        registeredUsersCount: currentUser.role === 'admin' ? users.length : undefined,
        accessLogsCount: currentUser.role === 'admin' ? logs.length : undefined,
        stockMaplesTotal: products.reduce((sum, p) => sum + p.stockMaples, 0),
      },
      salesByProduct,
      channelSplit: {
        menor: Number(retailRevenue.toFixed(2)),
        mayor: Number(wholesaleRevenue.toFixed(2)),
      },
      dailyTrend: Array.from(dailyMap.values()),
      statusCounts,
    };
  }
}
