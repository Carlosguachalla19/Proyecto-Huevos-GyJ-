import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsArray,
  IsBoolean,
  IsEmail,
  IsIn,
  IsNotEmpty,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
  MinLength,
  ValidateNested,
} from 'class-validator';

export class AddressDto {
  @ApiProperty({ example: 'addr-1' })
  @IsString()
  @IsNotEmpty()
  id: string;

  @ApiProperty({ example: 'Casa Principal' })
  @IsString()
  @IsNotEmpty({ message: 'La etiqueta de dirección es obligatoria.' })
  label: string;

  @ApiProperty({ example: 'Calle Los Sauces #420' })
  @IsString()
  @IsNotEmpty({ message: 'La calle o dirección exacta es obligatoria.' })
  @MaxLength(200)
  street: string;

  @ApiPropertyOptional({ example: 'Portón negro' })
  @IsOptional()
  @IsString()
  @MaxLength(150)
  reference?: string;

  @ApiProperty({ example: 'zone-sur' })
  @IsString()
  @IsNotEmpty()
  zoneId: string;

  @ApiProperty({ example: true })
  @IsBoolean()
  isDefault: boolean;
}

export class UpdateProfileDto {
  @ApiPropertyOptional({ example: 'Claudia Morales' })
  @IsOptional()
  @IsString()
  @MinLength(3, { message: 'El nombre debe tener al menos 3 caracteres.' })
  @MaxLength(100)
  name?: string;

  @ApiPropertyOptional({ example: 'claudia@gmail.com' })
  @IsOptional()
  @IsEmail({}, { message: 'Ingresa un correo electrónico válido.' })
  email?: string;

  @ApiPropertyOptional({ example: '+591 72044912' })
  @IsOptional()
  @IsString()
  @Matches(/^[+\d\s()-]{7,20}$/, { message: 'Ingresa un número de celular válido.' })
  phone?: string;

  @ApiPropertyOptional({ type: [AddressDto] })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => AddressDto)
  addresses?: AddressDto[];
}

export class AdminCreateUserDto {
  @ApiProperty({ example: 'Panadería El Trigo' })
  @IsString()
  @IsNotEmpty({ message: 'El nombre es obligatorio.' })
  @MinLength(3)
  name: string;

  @ApiProperty({ example: 'contacto@eltrigo.com' })
  @IsEmail({}, { message: 'Ingresa un correo electrónico válido.' })
  email: string;

  @ApiProperty({ example: '+591 76511223' })
  @IsString()
  @Matches(/^[+\d\s()-]{7,20}$/, { message: 'Ingresa un teléfono válido.' })
  phone: string;

  @ApiProperty({ example: 'Trigo2026!' })
  @IsString()
  @MinLength(8, { message: 'La contraseña debe tener al menos 8 caracteres.' })
  password: string;

  @ApiProperty({ enum: ['hogar', 'mayorista_negocio'], example: 'mayorista_negocio' })
  @IsIn(['hogar', 'mayorista_negocio'])
  accountType: 'hogar' | 'mayorista_negocio';

  @ApiPropertyOptional({ example: 'Panadería El Trigo S.R.L.' })
  @IsOptional()
  @IsString()
  businessName?: string;

  @ApiPropertyOptional({ example: 'NIT: 102938401' })
  @IsOptional()
  @IsString()
  taxId?: string;

  @ApiPropertyOptional({ example: 'Av. Blanco Galindo Km 4' })
  @IsOptional()
  @IsString()
  street?: string;

  @ApiPropertyOptional({ example: 'zone-oeste' })
  @IsOptional()
  @IsString()
  zoneId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  notes?: string;
}

export class AdminUpdateUserDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MinLength(3)
  name?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsIn(['hogar', 'mayorista_negocio'])
  accountType?: 'hogar' | 'mayorista_negocio';

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  businessName?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  taxId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  notes?: string;
}
