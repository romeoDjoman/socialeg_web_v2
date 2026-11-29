import 'dotenv/config';
import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { and, eq } from 'drizzle-orm';
import { z } from 'zod';
import { db } from './src/db/index.ts';
import {
  contactMessages,
  errorReports,
  userAlerts,
  userBookmarks,
  userCollections,
  userNotes,
  userSavedSearches,
  users,
} from './src/db/schema.ts';
import {
  getAllCollectiveAgreements,
  getAllCourtDecisions,
  getAllGlossaryEntries,
  getAllInternationalInstruments,
  getAllLegalCodesWithArticles,
  getAllLegalDocuments,
  getAllNewsArticles,
  getAllOfficialSources,
  getAllPracticalResources,
  getAllTopicDossiers,
  getPublicSettingsMap,
  getUserWorkspace,
  toggleUserBookmark,
  writeAuditLog,
} from './src/db/repository.ts';
import { ensureDatabaseSeeded } from './src/db/seed.ts';
import { searchLegalCorpus } from './src/lib/searchEngine.ts';
import { optionalAuth, requireAuth, type AuthRequest } from './src/middleware/auth.ts';
import adminRoutes from './src/routes/adminRoutes.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Sliding window rate limiter for API routes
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
  if (entry.count > 300) {
    return res.status(429).json({ error: 'Trop de requêtes. Veuillez réessayer dans une minute.' });
  }
  return next();
}

const errorReportSchema = z.object({
  documentRef: z.string().min(2).max(200),
  documentPath: z.string().min(1).max(300),
  category: z.enum(['TEXTE_INEXACT', 'STATUT_OBSOLETE', 'REFERENCE_BRISEE', 'SOURCE_MANQUANTE', 'AUTRE']),
  description: z.string().min(10).max(2000),
  reporterEmail: z.string().email().optional().or(z.literal('')),
});

const contactMessageSchema = z.object({
  senderName: z.string().min(2).max(160),
  senderEmail: z.string().email().max(200),
  organization: z.string().max(200).optional().or(z.literal('')),
  subject: z.string().min(3).max(250),
  message: z.string().min(10).max(4000),
});

