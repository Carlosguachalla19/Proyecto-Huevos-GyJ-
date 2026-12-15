import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { ApiError, api } from '../services/api';
import { CaptchaBox } from './CaptchaBox';
import {
  PasswordStrengthMeter,
  evaluateLocalPasswordStrength,
} from './PasswordStrengthMeter';
import {
  X,
  User,
  LogIn,
  UserPlus,
  Lock,
  Phone,
  Mail,
  Home,
  Building2,
  Eye,
  EyeOff,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  HelpCircle,
  KeyRound,
  Timer,
  ShieldAlert,
} from 'lucide-react';

const SECURITY_QUESTIONS = [
  '¿Cuál es el nombre de tu primera mascota?',
  '¿En qué ciudad naciste?',
  '¿Cuál es el nombre de tu colegio primario?',
  '¿Cuál es tu comida favorita?',
  '¿Cuál es el segundo nombre de tu madre?',
];

export const AuthModal: React.FC = () => {
  const {
    isAuthModalOpen,
    setIsAuthModalOpen,
    authMode,
    setAuthMode,
    login,
    register,
  } = useApp();

  // Login states
  const [loginIdentifier, setLoginIdentifier] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);
  const [remainingAttempts, setRemainingAttempts] = useState<number | null>(null);
  const [lockSeconds, setLockSeconds] = useState<number>(0);
  const [loginLoading, setLoginLoading] = useState(false);

  // Register states
  const [regName, setRegName] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regConfirmPassword, setRegConfirmPassword] = useState('');
  const [regAccountType, setRegAccountType] = useState<'hogar' | 'mayorista_negocio'>('hogar');
  const [regBusinessName, setRegBusinessName] = useState('');
  const [regTaxId, setRegTaxId] = useState('');
  const [regStreet, setRegStreet] = useState('');
  const [regSecurityQuestion, setRegSecurityQuestion] = useState(SECURITY_QUESTIONS[0]);
  const [regSecurityAnswer, setRegSecurityAnswer] = useState('');
  const [showRegPassword, setShowRegPassword] = useState(false);
  const [regError, setRegError] = useState<string | null>(null);
  const [regLoading, setRegLoading] = useState(false);

  // Forgot password states
  const [forgotStep, setForgotStep] = useState<'request' | 'verify' | 'done'>('request');
  const [forgotEmail, setForgotEmail] = useState('');
  const [recoverySessionId, setRecoverySessionId] = useState('');
  const [recoveryQuestion, setRecoveryQuestion] = useState('');
  const [hasSecurityQuestion, setHasSecurityQuestion] = useState(true);
  const [verificationMethod, setVerificationMethod] = useState<'security_answer' | 'otp'>('security_answer');
  const [verificationValue, setVerificationValue] = useState('');
  const [newRecoveryPassword, setNewRecoveryPassword] = useState('');
  const [confirmRecoveryPassword, setConfirmRecoveryPassword] = useState('');
  const [forgotError, setForgotError] = useState<string | null>(null);
  const [forgotInfo, setForgotInfo] = useState<string | null>(null);
  const [forgotLoading, setForgotLoading] = useState(false);

  // Shared CAPTCHA states
  const [captchaId, setCaptchaId] = useState('');
  const [captchaCode, setCaptchaCode] = useState('');
  const [captchaRefreshTrigger, setCaptchaRefreshTrigger] = useState(0);

  // Countdown for 3-attempt lockout
  useEffect(() => {
    if (lockSeconds <= 0) return;
    const timer = setInterval(() => {
      setLockSeconds((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, [lockSeconds]);

  if (!isAuthModalOpen) return null;

  const refreshCaptcha = () => {
    setCaptchaRefreshTrigger((prev) => prev + 1);
  };

  const handleModeSwitch = (mode: 'login' | 'register' | 'forgot') => {
    setAuthMode(mode);
    setLoginError(null);
    setRegError(null);
    setForgotError(null);
    setForgotInfo(null);
    if (mode === 'forgot') {
      setForgotStep('request');
    }
    refreshCaptcha();
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (lockSeconds > 0) return;
    setLoginError(null);

    if (!loginIdentifier.trim() || !loginPassword) {
      setLoginError('Ingresa tu correo/celular y contraseña.');
      return;
    }

    if (!captchaCode.trim()) {
      setLoginError('Debes resolver el CAPTCHA antes de ingresar.');
      return;
    }

    setLoginLoading(true);
    try {
      await login({
        identifier: loginIdentifier.trim(),
        password: loginPassword,
        captchaId,
        captchaCode: captchaCode.trim(),
      });
      setIsAuthModalOpen(false);
      setLoginIdentifier('');
      setLoginPassword('');
      setRemainingAttempts(null);
      setLockSeconds(0);
    } catch (err) {
      refreshCaptcha();
      if (err instanceof ApiError) {
        setLoginError(err.message);
        if (err.locked && err.retryAfterSeconds) {
          setLockSeconds(err.retryAfterSeconds);
          setRemainingAttempts(0);
        } else if (typeof err.remainingAttempts === 'number') {
          setRemainingAttempts(err.remainingAttempts);
        }
      } else {
        setLoginError('No se pudo iniciar sesión.');
      }
    } finally {
      setLoginLoading(false);
    }
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setRegError(null);

    if (!regName.trim() || !regPhone.trim() || !regEmail.trim()) {
      setRegError('Por favor completa todos los campos requeridos (*).');
      return;
    }

    const strength = evaluateLocalPasswordStrength(regPassword);
    if (!strength.isAcceptable) {
      setRegError('Tu contraseña es Débil. Debe alcanzar al menos nivel Intermedio (mínimo 8 caracteres, mayúsculas, minúsculas y números).');
      return;
    }

    if (regPassword !== regConfirmPassword) {
      setRegError('Las contraseñas no coinciden.');
      return;
    }

    if (regAccountType === 'mayorista_negocio' && !regBusinessName.trim()) {
      setRegError('Por favor ingresa el nombre de tu negocio o empresa.');
      return;
    }

    if (regSecurityAnswer.trim().length < 2) {
      setRegError('Ingresa una respuesta de seguridad (mínimo 2 caracteres) para recuperar tu clave si la olvidas.');
      return;
    }

    if (!captchaCode.trim()) {
      setRegError('Debes completar el código CAPTCHA.');
      return;
    }

    setRegLoading(true);
    try {
      await register({
        name: regName.trim(),
        phone: regPhone.trim(),
        email: regEmail.trim(),
        password: regPassword,
        accountType: regAccountType,
        businessName: regBusinessName.trim() || undefined,
        taxId: regTaxId.trim() || undefined,
        street: regStreet.trim() || undefined,
        securityQuestion: regSecurityQuestion,
        securityAnswer: regSecurityAnswer.trim(),
        captchaId,
        captchaCode: captchaCode.trim(),
      });
      setIsAuthModalOpen(false);
      setRegName('');
      setRegPhone('');
      setRegEmail('');
      setRegPassword('');
      setRegConfirmPassword('');
      setRegBusinessName('');
      setRegTaxId('');
      setRegStreet('');
      setRegSecurityAnswer('');
    } catch (err) {
      refreshCaptcha();
      setRegError(err instanceof Error ? err.message : 'Error al registrar la cuenta.');
    } finally {
      setRegLoading(false);
    }
  };

  const handleForgotRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    setForgotError(null);
    setForgotInfo(null);

    if (!forgotEmail.trim() || !captchaCode.trim()) {
      setForgotError('Ingresa tu correo electrónico y el código CAPTCHA.');
      return;
    }

    setForgotLoading(true);
    try {
      const res = await api.forgotPassword({
        email: forgotEmail.trim(),
        captchaId,
        captchaCode: captchaCode.trim(),
      });
      setRecoverySessionId(res.recoverySessionId);
      setRecoveryQuestion(res.securityQuestion);
      setHasSecurityQuestion(res.hasSecurityQuestion);
      setVerificationMethod(res.hasSecurityQuestion ? 'security_answer' : 'otp');
      setForgotInfo(res.message);
      setForgotStep('verify');
    } catch (err) {
      refreshCaptcha();
      setForgotError(err instanceof Error ? err.message : 'No se pudo iniciar la recuperación.');
    } finally {
      setForgotLoading(false);
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setForgotError(null);

    const strength = evaluateLocalPasswordStrength(newRecoveryPassword);
    if (!strength.isAcceptable) {
      setForgotError('La nueva contraseña debe alcanzar al menos nivel Intermedio.');
      return;
    }

    if (newRecoveryPassword !== confirmRecoveryPassword) {
      setForgotError('Las contraseñas no coinciden.');
      return;
    }

    setForgotLoading(true);
    try {
      const res = await api.resetPassword({
        recoverySessionId,
        verificationMethod,
        verificationValue: verificationValue.trim(),
        newPassword: newRecoveryPassword,
      });
      setForgotInfo(res.message);
      setForgotStep('done');
      setVerificationValue('');
      setNewRecoveryPassword('');
      setConfirmRecoveryPassword('');
    } catch (err) {
      setForgotError(err instanceof Error ? err.message : 'No se pudo restablecer la contraseña.');
    } finally {
      setForgotLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/70 backdrop-blur-xs"
      onClick={() => setIsAuthModalOpen(false)}
    >
      <div
        className="bg-white rounded-3xl max-w-md w-full max-h-[92vh] overflow-y-auto shadow-2xl border border-stone-200 flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Cabecera */}
        <div className="p-4 sm:p-5 border-b border-stone-100 flex items-center justify-between sticky top-0 bg-white/95 backdrop-blur-xs z-10">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-amber-500 text-stone-950 flex items-center justify-center font-bold shrink-0">
              {authMode === 'login' ? (
                <LogIn className="w-5 h-5" />
              ) : authMode === 'register' ? (
                <UserPlus className="w-5 h-5" />
              ) : (
                <KeyRound className="w-5 h-5" />
              )}
            </div>
            <div>
              <h3 className="font-extrabold text-stone-900 text-base leading-tight">
                {authMode === 'login'
                  ? 'Iniciar Sesión'
                  : authMode === 'register'
                  ? 'Crear Cuenta Nueva'
                  : 'Recuperar Contraseña'}
              </h3>
              <p className="text-[11px] text-stone-500">
                {authMode === 'login'
                  ? 'Autenticación protegida con CAPTCHA y límite de intentos'
                  : authMode === 'register'
                  ? 'Contraseña evaluada y encriptada con NestJS'
                  : 'Restablece tu acceso de forma segura'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setIsAuthModalOpen(false)}
            className="p-1.5 rounded-xl hover:bg-stone-100 text-stone-400 hover:text-stone-700 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Selector de modo */}
        <div className="px-4 sm:px-5 pt-3">
          <div className="grid grid-cols-3 p-1 bg-stone-100 rounded-2xl text-[11px] font-bold text-stone-600 gap-1">
            <button
              type="button"
              onClick={() => handleModeSwitch('login')}
              className={`py-2 rounded-xl transition-all flex items-center justify-center gap-1 ${
                authMode === 'login' ? 'bg-white text-stone-900 shadow-xs' : 'hover:text-stone-900'
              }`}
            >
              <LogIn className="w-3.5 h-3.5" />
              <span>Ingresar</span>
            </button>

            <button
              type="button"
              onClick={() => handleModeSwitch('register')}
              className={`py-2 rounded-xl transition-all flex items-center justify-center gap-1 ${
                authMode === 'register'
                  ? 'bg-amber-500 text-stone-950 shadow-xs'
                  : 'hover:text-stone-900'
              }`}
            >
              <UserPlus className="w-3.5 h-3.5" />
              <span>Registrarse</span>
            </button>

            <button
              type="button"
              onClick={() => handleModeSwitch('forgot')}
              className={`py-2 rounded-xl transition-all flex items-center justify-center gap-1 ${
                authMode === 'forgot'
                  ? 'bg-stone-900 text-white shadow-xs'
                  : 'hover:text-stone-900'
              }`}
            >
              <HelpCircle className="w-3.5 h-3.5" />
              <span>Recuperar</span>
            </button>
          </div>
        </div>

        {/* MODO: INICIAR SESIÓN */}
        {authMode === 'login' && (
          <div className="p-4 sm:p-6 space-y-4">
            {lockSeconds > 0 && (
              <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-900 text-xs space-y-1">
                <div className="font-extrabold flex items-center gap-1.5 text-rose-700">
                  <Timer className="w-4 h-4 shrink-0" />
                  <span>Cuenta bloqueada temporalmente (3 intentos fallidos)</span>
                </div>
                <p className="text-[11px] text-rose-700">
                  Por seguridad, podrás volver a intentar iniciar sesión en{' '}
                  <strong className="font-mono text-sm">{lockSeconds}s</strong>.
                </p>
              </div>
            )}

            <form onSubmit={handleLoginSubmit} className="space-y-3.5 text-xs">
              <div>
                <label className="font-bold text-stone-700 block mb-1">
                  Correo Electrónico o Celular *:
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    required
                    autoFocus
                    disabled={lockSeconds > 0}
                    value={loginIdentifier}
                    onChange={(e) => setLoginIdentifier(e.target.value)}
                    placeholder="tu-correo@ejemplo.com o +591 72044912"
                    className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-stone-200 bg-stone-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500/20 font-medium disabled:opacity-60"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="font-bold text-stone-700">Contraseña *:</label>
                  <button
                    type="button"
                    onClick={() => handleModeSwitch('forgot')}
                    className="text-[11px] font-bold text-amber-700 hover:underline"
                  >
                    ¿Olvidaste tu contraseña?
                  </button>
                </div>
                <div className="relative">
                  <Lock className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type={showLoginPassword ? 'text' : 'password'}
                    required
                    disabled={lockSeconds > 0}
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    placeholder="Ingresa tu contraseña"
                    className="w-full pl-9 pr-10 py-2.5 rounded-xl border border-stone-200 bg-stone-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500/20 font-medium disabled:opacity-60"
                  />
                  <button
                    type="button"
                    onClick={() => setShowLoginPassword(!showLoginPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-600 p-1"
                  >
                    {showLoginPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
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

              {remainingAttempts !== null && remainingAttempts > 0 && lockSeconds === 0 && (
                <div className="p-2.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-[11px] font-semibold flex items-center gap-1.5">
                  <ShieldAlert className="w-4 h-4 shrink-0 text-amber-700" />
                  <span>
                    Atención: te quedan <strong>{remainingAttempts}</strong>{' '}
                    {remainingAttempts === 1 ? 'intento' : 'intentos'} antes del bloqueo temporal.
                  </span>
                </div>
              )}

              {loginError && (
                <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-[11px] font-semibold flex items-center gap-1.5">
                  <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
                  <span>{loginError}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={loginLoading || lockSeconds > 0}
                className="w-full py-2.5 rounded-xl bg-stone-900 hover:bg-stone-800 disabled:bg-stone-400 text-white font-bold text-xs shadow-md transition-all active:scale-[0.98] flex items-center justify-center gap-2"
              >
                <span>
                  {loginLoading
                    ? 'Verificando...'
                    : lockSeconds > 0
                    ? `Bloqueado (${lockSeconds}s)`
                    : 'Entrar a Mi Cuenta'}
                </span>
                <ArrowRight className="w-4 h-4 text-amber-400" />
              </button>
            </form>
          </div>
        )}

        {/* MODO: CREAR CUENTA NUEVA */}
        {authMode === 'register' && (
          <div className="p-4 sm:p-6 space-y-4">
            <div className="bg-amber-50 border border-amber-200 rounded-2xl p-3 flex items-start gap-2.5 text-xs text-amber-950">
              <CheckCircle2 className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
              <div>
                <strong>Cuenta única y contraseña encriptada</strong>
                <p className="text-[11px] text-amber-800 leading-tight mt-0.5">
                  Solo 1 cuenta por correo o teléfono. Validamos tu clave como Débil, Intermedio o Fuerte y la guardamos encriptada.
                </p>
              </div>
            </div>

            <form onSubmit={handleRegisterSubmit} className="space-y-3.5 text-xs">
              <div>
                <label className="font-bold text-stone-700 block mb-1">¿Cómo vas a comprar? *</label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setRegAccountType('hogar')}
                    className={`p-2.5 rounded-xl border text-left font-semibold flex items-center gap-2 ${
                      regAccountType === 'hogar'
                        ? 'border-amber-500 bg-amber-50 text-amber-950 shadow-xs'
                        : 'border-stone-200 text-stone-600 hover:bg-stone-50'
                    }`}
                  >
                    <Home className="w-4 h-4 text-emerald-600 shrink-0" />
                    <div>
                      <div className="text-xs font-bold">Hogar</div>
                      <div className="text-[10px] text-stone-500 font-normal">Consumo familiar</div>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setRegAccountType('mayorista_negocio')}
                    className={`p-2.5 rounded-xl border text-left font-semibold flex items-center gap-2 ${
                      regAccountType === 'mayorista_negocio'
                        ? 'border-amber-500 bg-amber-50 text-amber-950 shadow-xs'
                        : 'border-stone-200 text-stone-600 hover:bg-stone-50'
                    }`}
                  >
                    <Building2 className="w-4 h-4 text-amber-600 shrink-0" />
                    <div>
                      <div className="text-xs font-bold">Mayorista B2B</div>
                      <div className="text-[10px] text-stone-500 font-normal">Cajas con descuento</div>
                    </div>
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-stone-700 block mb-1">Nombre Completo *:</label>
                  <div className="relative">
                    <User className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      required
                      minLength={3}
                      value={regName}
                      onChange={(e) => setRegName(e.target.value)}
                      placeholder="Ej. Juan Pérez"
                      className="w-full pl-9 pr-3 py-2 rounded-xl border border-stone-200 bg-stone-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500/20"
                    />
                  </div>
                </div>

                <div>
                  <label className="font-bold text-stone-700 block mb-1">Celular / WhatsApp *:</label>
                  <div className="relative">
                    <Phone className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="tel"
                      required
                      value={regPhone}
                      onChange={(e) => setRegPhone(e.target.value)}
                      placeholder="+591 76543210"
                      className="w-full pl-9 pr-3 py-2 rounded-xl border border-stone-200 bg-stone-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500/20 font-medium"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="font-bold text-stone-700 block mb-1">Correo Electrónico *:</label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    required
                    value={regEmail}
                    onChange={(e) => setRegEmail(e.target.value)}
                    placeholder="tu-correo@ejemplo.com"
                    className="w-full pl-9 pr-3 py-2 rounded-xl border border-stone-200 bg-stone-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500/20 font-medium"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-stone-700 block mb-1">Contraseña *:</label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type={showRegPassword ? 'text' : 'password'}
                      required
                      minLength={8}
                      value={regPassword}
                      onChange={(e) => setRegPassword(e.target.value)}
                      placeholder="Mínimo 8 caracteres"
                      className="w-full pl-9 pr-8 py-2 rounded-xl border border-stone-200 bg-stone-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500/20"
                    />
                    <button
                      type="button"
                      onClick={() => setShowRegPassword(!showRegPassword)}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-600"
                    >
                      {showRegPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>

                <div>
                  <label className="font-bold text-stone-700 block mb-1">Repetir Contraseña *:</label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type={showRegPassword ? 'text' : 'password'}
                      required
                      minLength={8}
                      value={regConfirmPassword}
                      onChange={(e) => setRegConfirmPassword(e.target.value)}
                      placeholder="Confirma tu clave"
                      className="w-full pl-9 pr-3 py-2 rounded-xl border border-stone-200 bg-stone-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500/20"
                    />
                  </div>
                </div>
              </div>

              <PasswordStrengthMeter password={regPassword} />

              {/* Pregunta de Seguridad para recuperación */}
              <div className="p-3 rounded-2xl bg-stone-50 border border-stone-200 space-y-2">
                <span className="font-bold text-stone-800 block">
                  Recuperación de Cuenta (Pregunta de Seguridad) *
                </span>
                <select
                  value={regSecurityQuestion}
                  onChange={(e) => setRegSecurityQuestion(e.target.value)}
                  className="w-full p-2 rounded-xl border border-stone-200 bg-white font-medium"
                >
                  {SECURITY_QUESTIONS.map((q) => (
                    <option key={q} value={q}>
                      {q}
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  required
                  minLength={2}
                  value={regSecurityAnswer}
                  onChange={(e) => setRegSecurityAnswer(e.target.value)}
                  placeholder="Tu respuesta secreta (se guarda encriptada)"
                  className="w-full px-3 py-2 rounded-xl border border-stone-200 bg-white focus:outline-none focus:ring-2 focus:ring-amber-500/20"
                />
              </div>

              {regAccountType === 'mayorista_negocio' && (
                <div className="p-3 bg-amber-50/60 rounded-2xl border border-amber-200 space-y-2">
                  <span className="font-extrabold text-amber-900 text-xs block">
                    Datos del Comercio / Negocio B2B:
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <div>
                      <label className="text-[10px] text-stone-500 font-semibold block">
                        Nombre del Negocio *:
                      </label>
                      <input
                        type="text"
                        required
                        value={regBusinessName}
                        onChange={(e) => setRegBusinessName(e.target.value)}
                        placeholder="Ej. Panadería San Juan"
                        className="w-full p-2 rounded-xl border border-amber-300 bg-white"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] text-stone-500 font-semibold block">
                        NIT o RUC:
                      </label>
                      <input
                        type="text"
                        value={regTaxId}
                        onChange={(e) => setRegTaxId(e.target.value)}
                        placeholder="Ej. NIT: 102948202"
                        className="w-full p-2 rounded-xl border border-amber-300 bg-white"
                      />
                    </div>
                  </div>
                </div>
              )}

              <div>
                <label className="font-bold text-stone-700 block mb-1">Dirección:</label>
                <input
                  type="text"
                  value={regStreet}
                  onChange={(e) => setRegStreet(e.target.value)}
                  placeholder="Ej. Av. América #450"
                  className="w-full p-2.5 rounded-xl border border-stone-200 bg-stone-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500/20"
                />
              </div>

              <CaptchaBox
                captchaId={captchaId}
                captchaCode={captchaCode}
                onChallengeChange={setCaptchaId}
                onCodeChange={setCaptchaCode}
                refreshTrigger={captchaRefreshTrigger}
              />

              {regError && (
                <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-[11px] font-semibold flex items-center gap-1.5">
                  <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
                  <span>{regError}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={regLoading}
                className="w-full py-2.5 rounded-xl bg-amber-600 hover:bg-amber-700 disabled:bg-stone-400 text-white font-bold text-xs shadow-md transition-all active:scale-[0.98] flex items-center justify-center gap-2"
              >
                <span>{regLoading ? 'Creando cuenta...' : 'Crear Cuenta y Comenzar'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          </div>
        )}

        {/* MODO: RECUPERAR CONTRASEÑA */}
        {authMode === 'forgot' && (
          <div className="p-4 sm:p-6 space-y-4 text-xs">
            {forgotStep === 'request' && (
              <form onSubmit={handleForgotRequest} className="space-y-3.5">
                <div className="p-3 rounded-2xl bg-stone-50 border border-stone-200 text-stone-700 leading-relaxed">
                  Ingresa el correo electrónico de tu cuenta. Podrás recuperar tu acceso respondiendo tu{' '}
                  <strong>pregunta de seguridad</strong> registrada o mediante un{' '}
                  <strong>código OTP emitido por administración</strong>.
                </div>

                <div>
                  <label className="font-bold text-stone-700 block mb-1">
                    Correo Electrónico Registrado *:
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="email"
                      required
                      autoFocus
                      value={forgotEmail}
                      onChange={(e) => setForgotEmail(e.target.value)}
                      placeholder="tu-correo@ejemplo.com"
                      className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-stone-200 bg-stone-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500/20"
                    />
                  </div>
                </div>

                <CaptchaBox
                  captchaId={captchaId}
                  captchaCode={captchaCode}
                  onChallengeChange={setCaptchaId}
                  onCodeChange={setCaptchaCode}
                  refreshTrigger={captchaRefreshTrigger}
                />

                {forgotError && (
                  <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-[11px] font-semibold flex items-center gap-1.5">
                    <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
                    <span>{forgotError}</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={forgotLoading}
                  className="w-full py-2.5 rounded-xl bg-stone-900 hover:bg-stone-800 text-white font-bold flex items-center justify-center gap-2"
                >
                  <span>{forgotLoading ? 'Validando...' : 'Continuar Recuperación'}</span>
                  <ArrowRight className="w-4 h-4 text-amber-400" />
                </button>
              </form>
            )}

            {forgotStep === 'verify' && (
              <form onSubmit={handleResetPassword} className="space-y-3.5">
                {forgotInfo && (
                  <div className="p-3 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 text-[11px]">
                    {forgotInfo}
                  </div>
                )}

                {hasSecurityQuestion && (
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setVerificationMethod('security_answer');
                        setVerificationValue('');
                      }}
                      className={`p-2 rounded-xl border font-bold text-[11px] ${
                        verificationMethod === 'security_answer'
                          ? 'bg-amber-50 border-amber-500 text-amber-900'
                          : 'border-stone-200 text-stone-600'
                      }`}
                    >
                      Pregunta Secreta
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setVerificationMethod('otp');
                        setVerificationValue('');
                      }}
                      className={`p-2 rounded-xl border font-bold text-[11px] ${
                        verificationMethod === 'otp'
                          ? 'bg-amber-50 border-amber-500 text-amber-900'
                          : 'border-stone-200 text-stone-600'
                      }`}
                    >
                      Código OTP (Admin)
                    </button>
                  </div>
                )}

                <div>
                  <label className="font-bold text-stone-700 block mb-1">
                    {verificationMethod === 'security_answer'
                      ? recoveryQuestion || 'Respuesta a tu pregunta de seguridad:'
                      : 'Código OTP de 6 dígitos (solicitado a Administración):'}
                  </label>
                  <input
                    type="text"
                    required
                    value={verificationValue}
                    onChange={(e) => setVerificationValue(e.target.value)}
                    placeholder={
                      verificationMethod === 'security_answer'
                        ? 'Escribe tu respuesta secreta'
                        : 'Ej. 482910'
                    }
                    className="w-full px-3 py-2.5 rounded-xl border border-stone-200 bg-stone-50 focus:bg-white font-medium"
                  />
                </div>

                <div>
                  <label className="font-bold text-stone-700 block mb-1">Nueva Contraseña *:</label>
                  <input
                    type="password"
                    required
                    minLength={8}
                    value={newRecoveryPassword}
                    onChange={(e) => setNewRecoveryPassword(e.target.value)}
                    placeholder="Mínimo 8 caracteres (Intermedio o Fuerte)"
                    className="w-full px-3 py-2.5 rounded-xl border border-stone-200 bg-stone-50 focus:bg-white"
                  />
                </div>

                <PasswordStrengthMeter password={newRecoveryPassword} />

                <div>
                  <label className="font-bold text-stone-700 block mb-1">Confirmar Nueva Contraseña *:</label>
                  <input
                    type="password"
                    required
                    minLength={8}
                    value={confirmRecoveryPassword}
                    onChange={(e) => setConfirmRecoveryPassword(e.target.value)}
                    placeholder="Repite tu nueva contraseña"
                    className="w-full px-3 py-2.5 rounded-xl border border-stone-200 bg-stone-50 focus:bg-white"
                  />
                </div>

                {forgotError && (
                  <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-[11px] font-semibold flex items-center gap-1.5">
                    <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
                    <span>{forgotError}</span>
                  </div>
                )}

                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setForgotStep('request')}
                    className="px-4 py-2.5 rounded-xl border border-stone-200 font-semibold text-stone-600"
                  >
                    Atrás
                  </button>
                  <button
                    type="submit"
                    disabled={forgotLoading}
                    className="flex-1 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-bold"
                  >
                    {forgotLoading ? 'Guardando...' : 'Restablecer Contraseña'}
                  </button>
                </div>
              </form>
            )}

            {forgotStep === 'done' && (
              <div className="text-center space-y-4 py-3">
                <div className="w-14 h-14 bg-emerald-100 text-emerald-700 rounded-2xl flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <div className="space-y-1">
                  <h4 className="font-extrabold text-stone-900 text-base">
                    Contraseña Restablecida
                  </h4>
                  <p className="text-stone-600">{forgotInfo}</p>
                </div>
                <button
                  type="button"
                  onClick={() => handleModeSwitch('login')}
                  className="w-full py-2.5 rounded-xl bg-stone-900 hover:bg-stone-800 text-white font-bold"
                >
                  Ir a Iniciar Sesión
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
