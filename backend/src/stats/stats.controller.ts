import { Controller, Get, Inject, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { StatsService } from './stats.service.js';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard.js';
import { RolesGuard } from '../common/guards/roles.guard.js';
import { Roles } from '../common/decorators/roles.decorator.js';
import { CurrentUser } from '../common/decorators/current-user.decorator.js';
import { JwtPayload } from '../common/interfaces/domain.types.js';

@ApiTags('Estadísticas y Gráficos')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('stats')
export class StatsController {
  constructor(@Inject(StatsService) private readonly statsService: StatsService) {}

  @Get('dashboard')
  @Roles('cliente', 'mayorista', 'admin')
  @ApiOperation({
    summary: 'Obtener estadísticas para gráficos (ventas por producto, canal mayor/menor y tendencia)',
  })
  getDashboard(@CurrentUser() user: JwtPayload) {
    return this.statsService.getDashboardStats(user);
  }
}
