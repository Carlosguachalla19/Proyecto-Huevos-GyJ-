import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  Product,
  CartItem,
  DeliveryZone,
  UserAccount,
  Order,
  PriceTier,
  ActiveTab,
  DashboardStats,
  AccessLogEntry,
  AdminStatus,
  OrderStatus,
} from '../types';
import { PRODUCTS, DELIVERY_ZONES } from '../data/mockData';
import { api, fetchAuthorizedPdfBlob, setAuthToken } from '../services/api';

export interface PdfPreviewState {
  title: string;
  filename: string;
  blobUrl: string | null;
  loading: boolean;
  error: string | null;
}

interface RegisterInput {
  name: string;
  phone: string;
  email: string;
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
}

interface AppContextType {
  products: Product[];
  deletedProducts: Product[];
  refreshDeletedProducts: () => Promise<void>;
  updateProduct: (id: string, updatedData: Partial<Product>) => Promise<void>;
  addProduct: (newProduct: Product) => Promise<void>;
  deleteProduct: (id: string) => Promise<void>;
  restoreProduct: (id: string) => Promise<void>;
  resetProductsToDefault: () => Promise<void>;
  activeMode: 'menor' | 'mayor';
  setActiveMode: (mode: 'menor' | 'mayor') => void;
  cart: CartItem[];
  addToCart: (product: Product, tier: PriceTier, tierType: 'menor' | 'mayor', quantity?: number) => void;
  updateCartQuantity: (itemId: string, delta: number) => void;
  removeFromCart: (itemId: string) => void;
  clearCart: () => void;
  cartCount: number;
  cartTotalEggs: number;
  cartSubtotal: number;
  cartSavings: number;
  deliveryZones: DeliveryZone[];
  selectedZone: DeliveryZone;
  setSelectedZone: (zone: DeliveryZone) => void;
  currentUser: UserAccount | null;
  setCurrentUser: (user: UserAccount | null) => void;
  isLoggedIn: boolean;
  isAuthModalOpen: boolean;
  setIsAuthModalOpen: (open: boolean) => void;
  authMode: 'login' | 'register' | 'forgot';
  setAuthMode: (mode: 'login' | 'register' | 'forgot') => void;
  login: (payload: {
    identifier: string;
    password: string;
    captchaId: string;
    captchaCode: string;
  }) => Promise<UserAccount>;
  register: (userData: RegisterInput) => Promise<UserAccount>;
  logout: () => Promise<void>;
  changePassword: (currentPassword: string, newPassword: string) => Promise<void>;
  claimFirstAdmin: (payload: {
    name: string;
    email: string;
    phone: string;
    password: string;
  }) => Promise<UserAccount>;
  loginAdminPasscode: (payload: {
    passcode: string;
    captchaId: string;
    captchaCode: string;
  }) => Promise<UserAccount>;
  adminStatus: AdminStatus | null;
  refreshAdminStatus: () => Promise<void>;
  orders: Order[];
  refreshOrders: () => Promise<void>;
  createOrder: (orderData: {
    customerName: string;
    customerPhone: string;
    deliveryAddress: string;
    zoneName: string;
    paymentMethod: 'efectivo' | 'qr_transferencia' | 'tarjeta';
    deliveryType?: 'estandar' | 'express';
    notes?: string;
  }) => Promise<Order>;
  updateOrderStatus: (orderId: string, status: OrderStatus) => Promise<Order>;
  repeatOrder: (order: Order) => void;
  updateUserAddresses: (addresses: UserAccount['addresses']) => Promise<void>;
  updateUserProfile: (profile: Partial<UserAccount>) => Promise<boolean>;
  registeredUsers: UserAccount[];
  refreshUsers: () => Promise<void>;
  createCustomerByAdmin: (payload: Record<string, unknown>) => Promise<UserAccount>;
  updateCustomerByAdmin: (id: string, data: Partial<UserAccount>) => Promise<void>;
  deleteCustomerByAdmin: (id: string) => Promise<void>;
  restoreCustomerByAdmin: (id: string) => Promise<void>;
  stats: DashboardStats | null;
  refreshStats: () => Promise<void>;
  accessLogs: AccessLogEntry[];
  refreshAccessLogs: (params?: { evento?: string; search?: string }) => Promise<void>;
  downloadSalesPdf: () => Promise<void>;
  downloadOrderPdf: (orderId: string, orderNumber: string) => Promise<void>;
  pdfPreview: PdfPreviewState | null;
  closePdfPreview: () => void;
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  isAdmin: boolean;
  logoutAdmin: () => Promise<void>;
  isAdminModalOpen: boolean;
  setIsAdminModalOpen: (open: boolean) => void;
  isChangePinModalOpen: boolean;
  setIsChangePinModalOpen: (open: boolean) => void;
  editingProduct: Product | null;
  setEditingProduct: (product: Product | null) => void;
  isCartOpen: boolean;
  setIsCartOpen: (open: boolean) => void;
  activeReceiptOrder: Order | null;
  setActiveReceiptOrder: (order: Order | null) => void;
  notification: string | null;
  setNotification: (msg: string | null) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

const UI_STORAGE_KEYS = {
  CART: 'huevos_gyj_cart',
  ZONE: 'huevos_gyj_zone',
  MODE: 'huevos_gyj_mode',
};

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [products, setProducts] = useState<Product[]>(PRODUCTS);
  const [deletedProducts, setDeletedProducts] = useState<Product[]>([]);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [isChangePinModalOpen, setIsChangePinModalOpen] = useState<boolean>(false);
  const [activeMode, setActiveModeState] = useState<'menor' | 'mayor'>('menor');
  const [cart, setCart] = useState<CartItem[]>([]);
  const [deliveryZones, setDeliveryZones] = useState<DeliveryZone[]>(DELIVERY_ZONES);
  const [selectedZone, setSelectedZoneState] = useState<DeliveryZone>(DELIVERY_ZONES[0]);
  const [currentUser, setCurrentUserState] = useState<UserAccount | null>(null);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState<boolean>(false);
  const [authMode, setAuthMode] = useState<'login' | 'register' | 'forgot'>('login');
  const [registeredUsers, setRegisteredUsers] = useState<UserAccount[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [accessLogs, setAccessLogs] = useState<AccessLogEntry[]>([]);
  const [adminStatus, setAdminStatus] = useState<AdminStatus | null>(null);
  const [activeTab, setActiveTabState] = useState<ActiveTab>('catalogo');
  const [isAdminModalOpen, setIsAdminModalOpen] = useState<boolean>(false);
  const [isCartOpen, setIsCartOpen] = useState<boolean>(false);
  const [activeReceiptOrder, setActiveReceiptOrder] = useState<Order | null>(null);
  const [pdfPreview, setPdfPreview] = useState<PdfPreviewState | null>(null);
  const [notification, setNotification] = useState<string | null>(null);

  const isAdmin = currentUser?.role === 'admin';
  const isLoggedIn = Boolean(currentUser);

  const showToast = useCallback((message: string) => {
    setNotification(message);
    setTimeout(() => {
      setNotification((prev) => (prev === message ? null : prev));
    }, 3800);
  }, []);

  const refreshAdminStatus = useCallback(async () => {
    try {
      const status = await api.getAdminStatus();
      setAdminStatus(status);
    } catch {
      // ignore on offline boot
    }
  }, []);

  // Load initial UI state & public catalog from NestJS backend
  useEffect(() => {
    try {
      const savedCart = localStorage.getItem(UI_STORAGE_KEYS.CART);
      if (savedCart) setCart(JSON.parse(savedCart));

      const savedZoneId = localStorage.getItem(UI_STORAGE_KEYS.ZONE);
      if (savedZoneId) {
        const found = DELIVERY_ZONES.find((z) => z.id === savedZoneId);
        if (found) setSelectedZoneState(found);
      }

      const savedMode = localStorage.getItem(UI_STORAGE_KEYS.MODE);
      if (savedMode === 'menor' || savedMode === 'mayor') {
        setActiveModeState(savedMode);
      }
    } catch {
      // ignore storage parse failure
    }

    const loadCatalog = async () => {
      try {
        const [prodList, zoneList, status] = await Promise.all([
          api.getProducts(),
          api.getZones(),
          api.getAdminStatus(),
        ]);
        setProducts(prodList);
        setDeliveryZones(zoneList);
        if (zoneList.length > 0) {
          const savedZoneId = localStorage.getItem(UI_STORAGE_KEYS.ZONE);
          const match = zoneList.find((z) => z.id === savedZoneId) || zoneList[0];
          setSelectedZoneState(match);
        }
        setAdminStatus(status);
      } catch (err) {
        console.warn('Catalog bootstrap fallback active', err);
      }
    };

    loadCatalog();
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(UI_STORAGE_KEYS.CART, JSON.stringify(cart));
    } catch {
      // ignore
    }
  }, [cart]);

