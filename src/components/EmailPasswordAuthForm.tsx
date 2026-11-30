import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Check,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  Mail,
  ShieldCheck,
  User,
  UserPlus,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { UserProfile } from '../types/legal';

interface EmailPasswordAuthFormProps {
  initialMode?: 'connexion' | 'inscription';
  allowRegistration?: boolean;
  onModeChange?: (mode: 'connexion' | 'inscription') => void;
  onAuthenticated?: () => void;
  contextLabel?: 'public' | 'admin';
}

function getPasswordChecks(password: string) {
  return {
    minLength: password.length >= 8,
    hasLetter: /[A-Za-zÀ-ÖØ-öø-ÿ]/.test(password),
    hasDigit: /\d/.test(password),
  };
}

export function EmailPasswordAuthForm({
  initialMode = 'connexion',
  allowRegistration = true,
  onModeChange,
  onAuthenticated,
  contextLabel = 'public',
}: EmailPasswordAuthFormProps) {
  const {
    signInWithGoogle,
    signInWithPassword,
    registerWithPassword,
    checkEmailSetupStatus,
    setupFirstPassword,
    authError,
  } = useApp();

  const [mode, setMode] = useState<'connexion' | 'inscription'>(
    allowRegistration ? initialMode : 'connexion'
  );
  const [setupFlow, setSetupFlow] = useState<{
    email: string;
    suggestedName: string;
  } | null>(null);

  // Login fields
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showLoginPassword, setShowLoginPassword] = useState(false);

  // First-login password setup fields
  const [setupName, setSetupName] = useState('');
  const [setupPassword, setSetupPassword] = useState('');
  const [setupConfirm, setSetupConfirm] = useState('');
  const [showSetupPassword, setShowSetupPassword] = useState(false);

  // Registration fields
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regOrg, setRegOrg] = useState('');
  const [regProfileType, setRegProfileType] = useState<UserProfile['profileType']>('EMPLOYEUR_RH');
  const [regPassword, setRegPassword] = useState('');
  const [regConfirm, setRegConfirm] = useState('');
  const [showRegPassword, setShowRegPassword] = useState(false);

  const [checkingEmail, setCheckingEmail] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [googleSubmitting, setGoogleSubmitting] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);

  useEffect(() => {
    if (allowRegistration) {
      setMode(initialMode);
    }
  }, [initialMode, allowRegistration]);

  const switchMode = (next: 'connexion' | 'inscription') => {
    setMode(next);
    setSetupFlow(null);
    setLocalError(null);
    onModeChange?.(next);
  };

  const triggerSetupFlow = (email: string, suggestedName?: string) => {
    setSetupFlow({ email, suggestedName: suggestedName || '' });
    setSetupName(suggestedName || '');
    setSetupPassword('');
    setSetupConfirm('');
    setLocalError(null);
  };

  const handleLoginEmailBlur = async () => {
    const trimmed = loginEmail.trim().toLowerCase();
    if (!trimmed || !trimmed.includes('@') || !trimmed.includes('.')) return;
    setCheckingEmail(true);
    try {
      const check = await checkEmailSetupStatus(trimmed);
      if (check.requiresPasswordSetup) {
        triggerSetupFlow(check.email || trimmed, check.suggestedName);
      }
    } finally {
      setCheckingEmail(false);
    }
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError(null);
    const trimmedEmail = loginEmail.trim().toLowerCase();
    if (!trimmedEmail) {
      setLocalError('Veuillez saisir votre adresse courriel.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await signInWithPassword(trimmedEmail, loginPassword);
      if (res.requiresPasswordSetup) {
        triggerSetupFlow(res.email || trimmedEmail, res.suggestedName);
        return;
      }
      if (!res.ok) {
        setLocalError(res.error || 'Connexion impossible.');
        return;
      }
      onAuthenticated?.();
    } finally {
      setSubmitting(false);
    }
  };

  const handleSetupPasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!setupFlow) return;
    setLocalError(null);

    const checks = getPasswordChecks(setupPassword);
    if (!checks.minLength || !checks.hasLetter || !checks.hasDigit) {
      setLocalError('Votre mot de passe doit contenir au moins 8 caractères, une lettre et un chiffre.');
      return;
    }
    if (setupPassword !== setupConfirm) {
      setLocalError('Les deux mots de passe ne correspondent pas.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await setupFirstPassword({
        email: setupFlow.email,
        password: setupPassword,
        name: setupName.trim() || undefined,
      });
      if (!res.ok) {
        setLocalError(res.error || 'Impossible de définir votre mot de passe.');
        return;
      }
      onAuthenticated?.();
    } finally {
      setSubmitting(false);
    }
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError(null);

    if (regName.trim().length < 2) {
      setLocalError('Veuillez indiquer votre nom complet.');
      return;
    }
    const checks = getPasswordChecks(regPassword);
    if (!checks.minLength || !checks.hasLetter || !checks.hasDigit) {
      setLocalError('Votre mot de passe doit contenir au moins 8 caractères, une lettre et un chiffre.');
      return;
    }
    if (regPassword !== regConfirm) {
      setLocalError('Les deux mots de passe ne correspondent pas.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await registerWithPassword({
        name: regName.trim(),
        email: regEmail.trim().toLowerCase(),
        password: regPassword,
        organization: regOrg.trim() || undefined,
        profileType: regProfileType,
      });
      if (!res.ok) {
        setLocalError(res.error || 'Inscription impossible.');
        return;
      }
      onAuthenticated?.();
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogleAuth = async () => {
    setLocalError(null);
    setGoogleSubmitting(true);
    try {
      const res = await signInWithGoogle();
      if (!res.ok) {
        setLocalError(res.error || 'Connexion Google interrompue.');
        return;
      }
      onAuthenticated?.();
    } finally {
      setGoogleSubmitting(false);
    }
  };

  const renderStrengthChecklist = (password: string) => {
    const c = getPasswordChecks(password);
    const items = [
      { ok: c.minLength, label: '8 caractères min.' },
      { ok: c.hasLetter, label: '1 lettre' },
      { ok: c.hasDigit, label: '1 chiffre' },
    ];
    return (
      <div className="flex flex-wrap gap-x-4 gap-y-1 pt-1">
        {items.map((item) => (
          <span
            key={item.label}
            className={`inline-flex items-center gap-1 text-[11px] font-medium ${
              item.ok ? 'text-status-success' : 'text-muted-foreground'
            }`}
          >
            <Check className={`w-3 h-3 ${item.ok ? 'opacity-100' : 'opacity-35'}`} aria-hidden="true" />
            {item.label}
          </span>
        ))}
      </div>
    );
  };

  // ── FIRST-LOGIN PASSWORD CREATION FLOW (Pre-authorized accounts: Paul, Emmanuel, Roméo) ──
  if (setupFlow) {
    return (
      <div className="space-y-5">
        <div className="rounded-lg border border-primary/25 bg-primary-subtle/50 p-4 space-y-1.5">
          <div className="flex items-center gap-2 text-xs font-semibold text-primary">
            <ShieldCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Première connexion — Compte autorisé reconnu</span>
          </div>
          <p className="text-xs text-foreground/85 leading-relaxed">
            Bienvenue ! Votre adresse <strong className="text-foreground">{setupFlow.email}</strong> est pré-autorisée sur Socialeg. Créez votre mot de passe personnel pour activer votre accès.
          </p>
        </div>

        {(localError || authError) && (
          <p role="alert" className="text-xs text-status-danger bg-status-danger-subtle border border-status-danger/20 px-3.5 py-2.5 rounded-md">
            {localError || authError}
          </p>
        )}

        <form onSubmit={handleSetupPasswordSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label htmlFor="setup-name" className="block text-xs font-medium text-foreground">
              Nom complet
            </label>
            <div className="relative">
              <User className="w-4 h-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="setup-name"
                type="text"
                value={setupName}
                onChange={(e) => setSetupName(e.target.value)}
                placeholder="Votre nom complet"
                required
                minLength={2}
                maxLength={160}
                className="w-full pl-9 pr-3 py-2.5 text-sm bg-surface border border-border rounded-md focus:outline-none focus:border-primary"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="setup-password" className="block text-xs font-medium text-foreground">
              Choisissez votre mot de passe
            </label>
            <div className="relative">
              <KeyRound className="w-4 h-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="setup-password"
                type={showSetupPassword ? 'text' : 'password'}
                value={setupPassword}
                onChange={(e) => setSetupPassword(e.target.value)}
                placeholder="Minimum 8 caractères"
                autoComplete="new-password"
                autoFocus
                required
                className="w-full pl-9 pr-10 py-2.5 text-sm bg-surface border border-border rounded-md focus:outline-none focus:border-primary"
              />
              <button
                type="button"
                onClick={() => setShowSetupPassword((v) => !v)}
                aria-label={showSetupPassword ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-muted-foreground hover:text-foreground cursor-pointer"
              >
                {showSetupPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            {renderStrengthChecklist(setupPassword)}
          </div>

          <div className="space-y-1.5">
            <label htmlFor="setup-confirm" className="block text-xs font-medium text-foreground">
              Confirmer le mot de passe
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="setup-confirm"
                type={showSetupPassword ? 'text' : 'password'}
                value={setupConfirm}
                onChange={(e) => setSetupConfirm(e.target.value)}
                placeholder="Saisissez à nouveau votre mot de passe"
                autoComplete="new-password"
                required
                className="w-full pl-9 pr-3 py-2.5 text-sm bg-surface border border-border rounded-md focus:outline-none focus:border-primary"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-2.5 px-4 text-sm font-semibold bg-primary text-white rounded-md hover:bg-primary-hover disabled:opacity-60 flex items-center justify-center gap-2 cursor-pointer transition-colors"
          >
            <ShieldCheck className="w-4 h-4" aria-hidden="true" />
            <span>{submitting ? 'Activation en cours…' : 'Créer mon mot de passe et me connecter'}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setSetupFlow(null);
              setLocalError(null);
            }}
            className="w-full inline-flex items-center justify-center gap-1.5 text-xs text-muted-foreground hover:text-foreground py-1 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Utiliser une autre adresse courriel</span>
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {allowRegistration && (
        <div className="grid grid-cols-2 p-1 rounded-lg bg-surface-secondary border border-border-subtle">
          <button
            type="button"
            onClick={() => switchMode('connexion')}
            className={`py-2 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
              mode === 'connexion'
                ? 'bg-surface text-foreground shadow-xs'
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            Se connecter
          </button>
          <button
            type="button"
            onClick={() => switchMode('inscription')}
            className={`py-2 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
              mode === 'inscription'
                ? 'bg-surface text-foreground shadow-xs'
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            Créer un compte
          </button>
        </div>
      )}

      {(localError || authError) && (
        <p role="alert" className="text-xs text-status-danger bg-status-danger-subtle border border-status-danger/20 px-3.5 py-2.5 rounded-md">
          {localError || authError}
        </p>
      )}

      {mode === 'connexion' ? (
        <form onSubmit={handleLoginSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label htmlFor={`login-email-${contextLabel}`} className="block text-xs font-medium text-foreground">
              Adresse courriel
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id={`login-email-${contextLabel}`}
                type="email"
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                onBlur={handleLoginEmailBlur}
                placeholder="nom@organisation.ci"
                autoComplete="email"
                required
                className="w-full pl-9 pr-3 py-2.5 text-sm bg-surface border border-border rounded-md focus:outline-none focus:border-primary"
              />
            </div>
            {checkingEmail && (
              <p className="text-[11px] text-primary">Vérification de votre accès…</p>
            )}
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label htmlFor={`login-password-${contextLabel}`} className="block text-xs font-medium text-foreground">
                Mot de passe
              </label>
              <span className="text-[11px] text-muted-foreground">
                Première connexion autorisée ? Laissez vide et validez.
              </span>
            </div>
            <div className="relative">
              <Lock className="w-4 h-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id={`login-password-${contextLabel}`}
                type={showLoginPassword ? 'text' : 'password'}
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                placeholder="Votre mot de passe"
                autoComplete="current-password"
                className="w-full pl-9 pr-10 py-2.5 text-sm bg-surface border border-border rounded-md focus:outline-none focus:border-primary"
              />
              <button
                type="button"
                onClick={() => setShowLoginPassword((v) => !v)}
                aria-label={showLoginPassword ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-muted-foreground hover:text-foreground cursor-pointer"
              >
                {showLoginPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting || googleSubmitting}
            className="w-full py-2.5 px-4 text-sm font-semibold bg-primary text-white rounded-md hover:bg-primary-hover disabled:opacity-60 flex items-center justify-center gap-2 cursor-pointer transition-colors"
          >
            <KeyRound className="w-4 h-4" aria-hidden="true" />
            <span>{submitting ? 'Connexion en cours…' : 'Se connecter'}</span>
          </button>
        </form>
      ) : (
        <form onSubmit={handleRegisterSubmit} className="space-y-3.5">
          <div className="space-y-1.5">
            <label htmlFor="reg-name" className="block text-xs font-medium text-foreground">
              Nom complet
            </label>
            <div className="relative">
              <User className="w-4 h-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="reg-name"
                type="text"
                value={regName}
                onChange={(e) => setRegName(e.target.value)}
                placeholder="Ex. Awa Koné"
                autoComplete="name"
                required
                minLength={2}
                maxLength={160}
                className="w-full pl-9 pr-3 py-2.5 text-sm bg-surface border border-border rounded-md focus:outline-none focus:border-primary"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="reg-email" className="block text-xs font-medium text-foreground">
              Adresse courriel professionnelle ou personnelle
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="reg-email"
                type="email"
                value={regEmail}
                onChange={(e) => setRegEmail(e.target.value)}
                placeholder="nom@organisation.ci"
                autoComplete="email"
                required
                className="w-full pl-9 pr-3 py-2.5 text-sm bg-surface border border-border rounded-md focus:outline-none focus:border-primary"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label htmlFor="reg-profile" className="block text-xs font-medium text-foreground">
                Profil
              </label>
              <select
                id="reg-profile"
                value={regProfileType}
                onChange={(e) => setRegProfileType(e.target.value as UserProfile['profileType'])}
                className="w-full px-3 py-2.5 text-sm bg-surface border border-border rounded-md focus:outline-none focus:border-primary"
              >
                <option value="EMPLOYEUR_RH">Employeur / DRH</option>
                <option value="JURISTE_AVOCAT">Juriste / Avocat</option>
                <option value="SALARIE_ASSURE">Salarié / Assuré</option>
                <option value="ETUDIANT_CHERCHEUR">Étudiant / Chercheur</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="reg-org" className="block text-xs font-medium text-foreground">
                Organisation <span className="text-muted-foreground font-normal">(optionnel)</span>
              </label>
              <input
                id="reg-org"
                type="text"
                value={regOrg}
                onChange={(e) => setRegOrg(e.target.value)}
                placeholder="Entreprise ou cabinet"
                maxLength={200}
                className="w-full px-3 py-2.5 text-sm bg-surface border border-border rounded-md focus:outline-none focus:border-primary"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="reg-password" className="block text-xs font-medium text-foreground">
              Mot de passe
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="reg-password"
                type={showRegPassword ? 'text' : 'password'}
                value={regPassword}
                onChange={(e) => setRegPassword(e.target.value)}
                placeholder="Minimum 8 caractères"
                autoComplete="new-password"
                required
                className="w-full pl-9 pr-10 py-2.5 text-sm bg-surface border border-border rounded-md focus:outline-none focus:border-primary"
              />
              <button
                type="button"
                onClick={() => setShowRegPassword((v) => !v)}
                aria-label={showRegPassword ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-muted-foreground hover:text-foreground cursor-pointer"
              >
                {showRegPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            {renderStrengthChecklist(regPassword)}
          </div>

          <div className="space-y-1.5">
            <label htmlFor="reg-confirm" className="block text-xs font-medium text-foreground">
              Confirmer le mot de passe
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="reg-confirm"
                type={showRegPassword ? 'text' : 'password'}
                value={regConfirm}
                onChange={(e) => setRegConfirm(e.target.value)}
                placeholder="Confirmez votre mot de passe"
                autoComplete="new-password"
                required
                className="w-full pl-9 pr-3 py-2.5 text-sm bg-surface border border-border rounded-md focus:outline-none focus:border-primary"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting || googleSubmitting}
            className="w-full py-2.5 px-4 text-sm font-semibold bg-primary text-white rounded-md hover:bg-primary-hover disabled:opacity-60 flex items-center justify-center gap-2 cursor-pointer transition-colors"
          >
            <UserPlus className="w-4 h-4" aria-hidden="true" />
            <span>{submitting ? 'Création du compte…' : 'Créer mon compte Socialeg'}</span>
          </button>
        </form>
      )}

      <div className="relative flex items-center py-1">
        <div className="flex-grow border-t border-border-subtle" />
        <span className="shrink-0 mx-3 text-[11px] uppercase tracking-[0.1em] text-muted-foreground">
          ou
        </span>
        <div className="flex-grow border-t border-border-subtle" />
      </div>

      <button
        type="button"
        disabled={submitting || googleSubmitting}
        onClick={handleGoogleAuth}
        className="w-full py-2.5 px-4 text-sm font-medium bg-surface text-foreground border border-border rounded-md hover:bg-surface-secondary disabled:opacity-60 flex items-center justify-center gap-2.5 cursor-pointer transition-colors"
      >
        <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
          <path
            fill="#4285F4"
            d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z"
          />
          <path
            fill="#34A853"
            d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24z"
          />
          <path
            fill="#FBBC05"
            d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14z"
          />
          <path
            fill="#EA4335"
            d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96z"
          />
        </svg>
        <span>{googleSubmitting ? 'Connexion Google en cours…' : 'Continuer avec Google'}</span>
      </button>
    </div>
  );
}
