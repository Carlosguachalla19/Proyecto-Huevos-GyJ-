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
import { ProductsService } from './products.service.js';
import { CreateProductDto, UpdateProductDto } from './dto/product.dto.js';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard.js';
import { RolesGuard } from '../common/guards/roles.guard.js';
import { Roles } from '../common/decorators/roles.decorator.js';

@ApiTags('Catálogo de Productos y Zonas')
@Controller()
export class ProductsController {
  constructor(
    @Inject(ProductsService) private readonly productsService: ProductsService,
  ) {}

  @Get('products')
  @ApiOperation({ summary: 'Listar catálogo activo de huevos (al por mayor y menor)' })
  findAll() {
    return this.productsService.findAll();
  }

  @Get('products/deleted')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Listar productos eliminados lógicamente (Solo Admin)' })
  findDeleted() {
    return this.productsService.findDeleted();
  }

  @Get('zones')
  @ApiOperation({ summary: 'Listar zonas de entrega a domicilio disponibles' })
  findZones() {
    return this.productsService.findZones();
  }

  @Post('products')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Agregar nuevo producto al catálogo (Solo Admin)' })
  create(@Body() dto: CreateProductDto) {
    return this.productsService.create(dto);
  }

  @Patch('products/:id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Editar precios, stock o datos de un producto (Solo Admin)' })
  update(@Param('id') id: string, @Body() dto: UpdateProductDto) {
    return this.productsService.update(id, dto);
  }

  @Patch('products/:id/restore')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Restaurar un producto eliminado lógicamente (Solo Admin)' })
  restore(@Param('id') id: string) {
    return this.productsService.restore(id);
  }

  @Delete('products/:id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Eliminar lógicamente un producto del catálogo (Solo Admin)' })
  remove(@Param('id') id: string) {
    return this.productsService.remove(id);
  }

  @Post('products/reset')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Restaurar productos y precios iniciales (Solo Admin)' })
  reset() {
    return this.productsService.resetDefaults();
  }
}
