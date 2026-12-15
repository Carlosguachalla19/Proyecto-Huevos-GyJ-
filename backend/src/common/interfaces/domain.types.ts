export type UserRole = 'cliente' | 'mayorista' | 'admin';

export type EggType =
  | 'blanco'
  | 'colorado'
  | 'pastoreo'
  | 'organico'
  | 'jumbo'
  | 'codorniz'
  | 'claras';

export interface PriceTier {
  id: string;
  name: string;
  eggCount: number;
  price: number;
  unitPricePerEgg: number;
  minUnits: number;
  badge?: string;
  recommendedFor?: string;
}

export interface Product {
  id: string;
  name: string;
  type: EggType;
  tagline: string;
  description: string;
  origin: string;
  freshnessGuarantee: string;
  weightClass: string;
  yolkColor: string;
  image: string;
  isPopular?: boolean;
  isBestWholesale?: boolean;
  retailOptions: PriceTier[];
  wholesaleOptions: PriceTier[];
  stockMaples: number;
  rating: number;
  reviewsCount: number;
  isDeleted?: boolean;
  deletedAt?: string;
}

export interface DeliveryZone {
  id: string;
  name: string;
  district: string;
  etaMinutes: number;
  isAvailableNow: boolean;
  expressDeliveryFee: number;
  standardDeliveryFee: number;
  freeDeliveryThreshold: number;
  nextSlot: string;
  activeCouriers: number;
  stockLevel: 'ALTO' | 'MEDIO' | 'CRITICO';
}

export interface Address {
  id: string;
  label: string;
  street: string;
  reference: string;
  zoneId: string;
  isDefault: boolean;
}

export interface UserEntity {
  id: string;
  name: string;
  email: string;
  phone: string;
  passwordHash: string;
  role: UserRole;
  accountType: 'hogar' | 'mayorista_negocio';
  businessName?: string;
  taxId?: string;
  addresses: Address[];
  wholesaleDiscountPercent: number;
  registeredAt: string;
  totalOrdersCount: number;
  totalSpent: number;
  notes?: string;
  securityQuestion?: string;
  securityAnswerHash?: string;
  isDeleted?: boolean;
  deletedAt?: string;
}

export type SafeUser = Omit<UserEntity, 'passwordHash' | 'securityAnswerHash'>;

export interface CartItemSnapshot {
  id: string;
  productId: string;
  product: Product;
  tierType: 'menor' | 'mayor';
  selectedTier: PriceTier;
  quantity: number;
  totalEggs: number;
  unitPrice: number;
  subtotal: number;
}

export type OrderStatus = 'recibido' | 'clasificando' | 'en_camino' | 'entregado';

export interface OrderEntity {
  id: string;
  orderNumber: string;
  userId: string;
  date: string;
  createdAtIso: string;
  customerName: string;
  customerPhone: string;
  customerType: 'hogar' | 'mayorista_negocio';
  status: OrderStatus;
  items: CartItemSnapshot[];
  subtotal: number;
  tierDiscount: number;
  deliveryFee: number;
  total: number;
  deliveryType: 'estandar' | 'express';
  deliveryAddress: string;
  zoneName: string;
  deliverySlot?: string;
  paymentMethod: 'efectivo' | 'qr_transferencia' | 'tarjeta';
  notes?: string;
}

export type AccessEventType = 'ingreso' | 'salida';

export interface AccessLogEntity {
  id: string;
  userId: string;
  usuario: string;
  email: string;
  role: UserRole;
  ip: string;
  evento: AccessEventType;
  browser: string;
  fecha: string;
  hora: string;
  timestamp: string;
  detalle?: string;
}

export interface RecoverySession {
  id: string;
  userId: string;
  otpHash: string;
  expiresAt: number;
  attempts: number;
}

export interface StoreSchema {
  users: UserEntity[];
  products: Product[];
  zones: DeliveryZone[];
  orders: OrderEntity[];
  accessLogs: AccessLogEntity[];
  adminPasscodeHash?: string;
}

export interface JwtPayload {
  sub: string;
  email: string;
  name: string;
  role: UserRole;
}
