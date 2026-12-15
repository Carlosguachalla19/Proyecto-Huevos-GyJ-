import { Product, DeliveryZone, UserAccount, Order } from '../types';

export const PRODUCTS: Product[] = [
  {
    id: 'prod-blanco-extra',
    name: 'Huevo Blanco Seleccionado - Calibre Extra',
    type: 'blanco',
    tagline: 'Fresco de granja diario, cáscara limpia y yema consistente',
    description: 'Huevo blanco fresco clasificado electrónicamente por peso. Ideal para desayunos, cocina diaria, repostería y negocios que buscan el balance perfecto de calidad y rendimiento.',
    origin: 'Granja Avícola Santa Rosa - Valle Central',
    freshnessGuarantee: 'Recolectado en las últimas 24 hrs',
    weightClass: '65g - 72g por huevo (Categoría Extra A)',
    yolkColor: 'Yema amarilla dorada consistente',
    image: 'https://images.unsplash.com/photo-1582722872445-44dc5f7e3c8f?auto=format&fit=crop&w=800&q=80',
    isPopular: true,
    isBestWholesale: true,
    retailOptions: [
      {
        id: 'tier-b-docena',
        name: 'Docena (12 uds)',
        eggCount: 12,
        price: 14.50,
        unitPricePerEgg: 1.21,
        minUnits: 1,
        badge: 'Hogar',
        recommendedFor: 'Consumo semanal familiar'
      },
      {
        id: 'tier-b-maple',
        name: 'Maple Clásico (30 uds)',
        eggCount: 30,
        price: 32.00,
        unitPricePerEgg: 1.07,
        minUnits: 1,
        badge: 'Más Vendido Menor',
        recommendedFor: 'Hogares y pequeños cafés'
      }
    ],
    wholesaleOptions: [
      {
        id: 'tier-b-caja6',
        name: 'Caja Semi-Mayorista (6 Maples / 180 uds)',
        eggCount: 180,
        price: 175.00,
        unitPricePerEgg: 0.97,
        minUnits: 1,
        badge: 'Ahorro 21%',
        recommendedFor: 'Restaurantes y cafeterías medianas'
      },
      {
        id: 'tier-b-caja12',
        name: 'Caja Master Mayorista (12 Maples / 360 uds)',
        eggCount: 360,
        price: 330.00,
        unitPricePerEgg: 0.91,
        minUnits: 1,
        badge: 'Precio Distribuidor',
        recommendedFor: 'Panaderías, distribuidores y hoteles'
      }
    ],
    stockMaples: 1450,
    rating: 4.9,
    reviewsCount: 312
  },
  {
    id: 'prod-colorado-campo',
    name: 'Huevo Colorado / Marrón Tradicional de Campo',
    type: 'colorado',
    tagline: 'Cáscara reforzada, sabor tradicional y gran volumen de clara',
    description: 'Huevos de gallinas ponedoras criadas con dieta enriquecida en maíz y alfalfa. Cáscara marrón resistente y yemas de color dorado intenso.',
    origin: 'Granja Campestre El Molino',
    freshnessGuarantee: 'Directo de postura del día',
    weightClass: '63g - 70g por huevo (Categoría Grande)',
    yolkColor: 'Dorado intenso nivel 12 Roche',
    image: 'https://images.unsplash.com/photo-1506976785307-8732e854ad03?auto=format&fit=crop&w=800&q=80',
    isPopular: true,
    retailOptions: [
      {
        id: 'tier-c-docena',
        name: 'Docena (12 uds)',
        eggCount: 12,
        price: 16.00,
        unitPricePerEgg: 1.33,
        minUnits: 1,
        badge: 'Hogar',
        recommendedFor: 'Cocina familiar'
      },
      {
        id: 'tier-c-maple',
        name: 'Maple Tradicional (30 uds)',
        eggCount: 30,
        price: 36.00,
        unitPricePerEgg: 1.20,
        minUnits: 1,
        badge: 'Popular',
        recommendedFor: 'Amantes del huevo de campo'
      }
    ],
    wholesaleOptions: [
      {
        id: 'tier-c-caja6',
        name: 'Caja 6 Maples (180 uds)',
        eggCount: 180,
        price: 198.00,
        unitPricePerEgg: 1.10,
        minUnits: 1,
        badge: 'Ahorro 18%',
        recommendedFor: 'Bistrós, brunches y rotiserías'
      },
      {
        id: 'tier-c-caja12',
        name: 'Caja Master 12 Maples (360 uds)',
        eggCount: 360,
        price: 375.00,
        unitPricePerEgg: 1.04,
        minUnits: 1,
        badge: 'Máximo Ahorro B2B',
        recommendedFor: 'Catering, pizzerías y supermercados'
      }
    ],
    stockMaples: 980,
    rating: 4.8,
    reviewsCount: 240
  },
  {
    id: 'prod-pastoreo-freerange',
    name: 'Huevo de Pastoreo Libre de Jaula (Free-Range)',
    type: 'pastoreo',
    tagline: 'Gallinas libres en praderas verdes, bienestar animal garantizado',
    description: 'Producido por aves que forrajean libremente al aire libre. Libre de antibióticos preventivos y promotores artificiales. Alto en Omega-3 natural y vitamina D.',
    origin: 'Finca Ecológica Los Sauces',
    freshnessGuarantee: 'Certificación de Bienestar Animal y Pastoreo',
    weightClass: '60g - 68g por huevo',
    yolkColor: 'Yema anaranjada profunda natural',
    image: 'https://images.unsplash.com/photo-1598965675045-45c5e72c7d05?auto=format&fit=crop&w=800&q=80',
    isPopular: false,
    retailOptions: [
      {
        id: 'tier-p-docena',
        name: 'Media Docena Premium (6 uds)',
        eggCount: 6,
        price: 11.50,
        unitPricePerEgg: 1.91,
        minUnits: 1,
        badge: 'Degustación',
        recommendedFor: 'Gourmet personal'
      },
      {
        id: 'tier-p-maple',
        name: 'Maple de Pastoreo (30 uds)',
        eggCount: 30,
        price: 49.00,
        unitPricePerEgg: 1.63,
        minUnits: 1,
        badge: 'Eco Friendly',
        recommendedFor: 'Familias conscientes y nutrición'
      }
    ],
    wholesaleOptions: [
      {
        id: 'tier-p-caja6',
        name: 'Caja Restaurante Gourmet (180 uds)',
        eggCount: 180,
        price: 265.00,
        unitPricePerEgg: 1.47,
        minUnits: 1,
        badge: 'Para Cafés Especialidad',
        recommendedFor: 'Hoteles boutique y restaurantes orgánicos'
      },
      {
        id: 'tier-p-caja12',
        name: 'Caja Mayorista Pastoreo (360 uds)',
        eggCount: 360,
        price: 510.00,
        unitPricePerEgg: 1.41,
        minUnits: 1,
        badge: 'Volumen Eco',
        recommendedFor: 'Tiendas saludables y cadenas orgánicas'
      }
    ],
    stockMaples: 420,
    rating: 5.0,
    reviewsCount: 189
  },
  {
    id: 'prod-jumbo-dobleyema',
    name: 'Huevo Super Jumbo Doble Yema',
    type: 'jumbo',
    tagline: 'Huevos gigantes seleccionados con altísima probabilidad de doble yema',
    description: 'Los huevos más grandes de la cosecha, seleccionados mediante ovoscopía translúcida. Ideal para repostería fina, huevos fritos espectaculares y desayunos abundantes.',
    origin: 'Granja Especializada Monteverde',
    freshnessGuarantee: 'Inspeccionados uno a uno con luz',
    weightClass: '75g - 85g+ por huevo (Super Jumbo)',
    yolkColor: 'Doble yema dorada cremosa',
    image: 'https://images.unsplash.com/photo-1631046621170-c14de5e11a10?q=80&w=950&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D',
    isPopular: false,
    retailOptions: [
      {
        id: 'tier-j-docena',
        name: 'Docena Gigante (12 uds)',
        eggCount: 12,
        price: 21.00,
        unitPricePerEgg: 1.75,
        minUnits: 1,
        badge: 'Gigante',
        recommendedFor: 'Gourmet y repostería'
      },
      {
        id: 'tier-j-maple',
        name: 'Maple Jumbo (30 uds)',
        eggCount: 30,
        price: 48.00,
        unitPricePerEgg: 1.60,
        minUnits: 1,
        badge: 'Edición Limitada',
        recommendedFor: 'Desayunos brunch'
      }
    ],
    wholesaleOptions: [
      {
        id: 'tier-j-caja6',
        name: 'Caja 6 Maples Jumbo (180 uds)',
        eggCount: 180,
        price: 255.00,
        unitPricePerEgg: 1.41,
        minUnits: 1,
        badge: 'Chef Choice',
        recommendedFor: 'Pastelerías premium y hoteles 5 estrellas'
      }
    ],
    stockMaples: 260,
    rating: 4.9,
    reviewsCount: 145
  },
  {
    id: 'prod-codorniz-deluxe',
    name: 'Huevos de Codorniz Frescos',
    type: 'codorniz',
    tagline: 'Mini bocadillos nutritivos ricos en hierro, fósforo y proteínas',
    description: 'Huevos de codorniz con cáscara moteada natural. Muy demandados para eventos, ensaladas de banquete, ceviches y aperitivos gourmet.',
    origin: 'Criadero Avícola Las Brisas',
    freshnessGuarantee: 'Cosecha fresca cada 48 horas',
    weightClass: '12g - 15g por huevo',
    yolkColor: 'Sabor suave y cremoso',
    image: 'https://images.unsplash.com/photo-1645218167710-356801f89a7b?q=80&w=774&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D',
    isPopular: false,
    retailOptions: [
      {
        id: 'tier-q-pack24',
        name: 'Estuche Acrílico (24 uds)',
        eggCount: 24,
        price: 15.00,
        unitPricePerEgg: 0.625,
        minUnits: 1,
        badge: 'Snack & Picada',
        recommendedFor: 'Tapas y ensaladas'
      },
      {
        id: 'tier-q-maple50',
        name: 'Maple de Codorniz (50 uds)',
        eggCount: 50,
        price: 28.00,
        unitPricePerEgg: 0.56,
        minUnits: 1,
        badge: 'Económico',
        recommendedFor: 'Eventos y reuniones'
      }
    ],
    wholesaleOptions: [
      {
        id: 'tier-q-caja250',
        name: 'Pack Eventos (5 Maples / 250 uds)',
        eggCount: 250,
        price: 125.00,
        unitPricePerEgg: 0.50,
        minUnits: 1,
        badge: 'Ahorro B2B',
        recommendedFor: 'Catering, banquetes y cevicherías'
      },
      {
        id: 'tier-q-caja500',
        name: 'Caja Master Codorniz (500 uds)',
        eggCount: 500,
        price: 230.00,
        unitPricePerEgg: 0.46,
        minUnits: 1,
        badge: 'Precio Mayorista',
        recommendedFor: 'Distribuidores y supermercados'
      }
    ],
    stockMaples: 350,
    rating: 4.8,
    reviewsCount: 94
  },
  {
    id: 'prod-claras-pasteurizadas',
    name: 'Clara de Huevo Líquida Pasteurizada 100% Pura',
    type: 'claras',
    tagline: 'Cero grasa, cero colesterol, pura proteína de absorción rápida',
    description: 'Claras de huevo frescas separadas y pasteurizadas en frío sin aditivos. Lista para usar en merengues, soufflés, panadería industrial y batidos fitness.',
    origin: 'Planta de Procesamiento Avícola Central',
    freshnessGuarantee: 'Pasteurización aséptica, vence en 30 días refrigerado',
    weightClass: '1 Litro equivale a aprox. 32 claras frescas',
    yolkColor: '100% Clara líquida transparente/marfil',
    image: 'https://images.unsplash.com/photo-1587486913049-53fc88980cfc?auto=format&fit=crop&w=800&q=80',
    isPopular: false,
    retailOptions: [
      {
        id: 'tier-cl-bot1',
        name: 'Botella 1 Litro (~32 claras)',
        eggCount: 32,
        price: 22.00,
        unitPricePerEgg: 0.68,
        minUnits: 1,
        badge: 'Fitness & Hogar',
        recommendedFor: 'Atletas y repostería casera'
      }
    ],
    wholesaleOptions: [
      {
        id: 'tier-cl-pack6',
        name: 'Caja x 6 Botellas de 1L (6 Litros)',
        eggCount: 192,
        price: 114.00,
        unitPricePerEgg: 0.59,
        minUnits: 1,
        badge: 'Panadería & Gym',
        recommendedFor: 'Gimnasios y pastelerías'
      },
      {
        id: 'tier-cl-bidon',
        name: 'Bidón Industrial de 10 Litros (~320 claras)',
        eggCount: 320,
        price: 180.00,
        unitPricePerEgg: 0.56,
        minUnits: 1,
        badge: 'Industrial B2B',
        recommendedFor: 'Fábricas de galletas, panaderías y confiterías'
      }
    ],
    stockMaples: 190,
    rating: 4.9,
    reviewsCount: 110
  }
];

