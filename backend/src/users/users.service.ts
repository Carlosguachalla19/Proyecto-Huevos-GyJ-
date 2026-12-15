import {
  Injectable,
  NotFoundException,
  ConflictException,
  BadRequestException,
  ForbiddenException,
  Inject,
} from '@nestjs/common';
import { DataStoreService } from '../common/store/data-store.service.js';
import {
  evaluatePasswordStrength,
  hashSecret,
  normalizeEmail,
  normalizePhone,
} from '../common/utils/password.util.js';
import { UserEntity } from '../common/interfaces/domain.types.js';
import {
  AdminCreateUserDto,
  AdminUpdateUserDto,
  UpdateProfileDto,
} from './dto/user.dto.js';

@Injectable()
export class UsersService {
  constructor(@Inject(DataStoreService) private readonly store: DataStoreService) {}

  findAllSafe() {
    return this.store.getUsers().map((u) => this.store.toSafeUser(u));
  }

  updateOwnProfile(userId: string, dto: UpdateProfileDto) {
    const users = this.store.getUsers();
    const index = users.findIndex((u) => u.id === userId);
    if (index === -1) {
      throw new NotFoundException('Usuario no encontrado.');
    }

    const current = users[index];
    if (current.isDeleted) {
      throw new ForbiddenException('Tu cuenta fue desactivada y no puede modificarse.');
    }

    if (dto.email) {
      const cleanEmail = normalizeEmail(dto.email);
      if (
        users.some((u) => u.id !== userId && normalizeEmail(u.email) === cleanEmail)
      ) {
        throw new ConflictException(
          'Este correo electrónico ya pertenece a otra cuenta.',
        );
      }
    }

    if (dto.phone) {
      const cleanPhone = normalizePhone(dto.phone);
      if (cleanPhone.length < 7) {
        throw new BadRequestException('Número de celular inválido.');
      }
      if (
        users.some((u) => u.id !== userId && normalizePhone(u.phone) === cleanPhone)
      ) {
        throw new ConflictException(
          'Este número de celular ya pertenece a otra cuenta.',
        );
      }
    }

    const updatedUser: UserEntity = {
      ...current,
      name: dto.name !== undefined ? dto.name.trim() : current.name,
      email: dto.email !== undefined ? dto.email.trim() : current.email,
      phone: dto.phone !== undefined ? dto.phone.trim() : current.phone,
      addresses:
        dto.addresses !== undefined
          ? dto.addresses.map((a) => ({
              id: a.id,
              label: a.label.trim(),
              street: a.street.trim(),
              reference: a.reference?.trim() || '',
              zoneId: a.zoneId,
              isDefault: a.isDefault,
            }))
          : current.addresses,
    };

    const nextUsers = [...users];
    nextUsers[index] = updatedUser;
    this.store.setUsers(nextUsers);

    return this.store.toSafeUser(updatedUser);
  }

  createByAdmin(dto: AdminCreateUserDto) {
    const users = this.store.getUsers();
    const cleanEmail = normalizeEmail(dto.email);
    const cleanPhone = normalizePhone(dto.phone);

    if (users.some((u) => normalizeEmail(u.email) === cleanEmail)) {
      throw new ConflictException(
        'Ya existe un cliente (activo o en papelera lógica) con este correo.',
      );
    }
    if (users.some((u) => normalizePhone(u.phone) === cleanPhone)) {
      throw new ConflictException(
        'Ya existe un cliente (activo o en papelera lógica) con este teléfono.',
      );
    }

    const strength = evaluatePasswordStrength(dto.password);
    if (!strength.isAcceptable) {
      throw new BadRequestException(
        `La contraseña asignada es ${strength.label}. Debe ser nivel Intermedio o Fuerte.`,
      );
    }

    const zones = this.store.getZones();
    const zoneId =
      dto.zoneId && zones.some((z) => z.id === dto.zoneId)
        ? dto.zoneId
        : zones[0]?.id || 'zone-norte';

    const newUser: UserEntity = {
      id: `usr-${Date.now()}`,
      name: dto.name.trim(),
      email: dto.email.trim(),
      phone: dto.phone.trim(),
      passwordHash: hashSecret(dto.password),
      role: dto.accountType === 'mayorista_negocio' ? 'mayorista' : 'cliente',
      accountType: dto.accountType,
      businessName: dto.businessName?.trim(),
      taxId: dto.taxId?.trim(),
      addresses: [
        {
          id: `addr-${Date.now()}`,
          label: 'Dirección Principal',
          street: dto.street?.trim() || 'Dirección por confirmar',
          reference: '',
          zoneId,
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
      notes: dto.notes?.trim() || 'Registrado desde el panel administrativo',
      isDeleted: false,
      deletedAt: undefined,
    };

    this.store.setUsers([newUser, ...users]);
    return this.store.toSafeUser(newUser);
  }

  updateByAdmin(id: string, dto: AdminUpdateUserDto) {
    const users = this.store.getUsers();
    const index = users.findIndex((u) => u.id === id);
    if (index === -1) {
      throw new NotFoundException('Cliente no encontrado.');
    }

    const current = users[index];
    if (current.isDeleted) {
      throw new BadRequestException(
        'No puedes editar un cliente eliminado lógicamente; restáuralo primero.',
      );
    }
    const nextType = dto.accountType || current.accountType;
    const nextRole =
      current.role === 'admin'
        ? 'admin'
        : nextType === 'mayorista_negocio'
        ? 'mayorista'
        : 'cliente';

    const updated: UserEntity = {
      ...current,
      name: dto.name !== undefined ? dto.name.trim() : current.name,
      accountType: nextType,
      role: nextRole,
      businessName:
        dto.businessName !== undefined ? dto.businessName.trim() : current.businessName,
      taxId: dto.taxId !== undefined ? dto.taxId.trim() : current.taxId,
      notes: dto.notes !== undefined ? dto.notes.trim() : current.notes,
    };

    const nextUsers = [...users];
    nextUsers[index] = updated;
    this.store.setUsers(nextUsers);

    return this.store.toSafeUser(updated);
  }

  removeByAdmin(id: string, requesterId: string) {
    if (id === requesterId) {
      throw new BadRequestException(
        'No puedes eliminar tu propia cuenta administrativa activa.',
      );
    }

    const users = this.store.getUsers();
    const index = users.findIndex((u) => u.id === id);
    if (index === -1 || users[index].isDeleted) {
      throw new NotFoundException('Cliente no encontrado o ya eliminado lógicamente.');
    }

    const deletedAt = new Date().toISOString();
    const updatedTarget: UserEntity = {
      ...users[index],
      isDeleted: true,
      deletedAt,
    };

    const nextUsers = [...users];
    nextUsers[index] = updatedTarget;
    this.store.setUsers(nextUsers);

    return {
      deleted: true,
      logical: true,
      id,
      deletedAt,
      user: this.store.toSafeUser(updatedTarget),
    };
  }

  restoreByAdmin(id: string) {
    const users = this.store.getUsers();
    const index = users.findIndex((u) => u.id === id);
    if (index === -1) {
      throw new NotFoundException('Cliente no encontrado.');
    }

    const restored: UserEntity = {
      ...users[index],
      isDeleted: false,
      deletedAt: undefined,
    };

    const nextUsers = [...users];
    nextUsers[index] = restored;
    this.store.setUsers(nextUsers);

    return this.store.toSafeUser(restored);
  }
}
