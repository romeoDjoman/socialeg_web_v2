import { relations } from 'drizzle-orm';
import {
  boolean,
  integer,
  jsonb,
  pgTable,
  serial,
  text,
  timestamp,
} from 'drizzle-orm/pg-core';
import type {
  ArticleVersion,
  DocumentNode,
  LegalTextVersion,
} from '../types/legal';

// 1. Users & RBAC (linked to Firebase Auth UID)
export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  uid: text('uid').notNull().unique(),
  email: text('email').notNull(),
  name: text('name').notNull(),
  organization: text('organization'),
  profileType: text('profile_type').notNull().default('JURISTE_AVOCAT'),
  role: text('role').notNull().default('UTILISATEUR'),
  emailVerified: boolean('email_verified').notNull().default(false),
  isActive: boolean('is_active').notNull().default(true),
  lastLoginAt: timestamp('last_login_at').defaultNow(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// 2. Legal Codes (Code du travail, Code de prévoyance sociale, etc.)
export const legalCodes = pgTable('legal_codes', {
  id: text('id').primaryKey(),
  slug: text('slug').notNull().unique(),
  title: text('title').notNull(),
  officialTitle: text('official_title').notNull(),
  reference: text('reference').notNull(),
  domain: text('domain').notNull().default('DROIT_DU_TRAVAIL'),
  adoptionDate: text('adoption_date').notNull(),
  promulgationDate: text('promulgation_date').notNull(),
  publicationDate: text('publication_date').notNull(),
  effectiveDate: text('effective_date').notNull(),
  issuingAuthority: text('issuing_authority').notNull(),
  officialSource: text('official_source').notNull(),
  sourceReference: text('source_reference').notNull(),
  sourceUrl: text('source_url'),
  pdfAvailable: boolean('pdf_available').notNull().default(false),
  pdfNotice: text('pdf_notice').notNull().default(''),
  status: text('status').notNull().default('EN_VIGUEUR'),
  consolidationType: text('consolidation_type').notNull().default('CONSOLIDATION_SOCIALEG'),
  lastVerifiedAt: text('last_verified_at').notNull(),
  description: text('description').notNull(),
  hierarchy: jsonb('hierarchy').$type<DocumentNode[]>().notNull().default([]),
  modifyingTexts: jsonb('modifying_texts')
    .$type<Array<{ reference: string; title: string; date: string; slug?: string; impact: string }>>()
    .notNull()
    .default([]),
  timelineDates: jsonb('timeline_dates')
    .$type<Array<{ date: string; label: string; description: string }>>()
    .notNull()
    .default([]),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// 3. Code Articles (versioned articles belonging to a LegalCode)
export const codeArticles = pgTable('code_articles', {
  id: text('id').primaryKey(),
  codeId: text('code_id')
    .notNull()
    .references(() => legalCodes.id, { onDelete: 'cascade' }),
  codeSlug: text('code_slug').notNull(),
  number: text('number').notNull(),
  title: text('title'),
  nodeId: text('node_id').notNull().default(''),
  hierarchyPath: jsonb('hierarchy_path').$type<string[]>().notNull().default([]),
  status: text('status').notNull().default('EN_VIGUEUR'),
  effectiveDate: text('effective_date').notNull(),
  officialSource: text('official_source').notNull(),
  sourceReference: text('source_reference').notNull(),
  lastVerifiedAt: text('last_verified_at').notNull(),
  isVerbatimVerified: boolean('is_verbatim_verified').notNull().default(false),
  availabilityNote: text('availability_note'),
  versions: jsonb('versions').$type<ArticleVersion[]>().notNull().default([]),
  relatedArticleIds: jsonb('related_article_ids').$type<string[]>().notNull().default([]),
  relatedTopicSlugs: jsonb('related_topic_slugs').$type<string[]>().notNull().default([]),
  editorialCommentary: jsonb('editorial_commentary').$type<{
    summary: string;
    keyPoints: string[];
    author: string;
    updatedAt: string;
  } | null>(),
  sortOrder: integer('sort_order').notNull().default(0),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// 4. Legal Documents (Lois, Ordonnances, Décrets, Arrêtés)
export const legalDocuments = pgTable('legal_documents', {
  id: text('id').primaryKey(),
  slug: text('slug').notNull().unique(),
  title: text('title').notNull(),
  officialTitle: text('official_title').notNull(),
  category: text('category').notNull(), // LOI | ORDONNANCE | DECRET | ARRETE
  domain: text('domain').notNull().default('DROIT_DU_TRAVAIL'),
  reference: text('reference').notNull(),
  adoptionDate: text('adoption_date').notNull(),
  promulgationDate: text('promulgation_date'),
  publicationDate: text('publication_date').notNull(),
  effectiveDate: text('effective_date').notNull(),
  issuingAuthority: text('issuing_authority').notNull(),
  officialSource: text('official_source').notNull(),
  sourceReference: text('source_reference').notNull(),
  sourceUrl: text('source_url'),
  sourceSha256: text('source_sha256'),
  pdfAvailable: boolean('pdf_available').notNull().default(false),
  pdfNotice: text('pdf_notice').notNull().default(''),
  status: text('status').notNull().default('STATUT_A_VERIFIER'),
  consolidationType: text('consolidation_type').notNull().default('CONSOLIDATION_SOCIALEG'),
  lastVerifiedAt: text('last_verified_at').notNull(),
  summary: text('summary').notNull(),
  keywords: jsonb('keywords').$type<string[]>().notNull().default([]),
  relatedSlugs: jsonb('related_slugs').$type<string[]>().notNull().default([]),
  versions: jsonb('versions').$type<LegalTextVersion[]>().notNull().default([]),
  workflowStatus: text('workflow_status').notNull().default('BROUILLON'),
  isDemoData: boolean('is_demo_data').notNull().default(false),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// 5. Court Decisions (Jurisprudence sociale)
export const courtDecisions = pgTable('court_decisions', {
  id: text('id').primaryKey(),
  slug: text('slug').notNull().unique(),
  title: text('title').notNull(),
  jurisdiction: text('jurisdiction').notNull(),
  formation: text('formation').notNull(),
  decisionDate: text('decision_date').notNull(),
  decisionNumber: text('decision_number').notNull(),
  litigationNature: text('litigation_nature').notNull(),
  domain: text('domain').notNull().default('DROIT_DU_TRAVAIL'),
  status: text('status').notNull().default('EN_VIGUEUR'),
  keywords: jsonb('keywords').$type<string[]>().notNull().default([]),
  facts: text('facts').notNull(),
  procedure: text('procedure').notNull(),
  legalQuestions: jsonb('legal_questions').$type<string[]>().notNull().default([]),
  motifs: text('motifs').notNull(),
  dispositif: text('dispositif').notNull(),
  citedTexts: jsonb('cited_texts').$type<Array<{ label: string; path: string }>>().notNull().default([]),
  source: text('source').notNull(),
  anonymizationStatus: text('anonymization_status').notNull(),
  fullTextAvailable: boolean('full_text_available').notNull().default(false),
  fullTextNotice: text('full_text_notice').notNull().default(''),
  editorialSummary: text('editorial_summary').notNull(),
  isReferenceNotice: boolean('is_reference_notice').notNull().default(false),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// 6. Collective Agreements (Conventions collectives & accords de branche)
export const collectiveAgreements = pgTable('collective_agreements', {
  id: text('id').primaryKey(),
  slug: text('slug').notNull().unique(),
  title: text('title').notNull(),
  sector: text('sector').notNull(),
  branch: text('branch').notNull(),
  signatureDate: text('signature_date').notNull(),
  effectiveDate: text('effective_date').notNull(),
  scope: text('scope').notNull(),
  signatories: jsonb('signatories')
    .$type<{ employers: string[]; unions: string[] }>()
    .notNull()
    .default({ employers: [], unions: [] }),
  status: text('status').notNull().default('EN_VIGUEUR'),
  extensionInfo: text('extension_info').notNull().default(''),
  officialSource: text('official_source').notNull(),
  lastVerifiedAt: text('last_verified_at').notNull(),
  summary: text('summary').notNull(),
  keyProvisions: jsonb('key_provisions')
    .$type<Array<{ articleRef: string; title: string; content: string }>>()
    .notNull()
    .default([]),
  amendments: jsonb('amendments')
    .$type<Array<{ date: string; title: string; scope: string; status: string }>>()
    .notNull()
    .default([]),
  relatedCodeArticlePaths: jsonb('related_code_article_paths')
    .$type<Array<{ label: string; path: string }>>()
    .notNull()
    .default([]),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// 7. International Instruments (Conventions OIT, CEDEAO, UA)
export const internationalInstruments = pgTable('international_instruments', {
  id: text('id').primaryKey(),
  slug: text('slug').notNull().unique(),
  code: text('code').notNull(),
  title: text('title').notNull(),
  organization: text('organization').notNull(),
  adoptionDate: text('adoption_date').notNull(),
  signatureInfo: text('signature_info').notNull(),
  ratificationDate: text('ratification_date'),
  entryIntoForceCI: text('entry_into_force_ci'),
  domesticApplicability: text('domestic_applicability').notNull(),
  legalScope: text('legal_scope').notNull(),
  status: text('status').notNull().default('EN_VIGUEUR'),
  officialSource: text('official_source').notNull(),
  sourceUrl: text('source_url').notNull().default(''),
  lastVerifiedAt: text('last_verified_at').notNull(),
  summary: text('summary').notNull(),
  keyObligations: jsonb('key_obligations').$type<string[]>().notNull().default([]),
  relatedCodeArticlePaths: jsonb('related_code_article_paths')
    .$type<Array<{ label: string; path: string }>>()
    .notNull()
    .default([]),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// 8. Topic Dossiers (Encyclopédie thématique)
export const topicDossiers = pgTable('topic_dossiers', {
  id: text('id').primaryKey(),
  slug: text('slug').notNull().unique(),
  title: text('title').notNull(),
  domain: text('domain').notNull().default('DROIT_DU_TRAVAIL'),
  shortDescription: text('short_description').notNull(),
  definition: text('definition').notNull(),
  legalFramework: text('legal_framework').notNull(),
  conditions: jsonb('conditions').$type<string[]>().notNull().default([]),
  rightsAndObligations: jsonb('rights_and_obligations')
    .$type<{ employers: string[]; workers: string[] }>()
    .notNull()
    .default({ employers: [], workers: [] }),
  procedures: jsonb('procedures').$type<string[]>().notNull().default([]),
  deadlines: jsonb('deadlines')
    .$type<Array<{ label: string; duration: string; reference: string }>>()
    .notNull()
    .default([]),
  exceptions: jsonb('exceptions').$type<string[]>().notNull().default([]),
  practicalExamples: jsonb('practical_examples')
    .$type<Array<{ title: string; scenario: string; application: string }>>()
    .notNull()
    .default([]),
  referenceTexts: jsonb('reference_texts')
    .$type<Array<{ label: string; path: string }>>()
    .notNull()
    .default([]),
  relevantJurisprudence: jsonb('relevant_jurisprudence')
    .$type<Array<{ label: string; path: string }>>()
    .notNull()
    .default([]),
  faq: jsonb('faq')
    .$type<Array<{ question: string; answer: string }>>()
    .notNull()
    .default([]),
  updatedAt: text('updated_at').notNull(),
  author: text('author').notNull(),
  editorialValidator: text('editorial_validator').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

// 9. News Articles (Actualités juridiques vérifiées)
export const newsArticles = pgTable('news_articles', {
  id: text('id').primaryKey(),
  slug: text('slug').notNull().unique(),
  title: text('title').notNull(),
  category: text('category').notNull(),
  stage: text('stage').notNull().default('EN_VIGUEUR'),
  publishedAt: text('published_at').notNull(),
  source: text('source').notNull(),
  sourceRef: text('source_ref').notNull(),
  summary: text('summary').notNull(),
  body: jsonb('body').$type<string[]>().notNull().default([]),
  relatedLinks: jsonb('related_links')
    .$type<Array<{ label: string; path: string }>>()
    .notNull()
    .default([]),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// 10. Practical Resources (Guides, fiches, modèles, formulaires, procédures)
export const practicalResources = pgTable('practical_resources', {
  id: text('id').primaryKey(),
  slug: text('slug').notNull().unique(),
  title: text('title').notNull(),
  kind: text('kind').notNull(),
  audience: text('audience').notNull().default('TOUS'),
  updatedAt: text('updated_at').notNull(),
  summary: text('summary').notNull(),
  disclaimer: text('disclaimer').notNull().default(''),
  sections: jsonb('sections')
    .$type<Array<{ heading: string; items: string[] }>>()
    .notNull()
    .default([]),
  relatedLinks: jsonb('related_links')
    .$type<Array<{ label: string; path: string }>>()
    .notNull()
    .default([]),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

// 11. Glossary Entries (Glossaire juridique A-Z)
export const glossaryEntries = pgTable('glossary_entries', {
  id: text('id').primaryKey(),
  term: text('term').notNull(),
  letter: text('letter').notNull(),
  domain: text('domain').notNull().default('DROIT_DU_TRAVAIL'),
  definition: text('definition').notNull(),
  legalReference: jsonb('legal_reference').$type<{ label: string; path: string } | null>(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// 12. Official Sources (Sources officielles & traçabilité)
export const officialSources = pgTable('official_sources', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  acronym: text('acronym').notNull(),
  category: text('category').notNull(),
  url: text('url').notNull(),
  availability: text('availability').notNull(),
  reusePolicy: text('reuse_policy').notNull(),
  verificationNotes: text('verification_notes').notNull(),
  lastCheckedAt: text('last_checked_at').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// 13. Error Reports (Signalements lecteurs)
export const errorReports = pgTable('error_reports', {
  id: text('id').primaryKey(),
  documentRef: text('document_ref').notNull(),
  documentPath: text('document_path').notNull(),
  category: text('category').notNull(),
  description: text('description').notNull(),
  reporterEmail: text('reporter_email'),
  status: text('status').notNull().default('OUVERT'),
  resolutionNote: text('resolution_note'),
  resolvedBy: text('resolved_by'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// 14. Contact Messages (Messages reçus via /contact)
export const contactMessages = pgTable('contact_messages', {
  id: text('id').primaryKey(),
  senderName: text('sender_name').notNull(),
  senderEmail: text('sender_email').notNull(),
  organization: text('organization'),
  subject: text('subject').notNull(),
  message: text('message').notNull(),
  status: text('status').notNull().default('NOUVEAU'), // NOUVEAU | EN_COURS | TRAITE | ARCHIVE
  internalNote: text('internal_note'),
  handledBy: text('handled_by'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// 15. User Collections (Dossiers thématiques personnels)
export const userCollections = pgTable('user_collections', {
  id: text('id').primaryKey(),
  userUid: text('user_uid')
    .notNull()
    .references(() => users.uid, { onDelete: 'cascade' }),
  name: text('name').notNull(),
  description: text('description').notNull().default(''),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

// 16. User Bookmarks (Favoris juridiques)
export const userBookmarks = pgTable('user_bookmarks', {
  id: text('id').primaryKey(),
  userUid: text('user_uid')
    .notNull()
    .references(() => users.uid, { onDelete: 'cascade' }),
  itemId: text('item_id').notNull(),
  title: text('title').notNull(),
  reference: text('reference').notNull(),
  path: text('path').notNull(),
  type: text('type').notNull(),
  collectionId: text('collection_id').references(() => userCollections.id, { onDelete: 'set null' }),
  addedAt: timestamp('added_at').defaultNow().notNull(),
});

// 17. User Legal Alerts (Alertes de veille juridique)
export const userAlerts = pgTable('user_alerts', {
  id: text('id').primaryKey(),
  userUid: text('user_uid').references(() => users.uid, { onDelete: 'cascade' }),
  topic: text('topic').notNull(),
  frequency: text('frequency').notNull().default('HEBDOMADAIRE'),
  active: boolean('active').notNull().default(true),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

// 18. User Saved Searches & Personal Notes
export const userSavedSearches = pgTable('user_saved_searches', {
  id: text('id').primaryKey(),
  userUid: text('user_uid')
    .notNull()
    .references(() => users.uid, { onDelete: 'cascade' }),
  label: text('label').notNull(),
  queryString: text('query_string').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const userNotes = pgTable('user_notes', {
  id: text('id').primaryKey(),
  userUid: text('user_uid')
    .notNull()
    .references(() => users.uid, { onDelete: 'cascade' }),
  targetId: text('target_id').notNull(),
  content: text('content').notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// 19. Immutable Editorial Audit Logs
export const auditLogs = pgTable('audit_logs', {
  id: text('id').primaryKey(),
  timestamp: timestamp('timestamp').defaultNow().notNull(),
  actor: text('actor').notNull(),
  actorUid: text('actor_uid'),
  role: text('role').notNull(),
  action: text('action').notNull(),
  resourceType: text('resource_type').notNull().default('SYSTEME'),
  target: text('target').notNull(),
  details: text('details').notNull(),
});

// 20. Platform Settings (Paramètres généraux)
export const siteSettings = pgTable('site_settings', {
  key: text('key').primaryKey(),
  label: text('label').notNull(),
  category: text('category').notNull().default('GENERAL'),
  value: text('value').notNull(),
  description: text('description').notNull().default(''),
  updatedBy: text('updated_by').notNull().default('Système'),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// Relations
export const legalCodesRelations = relations(legalCodes, ({ many }) => ({
  articles: many(codeArticles),
}));

export const codeArticlesRelations = relations(codeArticles, ({ one }) => ({
  code: one(legalCodes, {
    fields: [codeArticles.codeId],
    references: [legalCodes.id],
  }),
}));

export const usersRelations = relations(users, ({ many }) => ({
  collections: many(userCollections),
  bookmarks: many(userBookmarks),
  alerts: many(userAlerts),
  savedSearches: many(userSavedSearches),
  notes: many(userNotes),
}));

export const userCollectionsRelations = relations(userCollections, ({ one, many }) => ({
  owner: one(users, {
    fields: [userCollections.userUid],
    references: [users.uid],
  }),
  bookmarks: many(userBookmarks),
}));

export const userBookmarksRelations = relations(userBookmarks, ({ one }) => ({
  owner: one(users, {
    fields: [userBookmarks.userUid],
    references: [users.uid],
  }),
  collection: one(userCollections, {
    fields: [userBookmarks.collectionId],
    references: [userCollections.id],
  }),
}));