export const DELIVERY_ZONES: DeliveryZone[] = [
  {
    id: 'zone-norte',
    name: 'Zona Norte & Miraflores',
    district: 'Centro Urbano y Residencial',
    etaMinutes: 35,
    isAvailableNow: true,
    expressDeliveryFee: 12.00,
    standardDeliveryFee: 6.00,
    freeDeliveryThreshold: 100.00,
    nextSlot: 'Hoy mismo: 10:00 - 11:30 AM',
    activeCouriers: 4,
    stockLevel: 'ALTO'
  },
  {
    id: 'zone-sur',
    name: 'Zona Sur / Calacoto / Achumani',
    district: 'Distrito Sur y Valles',
    etaMinutes: 45,
    isAvailableNow: true,
    expressDeliveryFee: 15.00,
    standardDeliveryFee: 8.00,
    freeDeliveryThreshold: 120.00,
    nextSlot: 'Hoy mismo: 11:00 AM - 12:30 PM',
    activeCouriers: 5,
    stockLevel: 'ALTO'
  },
  {
    id: 'zone-centro',
    name: 'Casco Viejo & Sopocachi',
    district: 'Área Comercial y Gastronómica',
    etaMinutes: 25,
    isAvailableNow: true,
    expressDeliveryFee: 10.00,
    standardDeliveryFee: 5.00,
    freeDeliveryThreshold: 80.00,
    nextSlot: 'En 30 minutos (Express Activo)',
    activeCouriers: 6,
    stockLevel: 'ALTO'
  },
  {
    id: 'zone-oeste',
    name: 'Zona Oeste / San Pedro / Tembladerani',
    district: 'Distrito Oeste',
    etaMinutes: 40,
    isAvailableNow: true,
    expressDeliveryFee: 12.00,
    standardDeliveryFee: 6.00,
    freeDeliveryThreshold: 100.00,
    nextSlot: 'Hoy: 02:00 - 04:00 PM',
    activeCouriers: 3,
    stockLevel: 'MEDIO'
  },
  {
    id: 'zone-industrial',
    name: 'Parque Industrial & Ciudad Satélite',
    district: 'Especial Mayoristas y Fábricas',
    etaMinutes: 60,
    isAvailableNow: true,
    expressDeliveryFee: 20.00,
    standardDeliveryFee: 10.00,
    freeDeliveryThreshold: 250.00,
    nextSlot: 'Ruta de Carga Mayorista: Hoy 03:00 PM',
    activeCouriers: 2,
    stockLevel: 'ALTO'
  }
];

