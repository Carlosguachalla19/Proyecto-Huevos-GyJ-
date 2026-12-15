import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Inject,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { Request } from 'express';
import { AuthService } from './auth.service.js';
import {
  AdminClaimDto,
  AdminPasscodeLoginDto,
  ChangePasswordDto,
  ForgotPasswordDto,
  LoginDto,
  PasswordStrengthDto,
  RegisterDto,
  ResetPasswordDto,
} from './dto/auth.dto.js';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard.js';
import { RolesGuard } from '../common/guards/roles.guard.js';
import { Roles } from '../common/decorators/roles.decorator.js';
import { CurrentUser } from '../common/decorators/current-user.decorator.js';
import { JwtPayload } from '../common/interfaces/domain.types.js';

@ApiTags('Autenticación y Seguridad')
@Controller('auth')
export class AuthController {
  constructor(@Inject(AuthService) private readonly authService: AuthService) {}

  @Post('password-strength')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Evaluar fortaleza de contraseña (Débil, Intermedio o Fuerte)',
  })
  evaluateStrength(@Body() dto: PasswordStrengthDto) {
    return this.authService.evaluateStrength(dto.password);
  }

  @Post('register')
  @ApiOperation({
    summary: 'Registrar nueva cuenta con validación de contraseña encriptada y CAPTCHA',
  })
  @ApiResponse({ status: 201, description: 'Usuario registrado e ingreso auditado' })
  @ApiResponse({ status: 400, description: 'Contraseña débil, CAPTCHA inválido o datos inválidos' })
  @ApiResponse({ status: 409, description: 'Correo o teléfono ya registrado' })
  register(@Body() dto: RegisterDto, @Req() req: Request) {
    return this.authService.register(dto, req);
  }

  @Post('login')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Iniciar sesión con CAPTCHA y bloqueo automático tras 3 intentos fallidos',
  })
  @ApiResponse({ status: 200, description: 'JWT Bearer emitido y evento de ingreso registrado' })
  @ApiResponse({ status: 401, description: 'Credenciales inválidas (muestra intentos restantes)' })
  @ApiResponse({ status: 429, description: 'Bloqueado temporalmente tras 3 intentos fallidos' })
  login(@Body() dto: LoginDto, @Req() req: Request) {
    return this.authService.login(dto, req);
  }

  @Post('logout')
  @HttpCode(HttpStatus.OK)
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Cerrar sesión y registrar evento de salida en bitácora',
  })
  logout(@CurrentUser() user: JwtPayload, @Req() req: Request) {
    return this.authService.logout(user, req);
  }

  @Get('me')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Obtener perfil del usuario autenticado' })
  getMe(@CurrentUser() user: JwtPayload) {
    return this.authService.getMe(user.sub);
  }

  @Post('change-password')
  @HttpCode(HttpStatus.OK)
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Cambiar contraseña del usuario autenticado' })
  changePassword(@CurrentUser() user: JwtPayload, @Body() dto: ChangePasswordDto) {
    return this.authService.changePassword(user.sub, dto);
  }

  @Post('forgot-password')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Iniciar recuperación de contraseña (Pregunta de seguridad / OTP + CAPTCHA)',
  })
  forgotPassword(@Body() dto: ForgotPasswordDto) {
    return this.authService.forgotPassword(dto);
  }

  @Post('reset-password')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Restablecer contraseña verificando respuesta de seguridad o código OTP',
  })
  resetPassword(@Body() dto: ResetPasswordDto) {
    return this.authService.resetPassword(dto);
  }

  @Get('recovery-notices')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Ver solicitudes activas de códigos OTP de recuperación (Solo Admin)',
  })
  getRecoveryNotices() {
    return this.authService.getPendingRecoveryNotices();
  }

  @Get('admin/status')
  @ApiOperation({
    summary: 'Consultar si la cuenta inicial de administrador ya fue configurada',
  })
  getAdminStatus() {
    return this.authService.getAdminStatus();
  }

  @Post('admin/claim')
  @ApiOperation({
    summary: 'Configuración única inicial del administrador (cuando aún no existe)',
  })
  claimAdmin(@Body() dto: AdminClaimDto, @Req() req: Request) {
    return this.authService.claimFirstAdmin(dto, req);
  }

  @Post('admin/login')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Iniciar sesión administrativa con clave de acceso, CAPTCHA y bloqueo por 3 intentos',
  })
  loginAdmin(@Body() dto: AdminPasscodeLoginDto, @Req() req: Request) {
    return this.authService.loginAdminPasscode(dto, req);
  }
}
