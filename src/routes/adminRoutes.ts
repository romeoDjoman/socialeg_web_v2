import express from 'express';
import { eq, inArray } from 'drizzle-orm';
import { z } from 'zod';
import { db } from '../db/index.ts';
import {
  analyses,
  appointments,
  categories,
  cmsPages,
  codeArticles,
  collectiveAgreements,
  contactMessages,
  courtDecisions,
  errorReports,
  experts,
  glossaryEntries,
  hrToolConfigs,
  internationalInstruments,
  legalCodes,
  legalDocuments,
  magazines,
  newsArticles,
  notifications,
  officialSources,
  practicalResources,
  siteSettings,
  subscriptionPlans,
  topicDossiers,
  userAlerts,
  users,
} from '../db/schema.ts';
import { isSafeMediaUrl } from '../data/cmsDefaults.ts';
import {
  ADMIN_TABLES,
  createNotificationRecord,
  deleteResourceRecords,
  getAdminOverviewStats,
  listResourceRecords,
  writeAuditLog,
  type AdminTableName,
} from '../db/repository.ts';
import { ensureDatabaseSeeded, reseedMissingCorpus } from '../db/seed.ts';
import {
  canAccessResource,
  canDeleteResource,
  canWriteResource,
  sanitizeHttpUrl,
  slugifyFrench,
  type AdminResourceKey,
} from '../lib/adminEngine.ts';
import { canTransitionWorkflow, detectPotentialDuplicates } from '../lib/editorialWorkflow.ts';
import { requireAuth, requireStaff, requireSuperAdmin, type AuthRequest } from '../middleware/auth.ts';
import {
  activateUserSubscription,
  getPlanDefinitionFromDb,
  revokeUserSubscription,
} from '../services/subscriptionService.ts';
import type { EditorialWorkflowStatus, SubscriptionPlanCode, UserRole } from '../types/legal';

const router = express.Router();

router.use(requireAuth, requireStaff);

function isValidTableName(value: string): value is AdminTableName {
  return Object.prototype.hasOwnProperty.call(ADMIN_TABLES, value);
}

const dateStr = z.string().min(4).max(32);
const optionalUrl = z
  .string()
  .max(500)
  .optional()
  .nullable()
  .transform((v) => (v ? sanitizeHttpUrl(v) || null : null));

const legalStatusEnum = z.enum([
  'EN_VIGUEUR',
  'MODIFIE',
  'ABROGE',
  'PARTIELLEMENT_ABROGE',
  'ENTREE_EN_VIGUEUR_DIFFEREE',
  'STATUT_A_VERIFIER',
]);

const domainEnum = z.enum([
  'DROIT_DU_TRAVAIL',
  'PREVOYANCE_SOCIALE',
  'NORMES_INTERNATIONALES',
  'RELATIONS_COLLECTIVES',
  'PROTECTION_MALADIE',
]);

const consolidationEnum = z.enum(['OFFICIELLE', 'CONSOLIDATION_SOCIALEG', 'SYNTHESE_DOCUMENTAIRE']);

const workflowEnum = z.enum(['BROUILLON', 'IMPORTE', 'EN_VERIFICATION', 'VALIDE', 'PUBLIE', 'ARCHIVE']);

const userRoleEnum = z.enum([
  'SUPER_ADMIN',
  'ADMIN_DOCUMENTAIRE',
  'JURISTE_VALIDATEUR',
  'EDITEUR_JURIDIQUE',
  'CONTRIBUTEUR',
  'UTILISATEUR',
]);

// GET /api/v1/admin/overview
router.get('/overview', async (_req: AuthRequest, res) => {
  try {
    await ensureDatabaseSeeded();
    const overview = await getAdminOverviewStats();
    res.json(overview);
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Impossible de charger le tableau de bord.' });
  }
});

// GET /api/v1/admin/global-search?q=...
router.get('/global-search', async (req: AuthRequest, res) => {
  try {
    await ensureDatabaseSeeded();
    const q = typeof req.query.q === 'string' ? req.query.q.trim().toLowerCase() : '';
    if (!q) return res.json({ items: [] });

    const role = req.dbUser!.role;
    const targets: AdminTableName[] = [
      'legal_codes',
      'code_articles',
      'legal_documents',
      'court_decisions',
      'collective_agreements',
      'international_instruments',
      'topic_dossiers',
      'news_articles',
      'practical_resources',
      'analyses',
      'magazines',
      'experts',
      'appointments',
      'glossary_entries',
      'official_sources',
      'error_reports',
      'contact_messages',
      'users',
      'site_settings',
    ].filter((r) => canAccessResource(role, r as AdminResourceKey)) as AdminTableName[];

    const results: Array<{ resource: AdminTableName; id: string; title: string; subtitle: string }> = [];

    await Promise.all(
      targets.map(async (resource) => {
        const rows = (await listResourceRecords(resource)) as Array<Record<string, unknown>>;
        for (const row of rows) {
          const title = String(
            row.title || row.number || row.term || row.name || row.subject || row.documentRef || row.label || row.key || ''
          );
          const subtitle = String(
            row.reference || row.decisionNumber || row.code || row.email || row.acronym || row.category || row.slug || ''
          );
          if (`${title} ${subtitle}`.toLowerCase().includes(q)) {
            results.push({
              resource,
              id: String(row.id ?? row.uid ?? row.key ?? ''),
              title,
              subtitle,
            });
          }
          if (results.length >= 30) break;
        }
      })
    );

    res.json({ items: results.slice(0, 30) });
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Erreur lors de la recherche globale.' });
  }
});

// GET /api/v1/admin/resources/:resource
router.get('/resources/:resource', async (req: AuthRequest, res) => {
  const { resource } = req.params;
  if (!isValidTableName(resource)) {
    return res.status(404).json({ error: `Ressource inconnue : ${resource}` });
  }
  if (!canAccessResource(req.dbUser!.role, resource)) {
    return res.status(403).json({ error: 'Vous n’avez pas accès à cette ressource.' });
  }
  try {
    await ensureDatabaseSeeded();
    const items = await listResourceRecords(resource);
    res.json({ resource, total: items.length, items });
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Impossible de charger les données.' });
  }
});

