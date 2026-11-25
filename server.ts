import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { z } from 'zod';
import { LEGAL_CODES } from './src/data/codesData';
import { LEGAL_DOCUMENTS } from './src/data/legislationData';
import { COLLECTIVE_AGREEMENTS, COURT_DECISIONS, INTERNATIONAL_INSTRUMENTS } from './src/data/collectiveAndIntlData';
import { NEWS_ARTICLES, PRACTICAL_RESOURCES, TOPIC_DOSSIERS } from './src/data/topicsAndResourcesData';
import { GLOSSARY_ENTRIES, OFFICIAL_SOURCES } from './src/data/sources';
import { searchLegalCorpus } from './src/lib/searchEngine';
import { canTransitionWorkflow, detectPotentialDuplicates } from './src/lib/editorialWorkflow';
import type {
  AuditLogEntry,
  BookmarkItem,
  EditorialWorkflowStatus,
  ErrorReportItem,
  LegalAlertItem,
  LegalDocument,
  UserRole,
} from './src/types/legal';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DATA_DIR = path.resolve(__dirname, '.data');
const STATE_FILE = path.join(DATA_DIR, 'socialeg-state.json');

interface PersistedState {
  adminDocuments: LegalDocument[];
  bookmarks: BookmarkItem[];
  alerts: LegalAlertItem[];
  errorReports: ErrorReportItem[];
  auditLogs: AuditLogEntry[];
}

const DEFAULT_STATE: PersistedState = {
  adminDocuments: [
    ...LEGAL_DOCUMENTS,
    {
      id: 'doc-draft-arrete-sst',
      slug: 'projet-fiche-arrete-comite-sante-securite',
      title: 'Arrêté relatif au fonctionnement des Comités de Santé et Sécurité au Travail (CSST)',
      officialTitle: 'Notice en cours de vérification — Arrêté d’application sur les CSST',
      category: 'ARRETE',
      domain: 'DROIT_DU_TRAVAIL',
      reference: 'Arrêté MEPS — Référence JORCI à vérifier',
      adoptionDate: '2026-09-10',
      publicationDate: '2026-09-10',
      effectiveDate: '2026-09-10',
      issuingAuthority: 'Ministère de l’Emploi et de la Protection sociale',
      officialSource: 'MEPS (Extraction préliminaire)',
      sourceReference: 'En attente de collationnement sur le numéro JORCI officiel',
      pdfAvailable: false,
      pdfNotice: 'Import en attente de validation juridique par un juriste validateur.',
      status: 'STATUT_A_VERIFIER',
      consolidationType: 'CONSOLIDATION_SOCIALEG',
      lastVerifiedAt: '2026-10-18',
      summary: 'Document importé en file de vérification éditoriale : rappel des seuils d’effectifs et missions des CSST.',
      keywords: ['CSST', 'santé au travail', 'sécurité', 'prévention'],
      relatedSlugs: ['loi-2015-532-code-travail'],
      workflowStatus: 'EN_VERIFICATION',
      isDemoData: true,
      versions: [
        {
          id: 'v-draft-csst',
          versionLabel: 'Extraction en cours de contrôle',
          validFrom: '2026-09-10',
          modifyingText: 'Import structuré initial',
          sourceJustification: 'Contrôle JORCI requis avant validation',
          consolidationType: 'CONSOLIDATION_SOCIALEG',
          validatedBy: 'En attente',
          validatedAt: '2026-10-18',
          status: 'STATUT_A_VERIFIER',
          sections: [
            {
              heading: 'Texte en attente de collationnement',
              paragraphs: [
                'Ce document se trouve en statut « En vérification » dans le back-office éditorial. Il n’est pas exposé dans le corpus public tant qu’un juriste validateur et un administrateur documentaire n’ont pas complété le workflow.',
              ],
            },
          ],
        },
      ],
    },
  ],
  bookmarks: [],
  alerts: [
    {
      id: 'alert-init-1',
      topic: 'Salaire minimum (SMIG) et rémunération',
      frequency: 'HEBDOMADAIRE',
      active: true,
      createdAt: '2026-10-10T09:00:00.000Z',
    },
  ],
  errorReports: [
    {
      id: 'rep-init-1',
      documentRef: 'Code du travail, Article 31.8',
      documentPath: '/codes/code-du-travail/articles/ct-art-31-8',
      category: 'SOURCE_MANQUANTE',
      description: 'Ajouter le lien vers le numéro exact du JORCI ayant publié le Décret n° 2022-988 dès numérisation.',
      reporterEmail: 'veille@cabinet-abidjan.ci',
      createdAt: '2026-10-16T14:20:00.000Z',
      status: 'OUVERT',
    },
  ],
  auditLogs: [
    {
      id: 'audit-init-1',
      timestamp: '2026-10-18T10:00:00.000Z',
      actor: 'Comité éditorial Socialeg',
      role: 'ADMIN_DOCUMENTAIRE',
      action: 'VERIFICATION_CORPUS',
      target: 'Code du travail (Loi n° 2015-532)',
      details: 'Vérification périodique des métadonnées et statuts juridiques du corpus public.',
    },
    {
      id: 'audit-init-2',
      timestamp: '2026-10-18T10:15:00.000Z',
      actor: 'Éditeur juridique',
      role: 'EDITEUR_JURIDIQUE',
      action: 'SOUMISSION_VERIFICATION',
      target: 'Arrêté CSST (doc-draft-arrete-sst)',
      details: 'Passage de IMPORTE à EN_VERIFICATION pour contrôle sur source officielle JORCI.',
    },
  ],
};

