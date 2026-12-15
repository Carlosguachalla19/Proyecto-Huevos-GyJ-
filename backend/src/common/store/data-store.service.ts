import { Inject, Injectable, Logger, OnModuleInit } from '@nestjs/common';
import fs from 'fs';
import path from 'path';
import {
  StoreSchema,
  UserEntity,
  SafeUser,
  Product,
  DeliveryZone,
  OrderEntity,
  AccessLogEntity,
} from '../interfaces/domain.types.js';
import { SEED_PRODUCTS, SEED_ZONES, SEED_ORDERS } from './seed-data.js';
import {
  DatabaseStatusInfo,
  MysqlDatabaseService,
} from './mysql-database.service.js';

@Injectable()
export class DataStoreService implements OnModuleInit {
  private readonly logger = new Logger(DataStoreService.name);
  private readonly dataDir = path.resolve(process.cwd(), 'backend', 'data');
  private readonly storePath = path.join(this.dataDir, 'store.json');
  private dbWriteQueue: Promise<void> = Promise.resolve();

  constructor(
    @Inject(MysqlDatabaseService)
    private readonly mysql: MysqlDatabaseService,
  ) {}

  private state: StoreSchema = {
    users: [],
    products: SEED_PRODUCTS,
    zones: SEED_ZONES,
    orders: SEED_ORDERS,
    accessLogs: [],
  };

  async onModuleInit() {
    this.loadFromDisk();

    const dbOk = await this.mysql.initialize();
    if (!dbOk) {
      return;
    }

    try {
      const dbState = await this.mysql.loadState();
      if (!dbState) {
        return;
      }

      if (dbState.users && dbState.users.length > 0) {
        this.state.users = dbState.users;
      } else if (this.state.users.length > 0) {
        await this.mysql.syncUsers(this.state.users);
      }

      if (dbState.products && dbState.products.length > 0) {
        this.state.products = dbState.products;
      } else {
        await this.mysql.syncProducts(this.state.products);
      }

      if (dbState.zones && dbState.zones.length > 0) {
        this.state.zones = dbState.zones;
      } else {
        await this.mysql.syncZones(this.state.zones);
      }

      if (dbState.orders && dbState.orders.length > 0) {
        this.state.orders = dbState.orders;
      } else if (this.state.orders.length > 0) {
        await this.mysql.syncOrders(this.state.orders);
      }

      if (dbState.accessLogs && dbState.accessLogs.length > 0) {
        this.state.accessLogs = dbState.accessLogs;
      } else if (this.state.accessLogs.length > 0) {
        for (const log of [...this.state.accessLogs].reverse()) {
          await this.mysql.insertAccessLog(log);
        }
      }

      if (dbState.adminPasscodeHash) {
        this.state.adminPasscodeHash = dbState.adminPasscodeHash;
      } else if (this.state.adminPasscodeHash) {
        await this.mysql.saveAdminPasscodeHash(this.state.adminPasscodeHash);
      }

      this.persist();
    } catch (err) {
      this.logger.warn(
        'Error al hidratar datos desde MySQL; manteniendo respaldo local JSON:',
        err,
      );
    }
  }

  private enqueueSync(task: () => Promise<void>) {
    this.dbWriteQueue = this.dbWriteQueue
      .then(() => task())
      .catch((err) => {
        this.logger.error('Error en cola de sincronización MySQL:', err);
      });
  }

  private loadFromDisk() {
    try {
      if (!fs.existsSync(this.dataDir)) {
        fs.mkdirSync(this.dataDir, { recursive: true });
      }

      if (fs.existsSync(this.storePath)) {
        const raw = fs.readFileSync(this.storePath, 'utf-8');
        const parsed = JSON.parse(raw) as Partial<StoreSchema>;
        this.state = {
          users: Array.isArray(parsed.users) ? parsed.users : [],
          products:
            Array.isArray(parsed.products) && parsed.products.length > 0
              ? parsed.products
              : SEED_PRODUCTS,
          zones:
            Array.isArray(parsed.zones) && parsed.zones.length > 0
              ? parsed.zones
              : SEED_ZONES,
          orders: Array.isArray(parsed.orders) ? parsed.orders : SEED_ORDERS,
          accessLogs: Array.isArray(parsed.accessLogs) ? parsed.accessLogs : [],
          adminPasscodeHash: parsed.adminPasscodeHash,
        };
      } else {
        this.persist();
      }
    } catch (err) {
      console.warn('No se pudo cargar store.json, usando estado inicial:', err);
      this.persist();
    }
  }

  private persist() {
    try {
      if (!fs.existsSync(this.dataDir)) {
        fs.mkdirSync(this.dataDir, { recursive: true });
      }
      const tempPath = `${this.storePath}.tmp`;
      fs.writeFileSync(tempPath, JSON.stringify(this.state, null, 2), 'utf-8');
      fs.renameSync(tempPath, this.storePath);
    } catch (err) {
      console.error('Error al guardar store.json:', err);
    }
  }

  toSafeUser(user: UserEntity): SafeUser {
    const { passwordHash: _p, securityAnswerHash: _s, ...safe } = user;
    return safe;
  }

  getUsers(): UserEntity[] {
    return this.state.users;
  }

  setUsers(users: UserEntity[]) {
    this.state.users = users;
    this.persist();
    this.enqueueSync(() => this.mysql.syncUsers(users));
  }

  getProducts(): Product[] {
    return this.state.products;
  }

  setProducts(products: Product[]) {
    this.state.products = products;
    this.persist();
    this.enqueueSync(() => this.mysql.syncProducts(products));
  }

  resetProducts() {
    const resetList = JSON.parse(JSON.stringify(SEED_PRODUCTS)) as Product[];
    this.state.products = resetList;
    this.persist();
    this.enqueueSync(() => this.mysql.syncProducts(resetList));
    return this.state.products;
  }

  getZones(): DeliveryZone[] {
    return this.state.zones;
  }

  getOrders(): OrderEntity[] {
    return this.state.orders;
  }

  setOrders(orders: OrderEntity[]) {
    this.state.orders = orders;
    this.persist();
    this.enqueueSync(() => this.mysql.syncOrders(orders));
  }

  getAccessLogs(): AccessLogEntity[] {
    return this.state.accessLogs;
  }

  appendAccessLog(log: AccessLogEntity) {
    this.state.accessLogs = [log, ...this.state.accessLogs].slice(0, 1000);
    this.persist();
    this.enqueueSync(() => this.mysql.insertAccessLog(log));
  }

  getAdminPasscodeHash(): string | undefined {
    return this.state.adminPasscodeHash;
  }

  setAdminPasscodeHash(hash: string) {
    this.state.adminPasscodeHash = hash;
    this.persist();
    this.enqueueSync(() => this.mysql.saveAdminPasscodeHash(hash));
  }

  async getDatabaseStatus(): Promise<DatabaseStatusInfo> {
    await this.dbWriteQueue;
    return this.mysql.getStatus({
      users: this.state.users.length,
      products: this.state.products.length,
      zones: this.state.zones.length,
      orders: this.state.orders.length,
      accessLogs: this.state.accessLogs.length,
    });
  }
}
