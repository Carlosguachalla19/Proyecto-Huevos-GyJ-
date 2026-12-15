import { Global, Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import crypto from 'crypto';
import { DataStoreService } from './store/data-store.service.js';
import { MysqlDatabaseService } from './store/mysql-database.service.js';
import { DatabaseController } from './store/database.controller.js';
import { JwtAuthGuard } from './guards/jwt-auth.guard.js';
import { RolesGuard } from './guards/roles.guard.js';

const RUNTIME_JWT_SECRET =
  process.env.JWT_SECRET && process.env.JWT_SECRET.trim().length >= 16
    ? process.env.JWT_SECRET.trim()
    : crypto.randomBytes(32).toString('hex');

@Global()
@Module({
  imports: [
    JwtModule.register({
      global: true,
      secret: RUNTIME_JWT_SECRET,
      signOptions: { expiresIn: '12h' },
    }),
  ],
  controllers: [DatabaseController],
  providers: [MysqlDatabaseService, DataStoreService, JwtAuthGuard, RolesGuard],
  exports: [
    JwtModule,
    MysqlDatabaseService,
    DataStoreService,
    JwtAuthGuard,
    RolesGuard,
  ],
})
export class CommonModule {}
