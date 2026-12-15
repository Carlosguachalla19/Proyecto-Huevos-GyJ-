import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { ApiError } from '../services/api';
import { CaptchaBox } from './CaptchaBox';
import {
  PasswordStrengthMeter,
  evaluateLocalPasswordStrength,
} from './PasswordStrengthMeter';
import {
  Lock,
  KeyRound,
  X,
  ShieldAlert,
  Eye,
  EyeOff,
  ShieldCheck,
  User,
  Mail,
  Phone,
  Timer,
  AlertCircle,
} from 'lucide-react';

export const AdminLoginModal: React.FC = () => {
  const {
    isAdminModalOpen,
    setIsAdminModalOpen,
    adminStatus,
    claimFirstAdmin,
    loginAdminPasscode,
    setActiveTab,
  } = useApp();

  // Passcode login states
  const [passcode, setPasscode] = useState('');
  const [showPasscode, setShowPasscode] = useState(false);
  const [captchaId, setCaptchaId] = useState('');
  const [captchaCode, setCaptchaCode] = useState('');
  const [captchaRefreshTrigger, setCaptchaRefreshTrigger] = useState(0);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [lockSeconds, setLockSeconds] = useState(0);
  const [loading, setLoading] = useState(false);

  // First-run claim states
  const [claimName, setClaimName] = useState('');
  const [claimEmail, setClaimEmail] = useState('');
  const [claimPhone, setClaimPhone] = useState('');
  const [claimPassword, setClaimPassword] = useState('');
  const [claimConfirmPassword, setClaimConfirmPassword] = useState('');

  useEffect(() => {
    if (lockSeconds <= 0) return;
    const timer = setInterval(() => {
      setLockSeconds((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, [lockSeconds]);

  if (!isAdminModalOpen) return null;

  const needsFirstRunSetup = Boolean(adminStatus?.needsFirstRunSetup);

  const handleClose = () => {
    setPasscode('');
    setErrorMessage(null);
    setIsAdminModalOpen(false);
  };

  const handlePasscodeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (lockSeconds > 0) return;
    setErrorMessage(null);

    if (!passcode.trim() || !captchaCode.trim()) {
      setErrorMessage('Ingresa la clave administrativa y el código CAPTCHA.');
      return;
    }

    setLoading(true);
    try {
      await loginAdminPasscode({
        passcode,
        captchaId,
        captchaCode: captchaCode.trim(),
      });
      setPasscode('');
      setIsAdminModalOpen(false);
      setActiveTab('clientes');
    } catch (err) {
      setCaptchaRefreshTrigger((prev) => prev + 1);
      if (err instanceof ApiError) {
        setErrorMessage(err.message);
        if (err.locked && err.retryAfterSeconds) {
          setLockSeconds(err.retryAfterSeconds);
        }
      } else {
        setErrorMessage('Error al verificar acceso administrativo.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleClaimSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    const strength = evaluateLocalPasswordStrength(claimPassword);
    if (!strength.isAcceptable) {
      setErrorMessage('La contraseña del administrador debe alcanzar al menos nivel Intermedio.');
      return;
    }

    if (claimPassword !== claimConfirmPassword) {
      setErrorMessage('Las contraseñas no coinciden.');
      return;
    }

    setLoading(true);
    try {
      await claimFirstAdmin({
        name: claimName.trim(),
        email: claimEmail.trim(),
        phone: claimPhone.trim(),
        password: claimPassword,
      });
      setClaimPassword('');
      setClaimConfirmPassword('');
      setIsAdminModalOpen(false);
      setActiveTab('clientes');
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'No se pudo crear el administrador inicial.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/70 backdrop-blur-xs"
      onClick={handleClose}
    >
      <div
        className="bg-white rounded-3xl max-w-md w-full max-h-[92vh] overflow-y-auto shadow-2xl border border-stone-200 p-5 sm:p-6 space-y-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-stone-900 text-amber-400 flex items-center justify-center shadow-xs">
              {needsFirstRunSetup ? <ShieldCheck className="w-5 h-5" /> : <Lock className="w-5 h-5" />}
            </div>
            <div>
              <h3 className="font-extrabold text-stone-900 text-base leading-tight">
                {needsFirstRunSetup
                  ? 'Configurar Administrador Inicial'
                  : 'Acceso Administrativo'}
              </h3>
              <p className="text-[11px] text-stone-500">
                {needsFirstRunSetup
                  ? 'Primer inicio seguro de Huevos GyJ'
                  : 'Área protegida por rol, CAPTCHA y bloqueo de intentos'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleClose}
            className="p-1.5 rounded-xl hover:bg-stone-100 text-stone-400 hover:text-stone-700 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {needsFirstRunSetup ? (
          <form onSubmit={handleClaimSubmit} className="space-y-3 text-xs">
            <div className="bg-amber-50 border border-amber-200/80 rounded-2xl p-3 text-amber-900 space-y-1">
              <div className="font-bold flex items-center gap-1.5 text-amber-800">
                <ShieldCheck className="w-4 h-4 text-amber-600 shrink-0" />
                <span>Reclama la cuenta de Administrador</span>
              </div>
              <p className="text-[11px] text-amber-800 leading-relaxed">
                Aún no existe un administrador registrado. Completa estos datos una única vez para crear la cuenta principal con contraseña encriptada.
              </p>
            </div>

            <div>
              <label className="block font-bold text-stone-700 mb-1">Nombre Completo *:</label>
              <div className="relative">
                <User className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  required
                  minLength={3}
                  value={claimName}
                  onChange={(e) => setClaimName(e.target.value)}
                  placeholder="Ej. Administrador Huevos GyJ"
                  className="w-full pl-9 pr-3 py-2 rounded-xl border border-stone-200 bg-stone-50 focus:bg-white"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div>
                <label className="block font-bold text-stone-700 mb-1">Correo Admin *:</label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    required
                    value={claimEmail}
                    onChange={(e) => setClaimEmail(e.target.value)}
                    placeholder="admin@huevosgyj.com"
                    className="w-full pl-9 pr-3 py-2 rounded-xl border border-stone-200 bg-stone-50 focus:bg-white"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-stone-700 mb-1">Celular *:</label>
                <div className="relative">
                  <Phone className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="tel"
                    required
                    value={claimPhone}
                    onChange={(e) => setClaimPhone(e.target.value)}
                    placeholder="+591 76299014"
                    className="w-full pl-9 pr-3 py-2 rounded-xl border border-stone-200 bg-stone-50 focus:bg-white"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div>
                <label className="block font-bold text-stone-700 mb-1">Contraseña *:</label>
                <input
                  type="password"
                  required
                  minLength={8}
                  value={claimPassword}
                  onChange={(e) => setClaimPassword(e.target.value)}
                  placeholder="Mínimo 8 caracteres"
                  className="w-full px-3 py-2 rounded-xl border border-stone-200 bg-stone-50 focus:bg-white"
                />
              </div>

              <div>
                <label className="block font-bold text-stone-700 mb-1">Confirmar *:</label>
                <input
                  type="password"
                  required
                  minLength={8}
                  value={claimConfirmPassword}
                  onChange={(e) => setClaimConfirmPassword(e.target.value)}
                  placeholder="Repite la contraseña"
                  className="w-full px-3 py-2 rounded-xl border border-stone-200 bg-stone-50 focus:bg-white"
                />
              </div>
            </div>

            <PasswordStrengthMeter password={claimPassword} />

            {errorMessage && (
              <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-[11px] font-semibold flex items-center gap-1.5">
                <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
                <span>{errorMessage}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 px-4 rounded-xl bg-stone-900 hover:bg-stone-800 text-white font-bold text-xs shadow-md"
            >
              {loading ? 'Configurando...' : 'Crear Administrador y Entrar'}
            </button>
          </form>
        ) : (
          <form onSubmit={handlePasscodeSubmit} className="space-y-3.5 text-xs">
            <div className="bg-amber-50 border border-amber-200/80 rounded-2xl p-3 text-amber-900 space-y-1">
              <div className="font-bold flex items-center gap-1.5 text-amber-800">
                <ShieldAlert className="w-4 h-4 text-amber-600 shrink-0" />
                <span>Exclusivo para la Administración</span>
              </div>
              <p className="text-[11px] text-amber-700 leading-relaxed">
                También puedes iniciar sesión normalmente con el correo y contraseña de administrador desde el modal principal de usuario.
              </p>
            </div>

            {lockSeconds > 0 && (
              <div className="p-3 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 flex items-center gap-2 text-[11px] font-bold">
                <Timer className="w-4 h-4 shrink-0 text-rose-600" />
                <span>Acceso bloqueado tras 3 intentos fallidos. Reintenta en {lockSeconds}s.</span>
              </div>
            )}

            <div>
              <label className="block font-bold text-stone-700 mb-1.5">
                Clave / Contraseña de Administrador:
              </label>
              <div className="relative">
                <KeyRound className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type={showPasscode ? 'text' : 'password'}
                  autoFocus
                  disabled={lockSeconds > 0}
                  value={passcode}
                  onChange={(e) => setPasscode(e.target.value)}
                  placeholder="Ingresa tu contraseña de administrador"
                  className="w-full pl-9 pr-10 py-2.5 rounded-xl bg-stone-50 border border-stone-200 text-sm text-stone-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-stone-900/10"
                />
                <button
                  type="button"
                  onClick={() => setShowPasscode(!showPasscode)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-600 p-1"
                >
                  {showPasscode ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <CaptchaBox
              captchaId={captchaId}
              captchaCode={captchaCode}
              onChallengeChange={setCaptchaId}
              onCodeChange={setCaptchaCode}
              refreshTrigger={captchaRefreshTrigger}
            />

            {errorMessage && (
              <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-[11px] font-semibold flex items-center gap-1.5">
                <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
                <span>{errorMessage}</span>
              </div>
            )}

            <div className="space-y-2 pt-1">
              <button
                type="submit"
                disabled={loading || lockSeconds > 0}
                className="w-full py-2.5 px-4 rounded-xl bg-stone-900 hover:bg-stone-800 disabled:bg-stone-400 text-white font-bold text-xs shadow-md transition-all"
              >
                {loading
                  ? 'Verificando...'
                  : lockSeconds > 0
                  ? `Bloqueado (${lockSeconds}s)`
                  : 'Ingresar al Panel Administrativo'}
              </button>

              <button
                type="button"
                onClick={handleClose}
                className="w-full py-2 text-center text-xs font-semibold text-stone-500 hover:text-stone-800"
              >
                Cancelar
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
