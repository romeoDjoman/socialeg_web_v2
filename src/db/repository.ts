import { and, asc, desc, eq, inArray, isNull, or } from 'drizzle-orm';
import { db } from './index.ts';
import {
  analyses,
  appointments,
  auditLogs,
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
  newsletterSubscribers,
  notifications,
  officialSources,
  payments,
  practicalResources,
  siteSettings,
  subscriptionPlans,
  subscriptions,
  topicDossiers,
  userAlerts,
  userBookmarks,
  userCollections,
  userNotes,
  userSavedSearches,
  users,
} from './schema.ts';
import type {
  AppNotification,
  CmsPageRecord,
  CodeArticle,
  CollectiveAgreement,
  CourtDecision,
  EditorialCategory,
  ExpertAppointment,
  GlossaryEntry,
  HrToolConfigRecord,
  InternationalInstrument,
  LegalAnalysis,
  LegalCode,
  LegalDocument,
  LegalExpert,
  LegalMagazine,
  NewsArticle,
  OfficialSource,
  PaymentRecord,
  PracticalResource,
  SubscriptionRecord,
  TopicDossier,
  UserRole,
} from '../types/legal';

function wrapDbError(context: string, error: unknown): never {
  console.error(`[DB Error] ${context}:`, error);
  throw new Error(`Erreur lors de l’opération base de données (${context}).`, { cause: error });
}

