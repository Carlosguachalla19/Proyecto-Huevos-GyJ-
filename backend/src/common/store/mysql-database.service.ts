import { Injectable, Logger, OnModuleDestroy } from "@nestjs/common";
import mysql, { Pool, RowDataPacket } from "mysql2/promise";
import {
  AccessEventType,
  AccessLogEntity,
  Address,
  CartItemSnapshot,
  DeliveryZone,
  OrderEntity,
  OrderStatus,
  PriceTier,
  Product,
  StoreSchema,
  UserEntity,
  UserRole,
} from "../interfaces/domain.types.js";

export interface DatabaseStatusInfo {
  engine: "mysql" | "json";
  database: string;
  connected: boolean;
  tables: Array<{ name: string; rows: number }>;
  note: string;
}

@Injectable()
export class MysqlDatabaseService implements OnModuleDestroy {
  private readonly logger = new Logger(MysqlDatabaseService.name);
  private pool: Pool | null = null;
  private connected = false;
  private readonly databaseName: string;

  constructor() {
    const rawDb = process.env.DB_NAME?.trim() || "huevosgj";
    this.databaseName = /^[a-zA-Z0-9_]+$/.test(rawDb) ? rawDb : "huevosgj";
  }

  isConnected(): boolean {
    return this.connected && this.pool !== null;
  }

  getDatabaseName(): string {
    return this.databaseName;
  }

  async onModuleDestroy() {
    if (this.pool) {
      await this.pool.end().catch(() => {});
      this.pool = null;
      this.connected = false;
    }
  }

  async initialize(): Promise<boolean> {
    if (process.env.MYSQL_ENABLED === "false") {
      this.logger.log(
        `MySQL deshabilitado por configuración; usando respaldo JSON local para ${this.databaseName}.`,
      );
      return false;
    }

    const host = process.env.DB_HOST?.trim() || "127.0.0.1";
    const port = Number(process.env.DB_PORT || 3306);
    const user = process.env.DB_USER?.trim() || "root";
    const password = process.env.DB_PASSWORD ?? "";

    try {
      // Conexión inicial para garantizar que la BD 'huevosgj' exista en XAMPP
      const bootstrapConn = await mysql.createConnection({
        host,
        port,
        user,
        password,
        connectTimeout: 2000,
      });

      await bootstrapConn.query(
        `CREATE DATABASE IF NOT EXISTS \`${this.databaseName}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`,
      );
      await bootstrapConn.end();

      this.pool = mysql.createPool({
        host,
        port,
        user,
        password,
        database: this.databaseName,
        waitForConnections: true,
        connectionLimit: 10,
        connectTimeout: 3000,
        charset: "utf8mb4",
      });

      // Verificar conexión real al pool y crear tablas si faltan
      const conn = await this.pool.getConnection();
      try {
        await this.ensureSchema(conn);
      } finally {
        conn.release();
      }

      this.connected = true;
      this.logger.log(
        `Conectado exitosamente a MySQL/XAMPP base de datos '${this.databaseName}' (${host}:${port}).`,
      );
      return true;
    } catch (err) {
      const code =
        err && typeof err === "object" && "code" in err
          ? String((err as { code?: unknown }).code)
          : "UNKNOWN";
      this.logger.warn(
        `No se detectó servidor MySQL/XAMPP accesible en ${host}:${port} (${code}). Usando almacenamiento local JSON como respaldo automático.`,
      );
      if (this.pool) {
        await this.pool.end().catch(() => {});
        this.pool = null;
      }
      this.connected = false;
      return false;
    }
  }

