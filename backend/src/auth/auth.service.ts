import {
  Injectable,
  BadRequestException,
  UnauthorizedException,
  ForbiddenException,
  ConflictException,
  HttpException,
  HttpStatus,
  Inject,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Request } from 'express';
import crypto from 'crypto';
import { DataStoreService } from '../common/store/data-store.service.js';
import { CaptchaService } from '../captcha/captcha.service.js';
import { AccessLogsService } from '../access-logs/access-logs.service.js';
import {
  evaluatePasswordStrength,
  hashSecret,
  verifySecret,
  normalizeEmail,
  normalizePhone,
} from '../common/utils/password.util.js';
import {
  JwtPayload,
  RecoverySession,
  UserEntity,
} from '../common/interfaces/domain.types.js';
import {
  AdminClaimDto,
  AdminPasscodeLoginDto,
  ChangePasswordDto,
  ForgotPasswordDto,
  LoginDto,
  RegisterDto,
  ResetPasswordDto,
} from './dto/auth.dto.js';

interface AttemptTracker {
  count: number;
  lockedUntil: number | null;
}

interface PendingOtpNotice {
  recoverySessionId: string;
  userName: string;
  email: string;
  otpCode: string;
  expiresAtIso: string;
}

@Injectable()
export class AuthService {
  private readonly maxFailedAttempts = 3;
  private readonly lockoutDurationMs =
    (Number(process.env.LOGIN_LOCKOUT_SECONDS) > 0
      ? Number(process.env.LOGIN_LOCKOUT_SECONDS)
      : 60) * 1000;

  private readonly loginAttempts = new Map<string, AttemptTracker>();
  private readonly recoverySessions = new Map<string, RecoverySession>();
  private readonly adminRecoveryQueue: PendingOtpNotice[] = [];

  constructor(
    @Inject(DataStoreService) private readonly store: DataStoreService,
    @Inject(CaptchaService) private readonly captchaService: CaptchaService,
    @Inject(AccessLogsService) private readonly accessLogsService: AccessLogsService,
    @Inject(JwtService) private readonly jwtService: JwtService,
  ) {}

  evaluateStrength(password: string) {
    return evaluatePasswordStrength(password);
  }

  private getLockKey(identifier: string): string {
    const cleanEmail = normalizeEmail(identifier);
    const cleanPhone = normalizePhone(identifier);
    if (cleanEmail.includes('@')) return `email:${cleanEmail}`;
    if (cleanPhone.length >= 7) return `phone:${cleanPhone}`;
    return `id:${cleanEmail}`;
  }

  private ensureNotLocked(lockKey: string) {
    const entry = this.loginAttempts.get(lockKey);
    if (!entry) return;

    if (entry.lockedUntil) {
      const now = Date.now();
      if (now < entry.lockedUntil) {
        const retryAfterSeconds = Math.ceil((entry.lockedUntil - now) / 1000);
        throw new HttpException(
          {
            statusCode: HttpStatus.TOO_MANY_REQUESTS,
            message: `Has superado los ${this.maxFailedAttempts} intentos fallidos. Acceso bloqueado temporalmente por ${retryAfterSeconds} segundos.`,
            locked: true,
            retryAfterSeconds,
            remainingAttempts: 0,
          },
          HttpStatus.TOO_MANY_REQUESTS,
        );
      } else {
        this.loginAttempts.delete(lockKey);
      }
    }
  }