export async function writeAuditLog(entry: {
  actor: string;
  actorUid?: string | null;
  role: UserRole | string;
  action: string;
  resourceType: string;
  target: string;
  details: string;
}) {
  try {
    const id = `audit-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    const [inserted] = await db
      .insert(auditLogs)
      .values({
        id,
        actor: entry.actor,
        actorUid: entry.actorUid || null,
        role: entry.role,
        action: entry.action,
        resourceType: entry.resourceType,
        target: entry.target,
        details: entry.details,
      })
      .returning();
    return inserted;
  } catch (error) {
    console.error('[DB Audit Log Error]:', error);
    return null;
  }
}

// ---------- PUBLIC CORPUS READS ----------

export async function getAllLegalCodesWithArticles(): Promise<LegalCode[]> {
  try {
    const [codesRows, articlesRows] = await Promise.all([
      db.select().from(legalCodes).orderBy(asc(legalCodes.title)),
      db.select().from(codeArticles).orderBy(asc(codeArticles.sortOrder), asc(codeArticles.number)),
    ]);

    const articlesByCode = new Map<string, CodeArticle[]>();
    for (const row of articlesRows) {
      const mapped: CodeArticle = {
        id: row.id,
        number: row.number,
        codeSlug: row.codeSlug,
        hierarchyPath: row.hierarchyPath || [],
        nodeId: row.nodeId,
        title: row.title || undefined,
        status: row.status as CodeArticle['status'],
        effectiveDate: row.effectiveDate,
        officialSource: row.officialSource,
        sourceReference: row.sourceReference,
        lastVerifiedAt: row.lastVerifiedAt,
        isVerbatimVerified: row.isVerbatimVerified,
        availabilityNote: row.availabilityNote || undefined,
        versions: row.versions || [],
        relatedArticleIds: row.relatedArticleIds || [],
        relatedTopicSlugs: row.relatedTopicSlugs || [],
        editorialCommentary: row.editorialCommentary || undefined,
      };
      const list = articlesByCode.get(row.codeId) || [];
      list.push(mapped);
      articlesByCode.set(row.codeId, list);
    }

    return codesRows.map((c) => ({
      id: c.id,
      slug: c.slug,
      title: c.title,
      officialTitle: c.officialTitle,
      reference: c.reference,
      domain: c.domain as LegalCode['domain'],
      adoptionDate: c.adoptionDate,
      promulgationDate: c.promulgationDate,
      publicationDate: c.publicationDate,
      effectiveDate: c.effectiveDate,
      issuingAuthority: c.issuingAuthority,
      officialSource: c.officialSource,
      sourceReference: c.sourceReference,
      sourceUrl: c.sourceUrl || undefined,
      pdfAvailable: c.pdfAvailable,
      pdfNotice: c.pdfNotice,
      status: c.status as LegalCode['status'],
      consolidationType: c.consolidationType as LegalCode['consolidationType'],
      lastVerifiedAt: c.lastVerifiedAt,
      description: c.description,
      hierarchy: c.hierarchy || [],
      articles: articlesByCode.get(c.id) || [],
      modifyingTexts: c.modifyingTexts || [],
      timelineDates: c.timelineDates || [],
      accessLevel: (c.accessLevel || 'FREE') as LegalCode['accessLevel'],
    }));
  } catch (error) {
    wrapDbError('getAllLegalCodesWithArticles', error);
  }
}

export async function getAllLegalDocuments(includeNonPublished = false): Promise<LegalDocument[]> {
  try {
    const rows = includeNonPublished
      ? await db.select().from(legalDocuments).orderBy(desc(legalDocuments.updatedAt))
      : await db
          .select()
          .from(legalDocuments)
          .where(eq(legalDocuments.workflowStatus, 'PUBLIE'))
          .orderBy(desc(legalDocuments.publicationDate));

    return rows.map((d) => ({
      id: d.id,
      slug: d.slug,
      title: d.title,
      officialTitle: d.officialTitle,
      category: d.category as LegalDocument['category'],
      domain: d.domain as LegalDocument['domain'],
      reference: d.reference,
      adoptionDate: d.adoptionDate,
      promulgationDate: d.promulgationDate || undefined,
      publicationDate: d.publicationDate,
      effectiveDate: d.effectiveDate,
      issuingAuthority: d.issuingAuthority,
      officialSource: d.officialSource,
      sourceReference: d.sourceReference,
      sourceUrl: d.sourceUrl || undefined,
      sourceSha256: d.sourceSha256 || undefined,
      pdfAvailable: d.pdfAvailable,
      pdfNotice: d.pdfNotice,
      status: d.status as LegalDocument['status'],
      consolidationType: d.consolidationType as LegalDocument['consolidationType'],
      lastVerifiedAt: d.lastVerifiedAt,
      summary: d.summary,
      keywords: d.keywords || [],
      relatedSlugs: d.relatedSlugs || [],
      versions: d.versions || [],
      workflowStatus: d.workflowStatus as LegalDocument['workflowStatus'],
      isDemoData: d.isDemoData,
      isPremium: Boolean(d.isPremium),
    }));
  } catch (error) {
    wrapDbError('getAllLegalDocuments', error);
  }
}

export async function getAllCourtDecisions(): Promise<CourtDecision[]> {
  try {
    const rows = await db.select().from(courtDecisions).orderBy(desc(courtDecisions.decisionDate));
    return rows.map((d) => ({
      id: d.id,
      slug: d.slug,
      title: d.title,
      jurisdiction: d.jurisdiction,
      formation: d.formation,
      decisionDate: d.decisionDate,
      decisionNumber: d.decisionNumber,
      litigationNature: d.litigationNature,
      domain: d.domain as CourtDecision['domain'],
      status: d.status as CourtDecision['status'],
      keywords: d.keywords || [],
      facts: d.facts,
      procedure: d.procedure,
      legalQuestions: d.legalQuestions || [],
      motifs: d.motifs,
      dispositif: d.dispositif,
      citedTexts: d.citedTexts || [],
      source: d.source,
      anonymizationStatus: d.anonymizationStatus,
      fullTextAvailable: d.fullTextAvailable,
      fullTextNotice: d.fullTextNotice,
      editorialSummary: d.editorialSummary,
      isReferenceNotice: d.isReferenceNotice,
    }));
  } catch (error) {
    wrapDbError('getAllCourtDecisions', error);
  }
}

export async function getAllCollectiveAgreements(): Promise<CollectiveAgreement[]> {
  try {
    const rows = await db
      .select()
      .from(collectiveAgreements)
      .orderBy(desc(collectiveAgreements.effectiveDate));
    return rows.map((a) => ({
      id: a.id,
      slug: a.slug,
      title: a.title,
      sector: a.sector,
      branch: a.branch,
      signatureDate: a.signatureDate,
      effectiveDate: a.effectiveDate,
      scope: a.scope,
      signatories: a.signatories || { employers: [], unions: [] },
      status: a.status as CollectiveAgreement['status'],
      extensionInfo: a.extensionInfo,
      officialSource: a.officialSource,
      lastVerifiedAt: a.lastVerifiedAt,
      summary: a.summary,
      keyProvisions: a.keyProvisions || [],
      amendments: (a.amendments || []).map((am) => ({
        ...am,
        status: am.status as CollectiveAgreement['status'],
      })),
      relatedCodeArticlePaths: a.relatedCodeArticlePaths || [],
    }));
  } catch (error) {
    wrapDbError('getAllCollectiveAgreements', error);
  }
}

export async function getAllInternationalInstruments(): Promise<InternationalInstrument[]> {
  try {
    const rows = await db
      .select()
      .from(internationalInstruments)
      .orderBy(asc(internationalInstruments.code));
    return rows.map((i) => ({
      id: i.id,
      slug: i.slug,
      code: i.code,
      title: i.title,
      organization: i.organization,
      adoptionDate: i.adoptionDate,
      signatureInfo: i.signatureInfo,
      ratificationDate: i.ratificationDate || undefined,
      entryIntoForceCI: i.entryIntoForceCI || undefined,
      domesticApplicability: i.domesticApplicability,
      legalScope: i.legalScope,
      status: i.status as InternationalInstrument['status'],
      officialSource: i.officialSource,
      sourceUrl: i.sourceUrl,
      lastVerifiedAt: i.lastVerifiedAt,
      summary: i.summary,
      keyObligations: i.keyObligations || [],
      relatedCodeArticlePaths: i.relatedCodeArticlePaths || [],
    }));
  } catch (error) {
    wrapDbError('getAllInternationalInstruments', error);
  }
}

export async function getAllTopicDossiers(): Promise<TopicDossier[]> {
  try {
    const rows = await db.select().from(topicDossiers).orderBy(asc(topicDossiers.title));
    return rows.map((t) => ({
      id: t.id,
      slug: t.slug,
      title: t.title,
      domain: t.domain as TopicDossier['domain'],
      shortDescription: t.shortDescription,
      definition: t.definition,
      legalFramework: t.legalFramework,
      conditions: t.conditions || [],
      rightsAndObligations: t.rightsAndObligations || { employers: [], workers: [] },
      procedures: t.procedures || [],
      deadlines: t.deadlines || [],
      exceptions: t.exceptions || [],
      practicalExamples: t.practicalExamples || [],
      referenceTexts: t.referenceTexts || [],
      relevantJurisprudence: t.relevantJurisprudence || [],
      faq: t.faq || [],
      updatedAt: t.updatedAt,
      author: t.author,
      editorialValidator: t.editorialValidator,
    }));
  } catch (error) {
    wrapDbError('getAllTopicDossiers', error);
  }
}

export async function getAllNewsArticles(): Promise<NewsArticle[]> {
  try {
    const rows = await db.select().from(newsArticles).orderBy(desc(newsArticles.publishedAt));
    return rows.map((n) => ({
      id: n.id,
      slug: n.slug,
      title: n.title,
      category: n.category as NewsArticle['category'],
      stage: n.stage as NewsArticle['stage'],
      publishedAt: n.publishedAt,
      source: n.source,
      sourceRef: n.sourceRef,
      summary: n.summary,
      body: n.body || [],
      relatedLinks: n.relatedLinks || [],
    }));
  } catch (error) {
    wrapDbError('getAllNewsArticles', error);
  }
}

export async function getAllPracticalResources(): Promise<PracticalResource[]> {
  try {
    const rows = await db.select().from(practicalResources).orderBy(asc(practicalResources.title));
    return rows.map((r) => ({
      id: r.id,
      slug: r.slug,
      title: r.title,
      kind: r.kind as PracticalResource['kind'],
      audience: r.audience as PracticalResource['audience'],
      updatedAt: r.updatedAt,
      summary: r.summary,
      disclaimer: r.disclaimer,
      sections: r.sections || [],
      relatedLinks: r.relatedLinks || [],
      isPremium: Boolean(r.isPremium),
      downloadCount: r.downloadCount || 0,
    }));
  } catch (error) {
    wrapDbError('getAllPracticalResources', error);
  }
}

export async function getAllCategories(): Promise<EditorialCategory[]> {
  try {
    const rows = await db.select().from(categories).orderBy(asc(categories.name));
    return rows.map((c) => ({
      id: c.id,
      name: c.name,
      slug: c.slug,
      colorCode: c.colorCode,
    }));
  } catch (error) {
    wrapDbError('getAllCategories', error);
  }
}

export async function getAllExperts(includeInactive = false): Promise<LegalExpert[]> {
  try {
    const rows = includeInactive
      ? await db.select().from(experts).orderBy(asc(experts.fullName))
      : await db.select().from(experts).where(eq(experts.isActive, true)).orderBy(asc(experts.fullName));
    return rows.map((e) => ({
      id: e.id,
      slug: e.slug,
      fullName: e.fullName,
      profession: e.profession,
      speciality: e.speciality,
      bio: e.bio,
      avatarUrl: e.avatarUrl,
      email: e.email,
      phone: e.phone,
      organization: e.organization,
      availability: e.availability,
      isActive: e.isActive,
    }));
  } catch (error) {
    wrapDbError('getAllExperts', error);
  }
}

export async function getAllAnalyses(includeDrafts = false): Promise<LegalAnalysis[]> {
  try {
    const rows = includeDrafts
      ? await db.select().from(analyses).orderBy(desc(analyses.publishedAt))
      : await db
          .select()
          .from(analyses)
          .where(eq(analyses.status, 'PUBLISHED'))
          .orderBy(desc(analyses.publishedAt));
    return rows.map((a) => ({
      id: a.id,
      slug: a.slug,
      title: a.title,
      excerpt: a.excerpt,
      content: a.content,
      categoryId: a.categoryId,
      expertId: a.expertId,
      readingTimeMinutes: a.readingTimeMinutes,
      viewCount: a.viewCount,
      isPremium: a.isPremium,
      status: a.status as LegalAnalysis['status'],
      publishedAt: a.publishedAt,
    }));
  } catch (error) {
    wrapDbError('getAllAnalyses', error);
  }
}

export async function getAllMagazines(includeDrafts = false): Promise<LegalMagazine[]> {
  try {
    const rows = includeDrafts
      ? await db.select().from(magazines).orderBy(desc(magazines.publishedDate))
      : await db
          .select()
          .from(magazines)
          .where(eq(magazines.status, 'PUBLISHED'))
          .orderBy(desc(magazines.publishedDate));
    return rows.map((m) => ({
      id: m.id,
      slug: m.slug,
      title: m.title,
      description: m.description,
      issueNumber: m.issueNumber,
      publishedDate: m.publishedDate,
      coverImageUrl: m.coverImageUrl,
      pdfUrl: m.pdfUrl,
      isPremium: m.isPremium,
      status: m.status as LegalMagazine['status'],
      downloadCount: m.downloadCount,
    }));
  } catch (error) {
    wrapDbError('getAllMagazines', error);
  }
}

export async function getUserNotifications(userUid?: string): Promise<AppNotification[]> {
  try {
    const rows = userUid
      ? await db
          .select()
          .from(notifications)
          .where(or(isNull(notifications.userUid), eq(notifications.userUid, userUid)))
          .orderBy(desc(notifications.createdAt))
          .limit(50)
      : await db
          .select()
          .from(notifications)
          .where(isNull(notifications.userUid))
          .orderBy(desc(notifications.createdAt))
          .limit(30);

    return rows.map((n) => ({
      id: n.id,
      userUid: n.userUid,
      title: n.title,
      body: n.body,
      category: n.category as AppNotification['category'],
      linkPath: n.linkPath,
      isRead: userUid ? (n.readByUids || []).includes(userUid) : false,
      createdAt: n.createdAt.toISOString(),
    }));
  } catch (error) {
    wrapDbError('getUserNotifications', error);
  }
}

export async function createNotificationRecord(input: {
  userUid?: string | null;
  title: string;
  body: string;
  category: AppNotification['category'];
  linkPath?: string | null;
}) {
  try {
    const id = `notif-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const [created] = await db
      .insert(notifications)
      .values({
        id,
        userUid: input.userUid ?? null,
        title: input.title,
        body: input.body,
        category: input.category,
        linkPath: input.linkPath || null,
        readByUids: [],
      })
      .returning();
    return created;
  } catch (error) {
    console.error('[DB Notification Error]:', error);
    return null;
  }
}

