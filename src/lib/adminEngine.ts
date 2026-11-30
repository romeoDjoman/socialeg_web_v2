import type { UserRole } from '../types/legal';

export type AdminNavGroupId =
  | 'pilotage'
  | 'cms'
  | 'corpus'
  | 'editorial'
  | 'communaute'
  | 'abonnements'
  | 'gouvernance';

export type AdminResourceKey =
  | 'dashboard'
  | 'legal_codes'
  | 'code_articles'
  | 'legal_documents'
  | 'court_decisions'
  | 'collective_agreements'
  | 'international_instruments'
  | 'topic_dossiers'
  | 'news_articles'
  | 'practical_resources'
  | 'analyses'
  | 'magazines'
  | 'categories'
  | 'experts'
  | 'appointments'
  | 'subscriptions'
  | 'payments'
  | 'notifications'
  | 'glossary_entries'
  | 'official_sources'
  | 'error_reports'
  | 'contact_messages'
  | 'user_alerts'
  | 'user_bookmarks'
  | 'user_collections'
  | 'users'
  | 'audit_logs'
  | 'site_settings'
  | 'subscription_plans'
  | 'cms_pages'
  | 'hr_tool_configs'
  | 'newsletter_subscribers';

export interface AdminResourceMeta {
  key: AdminResourceKey;
  label: string;
  singularLabel: string;
  group: AdminNavGroupId;
  description: string;
  idField: 'id' | 'key' | 'uid' | 'code' | 'slug';
  creatable: boolean;
  editable: boolean;
  deletable: boolean;
  searchableFields: string[];
  defaultSortField: string;
  defaultSortDir: 'asc' | 'desc';
  minRoleToRead: UserRole[];
  minRoleToWrite: UserRole[];
  minRoleToDelete: UserRole[];
}

const ALL_STAFF: UserRole[] = [
  'SUPER_ADMIN',
  'ADMIN_DOCUMENTAIRE',
  'JURISTE_VALIDATEUR',
  'EDITEUR_JURIDIQUE',
  'CONTRIBUTEUR',
];

const EDITORS_AND_UP: UserRole[] = [
  'SUPER_ADMIN',
  'ADMIN_DOCUMENTAIRE',
  'JURISTE_VALIDATEUR',
  'EDITEUR_JURIDIQUE',
];

const ADMINS_ONLY: UserRole[] = ['SUPER_ADMIN', 'ADMIN_DOCUMENTAIRE'];
const SUPER_ONLY: UserRole[] = ['SUPER_ADMIN'];

export const ADMIN_NAV_GROUPS: Array<{ id: AdminNavGroupId; label: string }> = [
  { id: 'pilotage', label: 'Pilotage' },
  { id: 'cms', label: 'Vitrine, Offres & Barèmes' },
  { id: 'corpus', label: 'Corpus juridique' },
  { id: 'editorial', label: 'Éditorial & Connaissance' },
  { id: 'abonnements', label: 'Abonnements & Services' },
  { id: 'communaute', label: 'Modération & Communauté' },
  { id: 'gouvernance', label: 'Gouvernance & Système' },
];