// POST /api/v1/admin/resources/:resource
router.post('/resources/:resource', async (req: AuthRequest, res) => {
  const { resource } = req.params;
  if (!isValidTableName(resource)) {
    return res.status(404).json({ error: `Ressource inconnue : ${resource}` });
  }
  if (!canWriteResource(req.dbUser!.role, resource)) {
    return res.status(403).json({ error: 'Votre rôle ne permet pas la création sur cette ressource.' });
  }

  try {
    await ensureDatabaseSeeded();
    const actor = req.dbUser!.name;
    const actorUid = req.dbUser!.uid;
    const role = req.dbUser!.role;
    const today = new Date().toISOString().slice(0, 10);

    if (resource === 'legal_codes') {
      const schema = z.object({
        title: z.string().min(3).max(250),
        officialTitle: z.string().min(3).max(400),
        slug: z.string().optional(),
        reference: z.string().min(2).max(160),
        domain: domainEnum.default('DROIT_DU_TRAVAIL'),
        adoptionDate: dateStr.default(today),
        promulgationDate: dateStr.default(today),
        publicationDate: dateStr.default(today),
        effectiveDate: dateStr.default(today),
        issuingAuthority: z.string().min(2).max(200),
        officialSource: z.string().min(2).max(200),
        sourceReference: z.string().min(2).max(300),
        sourceUrl: optionalUrl,
        pdfAvailable: z.boolean().default(false),
        pdfNotice: z.string().max(500).default(''),
        status: legalStatusEnum.default('EN_VIGUEUR'),
        consolidationType: consolidationEnum.default('CONSOLIDATION_SOCIALEG'),
        lastVerifiedAt: dateStr.default(today),
        description: z.string().min(10).max(2000),
        hierarchy: z.array(z.any()).default([]),
        modifyingTexts: z.array(z.any()).default([]),
        timelineDates: z.array(z.any()).default([]),
      });
      const parsed = schema.safeParse(req.body);
      if (!parsed.success) return res.status(400).json({ error: 'Données du code invalides.', details: parsed.error.flatten() });
      const d = parsed.data;
      const slug = d.slug?.trim() ? slugifyFrench(d.slug) : slugifyFrench(d.title) || `code-${Date.now()}`;
      const id = `code-${Date.now()}`;
      const [created] = await db
        .insert(legalCodes)
        .values({ ...d, id, slug, updatedAt: new Date() })
        .returning();
      await writeAuditLog({ actor, actorUid, role, action: 'CREATE', resourceType: resource, target: created.title, details: `Code créé (${created.reference})` });
      return res.status(201).json({ item: created });
    }

    if (resource === 'code_articles') {
      const schema = z.object({
        codeId: z.string().min(1),
        number: z.string().min(1).max(100),
        title: z.string().max(300).optional().nullable(),
        nodeId: z.string().max(120).default(''),
        hierarchyPath: z.array(z.string()).default([]),
        status: legalStatusEnum.default('EN_VIGUEUR'),
        effectiveDate: dateStr.default(today),
        officialSource: z.string().min(2).max(200).default('JORCI'),
        sourceReference: z.string().min(2).max(300).default('Code officiel'),
        lastVerifiedAt: dateStr.default(today),
        isVerbatimVerified: z.boolean().default(false),
        availabilityNote: z.string().max(500).optional().nullable(),
        versions: z.array(z.any()).default([]),
        relatedArticleIds: z.array(z.string()).default([]),
        relatedTopicSlugs: z.array(z.string()).default([]),
        editorialCommentary: z.any().optional().nullable(),
        sortOrder: z.number().int().default(0),
      });
      const parsed = schema.safeParse(req.body);
      if (!parsed.success) return res.status(400).json({ error: 'Données de l’article invalides.', details: parsed.error.flatten() });
      const d = parsed.data;
      const [parentCode] = await db.select().from(legalCodes).where(eq(legalCodes.id, d.codeId)).limit(1);
      if (!parentCode) return res.status(404).json({ error: 'Code parent introuvable.' });

      const id = `${slugifyFrench(parentCode.slug).slice(0, 8)}-${slugifyFrench(d.number)}-${Date.now().toString(36)}`;
      const versions =
        d.versions.length > 0
          ? d.versions
          : [
              {
                id: `v-${Date.now()}`,
                versionLabel: 'Version initiale',
                validFrom: d.effectiveDate,
                modifyingTextRef: parentCode.reference,
                sourceJustification: d.sourceReference,
                consolidationType: 'CONSOLIDATION_SOCIALEG',
                validatedBy: actor,
                validatedAt: today,
                status: d.status,
                content: ['Disposition à compléter dans l’éditeur de versions.'],
              },
            ];

      const [created] = await db
        .insert(codeArticles)
        .values({
          ...d,
          id,
          codeSlug: parentCode.slug,
          title: d.title || null,
          availabilityNote: d.availabilityNote || null,
          editorialCommentary: d.editorialCommentary || null,
          versions,
          updatedAt: new Date(),
        })
        .returning();
      await writeAuditLog({ actor, actorUid, role, action: 'CREATE', resourceType: resource, target: `${parentCode.title} · ${created.number}`, details: 'Nouvel article codifié ajouté.' });
      return res.status(201).json({ item: created });
    }

    if (resource === 'legal_documents') {
      const schema = z.object({
        title: z.string().min(5).max(300),
        officialTitle: z.string().max(400).optional(),
        slug: z.string().optional(),
        category: z.enum(['LOI', 'ORDONNANCE', 'DECRET', 'ARRETE']),
        domain: domainEnum.default('DROIT_DU_TRAVAIL'),
        reference: z.string().min(3).max(160),
        adoptionDate: dateStr.default(today),
        promulgationDate: z.string().max(32).optional().nullable(),
        publicationDate: dateStr.default(today),
        effectiveDate: dateStr.default(today),
        issuingAuthority: z.string().min(2).max(200),
        officialSource: z.string().min(2).max(200),
        sourceReference: z.string().max(300).optional(),
        sourceUrl: optionalUrl,
        pdfAvailable: z.boolean().default(false),
        pdfNotice: z.string().max(500).default(''),
        status: legalStatusEnum.default('STATUT_A_VERIFIER'),
        consolidationType: consolidationEnum.default('CONSOLIDATION_SOCIALEG'),
        summary: z.string().min(10).max(2000),
        keywords: z.array(z.string()).default([]),
        relatedSlugs: z.array(z.string()).default([]),
        contentText: z.string().optional(),
        versions: z.array(z.any()).optional(),
        isImport: z.boolean().optional(),
      });
      const parsed = schema.safeParse(req.body);
      if (!parsed.success) return res.status(400).json({ error: 'Champs documentaires invalides.', details: parsed.error.flatten() });
      const d = parsed.data;

      const existingDocs = await db.select({ id: legalDocuments.id, title: legalDocuments.title, reference: legalDocuments.reference }).from(legalDocuments);
      const duplicates = detectPotentialDuplicates({ title: d.title, reference: d.reference }, existingDocs);

      const id = `${d.isImport ? 'doc-imp' : 'doc'}-${Date.now()}`;
      const slug = d.slug?.trim() ? slugifyFrench(d.slug) : `${slugifyFrench(d.reference)}-${Date.now().toString(36)}`;
      const workflowStatus: EditorialWorkflowStatus = d.isImport ? 'IMPORTE' : 'BROUILLON';
      const paragraphs = (d.contentText || d.summary)
        .split(/\n+/)
        .map((p) => p.trim())
        .filter(Boolean);

      const versions =
        d.versions && d.versions.length > 0
          ? d.versions
          : [
              {
                id: `v-${Date.now()}`,
                versionLabel: d.isImport ? 'Import structuré (non validé)' : 'Brouillon initial',
                validFrom: d.effectiveDate,
                modifyingText: d.reference,
                sourceJustification: d.officialSource,
                consolidationType: d.consolidationType,
                validatedBy: 'En attente de validation',
                validatedAt: today,
                status: 'STATUT_A_VERIFIER',
                sections: [{ heading: 'Dispositions du texte', paragraphs }],
              },
            ];

      const [created] = await db
        .insert(legalDocuments)
        .values({
          id,
          slug,
          title: d.title,
          officialTitle: d.officialTitle || d.title,
          category: d.category,
          domain: d.domain,
          reference: d.reference,
          adoptionDate: d.adoptionDate,
          promulgationDate: d.promulgationDate || null,
          publicationDate: d.publicationDate,
          effectiveDate: d.effectiveDate,
          issuingAuthority: d.issuingAuthority,
          officialSource: d.officialSource,
          sourceReference: d.sourceReference || `${d.officialSource} — ${d.reference}`,
          sourceUrl: d.sourceUrl,
          pdfAvailable: d.pdfAvailable,
          pdfNotice: d.pdfNotice || 'Texte en cours de vérification éditoriale.',
          status: 'STATUT_A_VERIFIER',
          consolidationType: d.consolidationType,
          lastVerifiedAt: today,
          summary: d.summary,
          keywords: d.keywords.length ? d.keywords : [d.category.toLowerCase(), d.reference],
          relatedSlugs: d.relatedSlugs,
          versions,
          workflowStatus,
          isDemoData: false,
          updatedAt: new Date(),
        })
        .returning();

      await writeAuditLog({
        actor,
        actorUid,
        role,
        action: d.isImport ? 'IMPORT_DOCUMENT' : 'CREATE',
        resourceType: resource,
        target: `${created.reference} (${created.id})`,
        details: `Créé au statut ${workflowStatus}${duplicates.length ? ` · ${duplicates.length} doublon(s) potentiel(s)` : ''}`,
      });
      return res.status(201).json({ item: created, duplicates });
    }

    if (resource === 'court_decisions') {
      const schema = z.object({
        title: z.string().min(5).max(300),
        slug: z.string().optional(),
        jurisdiction: z.string().min(2).max(200),
        formation: z.string().min(2).max(200),
        decisionDate: dateStr.default(today),
        decisionNumber: z.string().min(1).max(100),
        litigationNature: z.string().min(2).max(200),
        domain: domainEnum.default('DROIT_DU_TRAVAIL'),
        status: legalStatusEnum.default('EN_VIGUEUR'),
        keywords: z.array(z.string()).default([]),
        facts: z.string().min(5).max(5000),
        procedure: z.string().min(5).max(5000),
        legalQuestions: z.array(z.string()).default([]),
        motifs: z.string().min(5).max(8000),
        dispositif: z.string().min(5).max(4000),
        citedTexts: z.array(z.object({ label: z.string(), path: z.string() })).default([]),
        source: z.string().min(2).max(250),
        anonymizationStatus: z.string().default('Anonymisée (noms des parties masqués)'),
        fullTextAvailable: z.boolean().default(false),
        fullTextNotice: z.string().default(''),
        editorialSummary: z.string().min(5).max(3000),
        isReferenceNotice: z.boolean().default(false),
      });
      const parsed = schema.safeParse(req.body);
      if (!parsed.success) return res.status(400).json({ error: 'Données jurisprudentielles invalides.', details: parsed.error.flatten() });
      const d = parsed.data;
      const id = `jur-${Date.now()}`;
      const slug = d.slug?.trim() ? slugifyFrench(d.slug) : `${slugifyFrench(d.title).slice(0, 70)}-${Date.now().toString(36)}`;
      const [created] = await db.insert(courtDecisions).values({ ...d, id, slug, updatedAt: new Date() }).returning();
      await writeAuditLog({ actor, actorUid, role, action: 'CREATE', resourceType: resource, target: `${created.decisionNumber} · ${created.jurisdiction}`, details: created.title });
      return res.status(201).json({ item: created });
    }

    if (resource === 'collective_agreements') {
      const schema = z.object({
        title: z.string().min(5).max(300),
        slug: z.string().optional(),
        sector: z.string().min(2).max(200),
        branch: z.string().min(2).max(200),
        signatureDate: dateStr.default(today),
        effectiveDate: dateStr.default(today),
        scope: z.string().min(3).max(500),
        signatories: z.object({ employers: z.array(z.string()), unions: z.array(z.string()) }).default({ employers: [], unions: [] }),
        status: legalStatusEnum.default('EN_VIGUEUR'),
        extensionInfo: z.string().default(''),
        officialSource: z.string().min(2).max(250),
        lastVerifiedAt: dateStr.default(today),
        summary: z.string().min(10).max(3000),
        keyProvisions: z.array(z.object({ articleRef: z.string(), title: z.string(), content: z.string() })).default([]),
        amendments: z.array(z.object({ date: z.string(), title: z.string(), scope: z.string(), status: z.string() })).default([]),
        relatedCodeArticlePaths: z.array(z.object({ label: z.string(), path: z.string() })).default([]),
      });
      const parsed = schema.safeParse(req.body);
      if (!parsed.success) return res.status(400).json({ error: 'Données de convention collective invalides.', details: parsed.error.flatten() });
      const d = parsed.data;
      const id = `cc-${Date.now()}`;
      const slug = d.slug?.trim() ? slugifyFrench(d.slug) : `${slugifyFrench(d.title).slice(0, 70)}-${Date.now().toString(36)}`;
      const [created] = await db.insert(collectiveAgreements).values({ ...d, id, slug, updatedAt: new Date() }).returning();
      await writeAuditLog({ actor, actorUid, role, action: 'CREATE', resourceType: resource, target: created.title, details: `Secteur : ${created.sector}` });
      return res.status(201).json({ item: created });
    }

    if (resource === 'international_instruments') {
      const schema = z.object({
        code: z.string().min(2).max(60),
        title: z.string().min(5).max(300),
        slug: z.string().optional(),
        organization: z.string().min(2).max(200),
        adoptionDate: dateStr.default(today),
        signatureInfo: z.string().default(''),
        ratificationDate: z.string().optional().nullable(),
        entryIntoForceCI: z.string().optional().nullable(),
        domesticApplicability: z.string().min(3).max(1000),
        legalScope: z.string().min(3).max(1000),
        status: legalStatusEnum.default('EN_VIGUEUR'),
        officialSource: z.string().min(2).max(250),
        sourceUrl: optionalUrl,
        lastVerifiedAt: dateStr.default(today),
        summary: z.string().min(10).max(3000),
        keyObligations: z.array(z.string()).default([]),
        relatedCodeArticlePaths: z.array(z.object({ label: z.string(), path: z.string() })).default([]),
      });
      const parsed = schema.safeParse(req.body);
      if (!parsed.success) return res.status(400).json({ error: 'Données de norme internationale invalides.', details: parsed.error.flatten() });
      const d = parsed.data;
      const id = `intl-${Date.now()}`;
      const slug = d.slug?.trim() ? slugifyFrench(d.slug) : `${slugifyFrench(d.code)}-${Date.now().toString(36)}`;
      const [created] = await db
        .insert(internationalInstruments)
        .values({ ...d, id, slug, sourceUrl: d.sourceUrl || '', ratificationDate: d.ratificationDate || null, entryIntoForceCI: d.entryIntoForceCI || null, updatedAt: new Date() })
        .returning();
      await writeAuditLog({ actor, actorUid, role, action: 'CREATE', resourceType: resource, target: `${created.code} · ${created.title}`, details: created.organization });
      return res.status(201).json({ item: created });
    }

    if (resource === 'topic_dossiers') {
      const schema = z.object({
        title: z.string().min(3).max(250),
        slug: z.string().optional(),
        domain: domainEnum.default('DROIT_DU_TRAVAIL'),
        shortDescription: z.string().min(10).max(600),
        definition: z.string().min(10).max(3000),
        legalFramework: z.string().min(10).max(3000),
        conditions: z.array(z.string()).default([]),
        rightsAndObligations: z.object({ employers: z.array(z.string()), workers: z.array(z.string()) }).default({ employers: [], workers: [] }),
        procedures: z.array(z.string()).default([]),
        deadlines: z.array(z.object({ label: z.string(), duration: z.string(), reference: z.string() })).default([]),
        exceptions: z.array(z.string()).default([]),
        practicalExamples: z.array(z.object({ title: z.string(), scenario: z.string(), application: z.string() })).default([]),
        referenceTexts: z.array(z.object({ label: z.string(), path: z.string() })).default([]),
        relevantJurisprudence: z.array(z.object({ label: z.string(), path: z.string() })).default([]),
        faq: z.array(z.object({ question: z.string(), answer: z.string() })).default([]),
        updatedAt: dateStr.default(today),
        author: z.string().default(actor),
        editorialValidator: z.string().default('Comité éditorial Socialeg'),
      });
      const parsed = schema.safeParse(req.body);
      if (!parsed.success) return res.status(400).json({ error: 'Données du dossier thématique invalides.', details: parsed.error.flatten() });
      const d = parsed.data;
      const id = `topic-${Date.now()}`;
      const slug = d.slug?.trim() ? slugifyFrench(d.slug) : `${slugifyFrench(d.title)}-${Date.now().toString(36)}`;
      const [created] = await db.insert(topicDossiers).values({ ...d, id, slug }).returning();
      await writeAuditLog({ actor, actorUid, role, action: 'CREATE', resourceType: resource, target: created.title, details: `Domaine : ${created.domain}` });
      return res.status(201).json({ item: created });
    }

    if (resource === 'news_articles') {
      const schema = z.object({
        title: z.string().min(5).max(300),
        slug: z.string().optional(),
        category: z.enum([
          'REFORMES_LEGISLATIVES',
          'DECRETS_ARRETES',
          'JURISPRUDENCE',
          'PROTECTION_SOCIALE',
          'RELATIONS_PROFESSIONNELLES',
          'PUBLICATIONS_ADMINISTRATIVES',
          'NORMES_INTERNATIONALES',
        ]),
        stage: z.enum(['ANNONCE_REFORME', 'PROJET_TEXTE', 'TEXTE_ADOPTE', 'EN_VIGUEUR']).default('EN_VIGUEUR'),
        publishedAt: dateStr.default(today),
        source: z.string().min(2).max(200),
        sourceRef: z.string().min(2).max(250),
        summary: z.string().min(10).max(1500),
        body: z.array(z.string()).default([]),
        relatedLinks: z.array(z.object({ label: z.string(), path: z.string() })).default([]),
      });
      const parsed = schema.safeParse(req.body);
      if (!parsed.success) return res.status(400).json({ error: 'Données de l’actualité invalides.', details: parsed.error.flatten() });
      const d = parsed.data;
      const id = `news-${Date.now()}`;
      const slug = d.slug?.trim() ? slugifyFrench(d.slug) : `${slugifyFrench(d.title).slice(0, 70)}-${Date.now().toString(36)}`;
      const [created] = await db.insert(newsArticles).values({ ...d, id, slug, updatedAt: new Date() }).returning();
      await createNotificationRecord({
        userUid: null,
        title: `Nouvelle actualité : ${created.title}`,
        body: created.summary.slice(0, 220),
        category: 'ACTUALITE',
        linkPath: `/actualites/${created.slug}`,
      });
      await writeAuditLog({ actor, actorUid, role, action: 'CREATE', resourceType: resource, target: created.title, details: `${created.category} · ${created.stage}` });
      return res.status(201).json({ item: created });
    }

    if (resource === 'practical_resources') {
      const schema = z.object({
        title: z.string().min(4).max(250),
        slug: z.string().optional(),
        kind: z.enum([
          'GUIDE_PRATIQUE',
          'FICHE_JURIDIQUE',
          'FORMULAIRE_ADMINISTRATIF',
          'MODELE_DOCUMENT',
          'PROCEDURE_SOCIALE',
          'CALENDRIER_OBLIGATIONS',
          'REPERTOIRE_INSTITUTIONNEL',
        ]),
        audience: z.enum(['EMPLOYEURS', 'SALARIES', 'TOUS']).default('TOUS'),
        updatedAt: dateStr.default(today),
        summary: z.string().min(10).max(1500),
        disclaimer: z.string().max(1000).default('Fiche informative Socialeg — ne remplace pas un conseil juridique individualisé.'),
        sections: z.array(z.object({ heading: z.string(), items: z.array(z.string()) })).default([]),
        relatedLinks: z.array(z.object({ label: z.string(), path: z.string() })).default([]),
      });
      const parsed = schema.safeParse(req.body);
      if (!parsed.success) return res.status(400).json({ error: 'Données de ressource pratique invalides.', details: parsed.error.flatten() });
      const d = parsed.data;
      const id = `res-${Date.now()}`;
      const slug = d.slug?.trim() ? slugifyFrench(d.slug) : `${slugifyFrench(d.title).slice(0, 70)}-${Date.now().toString(36)}`;
      const [created] = await db.insert(practicalResources).values({ ...d, id, slug }).returning();
      await writeAuditLog({ actor, actorUid, role, action: 'CREATE', resourceType: resource, target: created.title, details: `${created.kind} · ${created.audience}` });
      return res.status(201).json({ item: created });
    }

    if (resource === 'glossary_entries') {
      const schema = z.object({
        term: z.string().min(2).max(160),
        letter: z.string().min(1).max(2).optional(),
        domain: domainEnum.default('DROIT_DU_TRAVAIL'),
        definition: z.string().min(10).max(3000),
        legalReference: z.object({ label: z.string(), path: z.string() }).optional().nullable(),
      });
      const parsed = schema.safeParse(req.body);
      if (!parsed.success) return res.status(400).json({ error: 'Entrée de glossaire invalide.', details: parsed.error.flatten() });
      const d = parsed.data;
      const letter = (d.letter || d.term.trim()[0] || 'A').toUpperCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
      const id = `gloss-${Date.now()}`;
      const [created] = await db
        .insert(glossaryEntries)
        .values({ id, term: d.term.trim(), letter, domain: d.domain, definition: d.definition, legalReference: d.legalReference || null, updatedAt: new Date() })
        .returning();
      await writeAuditLog({ actor, actorUid, role, action: 'CREATE', resourceType: resource, target: created.term, details: `Lettre ${created.letter}` });
      return res.status(201).json({ item: created });
    }

    if (resource === 'official_sources') {
      const schema = z.object({
        name: z.string().min(3).max(250),
        acronym: z.string().min(2).max(40),
        category: z.enum(['JOURNAL_OFFICIEL', 'GOUVERNEMENT', 'INSTITUTION_SOCIALE', 'JURIDICTION', 'ORGANISATION_INTERNATIONALE']),
        url: z.string().min(5).max(500),
        availability: z.string().min(3).max(400),
        reusePolicy: z.string().min(3).max(500),
        verificationNotes: z.string().min(3).max(1000),
        lastCheckedAt: dateStr.default(today),
      });
      const parsed = schema.safeParse(req.body);
      if (!parsed.success) return res.status(400).json({ error: 'Source officielle invalide.', details: parsed.error.flatten() });
      const d = parsed.data;
      const safeUrl = sanitizeHttpUrl(d.url);
      if (!safeUrl) return res.status(400).json({ error: 'URL de source invalide (http:// ou https:// requis).' });
      const id = `src-${Date.now()}`;
      const [created] = await db.insert(officialSources).values({ ...d, id, url: safeUrl, updatedAt: new Date() }).returning();
      await writeAuditLog({ actor, actorUid, role, action: 'CREATE', resourceType: resource, target: `${created.acronym} · ${created.name}`, details: safeUrl });
      return res.status(201).json({ item: created });
    }

    if (resource === 'user_alerts') {
      const schema = z.object({
        topic: z.string().min(2).max(200),
        frequency: z.enum(['IMMEDIATE', 'HEBDOMADAIRE', 'MENSUELLE']).default('HEBDOMADAIRE'),
        active: z.boolean().default(true),
        userUid: z.string().optional().nullable(),
      });
      const parsed = schema.safeParse(req.body);
      if (!parsed.success) return res.status(400).json({ error: 'Alerte invalide.' });
      const [created] = await db
        .insert(userAlerts)
        .values({
          id: `alert-${Date.now()}`,
          topic: parsed.data.topic,
          frequency: parsed.data.frequency,
          active: parsed.data.active,
          userUid: parsed.data.userUid || req.dbUser!.uid,
        })
        .returning();
      await writeAuditLog({ actor, actorUid, role, action: 'CREATE', resourceType: resource, target: created.topic, details: `Fréquence : ${created.frequency}` });
      return res.status(201).json({ item: created });
    }

    if (resource === 'site_settings') {
      const schema = z.object({
        key: z.string().min(2).max(80).regex(/^[a-z0-9_]+$/),
        label: z.string().min(2).max(160),
        category: z.string().min(2).max(60).default('GENERAL'),
        value: z.string().max(3000),
        description: z.string().max(500).default(''),
      });
      const parsed = schema.safeParse(req.body);
      if (!parsed.success) return res.status(400).json({ error: 'Paramètre invalide (clé alphanumérique snake_case requise).' });
      const [created] = await db
        .insert(siteSettings)
        .values({ ...parsed.data, updatedBy: actor, updatedAt: new Date() })
        .onConflictDoUpdate({
          target: siteSettings.key,
          set: {
            label: parsed.data.label,
            category: parsed.data.category,
            value: parsed.data.value,
            description: parsed.data.description,
            updatedBy: actor,
            updatedAt: new Date(),
          },
        })
        .returning();
      await writeAuditLog({ actor, actorUid, role, action: 'UPSERT_SETTING', resourceType: resource, target: created.key, details: created.label });
      return res.status(201).json({ item: created });
    }

    if (resource === 'categories') {
      const schema = z.object({
        name: z.string().min(2).max(120),
        slug: z.string().optional(),
        colorCode: z.string().regex(/^#[0-9A-Fa-f]{6}$/).default('#2A4DD0'),
      });
      const parsed = schema.safeParse(req.body);
      if (!parsed.success) return res.status(400).json({ error: 'Catégorie éditoriale invalide.' });
      const d = parsed.data;
      const id = `cat-${Date.now()}`;
      const slug = d.slug?.trim() ? slugifyFrench(d.slug) : slugifyFrench(d.name);
      const [created] = await db.insert(categories).values({ id, name: d.name, slug, colorCode: d.colorCode }).returning();
      await writeAuditLog({ actor, actorUid, role, action: 'CREATE', resourceType: resource, target: created.name, details: created.colorCode });
      return res.status(201).json({ item: created });
    }

    if (resource === 'experts') {
      const schema = z.object({
        fullName: z.string().min(3).max(160),
        slug: z.string().optional(),
        profession: z.string().min(2).max(180),
        speciality: z.string().min(2).max(180).default('Droit social'),
        bio: z.string().min(10).max(3000),
        avatarUrl: optionalUrl,
        email: z.string().email().optional().nullable().or(z.literal('')),
        phone: z.string().max(40).optional().nullable(),
        organization: z.string().max(200).optional().nullable(),
        availability: z.string().max(250).optional().nullable(),
        isActive: z.boolean().default(true),
      });
      const parsed = schema.safeParse(req.body);
      if (!parsed.success) return res.status(400).json({ error: 'Profil expert invalide.', details: parsed.error.flatten() });
      const d = parsed.data;
      const id = `exp-${Date.now()}`;
      const slug = d.slug?.trim() ? slugifyFrench(d.slug) : `${slugifyFrench(d.fullName)}-${Date.now().toString(36)}`;
      const [created] = await db
        .insert(experts)
        .values({
          id,
          slug,
          fullName: d.fullName,
          profession: d.profession,
          speciality: d.speciality,
          bio: d.bio,
          avatarUrl: d.avatarUrl,
          email: d.email || null,
          phone: d.phone || null,
          organization: d.organization || null,
          availability: d.availability || null,
          isActive: d.isActive,
          updatedAt: new Date(),
        })
        .returning();
      await writeAuditLog({ actor, actorUid, role, action: 'CREATE', resourceType: resource, target: created.fullName, details: created.speciality });
      return res.status(201).json({ item: created });
    }

    if (resource === 'analyses') {
      const schema = z.object({
        title: z.string().min(5).max(300),
        slug: z.string().optional(),
        excerpt: z.string().min(10).max(1500),
        content: z.string().min(30).max(50000),
        categoryId: z.string().min(1).default('cat-2'),
        expertId: z.string().min(1).default('exp-1'),
        readingTimeMinutes: z.number().int().min(1).max(60).default(6),
        isPremium: z.boolean().default(true),
        status: z.enum(['DRAFT', 'PUBLISHED']).default('PUBLISHED'),
        publishedAt: dateStr.default(today),
      });
      const parsed = schema.safeParse(req.body);
      if (!parsed.success) return res.status(400).json({ error: 'Données d’analyse doctrinale invalides.', details: parsed.error.flatten() });
      const d = parsed.data;
      const id = `ana-${Date.now()}`;
      const slug = d.slug?.trim() ? slugifyFrench(d.slug) : `${slugifyFrench(d.title).slice(0, 70)}-${Date.now().toString(36)}`;
      const [created] = await db
        .insert(analyses)
        .values({ ...d, id, slug, viewCount: 0, updatedAt: new Date() })
        .returning();
      if (created.status === 'PUBLISHED') {
        await createNotificationRecord({
          userUid: null,
          title: `Nouvelle analyse : ${created.title}`,
          body: created.excerpt.slice(0, 220),
          category: 'ANALYSE',
          linkPath: `/analyses/${created.slug}`,
        });
      }
      await writeAuditLog({ actor, actorUid, role, action: 'CREATE', resourceType: resource, target: created.title, details: `${created.status} · Pro: ${created.isPremium}` });
      return res.status(201).json({ item: created });
    }

    if (resource === 'magazines') {
      const schema = z.object({
        title: z.string().min(3).max(250),
        slug: z.string().optional(),
        description: z.string().min(10).max(2500),
        issueNumber: z.string().min(1).max(60).default('N° Hors-série'),
        publishedDate: dateStr.default(today),
        coverImageUrl: optionalUrl,
        pdfUrl: optionalUrl,
        isPremium: z.boolean().default(true),
        status: z.enum(['DRAFT', 'PUBLISHED']).default('PUBLISHED'),
      });
      const parsed = schema.safeParse(req.body);
      if (!parsed.success) return res.status(400).json({ error: 'Données de revue / magazine invalides.', details: parsed.error.flatten() });
      const d = parsed.data;
      const id = `mag-${Date.now()}`;
      const slug = d.slug?.trim() ? slugifyFrench(d.slug) : `${slugifyFrench(d.title).slice(0, 60)}-${Date.now().toString(36)}`;
      const [created] = await db
        .insert(magazines)
        .values({ ...d, id, slug, downloadCount: 0, updatedAt: new Date() })
        .returning();
      if (created.status === 'PUBLISHED') {
        await createNotificationRecord({
          userUid: null,
          title: `Nouvelle parution : ${created.title} (${created.issueNumber})`,
          body: created.description.slice(0, 220),
          category: 'REVUE',
          linkPath: '/revues',
        });
      }
      await writeAuditLog({ actor, actorUid, role, action: 'CREATE', resourceType: resource, target: `${created.title} (${created.issueNumber})`, details: `Pro: ${created.isPremium}` });
      return res.status(201).json({ item: created });
    }

    if (resource === 'notifications') {
      const schema = z.object({
        title: z.string().min(3).max(200),
        body: z.string().min(5).max(1500),
        category: z.enum(['ACTUALITE', 'ANALYSE', 'REVUE', 'ABONNEMENT', 'SYSTEME']).default('SYSTEME'),
        linkPath: z.string().max(300).optional().nullable(),
        userUid: z.string().optional().nullable(),
      });
      const parsed = schema.safeParse(req.body);
      if (!parsed.success) return res.status(400).json({ error: 'Notification invalide.' });
      const d = parsed.data;
      const safeLink = d.linkPath && d.linkPath.startsWith('/') ? d.linkPath : null;
      const created = await createNotificationRecord({
        userUid: d.userUid || null,
        title: d.title,
        body: d.body,
        category: d.category,
        linkPath: safeLink,
      });
      await writeAuditLog({ actor, actorUid, role, action: 'BROADCAST_NOTIFICATION', resourceType: resource, target: d.title, details: d.userUid ? `Ciblée (${d.userUid})` : 'Diffusion générale' });
      return res.status(201).json({ item: created });
    }

    if (resource === 'subscription_plans') {
      const schema = z.object({
        code: z.string().trim().min(3).max(60).transform((s) => s.toUpperCase().replace(/[^A-Z0-9_]+/g, '_')),
        name: z.string().trim().min(3).max(160),
        tagline: z.string().max(400).default(''),
        billingCycle: z.enum(['MONTHLY', 'ANNUAL']).default('MONTHLY'),
        durationDays: z.coerce.number().int().min(1).max(3660).default(31),
        priceXof: z.coerce.number().int().min(0).max(50_000_000).default(5000),
        priceEurCents: z.coerce.number().int().min(0).max(10_000_000).default(790),
        priceEurDisplay: z.string().trim().min(1).max(80).default('7,90 € / mois'),
        badge: z.string().max(100).optional().nullable(),
        features: z.array(z.string().max(300)).default([]),
        isActive: z.boolean().default(true),
        sortOrder: z.coerce.number().int().min(0).max(100).default(10),
      });
      const parsed = schema.safeParse(req.body);
      if (!parsed.success) return res.status(400).json({ error: 'Formule d’abonnement invalide.', details: parsed.error.flatten() });
      const d = parsed.data;
      const [created] = await db
        .insert(subscriptionPlans)
        .values({ ...d, badge: d.badge || null, updatedAt: new Date() })
        .returning();
      await writeAuditLog({ actor, actorUid, role, action: 'CREATE', resourceType: resource, target: created.code, details: `${created.name} · ${created.priceXof} FCFA` });
      return res.status(201).json({ item: created });
    }

    if (resource === 'cms_pages') {
      const sectionSchema = z.object({
        heading: z.string().min(1).max(240),
        body: z.string().max(12000).default(''),
        bullets: z.array(z.string().max(500)).optional(),
      });
      const schema = z.object({
        slug: z.string().trim().min(2).max(120).transform((s) => slugifyFrench(s)),
        title: z.string().trim().min(3).max(240),
        eyebrow: z.string().max(240).default(''),
        lead: z.string().max(2000).default(''),
        sections: z.array(sectionSchema).default([]),
      });
      const parsed = schema.safeParse(req.body);
      if (!parsed.success) return res.status(400).json({ error: 'Contenu de page institutionnelle invalide.', details: parsed.error.flatten() });
      const d = parsed.data;
      const [created] = await db
        .insert(cmsPages)
        .values({ ...d, updatedBy: actor, updatedAt: new Date() })
        .returning();
      await writeAuditLog({ actor, actorUid, role, action: 'CREATE', resourceType: resource, target: created.slug, details: created.title });
      return res.status(201).json({ item: created });
    }

    if (resource === 'hr_tool_configs') {
      const schema = z.object({
        slug: z.string().trim().min(2).max(120).transform((s) => slugifyFrench(s)),
        indexCode: z.string().trim().min(1).max(10).default('07'),
        title: z.string().trim().min(3).max(220),
        shortTitle: z.string().trim().min(2).max(120),
        tagline: z.string().min(5).max(500),
        benefit: z.string().min(5).max(800),
        legalRef: z.string().min(2).max(300),
        ctaLabel: z.string().min(2).max(100).default('Ouvrir l’outil'),
        audience: z.string().min(2).max(160).default('DRH, DAF & Juristes'),
        mediaKey: z.string().min(2).max(60).default('outilsSimulateur'),
        imageUrl: z.string().max(500).optional().nullable(),
        isActive: z.boolean().default(true),
        sortOrder: z.coerce.number().int().min(0).max(100).default(10),
      });
      const parsed = schema.safeParse(req.body);
      if (!parsed.success) return res.status(400).json({ error: 'Configuration d’outil RH invalide.', details: parsed.error.flatten() });
      const d = parsed.data;
      const safeImg = d.imageUrl ? isSafeMediaUrl(d.imageUrl) : null;
      const [created] = await db
        .insert(hrToolConfigs)
        .values({ ...d, imageUrl: safeImg, updatedAt: new Date() })
        .returning();
      await writeAuditLog({ actor, actorUid, role, action: 'CREATE', resourceType: resource, target: created.slug, details: created.title });
      return res.status(201).json({ item: created });
    }

    return res.status(400).json({ error: `La création directe n’est pas activée pour ${resource}.` });
  } catch (error: any) {
    console.error(`[Admin Create Error] ${resource}:`, error);
    return res.status(500).json({ error: error.message || 'Impossible d’enregistrer cet élément.' });
  }
});

// PATCH /api/v1/admin/resources/:resource/:id
router.patch('/resources/:resource/:id', async (req: AuthRequest, res) => {
  const { resource, id } = req.params;
  if (!isValidTableName(resource)) {
    return res.status(404).json({ error: `Ressource inconnue : ${resource}` });
  }
  if (!canWriteResource(req.dbUser!.role, resource)) {
    return res.status(403).json({ error: 'Votre rôle ne permet pas de modifier cette ressource.' });
  }

  try {
    await ensureDatabaseSeeded();
    const actor = req.dbUser!.name;
    const actorUid = req.dbUser!.uid;
    const role = req.dbUser!.role;
    const body = req.body && typeof req.body === 'object' ? req.body : {};

    if (resource === 'legal_codes') {
      const [updated] = await db
        .update(legalCodes)
        .set({
          ...(body.title !== undefined ? { title: String(body.title) } : {}),
          ...(body.officialTitle !== undefined ? { officialTitle: String(body.officialTitle) } : {}),
          ...(body.reference !== undefined ? { reference: String(body.reference) } : {}),
          ...(body.domain !== undefined ? { domain: String(body.domain) } : {}),
          ...(body.adoptionDate !== undefined ? { adoptionDate: String(body.adoptionDate) } : {}),
          ...(body.promulgationDate !== undefined ? { promulgationDate: String(body.promulgationDate) } : {}),
          ...(body.publicationDate !== undefined ? { publicationDate: String(body.publicationDate) } : {}),
          ...(body.effectiveDate !== undefined ? { effectiveDate: String(body.effectiveDate) } : {}),
          ...(body.issuingAuthority !== undefined ? { issuingAuthority: String(body.issuingAuthority) } : {}),
          ...(body.officialSource !== undefined ? { officialSource: String(body.officialSource) } : {}),
          ...(body.sourceReference !== undefined ? { sourceReference: String(body.sourceReference) } : {}),
          ...(body.sourceUrl !== undefined ? { sourceUrl: sanitizeHttpUrl(body.sourceUrl) || null } : {}),
          ...(body.pdfAvailable !== undefined ? { pdfAvailable: Boolean(body.pdfAvailable) } : {}),
          ...(body.pdfNotice !== undefined ? { pdfNotice: String(body.pdfNotice) } : {}),
          ...(body.status !== undefined ? { status: String(body.status) } : {}),
          ...(body.consolidationType !== undefined ? { consolidationType: String(body.consolidationType) } : {}),
          ...(body.lastVerifiedAt !== undefined ? { lastVerifiedAt: String(body.lastVerifiedAt) } : {}),
          ...(body.description !== undefined ? { description: String(body.description) } : {}),
          ...(Array.isArray(body.hierarchy) ? { hierarchy: body.hierarchy } : {}),
          ...(Array.isArray(body.modifyingTexts) ? { modifyingTexts: body.modifyingTexts } : {}),
          ...(Array.isArray(body.timelineDates) ? { timelineDates: body.timelineDates } : {}),
          updatedAt: new Date(),
        })
        .where(eq(legalCodes.id, id))
        .returning();
      if (!updated) return res.status(404).json({ error: 'Code introuvable.' });
      await writeAuditLog({ actor, actorUid, role, action: 'UPDATE', resourceType: resource, target: updated.title, details: `Mise à jour du code (${updated.reference})` });
      return res.json({ item: updated });
    }

    if (resource === 'code_articles') {
      const [updated] = await db
        .update(codeArticles)
        .set({
          ...(body.number !== undefined ? { number: String(body.number) } : {}),
          ...(body.title !== undefined ? { title: body.title ? String(body.title) : null } : {}),
          ...(body.nodeId !== undefined ? { nodeId: String(body.nodeId) } : {}),
          ...(Array.isArray(body.hierarchyPath) ? { hierarchyPath: body.hierarchyPath } : {}),
          ...(body.status !== undefined ? { status: String(body.status) } : {}),
          ...(body.effectiveDate !== undefined ? { effectiveDate: String(body.effectiveDate) } : {}),
          ...(body.officialSource !== undefined ? { officialSource: String(body.officialSource) } : {}),
          ...(body.sourceReference !== undefined ? { sourceReference: String(body.sourceReference) } : {}),
          ...(body.lastVerifiedAt !== undefined ? { lastVerifiedAt: String(body.lastVerifiedAt) } : {}),
          ...(body.isVerbatimVerified !== undefined ? { isVerbatimVerified: Boolean(body.isVerbatimVerified) } : {}),
          ...(body.availabilityNote !== undefined ? { availabilityNote: body.availabilityNote ? String(body.availabilityNote) : null } : {}),
          ...(Array.isArray(body.versions) ? { versions: body.versions } : {}),
          ...(Array.isArray(body.relatedArticleIds) ? { relatedArticleIds: body.relatedArticleIds } : {}),
          ...(Array.isArray(body.relatedTopicSlugs) ? { relatedTopicSlugs: body.relatedTopicSlugs } : {}),
          ...(body.editorialCommentary !== undefined ? { editorialCommentary: body.editorialCommentary || null } : {}),
          ...(typeof body.sortOrder === 'number' ? { sortOrder: body.sortOrder } : {}),
          updatedAt: new Date(),
        })
        .where(eq(codeArticles.id, id))
        .returning();
      if (!updated) return res.status(404).json({ error: 'Article introuvable.' });
      await writeAuditLog({ actor, actorUid, role, action: 'UPDATE', resourceType: resource, target: `${updated.codeSlug} · ${updated.number}`, details: 'Article mis à jour.' });
      return res.json({ item: updated });
    }

    if (resource === 'legal_documents') {
      const [updated] = await db
        .update(legalDocuments)
        .set({
          ...(body.title !== undefined ? { title: String(body.title) } : {}),
          ...(body.officialTitle !== undefined ? { officialTitle: String(body.officialTitle) } : {}),
          ...(body.category !== undefined ? { category: String(body.category) } : {}),
          ...(body.domain !== undefined ? { domain: String(body.domain) } : {}),
          ...(body.reference !== undefined ? { reference: String(body.reference) } : {}),
          ...(body.adoptionDate !== undefined ? { adoptionDate: String(body.adoptionDate) } : {}),
          ...(body.promulgationDate !== undefined ? { promulgationDate: body.promulgationDate ? String(body.promulgationDate) : null } : {}),
          ...(body.publicationDate !== undefined ? { publicationDate: String(body.publicationDate) } : {}),
          ...(body.effectiveDate !== undefined ? { effectiveDate: String(body.effectiveDate) } : {}),
          ...(body.issuingAuthority !== undefined ? { issuingAuthority: String(body.issuingAuthority) } : {}),
          ...(body.officialSource !== undefined ? { officialSource: String(body.officialSource) } : {}),
          ...(body.sourceReference !== undefined ? { sourceReference: String(body.sourceReference) } : {}),
          ...(body.sourceUrl !== undefined ? { sourceUrl: sanitizeHttpUrl(body.sourceUrl) || null } : {}),
          ...(body.pdfAvailable !== undefined ? { pdfAvailable: Boolean(body.pdfAvailable) } : {}),
          ...(body.pdfNotice !== undefined ? { pdfNotice: String(body.pdfNotice) } : {}),
          ...(body.status !== undefined ? { status: String(body.status) } : {}),
          ...(body.consolidationType !== undefined ? { consolidationType: String(body.consolidationType) } : {}),
          ...(body.lastVerifiedAt !== undefined ? { lastVerifiedAt: String(body.lastVerifiedAt) } : {}),
          ...(body.summary !== undefined ? { summary: String(body.summary) } : {}),
          ...(Array.isArray(body.keywords) ? { keywords: body.keywords } : {}),
          ...(Array.isArray(body.relatedSlugs) ? { relatedSlugs: body.relatedSlugs } : {}),
          ...(Array.isArray(body.versions) ? { versions: body.versions } : {}),
          ...(body.isPremium !== undefined ? { isPremium: Boolean(body.isPremium) } : {}),
          updatedAt: new Date(),
        })
        .where(eq(legalDocuments.id, id))
        .returning();
      if (!updated) return res.status(404).json({ error: 'Texte juridique introuvable.' });
      await writeAuditLog({ actor, actorUid, role, action: 'UPDATE', resourceType: resource, target: `${updated.reference} (${updated.id})`, details: 'Métadonnées / contenu mis à jour.' });
      return res.json({ item: updated });
    }

    if (resource === 'court_decisions') {
      const [updated] = await db
        .update(courtDecisions)
        .set({
          ...(body.title !== undefined ? { title: String(body.title) } : {}),
          ...(body.jurisdiction !== undefined ? { jurisdiction: String(body.jurisdiction) } : {}),
          ...(body.formation !== undefined ? { formation: String(body.formation) } : {}),
          ...(body.decisionDate !== undefined ? { decisionDate: String(body.decisionDate) } : {}),
          ...(body.decisionNumber !== undefined ? { decisionNumber: String(body.decisionNumber) } : {}),
          ...(body.litigationNature !== undefined ? { litigationNature: String(body.litigationNature) } : {}),
          ...(body.domain !== undefined ? { domain: String(body.domain) } : {}),
          ...(body.status !== undefined ? { status: String(body.status) } : {}),
          ...(Array.isArray(body.keywords) ? { keywords: body.keywords } : {}),
          ...(body.facts !== undefined ? { facts: String(body.facts) } : {}),
          ...(body.procedure !== undefined ? { procedure: String(body.procedure) } : {}),
          ...(Array.isArray(body.legalQuestions) ? { legalQuestions: body.legalQuestions } : {}),
          ...(body.motifs !== undefined ? { motifs: String(body.motifs) } : {}),
          ...(body.dispositif !== undefined ? { dispositif: String(body.dispositif) } : {}),
          ...(Array.isArray(body.citedTexts) ? { citedTexts: body.citedTexts } : {}),
          ...(body.source !== undefined ? { source: String(body.source) } : {}),
          ...(body.anonymizationStatus !== undefined ? { anonymizationStatus: String(body.anonymizationStatus) } : {}),
          ...(body.fullTextAvailable !== undefined ? { fullTextAvailable: Boolean(body.fullTextAvailable) } : {}),
          ...(body.fullTextNotice !== undefined ? { fullTextNotice: String(body.fullTextNotice) } : {}),
          ...(body.editorialSummary !== undefined ? { editorialSummary: String(body.editorialSummary) } : {}),
          ...(body.isReferenceNotice !== undefined ? { isReferenceNotice: Boolean(body.isReferenceNotice) } : {}),
          updatedAt: new Date(),
        })
        .where(eq(courtDecisions.id, id))
        .returning();
      if (!updated) return res.status(404).json({ error: 'Décision introuvable.' });
      await writeAuditLog({ actor, actorUid, role, action: 'UPDATE', resourceType: resource, target: updated.decisionNumber, details: updated.title });
      return res.json({ item: updated });
    }

    if (resource === 'collective_agreements') {
      const [updated] = await db
        .update(collectiveAgreements)
        .set({
          ...(body.title !== undefined ? { title: String(body.title) } : {}),
          ...(body.sector !== undefined ? { sector: String(body.sector) } : {}),
          ...(body.branch !== undefined ? { branch: String(body.branch) } : {}),
          ...(body.signatureDate !== undefined ? { signatureDate: String(body.signatureDate) } : {}),
          ...(body.effectiveDate !== undefined ? { effectiveDate: String(body.effectiveDate) } : {}),
          ...(body.scope !== undefined ? { scope: String(body.scope) } : {}),
          ...(body.signatories !== undefined ? { signatories: body.signatories } : {}),
          ...(body.status !== undefined ? { status: String(body.status) } : {}),
          ...(body.extensionInfo !== undefined ? { extensionInfo: String(body.extensionInfo) } : {}),
          ...(body.officialSource !== undefined ? { officialSource: String(body.officialSource) } : {}),
          ...(body.lastVerifiedAt !== undefined ? { lastVerifiedAt: String(body.lastVerifiedAt) } : {}),
          ...(body.summary !== undefined ? { summary: String(body.summary) } : {}),
          ...(Array.isArray(body.keyProvisions) ? { keyProvisions: body.keyProvisions } : {}),
          ...(Array.isArray(body.amendments) ? { amendments: body.amendments } : {}),
          ...(Array.isArray(body.relatedCodeArticlePaths) ? { relatedCodeArticlePaths: body.relatedCodeArticlePaths } : {}),
          updatedAt: new Date(),
        })
        .where(eq(collectiveAgreements.id, id))
        .returning();
      if (!updated) return res.status(404).json({ error: 'Convention collective introuvable.' });
      await writeAuditLog({ actor, actorUid, role, action: 'UPDATE', resourceType: resource, target: updated.title, details: 'Convention mise à jour.' });
      return res.json({ item: updated });
    }

    if (resource === 'international_instruments') {
      const [updated] = await db
        .update(internationalInstruments)
        .set({
          ...(body.code !== undefined ? { code: String(body.code) } : {}),
          ...(body.title !== undefined ? { title: String(body.title) } : {}),
          ...(body.organization !== undefined ? { organization: String(body.organization) } : {}),
          ...(body.adoptionDate !== undefined ? { adoptionDate: String(body.adoptionDate) } : {}),
          ...(body.signatureInfo !== undefined ? { signatureInfo: String(body.signatureInfo) } : {}),
          ...(body.ratificationDate !== undefined ? { ratificationDate: body.ratificationDate ? String(body.ratificationDate) : null } : {}),
          ...(body.entryIntoForceCI !== undefined ? { entryIntoForceCI: body.entryIntoForceCI ? String(body.entryIntoForceCI) : null } : {}),
          ...(body.domesticApplicability !== undefined ? { domesticApplicability: String(body.domesticApplicability) } : {}),
          ...(body.legalScope !== undefined ? { legalScope: String(body.legalScope) } : {}),
          ...(body.status !== undefined ? { status: String(body.status) } : {}),
          ...(body.officialSource !== undefined ? { officialSource: String(body.officialSource) } : {}),
          ...(body.sourceUrl !== undefined ? { sourceUrl: sanitizeHttpUrl(body.sourceUrl) } : {}),
          ...(body.lastVerifiedAt !== undefined ? { lastVerifiedAt: String(body.lastVerifiedAt) } : {}),
          ...(body.summary !== undefined ? { summary: String(body.summary) } : {}),
          ...(Array.isArray(body.keyObligations) ? { keyObligations: body.keyObligations } : {}),
          ...(Array.isArray(body.relatedCodeArticlePaths) ? { relatedCodeArticlePaths: body.relatedCodeArticlePaths } : {}),
          updatedAt: new Date(),
        })
        .where(eq(internationalInstruments.id, id))
        .returning();
      if (!updated) return res.status(404).json({ error: 'Norme internationale introuvable.' });
      await writeAuditLog({ actor, actorUid, role, action: 'UPDATE', resourceType: resource, target: `${updated.code} · ${updated.title}`, details: 'Norme mise à jour.' });
      return res.json({ item: updated });
    }

    if (resource === 'topic_dossiers') {
      const [updated] = await db
        .update(topicDossiers)
        .set({
          ...(body.title !== undefined ? { title: String(body.title) } : {}),
          ...(body.domain !== undefined ? { domain: String(body.domain) } : {}),
          ...(body.shortDescription !== undefined ? { shortDescription: String(body.shortDescription) } : {}),
          ...(body.definition !== undefined ? { definition: String(body.definition) } : {}),
          ...(body.legalFramework !== undefined ? { legalFramework: String(body.legalFramework) } : {}),
          ...(Array.isArray(body.conditions) ? { conditions: body.conditions } : {}),
          ...(body.rightsAndObligations !== undefined ? { rightsAndObligations: body.rightsAndObligations } : {}),
          ...(Array.isArray(body.procedures) ? { procedures: body.procedures } : {}),
          ...(Array.isArray(body.deadlines) ? { deadlines: body.deadlines } : {}),
          ...(Array.isArray(body.exceptions) ? { exceptions: body.exceptions } : {}),
          ...(Array.isArray(body.practicalExamples) ? { practicalExamples: body.practicalExamples } : {}),
          ...(Array.isArray(body.referenceTexts) ? { referenceTexts: body.referenceTexts } : {}),
          ...(Array.isArray(body.relevantJurisprudence) ? { relevantJurisprudence: body.relevantJurisprudence } : {}),
          ...(Array.isArray(body.faq) ? { faq: body.faq } : {}),
          ...(body.updatedAt !== undefined ? { updatedAt: String(body.updatedAt) } : { updatedAt: new Date().toISOString().slice(0, 10) }),
          ...(body.author !== undefined ? { author: String(body.author) } : {}),
          ...(body.editorialValidator !== undefined ? { editorialValidator: String(body.editorialValidator) } : {}),
        })
        .where(eq(topicDossiers.id, id))
        .returning();
      if (!updated) return res.status(404).json({ error: 'Dossier thématique introuvable.' });
      await writeAuditLog({ actor, actorUid, role, action: 'UPDATE', resourceType: resource, target: updated.title, details: 'Dossier thématique mis à jour.' });
      return res.json({ item: updated });
    }

    if (resource === 'news_articles') {
      const [updated] = await db
        .update(newsArticles)
        .set({
          ...(body.title !== undefined ? { title: String(body.title) } : {}),
          ...(body.category !== undefined ? { category: String(body.category) } : {}),
          ...(body.stage !== undefined ? { stage: String(body.stage) } : {}),
          ...(body.publishedAt !== undefined ? { publishedAt: String(body.publishedAt) } : {}),
          ...(body.source !== undefined ? { source: String(body.source) } : {}),
          ...(body.sourceRef !== undefined ? { sourceRef: String(body.sourceRef) } : {}),
          ...(body.summary !== undefined ? { summary: String(body.summary) } : {}),
          ...(Array.isArray(body.body) ? { body: body.body } : {}),
          ...(Array.isArray(body.relatedLinks) ? { relatedLinks: body.relatedLinks } : {}),
          updatedAt: new Date(),
        })
        .where(eq(newsArticles.id, id))
        .returning();
      if (!updated) return res.status(404).json({ error: 'Actualité introuvable.' });
      await writeAuditLog({ actor, actorUid, role, action: 'UPDATE', resourceType: resource, target: updated.title, details: 'Actualité mise à jour.' });
      return res.json({ item: updated });
    }

    if (resource === 'practical_resources') {
      const [updated] = await db
        .update(practicalResources)
        .set({
          ...(body.title !== undefined ? { title: String(body.title) } : {}),
          ...(body.kind !== undefined ? { kind: String(body.kind) } : {}),
          ...(body.audience !== undefined ? { audience: String(body.audience) } : {}),
          ...(body.updatedAt !== undefined ? { updatedAt: String(body.updatedAt) } : { updatedAt: new Date().toISOString().slice(0, 10) }),
          ...(body.summary !== undefined ? { summary: String(body.summary) } : {}),
          ...(body.disclaimer !== undefined ? { disclaimer: String(body.disclaimer) } : {}),
          ...(Array.isArray(body.sections) ? { sections: body.sections } : {}),
          ...(Array.isArray(body.relatedLinks) ? { relatedLinks: body.relatedLinks } : {}),
          ...(body.isPremium !== undefined ? { isPremium: Boolean(body.isPremium) } : {}),
        })
        .where(eq(practicalResources.id, id))
        .returning();
      if (!updated) return res.status(404).json({ error: 'Ressource pratique introuvable.' });
      await writeAuditLog({ actor, actorUid, role, action: 'UPDATE', resourceType: resource, target: updated.title, details: 'Ressource mise à jour.' });
      return res.json({ item: updated });
    }

    if (resource === 'categories') {
      const [updated] = await db
        .update(categories)
        .set({
          ...(body.name !== undefined ? { name: String(body.name) } : {}),
          ...(body.colorCode !== undefined ? { colorCode: String(body.colorCode) } : {}),
        })
        .where(eq(categories.id, id))
        .returning();
      if (!updated) return res.status(404).json({ error: 'Catégorie introuvable.' });
      await writeAuditLog({ actor, actorUid, role, action: 'UPDATE', resourceType: resource, target: updated.name, details: updated.colorCode });
      return res.json({ item: updated });
    }

    if (resource === 'experts') {
      const [updated] = await db
        .update(experts)
        .set({
          ...(body.fullName !== undefined ? { fullName: String(body.fullName) } : {}),
          ...(body.profession !== undefined ? { profession: String(body.profession) } : {}),
          ...(body.speciality !== undefined ? { speciality: String(body.speciality) } : {}),
          ...(body.bio !== undefined ? { bio: String(body.bio) } : {}),
          ...(body.email !== undefined ? { email: body.email ? String(body.email) : null } : {}),
          ...(body.phone !== undefined ? { phone: body.phone ? String(body.phone) : null } : {}),
          ...(body.organization !== undefined ? { organization: body.organization ? String(body.organization) : null } : {}),
          ...(body.availability !== undefined ? { availability: body.availability ? String(body.availability) : null } : {}),
          ...(body.isActive !== undefined ? { isActive: Boolean(body.isActive) } : {}),
          updatedAt: new Date(),
        })
        .where(eq(experts.id, id))
        .returning();
      if (!updated) return res.status(404).json({ error: 'Expert introuvable.' });
      await writeAuditLog({ actor, actorUid, role, action: 'UPDATE', resourceType: resource, target: updated.fullName, details: `Actif: ${updated.isActive}` });
      return res.json({ item: updated });
    }

    if (resource === 'analyses') {
      const [updated] = await db
        .update(analyses)
        .set({
          ...(body.title !== undefined ? { title: String(body.title) } : {}),
          ...(body.excerpt !== undefined ? { excerpt: String(body.excerpt) } : {}),
          ...(body.content !== undefined ? { content: String(body.content) } : {}),
          ...(body.categoryId !== undefined ? { categoryId: String(body.categoryId) } : {}),
          ...(body.expertId !== undefined ? { expertId: String(body.expertId) } : {}),
          ...(body.readingTimeMinutes !== undefined ? { readingTimeMinutes: Number(body.readingTimeMinutes) } : {}),
          ...(body.isPremium !== undefined ? { isPremium: Boolean(body.isPremium) } : {}),
          ...(body.status !== undefined ? { status: String(body.status) } : {}),
          ...(body.publishedAt !== undefined ? { publishedAt: String(body.publishedAt) } : {}),
          updatedAt: new Date(),
        })
        .where(eq(analyses.id, id))
        .returning();
      if (!updated) return res.status(404).json({ error: 'Analyse introuvable.' });
      await writeAuditLog({ actor, actorUid, role, action: 'UPDATE', resourceType: resource, target: updated.title, details: `Statut: ${updated.status} · Pro: ${updated.isPremium}` });
      return res.json({ item: updated });
    }

    if (resource === 'magazines') {
      const [updated] = await db
        .update(magazines)
        .set({
          ...(body.title !== undefined ? { title: String(body.title) } : {}),
          ...(body.description !== undefined ? { description: String(body.description) } : {}),
          ...(body.issueNumber !== undefined ? { issueNumber: String(body.issueNumber) } : {}),
          ...(body.publishedDate !== undefined ? { publishedDate: String(body.publishedDate) } : {}),
          ...(body.pdfUrl !== undefined ? { pdfUrl: sanitizeHttpUrl(body.pdfUrl) || null } : {}),
          ...(body.isPremium !== undefined ? { isPremium: Boolean(body.isPremium) } : {}),
          ...(body.status !== undefined ? { status: String(body.status) } : {}),
          updatedAt: new Date(),
        })
        .where(eq(magazines.id, id))
        .returning();
      if (!updated) return res.status(404).json({ error: 'Revue introuvable.' });
      await writeAuditLog({ actor, actorUid, role, action: 'UPDATE', resourceType: resource, target: updated.title, details: `Statut: ${updated.status} · Pro: ${updated.isPremium}` });
      return res.json({ item: updated });
    }

    if (resource === 'appointments') {
      const schema = z.object({
        status: z.enum(['EN_ATTENTE', 'CONFIRME', 'TERMINE', 'ANNULE']),
        notes: z.string().max(2000).optional().nullable(),
      });
      const parsed = schema.safeParse(body);
      if (!parsed.success) return res.status(400).json({ error: 'Statut de rendez-vous invalide.' });
      const [updated] = await db
        .update(appointments)
        .set({
          status: parsed.data.status,
          ...(parsed.data.notes !== undefined ? { notes: parsed.data.notes } : {}),
          updatedAt: new Date(),
        })
        .where(eq(appointments.id, id))
        .returning();
      if (!updated) return res.status(404).json({ error: 'Rendez-vous introuvable.' });
      await createNotificationRecord({
        userUid: updated.userUid,
        title: `Mise à jour de votre rendez-vous (${updated.status})`,
        body: `Votre demande « ${updated.subject} » prévue le ${updated.preferredDate} est passée au statut ${updated.status}.`,
        category: 'SYSTEME',
        linkPath: '/experts',
      });
      await writeAuditLog({ actor, actorUid, role, action: 'UPDATE_APPOINTMENT', resourceType: resource, target: updated.subject, details: `Statut → ${updated.status}` });
      return res.json({ item: updated });
    }

    if (resource === 'glossary_entries') {
      const [updated] = await db
        .update(glossaryEntries)
        .set({
          ...(body.term !== undefined ? { term: String(body.term) } : {}),
          ...(body.letter !== undefined ? { letter: String(body.letter).toUpperCase().slice(0, 2) } : {}),
          ...(body.domain !== undefined ? { domain: String(body.domain) } : {}),
          ...(body.definition !== undefined ? { definition: String(body.definition) } : {}),
          ...(body.legalReference !== undefined ? { legalReference: body.legalReference || null } : {}),
          updatedAt: new Date(),
        })
        .where(eq(glossaryEntries.id, id))
        .returning();
      if (!updated) return res.status(404).json({ error: 'Entrée du glossaire introuvable.' });
      await writeAuditLog({ actor, actorUid, role, action: 'UPDATE', resourceType: resource, target: updated.term, details: 'Définition mise à jour.' });
      return res.json({ item: updated });
    }

    if (resource === 'official_sources') {
      const safeUrl = body.url !== undefined ? sanitizeHttpUrl(body.url) : undefined;
      if (body.url !== undefined && !safeUrl) {
        return res.status(400).json({ error: 'URL invalide (http:// ou https:// requis).' });
      }
      const [updated] = await db
        .update(officialSources)
        .set({
          ...(body.name !== undefined ? { name: String(body.name) } : {}),
          ...(body.acronym !== undefined ? { acronym: String(body.acronym) } : {}),
          ...(body.category !== undefined ? { category: String(body.category) } : {}),
          ...(safeUrl !== undefined ? { url: safeUrl } : {}),
          ...(body.availability !== undefined ? { availability: String(body.availability) } : {}),
          ...(body.reusePolicy !== undefined ? { reusePolicy: String(body.reusePolicy) } : {}),
          ...(body.verificationNotes !== undefined ? { verificationNotes: String(body.verificationNotes) } : {}),
          ...(body.lastCheckedAt !== undefined ? { lastCheckedAt: String(body.lastCheckedAt) } : {}),
          updatedAt: new Date(),
        })
        .where(eq(officialSources.id, id))
        .returning();
      if (!updated) return res.status(404).json({ error: 'Source officielle introuvable.' });
      await writeAuditLog({ actor, actorUid, role, action: 'UPDATE', resourceType: resource, target: updated.acronym, details: 'Source officielle mise à jour.' });
      return res.json({ item: updated });
    }

    if (resource === 'error_reports') {
      const schema = z.object({
        status: z.enum(['OUVERT', 'EN_COURS', 'RESOLU', 'REJETE']),
        resolutionNote: z.string().max(1000).optional().nullable(),
      });
      const parsed = schema.safeParse(body);
      if (!parsed.success) return res.status(400).json({ error: 'Statut de signalement invalide.' });
      const [updated] = await db
        .update(errorReports)
        .set({
          status: parsed.data.status,
          resolutionNote: parsed.data.resolutionNote ?? null,
          resolvedBy: actor,
          updatedAt: new Date(),
        })
        .where(eq(errorReports.id, id))
        .returning();
      if (!updated) return res.status(404).json({ error: 'Signalement introuvable.' });
      await writeAuditLog({ actor, actorUid, role, action: 'TRAITEMENT_SIGNALEMENT', resourceType: resource, target: updated.documentRef, details: `Statut → ${updated.status}${updated.resolutionNote ? ` · ${updated.resolutionNote}` : ''}` });
      return res.json({ item: updated });
    }

    if (resource === 'contact_messages') {
      const schema = z.object({
        status: z.enum(['NOUVEAU', 'EN_COURS', 'TRAITE', 'ARCHIVE']),
        internalNote: z.string().max(1500).optional().nullable(),
      });
      const parsed = schema.safeParse(body);
      if (!parsed.success) return res.status(400).json({ error: 'Statut de message invalide.' });
      const [updated] = await db
        .update(contactMessages)
        .set({
          status: parsed.data.status,
          internalNote: parsed.data.internalNote ?? null,
          handledBy: actor,
          updatedAt: new Date(),
        })
        .where(eq(contactMessages.id, id))
        .returning();
      if (!updated) return res.status(404).json({ error: 'Message introuvable.' });
      await writeAuditLog({ actor, actorUid, role, action: 'TRAITEMENT_CONTACT', resourceType: resource, target: updated.subject, details: `Statut → ${updated.status}` });
      return res.json({ item: updated });
    }

    if (resource === 'user_alerts') {
      const [updated] = await db
        .update(userAlerts)
        .set({
          ...(body.topic !== undefined ? { topic: String(body.topic) } : {}),
          ...(body.frequency !== undefined ? { frequency: String(body.frequency) } : {}),
          ...(body.active !== undefined ? { active: Boolean(body.active) } : {}),
        })
        .where(eq(userAlerts.id, id))
        .returning();
      if (!updated) return res.status(404).json({ error: 'Alerte introuvable.' });
      await writeAuditLog({ actor, actorUid, role, action: 'UPDATE', resourceType: resource, target: updated.topic, details: `Active: ${updated.active}` });
      return res.json({ item: updated });
    }

    if (resource === 'users') {
      const schema = z.object({
        name: z.string().min(2).max(160).optional(),
        organization: z.string().max(200).optional().nullable(),
        profileType: z.enum(['EMPLOYEUR_RH', 'SALARIE_ASSURE', 'JURISTE_AVOCAT', 'ETUDIANT_CHERCHEUR']).optional(),
        role: userRoleEnum.optional(),
        isActive: z.boolean().optional(),
      });
      const parsed = schema.safeParse(body);
      if (!parsed.success) return res.status(400).json({ error: 'Paramètres utilisateur invalides.' });
      if (id === req.dbUser!.uid && parsed.data.isActive === false) {
        return res.status(400).json({ error: 'Vous ne pouvez pas désactiver votre propre compte administrateur.' });
      }
      const [updated] = await db
        .update(users)
        .set({
          ...parsed.data,
          updatedAt: new Date(),
        })
        .where(eq(users.uid, id))
        .returning();
      if (!updated) return res.status(404).json({ error: 'Utilisateur introuvable.' });
      await writeAuditLog({ actor, actorUid, role, action: 'UPDATE_USER_RBAC', resourceType: resource, target: updated.email, details: `Rôle: ${updated.role} · Actif: ${updated.isActive}` });
      const { passwordHash: _omittedHash, ...safeUser } = updated;
      return res.json({ item: { ...safeUser, hasPassword: Boolean(_omittedHash) } });
    }

    if (resource === 'site_settings') {
      let nextValue = body.value !== undefined ? String(body.value) : undefined;
      if (nextValue !== undefined && (String(body.category || '').toUpperCase() === 'MEDIAS' || id.startsWith('media_'))) {
        const trimmed = nextValue.trim();
        if (trimmed && !isSafeMediaUrl(trimmed)) {
          return res.status(400).json({ error: 'URL de média invalide (utilisez /images/... ou https://, ou laissez vide).' });
        }
        nextValue = trimmed;
      }
      const [updated] = await db
        .update(siteSettings)
        .set({
          ...(body.label !== undefined ? { label: String(body.label) } : {}),
          ...(body.category !== undefined ? { category: String(body.category) } : {}),
          ...(nextValue !== undefined ? { value: nextValue } : {}),
          ...(body.description !== undefined ? { description: String(body.description) } : {}),
          updatedBy: actor,
          updatedAt: new Date(),
        })
        .where(eq(siteSettings.key, id))
        .returning();
      if (!updated) return res.status(404).json({ error: 'Paramètre introuvable.' });
      await writeAuditLog({ actor, actorUid, role, action: 'UPDATE_SETTING', resourceType: resource, target: updated.key, details: `Nouvelle valeur enregistrée` });
      return res.json({ item: updated });
    }

    if (resource === 'subscription_plans') {
      const schema = z.object({
        name: z.string().trim().min(3).max(160).optional(),
        tagline: z.string().max(400).optional(),
        billingCycle: z.enum(['MONTHLY', 'ANNUAL']).optional(),
        durationDays: z.coerce.number().int().min(1).max(3660).optional(),
        priceXof: z.coerce.number().int().min(0).max(50_000_000).optional(),
        priceEurCents: z.coerce.number().int().min(0).max(10_000_000).optional(),
        priceEurDisplay: z.string().trim().min(1).max(80).optional(),
        badge: z.string().max(100).optional().nullable(),
        features: z.array(z.string().max(300)).optional(),
        isActive: z.boolean().optional(),
        sortOrder: z.coerce.number().int().min(0).max(100).optional(),
      });
      const parsed = schema.safeParse(body);
      if (!parsed.success) return res.status(400).json({ error: 'Paramètres de formule invalides.' });
      const [updated] = await db
        .update(subscriptionPlans)
        .set({
          ...parsed.data,
          ...(parsed.data.badge !== undefined ? { badge: parsed.data.badge || null } : {}),
          updatedAt: new Date(),
        })
        .where(eq(subscriptionPlans.code, id))
        .returning();
      if (!updated) return res.status(404).json({ error: 'Formule introuvable.' });
      await writeAuditLog({ actor, actorUid, role, action: 'UPDATE_PLAN', resourceType: resource, target: updated.code, details: `${updated.name} · ${updated.priceXof} FCFA` });
      return res.json({ item: updated });
    }

    if (resource === 'cms_pages') {
      const sectionSchema = z.object({
        heading: z.string().min(1).max(240),
        body: z.string().max(12000).default(''),
        bullets: z.array(z.string().max(500)).optional(),
      });
      const schema = z.object({
        title: z.string().trim().min(3).max(240).optional(),
        eyebrow: z.string().max(240).optional(),
        lead: z.string().max(2000).optional(),
        sections: z.array(sectionSchema).optional(),
      });
      const parsed = schema.safeParse(body);
      if (!parsed.success) return res.status(400).json({ error: 'Contenu de page invalide.' });
      const [updated] = await db
        .update(cmsPages)
        .set({
          ...parsed.data,
          updatedBy: actor,
          updatedAt: new Date(),
        })
        .where(eq(cmsPages.slug, id))
        .returning();
      if (!updated) return res.status(404).json({ error: 'Page institutionnelle introuvable.' });
      await writeAuditLog({ actor, actorUid, role, action: 'UPDATE_CMS_PAGE', resourceType: resource, target: updated.slug, details: updated.title });
      return res.json({ item: updated });
    }

    if (resource === 'hr_tool_configs') {
      const schema = z.object({
        indexCode: z.string().trim().min(1).max(10).optional(),
        title: z.string().trim().min(3).max(220).optional(),
        shortTitle: z.string().trim().min(2).max(120).optional(),
        tagline: z.string().min(5).max(500).optional(),
        benefit: z.string().min(5).max(800).optional(),
        legalRef: z.string().min(2).max(300).optional(),
        ctaLabel: z.string().min(2).max(100).optional(),
        audience: z.string().min(2).max(160).optional(),
        mediaKey: z.string().min(2).max(60).optional(),
        imageUrl: z.string().max(500).optional().nullable(),
        isActive: z.boolean().optional(),
        sortOrder: z.coerce.number().int().min(0).max(100).optional(),
      });
      const parsed = schema.safeParse(body);
      if (!parsed.success) return res.status(400).json({ error: 'Configuration d’outil RH invalide.' });
      let nextImg: string | null | undefined = undefined;
      if (parsed.data.imageUrl !== undefined) {
        const trimmed = (parsed.data.imageUrl || '').trim();
        if (trimmed && !isSafeMediaUrl(trimmed)) {
          return res.status(400).json({ error: 'URL d’image invalide (https:// requis ou laisser vide).' });
        }
        nextImg = trimmed || null;
      }
      const [updated] = await db
        .update(hrToolConfigs)
        .set({
          ...parsed.data,
          ...(nextImg !== undefined ? { imageUrl: nextImg } : {}),
          updatedAt: new Date(),
        })
        .where(eq(hrToolConfigs.slug, id))
        .returning();
      if (!updated) return res.status(404).json({ error: 'Outil RH introuvable.' });
      await writeAuditLog({ actor, actorUid, role, action: 'UPDATE_HR_TOOL', resourceType: resource, target: updated.slug, details: updated.title });
      return res.json({ item: updated });
    }

    return res.status(400).json({ error: `Mise à jour non prise en charge pour ${resource}.` });
  } catch (error: any) {
    console.error(`[Admin Update Error] ${resource}/${id}:`, error);
    return res.status(500).json({ error: error.message || 'Impossible de mettre à jour cet élément.' });
  }
});

// DELETE /api/v1/admin/resources/:resource/:id
router.delete('/resources/:resource/:id', async (req: AuthRequest, res) => {
  const { resource, id } = req.params;
  if (!isValidTableName(resource)) {
    return res.status(404).json({ error: `Ressource inconnue : ${resource}` });
  }
  if (!canDeleteResource(req.dbUser!.role, resource)) {
    return res.status(403).json({ error: 'Votre rôle ne permet pas la suppression sur cette ressource.' });
  }
  try {
    await deleteResourceRecords(resource, [id]);
    await writeAuditLog({
      actor: req.dbUser!.name,
      actorUid: req.dbUser!.uid,
      role: req.dbUser!.role,
      action: 'DELETE',
      resourceType: resource,
      target: id,
      details: `Suppression définitive dans ${resource}`,
    });
    res.json({ deleted: 1 });
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Impossible de supprimer cet élément.' });
  }
});

// POST /api/v1/admin/resources/:resource/bulk
router.post('/resources/:resource/bulk', async (req: AuthRequest, res) => {
  const { resource } = req.params;
  if (!isValidTableName(resource)) {
    return res.status(404).json({ error: `Ressource inconnue : ${resource}` });
  }

  const schema = z.object({
    action: z.enum(['delete', 'set_status', 'transition_workflow', 'toggle_active', 'resolve_reports', 'mark_handled']),
    ids: z.array(z.string().min(1)).min(1).max(200),
    value: z.string().optional(),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: 'Paramètres d’action groupée invalides.' });
  }

  const { action, ids, value } = parsed.data;
  const role = req.dbUser!.role;
  const actor = req.dbUser!.name;
  const actorUid = req.dbUser!.uid;

  try {
    if (action === 'delete') {
      if (!canDeleteResource(role, resource)) {
        return res.status(403).json({ error: 'Suppression groupée non autorisée pour votre rôle.' });
      }
      const deleted = await deleteResourceRecords(resource, ids);
      await writeAuditLog({ actor, actorUid, role, action: 'BULK_DELETE', resourceType: resource, target: `${deleted} élément(s)`, details: `IDs : ${ids.slice(0, 6).join(', ')}` });
      return res.json({ affected: deleted });
    }

    if (!canWriteResource(role, resource)) {
      return res.status(403).json({ error: 'Modification groupée non autorisée pour votre rôle.' });
    }

    if (action === 'transition_workflow' && resource === 'legal_documents' && value) {
      const targetStatus = workflowEnum.parse(value);
      const docs = await db.select().from(legalDocuments).where(inArray(legalDocuments.id, ids));
      let updatedCount = 0;
      const errors: string[] = [];
      for (const doc of docs) {
        const check = canTransitionWorkflow(doc.workflowStatus as EditorialWorkflowStatus, targetStatus, role);
        if (!check.allowed) {
          errors.push(`${doc.reference}: ${check.reason}`);
          continue;
        }
        await db
          .update(legalDocuments)
          .set({
            workflowStatus: targetStatus,
            ...(targetStatus === 'VALIDE' || targetStatus === 'PUBLIE'
              ? { status: 'EN_VIGUEUR', lastVerifiedAt: new Date().toISOString().slice(0, 10) }
              : {}),
            updatedAt: new Date(),
          })
          .where(eq(legalDocuments.id, doc.id));
        updatedCount += 1;
      }
      await writeAuditLog({ actor, actorUid, role, action: `BULK_TRANSITION_${targetStatus}`, resourceType: resource, target: `${updatedCount} document(s)`, details: errors.length ? `${errors.length} ignoré(s)` : 'Succès complet' });
      return res.json({ affected: updatedCount, errors });
    }

    if (action === 'resolve_reports' && resource === 'error_reports') {
      const status = z.enum(['EN_COURS', 'RESOLU', 'REJETE']).parse(value || 'RESOLU');
      await db
        .update(errorReports)
        .set({ status, resolvedBy: actor, updatedAt: new Date() })
        .where(inArray(errorReports.id, ids));
      await writeAuditLog({ actor, actorUid, role, action: 'BULK_RESOLVE_REPORTS', resourceType: resource, target: `${ids.length} signalement(s)`, details: `Statut → ${status}` });
      return res.json({ affected: ids.length });
    }

    if (action === 'mark_handled' && resource === 'contact_messages') {
      const status = z.enum(['EN_COURS', 'TRAITE', 'ARCHIVE']).parse(value || 'TRAITE');
      await db
        .update(contactMessages)
        .set({ status, handledBy: actor, updatedAt: new Date() })
        .where(inArray(contactMessages.id, ids));
      await writeAuditLog({ actor, actorUid, role, action: 'BULK_HANDLE_CONTACTS', resourceType: resource, target: `${ids.length} message(s)`, details: `Statut → ${status}` });
      return res.json({ affected: ids.length });
    }

    if (action === 'toggle_active' && resource === 'user_alerts') {
      const active = value === 'true';
      await db.update(userAlerts).set({ active }).where(inArray(userAlerts.id, ids));
      await writeAuditLog({ actor, actorUid, role, action: 'BULK_TOGGLE_ALERTS', resourceType: resource, target: `${ids.length} alerte(s)`, details: `Active → ${active}` });
      return res.json({ affected: ids.length });
    }

    if (action === 'set_status' && value) {
      const status = legalStatusEnum.parse(value);
      if (resource === 'code_articles') {
        await db.update(codeArticles).set({ status, updatedAt: new Date() }).where(inArray(codeArticles.id, ids));
      } else if (resource === 'court_decisions') {
        await db.update(courtDecisions).set({ status, updatedAt: new Date() }).where(inArray(courtDecisions.id, ids));
      } else if (resource === 'collective_agreements') {
        await db.update(collectiveAgreements).set({ status, updatedAt: new Date() }).where(inArray(collectiveAgreements.id, ids));
      } else if (resource === 'international_instruments') {
        await db.update(internationalInstruments).set({ status, updatedAt: new Date() }).where(inArray(internationalInstruments.id, ids));
      } else if (resource === 'legal_codes') {
        await db.update(legalCodes).set({ status, updatedAt: new Date() }).where(inArray(legalCodes.id, ids));
      } else {
        return res.status(400).json({ error: 'Action groupée non supportée sur cette ressource.' });
      }
      await writeAuditLog({ actor, actorUid, role, action: 'BULK_STATUS', resourceType: resource, target: `${ids.length} élément(s)`, details: `Statut juridique → ${status}` });
      return res.json({ affected: ids.length });
    }

    return res.status(400).json({ error: 'Action groupée non prise en charge.' });
  } catch (error: any) {
    return res.status(500).json({ error: error.message || 'Échec de l’action groupée.' });
  }
});