  const refreshOrders = useCallback(async () => {
    try {
      const data = await api.getOrders();
      setOrders(data);
    } catch {
      // ignore if unauthenticated
    }
  }, []);

  const refreshUsers = useCallback(async () => {
    try {
      const data = await api.getUsers();
      setRegisteredUsers(data);
    } catch {
      // ignore if not admin
    }
  }, []);

  const refreshDeletedProducts = useCallback(async () => {
    try {
      const data = await api.getDeletedProducts();
      setDeletedProducts(data);
    } catch {
      // ignore if not admin
    }
  }, []);

  const refreshStats = useCallback(async () => {
    try {
      const data = await api.getDashboardStats();
      setStats(data);
    } catch {
      // ignore if unauthenticated
    }
  }, []);

  const refreshAccessLogs = useCallback(
    async (params?: { evento?: string; search?: string }) => {
      if (!currentUser) return;
      try {
        const data =
          currentUser.role === 'admin'
            ? await api.getAccessLogs(params)
            : await api.getMyAccessLogs();
        setAccessLogs(data);
      } catch {
        // ignore
      }
    },
    [currentUser],
  );

  // Sync authenticated workspace data when user logs in
  const hydrateAuthenticatedSession = useCallback(async (user: UserAccount) => {
    try {
      const tasks: Promise<unknown>[] = [
        api.getOrders().then(setOrders),
        api.getDashboardStats().then(setStats),
      ];

      if (user.role === 'admin') {
        tasks.push(api.getUsers().then(setRegisteredUsers));
        tasks.push(api.getDeletedProducts().then(setDeletedProducts));
        tasks.push(api.getAccessLogs().then(setAccessLogs));
      } else {
        tasks.push(api.getMyAccessLogs().then(setAccessLogs));
      }

      await Promise.all(tasks);
    } catch (err) {
      console.warn('Error syncing authenticated data:', err);
    }
  }, []);