export const ADMIN_RESOURCES: AdminResourceMeta[] = [
  {
    key: 'dashboard',
    label: 'Tableau de bord',
    singularLabel: 'Tableau de bord',
    group: 'pilotage',
    description: 'Vue consolidée du corpus, du pipeline éditorial, des signalements et de l’activité.',
    idField: 'id',
    creatable: false,
    editable: false,
    deletable: false,
    searchableFields: [],
    defaultSortField: 'id',
    defaultSortDir: 'desc',
    minRoleToRead: ALL_STAFF,
    minRoleToWrite: ADMINS_ONLY,
    minRoleToDelete: SUPER_ONLY,
  },
  {
    key: 'legal_codes',
    label: 'Codes juridiques',
    singularLabel: 'Code juridique',
    group: 'corpus',
    description: 'Codes officiels (Code du travail, Code de prévoyance sociale), sommaires et chronologies.',
    idField: 'id',
    creatable: true,
    editable: true,
    deletable: true,
    searchableFields: ['title', 'officialTitle', 'reference', 'slug', 'officialSource'],
    defaultSortField: 'title',
    defaultSortDir: 'asc',
    minRoleToRead: ALL_STAFF,
    minRoleToWrite: EDITORS_AND_UP,
    minRoleToDelete: ADMINS_ONLY,
  },
  {
    key: 'code_articles',
    label: 'Articles de codes',
    singularLabel: 'Article de code',
    group: 'corpus',
    description: 'Dispositions codifiées, versions historiques, vérification verbatim et commentaires.',
    idField: 'id',
    creatable: true,
    editable: true,
    deletable: true,
    searchableFields: ['number', 'title', 'codeSlug', 'sourceReference', 'officialSource'],
    defaultSortField: 'sortOrder',
    defaultSortDir: 'asc',
    minRoleToRead: ALL_STAFF,
    minRoleToWrite: EDITORS_AND_UP,
    minRoleToDelete: ADMINS_ONLY,
  },
  {
    key: 'legal_documents',
    label: 'Lois & Règlements',
    singularLabel: 'Texte juridique',
    group: 'corpus',
    description: 'Lois, ordonnances, décrets, arrêtés avec workflow éditorial et détection de doublons.',
    idField: 'id',
    creatable: true,
    editable: true,
    deletable: true,
    searchableFields: ['title', 'reference', 'category', 'officialSource', 'summary'],
    defaultSortField: 'publicationDate',
    defaultSortDir: 'desc',
    minRoleToRead: ALL_STAFF,
    minRoleToWrite: ALL_STAFF,
    minRoleToDelete: ADMINS_ONLY,
  },
  {
    key: 'court_decisions',
    label: 'Jurisprudence',
    singularLabel: 'Décision de justice',
    group: 'corpus',
    description: 'Arrêts de la Cour de cassation, Cours d’appel et Tribunaux du travail de Côte d’Ivoire.',
    idField: 'id',
    creatable: true,
    editable: true,
    deletable: true,
    searchableFields: ['title', 'decisionNumber', 'jurisdiction', 'litigationNature', 'editorialSummary'],
    defaultSortField: 'decisionDate',
    defaultSortDir: 'desc',
    minRoleToRead: ALL_STAFF,
    minRoleToWrite: EDITORS_AND_UP,
    minRoleToDelete: ADMINS_ONLY,
  },
  {
    key: 'collective_agreements',
    label: 'Conventions collectives',
    singularLabel: 'Convention collective',
    group: 'corpus',
    description: 'Convention collective interprofessionnelle de 1977, accords de branche et avenants.',
    idField: 'id',
    creatable: true,
    editable: true,
    deletable: true,
    searchableFields: ['title', 'sector', 'branch', 'scope', 'summary'],
    defaultSortField: 'effectiveDate',
    defaultSortDir: 'desc',
    minRoleToRead: ALL_STAFF,
    minRoleToWrite: EDITORS_AND_UP,
    minRoleToDelete: ADMINS_ONLY,
  },
  {
    key: 'international_instruments',
    label: 'Normes internationales',
    singularLabel: 'Norme internationale',
    group: 'corpus',
    description: 'Conventions OIT, instruments CEDEAO et traités ratifiés par la Côte d’Ivoire.',
    idField: 'id',
    creatable: true,
    editable: true,
    deletable: true,
    searchableFields: ['code', 'title', 'organization', 'summary'],
    defaultSortField: 'code',
    defaultSortDir: 'asc',
    minRoleToRead: ALL_STAFF,
    minRoleToWrite: EDITORS_AND_UP,
    minRoleToDelete: ADMINS_ONLY,
  },
  {
    key: 'topic_dossiers',
    label: 'Dossiers thématiques',
    singularLabel: 'Dossier thématique',
    group: 'editorial',
    description: 'Encyclopédie juridique structurée (cadre légal, procédures, délais, FAQ).',
    idField: 'id',
    creatable: true,
    editable: true,
    deletable: true,
    searchableFields: ['title', 'shortDescription', 'author', 'editorialValidator'],
    defaultSortField: 'title',
    defaultSortDir: 'asc',
    minRoleToRead: ALL_STAFF,
    minRoleToWrite: EDITORS_AND_UP,
    minRoleToDelete: ADMINS_ONLY,
  },
  {
    key: 'news_articles',
    label: 'Actualités juridiques',
    singularLabel: 'Actualité',
    group: 'editorial',
    description: 'Veille législative, décrets récents et analyses sourcées.',
    idField: 'id',
    creatable: true,
    editable: true,
    deletable: true,
    searchableFields: ['title', 'source', 'sourceRef', 'summary', 'category'],
    defaultSortField: 'publishedAt',
    defaultSortDir: 'desc',
    minRoleToRead: ALL_STAFF,
    minRoleToWrite: EDITORS_AND_UP,
    minRoleToDelete: ADMINS_ONLY,
  },
  {
    key: 'practical_resources',
    label: 'Ressources pratiques',
    singularLabel: 'Ressource pratique',
    group: 'editorial',
    description: 'Guides, fiches pratiques, formulaires, modèles et calendriers sociaux.',
    idField: 'id',
    creatable: true,
    editable: true,
    deletable: true,
    searchableFields: ['title', 'kind', 'audience', 'summary'],
    defaultSortField: 'title',
    defaultSortDir: 'asc',
    minRoleToRead: ALL_STAFF,
    minRoleToWrite: EDITORS_AND_UP,
    minRoleToDelete: ADMINS_ONLY,
  },
  {
    key: 'analyses',
    label: 'Analyses & Doctrine',
    singularLabel: 'Analyse doctrinale',
    group: 'editorial',
    description: 'Articles doctrinaux, commentaires d’experts et fiches analytiques (gratuit ou Socialeg Pro).',
    idField: 'id',
    creatable: true,
    editable: true,
    deletable: true,
    searchableFields: ['title', 'excerpt', 'status', 'publishedAt'],
    defaultSortField: 'publishedAt',
    defaultSortDir: 'desc',
    minRoleToRead: ALL_STAFF,
    minRoleToWrite: EDITORS_AND_UP,
    minRoleToDelete: ADMINS_ONLY,
  },
  {
    key: 'magazines',
    label: 'Revues & Magazines PDF',
    singularLabel: 'Revue / Magazine',
    group: 'editorial',
    description: 'Numéros trimestriels et thématiques de la Revue Sociale Socialeg téléchargeables en PDF.',
    idField: 'id',
    creatable: true,
    editable: true,
    deletable: true,
    searchableFields: ['title', 'issueNumber', 'description', 'publishedDate'],
    defaultSortField: 'publishedDate',
    defaultSortDir: 'desc',
    minRoleToRead: ALL_STAFF,
    minRoleToWrite: EDITORS_AND_UP,
    minRoleToDelete: ADMINS_ONLY,
  },
  {
    key: 'categories',
    label: 'Catégories éditoriales',
    singularLabel: 'Catégorie',
    group: 'editorial',
    description: 'Taxonomie des analyses (Doctrine, Fiche d’Expert, Jurisprudence, Conseils).',
    idField: 'id',
    creatable: true,
    editable: true,
    deletable: true,
    searchableFields: ['name', 'slug', 'colorCode'],
    defaultSortField: 'name',
    defaultSortDir: 'asc',
    minRoleToRead: ALL_STAFF,
    minRoleToWrite: ADMINS_ONLY,
    minRoleToDelete: ADMINS_ONLY,
  },
  {
    key: 'experts',
    label: 'Annuaire d’experts',
    singularLabel: 'Expert juridique',
    group: 'abonnements',
    description: 'Avocats, consultants RH et juristes en droit social disponibles pour consultation.',
    idField: 'id',
    creatable: true,
    editable: true,
    deletable: true,
    searchableFields: ['fullName', 'profession', 'speciality', 'organization', 'email'],
    defaultSortField: 'fullName',
    defaultSortDir: 'asc',
    minRoleToRead: ALL_STAFF,
    minRoleToWrite: ADMINS_ONLY,
    minRoleToDelete: ADMINS_ONLY,
  },
  {
    key: 'appointments',
    label: 'Rendez-vous experts',
    singularLabel: 'Rendez-vous',
    group: 'abonnements',
    description: 'Demandes de rendez-vous soumises par les membres via l’annuaire d’experts.',
    idField: 'id',
    creatable: false,
    editable: true,
    deletable: true,
    searchableFields: ['requesterName', 'requesterEmail', 'subject', 'status', 'preferredDate'],
    defaultSortField: 'createdAt',
    defaultSortDir: 'desc',
    minRoleToRead: EDITORS_AND_UP,
    minRoleToWrite: EDITORS_AND_UP,
    minRoleToDelete: ADMINS_ONLY,
  },
  {
    key: 'subscriptions',
    label: 'Abonnements Socialeg Pro',
    singularLabel: 'Abonnement',
    group: 'abonnements',
    description: 'Suivi des abonnements mensuels et annuels actifs (CinetPay, Stripe, attributions admin).',
    idField: 'id',
    creatable: false,
    editable: false,
    deletable: false,
    searchableFields: ['userUid', 'plan', 'status', 'provider', 'currency'],
    defaultSortField: 'createdAt',
    defaultSortDir: 'desc',
    minRoleToRead: ADMINS_ONLY,
    minRoleToWrite: SUPER_ONLY,
    minRoleToDelete: SUPER_ONLY,
  },
  {
    key: 'payments',
    label: 'Transactions & Paiements',
    singularLabel: 'Paiement',
    group: 'abonnements',
    description: 'Journal des transactions d’abonnement CinetPay (Mobile Money CI) et Stripe.',
    idField: 'id',
    creatable: false,
    editable: false,
    deletable: false,
    searchableFields: ['transactionId', 'userUid', 'provider', 'status', 'paymentMethod'],
    defaultSortField: 'createdAt',
    defaultSortDir: 'desc',
    minRoleToRead: ADMINS_ONLY,
    minRoleToWrite: SUPER_ONLY,
    minRoleToDelete: SUPER_ONLY,
  },
  {
    key: 'notifications',
    label: 'Centre de notifications',
    singularLabel: 'Notification',
    group: 'communaute',
    description: 'Diffusions générales aux lecteurs et notifications ciblées.',
    idField: 'id',
    creatable: true,
    editable: false,
    deletable: true,
    searchableFields: ['title', 'body', 'category', 'userUid'],
    defaultSortField: 'createdAt',
    defaultSortDir: 'desc',
    minRoleToRead: EDITORS_AND_UP,
    minRoleToWrite: EDITORS_AND_UP,
    minRoleToDelete: ADMINS_ONLY,
  },
  {
    key: 'glossary_entries',
    label: 'Glossaire A–Z',
    singularLabel: 'Terme du glossaire',
    group: 'editorial',
    description: 'Définitions juridiques de référence indexées de A à Z.',
    idField: 'id',
    creatable: true,
    editable: true,
    deletable: true,
    searchableFields: ['term', 'letter', 'definition', 'domain'],
    defaultSortField: 'term',
    defaultSortDir: 'asc',
    minRoleToRead: ALL_STAFF,
    minRoleToWrite: EDITORS_AND_UP,
    minRoleToDelete: ADMINS_ONLY,
  },
  {
    key: 'official_sources',
    label: 'Sources officielles',
    singularLabel: 'Source officielle',
    group: 'editorial',
    description: 'Registre de traçabilité (JORCI, SGG, MEPS, CNPS, CNAM, OIT).',
    idField: 'id',
    creatable: true,
    editable: true,
    deletable: true,
    searchableFields: ['name', 'acronym', 'category', 'url'],
    defaultSortField: 'acronym',
    defaultSortDir: 'asc',
    minRoleToRead: ALL_STAFF,
    minRoleToWrite: ADMINS_ONLY,
    minRoleToDelete: ADMINS_ONLY,
  },
  {
    key: 'error_reports',
    label: 'Signalements d’erreurs',
    singularLabel: 'Signalement',
    group: 'communaute',
    description: 'Corrections et remarques soumises par les lecteurs sur les articles et textes.',
    idField: 'id',
    creatable: false,
    editable: true,
    deletable: true,
    searchableFields: ['documentRef', 'category', 'description', 'reporterEmail', 'status'],
    defaultSortField: 'createdAt',
    defaultSortDir: 'desc',
    minRoleToRead: ALL_STAFF,
    minRoleToWrite: EDITORS_AND_UP,
    minRoleToDelete: ADMINS_ONLY,
  },
  {
    key: 'contact_messages',
    label: 'Messages de contact',
    singularLabel: 'Message de contact',
    group: 'communaute',
    description: 'Demandes institutionnelles et questions envoyées via la page Contact.',
    idField: 'id',
    creatable: false,
    editable: true,
    deletable: true,
    searchableFields: ['senderName', 'senderEmail', 'organization', 'subject', 'message'],
    defaultSortField: 'createdAt',
    defaultSortDir: 'desc',
    minRoleToRead: EDITORS_AND_UP,
    minRoleToWrite: EDITORS_AND_UP,
    minRoleToDelete: ADMINS_ONLY,
  },
  {
    key: 'user_alerts',
    label: 'Alertes de veille',
    singularLabel: 'Alerte de veille',
    group: 'communaute',
    description: 'Abonnements thématiques de veille configurés par les utilisateurs.',
    idField: 'id',
    creatable: true,
    editable: true,
    deletable: true,
    searchableFields: ['topic', 'frequency', 'userUid'],
    defaultSortField: 'createdAt',
    defaultSortDir: 'desc',
    minRoleToRead: ADMINS_ONLY,
    minRoleToWrite: ADMINS_ONLY,
    minRoleToDelete: ADMINS_ONLY,
  },
  {
    key: 'user_bookmarks',
    label: 'Favoris utilisateurs',
    singularLabel: 'Favori',
    group: 'communaute',
    description: 'Supervision des textes et articles enregistrés par les membres.',
    idField: 'id',
    creatable: false,
    editable: false,
    deletable: true,
    searchableFields: ['title', 'reference', 'type', 'userUid'],
    defaultSortField: 'addedAt',
    defaultSortDir: 'desc',
    minRoleToRead: ADMINS_ONLY,
    minRoleToWrite: ADMINS_ONLY,
    minRoleToDelete: ADMINS_ONLY,
  },
  {
    key: 'user_collections',
    label: 'Dossiers utilisateurs',
    singularLabel: 'Dossier utilisateur',
    group: 'communaute',
    description: 'Collections thématiques constituées dans les espaces personnels.',
    idField: 'id',
    creatable: false,
    editable: false,
    deletable: true,
    searchableFields: ['name', 'description', 'userUid'],
    defaultSortField: 'createdAt',
    defaultSortDir: 'desc',
    minRoleToRead: ADMINS_ONLY,
    minRoleToWrite: ADMINS_ONLY,
    minRoleToDelete: ADMINS_ONLY,
  },
  {
    key: 'users',
    label: 'Utilisateurs & Rôles',
    singularLabel: 'Utilisateur',
    group: 'gouvernance',
    description: 'Comptes authentifiés Firebase, attribution des rôles RBAC et statut d’accès.',
    idField: 'uid',
    creatable: false,
    editable: true,
    deletable: false,
    searchableFields: ['name', 'email', 'organization', 'role', 'profileType'],
    defaultSortField: 'createdAt',
    defaultSortDir: 'desc',
    minRoleToRead: ADMINS_ONLY,
    minRoleToWrite: SUPER_ONLY,
    minRoleToDelete: SUPER_ONLY,
  },
  {
    key: 'audit_logs',
    label: 'Journal d’audit',
    singularLabel: 'Entrée d’audit',
    group: 'gouvernance',
    description: 'Traçabilité immuable de toutes les créations, validations, publications et suppressions.',
    idField: 'id',
    creatable: false,
    editable: false,
    deletable: false,
    searchableFields: ['actor', 'role', 'action', 'resourceType', 'target', 'details'],
    defaultSortField: 'timestamp',
    defaultSortDir: 'desc',
    minRoleToRead: ALL_STAFF,
    minRoleToWrite: SUPER_ONLY,
    minRoleToDelete: SUPER_ONLY,
  },
  {
    key: 'site_settings',
    label: 'Vitrine, Modules, Barèmes & Médias',
    singularLabel: 'Paramètre du site',
    group: 'cms',
    description: 'Textes d’accueil, libellés des menus, barèmes légaux RH (SMIG, CNPS), visuels éditoriaux et activation des modules (Experts, Outils RH).',
    idField: 'key',
    creatable: true,
    editable: true,
    deletable: true,
    searchableFields: ['key', 'label', 'category', 'value', 'description'],
    defaultSortField: 'category',
    defaultSortDir: 'asc',
    minRoleToRead: ADMINS_ONLY,
    minRoleToWrite: ADMINS_ONLY,
    minRoleToDelete: SUPER_ONLY,
  },
  {
    key: 'subscription_plans',
    label: 'Offres & Tarifs Pro',
    singularLabel: 'Formule d’abonnement',
    group: 'cms',
    description: 'Grille tarifaire Socialeg Pro (FCFA / EUR), durées et avantages synchronisés avec Stripe et CinetPay.',
    idField: 'code',
    creatable: true,
    editable: true,
    deletable: true,
    searchableFields: ['code', 'name', 'tagline', 'priceEurDisplay', 'badge'],
    defaultSortField: 'sortOrder',
    defaultSortDir: 'asc',
    minRoleToRead: ADMINS_ONLY,
    minRoleToWrite: ADMINS_ONLY,
    minRoleToDelete: SUPER_ONLY,
  },
  {
    key: 'hr_tool_configs',
    label: 'Outils métier RH (Vitrine)',
    singularLabel: 'Outil métier RH',
    group: 'cms',
    description: 'Titres, promesses marketing, bases légales, visuels et visibilité des 6 simulateurs RH & juridiques.',
    idField: 'slug',
    creatable: false,
    editable: true,
    deletable: false,
    searchableFields: ['slug', 'title', 'shortTitle', 'tagline', 'legalRef', 'audience'],
    defaultSortField: 'sortOrder',
    defaultSortDir: 'asc',
    minRoleToRead: ALL_STAFF,
    minRoleToWrite: ADMINS_ONLY,
    minRoleToDelete: SUPER_ONLY,
  },
  {
    key: 'cms_pages',
    label: 'Pages institutionnelles',
    singularLabel: 'Page institutionnelle',
    group: 'cms',
    description: 'Contenus des pages À propos, Méthodologie, Aide, Contact, CGU et Politique de confidentialité.',
    idField: 'slug',
    creatable: true,
    editable: true,
    deletable: true,
    searchableFields: ['slug', 'title', 'eyebrow', 'lead'],
    defaultSortField: 'slug',
    defaultSortDir: 'asc',
    minRoleToRead: ALL_STAFF,
    minRoleToWrite: EDITORS_AND_UP,
    minRoleToDelete: SUPER_ONLY,
  },
  {
    key: 'newsletter_subscribers',
    label: 'Abonnés newsletter',
    singularLabel: 'Abonné newsletter',
    group: 'communaute',
    description: 'Liste des adresses e-mail inscrites à la veille hebdomadaire Socialeg.',
    idField: 'id',
    creatable: false,
    editable: false,
    deletable: true,
    searchableFields: ['email', 'source', 'status'],
    defaultSortField: 'subscribedAt',
    defaultSortDir: 'desc',
    minRoleToRead: ADMINS_ONLY,
    minRoleToWrite: ADMINS_ONLY,
    minRoleToDelete: ADMINS_ONLY,
  },
];

