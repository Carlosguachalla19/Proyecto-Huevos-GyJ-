import { Controller, Get, Inject, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { DataStoreService } from './data-store.service.js';
import { JwtAuthGuard } from '../guards/jwt-auth.guard.js';
import { RolesGuard } from '../guards/roles.guard.js';
import { Roles } from '../decorators/roles.decorator.js';

@ApiTags('Base de Datos (XAMPP / MySQL)')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('admin')
@Controller('database')
export class DatabaseController {
  constructor(
    @Inject(DataStoreService) private readonly store: DataStoreService,
  ) {}

  @Get('status')
  @ApiOperation({
    summary: 'Estado de conexión y conteo de tablas de la base de datos huevosgj (Solo Admin)',
  })
  async getStatus() {
    return this.store.getDatabaseStatus();
  }
}