export async function getUserAppointments(userUid: string): Promise<ExpertAppointment[]> {
  try {
    const [rows, expertsList] = await Promise.all([
      db
        .select()
        .from(appointments)
        .where(eq(appointments.userUid, userUid))
        .orderBy(desc(appointments.createdAt)),
      db.select({ id: experts.id, fullName: experts.fullName }).from(experts),
    ]);
    const expertNames = new Map(expertsList.map((e) => [e.id, e.fullName]));
    return rows.map((a) => ({
      id: a.id,
      userUid: a.userUid,
      expertId: a.expertId,
      expertName: expertNames.get(a.expertId) || 'Expert Socialeg',
      requesterName: a.requesterName,
      requesterEmail: a.requesterEmail,
      requesterPhone: a.requesterPhone,
      preferredDate: a.preferredDate,
      subject: a.subject,
      notes: a.notes,
      status: a.status as ExpertAppointment['status'],
      createdAt: a.createdAt.toISOString(),
    }));
  } catch (error) {
    wrapDbError('getUserAppointments', error);
  }
}

export async function getUserSubscriptionsAndPayments(userUid: string): Promise<{
  subscriptions: SubscriptionRecord[];
  payments: PaymentRecord[];
}> {
  try {
    const [subsRows, payRows] = await Promise.all([
      db
        .select()
        .from(subscriptions)
        .where(eq(subscriptions.userUid, userUid))
        .orderBy(desc(subscriptions.createdAt)),
      db
        .select()
        .from(payments)
        .where(eq(payments.userUid, userUid))
        .orderBy(desc(payments.createdAt)),
    ]);

    return {
      subscriptions: subsRows.map((s) => ({
        id: s.id,
        userUid: s.userUid,
        plan: s.plan as SubscriptionRecord['plan'],
        billingCycle: s.billingCycle as SubscriptionRecord['billingCycle'],
        status: s.status as SubscriptionRecord['status'],
        provider: s.provider as SubscriptionRecord['provider'],
        amount: s.amount,
        currency: s.currency,
        startDate: s.startDate.toISOString(),
        endDate: s.endDate.toISOString(),
        canceledAt: s.canceledAt ? s.canceledAt.toISOString() : null,
        createdAt: s.createdAt.toISOString(),
      })),
      payments: payRows.map((p) => ({
        id: p.id,
        userUid: p.userUid,
        subscriptionId: p.subscriptionId,
        transactionId: p.transactionId,
        amount: p.amount,
        currency: p.currency,
        status: p.status as PaymentRecord['status'],
        provider: p.provider as PaymentRecord['provider'],
        paymentMethod: p.paymentMethod,
        createdAt: p.createdAt.toISOString(),
      })),
    };
  } catch (error) {
    wrapDbError('getUserSubscriptionsAndPayments', error);
  }
}

