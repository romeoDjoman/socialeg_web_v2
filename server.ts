import 'dotenv/config';
import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { and, eq, sql } from 'drizzle-orm';
import { z } from 'zod';
import { db } from './src/db/index.ts';
import { FEATURES } from './src/config/features.ts';
import {
  analyses,
  appointments,
  contactMessages,
  errorReports,
  experts,
  magazines,
  notifications,
  userAlerts,
  userBookmarks,
  userCollections,
  userNotes,
  userSavedSearches,
  users,
} from './src/db/schema.ts';
import {
  createNotificationRecord,
  getAllAnalyses,
  getAllCategories,
  getAllCollectiveAgreements,
  getAllCourtDecisions,
  getAllExperts,
  getAllGlossaryEntries,
  getAllInternationalInstruments,
  getAllLegalCodesWithArticles,
  getAllLegalDocuments,
  getAllMagazines,
  getAllNewsArticles,
  getAllOfficialSources,
  getAllPracticalResources,
  getAllTopicDossiers,
  getPublicSettingsMap,
  getUserAppointments,
  getUserNotifications,
  getUserSubscriptionsAndPayments,
  getUserWorkspace,
  toggleUserBookmark,
  writeAuditLog,
} from './src/db/repository.ts';
import { ensureDatabaseSeeded } from './src/db/seed.ts';
import { adminAuth } from './src/lib/firebase-admin.ts';
import { searchLegalCorpus } from './src/lib/searchEngine.ts';
import {
  hasUserProAccess,
  optionalAuth,
  requireAuth,
  serializeUserProfile,
  type AuthRequest,
} from './src/middleware/auth.ts';
import adminRoutes from './src/routes/adminRoutes.ts';
import {
  createCinetPaySubscriptionCheckout,
  createStripeSubscriptionCheckout,
  getPaymentGatewaysStatus,
  handleStripeWebhookEvent,
  revokeUserSubscription,
  SUBSCRIPTION_PLANS,
  verifyAndProcessCinetPayTransaction,
} from './src/services/subscriptionService.ts';
import {
  generateCodeDocxBuffer,
  generateCodePdfBuffer,
  generateDocumentDocxBuffer,
  generateDocumentPdfBuffer,
  generateMagazinePdfBuffer,
} from './src/services/exportService.ts';
import type { SubscriptionPlanCode } from './src/types/legal';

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

function getBaseUrl(req: express.Request): string {
  const envUrl = process.env.APP_URL?.trim();
  if (envUrl) return envUrl.replace(/\/+$/, '');
  const proto = (req.headers['x-forwarded-proto'] as string) || req.protocol || 'http';
  const host = (req.headers['x-forwarded-host'] as string) || req.get('host') || 'localhost:3000';
  return `${proto.split(',')[0].trim()}://${host}`;
}

function validateAvatarInput(raw?: string | null): string | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  if (trimmed.startsWith('data:image/')) {
    if (!/^data:image\/(png|jpeg|jpg|webp);base64,[A-Za-z0-9+/=]+$/.test(trimmed)) {
      throw new Error('Format d’image non supporté (PNG, JPEG ou WebP uniquement).');
    }
    if (trimmed.length > 450_000) {
      throw new Error('L’image de profil est trop volumineuse (max 320 Ko).');
    }
    return trimmed;
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:') return parsed.toString();
  } catch {
    // invalid URL
  }
  throw new Error('URL d’avatar invalide (https:// ou image téléversée requise).');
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
    'ANALYSE',
    'REVUE',
  ]),
  collectionId: z.string().optional(),
});

