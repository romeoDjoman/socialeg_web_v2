import type { AppNotification } from '../types/legal';

/**
 * Comptes administrateurs autorisés à voir et accéder au back-office Socialeg Studio :
 * Roméo (cra.djoman@gmail.com), Emmanuel (kottiaemmanuel@gmail.com) et Paul (kpaulamani@gmail.com).
 */
export const ADMIN_ALLOWED_EMAILS = new Set<string>([
  'cra.djoman@gmail.com',
  'kottiaemmanuel@gmail.com',
  'kpaulamani@gmail.com',
]);

export function isAuthorizedAdminUser(user?: { email?: string | null; isActive?: boolean } | null): boolean {
  if (!user?.email) return false;
  if (user.isActive === false) return false;
  return ADMIN_ALLOWED_EMAILS.has(user.email.trim().toLowerCase());
}

export interface NotificationCategoryMeta {
  key: AppNotification['category'];
  label: string;
  shortLabel: string;
  description: string;
  badgeClass: string;
}

export const NOTIFICATION_CATEGORY_META: Record<AppNotification['category'], NotificationCategoryMeta> = {
  ACTUALITE: {
    key: 'ACTUALITE',
    label: 'Actualités & réformes',
    shortLabel: 'Actualité',
    description: 'Nouveaux textes, décrets, arrêtés et alertes de veille sociale.',
    badgeClass: 'bg-primary-subtle text-brand-blue',
  },
  ANALYSE: {
    key: 'ANALYSE',
    label: 'Analyses & doctrine',
    shortLabel: 'Doctrine',
    description: 'Décryptages juridiques et commentaires d’experts en droit social.',
    badgeClass: 'bg-status-info-subtle text-status-info',
  },
  REVUE: {
    key: 'REVUE',
    label: 'Revues & éditions PDF',
    shortLabel: 'Revue',
    description: 'Parutions des magazines et revues trimestrielles Socialeg.',
    badgeClass: 'bg-status-warning-subtle text-status-warning',
  },
  ABONNEMENT: {
    key: 'ABONNEMENT',
    label: 'Abonnement & compte',
    shortLabel: 'Abonnement',
    description: 'Activations Socialeg Pro, renouvellements et rendez-vous experts.',
    badgeClass: 'bg-status-success-subtle text-status-success',
  },
  SYSTEME: {
    key: 'SYSTEME',
    label: 'Plateforme & outils RH',
    shortLabel: 'Système',
    description: 'Mises à jour de barèmes, simulateurs RH et informations compte.',
    badgeClass: 'bg-surface-secondary text-foreground',
  },
};

export const ALL_NOTIFICATION_CATEGORIES: AppNotification['category'][] = [
  'ACTUALITE',
  'ANALYSE',
  'REVUE',
  'ABONNEMENT',
  'SYSTEME',
];

export function formatRelativeFrenchDate(isoDate: string): string {
  const ts = Date.parse(isoDate);
  if (Number.isNaN(ts)) return '';
  const diffSec = Math.max(0, Math.floor((Date.now() - ts) / 1000));

  if (diffSec < 60) return 'À l’instant';
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `Il y a ${diffMin} min`;
  const diffHours = Math.floor(diffMin / 60);
  if (diffHours < 24) return `Il y a ${diffHours} h`;
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays === 1) return 'Hier';
  if (diffDays < 7) return `Il y a ${diffDays} j`;

  return new Date(ts).toLocaleDateString('fr-FR', {
    day: 'numeric',
    month: 'short',
    year: new Date(ts).getFullYear() === new Date().getFullYear() ? undefined : 'numeric',
  });
}