  const setActiveMode = (mode: 'menor' | 'mayor') => {
    setActiveModeState(mode);
    localStorage.setItem(UI_STORAGE_KEYS.MODE, mode);
  };

  const setSelectedZone = (zone: DeliveryZone) => {
    setSelectedZoneState(zone);
    localStorage.setItem(UI_STORAGE_KEYS.ZONE, zone.id);
  };

  const addToCart = (product: Product, tier: PriceTier, tierType: 'menor' | 'mayor', quantity = 1) => {
    setCart((prev) => {
      const existingIndex = prev.findIndex(
        (item) => item.productId === product.id && item.selectedTier.id === tier.id,
      );

      if (existingIndex >= 0) {
        const updated = [...prev];
        const newQty = updated[existingIndex].quantity + quantity;
        updated[existingIndex] = {
          ...updated[existingIndex],
          quantity: newQty,
          totalEggs: newQty * tier.eggCount,
          subtotal: Number((newQty * tier.price).toFixed(2)),
        };
        return updated;
      }

      const newItem: CartItem = {
        id: `item-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
        productId: product.id,
        product,
        tierType,
        selectedTier: tier,
        quantity,
        totalEggs: quantity * tier.eggCount,
        unitPrice: tier.price,
        subtotal: Number((quantity * tier.price).toFixed(2)),
      };
      return [...prev, newItem];
    });

    showToast(`✓ Agregado: ${quantity}x ${tier.name} (${product.name.split('-')[0].trim()})`);
  };

  const updateCartQuantity = (itemId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) => {
          if (item.id === itemId) {
            const newQty = item.quantity + delta;
            if (newQty <= 0) return null;
            return {
              ...item,
              quantity: newQty,
              totalEggs: newQty * item.selectedTier.eggCount,
              subtotal: Number((newQty * item.selectedTier.price).toFixed(2)),
            };
          }
          return item;
        })
        .filter(Boolean) as CartItem[],
    );
  };

  const removeFromCart = (itemId: string) => {
    setCart((prev) => prev.filter((item) => item.id !== itemId));
  };

  const clearCart = () => setCart([]);

  const cartCount = cart.reduce((acc, item) => acc + item.quantity, 0);
  const cartTotalEggs = cart.reduce((acc, item) => acc + item.totalEggs, 0);
  const cartSubtotal = Number(cart.reduce((acc, item) => acc + item.subtotal, 0).toFixed(2));
  const cartSavings = Number(
    cart
      .reduce((acc, item) => {
        if (item.tierType === 'mayor') {
          const baseRetailUnit = item.product.retailOptions[0]?.unitPricePerEgg || 1.3;
          const retailValue = item.totalEggs * baseRetailUnit;
          return acc + Math.max(0, retailValue - item.subtotal);
        }
        return acc;
      }, 0)
      .toFixed(2),
  );

  const login = async (payload: {
    identifier: string;
    password: string;
    captchaId: string;
    captchaCode: string;
  }): Promise<UserAccount> => {
    const res = await api.login(payload);
    setAuthToken(res.accessToken);
    setCurrentUserState(res.user);
    setActiveMode(res.user.accountType === 'mayorista_negocio' ? 'mayor' : 'menor');
    await hydrateAuthenticatedSession(res.user);
    showToast(`✓ ¡Bienvenido/a, ${res.user.name.split(' ')[0]}! Ingreso registrado.`);
    return res.user;
  };

  const register = async (userData: RegisterInput): Promise<UserAccount> => {
    const res = await api.register(userData);
    setAuthToken(res.accessToken);
    setCurrentUserState(res.user);
    setActiveMode(res.user.accountType === 'mayorista_negocio' ? 'mayor' : 'menor');
    await Promise.all([hydrateAuthenticatedSession(res.user), refreshAdminStatus()]);
    showToast('✓ ¡Cuenta creada y protegida! Bienvenido/a a Huevos GyJ.');
    return res.user;
  };

  const logout = async () => {
    try {
      await api.logout();
    } catch {
      // proceed with client cleanup even if token expired
    }
    setAuthToken(null);
    setCurrentUserState(null);
    setOrders([]);
    setRegisteredUsers([]);
    setDeletedProducts([]);
    setStats(null);
    setAccessLogs([]);
    if (
      activeTab === 'clientes' ||
      activeTab === 'accesos' ||
      activeTab === 'estadisticas'
    ) {
      setActiveTabState('catalogo');
    }
    showToast('Has cerrado sesión y se registró tu salida en la bitácora.');
  };

  const claimFirstAdmin = async (payload: {
    name: string;
    email: string;
    phone: string;
    password: string;
  }): Promise<UserAccount> => {
    const res = await api.claimFirstAdmin(payload);
    setAuthToken(res.accessToken);
    setCurrentUserState(res.user);
    await Promise.all([hydrateAuthenticatedSession(res.user), refreshAdminStatus()]);
    showToast('✓ Cuenta de Administrador principal configurada.');
    return res.user;
  };

  const loginAdminPasscode = async (payload: {
    passcode: string;
    captchaId: string;
    captchaCode: string;
  }): Promise<UserAccount> => {
    const res = await api.loginAdminPasscode(payload);
    setAuthToken(res.accessToken);
    setCurrentUserState(res.user);
    await hydrateAuthenticatedSession(res.user);
    showToast('✓ Acceso Administrativo Autorizado');
    return res.user;
  };

  const changePassword = async (currentPassword: string, newPassword: string) => {
    await api.changePassword(currentPassword, newPassword);
    showToast('✓ Contraseña actualizada y encriptada correctamente');
  };

  const updateUserAddresses = async (addresses: UserAccount['addresses']) => {
    if (!currentUser) return;
    const updated = await api.updateMyProfile({ addresses });
    setCurrentUserState(updated);
    showToast('✓ Direcciones actualizadas');
  };

  const updateUserProfile = async (profile: Partial<UserAccount>): Promise<boolean> => {
    if (!currentUser) return false;
    try {
      const cleanPayload: Partial<UserAccount> = {};
      if (profile.name !== undefined) cleanPayload.name = profile.name;
      if (profile.email !== undefined) cleanPayload.email = profile.email;
      if (profile.phone !== undefined) cleanPayload.phone = profile.phone;
      if (profile.addresses !== undefined) cleanPayload.addresses = profile.addresses;

      const updated = await api.updateMyProfile(cleanPayload);
      setCurrentUserState(updated);
      showToast('✓ Datos guardados con éxito');
      return true;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'No se pudo actualizar el perfil.';
      showToast(`Error: ${message}`);
      return false;
    }
  };

  const createCustomerByAdmin = async (payload: Record<string, unknown>): Promise<UserAccount> => {
    const created = await api.createUserByAdmin(payload);
    setRegisteredUsers((prev) => [created, ...prev]);
    showToast(`✓ Cliente registrado: ${created.name}`);
    return created;
  };

  const updateCustomerByAdmin = async (id: string, data: Partial<UserAccount>) => {
    const updated = await api.updateUserByAdmin(id, data);
    setRegisteredUsers((prev) => prev.map((u) => (u.id === id ? updated : u)));
    showToast('✓ Datos de cliente actualizados');
  };

  const deleteCustomerByAdmin = async (id: string) => {
    const res = await api.deleteUserByAdmin(id);
    setRegisteredUsers((prev) =>
      prev.map((u) =>
        u.id === id
          ? res.user || {
              ...u,
              isDeleted: true,
              deletedAt: res.deletedAt || new Date().toISOString(),
            }
          : u,
      ),
    );
    showToast('Cliente marcado como eliminado lógicamente');
  };

  const restoreCustomerByAdmin = async (id: string) => {
    const restored = await api.restoreUserByAdmin(id);
    setRegisteredUsers((prev) => prev.map((u) => (u.id === id ? restored : u)));
    showToast(`✓ Cliente restaurado: ${restored.name}`);
  };

  const createOrder = async (orderData: {
    customerName: string;
    customerPhone: string;
    deliveryAddress: string;
    zoneName: string;
    paymentMethod: 'efectivo' | 'qr_transferencia' | 'tarjeta';
    deliveryType?: 'estandar' | 'express';
    notes?: string;
  }): Promise<Order> => {
    if (!currentUser) {
      showToast('Debes iniciar sesión con tu cuenta para completar tu pedido.');
      throw new Error('Debes iniciar sesión con tu cuenta para realizar pedidos en Huevos GyJ.');
    }

    const created = await api.createOrder({
      items: cart.map((item) => ({
        productId: item.productId,
        tierId: item.selectedTier.id,
        tierType: item.tierType,
        quantity: item.quantity,
      })),
      customerName: orderData.customerName,
      customerPhone: orderData.customerPhone,
      deliveryAddress: orderData.deliveryAddress,
      zoneName: orderData.zoneName,
      paymentMethod: orderData.paymentMethod,
      deliveryType: orderData.deliveryType || 'estandar',
      notes: orderData.notes,
    });

    setOrders((prev) => [created, ...prev]);
    clearCart();

    // Refresh products (stock updated), stats, and users if admin
    api.getProducts().then(setProducts).catch(() => {});
    refreshStats();
    if (isAdmin) refreshUsers();

    showToast(`✓ ¡Pedido ${created.orderNumber} realizado con éxito!`);
    return created;
  };

  const updateOrderStatus = async (orderId: string, status: OrderStatus): Promise<Order> => {
    const updated = await api.updateOrderStatus(orderId, status);
    setOrders((prev) => prev.map((o) => (o.id === orderId ? updated : o)));
    refreshStats();
    showToast(`✓ Estado actualizado: ${updated.orderNumber} → ${status.replace('_', ' ')}`);
    return updated;
  };

  const repeatOrder = (order: Order) => {
    order.items.forEach((item) => {
      addToCart(item.product, item.selectedTier, item.tierType, item.quantity);
    });
    setIsCartOpen(true);
    showToast(`✓ Se agregaron ${order.items.length} productos al carrito`);
  };

  const updateProduct = async (id: string, updatedData: Partial<Product>) => {
    const cleanPayload = {
      name: updatedData.name,
      tagline: updatedData.tagline,
      description: updatedData.description,
      origin: updatedData.origin,
      freshnessGuarantee: updatedData.freshnessGuarantee,
      weightClass: updatedData.weightClass,
      yolkColor: updatedData.yolkColor,
      image: updatedData.image,
      stockMaples: updatedData.stockMaples,
      retailOptions: updatedData.retailOptions,
      wholesaleOptions: updatedData.wholesaleOptions,
    };

    const updated = await api.updateProduct(id, cleanPayload);
    setProducts((prev) => prev.map((p) => (p.id === id ? updated : p)));
    showToast('✓ Producto y precios actualizados con éxito');
  };

  const addProduct = async (newProduct: Product) => {
    const { id: _tempId, ...payload } = newProduct;
    const created = await api.createProduct(payload);
    setProducts((prev) => [created, ...prev]);
    showToast(`✓ Nuevo producto agregado: ${created.name}`);
  };

  const deleteProduct = async (id: string) => {
    await api.deleteProduct(id);
    setProducts((prev) => prev.filter((p) => p.id !== id));
    await refreshDeletedProducts();
    showToast('Producto eliminado lógicamente (restaurable desde el panel)');
  };

  const restoreProduct = async (id: string) => {
    const restored = await api.restoreProduct(id);
    setDeletedProducts((prev) => prev.filter((p) => p.id !== id));
    setProducts((prev) => [restored, ...prev.filter((p) => p.id !== id)]);
    showToast(`✓ Producto restaurado al catálogo: ${restored.name}`);
  };

  const resetProductsToDefault = async () => {
    const list = await api.resetProducts();
    setProducts(list);
    setDeletedProducts([]);
    showToast('Precios y productos restaurados a valores de fábrica');
  };

  const closePdfPreview = useCallback(() => {
    setPdfPreview((prev) => {
      if (prev?.blobUrl) {
        URL.revokeObjectURL(prev.blobUrl);
      }
      return null;
    });
  }, []);

  const openPdfPreview = useCallback(
    async (path: string, title: string, filename: string) => {
      setPdfPreview((prev) => {
        if (prev?.blobUrl) {
          URL.revokeObjectURL(prev.blobUrl);
        }
        return {
          title,
          filename,
          blobUrl: null,
          loading: true,
          error: null,
        };
      });

      try {
        const blob = await fetchAuthorizedPdfBlob(path);
        const url = URL.createObjectURL(blob);
        setPdfPreview((prev) =>
          prev
            ? { ...prev, blobUrl: url, loading: false, error: null }
            : (() => {
                URL.revokeObjectURL(url);
                return null;
              })(),
        );
      } catch (err) {
        const msg =
          err instanceof Error ? err.message : 'No se pudo generar la vista previa PDF.';
        setPdfPreview((prev) =>
          prev ? { ...prev, blobUrl: null, loading: false, error: msg } : null,
        );
        showToast(`Error: ${msg}`);
      }
    },
    [showToast],
  );

  const downloadSalesPdf = async () => {
    const filename = `reporte_huevos_gyj_${new Date().toISOString().slice(0, 10)}.pdf`;
    await openPdfPreview(
      '/reports/sales-pdf',
      'Reporte Ejecutivo de Ventas e Inventario',
      filename,
    );
  };

  const downloadOrderPdf = async (orderId: string, orderNumber: string) => {
    const filename = `comprobante_${orderNumber}.pdf`;
    await openPdfPreview(
      `/reports/order/${encodeURIComponent(orderId)}/pdf`,
      `Comprobante Oficial • ${orderNumber}`,
      filename,
    );
  };

  const setActiveTab = (tab: ActiveTab) => {
    if ((tab === 'clientes' || tab === 'accesos') && !isAdmin) {
      setIsAdminModalOpen(true);
      return;
    }
    if (tab === 'estadisticas' && !isLoggedIn) {
      setAuthMode('login');
      setIsAuthModalOpen(true);
      return;
    }
    setActiveTabState(tab);
  };

  return (
    <AppContext.Provider
      value={{
        products,
        deletedProducts,
        refreshDeletedProducts,
        updateProduct,
        addProduct,
        deleteProduct,
        restoreProduct,
        resetProductsToDefault,
        editingProduct,
        setEditingProduct,
        isChangePinModalOpen,
        setIsChangePinModalOpen,
        activeMode,
        setActiveMode,
        cart,
        addToCart,
        updateCartQuantity,
        removeFromCart,
        clearCart,
        cartCount,
        cartTotalEggs,
        cartSubtotal,
        cartSavings,
        deliveryZones,
        selectedZone,
        setSelectedZone,
        currentUser,
        setCurrentUser: setCurrentUserState,
        isLoggedIn,
        isAuthModalOpen,
        setIsAuthModalOpen,
        authMode,
        setAuthMode,
        login,
        register,
        logout,
        changePassword,
        claimFirstAdmin,
        loginAdminPasscode,
        adminStatus,
        refreshAdminStatus,
        orders,
        refreshOrders,
        createOrder,
        updateOrderStatus,
        repeatOrder,
        updateUserAddresses,
        updateUserProfile,
        registeredUsers,
        refreshUsers,
        createCustomerByAdmin,
        updateCustomerByAdmin,
        deleteCustomerByAdmin,
        restoreCustomerByAdmin,
        stats,
        refreshStats,
        accessLogs,
        refreshAccessLogs,
        downloadSalesPdf,
        downloadOrderPdf,
        pdfPreview,
        closePdfPreview,
        activeTab,
        setActiveTab,
        isAdmin,
        logoutAdmin: logout,
        isAdminModalOpen,
        setIsAdminModalOpen,
        isCartOpen,
        setIsCartOpen,
        activeReceiptOrder,
        setActiveReceiptOrder,
        notification,
        setNotification,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used within AppProvider');
  return context;
};
