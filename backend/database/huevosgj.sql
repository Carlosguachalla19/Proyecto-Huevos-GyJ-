-- ============================================================================
-- Base de Datos XAMPP / MySQL / MariaDB: huevosgj
-- Proyecto: Huevos GyJ (NestJS + React)
-- Motor: InnoDB | Charset: utf8mb4
-- Puedes importar este archivo directamente desde phpMyAdmin en XAMPP
-- ============================================================================

CREATE DATABASE IF NOT EXISTS `huevosgj`
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE `huevosgj`;

-- 1. Usuarios (Clientes Hogar, Mayoristas B2B y Administradores)
CREATE TABLE IF NOT EXISTS `users` (
  `id` VARCHAR(64) NOT NULL,
  `name` VARCHAR(120) NOT NULL,
  `email` VARCHAR(160) NOT NULL,
  `phone` VARCHAR(32) NOT NULL,
  `password_hash` VARCHAR(255) NOT NULL,
  `role` ENUM('cliente', 'mayorista', 'admin') NOT NULL DEFAULT 'cliente',
  `account_type` ENUM('hogar', 'mayorista_negocio') NOT NULL DEFAULT 'hogar',
  `business_name` VARCHAR(160) NULL,
  `tax_id` VARCHAR(60) NULL,
  `wholesale_discount_percent` DECIMAL(5,2) NOT NULL DEFAULT 0.00,
  `registered_at` VARCHAR(60) NOT NULL,
  `total_orders_count` INT NOT NULL DEFAULT 0,
  `total_spent` DECIMAL(12,2) NOT NULL DEFAULT 0.00,
  `notes` TEXT NULL,
  `security_question` VARCHAR(255) NULL,
  `security_answer_hash` VARCHAR(255) NULL,
  `is_deleted` TINYINT(1) NOT NULL DEFAULT 0,
  `deleted_at` VARCHAR(40) NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_users_email` (`email`),
  UNIQUE KEY `uq_users_phone` (`phone`),
  KEY `idx_users_deleted` (`is_deleted`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 2. Direcciones de entrega de usuarios
CREATE TABLE IF NOT EXISTS `user_addresses` (
  `id` VARCHAR(64) NOT NULL,
  `user_id` VARCHAR(64) NOT NULL,
  `label` VARCHAR(80) NOT NULL,
  `street` VARCHAR(220) NOT NULL,
  `reference` VARCHAR(200) NOT NULL DEFAULT '',
  `zone_id` VARCHAR(64) NOT NULL,
  `is_default` TINYINT(1) NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`),
  KEY `idx_addresses_user` (`user_id`),
  CONSTRAINT `fk_addresses_user`
    FOREIGN KEY (`user_id`) REFERENCES `users` (`id`)
    ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 3. Catálogo de productos (huevos)
