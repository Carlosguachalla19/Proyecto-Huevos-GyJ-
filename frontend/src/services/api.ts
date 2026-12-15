import {
  AccessLogEntry,
  AdminStatus,
  CaptchaChallenge,
  DashboardStats,
  DatabaseStatus,
  DeliveryZone,
  Order,
  OrderStatus,
  PasswordStrengthResult,
  PendingRecoveryNotice,
  Product,
  UserAccount,
} from '../types';

export class ApiError extends Error {
  statusCode: number;
  locked?: boolean;
  retryAfterSeconds?: number;
  remainingAttempts?: number;
  captchaError?: boolean;

  constructor(
    message: string,
    statusCode: number,
    extra?: {
      locked?: boolean;
      retryAfterSeconds?: number;
      remainingAttempts?: number;
      captchaError?: boolean;
    },
  ) {
    super(message);
    this.statusCode = statusCode;
    this.locked = extra?.locked;
    this.retryAfterSeconds = extra?.retryAfterSeconds;
    this.remainingAttempts = extra?.remainingAttempts;
    this.captchaError = extra?.captchaError;
  }
}

let inMemoryToken: string | null = null;

export function setAuthToken(token: string | null) {
  inMemoryToken = token;
}

export function getAuthToken(): string | null {
  return inMemoryToken;
}

async function apiRequest<T>(
  path: string,
  options: RequestInit = {},
): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string> | undefined),
  };

  if (inMemoryToken) {
    headers.Authorization = `Bearer ${inMemoryToken}`;
  }

  const res = await fetch(`/api${path}`, {
    ...options,
    headers,
  });

  if (!res.ok) {
    let payload: Record<string, unknown> = {};
    try {
      payload = await res.json();
    } catch {
      payload = { message: res.statusText };
    }

    const rawMsg = payload.message;
    const message = Array.isArray(rawMsg)
      ? rawMsg.join(' • ')
      : typeof rawMsg === 'string'
      ? rawMsg
      : 'Error en la comunicación con el servidor.';

    throw new ApiError(message, res.status, {
      locked: Boolean(payload.locked),
      retryAfterSeconds:
        typeof payload.retryAfterSeconds === 'number'
          ? payload.retryAfterSeconds
          : undefined,
      remainingAttempts:
        typeof payload.remainingAttempts === 'number'
          ? payload.remainingAttempts
          : undefined,
      captchaError: Boolean(payload.captchaError),
    });
  }

  if (res.status === 204) {
    return undefined as T;
  }

  return (await res.json()) as T;
}

export async function fetchAuthorizedPdfBlob(path: string): Promise<Blob> {
  const headers: Record<string, string> = {};
  if (inMemoryToken) {
    headers.Authorization = `Bearer ${inMemoryToken}`;
  }

  const res = await fetch(`/api${path}`, { headers });
  if (!res.ok) {
    let msg = 'No se pudo generar el PDF.';
    try {
      const data = await res.json();
      if (typeof data.message === 'string') msg = data.message;
    } catch {
      // ignore
    }
    throw new ApiError(msg, res.status);
  }

  return await res.blob();
}

export function triggerPdfBlobDownload(blobUrl: string, filename: string): void {
  const anchor = document.createElement('a');
  anchor.href = blobUrl;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
}