// POST /api/v1/admin/workflow/transition (strict server-side role enforcement)
router.post('/workflow/transition', async (req: AuthRequest, res) => {
  const schema = z.object({
    documentId: z.string().min(1),
    targetStatus: workflowEnum,
    note: z.string().max(500).optional(),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'Paramètres de transition invalides.' });

  try {
    const [doc] = await db.select().from(legalDocuments).where(eq(legalDocuments.id, parsed.data.documentId)).limit(1);
    if (!doc) return res.status(404).json({ error: 'Document introuvable.' });

    const role: UserRole = req.dbUser!.role;
    const actor = req.dbUser!.name;
    const check = canTransitionWorkflow(doc.workflowStatus as EditorialWorkflowStatus, parsed.data.targetStatus, role);
    if (!check.allowed) {
      return res.status(403).json({ error: check.reason });
    }

    const today = new Date().toISOString().slice(0, 10);
    const nextVersions = Array.isArray(doc.versions) ? [...doc.versions] : [];
    if ((parsed.data.targetStatus === 'VALIDE' || parsed.data.targetStatus === 'PUBLIE') && nextVersions[0]) {
      nextVersions[0] = {
        ...nextVersions[0],
        validatedBy: actor,
        validatedAt: today,
        status: 'EN_VIGUEUR',
      };
    }

    const [updated] = await db
      .update(legalDocuments)
      .set({
        workflowStatus: parsed.data.targetStatus,
        ...(parsed.data.targetStatus === 'VALIDE' || parsed.data.targetStatus === 'PUBLIE'
          ? { status: 'EN_VIGUEUR', lastVerifiedAt: today, versions: nextVersions }
          : {}),
        updatedAt: new Date(),
      })
      .where(eq(legalDocuments.id, doc.id))
      .returning();

    await writeAuditLog({
      actor,
      actorUid: req.dbUser!.uid,
      role,
      action: `TRANSITION_${parsed.data.targetStatus}`,
      resourceType: 'legal_documents',
      target: `${doc.reference} (${doc.id})`,
      details: `${doc.workflowStatus} → ${parsed.data.targetStatus}${parsed.data.note ? ` · ${parsed.data.note}` : ''}`,
    });

    return res.json({ item: updated });
  } catch (error: any) {
    return res.status(500).json({ error: error.message || 'Échec de la transition éditoriale.' });
  }
});