function loadState(): PersistedState {
  try {
    if (fs.existsSync(STATE_FILE)) {
      const raw = fs.readFileSync(STATE_FILE, 'utf-8');
      const parsed = JSON.parse(raw) as Partial<PersistedState>;
      return {
        adminDocuments: parsed.adminDocuments?.length ? parsed.adminDocuments : DEFAULT_STATE.adminDocuments,
        bookmarks: parsed.bookmarks || DEFAULT_STATE.bookmarks,
        alerts: parsed.alerts || DEFAULT_STATE.alerts,
        errorReports: parsed.errorReports || DEFAULT_STATE.errorReports,
        auditLogs: parsed.auditLogs?.length ? parsed.auditLogs : DEFAULT_STATE.auditLogs,
      };
    }
  } catch {
    // Fallback safely to default state
  }
  return structuredClone(DEFAULT_STATE);
}

function saveState(state: PersistedState): void {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    fs.writeFileSync(STATE_FILE, JSON.stringify(state, null, 2), 'utf-8');
  } catch {
    // Non-fatal in read-only environments
  }
}

const state = loadState();

// Simple in-memory sliding window rate limiter for API routes
const rateHits = new Map<string, { count: number; resetAt: number }>();
function apiRateLimiter(req: express.Request, res: express.Response, next: express.NextFunction) {
  const key = req.ip || 'local';
  const now = Date.now();
  const entry = rateHits.get(key);
  if (!entry || entry.resetAt < now) {
    rateHits.set(key, { count: 1, resetAt: now + 60_000 });
    return next();
  }
  entry.count += 1;
  if (entry.count > 240) {
    return res.status(429).json({ error: 'Trop de requêtes. Veuillez réessayer dans une minute.' });
  }
  return next();
}

const bookmarkSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1).max(300),
  reference: z.string().min(1).max(200),
  path: z.string().min(1).max(300),
  type: z.enum([
    'CODE',
    'LOI',
    'ORDONNANCE',
    'DECRET',
    'ARRETE',
    'JURISPRUDENCE',
    'CONVENTION_COLLECTIVE',
    'NORME_INTERNATIONALE',
    'THEMATIQUE',
    'ACTUALITE',
    'RESSOURCE',
  ]),
  collectionId: z.string().optional(),
});

const alertSchema = z.object({
  topic: z.string().min(2).max(180),
  frequency: z.enum(['IMMEDIATE', 'HEBDOMADAIRE', 'MENSUELLE']),
});