  private registerFailedAttempt(lockKey: string): never {
    const prev = this.loginAttempts.get(lockKey) || { count: 0, lockedUntil: null };
    const nextCount = prev.count + 1;

    if (nextCount >= this.maxFailedAttempts) {
      const lockedUntil = Date.now() + this.lockoutDurationMs;
      const retryAfterSeconds = Math.ceil(this.lockoutDurationMs / 1000);
      this.loginAttempts.set(lockKey, { count: nextCount, lockedUntil });

      throw new HttpException(
        {
          statusCode: HttpStatus.TOO_MANY_REQUESTS,
          message: `Has alcanzado ${this.maxFailedAttempts} intentos fallidos. El acceso ha sido bloqueado durante ${retryAfterSeconds} segundos.`,
          locked: true,
          retryAfterSeconds,
          remainingAttempts: 0,
        },
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }

    this.loginAttempts.set(lockKey, { count: nextCount, lockedUntil: null });
    const remainingAttempts = this.maxFailedAttempts - nextCount;

    throw new UnauthorizedException({
      statusCode: HttpStatus.UNAUTHORIZED,
      message: `Credenciales incorrectas. Te quedan ${remainingAttempts} intento(s) antes del bloqueo temporal.`,
      locked: false,
      remainingAttempts,
    });
  }

  private clearFailedAttempts(lockKey: string) {
    this.loginAttempts.delete(lockKey);
  }

  private verifyCaptchaOrThrow(captchaId: string, captchaCode: string) {
    const valid = this.captchaService.verifyAndConsume(captchaId, captchaCode);
    if (!valid) {
      throw new BadRequestException({
        statusCode: HttpStatus.BAD_REQUEST,
        message: 'El código CAPTCHA es incorrecto o ha expirado. Solicita uno nuevo.',
        captchaError: true,
      });
    }
  }

  private signToken(user: UserEntity): string {
    const payload: JwtPayload = {
      sub: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
    };
    return this.jwtService.sign(payload);
  }

  register(dto: RegisterDto, req: Request) {
    this.verifyCaptchaOrThrow(dto.captchaId, dto.captchaCode);

    const strength = evaluatePasswordStrength(dto.password);
    if (!strength.isAcceptable) {
      throw new BadRequestException({
        statusCode: HttpStatus.BAD_REQUEST,
        message: `Contraseña demasiado débil (${strength.label}). Debe ser al menos Intermedio (mínimo 8 caracteres combinando letras y números/símbolos).`,
        strength,
      });
    }

    const users = this.store.getUsers();
    const cleanEmail = normalizeEmail(dto.email);
    const cleanPhone = normalizePhone(dto.phone);

    if (users.some((u) => normalizeEmail(u.email) === cleanEmail)) {
      throw new ConflictException(
        'Ya existe una cuenta registrada con este correo electrónico. Solo se permite una cuenta por correo.',
      );
    }

    if (cleanPhone.length < 7) {
      throw new BadRequestException('Ingresa un número de teléfono celular válido.');
    }

    if (users.some((u) => normalizePhone(u.phone) === cleanPhone)) {
      throw new ConflictException(
        'Ya existe una cuenta registrada con este número de teléfono. Solo se permite una cuenta por teléfono.',
      );
    }

    if (dto.accountType === 'mayorista_negocio' && !dto.businessName?.trim()) {
      throw new BadRequestException(
        'El nombre del negocio o empresa es obligatorio para cuentas Mayoristas.',
      );
    }

    const zones = this.store.getZones();
    const chosenZoneId =
      dto.zoneId && zones.some((z) => z.id === dto.zoneId)
        ? dto.zoneId
        : zones[0]?.id || 'zone-norte';

    const newUser: UserEntity = {
      id: `usr-${Date.now()}-${crypto.randomBytes(2).toString('hex')}`,
      name: dto.name.trim(),
      email: dto.email.trim(),
      phone: dto.phone.trim(),
      passwordHash: hashSecret(dto.password),
      role: dto.accountType === 'mayorista_negocio' ? 'mayorista' : 'cliente',
      accountType: dto.accountType,
      businessName:
        dto.accountType === 'mayorista_negocio' ? dto.businessName?.trim() : undefined,
      taxId: dto.accountType === 'mayorista_negocio' ? dto.taxId?.trim() : undefined,
      addresses: [
        {
          id: `addr-${Date.now()}`,
          label: 'Dirección Principal',
          street: dto.street?.trim() || 'Dirección por confirmar',
          reference: '',
          zoneId: chosenZoneId,
          isDefault: true,
        },
      ],
      wholesaleDiscountPercent: dto.accountType === 'mayorista_negocio' ? 5 : 0,
      registeredAt: new Date().toLocaleDateString('es-BO', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      }),
      totalOrdersCount: 0,
      totalSpent: 0,
      notes: 'Registrado desde la aplicación web/móvil.',
      securityQuestion: dto.securityQuestion.trim(),
      securityAnswerHash: hashSecret(dto.securityAnswer.trim().toLowerCase()),
    };

    this.store.setUsers([newUser, ...users]);

    this.accessLogsService.recordEvent({
      userId: newUser.id,
      usuario: newUser.name,
      email: newUser.email,
      role: newUser.role,
      evento: 'ingreso',
      req,
      detalle: 'Registro e ingreso inicial',
    });

    const accessToken = this.signToken(newUser);
    return {
      accessToken,
      tokenType: 'Bearer',
      passwordStrength: strength,
      user: this.store.toSafeUser(newUser),
    };
  }

