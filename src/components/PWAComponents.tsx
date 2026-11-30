import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Cookie, Download, Share, Smartphone, WifiOff, X } from 'lucide-react';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

export function usePWAInstall() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalled, setIsInstalled] = useState(false);
  const [isIOS, setIsIOS] = useState(false);

  useEffect(() => {
    const standalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as Navigator & { standalone?: boolean }).standalone === true;
    setIsInstalled(standalone);

    const ua = window.navigator.userAgent;
    const isAppleMobile =
      /iPad|iPhone|iPod/.test(ua) ||
      (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    setIsIOS(isAppleMobile && !standalone);

    const handleBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };
    const handleAppInstalled = () => {
      setIsInstalled(true);
      setDeferredPrompt(null);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstall);
    window.addEventListener('appinstalled', handleAppInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstall);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, []);

  const promptInstall = async () => {
    if (!deferredPrompt) return false;
    await deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    setDeferredPrompt(null);
    return outcome === 'accepted';
  };

  return {
    canInstall: !isInstalled && (Boolean(deferredPrompt) || isIOS),
    isInstalled,
    isIOS,
    hasNativePrompt: Boolean(deferredPrompt),
    promptInstall,
  };
}

export function PWAInstallButton() {
  const { canInstall, isIOS, hasNativePrompt, promptInstall } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (!canInstall) return null;

  const handleClick = async () => {
    if (hasNativePrompt) {
      await promptInstall();
    } else if (isIOS) {
      setShowIOSGuide(true);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-[#E2E7F0] bg-white hover:bg-[#F1F4F9] text-xs font-semibold text-[#0D1627]"
        title="Installer Socialeg sur votre appareil (accès hors-ligne)"
      >
        <Download className="w-3.5 h-3.5 text-[#2A4DD0]" />
        <span className="hidden xl:inline">Installer l’app</span>
      </button>

      {showIOSGuide && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 modal-backdrop-enter"
          onClick={() => setShowIOSGuide(false)}
        >
          <div
            className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl modal-sheet-enter"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2 font-semibold text-[#0D1627]">
                <Smartphone className="w-5 h-5 text-[#2A4DD0]" />
                <span>Installer Socialeg sur iOS</span>
              </div>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="p-1 rounded-lg hover:bg-[#F1F4F9]"
                aria-label="Fermer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-sm text-[#474C5B] mb-4">
              Ajoutez Socialeg à votre écran d’accueil pour consulter vos codes hors connexion :
            </p>
            <ol className="space-y-2.5 text-sm text-[#111729] list-decimal pl-5 mb-5">
              <li>
                Appuyez sur le bouton <Share className="inline w-4 h-4 mx-1 text-[#2A4DD0]" /> <strong>Partager</strong> dans la barre Safari.
              </li>
              <li>
                Faites défiler et sélectionnez <strong>« Sur l’écran d’accueil »</strong>.
              </li>
              <li>
                Appuyez sur <strong>Ajouter</strong> en haut à droite.
              </li>
            </ol>
            <button
              type="button"
              onClick={() => setShowIOSGuide(false)}
              className="g-btn-primary w-full py-2.5 text-sm font-semibold"
            >
              Compris
            </button>
          </div>
        </div>
      )}
    </>
  );
}

export function OfflineIndicator() {
  const [isOnline, setIsOnline] = useState(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );

  useEffect(() => {
    const onOnline = () => setIsOnline(true);
    const onOffline = () => setIsOnline(false);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  if (isOnline) return null;

  return (
    <div className="fixed bottom-4 left-4 z-50 flex items-center gap-2.5 rounded-xl bg-[#0D1627] text-white px-4 py-2.5 text-xs font-medium shadow-lg">
      <WifiOff className="w-4 h-4 text-[#E9A23B]" />
      <span>Mode hors-ligne actif — Vos textes enregistrés et les codes en cache restent lisibles.</span>
    </div>
  );
}

const CONSENT_KEY = 'socialeg_privacy_consent_v1';

export interface CookieConsentState {
  essential: true;
  preferences: boolean;
  analytics: boolean;
  decidedAt: string;
}

export function getSavedCookieConsent(): CookieConsentState | null {
  try {
    const raw = localStorage.getItem(CONSENT_KEY);
    return raw ? (JSON.parse(raw) as CookieConsentState) : null;
  } catch {
    return null;
  }
}

export function saveCookieConsent(consent: Omit<CookieConsentState, 'decidedAt'>) {
  try {
    localStorage.setItem(
      CONSENT_KEY,
      JSON.stringify({ ...consent, essential: true, decidedAt: new Date().toISOString() })
    );
  } catch {
    // ignore storage errors
  }
}

export function PrivacyConsentBanner() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!getSavedCookieConsent()) {
      setVisible(true);
    }
  }, []);

  if (!visible) return null;

  const acceptAll = () => {
    saveCookieConsent({ essential: true, preferences: true, analytics: true });
    setVisible(false);
  };

  const essentialOnly = () => {
    saveCookieConsent({ essential: true, preferences: true, analytics: false });
    setVisible(false);
  };

  return (
    <div
      className="fixed bottom-4 right-4 left-4 sm:left-auto sm:max-w-md z-40 rounded-2xl border border-[#E2E7F0] bg-white p-5 shadow-2xl no-print"
      role="dialog"
      aria-label="Gestion des cookies et de la confidentialité"
    >
      <div className="flex items-start gap-3">
        <div className="p-2 rounded-xl bg-[#E8EEF8] text-[#2A4DD0] shrink-0">
          <Cookie className="w-5 h-5" />
        </div>
        <div className="flex-1">
          <h4 className="text-sm font-semibold text-[#0D1627] mb-1">
            Respect de votre vie privée (RGPD / ARTCI)
          </h4>
          <p className="text-xs text-[#474C5B] leading-relaxed mb-3">
            Socialeg utilise des cookies essentiels pour l’authentification sécurisée et vos préférences de lecture (thème, taille de police, mode hors-ligne). Aucune donnée n’est revendue.
          </p>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={acceptAll}
              className="g-btn-primary px-3.5 py-1.5 text-xs font-semibold"
            >
              Tout accepter
            </button>
            <button
              type="button"
              onClick={essentialOnly}
              className="px-3 py-1.5 rounded-lg border border-[#E2E7F0] bg-[#F1F4F9] hover:bg-[#E6ECF5] text-xs font-medium text-[#111729]"
            >
              Essentiels uniquement
            </button>
            <Link
              to="/confidentialite"
              onClick={() => setVisible(false)}
              className="text-xs font-medium text-[#2A4DD0] hover:underline ml-1"
            >
              Personnaliser
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