  private async ensureSchema(conn: mysql.PoolConnection): Promise<void> {
    const ddlStatements = [
      `CREATE TABLE IF NOT EXISTS users (
        id VARCHAR(64) NOT NULL,
        name VARCHAR(120) NOT NULL,
        email VARCHAR(160) NOT NULL,
        phone VARCHAR(32) NOT NULL,
        password_hash VARCHAR(255) NOT NULL,
        role ENUM('cliente', 'mayorista', 'admin') NOT NULL DEFAULT 'cliente',
        account_type ENUM('hogar', 'mayorista_negocio') NOT NULL DEFAULT 'hogar',
        business_name VARCHAR(160) NULL,
        tax_id VARCHAR(60) NULL,
        wholesale_discount_percent DECIMAL(5,2) NOT NULL DEFAULT 0.00,
        registered_at VARCHAR(60) NOT NULL,
        total_orders_count INT NOT NULL DEFAULT 0,
        total_spent DECIMAL(12,2) NOT NULL DEFAULT 0.00,
        notes TEXT NULL,
        security_question VARCHAR(255) NULL,
        security_answer_hash VARCHAR(255) NULL,
        is_deleted TINYINT(1) NOT NULL DEFAULT 0,
        deleted_at VARCHAR(40) NULL,
        created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        PRIMARY KEY (id),
        UNIQUE KEY uq_users_email (email),
        UNIQUE KEY uq_users_phone (phone),
        KEY idx_users_deleted (is_deleted)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

      `CREATE TABLE IF NOT EXISTS user_addresses (
        id VARCHAR(64) NOT NULL,
        user_id VARCHAR(64) NOT NULL,
        label VARCHAR(80) NOT NULL,
        street VARCHAR(220) NOT NULL,
        reference VARCHAR(200) NOT NULL DEFAULT '',
        zone_id VARCHAR(64) NOT NULL,
        is_default TINYINT(1) NOT NULL DEFAULT 0,
        PRIMARY KEY (id),
        KEY idx_addresses_user (user_id),
        CONSTRAINT fk_addresses_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE ON UPDATE CASCADE
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

      `CREATE TABLE IF NOT EXISTS products (
        id VARCHAR(64) NOT NULL,
        name VARCHAR(160) NOT NULL,
        type ENUM('blanco', 'colorado', 'pastoreo', 'organico', 'jumbo', 'codorniz', 'claras') NOT NULL,
        tagline VARCHAR(255) NOT NULL,
        description TEXT NOT NULL,
        origin VARCHAR(160) NOT NULL,
        freshness_guarantee VARCHAR(160) NOT NULL,
        weight_class VARCHAR(120) NOT NULL,
        yolk_color VARCHAR(120) NOT NULL,
        image VARCHAR(500) NOT NULL,
        is_popular TINYINT(1) NOT NULL DEFAULT 0,
        is_best_wholesale TINYINT(1) NOT NULL DEFAULT 0,
        stock_maples INT NOT NULL DEFAULT 0,
        rating DECIMAL(3,2) NOT NULL DEFAULT 5.00,
        reviews_count INT NOT NULL DEFAULT 0,
        is_deleted TINYINT(1) NOT NULL DEFAULT 0,
        deleted_at VARCHAR(40) NULL,
        PRIMARY KEY (id),
        KEY idx_products_deleted (is_deleted)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

      `CREATE TABLE IF NOT EXISTS price_tiers (
        id VARCHAR(64) NOT NULL,
        product_id VARCHAR(64) NOT NULL,
        tier_type ENUM('menor', 'mayor') NOT NULL,
        name VARCHAR(140) NOT NULL,
        egg_count INT NOT NULL,
        price DECIMAL(10,2) NOT NULL,
        unit_price_per_egg DECIMAL(10,4) NOT NULL,
        min_units INT NOT NULL DEFAULT 1,
        badge VARCHAR(80) NULL,
        recommended_for VARCHAR(160) NULL,
        PRIMARY KEY (id),
        KEY idx_tiers_product (product_id),
        CONSTRAINT fk_tiers_product FOREIGN KEY (product_id) REFERENCES products (id) ON DELETE CASCADE ON UPDATE CASCADE
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

      `CREATE TABLE IF NOT EXISTS delivery_zones (
        id VARCHAR(64) NOT NULL,
        name VARCHAR(140) NOT NULL,
        district VARCHAR(140) NOT NULL,
        eta_minutes INT NOT NULL DEFAULT 40,
        is_available_now TINYINT(1) NOT NULL DEFAULT 1,
        express_delivery_fee DECIMAL(10,2) NOT NULL DEFAULT 12.00,
        standard_delivery_fee DECIMAL(10,2) NOT NULL DEFAULT 6.00,
        free_delivery_threshold DECIMAL(10,2) NOT NULL DEFAULT 100.00,
        next_slot VARCHAR(140) NOT NULL,
        active_couriers INT NOT NULL DEFAULT 3,
        stock_level ENUM('ALTO', 'MEDIO', 'CRITICO') NOT NULL DEFAULT 'ALTO',
        PRIMARY KEY (id)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

      `CREATE TABLE IF NOT EXISTS orders (
        id VARCHAR(64) NOT NULL,
        order_number VARCHAR(40) NOT NULL,
        user_id VARCHAR(64) NOT NULL,
        date_label VARCHAR(80) NOT NULL,
        created_at_iso VARCHAR(40) NOT NULL,
        customer_name VARCHAR(140) NOT NULL,
        customer_phone VARCHAR(40) NOT NULL,
        customer_type ENUM('hogar', 'mayorista_negocio') NOT NULL,
        status ENUM('recibido', 'clasificando', 'en_camino', 'entregado') NOT NULL DEFAULT 'recibido',
        subtotal DECIMAL(12,2) NOT NULL,
        tier_discount DECIMAL(12,2) NOT NULL DEFAULT 0.00,
        delivery_fee DECIMAL(10,2) NOT NULL DEFAULT 0.00,
        total DECIMAL(12,2) NOT NULL,
        delivery_type ENUM('estandar', 'express') NOT NULL DEFAULT 'estandar',
        delivery_address VARCHAR(220) NOT NULL,
        zone_name VARCHAR(140) NOT NULL,
        delivery_slot VARCHAR(120) NULL,
        payment_method ENUM('efectivo', 'qr_transferencia', 'tarjeta') NOT NULL DEFAULT 'efectivo',
        notes TEXT NULL,
        PRIMARY KEY (id),
        UNIQUE KEY uq_orders_number (order_number),
        KEY idx_orders_user (user_id),
        KEY idx_orders_created (created_at_iso)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

      `CREATE TABLE IF NOT EXISTS order_items (
        id VARCHAR(64) NOT NULL,
        order_id VARCHAR(64) NOT NULL,
        product_id VARCHAR(64) NOT NULL,
        product_snapshot_json LONGTEXT NOT NULL,
        tier_type ENUM('menor', 'mayor') NOT NULL,
        selected_tier_json TEXT NOT NULL,
        quantity INT NOT NULL,
        total_eggs INT NOT NULL,
        unit_price DECIMAL(10,2) NOT NULL,
        subtotal DECIMAL(12,2) NOT NULL,
        PRIMARY KEY (id),
        KEY idx_order_items_order (order_id),
        CONSTRAINT fk_order_items_order FOREIGN KEY (order_id) REFERENCES orders (id) ON DELETE CASCADE ON UPDATE CASCADE
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

      `CREATE TABLE IF NOT EXISTS access_logs (
        id VARCHAR(64) NOT NULL,
        user_id VARCHAR(64) NOT NULL,
        usuario VARCHAR(120) NOT NULL,
        email VARCHAR(160) NOT NULL,
        role ENUM('cliente', 'mayorista', 'admin') NOT NULL,
        ip VARCHAR(64) NOT NULL,
        evento ENUM('ingreso', 'salida') NOT NULL,
        browser VARCHAR(120) NOT NULL,
        fecha VARCHAR(32) NOT NULL,
        hora VARCHAR(32) NOT NULL,
        timestamp_iso VARCHAR(40) NOT NULL,
        detalle VARCHAR(255) NULL,
        PRIMARY KEY (id),
        KEY idx_access_logs_timestamp (timestamp_iso),
        KEY idx_access_logs_evento (evento)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

      `CREATE TABLE IF NOT EXISTS app_settings (
        setting_key VARCHAR(80) NOT NULL,
        setting_value TEXT NOT NULL,
        updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        PRIMARY KEY (setting_key)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
    ];

    for (const stmt of ddlStatements) {
      await conn.query(stmt);
    }

    await conn
      .query(
        `ALTER TABLE users MODIFY COLUMN role ENUM('cliente', 'mayorista', 'admin') NOT NULL DEFAULT 'cliente'`,
      )
      .catch(() => {});
    await conn
      .query(
        `ALTER TABLE access_logs MODIFY COLUMN role ENUM('cliente', 'mayorista', 'admin') NOT NULL`,
      )
      .catch(() => {});

    const alterAdditions: Array<[string, string, string]> = [
      ["users", "is_deleted", "TINYINT(1) NOT NULL DEFAULT 0"],
      ["users", "deleted_at", "VARCHAR(40) NULL"],
      ["products", "is_deleted", "TINYINT(1) NOT NULL DEFAULT 0"],
      ["products", "deleted_at", "VARCHAR(40) NULL"],
    ];

    for (const [tableName, colName, colDef] of alterAdditions) {
      const [cols] = await conn.query<RowDataPacket[]>(
        `SELECT COLUMN_NAME FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA = ? AND TABLE_NAME = ? AND COLUMN_NAME = ?`,
        [this.databaseName, tableName, colName],
      );
      if (cols.length === 0) {
        await conn.query(
          `ALTER TABLE \`${tableName}\` ADD COLUMN \`${colName}\` ${colDef}`,
        );
      }
    }
  }

  async loadState(): Promise<Partial<StoreSchema> | null> {
    if (!this.pool || !this.connected) return null;

    const [userRows] = await this.pool.query<RowDataPacket[]>(
      "SELECT * FROM users ORDER BY created_at DESC",
    );
    const [addressRows] = await this.pool.query<RowDataPacket[]>(
      "SELECT * FROM user_addresses",
    );
    const [productRows] = await this.pool.query<RowDataPacket[]>(
      "SELECT * FROM products",
    );
    const [tierRows] = await this.pool.query<RowDataPacket[]>(
      "SELECT * FROM price_tiers",
    );
    const [zoneRows] = await this.pool.query<RowDataPacket[]>(
      "SELECT * FROM delivery_zones",
    );
    const [orderRows] = await this.pool.query<RowDataPacket[]>(
      "SELECT * FROM orders ORDER BY created_at_iso DESC",
    );
    const [orderItemRows] = await this.pool.query<RowDataPacket[]>(
      "SELECT * FROM order_items",
    );
    const [logRows] = await this.pool.query<RowDataPacket[]>(
      "SELECT * FROM access_logs ORDER BY timestamp_iso DESC LIMIT 1000",
    );
    const [settingRows] = await this.pool.query<RowDataPacket[]>(
      `SELECT setting_key, setting_value FROM app_settings WHERE setting_key = 'admin_passcode_hash'`,
    );

    const addressesByUser = new Map<string, Address[]>();
    for (const row of addressRows) {
      const uid = String(row.user_id);
      const list = addressesByUser.get(uid) || [];
      list.push({
        id: String(row.id),
        label: String(row.label),
        street: String(row.street),
        reference: String(row.reference || ""),
        zoneId: String(row.zone_id),
        isDefault: Boolean(row.is_default),
      });
      addressesByUser.set(uid, list);
    }

    const users: UserEntity[] = userRows.map((row) => ({
      id: String(row.id),
      name: String(row.name),
      email: String(row.email),
      phone: String(row.phone),
      passwordHash: String(row.password_hash),
      role: String(row.role) as UserRole,
      accountType: String(row.account_type) as "hogar" | "mayorista_negocio",
      businessName: row.business_name ? String(row.business_name) : undefined,
      taxId: row.tax_id ? String(row.tax_id) : undefined,
      addresses: addressesByUser.get(String(row.id)) || [],
      wholesaleDiscountPercent: Number(row.wholesale_discount_percent || 0),
      registeredAt: String(row.registered_at),
      totalOrdersCount: Number(row.total_orders_count || 0),
      totalSpent: Number(row.total_spent || 0),
      notes: row.notes ? String(row.notes) : undefined,
      securityQuestion: row.security_question
        ? String(row.security_question)
        : undefined,
      securityAnswerHash: row.security_answer_hash
        ? String(row.security_answer_hash)
        : undefined,
      isDeleted: Boolean(row.is_deleted),
      deletedAt: row.deleted_at ? String(row.deleted_at) : undefined,
    }));

    const tiersByProduct = new Map<
      string,
      { menor: PriceTier[]; mayor: PriceTier[] }
    >();
    for (const row of tierRows) {
      const pid = String(row.product_id);
      const entry = tiersByProduct.get(pid) || { menor: [], mayor: [] };
      const tier: PriceTier = {
        id: String(row.id),
        name: String(row.name),
        eggCount: Number(row.egg_count),
        price: Number(row.price),
        unitPricePerEgg: Number(row.unit_price_per_egg),
        minUnits: Number(row.min_units || 1),
        badge: row.badge ? String(row.badge) : undefined,
        recommendedFor: row.recommended_for
          ? String(row.recommended_for)
          : undefined,
      };
      if (row.tier_type === "mayor") {
        entry.mayor.push(tier);
      } else {
        entry.menor.push(tier);
      }
      tiersByProduct.set(pid, entry);
    }

    const products: Product[] = productRows.map((row) => {
      const tiers = tiersByProduct.get(String(row.id)) || {
        menor: [],
        mayor: [],
      };
      return {
        id: String(row.id),
        name: String(row.name),
        type: String(row.type) as Product["type"],
        tagline: String(row.tagline),
        description: String(row.description),
        origin: String(row.origin),
        freshnessGuarantee: String(row.freshness_guarantee),
        weightClass: String(row.weight_class),
        yolkColor: String(row.yolk_color),
        image: String(row.image),
        isPopular: Boolean(row.is_popular),
        isBestWholesale: Boolean(row.is_best_wholesale),
        retailOptions: tiers.menor,
        wholesaleOptions: tiers.mayor,
        stockMaples: Number(row.stock_maples || 0),
        rating: Number(row.rating || 5),
        reviewsCount: Number(row.reviews_count || 0),
        isDeleted: Boolean(row.is_deleted),
        deletedAt: row.deleted_at ? String(row.deleted_at) : undefined,
      };
    });

    const zones: DeliveryZone[] = zoneRows.map((row) => ({
      id: String(row.id),
      name: String(row.name),
      district: String(row.district),
      etaMinutes: Number(row.eta_minutes),
      isAvailableNow: Boolean(row.is_available_now),
      expressDeliveryFee: Number(row.express_delivery_fee),
      standardDeliveryFee: Number(row.standard_delivery_fee),
      freeDeliveryThreshold: Number(row.free_delivery_threshold),
      nextSlot: String(row.next_slot),
      activeCouriers: Number(row.active_couriers),
      stockLevel: String(row.stock_level) as DeliveryZone["stockLevel"],
    }));

    const itemsByOrder = new Map<string, CartItemSnapshot[]>();
    for (const row of orderItemRows) {
      const oid = String(row.order_id);
      const list = itemsByOrder.get(oid) || [];
      try {
        list.push({
          id: String(row.id),
          productId: String(row.product_id),
          product: JSON.parse(String(row.product_snapshot_json)) as Product,
          tierType: String(row.tier_type) as "menor" | "mayor",
          selectedTier: JSON.parse(String(row.selected_tier_json)) as PriceTier,
          quantity: Number(row.quantity),
          totalEggs: Number(row.total_eggs),
          unitPrice: Number(row.unit_price),
          subtotal: Number(row.subtotal),
        });
        itemsByOrder.set(oid, list);
      } catch {
        // ignore corrupted item json
      }
    }

    const orders: OrderEntity[] = orderRows.map((row) => ({
      id: String(row.id),
      orderNumber: String(row.order_number),
      userId: String(row.user_id),
      date: String(row.date_label),
      createdAtIso: String(row.created_at_iso),
      customerName: String(row.customer_name),
      customerPhone: String(row.customer_phone),
      customerType: String(row.customer_type) as "hogar" | "mayorista_negocio",
      status: String(row.status) as OrderStatus,
      items: itemsByOrder.get(String(row.id)) || [],
      subtotal: Number(row.subtotal),
      tierDiscount: Number(row.tier_discount || 0),
      deliveryFee: Number(row.delivery_fee || 0),
      total: Number(row.total),
      deliveryType: String(row.delivery_type) as "estandar" | "express",
      deliveryAddress: String(row.delivery_address),
      zoneName: String(row.zone_name),
      deliverySlot: row.delivery_slot ? String(row.delivery_slot) : undefined,
      paymentMethod: String(row.payment_method) as OrderEntity["paymentMethod"],
      notes: row.notes ? String(row.notes) : undefined,
    }));

    const accessLogs: AccessLogEntity[] = logRows.map((row) => ({
      id: String(row.id),
      userId: String(row.user_id),
      usuario: String(row.usuario),
      email: String(row.email),
      role: String(row.role) as UserRole,
      ip: String(row.ip),
      evento: String(row.evento) as AccessEventType,
      browser: String(row.browser),
      fecha: String(row.fecha),
      hora: String(row.hora),
      timestamp: String(row.timestamp_iso),
      detalle: row.detalle ? String(row.detalle) : undefined,
    }));

    const adminPasscodeHash = settingRows.find(
      (r) => String(r.setting_key) === "admin_passcode_hash",
    )?.setting_value
      ? String(
          settingRows.find(
            (r) => String(r.setting_key) === "admin_passcode_hash",
          )!.setting_value,
        )
      : undefined;

    return {
      users,
      products,
      zones,
      orders,
      accessLogs,
      adminPasscodeHash,
    };
  }

  async syncZones(zones: DeliveryZone[]): Promise<void> {
    if (!this.pool || !this.connected) return;
    const conn = await this.pool.getConnection();
    try {
      await conn.beginTransaction();
      for (const z of zones) {
        await conn.execute(
          `INSERT INTO delivery_zones
            (id, name, district, eta_minutes, is_available_now, express_delivery_fee, standard_delivery_fee, free_delivery_threshold, next_slot, active_couriers, stock_level)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
           ON DUPLICATE KEY UPDATE
            name = VALUES(name),
            district = VALUES(district),
            eta_minutes = VALUES(eta_minutes),
            is_available_now = VALUES(is_available_now),
            express_delivery_fee = VALUES(express_delivery_fee),
            standard_delivery_fee = VALUES(standard_delivery_fee),
            free_delivery_threshold = VALUES(free_delivery_threshold),
            next_slot = VALUES(next_slot),
            active_couriers = VALUES(active_couriers),
            stock_level = VALUES(stock_level)`,
          [
            z.id,
            z.name,
            z.district,
            z.etaMinutes,
            z.isAvailableNow ? 1 : 0,
            z.expressDeliveryFee,
            z.standardDeliveryFee,
            z.freeDeliveryThreshold,
            z.nextSlot,
            z.activeCouriers,
            z.stockLevel,
          ],
        );
      }
      await conn.commit();
    } catch (err) {
      await conn.rollback().catch(() => {});
      this.logger.error("Error sincronizando delivery_zones en MySQL:", err);
    } finally {
      conn.release();
    }
  }

  async syncUsers(users: UserEntity[]): Promise<void> {
    if (!this.pool || !this.connected) return;
    const conn = await this.pool.getConnection();
    try {
      await conn.beginTransaction();

      if (users.length === 0) {
        await conn.execute("DELETE FROM users");
      } else {
        const placeholders = users.map(() => "?").join(", ");
        await conn.execute(
          `DELETE FROM users WHERE id NOT IN (${placeholders})`,
          users.map((u) => u.id),
        );
      }

      for (const u of users) {
        await conn.execute(
          `INSERT INTO users
            (id, name, email, phone, password_hash, role, account_type, business_name, tax_id, wholesale_discount_percent, registered_at, total_orders_count, total_spent, notes, security_question, security_answer_hash, is_deleted, deleted_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
           ON DUPLICATE KEY UPDATE
            name = VALUES(name),
            email = VALUES(email),
            phone = VALUES(phone),
            password_hash = VALUES(password_hash),
            role = VALUES(role),
            account_type = VALUES(account_type),
            business_name = VALUES(business_name),
            tax_id = VALUES(tax_id),
            wholesale_discount_percent = VALUES(wholesale_discount_percent),
            total_orders_count = VALUES(total_orders_count),
            total_spent = VALUES(total_spent),
            notes = VALUES(notes),
            security_question = VALUES(security_question),
            security_answer_hash = VALUES(security_answer_hash),
            is_deleted = VALUES(is_deleted),
            deleted_at = VALUES(deleted_at)`,
          [
            u.id,
            u.name,
            u.email,
            u.phone,
            u.passwordHash,
            u.role,
            u.accountType,
            u.businessName ?? null,
            u.taxId ?? null,
            u.wholesaleDiscountPercent ?? 0,
            u.registeredAt,
            u.totalOrdersCount ?? 0,
            u.totalSpent ?? 0,
            u.notes ?? null,
            u.securityQuestion ?? null,
            u.securityAnswerHash ?? null,
            u.isDeleted ? 1 : 0,
            u.deletedAt ?? null,
          ],
        );

        await conn.execute("DELETE FROM user_addresses WHERE user_id = ?", [
          u.id,
        ]);
        for (const addr of u.addresses || []) {
          await conn.execute(
            `INSERT INTO user_addresses (id, user_id, label, street, reference, zone_id, is_default)
             VALUES (?, ?, ?, ?, ?, ?, ?)`,
            [
              addr.id,
              u.id,
              addr.label,
              addr.street,
              addr.reference || "",
              addr.zoneId,
              addr.isDefault ? 1 : 0,
            ],
          );
        }
      }

      await conn.commit();
    } catch (err) {
      await conn.rollback().catch(() => {});
      this.logger.error("Error sincronizando users en MySQL:", err);
    } finally {
      conn.release();
    }
  }

  async syncProducts(products: Product[]): Promise<void> {
    if (!this.pool || !this.connected) return;
    const conn = await this.pool.getConnection();
    try {
      await conn.beginTransaction();

      if (products.length === 0) {
        await conn.execute("DELETE FROM products");
      } else {
        const placeholders = products.map(() => "?").join(", ");
        await conn.execute(
          `DELETE FROM products WHERE id NOT IN (${placeholders})`,
          products.map((p) => p.id),
        );
      }

      for (const p of products) {
        await conn.execute(
          `INSERT INTO products
            (id, name, type, tagline, description, origin, freshness_guarantee, weight_class, yolk_color, image, is_popular, is_best_wholesale, stock_maples, rating, reviews_count, is_deleted, deleted_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
           ON DUPLICATE KEY UPDATE
            name = VALUES(name),
            type = VALUES(type),
            tagline = VALUES(tagline),
            description = VALUES(description),
            origin = VALUES(origin),
            freshness_guarantee = VALUES(freshness_guarantee),
            weight_class = VALUES(weight_class),
            yolk_color = VALUES(yolk_color),
            image = VALUES(image),
            is_popular = VALUES(is_popular),
            is_best_wholesale = VALUES(is_best_wholesale),
            stock_maples = VALUES(stock_maples),
            rating = VALUES(rating),
            reviews_count = VALUES(reviews_count),
            is_deleted = VALUES(is_deleted),
            deleted_at = VALUES(deleted_at)`,
          [
            p.id,
            p.name,
            p.type,
            p.tagline,
            p.description,
            p.origin,
            p.freshnessGuarantee,
            p.weightClass,
            p.yolkColor,
            p.image,
            p.isPopular ? 1 : 0,
            p.isBestWholesale ? 1 : 0,
            p.stockMaples,
            p.rating,
            p.reviewsCount,
            p.isDeleted ? 1 : 0,
            p.deletedAt ?? null,
          ],
        );

        await conn.execute("DELETE FROM price_tiers WHERE product_id = ?", [
          p.id,
        ]);
        for (const t of p.retailOptions || []) {
          await conn.execute(
            `INSERT INTO price_tiers (id, product_id, tier_type, name, egg_count, price, unit_price_per_egg, min_units, badge, recommended_for)
             VALUES (?, ?, 'menor', ?, ?, ?, ?, ?, ?, ?)`,
            [
              t.id,
              p.id,
              t.name,
              t.eggCount,
              t.price,
              t.unitPricePerEgg,
              t.minUnits || 1,
              t.badge ?? null,
              t.recommendedFor ?? null,
            ],
          );
        }
        for (const t of p.wholesaleOptions || []) {
          await conn.execute(
            `INSERT INTO price_tiers (id, product_id, tier_type, name, egg_count, price, unit_price_per_egg, min_units, badge, recommended_for)
             VALUES (?, ?, 'mayor', ?, ?, ?, ?, ?, ?, ?)`,
            [
              t.id,
              p.id,
              t.name,
              t.eggCount,
              t.price,
              t.unitPricePerEgg,
              t.minUnits || 1,
              t.badge ?? null,
              t.recommendedFor ?? null,
            ],
          );
        }
      }

      await conn.commit();
    } catch (err) {
      await conn.rollback().catch(() => {});
      this.logger.error("Error sincronizando products en MySQL:", err);
    } finally {
      conn.release();
    }
  }

  async syncOrders(orders: OrderEntity[]): Promise<void> {
    if (!this.pool || !this.connected) return;
    const conn = await this.pool.getConnection();
    try {
      await conn.beginTransaction();

      for (const o of orders) {
        await conn.execute(
          `INSERT INTO orders
            (id, order_number, user_id, date_label, created_at_iso, customer_name, customer_phone, customer_type, status, subtotal, tier_discount, delivery_fee, total, delivery_type, delivery_address, zone_name, delivery_slot, payment_method, notes)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
           ON DUPLICATE KEY UPDATE
            status = VALUES(status),
            subtotal = VALUES(subtotal),
            tier_discount = VALUES(tier_discount),
            delivery_fee = VALUES(delivery_fee),
            total = VALUES(total),
            notes = VALUES(notes)`,
          [
            o.id,
            o.orderNumber,
            o.userId,
            o.date,
            o.createdAtIso,
            o.customerName,
            o.customerPhone,
            o.customerType,
            o.status,
            o.subtotal,
            o.tierDiscount,
            o.deliveryFee,
            o.total,
            o.deliveryType,
            o.deliveryAddress,
            o.zoneName,
            o.deliverySlot ?? null,
            o.paymentMethod,
            o.notes ?? null,
          ],
        );

        await conn.execute("DELETE FROM order_items WHERE order_id = ?", [
          o.id,
        ]);
        for (const it of o.items || []) {
          await conn.execute(
            `INSERT INTO order_items (id, order_id, product_id, product_snapshot_json, tier_type, selected_tier_json, quantity, total_eggs, unit_price, subtotal)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
              `${o.id}-${it.id}`,
              o.id,
              it.productId,
              JSON.stringify(it.product),
              it.tierType,
              JSON.stringify(it.selectedTier),
              it.quantity,
              it.totalEggs,
              it.unitPrice,
              it.subtotal,
            ],
          );
        }
      }

      await conn.commit();
    } catch (err) {
      await conn.rollback().catch(() => {});
      this.logger.error("Error sincronizando orders en MySQL:", err);
    } finally {
      conn.release();
    }
  }

  async insertAccessLog(log: AccessLogEntity): Promise<void> {
    if (!this.pool || !this.connected) return;
    try {
      await this.pool.execute(
        `INSERT INTO access_logs (id, user_id, usuario, email, role, ip, evento, browser, fecha, hora, timestamp_iso, detalle)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          log.id,
          log.userId,
          log.usuario,
          log.email,
          log.role,
          log.ip,
          log.evento,
          log.browser,
          log.fecha,
          log.hora,
          log.timestamp,
          log.detalle ?? null,
        ],
      );
    } catch (err) {
      this.logger.error("Error insertando access_log en MySQL:", err);
    }
  }

  async saveAdminPasscodeHash(hash: string): Promise<void> {
    if (!this.pool || !this.connected) return;
    try {
      await this.pool.execute(
        `INSERT INTO app_settings (setting_key, setting_value)
         VALUES ('admin_passcode_hash', ?)
         ON DUPLICATE KEY UPDATE setting_value = VALUES(setting_value)`,
        [hash],
      );
    } catch (err) {
      this.logger.error("Error guardando admin_passcode_hash en MySQL:", err);
    }
  }

  async getStatus(fallbackCounts: {
    users: number;
    products: number;
    zones: number;
    orders: number;
    accessLogs: number;
  }): Promise<DatabaseStatusInfo> {
    if (!this.pool || !this.connected) {
      return {
        engine: "json",
        database: this.databaseName,
        connected: false,
        tables: [
          { name: "users", rows: fallbackCounts.users },
          { name: "products", rows: fallbackCounts.products },
          { name: "delivery_zones", rows: fallbackCounts.zones },
          { name: "orders", rows: fallbackCounts.orders },
          { name: "access_logs", rows: fallbackCounts.accessLogs },
        ],
        note: `Modo respaldo JSON activo. Para conectar XAMPP MySQL ('${this.databaseName}'), inicia MySQL en XAMPP (puerto 3306) o configura DB_HOST / DB_USER / DB_PASSWORD / DB_NAME=${this.databaseName}.`,
      };
    }

    const tableNames = [
      "users",
      "user_addresses",
      "products",
      "price_tiers",
      "delivery_zones",
      "orders",
      "order_items",
      "access_logs",
      "app_settings",
    ];

    const tables: Array<{ name: string; rows: number }> = [];
    for (const tbl of tableNames) {
      const [rows] = await this.pool.query<RowDataPacket[]>(
        `SELECT COUNT(*) AS cnt FROM \`${tbl}\``,
      );
      tables.push({ name: tbl, rows: Number(rows[0]?.cnt || 0) });
    }

    return {
      engine: "mysql",
      database: this.databaseName,
      connected: true,
      tables,
      note: `Conectado en tiempo real a MySQL / XAMPP (${this.databaseName}).`,
    };
  }
}