export async function getAllGlossaryEntries(): Promise<Array<GlossaryEntry & { id: string }>> {
  try {
    const rows = await db.select().from(glossaryEntries).orderBy(asc(glossaryEntries.term));
    return rows.map((g) => ({
      id: g.id,
      term: g.term,
      letter: g.letter,
      domain: g.domain as GlossaryEntry['domain'],
      definition: g.definition,
      legalReference: g.legalReference || undefined,
    }));
  } catch (error) {
    wrapDbError('getAllGlossaryEntries', error);
  }
}

export async function getAllOfficialSources(): Promise<OfficialSource[]> {
  try {
    const rows = await db.select().from(officialSources).orderBy(asc(officialSources.acronym));
    return rows.map((s) => ({
      id: s.id,
      name: s.name,
      acronym: s.acronym,
      category: s.category as OfficialSource['category'],
      url: s.url,
      availability: s.availability,
      reusePolicy: s.reusePolicy,
      verificationNotes: s.verificationNotes,
      lastCheckedAt: s.lastCheckedAt,
    }));
  } catch (error) {
    wrapDbError('getAllOfficialSources', error);
  }
}

export async function getPublicSettingsMap(): Promise<Record<string, string>> {
  try {
    const rows = await db.select().from(siteSettings);
    const out: Record<string, string> = {};
    for (const row of rows) out[row.key] = row.value;
    return out;
  } catch (error) {
    wrapDbError('getPublicSettingsMap', error);
  }
}

