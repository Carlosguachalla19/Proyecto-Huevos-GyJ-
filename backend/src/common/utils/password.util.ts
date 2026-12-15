import crypto from 'crypto';

export type PasswordStrengthLevel = 'debil' | 'intermedio' | 'fuerte';

export interface PasswordStrengthResult {
  level: PasswordStrengthLevel;
  label: string;
  score: number; // 0 to 5
  isAcceptable: boolean; // requires at least 'intermedio'
  checks: {
    minLength: boolean;
    hasLower: boolean;
    hasUpper: boolean;
    hasNumber: boolean;
    hasSymbol: boolean;
  };
  feedback: string;
}

export function evaluatePasswordStrength(password: string): PasswordStrengthResult {
  const value = password || '';
  const checks = {
    minLength: value.length >= 8,
    hasLower: /[a-z]/.test(value),
    hasUpper: /[A-Z]/.test(value),
    hasNumber: /[0-9]/.test(value),
    hasSymbol: /[^A-Za-z0-9]/.test(value),
  };

  const varietyCount = [
    checks.hasLower,
    checks.hasUpper,
    checks.hasNumber,
    checks.hasSymbol,
  ].filter(Boolean).length;

  let score = 0;
  if (value.length >= 6) score += 1;
  if (checks.minLength) score += 1;
  if (checks.hasLower && checks.hasUpper) score += 1;
  if (checks.hasNumber) score += 1;
  if (checks.hasSymbol) score += 1;

  // Determine level: debil, intermedio, fuerte
  let level: PasswordStrengthLevel = 'debil';
  let label = 'Débil';
  let feedback =
    'Usa al menos 8 caracteres combinando letras, números y símbolos.';

  if (checks.minLength && varietyCount >= 4 && value.length >= 10) {
    level = 'fuerte';
    label = 'Fuerte';
    feedback = 'Contraseña fuerte: excelente nivel de seguridad.';
  } else if (checks.minLength && varietyCount >= 3 && score >= 4) {
    level = 'fuerte';
    label = 'Fuerte';
    feedback = 'Contraseña fuerte: cumple con mayúsculas, minúsculas y números/símbolos.';
  } else if (checks.minLength && varietyCount >= 2) {
    level = 'intermedio';
    label = 'Intermedio';
    feedback =
      'Contraseña intermedia aceptada. Puedes añadir mayúsculas o símbolos para hacerla fuerte.';
  }

  return {
    level,
    label,
    score,
    isAcceptable: level === 'intermedio' || level === 'fuerte',
    checks,
    feedback,
  };
}

export function hashSecret(plainText: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derivedKey = crypto.scryptSync(plainText, salt, 64).toString('hex');
  return `${salt}:${derivedKey}`;
}

export function verifySecret(plainText: string, storedHash: string): boolean {
  if (!storedHash || !storedHash.includes(':')) return false;
  const [salt, keyHex] = storedHash.split(':');
  if (!salt || !keyHex) return false;
  const keyBuffer = Buffer.from(keyHex, 'hex');
  const derivedBuffer = crypto.scryptSync(plainText, salt, 64);
  if (keyBuffer.length !== derivedBuffer.length) return false;
  return crypto.timingSafeEqual(keyBuffer, derivedBuffer);
}

export function normalizeEmail(email: string): string {
  return (email || '').trim().toLowerCase();
}

export function normalizePhone(phone: string): string {
  const digits = (phone || '').replace(/\D/g, '');
  return digits.length >= 8 ? digits.slice(-8) : digits;
}