CREATE TABLE IF NOT EXISTS `products` (
  `id` VARCHAR(64) NOT NULL,
  `name` VARCHAR(160) NOT NULL,
  `type` ENUM('blanco', 'colorado', 'pastoreo', 'organico', 'jumbo', 'codorniz', 'claras') NOT NULL,
  `tagline` VARCHAR(255) NOT NULL,
  `description` TEXT NOT NULL,
  `origin` VARCHAR(160) NOT NULL,
  `freshness_guarantee` VARCHAR(160) NOT NULL,
  `weight_class` VARCHAR(120) NOT NULL,
  `yolk_color` VARCHAR(120) NOT NULL,
  `image` VARCHAR(500) NOT NULL,
  `is_popular` TINYINT(1) NOT NULL DEFAULT 0,
  `is_best_wholesale` TINYINT(1) NOT NULL DEFAULT 0,
  `stock_maples` INT NOT NULL DEFAULT 0,
  `rating` DECIMAL(3,2) NOT NULL DEFAULT 5.00,
  `reviews_count` INT NOT NULL DEFAULT 0,
  `is_deleted` TINYINT(1) NOT NULL DEFAULT 0,
  `deleted_at` VARCHAR(40) NULL,
  PRIMARY KEY (`id`),
  KEY `idx_products_deleted` (`is_deleted`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 4. Presentaciones y escalas de precio (por menor y por mayor)
CREATE TABLE IF NOT EXISTS `price_tiers` (
  `id` VARCHAR(64) NOT NULL,
  `product_id` VARCHAR(64) NOT NULL,
  `tier_type` ENUM('menor', 'mayor') NOT NULL,
  `name` VARCHAR(140) NOT NULL,
  `egg_count` INT NOT NULL,
  `price` DECIMAL(10,2) NOT NULL,
  `unit_price_per_egg` DECIMAL(10,4) NOT NULL,
  `min_units` INT NOT NULL DEFAULT 1,
  `badge` VARCHAR(80) NULL,
  `recommended_for` VARCHAR(160) NULL,
  PRIMARY KEY (`id`),
  KEY `idx_tiers_product` (`product_id`),
  CONSTRAINT `fk_tiers_product`
    FOREIGN KEY (`product_id`) REFERENCES `products` (`id`)
    ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 5. Zonas de entrega
CREATE TABLE IF NOT EXISTS `delivery_zones` (
  `id` VARCHAR(64) NOT NULL,
  `name` VARCHAR(140) NOT NULL,
  `district` VARCHAR(140) NOT NULL,
  `eta_minutes` INT NOT NULL DEFAULT 40,
  `is_available_now` TINYINT(1) NOT NULL DEFAULT 1,
  `express_delivery_fee` DECIMAL(10,2) NOT NULL DEFAULT 12.00,
  `standard_delivery_fee` DECIMAL(10,2) NOT NULL DEFAULT 6.00,
  `free_delivery_threshold` DECIMAL(10,2) NOT NULL DEFAULT 100.00,
  `next_slot` VARCHAR(140) NOT NULL,
  `active_couriers` INT NOT NULL DEFAULT 3,
  `stock_level` ENUM('ALTO', 'MEDIO', 'CRITICO') NOT NULL DEFAULT 'ALTO',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 6. Pedidos / Órdenes de compra
CREATE TABLE IF NOT EXISTS `orders` (
  `id` VARCHAR(64) NOT NULL,
  `order_number` VARCHAR(40) NOT NULL,
  `user_id` VARCHAR(64) NOT NULL,
  `date_label` VARCHAR(80) NOT NULL,
  `created_at_iso` VARCHAR(40) NOT NULL,
  `customer_name` VARCHAR(140) NOT NULL,
  `customer_phone` VARCHAR(40) NOT NULL,
  `customer_type` ENUM('hogar', 'mayorista_negocio') NOT NULL,
  `status` ENUM('recibido', 'clasificando', 'en_camino', 'entregado') NOT NULL DEFAULT 'recibido',
  `subtotal` DECIMAL(12,2) NOT NULL,
  `tier_discount` DECIMAL(12,2) NOT NULL DEFAULT 0.00,
  `delivery_fee` DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  `total` DECIMAL(12,2) NOT NULL,
  `delivery_type` ENUM('estandar', 'express') NOT NULL DEFAULT 'estandar',
  `delivery_address` VARCHAR(220) NOT NULL,
  `zone_name` VARCHAR(140) NOT NULL,
  `delivery_slot` VARCHAR(120) NULL,
  `payment_method` ENUM('efectivo', 'qr_transferencia', 'tarjeta') NOT NULL DEFAULT 'efectivo',
  `notes` TEXT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_orders_number` (`order_number`),
  KEY `idx_orders_user` (`user_id`),
  KEY `idx_orders_created` (`created_at_iso`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 7. Detalle de ítems por pedido
CREATE TABLE IF NOT EXISTS `order_items` (
  `id` VARCHAR(64) NOT NULL,
  `order_id` VARCHAR(64) NOT NULL,
  `product_id` VARCHAR(64) NOT NULL,
  `product_snapshot_json` LONGTEXT NOT NULL,
  `tier_type` ENUM('menor', 'mayor') NOT NULL,
  `selected_tier_json` TEXT NOT NULL,
  `quantity` INT NOT NULL,
  `total_eggs` INT NOT NULL,
  `unit_price` DECIMAL(10,2) NOT NULL,
  `subtotal` DECIMAL(12,2) NOT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_order_items_order` (`order_id`),
  CONSTRAINT `fk_order_items_order`
    FOREIGN KEY (`order_id`) REFERENCES `orders` (`id`)
    ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 8. Bitácora de accesos (usuario, ip, evento [ingreso, salida], browser, fecha y hora)
CREATE TABLE IF NOT EXISTS `access_logs` (
  `id` VARCHAR(64) NOT NULL,
  `user_id` VARCHAR(64) NOT NULL,
  `usuario` VARCHAR(120) NOT NULL,
  `email` VARCHAR(160) NOT NULL,
  `role` ENUM('cliente', 'mayorista', 'admin') NOT NULL,
  `ip` VARCHAR(64) NOT NULL,
  `evento` ENUM('ingreso', 'salida') NOT NULL,
  `browser` VARCHAR(120) NOT NULL,
  `fecha` VARCHAR(32) NOT NULL,
  `hora` VARCHAR(32) NOT NULL,
  `timestamp_iso` VARCHAR(40) NOT NULL,
  `detalle` VARCHAR(255) NULL,
  PRIMARY KEY (`id`),
  KEY `idx_access_logs_timestamp` (`timestamp_iso`),
  KEY `idx_access_logs_evento` (`evento`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 9. Configuración segura del sistema (hash de administrador inicial)
CREATE TABLE IF NOT EXISTS `app_settings` (
  `setting_key` VARCHAR(80) NOT NULL,
  `setting_value` TEXT NOT NULL,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`setting_key`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Zonas de entrega iniciales
INSERT IGNORE INTO `delivery_zones` (`id`, `name`, `district`, `eta_minutes`, `is_available_now`, `express_delivery_fee`, `standard_delivery_fee`, `free_delivery_threshold`, `next_slot`, `active_couriers`, `stock_level`) VALUES
('zone-norte', 'Zona Norte & Miraflores', 'Centro Urbano y Residencial', 35, 1, 12.00, 6.00, 100.00, 'Hoy mismo: 10:00 - 11:30 AM', 4, 'ALTO'),
('zone-sur', 'Zona Sur / Calacoto / Achumani', 'Distrito Sur y Valles', 45, 1, 15.00, 8.00, 120.00, 'Hoy mismo: 11:00 AM - 12:30 PM', 5, 'ALTO'),
('zone-centro', 'Casco Viejo & Sopocachi', 'Área Comercial y Gastronómica', 25, 1, 10.00, 5.00, 80.00, 'En 30 minutos (Express Activo)', 6, 'ALTO'),
('zone-oeste', 'Zona Oeste / San Pedro / Tembladerani', 'Distrito Oeste', 40, 1, 12.00, 6.00, 100.00, 'Hoy: 02:00 - 04:00 PM', 3, 'MEDIO'),
('zone-industrial', 'Parque Industrial & Ciudad Satélite', 'Especial Mayoristas y Fábricas', 60, 1, 20.00, 10.00, 250.00, 'Ruta de Carga Mayorista: Hoy 03:00 PM', 2, 'ALTO');
