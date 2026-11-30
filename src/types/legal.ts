export type LegalStatus =
  | 'EN_VIGUEUR'
  | 'MODIFIE'
  | 'ABROGE'
  | 'PARTIELLEMENT_ABROGE'
  | 'ENTREE_EN_VIGUEUR_DIFFEREE'
  | 'STATUT_A_VERIFIER';

export type ConsolidationType =
  | 'OFFICIELLE'
  | 'CONSOLIDATION_SOCIALEG'
  | 'SYNTHESE_DOCUMENTAIRE';

export type DocumentCategory =
  | 'CODE'
  | 'LOI'
  | 'ORDONNANCE'
  | 'DECRET'
  | 'ARRETE'
  | 'JURISPRUDENCE'
  | 'CONVENTION_COLLECTIVE'
  | 'NORME_INTERNATIONALE'
  | 'THEMATIQUE'
  | 'ACTUALITE'
  | 'RESSOURCE'
  | 'ANALYSE'
  | 'REVUE';

export type LegalDomain =
  | 'DROIT_DU_TRAVAIL'
  | 'PREVOYANCE_SOCIALE'
  | 'NORMES_INTERNATIONALES'
  | 'RELATIONS_COLLECTIVES'
  | 'PROTECTION_MALADIE';

export type EditorialWorkflowStatus =
  | 'BROUILLON'
  | 'IMPORTE'
  | 'EN_VERIFICATION'
  | 'VALIDE'
  | 'PUBLIE'
  | 'ARCHIVE';

export type UserRole =
  | 'SUPER_ADMIN'
  | 'ADMIN_DOCUMENTAIRE'
  | 'JURISTE_VALIDATEUR'
  | 'EDITEUR_JURIDIQUE'
  | 'CONTRIBUTEUR'
  | 'UTILISATEUR';

export interface OfficialSource {
  id: string;
  name: string;
  acronym: string;
  category: 'JOURNAL_OFFICIEL' | 'GOUVERNEMENT' | 'INSTITUTION_SOCIALE' | 'JURIDICTION' | 'ORGANISATION_INTERNATIONALE';
  url: string;
  availability: string;
  reusePolicy: string;
  verificationNotes: string;
  lastCheckedAt: string;
}

export interface ArticleVersion {
  id: string;
  versionLabel: string;
  validFrom: string; // ISO YYYY-MM-DD
  validTo?: string; // ISO YYYY-MM-DD or undefined if current
  modifyingTextRef: string;
  modifyingTextSlug?: string;
  sourceJustification: string;
  consolidationType: ConsolidationType;
  validatedBy: string;
  validatedAt: string;
  status: LegalStatus;
  content: string[];
}

export interface CodeArticle {
  id: string; // e.g. 'art-15-1'
  number: string; // e.g. 'Article 15.1'
  codeSlug: string;
  hierarchyPath: string[]; // e.g. ['Titre I : Dispositions générales', 'Chapitre 5 : Contrat à durée déterminée']
  nodeId: string;
  title?: string;
  status: LegalStatus;
  effectiveDate: string;
  officialSource: string;
  sourceReference: string;
  lastVerifiedAt: string;
  isVerbatimVerified: boolean;
  availabilityNote?: string;
  versions: ArticleVersion[];
  relatedArticleIds: string[];
  relatedTopicSlugs: string[];
  editorialCommentary?: {
    summary: string;
    keyPoints: string[];
    author: string;
    updatedAt: string;
  };
}

export interface DocumentNode {
  id: string;
  level: 'PARTIE' | 'LIVRE' | 'TITRE' | 'CHAPITRE' | 'SECTION' | 'SOUS_SECTION';
  label: string;
  title: string;
  children?: DocumentNode[];
  articleIds?: string[];
}