const errorReportSchema = z.object({
  documentRef: z.string().min(2).max(200),
  documentPath: z.string().min(1).max(300),
  category: z.enum(['TEXTE_INEXACT', 'STATUT_OBSOLETE', 'REFERENCE_BRISEE', 'SOURCE_MANQUANTE', 'AUTRE']),
  description: z.string().min(10).max(2000),
  reporterEmail: z.string().email().optional().or(z.literal('')),
});

const createAdminDocSchema = z.object({
  title: z.string().min(5).max(300),
  officialTitle: z.string().min(5).max(400).optional(),
  category: z.enum(['LOI', 'ORDONNANCE', 'DECRET', 'ARRETE']),
  domain: z.enum(['DROIT_DU_TRAVAIL', 'PREVOYANCE_SOCIALE', 'NORMES_INTERNATIONALES', 'RELATIONS_COLLECTIVES', 'PROTECTION_MALADIE']),
  reference: z.string().min(3).max(160),
  adoptionDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  publicationDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  effectiveDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  issuingAuthority: z.string().min(3).max(200),
  officialSource: z.string().min(3).max(200),
  summary: z.string().min(10).max(1500),
  contentText: z.string().min(10).max(10000),
  actor: z.string().min(2).max(120).default('Éditeur juridique'),
  role: z.enum(['SUPER_ADMIN', 'ADMIN_DOCUMENTAIRE', 'JURISTE_VALIDATEUR', 'EDITEUR_JURIDIQUE', 'CONTRIBUTEUR', 'UTILISATEUR']).default('EDITEUR_JURIDIQUE'),
  isImport: z.boolean().optional(),
});

