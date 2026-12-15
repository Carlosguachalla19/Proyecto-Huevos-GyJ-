import { Injectable } from '@nestjs/common';
import crypto from 'crypto';

interface CaptchaEntry {
  answer: string;
  svg: string;
  expiresAt: number;
}

@Injectable()
export class CaptchaService {
  private readonly store = new Map<string, CaptchaEntry>();
  private readonly ttlMs = 5 * 60 * 1000; // 5 minutos
  private readonly alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

  generate() {
    this.cleanupExpired();

    const captchaId = crypto.randomUUID();
    let code = '';
    for (let i = 0; i < 5; i++) {
      const idx = crypto.randomInt(0, this.alphabet.length);
      code += this.alphabet[idx];
    }

    const svg = this.buildSvg(code);
    this.store.set(captchaId, {
      answer: code,
      svg,
      expiresAt: Date.now() + this.ttlMs,
    });

    return {
      captchaId,
      expiresInSeconds: Math.floor(this.ttlMs / 1000),
      imageUrl: `/api/captcha/image/${captchaId}`,
    };
  }

  getSvg(captchaId: string): string | null {
    this.cleanupExpired();
    const entry = this.store.get(captchaId);
    if (!entry) return null;
    if (Date.now() > entry.expiresAt) {
      this.store.delete(captchaId);
      return null;
    }
    return entry.svg;
  }

  verifyAndConsume(captchaId: string, userCode: string): boolean {
    this.cleanupExpired();
    if (!captchaId || !userCode) return false;
    const entry = this.store.get(captchaId);
    if (!entry) return false;

    // Consumo de un solo uso para evitar replay attacks
    this.store.delete(captchaId);

    if (Date.now() > entry.expiresAt) return false;
    return entry.answer.toUpperCase() === userCode.trim().toUpperCase();
  }

  private cleanupExpired() {
    const now = Date.now();
    for (const [id, entry] of this.store.entries()) {
      if (now > entry.expiresAt) {
        this.store.delete(id);
      }
    }
  }

  private buildSvg(code: string): string {
    const width = 180;
    const height = 58;
    const colors = ['#92400e', '#b45309', '#1c1917', '#78350f', '#065f46'];

    const lines = Array.from({ length: 6 })
      .map(() => {
        const x1 = crypto.randomInt(0, width);
        const y1 = crypto.randomInt(0, height);
        const x2 = crypto.randomInt(0, width);
        const y2 = crypto.randomInt(0, height);
        const stroke = colors[crypto.randomInt(0, colors.length)];
        return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${stroke}" stroke-width="1.4" opacity="0.35" />`;
      })
      .join('');

    const dots = Array.from({ length: 24 })
      .map(() => {
        const cx = crypto.randomInt(4, width - 4);
        const cy = crypto.randomInt(4, height - 4);
        const r = crypto.randomInt(1, 3);
        const fill = colors[crypto.randomInt(0, colors.length)];
        return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}" opacity="0.3" />`;
      })
      .join('');

    const chars = code
      .split('')
      .map((char, index) => {
        const x = 22 + index * 30 + crypto.randomInt(-3, 4);
        const y = 39 + crypto.randomInt(-5, 6);
        const rotate = crypto.randomInt(-20, 21);
        const fill = colors[crypto.randomInt(0, colors.length)];
        const fontSize = crypto.randomInt(24, 29);
        return `<text x="${x}" y="${y}" font-family="monospace, sans-serif" font-size="${fontSize}" font-weight="800" fill="${fill}" transform="rotate(${rotate} ${x} ${y})">${char}</text>`;
      })
      .join('');

    return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
  <rect width="100%" height="100%" rx="12" fill="#fef3c7" />
  ${lines}
  ${dots}
  ${chars}
</svg>`;
  }
}