export interface LegalCode {
  id: string;
  slug: string;
  title: string;
  officialTitle: string;
  reference: string;
  domain: LegalDomain;
  adoptionDate: string;
  promulgationDate: string;
  publicationDate: string;
  effectiveDate: string;
  issuingAuthority: string;
  officialSource: string;
  sourceReference: string;
  sourceUrl?: string;
  pdfAvailable: boolean;
  pdfNotice: string;
  status: LegalStatus;
  consolidationType: ConsolidationType;
  lastVerifiedAt: string;
  description: string;
  hierarchy: DocumentNode[];
  articles: CodeArticle[];
  modifyingTexts: {
    reference: string;
    title: string;
    date: string;
    slug?: string;
    impact: string;
  }[];
  timelineDates: {
    date: string;
    label: string;
    description: string;
  }[];
  accessLevel?: 'FREE' | 'FREEMIUM';
}

export interface LegalTextVersion {
  id: string;
  versionLabel: string;
  validFrom: string;
  validTo?: string;
  modifyingText: string;
  sourceJustification: string;
  consolidationType: ConsolidationType;
  validatedBy: string;
  validatedAt: string;
  status: LegalStatus;
  sections: {
    heading: string;
    paragraphs: string[];
  }[];
}

export interface LegalDocument {
  id: string;
  slug: string;
  title: string;
  officialTitle: string;
  category: 'LOI' | 'ORDONNANCE' | 'DECRET' | 'ARRETE';
  domain: LegalDomain;
  reference: string;
  adoptionDate: string;
  promulgationDate?: string;
  publicationDate: string;
  effectiveDate: string;
  issuingAuthority: string;
  officialSource: string;
  sourceReference: string;
  sourceUrl?: string;
  sourceSha256?: string;
  pdfAvailable: boolean;
  pdfNotice: string;
  status: LegalStatus;
  consolidationType: ConsolidationType;
  lastVerifiedAt: string;
  summary: string;
  keywords: string[];
  relatedSlugs: string[];
  versions: LegalTextVersion[];
  workflowStatus: EditorialWorkflowStatus;
  isDemoData?: boolean;
  isPremium?: boolean;
}

export interface CourtDecision {
  id: string;
  slug: string;
  title: string;
  jurisdiction: string;
  formation: string;
  decisionDate: string;
  decisionNumber: string;
  litigationNature: string;
  domain: LegalDomain;
  status: LegalStatus;
  keywords: string[];
  facts: string;
  procedure: string;
  legalQuestions: string[];
  motifs: string;
  dispositif: string;
  citedTexts: { label: string; path: string }[];
  source: string;
  anonymizationStatus: string;
  fullTextAvailable: boolean;
  fullTextNotice: string;
  editorialSummary: string;
  isReferenceNotice: boolean;
}

export interface CollectiveAgreement {
  id: string;
  slug: string;
  title: string;
  sector: string;
  branch: string;
  signatureDate: string;
  effectiveDate: string;
  scope: string;
  signatories: {
    employers: string[];
    unions: string[];
  };
  status: LegalStatus;
  extensionInfo: string;
  officialSource: string;
  lastVerifiedAt: string;
  summary: string;
  keyProvisions: {
    articleRef: string;
    title: string;
    content: string;
  }[];
  amendments: {
    date: string;
    title: string;
    scope: string;
    status: LegalStatus;
  }[];
  relatedCodeArticlePaths: { label: string; path: string }[];
}

export interface InternationalInstrument {
  id: string;
  slug: string;
  code: string; // e.g. C087
  title: string;
  organization: string;
  adoptionDate: string;
  signatureInfo: string;
  ratificationDate?: string;
  entryIntoForceCI?: string;
  domesticApplicability: string;
  legalScope: string;
  status: LegalStatus;
  officialSource: string;
  sourceUrl: string;
  lastVerifiedAt: string;
  summary: string;
  keyObligations: string[];
  relatedCodeArticlePaths: { label: string; path: string }[];
}

export interface TopicDossier {
  id: string;
  slug: string;
  title: string;
  domain: LegalDomain;
  shortDescription: string;
  definition: string;
  legalFramework: string;
  conditions: string[];
  rightsAndObligations: {
    employers: string[];
    workers: string[];
  };
  procedures: string[];
  deadlines: { label: string; duration: string; reference: string }[];
  exceptions: string[];
  practicalExamples: {
    title: string;
    scenario: string;
    application: string;
  }[];
  referenceTexts: { label: string; path: string }[];
  relevantJurisprudence: { label: string; path: string }[];
  faq: { question: string; answer: string }[];
  updatedAt: string;
  author: string;
  editorialValidator: string;
}

