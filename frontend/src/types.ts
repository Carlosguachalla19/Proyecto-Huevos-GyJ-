export type EggType = 'blanco' | 'colorado' | 'pastoreo' | 'organico' | 'jumbo' | 'codorniz' | 'claras';

export type UserRole = 'cliente' | 'mayorista' | 'admin';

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

export interface CartItem {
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

export interface Address {
  id: string;
  label: string;
  street: string;
  reference: string;
  zoneId: string;
  isDefault: boolean;
}

export interface UserAccount {
  id: string;
  name: string;
  email: string;
  phone: string;
  role?: UserRole;
  accountType: 'hogar' | 'mayorista_negocio';
  businessName?: string;
  taxId?: string;
  addresses: Address[];
  wholesaleDiscountPercent: number;
  registeredAt?: string;
  totalOrdersCount?: number;
  totalSpent?: number;
  notes?: string;
  securityQuestion?: string;
  isDeleted?: boolean;
  deletedAt?: string;
}

export type OrderStatus = 'recibido' | 'clasificando' | 'en_camino' | 'entregado';

export type ActiveTab =
  | 'catalogo'
  | 'historial'
  | 'estadisticas'
  | 'cuenta'
  | 'clientes'
  | 'accesos';

export interface Order {
  id: string;
  orderNumber: string;
  userId?: string;
  date: string;
  customerName: string;
  customerPhone: string;
  customerType: 'hogar' | 'mayorista_negocio';
  status: OrderStatus;
  items: CartItem[];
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
  estimatedDeliveryTime?: string;
  courierName?: string;
  courierVehicle?: string;
  courierPhone?: string;
  trackingStep?: number;
}

export interface CaptchaChallenge {
  captchaId: string;
  expiresInSeconds: number;
  imageUrl: string;
}

export interface PasswordStrengthResult {
  level: 'debil' | 'intermedio' | 'fuerte';
  label: string;
  score: number;
  isAcceptable: boolean;
  checks: {
    minLength: boolean;
    hasLower: boolean;
    hasUpper: boolean;
    hasNumber: boolean;
    hasSymbol: boolean;
  };
  feedback: string;
}

export interface AccessLogEntry {
  id: string;
  userId: string;
  usuario: string;
  email: string;
  role: UserRole;
  ip: string;
  evento: 'ingreso' | 'salida';
  browser: string;
  fecha: string;
  hora: string;
  timestamp: string;
  detalle?: string;
}

export interface DashboardStats {
  scope: 'global' | 'personal';
  kpis: {
    totalRevenue: number;
    totalOrders: number;
    totalEggsSold: number;
    registeredUsersCount?: number;
    accessLogsCount?: number;
    stockMaplesTotal: number;
  };
  salesByProduct: Array<{
    productId: string;
    name: string;
    revenue: number;
    eggs: number;
    ordersCount: number;
  }>;
  channelSplit: {
    menor: number;
    mayor: number;
  };
  dailyTrend: Array<{
    dateLabel: string;
    revenue: number;
    orders: number;
  }>;
  statusCounts: {
    recibido: number;
    clasificando: number;
    en_camino: number;
    entregado: number;
  };
}

export interface AdminStatus {
  envConfigured: boolean;
  hasAdminUser: boolean;
  isClaimed: boolean;
  needsFirstRunSetup: boolean;
}

export interface PendingRecoveryNotice {
  recoverySessionId: string;
  userName: string;
  email: string;
  otpCode: string;
  expiresAtIso: string;
}

export interface DatabaseStatus {
  engine: 'mysql' | 'json';
  database: string;
  connected: boolean;
  tables: Array<{ name: string; rows: number }>;
  note: string;
}