  login(dto: LoginDto, req: Request) {
    const lockKey = this.getLockKey(dto.identifier);
    this.ensureNotLocked(lockKey);

    this.verifyCaptchaOrThrow(dto.captchaId, dto.captchaCode);

    const cleanEmail = normalizeEmail(dto.identifier);
    const cleanPhone = normalizePhone(dto.identifier);

    const user = this.store.getUsers().find((u) => {
      const emailMatch = normalizeEmail(u.email) === cleanEmail;
      const phoneMatch = cleanPhone.length >= 7 && normalizePhone(u.phone) === cleanPhone;
      return emailMatch || phoneMatch;
    });

    if (!user || !verifySecret(dto.password, user.passwordHash)) {
      this.registerFailedAttempt(lockKey);
    }

    if (user.isDeleted) {
      throw new ForbiddenException(
        'Esta cuenta fue desactivada mediante eliminación lógica. Contacta al administrador para restaurarla.',
      );
    }

    this.clearFailedAttempts(lockKey);

    this.accessLogsService.recordEvent({
      userId: user.id,
      usuario: user.name,
      email: user.email,
      role: user.role,
      evento: 'ingreso',
      req,
      detalle: 'Inicio de sesión con credenciales y CAPTCHA',
    });

    const accessToken = this.signToken(user);
    return {
      accessToken,
      tokenType: 'Bearer',
      user: this.store.toSafeUser(user),
    };
  }

  logout(currentUser: JwtPayload, req: Request) {
    this.accessLogsService.recordEvent({
      userId: currentUser.sub,
      usuario: currentUser.name,
      email: currentUser.email,
      role: currentUser.role,
      evento: 'salida',
      req,
      detalle: 'Cierre de sesión explícito',
    });

    return {
      message: 'Sesión cerrada y registrada en la bitácora de accesos.',
      timestamp: new Date().toISOString(),
    };
  }

  getMe(userId: string) {
    const user = this.store.getUsers().find((u) => u.id === userId);
    if (!user || user.isDeleted) {
      throw new UnauthorizedException('Usuario no encontrado o desactivado.');
    }
    return this.store.toSafeUser(user);
  }

  changePassword(userId: string, dto: ChangePasswordDto) {
    const users = this.store.getUsers();
    const index = users.findIndex((u) => u.id === userId);
    if (index === -1 || users[index].isDeleted) {
      throw new UnauthorizedException('Usuario no encontrado o desactivado.');
    }

    if (!verifySecret(dto.currentPassword, users[index].passwordHash)) {
      throw new UnauthorizedException('La contraseña actual es incorrecta.');
    }

    const strength = evaluatePasswordStrength(dto.newPassword);
    if (!strength.isAcceptable) {
      throw new BadRequestException(
        `La nueva contraseña es ${strength.label}. Debe ser al menos Intermedio (mínimo 8 caracteres con combinación de letras y números/símbolos).`,
      );
    }

    const newHash = hashSecret(dto.newPassword);
    const updated = [...users];
    updated[index] = {
      ...updated[index],
      passwordHash: newHash,
    };
    this.store.setUsers(updated);

    if (updated[index].role === 'admin') {
      this.store.setAdminPasscodeHash(newHash);
    }

    return {
      message: 'Contraseña actualizada correctamente.',
      passwordStrength: strength,
    };
  }

  forgotPassword(dto: ForgotPasswordDto) {
    this.verifyCaptchaOrThrow(dto.captchaId, dto.captchaCode);

    const cleanEmail = normalizeEmail(dto.email);
    const user = this.store
      .getUsers()
      .find((u) => normalizeEmail(u.email) === cleanEmail);

    if (!user) {
      throw new BadRequestException(
        'No encontramos ninguna cuenta asociada a ese correo electrónico.',
      );
    }
    if (user.isDeleted) {
      throw new ForbiddenException(
        'Esta cuenta se encuentra desactivada (eliminación lógica). Contacta al administrador para restaurarla.',
      );
    }

    const otp = String(crypto.randomInt(100000, 999999));
    const recoverySessionId = crypto.randomUUID();
    const expiresAt = Date.now() + 10 * 60 * 1000; // 10 minutos

    this.recoverySessions.set(recoverySessionId, {
      id: recoverySessionId,
      userId: user.id,
      otpHash: hashSecret(otp),
      expiresAt,
      attempts: 0,
    });

    // Registrar en cola de asistencia administrativa / correo interno sin exponer en respuesta pública
    this.adminRecoveryQueue.unshift({
      recoverySessionId,
      userName: user.name,
      email: user.email,
      otpCode: otp,
      expiresAtIso: new Date(expiresAt).toISOString(),
    });
    if (this.adminRecoveryQueue.length > 20) {
      this.adminRecoveryQueue.pop();
    }

    return {
      recoverySessionId,
      hasSecurityQuestion: Boolean(user.securityQuestion && user.securityAnswerHash),
      securityQuestion:
        user.securityQuestion ||
        'Solicita el código OTP de 6 dígitos al administrador de Huevos GyJ.',
      expiresInMinutes: 10,
      message:
        'Solicitud iniciada. Responde tu pregunta de seguridad o ingresa el código de verificación temporal.',
    };
  }