export async function getAllCmsPages(): Promise<CmsPageRecord[]> {
  try {
    const rows = await db.select().from(cmsPages).orderBy(asc(cmsPages.slug));
    return rows.map((r) => ({
      slug: r.slug,
      title: r.title,
      eyebrow: r.eyebrow,
      lead: r.lead,
      sections: Array.isArray(r.sections) ? r.sections : [],
      updatedBy: r.updatedBy,
      updatedAt: r.updatedAt.toISOString(),
    }));
  } catch (error) {
    wrapDbError('getAllCmsPages', error);
  }
}

export async function getAllHrToolConfigs(includeInactive = false): Promise<HrToolConfigRecord[]> {
  try {
    const rows = includeInactive
      ? await db.select().from(hrToolConfigs).orderBy(asc(hrToolConfigs.sortOrder), asc(hrToolConfigs.indexCode))
      : await db
          .select()
          .from(hrToolConfigs)
          .where(eq(hrToolConfigs.isActive, true))
          .orderBy(asc(hrToolConfigs.sortOrder), asc(hrToolConfigs.indexCode));
    return rows.map((r) => ({
      slug: r.slug,
      indexCode: r.indexCode,
      title: r.title,
      shortTitle: r.shortTitle,
      tagline: r.tagline,
      benefit: r.benefit,
      legalRef: r.legalRef,
      ctaLabel: r.ctaLabel,
      audience: r.audience,
      mediaKey: r.mediaKey,
      imageUrl: r.imageUrl || null,
      isActive: r.isActive,
      sortOrder: r.sortOrder,
    }));
  } catch (error) {
    wrapDbError('getAllHrToolConfigs', error);
  }
}

// ---------- PERSONAL SPACE (AUTHENTICATED USER DATA) ----------

export async function getUserWorkspace(userUid: string) {
  try {
    const [bookmarks, collections, alerts, savedSearches, notes] = await Promise.all([
      db.select().from(userBookmarks).where(eq(userBookmarks.userUid, userUid)).orderBy(desc(userBookmarks.addedAt)),
      db.select().from(userCollections).where(eq(userCollections.userUid, userUid)).orderBy(desc(userCollections.createdAt)),
      db.select().from(userAlerts).where(eq(userAlerts.userUid, userUid)).orderBy(desc(userAlerts.createdAt)),
      db.select().from(userSavedSearches).where(eq(userSavedSearches.userUid, userUid)).orderBy(desc(userSavedSearches.createdAt)),
      db.select().from(userNotes).where(eq(userNotes.userUid, userUid)),
    ]);

    const notesMap: Record<string, string> = {};
    for (const n of notes) notesMap[n.targetId] = n.content;

    return {
      bookmarks: bookmarks.map((b) => ({
        id: b.itemId,
        dbId: b.id,
        title: b.title,
        reference: b.reference,
        path: b.path,
        type: b.type,
        collectionId: b.collectionId || undefined,
        addedAt: b.addedAt.toISOString(),
      })),
      collections: collections.map((c) => ({
        id: c.id,
        name: c.name,
        description: c.description,
        createdAt: c.createdAt.toISOString(),
      })),
      alerts: alerts.map((a) => ({
        id: a.id,
        topic: a.topic,
        frequency: a.frequency,
        active: a.active,
        createdAt: a.createdAt.toISOString(),
      })),
      savedSearches: savedSearches.map((s) => ({
        id: s.id,
        label: s.label,
        queryString: s.queryString,
        createdAt: s.createdAt.toISOString(),
      })),
      notes: notesMap,
    };
  } catch (error) {
    wrapDbError('getUserWorkspace', error);
  }
}

// ---------- ADMIN GENERIC CRUD REGISTRY ----------

