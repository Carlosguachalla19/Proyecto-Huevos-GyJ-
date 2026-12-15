import { Injectable, Inject } from '@nestjs/common';
import { Request } from 'express';
import { DataStoreService } from '../common/store/data-store.service.js';
import { AccessEventType, AccessLogEntity, UserRole } from '../common/interfaces/domain.types.js';
import { extractClientIp, parseBrowserName } from '../common/utils/user-agent.util.js';

@Injectable()
export class AccessLogsService {
  constructor(@Inject(DataStoreService) private readonly store: DataStoreService) {}

  recordEvent(params: {
    userId: string;
    usuario: string;
    email: string;
    role: UserRole;
    evento: AccessEventType;
    req: Request;
    detalle?: string;
  }): AccessLogEntity {
    const now = new Date();
    const fecha = now.toLocaleDateString('es-BO', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    });
    const hora = now.toLocaleTimeString('es-BO', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    });

    const entry: AccessLogEntity = {
      id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      userId: params.userId,
      usuario: params.usuario,
      email: params.email,
      role: params.role,
      ip: extractClientIp(params.req),
      evento: params.evento,
      browser: parseBrowserName(params.req.headers['user-agent']),
      fecha,
      hora,
      timestamp: now.toISOString(),
      detalle: params.detalle,
    };

    this.store.appendAccessLog(entry);
    return entry;
  }

  findAll(filters?: { evento?: AccessEventType; search?: string }): AccessLogEntity[] {
    let logs = this.store.getAccessLogs();

    if (filters?.evento) {
      logs = logs.filter((l) => l.evento === filters.evento);
    }

    if (filters?.search && filters.search.trim()) {
      const q = filters.search.trim().toLowerCase();
      logs = logs.filter(
        (l) =>
          l.usuario.toLowerCase().includes(q) ||
          l.email.toLowerCase().includes(q) ||
          l.ip.toLowerCase().includes(q) ||
          l.browser.toLowerCase().includes(q),
      );
    }

    return logs;
  }

  findByUser(userId: string): AccessLogEntity[] {
    return this.store.getAccessLogs().filter((l) => l.userId === userId);
  }
}