  resetPassword(dto: ResetPasswordDto) {
    const session = this.recoverySessions.get(dto.recoverySessionId);
    if (!session) {
      throw new BadRequestException(
        'La sesión de recuperación no existe o ya fue utilizada.',
      );
    }

    if (Date.now() > session.expiresAt) {
      this.recoverySessions.delete(dto.recoverySessionId);
      throw new BadRequestException(
        'El tiempo de recuperación expiró. Inicia el proceso nuevamente.',
      );
    }

    if (session.attempts >= 3) {
      this.recoverySessions.delete(dto.recoverySessionId);
      throw new HttpException(
        'Has superado los 3 intentos de verificación. Solicita una nueva recuperación.',
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }

    const users = this.store.getUsers();
    const userIndex = users.findIndex((u) => u.id === session.userId);
    if (userIndex === -1 || users[userIndex].isDeleted) {
      throw new BadRequestException('Usuario no encontrado o desactivado.');
    }

    const user = users[userIndex];
    let verified = false;

    if (dto.verificationMethod === 'security_answer') {
      if (user.securityAnswerHash) {
        verified = verifySecret(
          dto.verificationValue.trim().toLowerCase(),
          user.securityAnswerHash,
        );
      }
    } else if (dto.verificationMethod === 'otp') {
      verified = verifySecret(dto.verificationValue.trim(), session.otpHash);
    }

    if (!verified) {
      session.attempts += 1;
      const remaining = 3 - session.attempts;
      if (remaining <= 0) {
        this.recoverySessions.delete(dto.recoverySessionId);
      }
      throw new UnauthorizedException(
        remaining > 0
          ? `Verificación incorrecta. Te quedan ${remaining} intento(s).`
          : 'Sesión de recuperación cancelada por demasiados intentos fallidos.',
      );
    }

    const strength = evaluatePasswordStrength(dto.newPassword);
    if (!strength.isAcceptable) {
      throw new BadRequestException(
        `La nueva contraseña es ${strength.label}. Debe ser al menos Intermedio (mínimo 8 caracteres con combinación de letras y números/símbolos).`,
      );
    }

    const newHash = hashSecret(dto.newPassword);
    const updated = [...users];
    updated[userIndex] = {
      ...user,
      passwordHash: newHash,
    };
    this.store.setUsers(updated);
    if (user.role === 'admin') {
      this.store.setAdminPasscodeHash(newHash);
    }
    this.recoverySessions.delete(dto.recoverySessionId);

    // Desbloquear intentos fallidos tras recuperación exitosa
    this.clearFailedAttempts(this.getLockKey(user.email));
    this.clearFailedAttempts(this.getLockKey(user.phone));

    return {
      message: '¡Contraseña restablecida con éxito! Ya puedes iniciar sesión.',
      passwordStrength: strength,
    };
  }

  getPendingRecoveryNotices() {
    const now = Date.now();
    return this.adminRecoveryQueue.filter(
      (n) => new Date(n.expiresAtIso).getTime() > now,
    );
  }

  getAdminStatus() {
    const envConfigured = Boolean(
      process.env.ADMIN_PASSCODE && process.env.ADMIN_PASSCODE.trim().length > 0,
    );
    const hasAdminUser = this.store.getUsers().some((u) => u.role === 'admin');
    const hasClaimedPasscode = Boolean(this.store.getAdminPasscodeHash());

    return {
      envConfigured,
      hasAdminUser,
      isClaimed: envConfigured || hasAdminUser || hasClaimedPasscode,
      needsFirstRunSetup: !envConfigured && !hasAdminUser && !hasClaimedPasscode,
    };
  }

  claimFirstAdmin(dto: AdminClaimDto, req: Request) {
    const status = this.getAdminStatus();
    if (!status.needsFirstRunSetup) {
      throw new ForbiddenException(
        'El administrador inicial ya fue configurado. Inicia sesión con tus credenciales.',
      );
    }

    const strength = evaluatePasswordStrength(dto.password);
    if (!strength.isAcceptable) {
      throw new BadRequestException(
        `La contraseña administrativa es ${strength.label}. Debe ser al menos Intermedio (mínimo 8 caracteres con combinación de caracteres).`,
      );
    }

    const users = this.store.getUsers();
    const cleanEmail = normalizeEmail(dto.email);
    const cleanPhone = normalizePhone(dto.phone);

    if (users.some((u) => normalizeEmail(u.email) === cleanEmail)) {
      throw new ConflictException('Ese correo electrónico ya está en uso.');
    }
    if (users.some((u) => normalizePhone(u.phone) === cleanPhone)) {
      throw new ConflictException('Ese número de teléfono ya está en uso.');
    }

    const zones = this.store.getZones();
    const adminUser: UserEntity = {
      id: `usr-admin-${Date.now()}`,
      name: dto.name.trim(),
      email: dto.email.trim(),
      phone: dto.phone.trim(),
      passwordHash: hashSecret(dto.password),
      role: 'admin',
      accountType: 'mayorista_negocio',
      businessName: 'Administración Huevos GyJ',
      addresses: [
        {
          id: `addr-admin-${Date.now()}`,
          label: 'Oficina Central',
          street: 'Planta Central Huevos GyJ',
          reference: 'Administración',
          zoneId: zones[0]?.id || 'zone-norte',
          isDefault: true,
        },
      ],
      wholesaleDiscountPercent: 0,
      registeredAt: new Date().toLocaleDateString('es-BO', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      }),
      totalOrdersCount: 0,
      totalSpent: 0,
      notes: 'Cuenta administradora principal configurada en primer arranque.',
      securityQuestion: 'Correo administrativo principal',
      securityAnswerHash: hashSecret(cleanEmail),
    };

    this.store.setUsers([adminUser, ...users]);
    this.store.setAdminPasscodeHash(hashSecret(dto.password));

    this.accessLogsService.recordEvent({
      userId: adminUser.id,
      usuario: adminUser.name,
      email: adminUser.email,
      role: 'admin',
      evento: 'ingreso',
      req,
      detalle: 'Configuración inicial e ingreso de Administrador',
    });

    const accessToken = this.signToken(adminUser);
    return {
      accessToken,
      tokenType: 'Bearer',
      user: this.store.toSafeUser(adminUser),
    };
  }