export async function downloadAuthorizedPdf(
  path: string,
  filename: string,
): Promise<void> {
  const blob = await fetchAuthorizedPdfBlob(path);
  const url = URL.createObjectURL(blob);
  triggerPdfBlobDownload(url, filename);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export const api = {
  // Catálogo y zonas
  getProducts: () => apiRequest<Product[]>('/products'),
  getDeletedProducts: () => apiRequest<Product[]>('/products/deleted'),
  getZones: () => apiRequest<DeliveryZone[]>('/zones'),
  createProduct: (product: Partial<Product>) =>
    apiRequest<Product>('/products', {
      method: 'POST',
      body: JSON.stringify(product),
    }),
  updateProduct: (id: string, data: Partial<Product>) =>
    apiRequest<Product>(`/products/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    }),
  restoreProduct: (id: string) =>
    apiRequest<Product>(`/products/${id}/restore`, { method: 'PATCH' }),
  deleteProduct: (id: string) =>
    apiRequest<{ deleted: boolean; logical?: boolean; id?: string; deletedAt?: string }>(
      `/products/${id}`,
      { method: 'DELETE' },
    ),
  resetProducts: () =>
    apiRequest<Product[]>('/products/reset', { method: 'POST' }),

  // CAPTCHA
  generateCaptcha: () => apiRequest<CaptchaChallenge>('/captcha/generate'),

  // Autenticación y Contraseñas
  evaluatePasswordStrength: (password: string) =>
    apiRequest<PasswordStrengthResult>('/auth/password-strength', {
      method: 'POST',
      body: JSON.stringify({ password }),
    }),
  register: (payload: {
    name: string;
    email: string;
    phone: string;
    password: string;
    accountType: 'hogar' | 'mayorista_negocio';
    businessName?: string;
    taxId?: string;
    street?: string;
    zoneId?: string;
    securityQuestion: string;
    securityAnswer: string;
    captchaId: string;
    captchaCode: string;
  }) =>
    apiRequest<{ accessToken: string; user: UserAccount }>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  login: (payload: {
    identifier: string;
    password: string;
    captchaId: string;
    captchaCode: string;
  }) =>
    apiRequest<{ accessToken: string; user: UserAccount }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  logout: () =>
    apiRequest<{ message: string }>('/auth/logout', { method: 'POST' }),
  changePassword: (currentPassword: string, newPassword: string) =>
    apiRequest<{ message: string }>('/auth/change-password', {
      method: 'POST',
      body: JSON.stringify({ currentPassword, newPassword }),
    }),
  forgotPassword: (payload: {
    email: string;
    captchaId: string;
    captchaCode: string;
  }) =>
    apiRequest<{
      recoverySessionId: string;
      hasSecurityQuestion: boolean;
      securityQuestion: string;
      expiresInMinutes: number;
      message: string;
    }>('/auth/forgot-password', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  resetPassword: (payload: {
    recoverySessionId: string;
    verificationMethod: 'security_answer' | 'otp';
    verificationValue: string;
    newPassword: string;
  }) =>
    apiRequest<{ message: string }>('/auth/reset-password', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  getRecoveryNotices: () =>
    apiRequest<PendingRecoveryNotice[]>('/auth/recovery-notices'),

  // Administración inicial y acceso admin
  getAdminStatus: () => apiRequest<AdminStatus>('/auth/admin/status'),
  claimFirstAdmin: (payload: {
    name: string;
    email: string;
    phone: string;
    password: string;
  }) =>
    apiRequest<{ accessToken: string; user: UserAccount }>('/auth/admin/claim', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  loginAdminPasscode: (payload: {
    passcode: string;
    captchaId: string;
    captchaCode: string;
  }) =>
    apiRequest<{ accessToken: string; user: UserAccount }>('/auth/admin/login', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  // Usuarios
  getUsers: () => apiRequest<UserAccount[]>('/users'),
  createUserByAdmin: (payload: Record<string, unknown>) =>
    apiRequest<UserAccount>('/users', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  updateMyProfile: (payload: Partial<UserAccount>) =>
    apiRequest<UserAccount>('/users/me', {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),
  updateUserByAdmin: (id: string, payload: Partial<UserAccount>) =>
    apiRequest<UserAccount>(`/users/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),
  restoreUserByAdmin: (id: string) =>
    apiRequest<UserAccount>(`/users/${id}/restore`, { method: 'PATCH' }),
  deleteUserByAdmin: (id: string) =>
    apiRequest<{
      deleted: boolean;
      logical?: boolean;
      id?: string;
      deletedAt?: string;
      user?: UserAccount;
    }>(`/users/${id}`, { method: 'DELETE' }),

  // Pedidos
  getOrders: () => apiRequest<Order[]>('/orders'),
  createOrder: (payload: {
    items: Array<{
      productId: string;
      tierId: string;
      tierType: 'menor' | 'mayor';
      quantity: number;
    }>;
    customerName: string;
    customerPhone: string;
    deliveryAddress: string;
    zoneName: string;
    paymentMethod: 'efectivo' | 'qr_transferencia' | 'tarjeta';
    deliveryType?: 'estandar' | 'express';
    notes?: string;
  }) =>
    apiRequest<Order>('/orders', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  updateOrderStatus: (orderId: string, status: OrderStatus) =>
    apiRequest<Order>(`/orders/${encodeURIComponent(orderId)}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    }),

  // Estadísticas y Logs
  getDashboardStats: () => apiRequest<DashboardStats>('/stats/dashboard'),
  getAccessLogs: (params?: { evento?: string; search?: string }) => {
    const qs = new URLSearchParams();
    if (params?.evento) qs.set('evento', params.evento);
    if (params?.search) qs.set('search', params.search);
    const suffix = qs.toString() ? `?${qs.toString()}` : '';
    return apiRequest<AccessLogEntry[]>(`/access-logs${suffix}`);
  },
  getMyAccessLogs: () => apiRequest<AccessLogEntry[]>('/access-logs/me'),

  // Estado de Base de Datos (Solo Admin)
  getDatabaseStatus: () => apiRequest<DatabaseStatus>('/database/status'),
};