const bookmarkSchema = z.object({
  id: z.string().min(1).max(200),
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

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '2mb' }));
  app.use('/api/v1', apiRateLimiter);

  // ---------- PUBLIC BOOTSTRAP & CORPUS ENDPOINTS (POSTGRESQL) ----------

  app.get('/api/v1/bootstrap', async (_req, res) => {
    try {
      await ensureDatabaseSeeded();
      const [
        codes,
        documents,
        decisions,
        agreements,
        instruments,
        topics,
        news,
        resources,
        glossary,
        sources,
        settings,
      ] = await Promise.all([
        getAllLegalCodesWithArticles(),
        getAllLegalDocuments(false),
        getAllCourtDecisions(),
        getAllCollectiveAgreements(),
        getAllInternationalInstruments(),
        getAllTopicDossiers(),
        getAllNewsArticles(),
        getAllPracticalResources(),
        getAllGlossaryEntries(),
        getAllOfficialSources(),
        getPublicSettingsMap(),
      ]);

      res.json({
        codes,
        documents,
        decisions,
        agreements,
        instruments,
        topics,
        news,
        resources,
        glossary,
        sources,
        settings,
      });
    } catch (error: any) {
      console.error('Bootstrap failed:', error);
      res.status(500).json({ error: error.message || 'Impossible de charger le corpus juridique.' });
    }
  });

  app.get('/api/v1/search', async (req, res) => {
    try {
      await ensureDatabaseSeeded();
      const q = typeof req.query.q === 'string' ? req.query.q : '';
      const type = typeof req.query.type === 'string' ? (req.query.type as never) : 'TOUS';
      const domain = typeof req.query.domain === 'string' ? (req.query.domain as never) : 'TOUS';
      const status = typeof req.query.status === 'string' ? (req.query.status as never) : 'TOUS';
      const authority = typeof req.query.authority === 'string' ? req.query.authority : undefined;
      const dateFrom = typeof req.query.dateFrom === 'string' ? req.query.dateFrom : undefined;
      const dateTo = typeof req.query.dateTo === 'string' ? req.query.dateTo : undefined;
      const sort =
        typeof req.query.sort === 'string'
          ? (req.query.sort as 'relevance' | 'publicationDate' | 'effectiveDate')
          : 'relevance';
      const page = Math.max(1, Number(req.query.page || 1));
      const pageSize = Math.min(50, Math.max(1, Number(req.query.pageSize || 20)));

      const [codes, documents, decisions, agreements, instruments, topics, news, resources] =
        await Promise.all([
          getAllLegalCodesWithArticles(),
          getAllLegalDocuments(false),
          getAllCourtDecisions(),
          getAllCollectiveAgreements(),
          getAllInternationalInstruments(),
          getAllTopicDossiers(),
          getAllNewsArticles(),
          getAllPracticalResources(),
        ]);

      const allResults = searchLegalCorpus(
        { codes, documents, decisions, agreements, instruments, topics, news, resources },
        { q, type, domain, status, authority, dateFrom, dateTo, sort }
      );

      const startIdx = (page - 1) * pageSize;
      res.json({
        total: allResults.length,
        page,
        pageSize,
        results: allResults.slice(startIdx, startIdx + pageSize),
      });
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Erreur lors de la recherche.' });
    }
  });

  app.get('/api/v1/codes', async (_req, res) => {
    try {
      await ensureDatabaseSeeded();
      const items = await getAllLegalCodesWithArticles();
      res.json({ total: items.length, items });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.get('/api/v1/documents', async (_req, res) => {
    try {
      await ensureDatabaseSeeded();
      const items = await getAllLegalDocuments(false);
      res.json({ total: items.length, items });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.get('/api/v1/documents/:id', async (req, res) => {
    try {
      await ensureDatabaseSeeded();
      const docs = await getAllLegalDocuments(false);
      const doc = docs.find((d) => d.id === req.params.id || d.slug === req.params.id);
      if (!doc) return res.status(404).json({ error: 'Texte juridique introuvable.' });
      return res.json(doc);
    } catch (error: any) {
      return res.status(500).json({ error: error.message });
    }
  });

  app.get('/api/v1/articles/:id', async (req, res) => {
    try {
      await ensureDatabaseSeeded();
      const codes = await getAllLegalCodesWithArticles();
      for (const code of codes) {
        const article = code.articles.find((a) => a.id === req.params.id);
        if (article) return res.json({ code: { id: code.id, slug: code.slug, title: code.title }, article });
      }
      return res.status(404).json({ error: 'Article introuvable.' });
    } catch (error: any) {
      return res.status(500).json({ error: error.message });
    }
  });

  app.get('/api/v1/jurisprudence', async (_req, res) => {
    try {
      await ensureDatabaseSeeded();
      const items = await getAllCourtDecisions();
      res.json({ total: items.length, items });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.get('/api/v1/collective-agreements', async (_req, res) => {
    try {
      await ensureDatabaseSeeded();
      const items = await getAllCollectiveAgreements();
      res.json({ total: items.length, items });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.get('/api/v1/international-instruments', async (_req, res) => {
    try {
      await ensureDatabaseSeeded();
      const items = await getAllInternationalInstruments();
      res.json({ total: items.length, items });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.get('/api/v1/topics', async (_req, res) => {
    try {
      await ensureDatabaseSeeded();
      const items = await getAllTopicDossiers();
      res.json({ total: items.length, items });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.get('/api/v1/news', async (_req, res) => {
    try {
      await ensureDatabaseSeeded();
      const items = await getAllNewsArticles();
      res.json({ total: items.length, items });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.get('/api/v1/resources', async (_req, res) => {
    try {
      await ensureDatabaseSeeded();
      const items = await getAllPracticalResources();
      res.json({ total: items.length, items });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.get('/api/v1/sources', async (_req, res) => {
    try {
      await ensureDatabaseSeeded();
      const items = await getAllOfficialSources();
      res.json({ total: items.length, items });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.get('/api/v1/glossary', async (_req, res) => {
    try {
      await ensureDatabaseSeeded();
      const items = await getAllGlossaryEntries();
      res.json({ total: items.length, items });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Public community submissions (Error Reports & Contact Form)
  app.post('/api/v1/error-reports', optionalAuth, async (req: AuthRequest, res) => {
    const parsed = errorReportSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        error: 'Signalement invalide. Veuillez détailler votre remarque (10 caractères minimum).',
        details: parsed.error.flatten(),
      });
    }
    try {
      await ensureDatabaseSeeded();
      const id = `rep-${Date.now()}`;
      const [created] = await db
        .insert(errorReports)
        .values({
          id,
          documentRef: parsed.data.documentRef,
          documentPath: parsed.data.documentPath,
          category: parsed.data.category,
          description: parsed.data.description,
          reporterEmail: parsed.data.reporterEmail || req.dbUser?.email || null,
          status: 'OUVERT',
        })
        .returning();

      await writeAuditLog({
        actor: req.dbUser?.name || parsed.data.reporterEmail || 'Lecteur public',
        actorUid: req.dbUser?.uid || null,
        role: req.dbUser?.role || 'UTILISATEUR',
        action: 'SIGNALEMENT_ERREUR',
        resourceType: 'error_reports',
        target: created.documentRef,
        details: `${created.category} — ${created.description.slice(0, 120)}`,
      });

      return res.status(201).json({ item: created });
    } catch (error: any) {
      return res.status(500).json({ error: error.message || 'Impossible d’enregistrer le signalement.' });
    }
  });

  app.post('/api/v1/contact', optionalAuth, async (req: AuthRequest, res) => {
    const parsed = contactMessageSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        error: 'Message incomplet. Vérifiez votre nom, adresse électronique, objet et message (10 caractères min.).',
      });
    }
    try {
      await ensureDatabaseSeeded();
      const [created] = await db
        .insert(contactMessages)
        .values({
          id: `msg-${Date.now()}`,
          senderName: parsed.data.senderName,
          senderEmail: parsed.data.senderEmail,
          organization: parsed.data.organization || null,
          subject: parsed.data.subject,
          message: parsed.data.message,
          status: 'NOUVEAU',
        })
        .returning();

      await writeAuditLog({
        actor: parsed.data.senderName,
        actorUid: req.dbUser?.uid || null,
        role: req.dbUser?.role || 'UTILISATEUR',
        action: 'NOUVEAU_MESSAGE_CONTACT',
        resourceType: 'contact_messages',
        target: created.subject,
        details: `De ${created.senderEmail}`,
      });

      return res.status(201).json({ item: created });
    } catch (error: any) {
      return res.status(500).json({ error: error.message || 'Impossible d’envoyer votre message.' });
    }
  });

  // ---------- AUTHENTICATED USER PERSONAL SPACE (/api/v1/me/*) ----------

  app.get('/api/v1/me', requireAuth, async (req: AuthRequest, res) => {
    try {
      res.setHeader('Cache-Control', 'no-store');
      await ensureDatabaseSeeded();
      const workspace = await getUserWorkspace(req.dbUser!.uid);
      res.json({
        profile: {
          id: req.dbUser!.uid,
          name: req.dbUser!.name,
          email: req.dbUser!.email,
          organization: req.dbUser!.organization || undefined,
          profileType: req.dbUser!.profileType,
          role: req.dbUser!.role,
          emailVerified: req.dbUser!.emailVerified,
        },
        workspace,
      });
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Impossible de charger votre espace personnel.' });
    }
  });

  app.patch('/api/v1/me', requireAuth, async (req: AuthRequest, res) => {
    const schema = z.object({
      name: z.string().min(2).max(160).optional(),
      organization: z.string().max(200).optional().nullable(),
      profileType: z.enum(['EMPLOYEUR_RH', 'SALARIE_ASSURE', 'JURISTE_AVOCAT', 'ETUDIANT_CHERCHEUR']).optional(),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: 'Données de profil invalides.' });
    try {
      const [updated] = await db
        .update(users)
        .set({ ...parsed.data, updatedAt: new Date() })
        .where(eq(users.uid, req.dbUser!.uid))
        .returning();
      res.json({ profile: updated });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post('/api/v1/me/bookmarks/toggle', requireAuth, async (req: AuthRequest, res) => {
    const parsed = bookmarkSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: 'Favori invalide.' });
    try {
      const result = await toggleUserBookmark(req.dbUser!.uid, parsed.data);
      const workspace = await getUserWorkspace(req.dbUser!.uid);
      res.json({ ...result, bookmarks: workspace.bookmarks });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.patch('/api/v1/me/bookmarks/:itemId/collection', requireAuth, async (req: AuthRequest, res) => {
    try {
      const collectionId = typeof req.body.collectionId === 'string' && req.body.collectionId ? req.body.collectionId : null;
      await db
        .update(userBookmarks)
        .set({ collectionId })
        .where(and(eq(userBookmarks.userUid, req.dbUser!.uid), eq(userBookmarks.itemId, req.params.itemId)));
      const workspace = await getUserWorkspace(req.dbUser!.uid);
      res.json({ bookmarks: workspace.bookmarks });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post('/api/v1/me/collections', requireAuth, async (req: AuthRequest, res) => {
    const schema = z.object({ name: z.string().min(2).max(160), description: z.string().max(600).default('') });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: 'Nom de dossier invalide.' });
    try {
      const [created] = await db
        .insert(userCollections)
        .values({ id: `col-${Date.now()}`, userUid: req.dbUser!.uid, name: parsed.data.name, description: parsed.data.description })
        .returning();
      res.status(201).json({ item: { ...created, createdAt: created.createdAt.toISOString() } });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.delete('/api/v1/me/collections/:id', requireAuth, async (req: AuthRequest, res) => {
    try {
      await db
        .delete(userCollections)
        .where(and(eq(userCollections.id, req.params.id), eq(userCollections.userUid, req.dbUser!.uid)));
      res.json({ ok: true });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post('/api/v1/me/alerts', requireAuth, async (req: AuthRequest, res) => {
    const schema = z.object({ topic: z.string().min(2).max(200), frequency: z.enum(['IMMEDIATE', 'HEBDOMADAIRE', 'MENSUELLE']) });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: 'Alerte invalide.' });
    try {
      const [created] = await db
        .insert(userAlerts)
        .values({ id: `alert-${Date.now()}`, userUid: req.dbUser!.uid, topic: parsed.data.topic, frequency: parsed.data.frequency, active: true })
        .returning();
      res.status(201).json({ item: { ...created, createdAt: created.createdAt.toISOString() } });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.patch('/api/v1/me/alerts/:id', requireAuth, async (req: AuthRequest, res) => {
    try {
      const active = Boolean(req.body.active);
      await db
        .update(userAlerts)
        .set({ active })
        .where(and(eq(userAlerts.id, req.params.id), eq(userAlerts.userUid, req.dbUser!.uid)));
      res.json({ ok: true });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.delete('/api/v1/me/alerts/:id', requireAuth, async (req: AuthRequest, res) => {
    try {
      await db
        .delete(userAlerts)
        .where(and(eq(userAlerts.id, req.params.id), eq(userAlerts.userUid, req.dbUser!.uid)));
      res.json({ ok: true });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post('/api/v1/me/saved-searches', requireAuth, async (req: AuthRequest, res) => {
    const schema = z.object({ label: z.string().min(2).max(200), queryString: z.string().min(1).max(500) });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: 'Recherche invalide.' });
    try {
      const [created] = await db
        .insert(userSavedSearches)
        .values({ id: `ss-${Date.now()}`, userUid: req.dbUser!.uid, label: parsed.data.label, queryString: parsed.data.queryString })
        .returning();
      res.status(201).json({ item: { ...created, createdAt: created.createdAt.toISOString() } });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.delete('/api/v1/me/saved-searches/:id', requireAuth, async (req: AuthRequest, res) => {
    try {
      await db
        .delete(userSavedSearches)
        .where(and(eq(userSavedSearches.id, req.params.id), eq(userSavedSearches.userUid, req.dbUser!.uid)));
      res.json({ ok: true });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.put('/api/v1/me/notes/:targetId', requireAuth, async (req: AuthRequest, res) => {
    const content = typeof req.body.content === 'string' ? req.body.content.slice(0, 5000) : '';
    try {
      const existing = await db
        .select()
        .from(userNotes)
        .where(and(eq(userNotes.userUid, req.dbUser!.uid), eq(userNotes.targetId, req.params.targetId)))
        .limit(1);

      if (existing.length > 0) {
        await db.update(userNotes).set({ content, updatedAt: new Date() }).where(eq(userNotes.id, existing[0].id));
      } else {
        await db.insert(userNotes).values({
          id: `note-${Date.now()}`,
          userUid: req.dbUser!.uid,
          targetId: req.params.targetId,
          content,
        });
      }
      res.json({ ok: true });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // ---------- PROTECTED FILAMENT BACK-OFFICE API (/api/v1/admin/*) ----------
  app.use('/api/v1/admin', adminRoutes);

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