export const ADMIN_TABLES = {
  legal_codes: legalCodes,
  code_articles: codeArticles,
  legal_documents: legalDocuments,
  court_decisions: courtDecisions,
  collective_agreements: collectiveAgreements,
  international_instruments: internationalInstruments,
  topic_dossiers: topicDossiers,
  news_articles: newsArticles,
  practical_resources: practicalResources,
  analyses: analyses,
  magazines: magazines,
  categories: categories,
  experts: experts,
  appointments: appointments,
  subscriptions: subscriptions,
  payments: payments,
  notifications: notifications,
  glossary_entries: glossaryEntries,
  official_sources: officialSources,
  error_reports: errorReports,
  contact_messages: contactMessages,
  user_alerts: userAlerts,
  user_bookmarks: userBookmarks,
  user_collections: userCollections,
  users: users,
  audit_logs: auditLogs,
  site_settings: siteSettings,
  subscription_plans: subscriptionPlans,
  cms_pages: cmsPages,
  hr_tool_configs: hrToolConfigs,
  newsletter_subscribers: newsletterSubscribers,
} as const;

export type AdminTableName = keyof typeof ADMIN_TABLES;

export async function getAdminOverviewStats() {
  try {
    const [
      codesRows,
      articlesRows,
      docsRows,
      decisionsRows,
      agreementsRows,
      intlRows,
      topicsRows,
      newsRows,
      resourcesRows,
      analysesRows,
      magazinesRows,
      categoriesRows,
      expertsRows,
      appointmentsRows,
      subscriptionsRows,
      paymentsRows,
      notificationsRows,
      glossaryRows,
      sourcesRows,
      reportsRows,
      contactsRows,
      alertsRows,
      bookmarksRows,
      collectionsRows,
      usersRows,
      auditRows,
      settingsRows,
    ] = await Promise.all([
      db.select().from(legalCodes),
      db.select().from(codeArticles),
      db.select().from(legalDocuments),
      db.select().from(courtDecisions),
      db.select().from(collectiveAgreements),
      db.select().from(internationalInstruments),
      db.select().from(topicDossiers),
      db.select().from(newsArticles),
      db.select().from(practicalResources),
      db.select().from(analyses),
      db.select().from(magazines),
      db.select().from(categories),
      db.select().from(experts),
      db.select().from(appointments).orderBy(desc(appointments.createdAt)),
      db.select().from(subscriptions).orderBy(desc(subscriptions.createdAt)),
      db.select().from(payments).orderBy(desc(payments.createdAt)),
      db.select().from(notifications).orderBy(desc(notifications.createdAt)),
      db.select().from(glossaryEntries),
      db.select().from(officialSources),
      db.select().from(errorReports).orderBy(desc(errorReports.createdAt)),
      db.select().from(contactMessages).orderBy(desc(contactMessages.createdAt)),
      db.select().from(userAlerts).orderBy(desc(userAlerts.createdAt)),
      db.select().from(userBookmarks).orderBy(desc(userBookmarks.addedAt)),
      db.select().from(userCollections).orderBy(desc(userCollections.createdAt)),
      db.select().from(users).orderBy(desc(users.createdAt)),
      db.select().from(auditLogs).orderBy(desc(auditLogs.timestamp)).limit(40),
      db.select().from(siteSettings),
    ]);

    const workflowBreakdown: Record<string, number> = {
      BROUILLON: 0,
      IMPORTE: 0,
      EN_VERIFICATION: 0,
      VALIDE: 0,
      PUBLIE: 0,
      ARCHIVE: 0,
    };
    for (const d of docsRows) {
      workflowBreakdown[d.workflowStatus] = (workflowBreakdown[d.workflowStatus] || 0) + 1;
    }

    const domainBreakdown: Record<string, number> = {};
    for (const item of [...codesRows, ...docsRows, ...decisionsRows, ...topicsRows]) {
      domainBreakdown[item.domain] = (domainBreakdown[item.domain] || 0) + 1;
    }

    const activeSubscriptions = subscriptionsRows.filter(
      (s) => s.status === 'ACTIVE' && new Date(s.endDate).getTime() > Date.now()
    ).length;

    const totalRevenueXof = paymentsRows
      .filter((p) => p.status === 'COMPLETED')
      .reduce((acc, p) => acc + (p.currency === 'EUR' ? Math.round(p.amount * 655.957) : p.amount), 0);

    return {
      counts: {
        legal_codes: codesRows.length,
        code_articles: articlesRows.length,
        legal_documents: docsRows.length,
        court_decisions: decisionsRows.length,
        collective_agreements: agreementsRows.length,
        international_instruments: intlRows.length,
        topic_dossiers: topicsRows.length,
        news_articles: newsRows.length,
        practical_resources: resourcesRows.length,
        analyses: analysesRows.length,
        magazines: magazinesRows.length,
        categories: categoriesRows.length,
        experts: expertsRows.length,
        appointments: appointmentsRows.length,
        pending_appointments: appointmentsRows.filter((a) => a.status === 'EN_ATTENTE').length,
        subscriptions: subscriptionsRows.length,
        active_subscriptions: activeSubscriptions,
        payments: paymentsRows.length,
        total_revenue_xof: totalRevenueXof,
        notifications: notificationsRows.length,
        glossary_entries: glossaryRows.length,
        official_sources: sourcesRows.length,
        error_reports: reportsRows.length,
        open_error_reports: reportsRows.filter((r) => r.status === 'OUVERT' || r.status === 'EN_COURS').length,
        contact_messages: contactsRows.length,
        new_contact_messages: contactsRows.filter((m) => m.status === 'NOUVEAU').length,
        user_alerts: alertsRows.length,
        user_bookmarks: bookmarksRows.length,
        user_collections: collectionsRows.length,
        users: usersRows.length,
        audit_logs: auditRows.length,
        site_settings: settingsRows.length,
      },
      workflowBreakdown,
      domainBreakdown,
      recentAudit: auditRows.slice(0, 12).map((l) => ({
        ...l,
        timestamp: l.timestamp.toISOString(),
      })),
      pendingReports: reportsRows
        .filter((r) => r.status === 'OUVERT' || r.status === 'EN_COURS')
        .slice(0, 6)
        .map((r) => ({ ...r, createdAt: r.createdAt.toISOString(), updatedAt: r.updatedAt.toISOString() })),
      pendingDocuments: docsRows
        .filter((d) => d.workflowStatus !== 'PUBLIE' && d.workflowStatus !== 'ARCHIVE')
        .slice(0, 6),
      recentContacts: contactsRows.slice(0, 5).map((m) => ({
        ...m,
        createdAt: m.createdAt.toISOString(),
        updatedAt: m.updatedAt.toISOString(),
      })),
    };
  } catch (error) {
    wrapDbError('getAdminOverviewStats', error);
  }
}