// POST /api/v1/admin/users/:uid/subscription (SUPER_ADMIN only — grant or revoke Socialeg Pro)
router.post('/users/:uid/subscription', requireSuperAdmin, async (req: AuthRequest, res) => {
  const schema = z.object({
    action: z.enum(['grant', 'revoke']),
    planCode: z.enum(['PRO_MONTHLY', 'PRO_ANNUAL', 'ENTERPRISE_ANNUAL']).default('PRO_ANNUAL'),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'Paramètres d’abonnement invalides.' });

  try {
    const targetUid = req.params.uid;
    const [targetUser] = await db.select().from(users).where(eq(users.uid, targetUid)).limit(1);
    if (!targetUser) return res.status(404).json({ error: 'Utilisateur introuvable.' });

    if (parsed.data.action === 'grant') {
      const plan = await getPlanDefinitionFromDb(parsed.data.planCode as SubscriptionPlanCode);
      if (!plan) return res.status(404).json({ error: 'Formule d’abonnement introuvable.' });
      const sub = await activateUserSubscription({
        userUid: targetUid,
        planCode: plan.code,
        provider: 'ADMIN_GRANT',
        transactionId: `ADM-${Date.now()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`,
        amount: 0,
        currency: 'XOF',
        paymentMethod: 'ATTRIBUTION_ADMIN',
        actorName: req.dbUser!.name,
        actorRole: req.dbUser!.role,
      });
      return res.json({ ok: true, subscription: sub });
    }

    await revokeUserSubscription({
      userUid: targetUid,
      actorName: req.dbUser!.name,
      actorUid: req.dbUser!.uid,
      actorRole: req.dbUser!.role,
      reason: `Révocation manuelle par ${req.dbUser!.name}`,
    });
    return res.json({ ok: true });
  } catch (error: any) {
    return res.status(500).json({ error: error.message || 'Impossible de modifier l’abonnement.' });
  }
});

// POST /api/v1/admin/reseed (SUPER_ADMIN only)
router.post('/reseed', requireSuperAdmin, async (req: AuthRequest, res) => {
  try {
    await reseedMissingCorpus();
    await writeAuditLog({
      actor: req.dbUser!.name,
      actorUid: req.dbUser!.uid,
      role: req.dbUser!.role,
      action: 'RESEED_CORPUS',
      resourceType: 'SYSTEME',
      target: 'Corpus Socialeg',
      details: 'Réinjection idempotente des textes de référence manquants.',
    });
    res.json({ ok: true });
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Échec de la réinitialisation du corpus.' });
  }
});

export default router;