export interface NewsArticle {
  id: string;
  slug: string;
  title: string;
  category:
    | 'REFORMES_LEGISLATIVES'
    | 'DECRETS_ARRETES'
    | 'JURISPRUDENCE'
    | 'PROTECTION_SOCIALE'
    | 'RELATIONS_PROFESSIONNELLES'
    | 'PUBLICATIONS_ADMINISTRATIVES'
    | 'NORMES_INTERNATIONALES';
  stage: 'ANNONCE_REFORME' | 'PROJET_TEXTE' | 'TEXTE_ADOPTE' | 'EN_VIGUEUR';
  publishedAt: string;
  source: string;
  sourceRef: string;
  summary: string;
  body: string[];
  relatedLinks: { label: string; path: string }[];
}

export interface PracticalResource {
  id: string;
  slug: string;
  title: string;
  kind:
    | 'GUIDE_PRATIQUE'
    | 'FICHE_JURIDIQUE'
    | 'FORMULAIRE_ADMINISTRATIF'
    | 'MODELE_DOCUMENT'
    | 'PROCEDURE_SOCIALE'
    | 'CALENDRIER_OBLIGATIONS'
    | 'REPERTOIRE_INSTITUTIONNEL';
  audience: 'EMPLOYEURS' | 'SALARIES' | 'TOUS';
  updatedAt: string;
  summary: string;
  disclaimer: string;
  sections: { heading: string; items: string[] }[];
  relatedLinks: { label: string; path: string }[];
  isPremium?: boolean;
  downloadCount?: number;
}

export interface GlossaryEntry {
  term: string;
  letter: string;
  domain: LegalDomain;
  definition: string;
  legalReference?: { label: string; path: string };
}

export interface SearchResultItem {
  id: string;
  type: DocumentCategory;
  domain: LegalDomain;
  title: string;
  reference: string;
  date: string;
  effectiveDate?: string;
  status: LegalStatus;
  source: string;
  authority?: string;
  jurisdiction?: string;
  sector?: string;
  excerpt: string;
  path: string;
  score: number;
  isExactRefMatch?: boolean;
}

export interface BookmarkItem {
  id: string;
  title: string;
  reference: string;
  path: string;
  type: DocumentCategory;
  addedAt: string;
  collectionId?: string;
}

export interface UserCollection {
  id: string;
  name: string;
  description: string;
  createdAt: string;
}

export interface SavedSearchItem {
  id: string;
  label: string;
  queryString: string;
  createdAt: string;
}

export interface LegalAlertItem {
  id: string;
  topic: string;
  frequency: 'IMMEDIATE' | 'HEBDOMADAIRE' | 'MENSUELLE';
  active: boolean;
  createdAt: string;
}

export interface ErrorReportItem {
  id: string;
  documentRef: string;
  documentPath: string;
  category: 'TEXTE_INEXACT' | 'STATUT_OBSOLETE' | 'REFERENCE_BRISEE' | 'SOURCE_MANQUANTE' | 'AUTRE';
  description: string;
  reporterEmail?: string;
  createdAt: string;
  status: 'OUVERT' | 'EN_COURS' | 'RESOLU' | 'REJETE';
  resolutionNote?: string;
}

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  actor: string;
  role: UserRole;
  action: string;
  target: string;
  details: string;
}

export type SubscriptionPlanCode = 'PRO_MONTHLY' | 'PRO_ANNUAL' | 'ENTERPRISE_ANNUAL';
export type SubscriptionStatus = 'FREE' | 'ACTIVE' | 'PAST_DUE' | 'CANCELED';
export type PaymentProvider = 'CINETPAY' | 'STRIPE' | 'ADMIN_GRANT';
export type ReadingTheme = 'light' | 'sepia' | 'dark';

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  organization?: string;
  phone?: string;
  avatarUrl?: string;
  profileType: 'EMPLOYEUR_RH' | 'SALARIE_ASSURE' | 'JURISTE_AVOCAT' | 'ETUDIANT_CHERCHEUR';
  role: UserRole;
  emailVerified: boolean;
  hasPassword?: boolean;
  authProvider?: string;
  subscriptionStatus: SubscriptionStatus;
  subscriptionPlan?: SubscriptionPlanCode | null;
  subscriptionEndsAt?: string | null;
  hasProAccess: boolean;
}