async function startServer() {
  const app = express();

  // CRITICAL: Mount Stripe Webhook with raw Buffer body BEFORE express.json()
  app.post(
    '/api/v1/webhooks/stripe',
    express.raw({ type: 'application/json' }),
    async (req, res) => {
      try {
        const sig = req.headers['stripe-signature'] as string | undefined;
        const result = await handleStripeWebhookEvent(req.body as Buffer, sig);
        return res.json(result);
      } catch (error: any) {
        console.error('[Stripe Webhook Error]:', error?.message || error);
        return res.status(400).json({ error: error?.message || 'Signature Stripe invalide.' });
      }
    }
  );

  app.use(express.json({ limit: '2mb' }));
  app.use(express.urlencoded({ extended: false }));
  app.use('/api/v1', apiRateLimiter);

  // CinetPay IPN Webhook (server-to-server verification against CinetPay API)
  app.post('/api/v1/webhooks/cinetpay', async (req, res) => {
    try {
      const txId = String(req.body?.cpm_trans_id || req.body?.transaction_id || '').trim();
      if (!txId) return res.status(400).json({ error: 'cpm_trans_id manquant.' });
      const result = await verifyAndProcessCinetPayTransaction(txId);
      return res.json(result);
    } catch (error: any) {
      console.error('[CinetPay Webhook Error]:', error?.message || error);
      return res.status(400).json({ error: error?.message || 'Vérification CinetPay impossible.' });
    }
  });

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
        categoriesList,
        expertsList,
        analysesList,
        magazinesList,
        publicNotifications,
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
        getAllCategories(),
        getAllExperts(false),
        getAllAnalyses(false),
        getAllMagazines(false),
        getUserNotifications(undefined),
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
        categories: categoriesList,
        experts: expertsList,
        analyses: analysesList,
        magazines: magazinesList,
        notifications: publicNotifications,
        plans: SUBSCRIPTION_PLANS,
        paymentGatewaysStatus: getPaymentGatewaysStatus(),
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

      const [codes, documents, decisions, agreements, instruments, topics, news, resources, analysesList, magazinesList] =
        await Promise.all([
          getAllLegalCodesWithArticles(),
          getAllLegalDocuments(false),
          getAllCourtDecisions(),
          getAllCollectiveAgreements(),
          getAllInternationalInstruments(),
          getAllTopicDossiers(),
          getAllNewsArticles(),
          getAllPracticalResources(),
          getAllAnalyses(false),
          getAllMagazines(false),
        ]);

      const allResults = searchLegalCorpus(
        {
          codes,
          documents,
          decisions,
          agreements,
          instruments,
          topics,
          news,
          resources,
          analyses: analysesList,
          magazines: magazinesList,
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

  // New editorial & services public routes
  app.get('/api/v1/analyses', async (_req, res) => {
    try {
      await ensureDatabaseSeeded();
      const items = await getAllAnalyses(false);
      res.json({ total: items.length, items });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.get('/api/v1/analyses/:slug', async (req, res) => {
    try {
      await ensureDatabaseSeeded();
      const [found] = await db.select().from(analyses).where(eq(analyses.slug, req.params.slug)).limit(1);
      if (!found || found.status !== 'PUBLISHED') {
        return res.status(404).json({ error: 'Analyse doctrinale introuvable.' });
      }
      await db
        .update(analyses)
        .set({ viewCount: sql`${analyses.viewCount} + 1` })
        .where(eq(analyses.id, found.id));
      return res.json({ item: { ...found, viewCount: found.viewCount + 1 } });
    } catch (error: any) {
      return res.status(500).json({ error: error.message });
    }
  });

  app.get('/api/v1/magazines', async (_req, res) => {
    try {
      await ensureDatabaseSeeded();
      const items = await getAllMagazines(false);
      res.json({ total: items.length, items });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.get('/api/v1/experts', async (_req, res) => {
    try {
      await ensureDatabaseSeeded();
      const items = await getAllExperts(false);
      res.json({ total: items.length, items });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.get('/api/v1/notifications', optionalAuth, async (req: AuthRequest, res) => {
    try {
      await ensureDatabaseSeeded();
      const items = await getUserNotifications(req.dbUser?.uid);
      res.json({ total: items.length, items });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.get('/api/v1/subscription-plans', (_req, res) => {
    res.json({
      plans: SUBSCRIPTION_PLANS,
      paymentGatewaysStatus: getPaymentGatewaysStatus(),
    });
  });

  // ---------- OFFICIAL SERVER-SIDE EXPORTS (PDF & WORD .DOCX — PRO GATED) ----------

  app.get('/api/v1/export/codes/:slug/:format', requireAuth, async (req: AuthRequest, res) => {
    try {
      if (!hasUserProAccess(req.dbUser)) {
        return res.status(403).json({
          code: 'SUBSCRIPTION_REQUIRED',
          error: 'L’export officiel PDF / Word (.docx) est réservé aux abonnés Socialeg Pro.',
        });
      }
      await ensureDatabaseSeeded();
      const codes = await getAllLegalCodesWithArticles();
      const code = codes.find((c) => c.slug === req.params.slug);
      if (!code) return res.status(404).json({ error: 'Code juridique introuvable.' });

      if (req.params.format === 'pdf') {
        const buffer = await generateCodePdfBuffer(code);
        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', `attachment; filename="socialeg-${code.slug}.pdf"`);
        return res.send(buffer);
      }
      if (req.params.format === 'docx') {
        const buffer = await generateCodeDocxBuffer(code);
        res.setHeader(
          'Content-Type',
          'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
        );
        res.setHeader('Content-Disposition', `attachment; filename="socialeg-${code.slug}.docx"`);
        return res.send(buffer);
      }
      return res.status(400).json({ error: 'Format d’export non supporté (pdf ou docx).' });
    } catch (error: any) {
      return res.status(500).json({ error: error.message || 'Échec de génération du document.' });
    }
  });

  app.get('/api/v1/export/documents/:slug/:format', requireAuth, async (req: AuthRequest, res) => {
    try {
      if (!hasUserProAccess(req.dbUser)) {
        return res.status(403).json({
          code: 'SUBSCRIPTION_REQUIRED',
          error: 'L’export officiel PDF / Word (.docx) est réservé aux abonnés Socialeg Pro.',
        });
      }
      await ensureDatabaseSeeded();
      const docs = await getAllLegalDocuments(false);
      const doc = docs.find((d) => d.slug === req.params.slug || d.id === req.params.slug);
      if (!doc) return res.status(404).json({ error: 'Texte juridique introuvable.' });

      if (req.params.format === 'pdf') {
        const buffer = await generateDocumentPdfBuffer(doc);
        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', `attachment; filename="socialeg-${doc.slug}.pdf"`);
        return res.send(buffer);
      }
      if (req.params.format === 'docx') {
        const buffer = await generateDocumentDocxBuffer(doc);
        res.setHeader(
          'Content-Type',
          'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
        );
        res.setHeader('Content-Disposition', `attachment; filename="socialeg-${doc.slug}.docx"`);
        return res.send(buffer);
      }
      return res.status(400).json({ error: 'Format d’export non supporté (pdf ou docx).' });
    } catch (error: any) {
      return res.status(500).json({ error: error.message || 'Échec de génération du document.' });
    }
  });

  app.get('/api/v1/export/magazines/:slug/pdf', optionalAuth, async (req: AuthRequest, res) => {
    try {
      await ensureDatabaseSeeded();
      const mags = await getAllMagazines(false);
      const mag = mags.find((m) => m.slug === req.params.slug || m.id === req.params.slug);
      if (!mag) return res.status(404).json({ error: 'Revue introuvable.' });

      if (mag.isPremium && !hasUserProAccess(req.dbUser)) {
        return res.status(req.dbUser ? 403 : 401).json({
          code: 'SUBSCRIPTION_REQUIRED',
          error: 'Ce numéro de la Revue Sociale est réservé aux abonnés Socialeg Pro.',
        });
      }

      const allAnalyses = await getAllAnalyses(false);
      const featured = allAnalyses.slice(0, 4);
      const buffer = await generateMagazinePdfBuffer(mag, featured);

      await db
        .update(magazines)
        .set({ downloadCount: sql`${magazines.downloadCount} + 1` })
        .where(eq(magazines.id, mag.id));

      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', `attachment; filename="socialeg-${mag.slug}.pdf"`);
      return res.send(buffer);
    } catch (error: any) {
      return res.status(500).json({ error: error.message || 'Impossible de générer la revue PDF.' });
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
      const [workspace, userAppointments, billing, userNotifications] = await Promise.all([
        getUserWorkspace(req.dbUser!.uid),
        getUserAppointments(req.dbUser!.uid),
        getUserSubscriptionsAndPayments(req.dbUser!.uid),
        getUserNotifications(req.dbUser!.uid),
      ]);
      res.json({
        profile: serializeUserProfile(req.dbUser!),
        workspace,
        appointments: userAppointments,
        subscriptions: billing.subscriptions,
        payments: billing.payments,
        notifications: userNotifications,
      });
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Impossible de charger votre espace personnel.' });
    }
  });

  app.patch('/api/v1/me', requireAuth, async (req: AuthRequest, res) => {
    const schema = z.object({
      name: z.string().min(2).max(160).optional(),
      organization: z.string().max(200).optional().nullable(),
      phone: z.string().max(40).optional().nullable(),
      avatarUrl: z.string().max(460000).optional().nullable(),
      profileType: z.enum(['EMPLOYEUR_RH', 'SALARIE_ASSURE', 'JURISTE_AVOCAT', 'ETUDIANT_CHERCHEUR']).optional(),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: 'Données de profil invalides.' });
    try {
      let validatedAvatar: string | null | undefined = undefined;
      if (parsed.data.avatarUrl !== undefined) {
        validatedAvatar = validateAvatarInput(parsed.data.avatarUrl);
      }

      const [updated] = await db
        .update(users)
        .set({
          ...(parsed.data.name !== undefined ? { name: parsed.data.name } : {}),
          ...(parsed.data.organization !== undefined ? { organization: parsed.data.organization } : {}),
          ...(parsed.data.phone !== undefined ? { phone: parsed.data.phone } : {}),
          ...(parsed.data.profileType !== undefined ? { profileType: parsed.data.profileType } : {}),
          ...(validatedAvatar !== undefined ? { avatarUrl: validatedAvatar } : {}),
          updatedAt: new Date(),
        })
        .where(eq(users.uid, req.dbUser!.uid))
        .returning();

      res.json({
        profile: serializeUserProfile({
          ...updated,
          role: updated.role as typeof req.dbUser extends undefined ? never : NonNullable<typeof req.dbUser>['role'],
        }),
      });
    } catch (error: any) {
      res.status(400).json({ error: error.message || 'Mise à jour du profil impossible.' });
    }
  });

  app.delete('/api/v1/me', requireAuth, async (req: AuthRequest, res) => {
    try {
      const uid = req.dbUser!.uid;
      const email = req.dbUser!.email;
      const name = req.dbUser!.name;

      // Cancel any active external subscription before deleting
      await revokeUserSubscription({
        userUid: uid,
        actorName: name,
        actorUid: uid,
        actorRole: req.dbUser!.role,
        reason: 'Suppression volontaire du compte utilisateur.',
      });

      await db.delete(users).where(eq(users.uid, uid));

      try {
        await adminAuth.deleteUser(uid);
      } catch (fbErr) {
        console.warn('[Firebase Auth deleteUser warning]:', fbErr);
      }

      await writeAuditLog({
        actor: name,
        actorUid: null,
        role: 'UTILISATEUR',
        action: 'SUPPRESSION_COMPTE_RGPD',
        resourceType: 'users',
        target: email,
        details: 'Compte supprimé définitivement par l’utilisateur (PostgreSQL + Firebase Auth).',
      });

      return res.json({ ok: true });
    } catch (error: any) {
      return res.status(500).json({ error: error.message || 'Impossible de supprimer le compte.' });
    }
  });

  // User Notifications read tracking
  app.post('/api/v1/me/notifications/read', requireAuth, async (req: AuthRequest, res) => {
    try {
      const uid = req.dbUser!.uid;
      const notificationId = typeof req.body?.notificationId === 'string' ? req.body.notificationId : null;
      const list = await db.select().from(notifications);

      for (const row of list) {
        if (notificationId && row.id !== notificationId) continue;
        if (row.userUid && row.userUid !== uid) continue;
        const current = Array.isArray(row.readByUids) ? row.readByUids : [];
        if (!current.includes(uid)) {
          await db
            .update(notifications)
            .set({ readByUids: [...current, uid] })
            .where(eq(notifications.id, row.id));
        }
      }

      const updatedList = await getUserNotifications(uid);
      return res.json({ notifications: updatedList });
    } catch (error: any) {
      return res.status(500).json({ error: error.message });
    }
  });

  // Expert Appointments (guarded by FEATURES.EXPERTS_ENABLED)
  app.post('/api/v1/me/appointments', requireAuth, async (req: AuthRequest, res) => {
    if (!FEATURES.EXPERTS_ENABLED) {
      return res.status(503).json({ error: 'Le service Experts & Rendez-vous est temporairement désactivé.' });
    }
    const schema = z.object({
      expertId: z.string().min(1),
      requesterName: z.string().min(2).max(160),
      requesterEmail: z.string().email(),
      requesterPhone: z.string().max(40).optional().nullable(),
      preferredDate: z.string().min(8).max(40),
      subject: z.string().min(4).max(240),
      notes: z.string().max(2000).optional().nullable(),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Veuillez renseigner tous les champs requis du rendez-vous.' });
    }
    try {
      const [exp] = await db.select().from(experts).where(eq(experts.id, parsed.data.expertId)).limit(1);
      if (!exp || !exp.isActive) return res.status(404).json({ error: 'Expert introuvable ou indisponible.' });

      const id = `rdv-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      const [created] = await db
        .insert(appointments)
        .values({
          id,
          userUid: req.dbUser!.uid,
          expertId: exp.id,
          requesterName: parsed.data.requesterName,
          requesterEmail: parsed.data.requesterEmail,
          requesterPhone: parsed.data.requesterPhone || null,
          preferredDate: parsed.data.preferredDate,
          subject: parsed.data.subject,
          notes: parsed.data.notes || null,
          status: 'EN_ATTENTE',
        })
        .returning();

      await createNotificationRecord({
        userUid: req.dbUser!.uid,
        title: `Demande de rendez-vous enregistrée avec ${exp.fullName}`,
        body: `Objet : ${created.subject} · Date souhaitée : ${created.preferredDate}. Le cabinet vous contactera pour confirmation.`,
        category: 'SYSTEME',
        linkPath: '/experts',
      });

      const list = await getUserAppointments(req.dbUser!.uid);
      return res.status(201).json({ item: created, appointments: list });
    } catch (error: any) {
      return res.status(500).json({ error: error.message || 'Impossible de réserver le rendez-vous.' });
    }
  });

  app.patch('/api/v1/me/appointments/:id/cancel', requireAuth, async (req: AuthRequest, res) => {
    if (!FEATURES.EXPERTS_ENABLED) {
      return res.status(503).json({ error: 'Le service Experts & Rendez-vous est temporairement désactivé.' });
    }
    try {
      await db
        .update(appointments)
        .set({ status: 'ANNULE', updatedAt: new Date() })
        .where(and(eq(appointments.id, req.params.id), eq(appointments.userUid, req.dbUser!.uid)));
      const list = await getUserAppointments(req.dbUser!.uid);
      return res.json({ appointments: list });
    } catch (error: any) {
      return res.status(500).json({ error: error.message });
    }
  });

  // ---------- SUBSCRIPTIONS & PAYMENTS (STRIPE + CINETPAY ONLY, NO ONE-TIME PURCHASES) ----------

  app.post('/api/v1/subscriptions/stripe/checkout', requireAuth, async (req: AuthRequest, res) => {
    const schema = z.object({
      planCode: z.enum(['PRO_MONTHLY', 'PRO_ANNUAL', 'ENTERPRISE_ANNUAL']),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: 'Formule d’abonnement invalide.' });

    try {
      const result = await createStripeSubscriptionCheckout({
        userUid: req.dbUser!.uid,
        userEmail: req.dbUser!.email,
        userName: req.dbUser!.name,
        planCode: parsed.data.planCode as SubscriptionPlanCode,
        baseUrl: getBaseUrl(req),
      });
      if (!result.ok) {
        return res.status(result.status).json(result);
      }
      return res.json(result);
    } catch (error: any) {
      return res.status(500).json({ error: error.message || 'Erreur lors de la création de la session Stripe.' });
    }
  });

  app.post('/api/v1/subscriptions/cinetpay/checkout', requireAuth, async (req: AuthRequest, res) => {
    const schema = z.object({
      planCode: z.enum(['PRO_MONTHLY', 'PRO_ANNUAL', 'ENTERPRISE_ANNUAL']),
      phone: z.string().max(40).optional(),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: 'Formule d’abonnement invalide.' });

    try {
      const result = await createCinetPaySubscriptionCheckout({
        userUid: req.dbUser!.uid,
        userEmail: req.dbUser!.email,
        userName: req.dbUser!.name,
        userPhone: parsed.data.phone || req.dbUser!.phone,
        planCode: parsed.data.planCode as SubscriptionPlanCode,
        baseUrl: getBaseUrl(req),
      });
      if (!result.ok) {
        return res.status(result.status).json(result);
      }
      return res.json(result);
    } catch (error: any) {
      return res.status(500).json({ error: error.message || 'Erreur lors de la création du guichet CinetPay.' });
    }
  });

  app.post('/api/v1/subscriptions/cinetpay/verify', requireAuth, async (req: AuthRequest, res) => {
    const txId = String(req.body?.transactionId || '').trim();
    if (!txId) return res.status(400).json({ error: 'Identifiant de transaction requis.' });
    try {
      const result = await verifyAndProcessCinetPayTransaction(txId);
      return res.json(result);
    } catch (error: any) {
      return res.status(400).json({ error: error.message || 'Vérification CinetPay impossible.' });
    }
  });

  app.post('/api/v1/me/subscription/cancel', requireAuth, async (req: AuthRequest, res) => {
    try {
      await revokeUserSubscription({
        userUid: req.dbUser!.uid,
        actorName: req.dbUser!.name,
        actorUid: req.dbUser!.uid,
        actorRole: req.dbUser!.role,
        reason: 'Résiliation demandée par l’abonné depuis son espace personnel.',
      });
      const billing = await getUserSubscriptionsAndPayments(req.dbUser!.uid);
      return res.json({ ok: true, ...billing });
    } catch (error: any) {
      return res.status(500).json({ error: error.message || 'Impossible de résilier l’abonnement.' });
    }
  });

  // User Bookmarks, Collections, Alerts, Saved Searches, Notes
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
