import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  ArrayMinSize,
  IsArray,
  IsIn,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
  Min,
  ValidateNested,
} from 'class-validator';
import { OrderStatus } from '../../common/interfaces/domain.types.js';

export class OrderItemInputDto {
  @ApiProperty({ example: 'prod-blanco-extra' })
  @IsString()
  @IsNotEmpty()
  productId: string;

  @ApiProperty({ example: 'tier-b-maple' })
  @IsString()
  @IsNotEmpty()
  tierId: string;

  @ApiProperty({ enum: ['menor', 'mayor'], example: 'menor' })
  @IsIn(['menor', 'mayor'])
  tierType: 'menor' | 'mayor';

  @ApiProperty({ example: 2 })
  @IsNumber()
  @Min(1, { message: 'La cantidad mínima por producto es 1.' })
  quantity: number;
}

export class CreateOrderDto {
  @ApiProperty({ type: [OrderItemInputDto] })
  @IsArray()
  @ArrayMinSize(1, { message: 'El pedido debe incluir al menos un producto.' })
  @ValidateNested({ each: true })
  @Type(() => OrderItemInputDto)
  items: OrderItemInputDto[];

  @ApiProperty({ example: 'Claudia Morales' })
  @IsString()
  @IsNotEmpty({ message: 'El nombre del destinatario es obligatorio.' })
  @MaxLength(100)
  customerName: string;

  @ApiProperty({ example: '+591 72044912' })
  @IsString()
  @Matches(/^[+\d\s()-]{7,20}$/, {
    message: 'Ingresa un número de teléfono válido.',
  })
  customerPhone: string;

  @ApiProperty({ example: 'Calle Los Sauces #420' })
  @IsString()
  @IsNotEmpty({ message: 'La dirección de entrega es obligatoria.' })
  @MaxLength(200)
  deliveryAddress: string;

  @ApiProperty({ example: 'Zona Sur / Calacoto / Achumani' })
  @IsString()
  @IsNotEmpty()
  zoneName: string;

  @ApiProperty({ enum: ['efectivo', 'qr_transferencia', 'tarjeta'], example: 'efectivo' })
  @IsIn(['efectivo', 'qr_transferencia', 'tarjeta'])
  paymentMethod: 'efectivo' | 'qr_transferencia' | 'tarjeta';

  @ApiPropertyOptional({ enum: ['estandar', 'express'], example: 'estandar' })
  @IsOptional()
  @IsIn(['estandar', 'express'])
  deliveryType?: 'estandar' | 'express';

  @ApiPropertyOptional({ example: 'Tocar timbre blanco' })
  @IsOptional()
  @IsString()
  @MaxLength(250)
  notes?: string;
}

export class UpdateOrderStatusDto {
  @ApiProperty({ enum: ['recibido', 'clasificando', 'en_camino', 'entregado'] })
  @IsIn(['recibido', 'clasificando', 'en_camino', 'entregado'])
  status: OrderStatus;
}
