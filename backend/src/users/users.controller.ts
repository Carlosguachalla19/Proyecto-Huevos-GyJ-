import {
  Body,
  Controller,
  Delete,
  Get,
  Inject,
  Param,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { UsersService } from './users.service.js';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard.js';
import { RolesGuard } from '../common/guards/roles.guard.js';
import { Roles } from '../common/decorators/roles.decorator.js';
import { CurrentUser } from '../common/decorators/current-user.decorator.js';
import { JwtPayload } from '../common/interfaces/domain.types.js';
import {
  AdminCreateUserDto,
  AdminUpdateUserDto,
  UpdateProfileDto,
} from './dto/user.dto.js';

@ApiTags('Usuarios y Clientes')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('users')
export class UsersController {
  constructor(@Inject(UsersService) private readonly usersService: UsersService) {}

  @Get()
  @Roles('admin')
  @ApiOperation({ summary: 'Listar todos los clientes registrados (Solo Admin)' })
  findAll() {
    return this.usersService.findAllSafe();
  }

  @Post()
  @Roles('admin')
  @ApiOperation({ summary: 'Registrar un nuevo cliente desde Administración' })
  create(@Body() dto: AdminCreateUserDto) {
    return this.usersService.createByAdmin(dto);
  }

  @Patch('me')
  @Roles('cliente', 'mayorista', 'admin')
  @ApiOperation({ summary: 'Actualizar datos y direcciones de la cuenta propia' })
  updateMe(@CurrentUser() user: JwtPayload, @Body() dto: UpdateProfileDto) {
    return this.usersService.updateOwnProfile(user.sub, dto);
  }

  @Patch(':id')
  @Roles('admin')
  @ApiOperation({ summary: 'Actualizar datos de un cliente (Solo Admin)' })
  update(@Param('id') id: string, @Body() dto: AdminUpdateUserDto) {
    return this.usersService.updateByAdmin(id, dto);
  }

  @Patch(':id/restore')
  @Roles('admin')
  @ApiOperation({ summary: 'Restaurar un cliente eliminado lógicamente (Solo Admin)' })
  restore(@Param('id') id: string) {
    return this.usersService.restoreByAdmin(id);
  }

  @Delete(':id')
  @Roles('admin')
  @ApiOperation({ summary: 'Eliminar lógicamente un cliente registrado (Solo Admin)' })
  remove(@Param('id') id: string, @CurrentUser() user: JwtPayload) {
    return this.usersService.removeByAdmin(id, user.sub);
  }
}