  loginAdminPasscode(dto: AdminPasscodeLoginDto, req: Request) {
    const lockKey = 'admin:passcode';
    this.ensureNotLocked(lockKey);

    this.verifyCaptchaOrThrow(dto.captchaId, dto.captchaCode);

    const envPasscode = process.env.ADMIN_PASSCODE?.trim();
    const storedHash = this.store.getAdminPasscodeHash();
    const adminUsers = this.store
      .getUsers()
      .filter((u) => u.role === 'admin' && !u.isDeleted);

    let authenticated = false;
    let matchedAdmin = adminUsers[0];

    if (envPasscode && envPasscode.length > 0) {
      const a = Buffer.from(dto.passcode);
      const b = Buffer.from(envPasscode);
      authenticated = a.length === b.length && crypto.timingSafeEqual(a, b);
    } else if (storedHash) {
      authenticated = verifySecret(dto.passcode, storedHash);
    } else if (adminUsers.length > 0) {
      for (const adm of adminUsers) {
        if (verifySecret(dto.passcode, adm.passwordHash)) {
          authenticated = true;
          matchedAdmin = adm;
          break;
        }
      }
    }

    if (!authenticated) {
      this.registerFailedAttempt(lockKey);
    }

    this.clearFailedAttempts(lockKey);

    const effectiveAdmin: UserEntity = matchedAdmin || {
      id: 'usr-admin-env',
      name: 'Administrador Huevos GyJ',
      email: 'admin@huevosgyj.local',
      phone: '+591 762-99014',
      passwordHash: '',
      role: 'admin',
      accountType: 'mayorista_negocio',
      businessName: 'Administración Huevos GyJ',
      addresses: [],
      wholesaleDiscountPercent: 0,
      registeredAt: 'Sistema',
      totalOrdersCount: 0,
      totalSpent: 0,
    };

    this.accessLogsService.recordEvent({
      userId: effectiveAdmin.id,
      usuario: effectiveAdmin.name,
      email: effectiveAdmin.email,
      role: 'admin',
      evento: 'ingreso',
      req,
      detalle: 'Acceso administrativo con clave y CAPTCHA',
    });

    const accessToken = this.signToken(effectiveAdmin);
    return {
      accessToken,
      tokenType: 'Bearer',
      user: this.store.toSafeUser(effectiveAdmin),
    };
  }
}