export const INITIAL_ORDERS: Order[] = [
  {
    id: 'ord-10492',
    orderNumber: 'OVO-10492',
    date: '13 Oct 2026, 08:30 AM',
    customerName: 'Carlos Mendoza (La Espiga Dorada)',
    customerPhone: '+591 765-88210',
    customerType: 'mayorista_negocio',
    status: 'en_camino',
    items: [
      {
        id: 'item-1',
        productId: 'prod-blanco-extra',
        product: PRODUCTS[0],
        tierType: 'mayor',
        selectedTier: PRODUCTS[0].wholesaleOptions[1], // Caja Master 360 uds
        quantity: 3,
        totalEggs: 1080,
        unitPrice: 330.00,
        subtotal: 990.00
      },
      {
        id: 'item-2',
        productId: 'prod-claras-pasteurizadas',
        product: PRODUCTS[5],
        tierType: 'mayor',
        selectedTier: PRODUCTS[5].wholesaleOptions[1], // Bidon 10L
        quantity: 2,
        totalEggs: 640,
        unitPrice: 180.00,
        subtotal: 360.00
      }
    ],
    subtotal: 1350.00,
    tierDiscount: 67.50, // 5% VIP mayorista
    deliveryFee: 0, // Envío gratis superó 250
    total: 1282.50,
    deliveryType: 'express',
    deliveryAddress: 'Av. Juan Pablo II #3200, Galpón 4',
    zoneName: 'Parque Industrial & Ciudad Satélite',
    deliverySlot: 'Hoy: 10:30 AM - 11:30 AM',
    paymentMethod: 'qr_transferencia',
    notes: 'Descarga por rampa de camión. Avisar a recepción de mercadería.',
    estimatedDeliveryTime: 'Llega en aprox. 24 min',
    courierName: 'Rodrigo Flores (Camión Frigorífico 03)',
    courierVehicle: 'Camión Hino 300 - Placa 4821-KTY',
    courierPhone: '+591 719-20455',
    trackingStep: 3 // En camino
  },
  {
    id: 'ord-10488',
    orderNumber: 'OVO-10488',
    date: '11 Oct 2026, 04:15 PM',
    customerName: 'Claudia Morales Rojas',
    customerPhone: '+591 720-44912',
    customerType: 'hogar',
    status: 'entregado',
    items: [
      {
        id: 'item-3',
        productId: 'prod-blanco-extra',
        product: PRODUCTS[0],
        tierType: 'menor',
        selectedTier: PRODUCTS[0].retailOptions[1], // Maple 30 uds
        quantity: 2,
        totalEggs: 60,
        unitPrice: 32.00,
        subtotal: 64.00
      },
      {
        id: 'item-4',
        productId: 'prod-pastoreo-freerange',
        product: PRODUCTS[2],
        tierType: 'menor',
        selectedTier: PRODUCTS[2].retailOptions[0], // Media docena
        quantity: 1,
        totalEggs: 6,
        unitPrice: 11.50,
        subtotal: 11.50
      }
    ],
    subtotal: 75.50,
    tierDiscount: 0,
    deliveryFee: 8.00,
    total: 83.50,
    deliveryType: 'estandar',
    deliveryAddress: 'Calle Los Sauces #420, Condominio El Roble Dpto 3B',
    zoneName: 'Zona Sur / Calacoto / Achumani',
    deliverySlot: 'Entregado a las 05:40 PM',
    paymentMethod: 'efectivo',
    notes: 'Dejar con el portero don Hernán',
    estimatedDeliveryTime: 'Entregado con éxito',
    courierName: 'Gonzalo Peñaranda (Furgoneta 01)',
    courierVehicle: 'Van Suzuki Carry - Placa 3391-BGA',
    courierPhone: '+591 701-38291',
    trackingStep: 4 // Entregado
  },
  {
    id: 'ord-10462',
    orderNumber: 'OVO-10462',
    date: '05 Oct 2026, 09:10 AM',
    customerName: 'Claudia Morales Rojas',
    customerPhone: '+591 720-44912',
    customerType: 'hogar',
    status: 'entregado',
    items: [
      {
        id: 'item-5',
        productId: 'prod-colorado-campo',
        product: PRODUCTS[1],
        tierType: 'menor',
        selectedTier: PRODUCTS[1].retailOptions[1], // Maple 30 uds
        quantity: 1,
        totalEggs: 30,
        unitPrice: 36.00,
        subtotal: 36.00
      },
      {
        id: 'item-6',
        productId: 'prod-jumbo-dobleyema',
        product: PRODUCTS[3],
        tierType: 'menor',
        selectedTier: PRODUCTS[3].retailOptions[0], // Docena jumbo
        quantity: 1,
        totalEggs: 12,
        unitPrice: 21.00,
        subtotal: 21.00
      }
    ],
    subtotal: 57.00,
    tierDiscount: 0,
    deliveryFee: 8.00,
    total: 65.00,
    deliveryType: 'estandar',
    deliveryAddress: 'Calle Los Sauces #420, Condominio El Roble Dpto 3B',
    zoneName: 'Zona Sur / Calacoto / Achumani',
    deliverySlot: 'Entregado a las 11:20 AM',
    paymentMethod: 'qr_transferencia',
    notes: 'Por favor no sacudir los maples.',
    estimatedDeliveryTime: 'Entregado con éxito',
    courierName: 'Gonzalo Peñaranda (Furgoneta 01)',
    courierVehicle: 'Van Suzuki Carry - Placa 3391-BGA',
    courierPhone: '+591 701-38291',
    trackingStep: 4
  }
];