export interface EditorialCategory {
  id: string;
  name: string;
  slug: string;
  colorCode: string;
}

export interface LegalExpert {
  id: string;
  slug: string;
  fullName: string;
  profession: string;
  speciality: string;
  bio: string;
  avatarUrl?: string | null;
  email?: string | null;
  phone?: string | null;
  organization?: string | null;
  availability?: string | null;
  isActive: boolean;
}

export interface LegalAnalysis {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  content: string;
  categoryId: string;
  expertId: string;
  readingTimeMinutes: number;
  viewCount: number;
  isPremium: boolean;
  status: 'DRAFT' | 'PUBLISHED';
  publishedAt: string;
}

export interface LegalMagazine {
  id: string;
  slug: string;
  title: string;
  description: string;
  issueNumber: string;
  publishedDate: string;
  coverImageUrl?: string | null;
  pdfUrl?: string | null;
  isPremium: boolean;
  status: 'DRAFT' | 'PUBLISHED';
  downloadCount: number;
}

export interface ExpertAppointment {
  id: string;
  userUid: string;
  expertId: string;
  expertName?: string;
  requesterName: string;
  requesterEmail: string;
  requesterPhone?: string | null;
  preferredDate: string;
  subject: string;
  notes?: string | null;
  status: 'EN_ATTENTE' | 'CONFIRME' | 'TERMINE' | 'ANNULE';
  createdAt: string;
}

export interface SubscriptionRecord {
  id: string;
  userUid: string;
  plan: SubscriptionPlanCode;
  billingCycle: 'MONTHLY' | 'ANNUAL';
  status: SubscriptionStatus;
  provider: PaymentProvider;
  amount: number;
  currency: string;
  startDate: string;
  endDate: string;
  canceledAt?: string | null;
  createdAt: string;
}

export interface PaymentRecord {
  id: string;
  userUid: string;
  subscriptionId?: string | null;
  transactionId: string;
  amount: number;
  currency: string;
  status: 'PENDING' | 'COMPLETED' | 'FAILED' | 'REFUNDED';
  provider: PaymentProvider;
  paymentMethod?: string | null;
  createdAt: string;
}

export interface AppNotification {
  id: string;
  userUid?: string | null;
  title: string;
  body: string;
  category: 'ACTUALITE' | 'ANALYSE' | 'REVUE' | 'ABONNEMENT' | 'SYSTEME';
  linkPath?: string | null;
  isRead: boolean;
  createdAt: string;
}

export interface CmsPageSection {
  heading: string;
  body: string;
  bullets?: string[];
}

export interface CmsPageRecord {
  slug: string;
  title: string;
  eyebrow: string;
  lead: string;
  sections: CmsPageSection[];
  updatedBy: string;
  updatedAt?: string;
}

export interface HrToolConfigRecord {
  slug: string;
  indexCode: string;
  title: string;
  shortTitle: string;
  tagline: string;
  benefit: string;
  legalRef: string;
  ctaLabel: string;
  audience: string;
  mediaKey: string;
  imageUrl?: string | null;
  isActive: boolean;
  sortOrder: number;
}

export interface HrRatesOverride {
  smig?: number;
  primeTransportExoneree?: number;
  cnpsRetraitePlafond?: number;
  cnpsPfAtPlafond?: number;
  cnpsRetraiteSalarie?: number;
  cnpsRetraiteEmployeur?: number;
  cnpsPfEmployeur?: number;
  fdfpEmployeur?: number;
  cmuPartUnitaire?: number;
  indemniteTaux1?: number;
  indemniteTaux2?: number;
  indemniteTaux3?: number;
  congesJoursParMois?: number;
}

