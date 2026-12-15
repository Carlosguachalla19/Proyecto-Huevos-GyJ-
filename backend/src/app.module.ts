import { Module } from '@nestjs/common';
import { CommonModule } from './common/common.module.js';
import { CaptchaModule } from './captcha/captcha.module.js';
import { AccessLogsModule } from './access-logs/access-logs.module.js';
import { AuthModule } from './auth/auth.module.js';
import { UsersModule } from './users/users.module.js';
import { ProductsModule } from './products/products.module.js';
import { OrdersModule } from './orders/orders.module.js';
import { StatsModule } from './stats/stats.module.js';
import { ReportsModule } from './reports/reports.module.js';

@Module({
  imports: [
    CommonModule,
    CaptchaModule,
    AccessLogsModule,
    AuthModule,
    UsersModule,
    ProductsModule,
    OrdersModule,
    StatsModule,
    ReportsModule,
  ],
})
export class AppModule {}