export function getResourceMeta(key: AdminResourceKey): AdminResourceMeta {
  const found = ADMIN_RESOURCES.find((r) => r.key === key);
  if (!found) throw new Error(`Unknown admin resource: ${key}`);
  return found;
}

export function canAccessResource(role: UserRole, key: AdminResourceKey): boolean {
  return getResourceMeta(key).minRoleToRead.includes(role);
}

export function canWriteResource(role: UserRole, key: AdminResourceKey): boolean {
  const meta = getResourceMeta(key);
  return (meta.creatable || meta.editable) && meta.minRoleToWrite.includes(role);
}

export function canDeleteResource(role: UserRole, key: AdminResourceKey): boolean {
  const meta = getResourceMeta(key);
  return meta.deletable && meta.minRoleToDelete.includes(role);
}

export function slugifyFrench(input: string): string {
  return input
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 120);
}

export function sanitizeHttpUrl(raw?: string | null): string {
  if (!raw) return '';
  const trimmed = raw.trim();
  if (!trimmed) return '';
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.toString();
    }
    return '';
  } catch {
    return '';
  }
}

export interface TableQueryOptions {
  search?: string;
  searchableFields: string[];
  filters?: Record<string, string>;
  sortField?: string;
  sortDir?: 'asc' | 'desc';
  page?: number;
  pageSize?: number;
}

