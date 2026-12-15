import React, { useEffect, useState } from 'react';
import { RefreshCw, ShieldCheck } from 'lucide-react';
import { api } from '../services/api';
import { CaptchaChallenge } from '../types';

interface CaptchaBoxProps {
  captchaId: string;
  captchaCode: string;
  onChallengeChange: (captchaId: string) => void;
  onCodeChange: (code: string) => void;
  refreshTrigger?: number;
  compact?: boolean;
}

export const CaptchaBox: React.FC<CaptchaBoxProps> = ({
  captchaId,
  captchaCode,
  onChallengeChange,
  onCodeChange,
  refreshTrigger = 0,
  compact = false,
}) => {
  const [challenge, setChallenge] = useState<CaptchaChallenge | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadCaptcha = async () => {
    setLoading(true);
    setError(null);
    try {
      const next = await api.generateCaptcha();
      setChallenge(next);
      onChallengeChange(next.captchaId);
      onCodeChange('');
    } catch {
      setError('No se pudo cargar el CAPTCHA.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCaptcha();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [refreshTrigger]);

  return (
    <div className="p-3 rounded-2xl bg-stone-50 border border-stone-200 space-y-2 text-xs">
      <div className="flex items-center justify-between">
        <span className="font-bold text-stone-700 flex items-center gap-1.5">
          <ShieldCheck className="w-4 h-4 text-amber-600 shrink-0" />
          <span>Verificación de Seguridad (CAPTCHA) *</span>
        </span>

        <button
          type="button"
          onClick={loadCaptcha}
          disabled={loading}
          className="px-2 py-1 rounded-lg bg-white hover:bg-amber-50 border border-stone-200 text-[11px] font-semibold text-stone-700 flex items-center gap-1 transition-colors"
          title="Generar nuevo código CAPTCHA"
        >
          <RefreshCw className={`w-3 h-3 ${loading ? 'animate-spin' : ''}`} />
          <span>Otro</span>
        </button>
      </div>

      <div className={`flex ${compact ? 'flex-col' : 'flex-col sm:flex-row'} items-stretch sm:items-center gap-2`}>
        <div className="rounded-xl overflow-hidden border border-stone-300 bg-white flex items-center justify-center min-h-[54px] shrink-0">
          {challenge?.imageUrl ? (
            <img
              src={`${challenge.imageUrl}?t=${encodeURIComponent(captchaId || challenge.captchaId)}`}
              alt="Código CAPTCHA"
              className="h-[54px] w-[180px] object-contain select-none"
            />
          ) : (
            <div className="w-[180px] h-[54px] flex items-center justify-center text-[11px] text-stone-400">
              {loading ? 'Cargando CAPTCHA...' : error || 'Sin imagen'}
            </div>
          )}
        </div>

        <div className="flex-1">
          <input
            type="text"
            required
            maxLength={6}
            autoComplete="off"
            value={captchaCode}
            onChange={(e) => onCodeChange(e.target.value.toUpperCase())}
            placeholder="Escribe el código de la imagen"
            className="w-full px-3 py-2.5 rounded-xl border border-stone-200 bg-white font-mono text-sm font-bold tracking-[0.25em] uppercase text-stone-900 text-center focus:outline-none focus:ring-2 focus:ring-amber-500/25"
          />
        </div>
      </div>

      <p className="text-[10px] text-stone-500 leading-tight">
        Ingresa los 5 caracteres alfanuméricos visibles en la imagen para confirmar que eres una persona.
      </p>
    </div>
  );
};