export async function listResourceRecords(resource: AdminTableName) {
  try {
    switch (resource) {
      case 'legal_codes':
        return await db.select().from(legalCodes).orderBy(asc(legalCodes.title));
      case 'code_articles':
        return await db.select().from(codeArticles).orderBy(asc(codeArticles.codeSlug), asc(codeArticles.sortOrder));
      case 'legal_documents':
        return await db.select().from(legalDocuments).orderBy(desc(legalDocuments.updatedAt));
      case 'court_decisions':
        return await db.select().from(courtDecisions).orderBy(desc(courtDecisions.decisionDate));
      case 'collective_agreements':
        return await db.select().from(collectiveAgreements).orderBy(desc(collectiveAgreements.effectiveDate));
      case 'international_instruments':
        return await db.select().from(internationalInstruments).orderBy(asc(internationalInstruments.code));
      case 'topic_dossiers':
        return await db.select().from(topicDossiers).orderBy(asc(topicDossiers.title));
      case 'news_articles':
        return await db.select().from(newsArticles).orderBy(desc(newsArticles.publishedAt));
      case 'practical_resources':
        return await db.select().from(practicalResources).orderBy(asc(practicalResources.title));
      case 'analyses':
        return await db.select().from(analyses).orderBy(desc(analyses.publishedAt));
      case 'magazines':
        return await db.select().from(magazines).orderBy(desc(magazines.publishedDate));
      case 'categories':
        return await db.select().from(categories).orderBy(asc(categories.name));
      case 'experts':
        return await db.select().from(experts).orderBy(asc(experts.fullName));
      case 'appointments':
        return await db.select().from(appointments).orderBy(desc(appointments.createdAt));
      case 'subscriptions':
        return await db.select().from(subscriptions).orderBy(desc(subscriptions.createdAt));
      case 'payments':
        return await db.select().from(payments).orderBy(desc(payments.createdAt));
      case 'notifications':
        return await db.select().from(notifications).orderBy(desc(notifications.createdAt));
      case 'glossary_entries':
        return await db.select().from(glossaryEntries).orderBy(asc(glossaryEntries.term));
      case 'official_sources':
        return await db.select().from(officialSources).orderBy(asc(officialSources.acronym));
      case 'error_reports':
        return await db.select().from(errorReports).orderBy(desc(errorReports.createdAt));
      case 'contact_messages':
        return await db.select().from(contactMessages).orderBy(desc(contactMessages.createdAt));
      case 'user_alerts':
        return await db.select().from(userAlerts).orderBy(desc(userAlerts.createdAt));
      case 'user_bookmarks':
        return await db.select().from(userBookmarks).orderBy(desc(userBookmarks.addedAt));
      case 'user_collections':
        return await db.select().from(userCollections).orderBy(desc(userCollections.createdAt));
      case 'users': {
        const rows = await db.select().from(users).orderBy(desc(users.createdAt));
        return rows.map(({ passwordHash, ...safeUser }) => ({
          ...safeUser,
          hasPassword: Boolean(passwordHash),
        }));
      }
      case 'audit_logs':
        return await db.select().from(auditLogs).orderBy(desc(auditLogs.timestamp)).limit(250);
      case 'site_settings':
        return await db.select().from(siteSettings).orderBy(asc(siteSettings.category), asc(siteSettings.key));
      case 'subscription_plans':
        return await db.select().from(subscriptionPlans).orderBy(asc(subscriptionPlans.sortOrder), asc(subscriptionPlans.code));
      case 'cms_pages':
        return await db.select().from(cmsPages).orderBy(asc(cmsPages.slug));
      case 'hr_tool_configs':
        return await db.select().from(hrToolConfigs).orderBy(asc(hrToolConfigs.sortOrder), asc(hrToolConfigs.indexCode));
      case 'newsletter_subscribers':
        return await db.select().from(newsletterSubscribers).orderBy(desc(newsletterSubscribers.subscribedAt));
    }
  } catch (error) {
    wrapDbError(`listResourceRecords:${resource}`, error);
  }
}