export interface TableQueryResult<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export function applyTableQuery<T extends Record<string, unknown>>(
  rows: T[],
  options: TableQueryOptions
): TableQueryResult<T> {
  const q = (options.search || '').trim().toLowerCase();
  const filters = options.filters || {};

  let filtered = rows.filter((row) => {
    for (const [field, expected] of Object.entries(filters)) {
      if (!expected || expected === 'ALL') continue;
      const val = row[field];
      if (typeof val === 'boolean') {
        if (String(val) !== expected) return false;
      } else if (String(val ?? '') !== expected) {
        return false;
      }
    }

    if (q && options.searchableFields.length > 0) {
      const hay = options.searchableFields
        .map((f) => {
          const v = row[f];
          if (Array.isArray(v)) return v.join(' ');
          return String(v ?? '');
        })
        .join(' ')
        .toLowerCase();
      if (!hay.includes(q)) return false;
    }

    return true;
  });

  if (options.sortField) {
    const field = options.sortField;
    const dir = options.sortDir === 'desc' ? -1 : 1;
    filtered = [...filtered].sort((a, b) => {
      const av = a[field];
      const bv = b[field];
      if (av == null && bv == null) return 0;
      if (av == null) return 1;
      if (bv == null) return -1;
      if (typeof av === 'number' && typeof bv === 'number') return (av - bv) * dir;
      if (typeof av === 'boolean' && typeof bv === 'boolean') return (Number(av) - Number(bv)) * dir;
      return String(av).localeCompare(String(bv), 'fr', { numeric: true, sensitivity: 'base' }) * dir;
    });
  }

  const pageSize = Math.max(1, options.pageSize || 15);
  const total = filtered.length;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const page = Math.min(Math.max(1, options.page || 1), totalPages);
  const start = (page - 1) * pageSize;

  return {
    items: filtered.slice(start, start + pageSize),
    total,
    page,
    pageSize,
    totalPages,
  };
}

function escapeCsvCell(value: unknown): string {
  const raw =
    value == null
      ? ''
      : typeof value === 'object'
        ? JSON.stringify(value)
        : String(value);
  // Neutralize spreadsheet formula injection (=, +, -, @)
  const neutralized = /^[=+\-@\t\r]/.test(raw) ? `'${raw}` : raw;
  if (/[",\n\r]/.test(neutralized)) {
    return `"${neutralized.replace(/"/g, '""')}"`;
  }
  return neutralized;
}

export function exportRowsToCsv<T extends Record<string, unknown>>(
  rows: T[],
  columns: Array<{ key: string; label: string }>
): string {
  const header = columns.map((c) => escapeCsvCell(c.label)).join(',');
  const lines = rows.map((row) => columns.map((c) => escapeCsvCell(row[c.key])).join(','));
  return [header, ...lines].join('\r\n');
}
