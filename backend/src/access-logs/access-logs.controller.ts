import { Controller, Get, Query, UseGuards, Inject } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiQuery, ApiTags } from '@nestjs/swagger';
import { AccessLogsService } from './access-logs.service.js';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard.js';
import { RolesGuard } from '../common/guards/roles.guard.js';
import { Roles } from '../common/decorators/roles.decorator.js';
import { CurrentUser } from '../common/decorators/current-user.decorator.js';
import { AccessEventType, JwtPayload } from '../common/interfaces/domain.types.js';

@ApiTags('Bitácora de Accesos')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('access-logs')
export class AccessLogsController {
  constructor(
    @Inject(AccessLogsService) private readonly accessLogsService: AccessLogsService,
  ) {}

  @Get()
  @Roles('admin')
  @ApiOperation({
    summary: 'Listar todos los logs de acceso (Solo Administrador)',
    description: 'Muestra usuario, IP, evento (ingreso/salida), navegador, fecha y hora.',
  })
  @ApiQuery({ name: 'evento', required: false, enum: ['ingreso', 'salida'] })
  @ApiQuery({ name: 'search', required: false, type: String })
  findAll(
    @Query('evento') evento?: AccessEventType,
    @Query('search') search?: string,
  ) {
    return this.accessLogsService.findAll({ evento, search });
  }

  @Get('me')
  @Roles('cliente', 'mayorista', 'admin')
  @ApiOperation({ summary: 'Consultar el historial propio de ingresos y salidas' })
  findMyLogs(@CurrentUser() user: JwtPayload) {
    return this.accessLogsService.findByUser(user.sub);
  }
}
