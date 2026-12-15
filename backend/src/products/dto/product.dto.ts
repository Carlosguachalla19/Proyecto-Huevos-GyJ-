import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsArray,
  IsBoolean,
  IsIn,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Min,
  ValidateNested,
} from 'class-validator';
import { EggType } from '../../common/interfaces/domain.types.js';

export class PriceTierDto {
  @ApiProperty({ example: 'tier-docena' })
  @IsString()
  @IsNotEmpty()
  id: string;

  @ApiProperty({ example: 'Docena (12 uds)' })
  @IsString()
  @IsNotEmpty({ message: 'El nombre de la presentación es obligatorio.' })
  name: string;

  @ApiProperty({ example: 12 })
  @IsNumber()
  @Min(1, { message: 'La cantidad de huevos debe ser al menos 1.' })
  eggCount: number;

  @ApiProperty({ example: 15.5 })
  @IsNumber()
  @Min(0.5, { message: 'El precio debe ser mayor a 0.' })
  price: number;

  @ApiProperty({ example: 1.29 })
  @IsNumber()
  @Min(0.01)
  unitPricePerEgg: number;

  @ApiProperty({ example: 1 })
  @IsNumber()
  @Min(1)
  minUnits: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  badge?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  recommendedFor?: string;
}

export class CreateProductDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  id?: string;

  @ApiProperty({ example: 'Huevo Blanco Especial' })
  @IsString()
  @IsNotEmpty({ message: 'El nombre del producto es obligatorio.' })
  name: string;

  @ApiProperty({
    enum: ['blanco', 'colorado', 'pastoreo', 'organico', 'jumbo', 'codorniz', 'claras'],
    example: 'blanco',
  })
  @IsIn(['blanco', 'colorado', 'pastoreo', 'organico', 'jumbo', 'codorniz', 'claras'])
  type: EggType;

  @ApiProperty({ example: 'Fresco de granja todos los días' })
  @IsString()
  @IsNotEmpty()
  tagline: string;

  @ApiProperty({ example: 'Descripción detallada del producto.' })
  @IsString()
  @IsNotEmpty()
  description: string;

  @ApiProperty({ example: 'Granja Santa Rosa' })
  @IsString()
  @IsNotEmpty()
  origin: string;

  @ApiProperty({ example: 'Recolectado hoy' })
  @IsString()
  @IsNotEmpty()
  freshnessGuarantee: string;

  @ApiProperty({ example: '65g - 72g' })
  @IsString()
  @IsNotEmpty()
  weightClass: string;

  @ApiProperty({ example: 'Yema dorada natural' })
  @IsString()
  @IsNotEmpty()
  yolkColor: string;

  @ApiProperty({ example: 'https://images.unsplash.com/photo-1582722872445-44dc5f7e3c8f?auto=format&fit=crop&w=800&q=80' })
  @IsString()
  @IsNotEmpty()
  image: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  isPopular?: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  isBestWholesale?: boolean;

  @ApiProperty({ type: [PriceTierDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => PriceTierDto)
  retailOptions: PriceTierDto[];

  @ApiProperty({ type: [PriceTierDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => PriceTierDto)
  wholesaleOptions: PriceTierDto[];

  @ApiProperty({ example: 500 })
  @IsNumber()
  @Min(0)
  stockMaples: number;

  @ApiPropertyOptional({ example: 4.9 })
  @IsOptional()
  @IsNumber()
  rating?: number;

  @ApiPropertyOptional({ example: 10 })
  @IsOptional()
  @IsNumber()
  reviewsCount?: number;
}

export class UpdateProductDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  name?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  tagline?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  origin?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  freshnessGuarantee?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  weightClass?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  yolkColor?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  image?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  @Min(0)
  stockMaples?: number;

  @ApiPropertyOptional({ type: [PriceTierDto] })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => PriceTierDto)
  retailOptions?: PriceTierDto[];

  @ApiPropertyOptional({ type: [PriceTierDto] })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => PriceTierDto)
  wholesaleOptions?: PriceTierDto[];
}
