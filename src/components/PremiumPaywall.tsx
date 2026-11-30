import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Crown, Lock, ShieldCheck } from 'lucide-react';
import { useApp } from '../context/AppContext';

interface PremiumPaywallProps {
  title?: string;
  description?: string;
  contentKind?: string;
  compact?: boolean;
}

export function PremiumPaywall({
  title = 'Poursuivez votre lecture avec Socialeg Pro',
  description = 'Les codes fondamentaux (Code du travail et Code de prévoyance sociale) restent en accès libre intégral. L’abonnement Socialeg Pro débloque l’intégralité de la doctrine, des textes spécialisés, des revues PDF et des exports officiels.',
  contentKind = 'Contenu Socialeg Pro',
  compact = false,
}: PremiumPaywallProps) {
  const { user } = useApp();

  return (
    <div
      className={`rounded-2xl border border-[#2A4DD0]/20 bg-gradient-to-br from-[#F8FAFF] via-white to-[#EEF3FF] ${
        compact ? 'p-5' : 'p-6 sm:p-8'
      } shadow-sm`}
    >
      <div className="flex flex-wrap items-center gap-2 mb-3">
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#0D1627] text-white text-xs font-semibold">
          <Crown className="w-3.5 h-3.5 text-[#E9A23B]" />
          {contentKind}
        </span>
        <span className="inline-flex items-center gap-1 text-xs font-medium text-[#2A4DD0]">
          <Lock className="w-3.5 h-3.5" />
          Aperçu gratuit atteint
        </span>
      </div>

      <h3 className={`font-semibold text-[#0D1627] ${compact ? 'text-lg' : 'text-xl sm:text-2xl'} mb-2`}>
        {title}
      </h3>
      <p className="text-sm text-[#474C5B] leading-relaxed max-w-2xl mb-5">{description}</p>

      {!compact && (
        <div className="grid sm:grid-cols-2 gap-2.5 mb-6 text-xs sm:text-sm text-[#111729]">
          <div className="flex items-start gap-2">
            <CheckCircle2 className="w-4 h-4 text-[#43946C] shrink-0 mt-0.5" />
            <span>Analyses doctrinales &amp; Revues PDF complètes</span>
          </div>
          <div className="flex items-start gap-2">
            <CheckCircle2 className="w-4 h-4 text-[#43946C] shrink-0 mt-0.5" />
            <span>44 lois/décrets, 106 articles CCI 1977 &amp; 98 fiches pratiques</span>
          </div>
          <div className="flex items-start gap-2">
            <CheckCircle2 className="w-4 h-4 text-[#43946C] shrink-0 mt-0.5" />
            <span>Exports officiels PDF &amp; Word (.docx) illimités</span>
          </div>
          <div className="flex items-start gap-2">
            <CheckCircle2 className="w-4 h-4 text-[#43946C] shrink-0 mt-0.5" />
            <span>Paiement local CinetPay (Mobile Money) ou Stripe international</span>
          </div>
        </div>
      )}

      <div className="flex flex-wrap items-center gap-3">
        <Link
          to="/abonnements"
          className="g-btn-primary inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold no-underline"
        >
          <span>Découvrir les abonnements (dès 5 000 FCFA/mois)</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
        {!user && (
          <Link
            to="/espace-personnel"
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg border border-[#E2E7F0] bg-white text-sm font-medium text-[#111729] hover:bg-[#F1F4F9] no-underline"
          >
            Déjà abonné ? Se connecter
          </Link>
        )}
      </div>

      <div className="mt-4 pt-3 border-t border-[#E2E7F0]/70 flex items-center gap-2 text-xs text-[#474C5B]">
        <ShieldCheck className="w-4 h-4 text-[#43946C] shrink-0" />
        <span>
          Abonnement sans engagement caché · Résiliable à tout moment depuis votre espace personnel.
        </span>
      </div>
    </div>
  );
}

export function ProBadge({ isPremium }: { isPremium?: boolean }) {
  if (!isPremium) {
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#E9F5EE] text-[#2B6E4F] text-[11px] font-semibold">
        Accès libre
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#0D1627] text-white text-[11px] font-semibold">
      <Crown className="w-3 h-3 text-[#E9A23B]" />
      Pro
    </span>
  );
}