const transitionSchema = z.object({
  documentId: z.string().min(1),
  targetStatus: z.enum(['BROUILLON', 'IMPORTE', 'EN_VERIFICATION', 'VALIDE', 'PUBLIE', 'ARCHIVE']),
  actor: z.string().min(2).max(120),
  role: z.enum(['SUPER_ADMIN', 'ADMIN_DOCUMENTAIRE', 'JURISTE_VALIDATEUR', 'EDITEUR_JURIDIQUE', 'CONTRIBUTEUR', 'UTILISATEUR']),
  note: z.string().max(500).optional(),
});

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));
  app.use('/api/v1', apiRateLimiter);

  // GET /api/v1/search
  app.get('/api/v1/search', (req, res) => {
    const q = typeof req.query.q === 'string' ? req.query.q : '';
    const type = typeof req.query.type === 'string' ? (req.query.type as never) : 'TOUS';
    const domain = typeof req.query.domain === 'string' ? (req.query.domain as never) : 'TOUS';
    const status = typeof req.query.status === 'string' ? (req.query.status as never) : 'TOUS';
    const authority = typeof req.query.authority === 'string' ? req.query.authority : undefined;
    const dateFrom = typeof req.query.dateFrom === 'string' ? req.query.dateFrom : undefined;
    const dateTo = typeof req.query.dateTo === 'string' ? req.query.dateTo : undefined;
    const sort = typeof req.query.sort === 'string' ? (req.query.sort as 'relevance' | 'publicationDate' | 'effectiveDate') : 'relevance';
    const page = Math.max(1, Number(req.query.page || 1));
    const pageSize = Math.min(50, Math.max(1, Number(req.query.pageSize || 20)));

    const allResults = searchLegalCorpus(
      {
        codes: LEGAL_CODES,
        documents: state.adminDocuments,
        decisions: COURT_DECISIONS,
        agreements: COLLECTIVE_AGREEMENTS,
        instruments: INTERNATIONAL_INSTRUMENTS,
        topics: TOPIC_DOSSIERS,
        news: NEWS_ARTICLES,
        resources: PRACTICAL_RESOURCES,
      },
      { q, type, domain, status, authority, dateFrom, dateTo, sort }
    );

    const startIdx = (page - 1) * pageSize;
    res.json({
      total: allResults.length,
      page,
      pageSize,
      results: allResults.slice(startIdx, startIdx + pageSize),
    });
  });

  // GET /api/v1/codes
  app.get('/api/v1/codes', (_req, res) => {
    res.json({ total: LEGAL_CODES.length, items: LEGAL_CODES });
  });

  // GET /api/v1/documents
  app.get('/api/v1/documents', (req, res) => {
    const includeNonPublished = req.query.scope === 'admin';
    const items = includeNonPublished
      ? state.adminDocuments
      : state.adminDocuments.filter((d) => d.workflowStatus === 'PUBLIE');
    res.json({ total: items.length, items });
  });

  // GET /api/v1/documents/:id
  app.get('/api/v1/documents/:id', (req, res) => {
    const doc = state.adminDocuments.find((d) => d.id === req.params.id || d.slug === req.params.id);
    if (!doc) return res.status(404).json({ error: 'Texte juridique introuvable.' });
    return res.json(doc);
  });

  // GET /api/v1/documents/:id/versions
  app.get('/api/v1/documents/:id/versions', (req, res) => {
    const doc = state.adminDocuments.find((d) => d.id === req.params.id || d.slug === req.params.id);
    if (!doc) return res.status(404).json({ error: 'Texte juridique introuvable.' });
    return res.json({ documentId: doc.id, versions: doc.versions });
  });

  // GET /api/v1/documents/:id/structure
  app.get('/api/v1/documents/:id/structure', (req, res) => {
    const code = LEGAL_CODES.find((c) => c.id === req.params.id || c.slug === req.params.id);
    if (code) return res.json({ id: code.id, hierarchy: code.hierarchy });
    const doc = state.adminDocuments.find((d) => d.id === req.params.id || d.slug === req.params.id);
    if (!doc) return res.status(404).json({ error: 'Document introuvable.' });
    return res.json({ id: doc.id, sections: doc.versions[0]?.sections.map((s) => s.heading) || [] });
  });

  // GET /api/v1/documents/:id/relationships
  app.get('/api/v1/documents/:id/relationships', (req, res) => {
    const doc = state.adminDocuments.find((d) => d.id === req.params.id || d.slug === req.params.id);
    if (!doc) return res.status(404).json({ error: 'Document introuvable.' });
    const related = state.adminDocuments
      .filter((other) => doc.relatedSlugs.includes(other.slug) && other.workflowStatus === 'PUBLIE')
      .map((other) => ({ id: other.id, slug: other.slug, title: other.title, reference: other.reference }));
    return res.json({ documentId: doc.id, related });
  });

  // GET /api/v1/articles/:id
  app.get('/api/v1/articles/:id', (req, res) => {
    for (const code of LEGAL_CODES) {
      const article = code.articles.find((a) => a.id === req.params.id);
      if (article) return res.json({ code: { id: code.id, slug: code.slug, title: code.title }, article });
    }
    return res.status(404).json({ error: 'Article introuvable.' });
  });

  // GET /api/v1/articles/:id/versions
  app.get('/api/v1/articles/:id/versions', (req, res) => {
    for (const code of LEGAL_CODES) {
      const article = code.articles.find((a) => a.id === req.params.id);
      if (article) return res.json({ articleId: article.id, versions: article.versions });
    }
    return res.status(404).json({ error: 'Article introuvable.' });
  });

  // Reference corpus endpoints
  app.get('/api/v1/jurisprudence', (_req, res) => res.json({ total: COURT_DECISIONS.length, items: COURT_DECISIONS }));
  app.get('/api/v1/collective-agreements', (_req, res) => res.json({ total: COLLECTIVE_AGREEMENTS.length, items: COLLECTIVE_AGREEMENTS }));
  app.get('/api/v1/international-instruments', (_req, res) => res.json({ total: INTERNATIONAL_INSTRUMENTS.length, items: INTERNATIONAL_INSTRUMENTS }));
  app.get('/api/v1/topics', (_req, res) => res.json({ total: TOPIC_DOSSIERS.length, items: TOPIC_DOSSIERS }));
  app.get('/api/v1/news', (_req, res) => res.json({ total: NEWS_ARTICLES.length, items: NEWS_ARTICLES }));
  app.get('/api/v1/resources', (_req, res) => res.json({ total: PRACTICAL_RESOURCES.length, items: PRACTICAL_RESOURCES }));
  app.get('/api/v1/sources', (_req, res) => res.json({ total: OFFICIAL_SOURCES.length, items: OFFICIAL_SOURCES }));
  app.get('/api/v1/glossary', (_req, res) => res.json({ total: GLOSSARY_ENTRIES.length, items: GLOSSARY_ENTRIES }));

  // User bookmarks, alerts, error reports
  app.get('/api/v1/bookmarks', (_req, res) => res.json({ items: state.bookmarks }));
  app.post('/api/v1/bookmarks', (req, res) => {
    const parsed = bookmarkSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: 'Données de favori invalides.', details: parsed.error.flatten() });
    const existingIdx = state.bookmarks.findIndex((b) => b.id === parsed.data.id);
    if (existingIdx >= 0) {
      state.bookmarks.splice(existingIdx, 1);
      saveState(state);
      return res.json({ action: 'removed', items: state.bookmarks });
    }
    const item: BookmarkItem = { ...parsed.data, addedAt: new Date().toISOString() };
    state.bookmarks.unshift(item);
    saveState(state);
    return res.status(201).json({ action: 'added', item, items: state.bookmarks });
  });

  app.get('/api/v1/alerts', (_req, res) => res.json({ items: state.alerts }));
  app.post('/api/v1/alerts', (req, res) => {
    const parsed = alertSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: 'Paramètres d’alerte invalides.', details: parsed.error.flatten() });
    const alert: LegalAlertItem = {
      id: `alert-${Date.now()}`,
      topic: parsed.data.topic,
      frequency: parsed.data.frequency,
      active: true,
      createdAt: new Date().toISOString(),
    };
    state.alerts.unshift(alert);
    saveState(state);
    return res.status(201).json({ item: alert, items: state.alerts });
  });

  app.get('/api/v1/error-reports', (_req, res) => res.json({ items: state.errorReports }));
  app.post('/api/v1/error-reports', (req, res) => {
    const parsed = errorReportSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: 'Signalement invalide. Veuillez détailler votre remarque (10 caractères minimum).', details: parsed.error.flatten() });
    const report: ErrorReportItem = {
      id: `rep-${Date.now()}`,
      documentRef: parsed.data.documentRef,
      documentPath: parsed.data.documentPath,
      category: parsed.data.category,
      description: parsed.data.description,
      reporterEmail: parsed.data.reporterEmail || undefined,
      createdAt: new Date().toISOString(),
      status: 'OUVERT',
    };
    state.errorReports.unshift(report);
    state.auditLogs.unshift({
      id: `audit-${Date.now()}`,
      timestamp: new Date().toISOString(),
      actor: parsed.data.reporterEmail || 'Lecteur public',
      role: 'UTILISATEUR',
      action: 'SIGNALEMENT_ERREUR',
      target: parsed.data.documentRef,
      details: `${parsed.data.category} — ${parsed.data.description.slice(0, 120)}`,
    });
    saveState(state);
    return res.status(201).json({ item: report });
  });

  app.patch('/api/v1/error-reports/:id', (req, res) => {
    const report = state.errorReports.find((r) => r.id === req.params.id);
    if (!report) return res.status(404).json({ error: 'Signalement introuvable.' });
    const nextStatus = req.body.status as ErrorReportItem['status'];
    if (!['OUVERT', 'EN_COURS', 'RESOLU', 'REJETE'].includes(nextStatus)) {
      return res.status(400).json({ error: 'Statut de traitement invalide.' });
    }
    report.status = nextStatus;
    if (typeof req.body.resolutionNote === 'string') {
      report.resolutionNote = req.body.resolutionNote.slice(0, 500);
    }
    state.auditLogs.unshift({
      id: `audit-${Date.now()}`,
      timestamp: new Date().toISOString(),
      actor: typeof req.body.actor === 'string' ? req.body.actor : 'Administrateur documentaire',
      role: (req.body.role as UserRole) || 'ADMIN_DOCUMENTAIRE',
      action: 'TRAITEMENT_SIGNALEMENT',
      target: report.documentRef,
      details: `Statut passé à ${nextStatus}${report.resolutionNote ? ` — ${report.resolutionNote}` : ''}`,
    });
    saveState(state);
    return res.json({ item: report });
  });

  // Administration endpoints
  app.post('/api/v1/admin/documents', (req, res) => {
    const parsed = createAdminDocSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Champs documentaires incomplets ou invalides.', details: parsed.error.flatten() });
    }
    const data = parsed.data;
    const duplicates = detectPotentialDuplicates(
      { title: data.title, reference: data.reference },
      state.adminDocuments.map((d) => ({ id: d.id, title: d.title, reference: d.reference }))
    );

    const slug = `${data.reference}-${Date.now()}`
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');

    const workflowStatus: EditorialWorkflowStatus = data.isImport ? 'IMPORTE' : 'BROUILLON';
    const newDoc: LegalDocument = {
      id: `doc-${Date.now()}`,
      slug,
      title: data.title,
      officialTitle: data.officialTitle || data.title,
      category: data.category,
      domain: data.domain,
      reference: data.reference,
      adoptionDate: data.adoptionDate,
      publicationDate: data.publicationDate,
      effectiveDate: data.effectiveDate,
      issuingAuthority: data.issuingAuthority,
      officialSource: data.officialSource,
      sourceReference: `${data.officialSource} — ${data.reference}`,
      pdfAvailable: false,
      pdfNotice: 'Texte saisi via le back-office éditorial Socialeg en attente de vérification.',
      status: 'STATUT_A_VERIFIER',
      consolidationType: 'CONSOLIDATION_SOCIALEG',
      lastVerifiedAt: new Date().toISOString().slice(0, 10),
      summary: data.summary,
      keywords: [data.category.toLowerCase(), data.reference],
      relatedSlugs: [],
      workflowStatus,
      versions: [
        {
          id: `v-${Date.now()}`,
          versionLabel: data.isImport ? 'Import initial non validé' : 'Brouillon initial',
          validFrom: data.effectiveDate,
          modifyingText: data.reference,
          sourceJustification: data.officialSource,
          consolidationType: 'CONSOLIDATION_SOCIALEG',
          validatedBy: 'En attente de validation',
          validatedAt: new Date().toISOString().slice(0, 10),
          status: 'STATUT_A_VERIFIER',
          sections: [
            {
              heading: 'Dispositions saisies',
              paragraphs: data.contentText
                .split(/\n+/)
                .map((p) => p.trim())
                .filter(Boolean),
            },
          ],
        },
      ],
    };

    state.adminDocuments.unshift(newDoc);
    state.auditLogs.unshift({
      id: `audit-${Date.now()}`,
      timestamp: new Date().toISOString(),
      actor: data.actor,
      role: data.role,
      action: data.isImport ? 'IMPORT_DOCUMENT' : 'CREATION_BROUILLON',
      target: `${newDoc.reference} (${newDoc.id})`,
      details: `Créé au statut ${workflowStatus}${duplicates.length ? ` · ${duplicates.length} doublon(s) potentiel(s) détecté(s)` : ''}`,
    });
    saveState(state);
    return res.status(201).json({ item: newDoc, duplicates });
  });

  app.post('/api/v1/admin/imports', (req, res) => {
    req.body.isImport = true;
    // Reuse structured validation with mandatory IMPORTE initial state
    const parsed = createAdminDocSchema.safeParse({ ...req.body, isImport: true });
    if (!parsed.success) {
      return res.status(400).json({ error: 'Import structuré invalide.', details: parsed.error.flatten() });
    }
    const data = parsed.data;
    const duplicates = detectPotentialDuplicates(
      { title: data.title, reference: data.reference },
      state.adminDocuments.map((d) => ({ id: d.id, title: d.title, reference: d.reference }))
    );
    const slug = `import-${Date.now()}`;
    const importedDoc: LegalDocument = {
      id: `doc-imp-${Date.now()}`,
      slug,
      title: data.title,
      officialTitle: data.officialTitle || data.title,
      category: data.category,
      domain: data.domain,
      reference: data.reference,
      adoptionDate: data.adoptionDate,
      publicationDate: data.publicationDate,
      effectiveDate: data.effectiveDate,
      issuingAuthority: data.issuingAuthority,
      officialSource: data.officialSource,
      sourceReference: `${data.officialSource} — Import structuré`,
      pdfAvailable: false,
      pdfNotice: 'Import automatique — contrôle humain obligatoire avant publication.',
      status: 'STATUT_A_VERIFIER',
      consolidationType: 'CONSOLIDATION_SOCIALEG',
      lastVerifiedAt: new Date().toISOString().slice(0, 10),
      summary: data.summary,
      keywords: [data.reference],
      relatedSlugs: [],
      workflowStatus: 'IMPORTE',
      versions: [
        {
          id: `v-imp-${Date.now()}`,
          versionLabel: 'Extraction importée (non publiable directement)',
          validFrom: data.effectiveDate,
          modifyingText: data.reference,
          sourceJustification: data.officialSource,
          consolidationType: 'CONSOLIDATION_SOCIALEG',
          validatedBy: 'Non validé',
          validatedAt: new Date().toISOString().slice(0, 10),
          status: 'STATUT_A_VERIFIER',
          sections: [
            {
              heading: 'Contenu extrait',
              paragraphs: data.contentText
                .split(/\n+/)
                .map((p) => p.trim())
                .filter(Boolean),
            },
          ],
        },
      ],
    };
    state.adminDocuments.unshift(importedDoc);
    state.auditLogs.unshift({
      id: `audit-${Date.now()}`,
      timestamp: new Date().toISOString(),
      actor: data.actor,
      role: data.role,
      action: 'IMPORT_DOCUMENT',
      target: importedDoc.reference,
      details: 'Import structuré placé en état IMPORTE (vérification requise).',
    });
    saveState(state);
    return res.status(201).json({ item: importedDoc, duplicates });
  });

  const handleWorkflowTransition = (req: express.Request, res: express.Response) => {
    const parsed = transitionSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: 'Paramètres de transition invalides.' });
    const { documentId, targetStatus, actor, role, note } = parsed.data;
    const doc = state.adminDocuments.find((d) => d.id === documentId);
    if (!doc) return res.status(404).json({ error: 'Document introuvable.' });

    const check = canTransitionWorkflow(doc.workflowStatus, targetStatus, role);
    if (!check.allowed) {
      return res.status(403).json({ error: check.reason });
    }

    const previous = doc.workflowStatus;
    doc.workflowStatus = targetStatus;
    if (targetStatus === 'VALIDE' || targetStatus === 'PUBLIE') {
      doc.status = 'EN_VIGUEUR';
      doc.lastVerifiedAt = new Date().toISOString().slice(0, 10);
      if (doc.versions[0]) {
        doc.versions[0].validatedBy = actor;
        doc.versions[0].validatedAt = doc.lastVerifiedAt;
        doc.versions[0].status = 'EN_VIGUEUR';
      }
    }

    state.auditLogs.unshift({
      id: `audit-${Date.now()}`,
      timestamp: new Date().toISOString(),
      actor,
      role,
      action: `TRANSITION_${targetStatus}`,
      target: `${doc.reference} (${doc.id})`,
      details: `${previous} → ${targetStatus}${note ? ` · ${note}` : ''}`,
    });
    saveState(state);
    return res.json({ item: doc });
  };

  app.post('/api/v1/admin/reviews', handleWorkflowTransition);
  app.post('/api/v1/admin/publications', handleWorkflowTransition);
  app.get('/api/v1/admin/audit-logs', (_req, res) => res.json({ items: state.auditLogs }));

  // Mount Vite in dev, or serve dist/ in production
  const isProd = process.env.NODE_ENV === 'production';
  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  const port = Number(process.env.PORT || 3000);
  app.listen(port, '0.0.0.0', () => {
    console.log(`Socialeg server listening on http://0.0.0.0:${port}`);
  });
}

startServer();
