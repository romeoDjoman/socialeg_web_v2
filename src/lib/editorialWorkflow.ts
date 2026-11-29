import type { EditorialWorkflowStatus, UserRole } from '../types/legal';
import { normalizeText } from './searchEngine.ts';

export const ALLOWED_WORKFLOW_TRANSITIONS: Record<EditorialWorkflowStatus, EditorialWorkflowStatus[]> = {
  BROUILLON: ['IMPORTE', 'EN_VERIFICATION'],
  // Une extraction ou importation automatique ne doit JAMAIS passer directement à PUBLIE
  IMPORTE: ['EN_VERIFICATION', 'BROUILLON'],
  EN_VERIFICATION: ['VALIDE', 'BROUILLON'],
  VALIDE: ['PUBLIE', 'EN_VERIFICATION'],
  PUBLIE: ['ARCHIVE', 'EN_VERIFICATION'],
  ARCHIVE: ['EN_VERIFICATION'],
};

export interface RolePermissions {
  canCreateDraft: boolean;
  canImport: boolean;
  canSubmitForVerification: boolean;
  canValidate: boolean;
  canPublish: boolean;
  canArchive: boolean;
  canManageErrorReports: boolean;
}

export const ROLE_PERMISSIONS: Record<UserRole, RolePermissions> = {
  SUPER_ADMIN: {
    canCreateDraft: true,
    canImport: true,
    canSubmitForVerification: true,
    canValidate: true,
    canPublish: true,
    canArchive: true,
    canManageErrorReports: true,
  },
  ADMIN_DOCUMENTAIRE: {
    canCreateDraft: true,
    canImport: true,
    canSubmitForVerification: true,
    canValidate: true,
    canPublish: true,
    canArchive: true,
    canManageErrorReports: true,
  },
  JURISTE_VALIDATEUR: {
    canCreateDraft: true,
    canImport: false,
    canSubmitForVerification: true,
    canValidate: true,
    canPublish: false,
    canArchive: false,
    canManageErrorReports: true,
  },
  EDITEUR_JURIDIQUE: {
    canCreateDraft: true,
    canImport: true,
    canSubmitForVerification: true,
    canValidate: false,
    canPublish: false,
    canArchive: false,
    canManageErrorReports: true,
  },
  CONTRIBUTEUR: {
    canCreateDraft: true,
    canImport: true,
    canSubmitForVerification: false,
    canValidate: false,
    canPublish: false,
    canArchive: false,
    canManageErrorReports: false,
  },
  UTILISATEUR: {
    canCreateDraft: false,
    canImport: false,
    canSubmitForVerification: false,
    canValidate: false,
    canPublish: false,
    canArchive: false,
    canManageErrorReports: false,
  },
};

export function canTransitionWorkflow(
  from: EditorialWorkflowStatus,
  to: EditorialWorkflowStatus,
  role: UserRole
): { allowed: boolean; reason?: string } {
  const validTargets = ALLOWED_WORKFLOW_TRANSITIONS[from] || [];
  if (!validTargets.includes(to)) {
    return {
      allowed: false,
      reason: `Transition interdite de « ${from} » vers « ${to} ». Tout texte importé doit obligatoirement passer par une vérification et une validation juridique avant publication.`,
    };
  }

  const perms = ROLE_PERMISSIONS[role];
  if (to === 'EN_VERIFICATION' && !perms.canSubmitForVerification) {
    return { allowed: false, reason: 'Votre rôle ne permet pas de soumettre un texte en vérification.' };
  }
  if (to === 'VALIDE' && !perms.canValidate) {
    return { allowed: false, reason: 'Seul un Juriste validateur ou un Administrateur documentaire peut valider un texte.' };
  }
  if (to === 'PUBLIE' && !perms.canPublish) {
    return { allowed: false, reason: 'Seul un Administrateur documentaire ou Super-administrateur peut publier un texte validé.' };
  }
  if (to === 'ARCHIVE' && !perms.canArchive) {
    return { allowed: false, reason: 'Votre rôle ne permet pas d’archiver un document publié.' };
  }

  return { allowed: true };
}

export function detectPotentialDuplicates(
  candidate: { title: string; reference: string },
  existing: Array<{ id: string; title: string; reference: string }>
): Array<{ id: string; title: string; reference: string; reason: string }> {
  const normRef = normalizeText(candidate.reference);
  const normTitle = normalizeText(candidate.title);

  const matches: Array<{ id: string; title: string; reference: string; reason: string }> = [];
  for (const item of existing) {
    const itemRef = normalizeText(item.reference);
    const itemTitle = normalizeText(item.title);
    if (normRef && itemRef && (itemRef === normRef || itemRef.includes(normRef) || normRef.includes(itemRef))) {
      matches.push({ ...item, reason: 'Référence juridique identique ou très proche' });
    } else if (normTitle.length >= 12 && itemTitle === normTitle) {
      matches.push({ ...item, reason: 'Intitulé strictement identique' });
    }
  }
  return matches;
}
