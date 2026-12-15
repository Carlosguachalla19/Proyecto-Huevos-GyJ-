import React from 'react';
import { Check, X } from 'lucide-react';
import { PasswordStrengthResult } from '../types';

export function evaluateLocalPasswordStrength(password: string): PasswordStrengthResult {
  const pwd = password || '';
  const checks = {
    minLength: pwd.length >= 8,
    hasLower: /[a-z]/.test(pwd),
    hasUpper: /[A-Z]/.test(pwd),
    hasNumber: /[0-9]/.test(pwd),
    hasSymbol: /[^A-Za-z0-9]/.test(pwd),
  };

  let points = 0;
  if (checks.minLength) points += 1;
  if (pwd.length >= 12) points += 1;
  if (checks.hasLower) points += 1;
  if (checks.hasUpper) points += 1;
  if (checks.hasNumber) points += 1;
  if (checks.hasSymbol) points += 1;

  const varietyCount = [
    checks.hasLower,
    checks.hasUpper,
    checks.hasNumber,
    checks.hasSymbol,
  ].filter(Boolean).length;

  let level: 'debil' | 'intermedio' | 'fuerte' = 'debil';
  let label = 'Débil';
  let feedback = 'Usa al menos 8 caracteres combinando mayúsculas, minúsculas y números.';

  if (checks.minLength && varietyCount >= 4 && pwd.length >= 10) {
    level = 'fuerte';
    label = 'Fuerte';
    feedback = 'Contraseña fuerte: excelente nivel de protección criptográfica.';
  } else if (checks.minLength && varietyCount >= 3) {
    level = 'intermedio';
    label = 'Intermedio';
    feedback = 'Nivel Intermedio aceptado. Agrega un símbolo especial para alcanzar nivel Fuerte.';
  } else if (checks.minLength && varietyCount === 2 && pwd.length >= 10) {
    level = 'intermedio';
    label = 'Intermedio';
    feedback = 'Nivel Intermedio aceptado. Combina mayúsculas, números y símbolos para mayor seguridad.';
  }

  return {
    level,
    label,
    score: Math.min(100, Math.round((points / 6) * 100)),
    isAcceptable: level === 'intermedio' || level === 'fuerte',
    checks,
    feedback,
  };
}

interface PasswordStrengthMeterProps {
  password: string;
}

export const PasswordStrengthMeter: React.FC<PasswordStrengthMeterProps> = ({ password }) => {
  const result = evaluateLocalPasswordStrength(password);

  const barColor =
    result.level === 'fuerte'
      ? 'bg-emerald-500'
      : result.level === 'intermedio'
      ? 'bg-amber-500'
      : 'bg-rose-500';

  const badgeClass =
    result.level === 'fuerte'
      ? 'bg-emerald-100 text-emerald-800 border-emerald-200'
      : result.level === 'intermedio'
      ? 'bg-amber-100 text-amber-900 border-amber-200'
      : 'bg-rose-100 text-rose-800 border-rose-200';

  const barWidth =
    !password
      ? '0%'
      : result.level === 'fuerte'
      ? '100%'
      : result.level === 'intermedio'
      ? '66%'
      : '33%';

  if (!password) return null;

  return (
    <div className="p-3 rounded-2xl bg-stone-50 border border-stone-200 space-y-2 text-[11px]">
      <div className="flex items-center justify-between gap-2">
        <span className="font-bold text-stone-700">Seguridad de la contraseña:</span>
        <span className={`px-2 py-0.5 rounded-md border font-extrabold text-[10px] ${badgeClass}`}>
          {result.label}
        </span>
      </div>

      <div className="h-2 w-full rounded-full bg-stone-200 overflow-hidden">
        <div
          className={`h-full transition-all duration-300 ${barColor}`}
          style={{ width: barWidth }}
        />
      </div>

      <p className="text-[10px] text-stone-600 leading-snug">{result.feedback}</p>

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-1 pt-0.5 text-[10px]">
        <RuleItem ok={result.checks.minLength} text="Mín. 8 caracteres" />
        <RuleItem ok={result.checks.hasUpper} text="Mayúscula (A-Z)" />
        <RuleItem ok={result.checks.hasLower} text="Minúscula (a-z)" />
        <RuleItem ok={result.checks.hasNumber} text="Número (0-9)" />
        <RuleItem ok={result.checks.hasSymbol} text="Símbolo (!@#...)" />
      </div>
    </div>
  );
};

const RuleItem: React.FC<{ ok: boolean; text: string }> = ({ ok, text }) => (
  <div className={`flex items-center gap-1 ${ok ? 'text-emerald-700 font-semibold' : 'text-stone-400'}`}>
    {ok ? <Check className="w-3 h-3 shrink-0" /> : <X className="w-3 h-3 shrink-0" />}
    <span>{text}</span>
  </div>
);