export async function deleteResourceRecords(resource: AdminTableName, ids: string[]) {
  if (ids.length === 0) return 0;
  try {
    switch (resource) {
      case 'legal_codes':
        await db.delete(legalCodes).where(inArray(legalCodes.id, ids));
        return ids.length;
      case 'code_articles':
        await db.delete(codeArticles).where(inArray(codeArticles.id, ids));
        return ids.length;
      case 'legal_documents':
        await db.delete(legalDocuments).where(inArray(legalDocuments.id, ids));
        return ids.length;
      case 'court_decisions':
        await db.delete(courtDecisions).where(inArray(courtDecisions.id, ids));
        return ids.length;
      case 'collective_agreements':
        await db.delete(collectiveAgreements).where(inArray(collectiveAgreements.id, ids));
        return ids.length;
      case 'international_instruments':
        await db.delete(internationalInstruments).where(inArray(internationalInstruments.id, ids));
        return ids.length;
      case 'topic_dossiers':
        await db.delete(topicDossiers).where(inArray(topicDossiers.id, ids));
        return ids.length;
      case 'news_articles':
        await db.delete(newsArticles).where(inArray(newsArticles.id, ids));
        return ids.length;
      case 'practical_resources':
        await db.delete(practicalResources).where(inArray(practicalResources.id, ids));
        return ids.length;
      case 'analyses':
        await db.delete(analyses).where(inArray(analyses.id, ids));
        return ids.length;
      case 'magazines':
        await db.delete(magazines).where(inArray(magazines.id, ids));
        return ids.length;
      case 'categories':
        await db.delete(categories).where(inArray(categories.id, ids));
        return ids.length;
      case 'experts':
        await db.delete(experts).where(inArray(experts.id, ids));
        return ids.length;
      case 'appointments':
        await db.delete(appointments).where(inArray(appointments.id, ids));
        return ids.length;
      case 'notifications':
        await db.delete(notifications).where(inArray(notifications.id, ids));
        return ids.length;
      case 'glossary_entries':
        await db.delete(glossaryEntries).where(inArray(glossaryEntries.id, ids));
        return ids.length;
      case 'official_sources':
        await db.delete(officialSources).where(inArray(officialSources.id, ids));
        return ids.length;
      case 'error_reports':
        await db.delete(errorReports).where(inArray(errorReports.id, ids));
        return ids.length;
      case 'contact_messages':
        await db.delete(contactMessages).where(inArray(contactMessages.id, ids));
        return ids.length;
      case 'user_alerts':
        await db.delete(userAlerts).where(inArray(userAlerts.id, ids));
        return ids.length;
      case 'user_bookmarks':
        await db.delete(userBookmarks).where(inArray(userBookmarks.id, ids));
        return ids.length;
      case 'user_collections':
        await db.delete(userCollections).where(inArray(userCollections.id, ids));
        return ids.length;
      case 'site_settings':
        await db.delete(siteSettings).where(inArray(siteSettings.key, ids));
        return ids.length;
      case 'subscription_plans':
        await db.delete(subscriptionPlans).where(inArray(subscriptionPlans.code, ids));
        return ids.length;
      case 'cms_pages':
        await db.delete(cmsPages).where(inArray(cmsPages.slug, ids));
        return ids.length;
      case 'hr_tool_configs':
        await db.delete(hrToolConfigs).where(inArray(hrToolConfigs.slug, ids));
        return ids.length;
      case 'newsletter_subscribers':
        await db.delete(newsletterSubscribers).where(inArray(newsletterSubscribers.id, ids));
        return ids.length;
      default:
        throw new Error(`Suppression non autorisée pour la ressource ${resource}.`);
    }
  } catch (error) {
    wrapDbError(`deleteResourceRecords:${resource}`, error);
  }
}

export async function toggleUserBookmark(
  userUid: string,
  payload: {
    id: string;
    title: string;
    reference: string;
    path: string;
    type: string;
    collectionId?: string;
  }
) {
  try {
    const existing = await db
      .select()
      .from(userBookmarks)
      .where(and(eq(userBookmarks.userUid, userUid), eq(userBookmarks.itemId, payload.id)))
      .limit(1);

    if (existing.length > 0) {
      await db.delete(userBookmarks).where(eq(userBookmarks.id, existing[0].id));
      return { action: 'removed' as const };
    }

    const [created] = await db
      .insert(userBookmarks)
      .values({
        id: `bm-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        userUid,
        itemId: payload.id,
        title: payload.title,
        reference: payload.reference,
        path: payload.path,
        type: payload.type,
        collectionId: payload.collectionId || null,
      })
      .returning();

    return { action: 'added' as const, item: created };
  } catch (error) {
    wrapDbError('toggleUserBookmark', error);
  }
}
