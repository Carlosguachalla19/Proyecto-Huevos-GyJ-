import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsEmail,
  IsIn,
  IsNotEmpty,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
  MinLength,
} from 'class-validator';

export class PasswordStrengthDto {
  @ApiProperty({ example: 'HuevosGyJ2026!', description: 'Contraseña a evaluar' })
  @IsString({ message: 'La contraseña debe ser una cadena de texto.' })
  password: string;
}

export class RegisterDto {
  @ApiProperty({ example: 'Juan Pérez Morales', description: 'Nombre completo del cliente' })
  @IsString({ message: 'El nombre debe ser texto.' })
  @IsNotEmpty({ message: 'El nombre completo es obligatorio.' })
  @MinLength(3, { message: 'El nombre debe tener al menos 3 caracteres.' })
  @MaxLength(100, { message: 'El nombre no puede superar los 100 caracteres.' })
  name: string;

  @ApiProperty({ example: 'juan.perez@gmail.com', description: 'Correo electrónico único' })
  @IsEmail({}, { message: 'Ingresa un correo electrónico válido.' })
  email: string;

  @ApiProperty({ example: '+591 76543210', description: 'Número de celular o WhatsApp único' })
  @IsString({ message: 'El teléfono debe ser texto.' })
  @IsNotEmpty({ message: 'El número de teléfono es obligatorio.' })
  @Matches(/^[+\d\s()-]{7,20}$/, {
    message: 'Ingresa un número de teléfono válido (entre 7 y 20 dígitos).',
  })
  phone: string;

  @ApiProperty({
    example: 'Huevos2026!',
    description: 'Contraseña (mínimo 8 caracteres, nivel Intermedio o Fuerte)',
  })
  @IsString({ message: 'La contraseña es obligatoria.' })
  @MinLength(8, { message: 'La contraseña debe tener al menos 8 caracteres.' })
  @MaxLength(72, { message: 'La contraseña no puede superar los 72 caracteres.' })
  password: string;

  @ApiProperty({ enum: ['hogar', 'mayorista_negocio'], example: 'hogar' })
  @IsIn(['hogar', 'mayorista_negocio'], {
    message: 'El tipo de cuenta debe ser hogar o mayorista_negocio.',
  })
  accountType: 'hogar' | 'mayorista_negocio';

  @ApiPropertyOptional({ example: 'Panadería El Sol' })
  @IsOptional()
  @IsString()
  @MaxLength(120)
  businessName?: string;

  @ApiPropertyOptional({ example: 'NIT: 1029384011' })
  @IsOptional()
  @IsString()
  @MaxLength(40)
  taxId?: string;

  @ApiPropertyOptional({ example: 'Av. América #450' })
  @IsOptional()
  @IsString()
  @MaxLength(160)
  street?: string;

  @ApiPropertyOptional({ example: 'zone-norte' })
  @IsOptional()
  @IsString()
  zoneId?: string;

  @ApiProperty({
    example: '¿Cuál es el nombre de tu primera mascota?',
    description: 'Pregunta de seguridad para recuperación de contraseña',
  })
  @IsString()
  @IsNotEmpty({ message: 'La pregunta de seguridad es obligatoria.' })
  @MinLength(5, { message: 'La pregunta de seguridad debe tener al menos 5 caracteres.' })
  securityQuestion: string;

  @ApiProperty({
    example: 'Toby',
    description: 'Respuesta de seguridad (se guarda encriptada)',
  })
  @IsString()
  @IsNotEmpty({ message: 'La respuesta de seguridad es obligatoria.' })
  @MinLength(2, { message: 'La respuesta de seguridad debe tener al menos 2 caracteres.' })
  securityAnswer: string;

  @ApiProperty({ description: 'ID del CAPTCHA generado por /api/captcha/generate' })
  @IsString()
  @IsNotEmpty({ message: 'El identificador de CAPTCHA es obligatorio.' })
  captchaId: string;

  @ApiProperty({ example: 'K7P9M', description: 'Texto del CAPTCHA ingresado por el usuario' })
  @IsString()
  @IsNotEmpty({ message: 'Debes resolver el CAPTCHA para registrarte.' })
  captchaCode: string;
}

export class LoginDto {
  @ApiProperty({ example: 'juan.perez@gmail.com', description: 'Correo electrónico o celular' })
  @IsString()
  @IsNotEmpty({ message: 'Ingresa tu correo electrónico o número de celular.' })
  identifier: string;

