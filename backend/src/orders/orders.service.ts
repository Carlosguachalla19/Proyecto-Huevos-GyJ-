import {
  Injectable,
  BadRequestException,
  NotFoundException,
  ForbiddenException,
  Inject,
} from '@nestjs/common';
import { DataStoreService } from '../common/store/data-store.service.js';
import {
  CartItemSnapshot,
  JwtPayload,
  OrderEntity,
} from '../common/interfaces/domain.types.js';
import { CreateOrderDto, UpdateOrderStatusDto } from './dto/order.dto.js';

@Injectable()
export class OrdersService {
  constructor(@Inject(DataStoreService) private readonly store: DataStoreService) {}

  findForUser(currentUser: JwtPayload): OrderEntity[] {
    const orders = this.store.getOrders();
    if (currentUser.role === 'admin') {
      return orders;
    }
    return orders.filter((o) => o.userId === currentUser.sub);
  }

  findOneForUser(id: string, currentUser: JwtPayload): OrderEntity {
    const order = this.store.getOrders().find((o) => o.id === id);
    if (!order) {
      throw new NotFoundException('Pedido no encontrado.');
    }
    if (currentUser.role !== 'admin' && order.userId !== currentUser.sub) {
      throw new ForbiddenException('No tienes permiso para acceder a este pedido.');
    }
    return order;
  }

  create(currentUser: JwtPayload, dto: CreateOrderDto): OrderEntity {
    const users = this.store.getUsers();
    const userIndex = users.findIndex((u) => u.id === currentUser.sub);
    const userRecord = userIndex >= 0 ? users[userIndex] : undefined;

    if ((!userRecord && currentUser.role !== 'admin') || userRecord?.isDeleted) {
      throw new ForbiddenException(
        'Debes tener una cuenta activa registrada e iniciar sesión para realizar compras.',
      );
    }

    const products = this.store.getProducts();
    const resolvedItems: CartItemSnapshot[] = [];

    for (const itemDto of dto.items) {
      const product = products.find((p) => p.id === itemDto.productId && !p.isDeleted);
      if (!product) {
        throw new BadRequestException(
          `Producto no encontrado o inactivo: ${itemDto.productId}`,
        );
      }

      const pool =
        itemDto.tierType === 'mayor' ? product.wholesaleOptions : product.retailOptions;
      const tier = pool.find((t) => t.id === itemDto.tierId);
      if (!tier) {
        throw new BadRequestException(
          `Presentación inválida (${itemDto.tierId}) para ${product.name}`,
        );
      }

      const subtotal = Number((itemDto.quantity * tier.price).toFixed(2));
      resolvedItems.push({
        id: `item-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        productId: product.id,
        product,
        tierType: itemDto.tierType,
        selectedTier: tier,
        quantity: itemDto.quantity,
        totalEggs: itemDto.quantity * tier.eggCount,
        unitPrice: tier.price,
        subtotal,
      });
    }

    const subtotal = Number(
      resolvedItems.reduce((sum, item) => sum + item.subtotal, 0).toFixed(2),
    );
    const isFreeDelivery = subtotal >= 100;
    const deliveryFee = isFreeDelivery ? 0 : 8.0;
    const total = Number((subtotal + deliveryFee).toFixed(2));

    const now = new Date();
    const orderNumber = `GYJ-${Math.floor(1000 + Math.random() * 9000)}`;

    const newOrder: OrderEntity = {
      id: `ord-${Date.now()}`,
      orderNumber,
      userId: currentUser.sub,
      date: now.toLocaleDateString('es-BO', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      }),
      createdAtIso: now.toISOString(),
      customerName: dto.customerName.trim(),
      customerPhone: dto.customerPhone.trim(),
      customerType: userRecord?.accountType || 'hogar',
      status: 'en_camino',
      items: resolvedItems,
      subtotal,
      tierDiscount: 0,
      deliveryFee,
      total,
      deliveryType: dto.deliveryType || 'estandar',
      deliveryAddress: dto.deliveryAddress.trim(),
      zoneName: dto.zoneName.trim(),
      deliverySlot: 'Entrega programada del día',
      paymentMethod: dto.paymentMethod,
      notes: dto.notes?.trim() || undefined,
    };

    this.store.setOrders([newOrder, ...this.store.getOrders()]);

    // Descontar stock de maples vendidos de manera segura
    const updatedProducts = products.map((prod) => {
      const eggsForProduct = resolvedItems
        .filter((it) => it.productId === prod.id)
        .reduce((sum, it) => sum + it.totalEggs, 0);
      if (eggsForProduct <= 0) return prod;
      const maplesSold = Math.max(1, Math.round(eggsForProduct / 30));
      return {
        ...prod,
        stockMaples: Math.max(0, prod.stockMaples - maplesSold),
      };
    });
    this.store.setProducts(updatedProducts);

    if (userIndex >= 0 && userRecord) {
      const nextUsers = [...users];
      nextUsers[userIndex] = {
        ...userRecord,
        totalOrdersCount: (userRecord.totalOrdersCount || 0) + 1,
        totalSpent: Number(((userRecord.totalSpent || 0) + total).toFixed(2)),
      };
      this.store.setUsers(nextUsers);
    }

    return newOrder;
  }

  updateStatus(id: string, dto: UpdateOrderStatusDto): OrderEntity {
    const orders = this.store.getOrders();
    const index = orders.findIndex((o) => o.id === id);
    if (index === -1) {
      throw new NotFoundException('Pedido no encontrado.');
    }

    const nextOrders = [...orders];
    nextOrders[index] = {
      ...nextOrders[index],
      status: dto.status,
    };
    this.store.setOrders(nextOrders);
    return nextOrders[index];
  }
}
