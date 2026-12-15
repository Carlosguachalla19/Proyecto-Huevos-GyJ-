import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import {
  PasswordStrengthMeter,
  evaluateLocalPasswordStrength,
} from './PasswordStrengthMeter';
import { KeyRound, X, ShieldCheck, Eye, EyeOff, AlertCircle } from 'lucide-react';

export const ChangeAdminPinModal: React.FC = () => {
  const {
    isChangePinModalOpen,
    setIsChangePinModalOpen,
    changePassword,
    currentUser,
  } = useApp();

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPasswords, setShowPasswords] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  if (!isChangePinModalOpen) return null;

  const handleClose = () => {
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
    setErrorMessage(null);
    setSuccessMessage(null);
    setIsChangePinModalOpen(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);

    const strength = evaluateLocalPasswordStrength(newPassword);
    if (!strength.isAcceptable) {
      setErrorMessage('La nueva contraseña es Débil. Debe alcanzar al menos nivel Intermedio.');
      return;
    }

    if (newPassword !== confirmPassword) {
      setErrorMessage('La confirmación no coincide con la nueva contraseña.');
      return;
    }

    setLoading(true);
    try {
      await changePassword(currentPassword, newPassword);
      setSuccessMessage('¡Contraseña actualizada y encriptada correctamente!');
      setTimeout(() => {
        handleClose();
      }, 1200);
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : 'No se pudo actualizar la contraseña.',
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs"
      onClick={handleClose}
    >
      <div
        className="bg-white rounded-3xl max-w-md w-full shadow-2xl border border-stone-200 p-6 space-y-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-stone-100 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-amber-500 text-stone-950 flex items-center justify-center shadow-xs">
              <KeyRound className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-extrabold text-stone-900 text-base leading-tight">
                Cambiar Contraseña
              </h3>
              <p className="text-[11px] text-stone-500">
                {currentUser?.role === 'admin'
                  ? 'Clave de cuenta administrativa'
                  : 'Actualiza tu clave personal'}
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

        <form onSubmit={handleSubmit} className="space-y-3.5 text-xs">
          <div>
            <label className="block font-bold text-stone-700 mb-1">
              Contraseña Actual *:
            </label>
            <input
              type={showPasswords ? 'text' : 'password'}
              required
              autoFocus
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              placeholder="Ingresa tu contraseña actual"
              className="w-full p-2.5 rounded-xl bg-stone-50 border border-stone-200 text-stone-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500/20"
            />
          </div>

          <div>
            <label className="block font-bold text-stone-700 mb-1">
              Nueva Contraseña (Intermedio o Fuerte) *:
            </label>
            <input
              type={showPasswords ? 'text' : 'password'}
              required
              minLength={8}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="Mínimo 8 caracteres, mayúsculas y números"
              className="w-full p-2.5 rounded-xl bg-stone-50 border border-stone-200 text-stone-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500/20"
            />
          </div>

          <PasswordStrengthMeter password={newPassword} />

          <div>
            <label className="block font-bold text-stone-700 mb-1">
              Confirmar Nueva Contraseña *:
            </label>
            <input
              type={showPasswords ? 'text' : 'password'}
              required
              minLength={8}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Repite la nueva contraseña"
              className="w-full p-2.5 rounded-xl bg-stone-50 border border-stone-200 text-stone-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500/20"
            />
          </div>

          <div className="flex items-center justify-between text-[11px] text-stone-500 pt-0.5">
            <button
              type="button"
              onClick={() => setShowPasswords(!showPasswords)}
              className="flex items-center gap-1.5 hover:text-stone-800"
            >
              {showPasswords ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
              <span>{showPasswords ? 'Ocultar contraseñas' : 'Ver contraseñas'}</span>
            </button>
          </div>

          {errorMessage && (
            <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-[11px] font-semibold flex items-center gap-1.5">
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
              <span>{errorMessage}</span>
            </div>
          )}

          {successMessage && (
            <div className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-[11px] font-bold flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>{successMessage}</span>
            </div>
          )}

          <div className="space-y-2 pt-2 border-t border-stone-100">
            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 px-4 rounded-xl bg-amber-600 hover:bg-amber-700 disabled:bg-stone-400 text-white font-bold text-xs shadow-xs transition-all"
            >
              {loading ? 'Actualizando...' : 'Guardar Nueva Contraseña'}
            </button>

            <button
              type="button"
              onClick={handleClose}
              className="w-full py-1.5 text-center text-xs font-semibold text-stone-500 hover:text-stone-800"
            >
              Cancelar
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