  @ApiProperty({ example: 'Huevos2026!', description: 'Contraseña del usuario' })
  @IsString()
  @IsNotEmpty({ message: 'La contraseña es obligatoria.' })
  password: string;

  @ApiProperty({ description: 'ID del CAPTCHA' })
  @IsString()
  @IsNotEmpty({ message: 'El identificador de CAPTCHA es obligatorio.' })
  captchaId: string;

  @ApiProperty({ example: 'K7P9M', description: 'Código CAPTCHA' })
  @IsString()
  @IsNotEmpty({ message: 'Debes ingresar el código CAPTCHA.' })
  captchaCode: string;
}

export class ForgotPasswordDto {
  @ApiProperty({ example: 'juan.perez@gmail.com', description: 'Correo electrónico registrado' })
  @IsEmail({}, { message: 'Ingresa un correo electrónico válido.' })
  email: string;

  @ApiProperty({ description: 'ID del CAPTCHA' })
  @IsString()
  @IsNotEmpty({ message: 'El identificador de CAPTCHA es obligatorio.' })
  captchaId: string;

  @ApiProperty({ example: 'K7P9M', description: 'Código CAPTCHA' })
  @IsString()
  @IsNotEmpty({ message: 'Debes resolver el CAPTCHA.' })
  captchaCode: string;
}

export class ResetPasswordDto {
  @ApiProperty({ description: 'ID de sesión de recuperación devuelto por /auth/forgot-password' })
  @IsString()
  @IsNotEmpty({ message: 'La sesión de recuperación es obligatoria.' })
  recoverySessionId: string;

  @ApiProperty({
    enum: ['security_answer', 'otp'],
    example: 'security_answer',
    description: 'Método de verificación: respuesta de seguridad o código OTP administrativo/correo',
  })
  @IsIn(['security_answer', 'otp'], {
    message: 'Método de verificación inválido.',
  })
  verificationMethod: 'security_answer' | 'otp';

  @ApiProperty({ example: 'Toby', description: 'Respuesta de seguridad o código de 6 dígitos' })
  @IsString()
  @IsNotEmpty({ message: 'Ingresa tu respuesta de verificación.' })
  verificationValue: string;

  @ApiProperty({ example: 'NuevaClave2026!', description: 'Nueva contraseña (Intermedio o Fuerte)' })
  @IsString()
  @MinLength(8, { message: 'La nueva contraseña debe tener al menos 8 caracteres.' })
  @MaxLength(72)
  newPassword: string;
}

export class AdminClaimDto {
  @ApiProperty({ example: 'Carlos Administrador' })
  @IsString()
  @IsNotEmpty({ message: 'El nombre del administrador es obligatorio.' })
  @MinLength(3)
  name: string;

  @ApiProperty({ example: 'admin@huevosgyj.com' })
  @IsEmail({}, { message: 'Ingresa un correo electrónico válido.' })
  email: string;

  @ApiProperty({ example: '+591 76299014' })
  @IsString()
  @Matches(/^[+\d\s()-]{7,20}$/, { message: 'Ingresa un teléfono válido.' })
  phone: string;

  @ApiProperty({ example: 'AdminGyJ2026!' })
  @IsString()
  @MinLength(8, { message: 'La contraseña debe tener al menos 8 caracteres.' })
  password: string;
}

export class AdminPasscodeLoginDto {
  @ApiProperty({ description: 'Contraseña o clave de acceso administrativo' })
  @IsString()
  @IsNotEmpty({ message: 'Ingresa la clave administrativa.' })
  passcode: string;

  @ApiProperty({ description: 'ID del CAPTCHA' })
  @IsString()
  @IsNotEmpty({ message: 'El CAPTCHA es obligatorio.' })
  captchaId: string;

  @ApiProperty({ description: 'Código CAPTCHA' })
  @IsString()
  @IsNotEmpty({ message: 'Debes ingresar el código CAPTCHA.' })
  captchaCode: string;
}

export class ChangePasswordDto {
  @ApiProperty({ description: 'Contraseña actual' })
  @IsString()
  @IsNotEmpty({ message: 'La contraseña actual es obligatoria.' })
  currentPassword: string;

  @ApiProperty({ description: 'Nueva contraseña (Intermedio o Fuerte)' })
  @IsString()
  @MinLength(8, { message: 'La nueva contraseña debe tener al menos 8 caracteres.' })
  newPassword: string;
}
