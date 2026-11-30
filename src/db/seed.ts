import { and, count, eq, inArray, notInArray, or, sql } from 'drizzle-orm';
import { db } from './index.ts';
import {
  analyses,
  auditLogs,
  categories,
  codeArticles,
  collectiveAgreements,
  contactMessages,
  courtDecisions,
  errorReports,
  experts,
  glossaryEntries,
  internationalInstruments,
  legalCodes,
  legalDocuments,
  magazines,
  newsArticles,
  notifications,
  officialSources,
  cmsPages,
  hrToolConfigs,
  practicalResources,
  siteSettings,
  subscriptionPlans,
  topicDossiers,
  users,
} from './schema.ts';
import { PREAUTHORIZED_TEAM_ACCOUNTS } from '../lib/passwordAuth.ts';
import {
  DEFAULT_CMS_PAGES,
  DEFAULT_CMS_SITE_SETTINGS,
  DEFAULT_HR_TOOL_CONFIGS,
  DEFAULT_SUBSCRIPTION_PLANS,
} from '../data/cmsDefaults.ts';
import { LEGAL_CODES } from '../data/codesData.ts';
import { LEGAL_DOCUMENTS } from '../data/legislationData.ts';
import {
  COLLECTIVE_AGREEMENTS,
  COURT_DECISIONS,
  INTERNATIONAL_INSTRUMENTS,
} from '../data/collectiveAndIntlData.ts';
import {
  PRACTICAL_RESOURCES,
  TOPIC_DOSSIERS,
} from '../data/topicsAndResourcesData.ts';
import {
  EDITORIAL_CATEGORIES,
  LEGAL_ANALYSES,
  LEGAL_EXPERTS,
  LEGAL_MAGAZINES,
  REAL_NEWS_ARTICLES,
} from '../data/editorialExtrasData.ts';
import { GLOSSARY_ENTRIES, OFFICIAL_SOURCES } from '../data/sources.ts';

const CORPUS_DATA_VERSION = 'socialeg_data_2026_11_30_v4';

const LEGACY_DEMO_DOC_IDS = [
  'doc-decret-2019-637',
  'doc-decret-2022-988',
  'doc-decret-96-201',
  'doc-decret-96-203',
  'doc-draft-arrete-sst',
  'doc-loi-2014-131',
  'doc-loi-2015-532',
  'doc-ord-2012-03',
];

const LEGACY_DEMO_AGREEMENT_IDS = ['cc-banques', 'cc-btp'];

const LEGACY_DEMO_RESOURCE_IDS = [
  'res-calendrier-employeur',
  'res-guide-embauche',
  'res-guide-licenciement-salarie',
  'res-modele-certificat-travail',
  'res-repertoire-institutions',
];

let seedPromise: Promise<void> | null = null;
let seeded = false;

const DEFAULT_SETTINGS = [
  {
    key: 'platform_name',
    label: 'Nom de la plateforme',
    category: 'GENERAL',
    value: 'Socialeg — Bibliothèque du droit social ivoirien',
    description: 'Intitulé institutionnel affiché dans les métadonnées et exports.',
    updatedBy: 'Comité éditorial Socialeg',
  },
  {
    key: 'jorci_disclaimer',
    label: 'Avertissement légal JORCI',
    category: 'JURIDIQUE',
    value: 'Seule la publication au Journal officiel de la République de Côte d’Ivoire (JORCI) fait foi.',
    description: 'Mention juridique obligatoire sur les pages de lecture et en pied de page.',
    updatedBy: 'Comité éditorial Socialeg',
  },
  {
    key: 'editorial_contact_email',
    label: 'Courriel du comité éditorial',
    category: 'CONTACT',
    value: 'redaction@socialeg.ci',
    description: 'Adresse de référence pour les notifications éditoriales et signalements.',
    updatedBy: 'Comité éditorial Socialeg',
  },
  {
    key: 'consolidation_policy',
    label: 'Politique de consolidation',
    category: 'EDITORIAL',
    value: 'Double contrôle humain obligatoire (Éditeur juridique → Juriste validateur → Administrateur documentaire).',
    description: 'Règle de gouvernance appliquée au cycle de publication.',
    updatedBy: 'Comité éditorial Socialeg',
  },
  {
    key: 'announcement_banner',
    label: 'Bandeau d’annonce publique (optionnel)',
    category: 'DIFFUSION',
    value: '',
    description: 'Message affiché en haut de la plateforme publique lorsqu’il est renseigné.',
    updatedBy: 'Comité éditorial Socialeg',
  },
];

function chunkArray<T>(items: T[], size: number): T[][] {
  const chunks: T[][] = [];
  for (let i = 0; i < items.length; i += size) {
    chunks.push(items.slice(i, i + size));
  }
  return chunks;
}

async function ensurePreauthorizedTeamAccounts(): Promise<void> {
  const entries = Object.values(PREAUTHORIZED_TEAM_ACCOUNTS);
  for (const account of entries) {
    const existing = await db
      .select({
        id: users.id,
        role: users.role,
        isActive: users.isActive,
        passwordHash: users.passwordHash,
      })
      .from(users)
      .where(sql`lower(${users.email}) = ${account.email}`)
      .limit(1);

    if (existing.length === 0) {
      const slug = account.email.split('@')[0].replace(/[^a-z0-9]+/gi, '-').toLowerCase();
      await db
        .insert(users)
        .values({
          uid: `team-${slug}`,
          email: account.email,
          name: account.name,
          organization: account.organization,
          profileType: account.profileType,
          role: account.role,
          emailVerified: true,
          isActive: true,
          passwordHash: null,
          mustSetPassword: true,
          authProvider: 'EMAIL',
          createdAt: new Date(),
          updatedAt: new Date(),
        })
        .onConflictDoNothing();
    } else {
      const current = existing[0];
      const updates: Record<string, unknown> = {};
      if (current.role !== 'SUPER_ADMIN') updates.role = 'SUPER_ADMIN';
      if (!current.isActive) updates.isActive = true;
      if (!current.passwordHash) updates.mustSetPassword = true;
      if (Object.keys(updates).length > 0) {
        updates.updatedAt = new Date();
        await db.update(users).set(updates).where(eq(users.id, current.id));
      }
    }
  }
}

async function ensureCmsDefaultsSeeded(): Promise<void> {
  for (const plan of DEFAULT_SUBSCRIPTION_PLANS) {
    await db
      .insert(subscriptionPlans)
      .values({
        code: plan.code,
        name: plan.name,
        tagline: plan.tagline,
        billingCycle: plan.billingCycle,
        durationDays: plan.durationDays,
        priceXof: plan.priceXof,
        priceEurCents: plan.priceEurCents,
        priceEurDisplay: plan.priceEurDisplay,
        badge: plan.badge,
        features: plan.features,
        isActive: plan.isActive,
        sortOrder: plan.sortOrder,
      })
      .onConflictDoNothing();
  }

  for (const page of DEFAULT_CMS_PAGES) {
    await db
      .insert(cmsPages)
      .values({
        slug: page.slug,
        title: page.title,
        eyebrow: page.eyebrow,
        lead: page.lead,
        sections: page.sections,
        updatedBy: page.updatedBy,
      })
      .onConflictDoNothing();
  }

  for (const tool of DEFAULT_HR_TOOL_CONFIGS) {
    await db
      .insert(hrToolConfigs)
      .values({
        slug: tool.slug,
        indexCode: tool.indexCode,
        title: tool.title,
        shortTitle: tool.shortTitle,
        tagline: tool.tagline,
        benefit: tool.benefit,
        legalRef: tool.legalRef,
        ctaLabel: tool.ctaLabel,
        audience: tool.audience,
        mediaKey: tool.mediaKey,
        imageUrl: tool.imageUrl || null,
        isActive: tool.isActive,
        sortOrder: tool.sortOrder,
      })
      .onConflictDoNothing();
  }

  for (const setting of DEFAULT_CMS_SITE_SETTINGS) {
    await db.insert(siteSettings).values(setting).onConflictDoNothing();
  }
}

async function runSeed(forceCheckAll = false): Promise<void> {
  try {
    await ensurePreauthorizedTeamAccounts();
    await ensureCmsDefaultsSeeded();

    if (!forceCheckAll) {
      const [{ total }] = await db.select({ total: count() }).from(legalCodes);
      const [versionRow] = await db
        .select({ value: siteSettings.value })
        .from(siteSettings)
        .where(eq(siteSettings.key, 'corpus_data_version'))
        .limit(1);

      if (Number(total) > 0 && versionRow?.value === CORPUS_DATA_VERSION) {
        seeded = true;
        return;
      }
    }

    // 1. Legal Codes & Articles (complete official verbatim corpus)
    const allValidArticleIds: string[] = [];

    for (const code of LEGAL_CODES) {
      await db
        .insert(legalCodes)
        .values({
          id: code.id,
          slug: code.slug,
          title: code.title,
          officialTitle: code.officialTitle,
          reference: code.reference,
          domain: code.domain,
          adoptionDate: code.adoptionDate,
          promulgationDate: code.promulgationDate,
          publicationDate: code.publicationDate,
          effectiveDate: code.effectiveDate,
          issuingAuthority: code.issuingAuthority,
          officialSource: code.officialSource,
          sourceReference: code.sourceReference,
          sourceUrl: code.sourceUrl || null,
          pdfAvailable: code.pdfAvailable,
          pdfNotice: code.pdfNotice,
          status: code.status,
          consolidationType: code.consolidationType,
          lastVerifiedAt: code.lastVerifiedAt,
          description: code.description,
          hierarchy: code.hierarchy,
          modifyingTexts: code.modifyingTexts,
          timelineDates: code.timelineDates,
          accessLevel: 'FREE',
        })
        .onConflictDoUpdate({
          target: legalCodes.id,
          set: {
            slug: sql`excluded.slug`,
            title: sql`excluded.title`,
            officialTitle: sql`excluded.official_title`,
            reference: sql`excluded.reference`,
            domain: sql`excluded.domain`,
            adoptionDate: sql`excluded.adoption_date`,
            promulgationDate: sql`excluded.promulgation_date`,
            publicationDate: sql`excluded.publication_date`,
            effectiveDate: sql`excluded.effective_date`,
            issuingAuthority: sql`excluded.issuing_authority`,
            officialSource: sql`excluded.official_source`,
            sourceReference: sql`excluded.source_reference`,
            sourceUrl: sql`excluded.source_url`,
            pdfAvailable: sql`excluded.pdf_available`,
            pdfNotice: sql`excluded.pdf_notice`,
            status: sql`excluded.status`,
            consolidationType: sql`excluded.consolidation_type`,
            lastVerifiedAt: sql`excluded.last_verified_at`,
            description: sql`excluded.description`,
            hierarchy: sql`excluded.hierarchy`,
            modifyingTexts: sql`excluded.modifying_texts`,
            timelineDates: sql`excluded.timeline_dates`,
            updatedAt: new Date(),
          },
        });

      const articleRows = code.articles.map((art, i) => {
        allValidArticleIds.push(art.id);
        return {
          id: art.id,
          codeId: code.id,
          codeSlug: art.codeSlug,
          number: art.number,
          title: art.title || null,
          nodeId: art.nodeId,
          hierarchyPath: art.hierarchyPath,
          status: art.status,
          effectiveDate: art.effectiveDate,
          officialSource: art.officialSource,
          sourceReference: art.sourceReference,
          lastVerifiedAt: art.lastVerifiedAt,
          isVerbatimVerified: art.isVerbatimVerified,
          availabilityNote: art.availabilityNote || null,
          versions: art.versions,
          relatedArticleIds: art.relatedArticleIds,
          relatedTopicSlugs: art.relatedTopicSlugs,
          editorialCommentary: art.editorialCommentary || null,
          sortOrder: i,
        };
      });

      for (const batch of chunkArray(articleRows, 100)) {
        await db
          .insert(codeArticles)
          .values(batch)
          .onConflictDoUpdate({
            target: codeArticles.id,
            set: {
              codeId: sql`excluded.code_id`,
              codeSlug: sql`excluded.code_slug`,
              number: sql`excluded.number`,
              title: sql`excluded.title`,
              nodeId: sql`excluded.node_id`,
              hierarchyPath: sql`excluded.hierarchy_path`,
              status: sql`excluded.status`,
              effectiveDate: sql`excluded.effective_date`,
              officialSource: sql`excluded.official_source`,
              sourceReference: sql`excluded.source_reference`,
              lastVerifiedAt: sql`excluded.last_verified_at`,
              isVerbatimVerified: sql`excluded.is_verbatim_verified`,
              availabilityNote: sql`excluded.availability_note`,
              versions: sql`excluded.versions`,
              relatedArticleIds: sql`excluded.related_article_ids`,
              relatedTopicSlugs: sql`excluded.related_topic_slugs`,
              editorialCommentary: sql`excluded.editorial_commentary`,
              sortOrder: sql`excluded.sort_order`,
              updatedAt: new Date(),
            },
          });
      }
    }

    if (allValidArticleIds.length > 0) {
      await db.delete(codeArticles).where(notInArray(codeArticles.id, allValidArticleIds));
    }

    // 2. Legal Documents (replace legacy demo notices with all 44 verified official texts)
    const newDocIds = LEGAL_DOCUMENTS.map((d) => d.id);
    const newDocSlugs = LEGAL_DOCUMENTS.map((d) => d.slug);

    await db
      .delete(legalDocuments)
      .where(
        or(
          eq(legalDocuments.isDemoData, true),
          inArray(legalDocuments.id, LEGACY_DEMO_DOC_IDS),
          and(inArray(legalDocuments.slug, newDocSlugs), notInArray(legalDocuments.id, newDocIds))
        )
      );

    const documentRows = LEGAL_DOCUMENTS.map((doc, idx) => ({
      id: doc.id,
      slug: doc.slug,
      title: doc.title,
      officialTitle: doc.officialTitle,
      category: doc.category,
      domain: doc.domain,
      reference: doc.reference,
      adoptionDate: doc.adoptionDate,
      promulgationDate: doc.promulgationDate || null,
      publicationDate: doc.publicationDate,
      effectiveDate: doc.effectiveDate,
      issuingAuthority: doc.issuingAuthority,
      officialSource: doc.officialSource,
      sourceReference: doc.sourceReference,
      sourceUrl: doc.sourceUrl || null,
      sourceSha256: doc.sourceSha256 || null,
      pdfAvailable: doc.pdfAvailable,
      pdfNotice: doc.pdfNotice,
      status: doc.status,
      consolidationType: doc.consolidationType,
      lastVerifiedAt: doc.lastVerifiedAt,
      summary: doc.summary,
      keywords: doc.keywords,
      relatedSlugs: doc.relatedSlugs,
      versions: doc.versions,
      workflowStatus: doc.workflowStatus,
      isDemoData: Boolean(doc.isDemoData),
      isPremium: typeof doc.isPremium === 'boolean' ? doc.isPremium : idx >= 10,
    }));

    for (const batch of chunkArray(documentRows, 25)) {
      await db
        .insert(legalDocuments)
        .values(batch)
        .onConflictDoUpdate({
          target: legalDocuments.id,
          set: {
            slug: sql`excluded.slug`,
            title: sql`excluded.title`,
            officialTitle: sql`excluded.official_title`,
            category: sql`excluded.category`,
            domain: sql`excluded.domain`,
            reference: sql`excluded.reference`,
            adoptionDate: sql`excluded.adoption_date`,
            promulgationDate: sql`excluded.promulgation_date`,
            publicationDate: sql`excluded.publication_date`,
            effectiveDate: sql`excluded.effective_date`,
            issuingAuthority: sql`excluded.issuing_authority`,
            officialSource: sql`excluded.official_source`,
            sourceReference: sql`excluded.source_reference`,
            sourceUrl: sql`excluded.source_url`,
            sourceSha256: sql`excluded.source_sha256`,
            pdfAvailable: sql`excluded.pdf_available`,
            pdfNotice: sql`excluded.pdf_notice`,
            status: sql`excluded.status`,
            consolidationType: sql`excluded.consolidation_type`,
            lastVerifiedAt: sql`excluded.last_verified_at`,
            summary: sql`excluded.summary`,
            keywords: sql`excluded.keywords`,
            relatedSlugs: sql`excluded.related_slugs`,
            versions: sql`excluded.versions`,
            workflowStatus: sql`excluded.workflow_status`,
            isDemoData: sql`excluded.is_demo_data`,
            isPremium: sql`excluded.is_premium`,
            updatedAt: new Date(),
          },
        });
    }

    // 3. Court Decisions
    for (const dec of COURT_DECISIONS) {
      await db
        .insert(courtDecisions)
        .values({
          id: dec.id,
          slug: dec.slug,
          title: dec.title,
          jurisdiction: dec.jurisdiction,
          formation: dec.formation,
          decisionDate: dec.decisionDate,
          decisionNumber: dec.decisionNumber,
          litigationNature: dec.litigationNature,
          domain: dec.domain,
          status: dec.status,
          keywords: dec.keywords,
          facts: dec.facts,
          procedure: dec.procedure,
          legalQuestions: dec.legalQuestions,
          motifs: dec.motifs,
          dispositif: dec.dispositif,
          citedTexts: dec.citedTexts,
          source: dec.source,
          anonymizationStatus: dec.anonymizationStatus,
          fullTextAvailable: dec.fullTextAvailable,
          fullTextNotice: dec.fullTextNotice,
          editorialSummary: dec.editorialSummary,
          isReferenceNotice: dec.isReferenceNotice,
        })
        .onConflictDoNothing();
    }

    // 4. Collective Agreements (remove placeholder entries, upsert full 106-article CCI 1977)
    await db
      .delete(collectiveAgreements)
      .where(inArray(collectiveAgreements.id, LEGACY_DEMO_AGREEMENT_IDS));

    for (const ag of COLLECTIVE_AGREEMENTS) {
      await db
        .insert(collectiveAgreements)
        .values({
          id: ag.id,
          slug: ag.slug,
          title: ag.title,
          sector: ag.sector,
          branch: ag.branch,
          signatureDate: ag.signatureDate,
          effectiveDate: ag.effectiveDate,
          scope: ag.scope,
          signatories: ag.signatories,
          status: ag.status,
          extensionInfo: ag.extensionInfo,
          officialSource: ag.officialSource,
          lastVerifiedAt: ag.lastVerifiedAt,
          summary: ag.summary,
          keyProvisions: ag.keyProvisions,
          amendments: ag.amendments,
          relatedCodeArticlePaths: ag.relatedCodeArticlePaths,
        })
        .onConflictDoUpdate({
          target: collectiveAgreements.id,
          set: {
            slug: sql`excluded.slug`,
            title: sql`excluded.title`,
            sector: sql`excluded.sector`,
            branch: sql`excluded.branch`,
            signatureDate: sql`excluded.signature_date`,
            effectiveDate: sql`excluded.effective_date`,
            scope: sql`excluded.scope`,
            signatories: sql`excluded.signatories`,
            status: sql`excluded.status`,
            extensionInfo: sql`excluded.extension_info`,
            officialSource: sql`excluded.official_source`,
            lastVerifiedAt: sql`excluded.last_verified_at`,
            summary: sql`excluded.summary`,
            keyProvisions: sql`excluded.key_provisions`,
            amendments: sql`excluded.amendments`,
            relatedCodeArticlePaths: sql`excluded.related_code_article_paths`,
            updatedAt: new Date(),
          },
        });
    }

    // 5. International Instruments
    for (const inst of INTERNATIONAL_INSTRUMENTS) {
      await db
        .insert(internationalInstruments)
        .values({
          id: inst.id,
          slug: inst.slug,
          code: inst.code,
          title: inst.title,
          organization: inst.organization,
          adoptionDate: inst.adoptionDate,
          signatureInfo: inst.signatureInfo,
          ratificationDate: inst.ratificationDate || null,
          entryIntoForceCI: inst.entryIntoForceCI || null,
          domesticApplicability: inst.domesticApplicability,
          legalScope: inst.legalScope,
          status: inst.status,
          officialSource: inst.officialSource,
          sourceUrl: inst.sourceUrl,
          lastVerifiedAt: inst.lastVerifiedAt,
          summary: inst.summary,
          keyObligations: inst.keyObligations,
          relatedCodeArticlePaths: inst.relatedCodeArticlePaths,
        })
        .onConflictDoNothing();
    }

    // 6. Topic Dossiers
    for (const topic of TOPIC_DOSSIERS) {
      await db
        .insert(topicDossiers)
        .values({
          id: topic.id,
          slug: topic.slug,
          title: topic.title,
          domain: topic.domain,
          shortDescription: topic.shortDescription,
          definition: topic.definition,
          legalFramework: topic.legalFramework,
          conditions: topic.conditions,
          rightsAndObligations: topic.rightsAndObligations,
          procedures: topic.procedures,
          deadlines: topic.deadlines,
          exceptions: topic.exceptions,
          practicalExamples: topic.practicalExamples,
          referenceTexts: topic.referenceTexts,
          relevantJurisprudence: topic.relevantJurisprudence,
          faq: topic.faq,
          updatedAt: topic.updatedAt,
          author: topic.author,
          editorialValidator: topic.editorialValidator,
        })
        .onConflictDoUpdate({
          target: topicDossiers.id,
          set: {
            referenceTexts: sql`excluded.reference_texts`,
          },
        });
    }

    // 7. News Articles (7 real 2026 Côte d'Ivoire social law news articles)
    const realNewsIds = REAL_NEWS_ARTICLES.map((n) => n.id);
    if (realNewsIds.length > 0) {
      await db.delete(newsArticles).where(notInArray(newsArticles.id, realNewsIds));
    }
    for (const news of REAL_NEWS_ARTICLES) {
      await db
        .insert(newsArticles)
        .values({
          id: news.id,
          slug: news.slug,
          title: news.title,
          category: news.category,
          stage: news.stage,
          publishedAt: news.publishedAt,
          source: news.source,
          sourceRef: news.sourceRef,
          summary: news.summary,
          body: news.body,
          relatedLinks: news.relatedLinks,
        })
        .onConflictDoUpdate({
          target: newsArticles.id,
          set: {
            slug: sql`excluded.slug`,
            title: sql`excluded.title`,
            category: sql`excluded.category`,
            stage: sql`excluded.stage`,
            publishedAt: sql`excluded.published_at`,
            source: sql`excluded.source`,
            sourceRef: sql`excluded.source_ref`,
            summary: sql`excluded.summary`,
            body: sql`excluded.body`,
            relatedLinks: sql`excluded.related_links`,
            updatedAt: new Date(),
          },
        });
    }

    // 8. Practical Resources (98 verified Fiches Pratiques — first 20 free, remaining 78 Socialeg Pro)
    const newResIds = PRACTICAL_RESOURCES.map((r) => r.id);
    const newResSlugs = PRACTICAL_RESOURCES.map((r) => r.slug);

    await db
      .delete(practicalResources)
      .where(
        or(
          inArray(practicalResources.id, LEGACY_DEMO_RESOURCE_IDS),
          and(inArray(practicalResources.slug, newResSlugs), notInArray(practicalResources.id, newResIds))
        )
      );

    const resourceRows = PRACTICAL_RESOURCES.map((res, idx) => ({
      id: res.id,
      slug: res.slug,
      title: res.title,
      kind: res.kind,
      audience: res.audience,
      updatedAt: res.updatedAt,
      summary: res.summary,
      disclaimer: res.disclaimer,
      sections: res.sections,
      relatedLinks: res.relatedLinks,
      isPremium: typeof res.isPremium === 'boolean' ? res.isPremium : idx >= 20,
    }));

    for (const batch of chunkArray(resourceRows, 30)) {
      await db
        .insert(practicalResources)
        .values(batch)
        .onConflictDoUpdate({
          target: practicalResources.id,
          set: {
            slug: sql`excluded.slug`,
            title: sql`excluded.title`,
            kind: sql`excluded.kind`,
            audience: sql`excluded.audience`,
            updatedAt: sql`excluded.updated_at`,
            summary: sql`excluded.summary`,
            disclaimer: sql`excluded.disclaimer`,
            sections: sql`excluded.sections`,
            relatedLinks: sql`excluded.related_links`,
            isPremium: sql`excluded.is_premium`,
          },
        });
    }

    // 8b. Editorial Categories
    for (const cat of EDITORIAL_CATEGORIES) {
      await db
        .insert(categories)
        .values({
          id: cat.id,
          name: cat.name,
          slug: cat.slug,
          colorCode: cat.colorCode,
        })
        .onConflictDoUpdate({
          target: categories.id,
          set: {
            name: sql`excluded.name`,
            slug: sql`excluded.slug`,
            colorCode: sql`excluded.color_code`,
          },
        });
    }

    // 8c. Legal Experts Directory
    for (const exp of LEGAL_EXPERTS) {
      await db
        .insert(experts)
        .values({
          id: exp.id,
          slug: exp.slug,
          fullName: exp.fullName,
          profession: exp.profession,
          speciality: exp.speciality,
          bio: exp.bio,
          avatarUrl: exp.avatarUrl || null,
          email: exp.email || null,
          phone: exp.phone || null,
          organization: exp.organization || null,
          availability: exp.availability || null,
          isActive: exp.isActive,
        })
        .onConflictDoUpdate({
          target: experts.id,
          set: {
            slug: sql`excluded.slug`,
            fullName: sql`excluded.full_name`,
            profession: sql`excluded.profession`,
            speciality: sql`excluded.speciality`,
            bio: sql`excluded.bio`,
            organization: sql`excluded.organization`,
            availability: sql`excluded.availability`,
            isActive: sql`excluded.is_active`,
            updatedAt: new Date(),
          },
        });
    }

    // 8d. Doctrinal Analyses (10 real analyses: 3 free, 7 Socialeg Pro)
    for (const item of LEGAL_ANALYSES) {
      await db
        .insert(analyses)
        .values({
          id: item.id,
          slug: item.slug,
          title: item.title,
          excerpt: item.excerpt,
          content: item.content,
          categoryId: item.categoryId,
          expertId: item.expertId,
          readingTimeMinutes: item.readingTimeMinutes,
          viewCount: item.viewCount,
          isPremium: item.isPremium,
          status: item.status,
          publishedAt: item.publishedAt,
        })
        .onConflictDoUpdate({
          target: analyses.id,
          set: {
            slug: sql`excluded.slug`,
            title: sql`excluded.title`,
            excerpt: sql`excluded.excerpt`,
            content: sql`excluded.content`,
            categoryId: sql`excluded.category_id`,
            expertId: sql`excluded.expert_id`,
            readingTimeMinutes: sql`excluded.reading_time_minutes`,
            isPremium: sql`excluded.is_premium`,
            status: sql`excluded.status`,
            publishedAt: sql`excluded.published_at`,
            updatedAt: new Date(),
          },
        });
    }

    // 8e. Legal Magazines & Reviews (5 issues: 1 free discovery, 4 Socialeg Pro)
    for (const mag of LEGAL_MAGAZINES) {
      await db
        .insert(magazines)
        .values({
          id: mag.id,
          slug: mag.slug,
          title: mag.title,
          description: mag.description,
          issueNumber: mag.issueNumber,
          publishedDate: mag.publishedDate,
          coverImageUrl: mag.coverImageUrl || null,
          pdfUrl: mag.pdfUrl || null,
          isPremium: mag.isPremium,
          status: mag.status,
          downloadCount: mag.downloadCount,
        })
        .onConflictDoUpdate({
          target: magazines.id,
          set: {
            slug: sql`excluded.slug`,
            title: sql`excluded.title`,
            description: sql`excluded.description`,
            issueNumber: sql`excluded.issue_number`,
            publishedDate: sql`excluded.published_date`,
            isPremium: sql`excluded.is_premium`,
            status: sql`excluded.status`,
            updatedAt: new Date(),
          },
        });
    }

    // 8f. Initial Broadcast Notifications
    await db
      .insert(notifications)
      .values([
        {
          id: 'notif-welcome-2026-v2',
          userUid: null,
          title: 'Nouveautés Socialeg 2026 : Analyses, Revues PDF & Annuaire d’experts',
          body: 'Consultez gratuitement le Code du travail et le Code de prévoyance sociale en intégralité, et découvrez nos 10 analyses doctrinales, 5 numéros de la Revue Sociale et la prise de rendez-vous avec nos experts.',
          category: 'SYSTEME',
          linkPath: '/analyses',
          readByUids: [],
        },
        {
          id: 'notif-news-smig-2026',
          userUid: null,
          title: 'Actualité sociale : SMIG 2026, CNPS et réformes de protection sociale',
          body: 'Les 7 actualités juridiques vérifiées 2026 sont en ligne dans votre espace veille.',
          category: 'ACTUALITE',
          linkPath: '/actualites',
          readByUids: [],
        },
        {
          id: 'notif-pro-launch',
          userUid: null,
          title: 'Abonnement Socialeg Pro : CinetPay (Mobile Money CI) & Stripe disponibles',
          body: 'Débloquez l’intégralité des analyses doctrinales, revues PDF, 98 fiches pratiques, textes réglementaires avancés et exports PDF/Word officiels.',
          category: 'ABONNEMENT',
          linkPath: '/abonnements',
          readByUids: [],
        },
      ])
      .onConflictDoNothing();

    // 9. Glossary Entries
    for (let i = 0; i < GLOSSARY_ENTRIES.length; i += 1) {
      const g = GLOSSARY_ENTRIES[i];
      const id = `gloss-${i + 1}-${g.term
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '')}`;
      await db
        .insert(glossaryEntries)
        .values({
          id,
          term: g.term,
          letter: g.letter,
          domain: g.domain,
          definition: g.definition,
          legalReference: g.legalReference || null,
        })
        .onConflictDoUpdate({
          target: glossaryEntries.id,
          set: {
            legalReference: sql`excluded.legal_reference`,
            updatedAt: new Date(),
          },
        });
    }

    // 10. Official Sources
    for (const src of OFFICIAL_SOURCES) {
      await db
        .insert(officialSources)
        .values({
          id: src.id,
          name: src.name,
          acronym: src.acronym,
          category: src.category,
          url: src.url,
          availability: src.availability,
          reusePolicy: src.reusePolicy,
          verificationNotes: src.verificationNotes,
          lastCheckedAt: src.lastCheckedAt,
        })
        .onConflictDoNothing();
    }

    // 11. Initial Error Report, Contact Message, Audit Logs & Platform Settings
    await db
      .insert(errorReports)
      .values({
        id: 'rep-init-1',
        documentRef: 'Code du travail, Article 31.8',
        documentPath: '/codes/code-du-travail/articles/ct-art-31-8',
        category: 'SOURCE_MANQUANTE',
        description:
          'Ajouter le lien vers le numéro exact du JORCI ayant publié le Décret n° 2022-988 dès numérisation.',
        reporterEmail: 'veille@cabinet-abidjan.ci',
        status: 'OUVERT',
      })
      .onConflictDoNothing();

    await db
      .insert(contactMessages)
      .values({
        id: 'msg-init-1',
        senderName: 'Direction des Ressources Humaines — Abidjan',
        senderEmail: 'drh@entreprise-ci.example',
        organization: 'Secteur Industrie & Services',
        subject: 'Demande de précision sur la mise à jour de la DISA CNPS',
        message:
          'Bonjour, pouvez-vous confirmer la date limite annuelle de dépôt de la DISA auprès de la CNPS pour l’exercice en cours ?',
        status: 'NOUVEAU',
      })
      .onConflictDoNothing();

    await db
      .insert(auditLogs)
      .values([
        {
          id: 'audit-init-1',
          actor: 'Comité éditorial Socialeg',
          role: 'ADMIN_DOCUMENTAIRE',
          action: 'VERIFICATION_CORPUS',
          resourceType: 'legal_codes',
          target: 'Code du travail (Loi n° 2015-532)',
          details: 'Initialisation du corpus juridique vérifié dans PostgreSQL (Cloud SQL).',
        },
        {
          id: 'audit-corpus-socialeg-data-2026-11-29',
          actor: 'Comité éditorial Socialeg',
          role: 'SUPER_ADMIN',
          action: 'IMPORT_CORPUS_OFFICIEL',
          resourceType: 'corpus',
          target: `Corpus socialeg_data (${CORPUS_DATA_VERSION})`,
          details:
            'Intégration du corpus réel complet : 2 codes (562 articles), 44 textes législatifs et réglementaires, Convention collective interprofessionnelle 1977 (106 articles) et 98 fiches pratiques.',
        },
      ])
      .onConflictDoNothing();

    for (const s of DEFAULT_SETTINGS) {
      await db.insert(siteSettings).values(s).onConflictDoNothing();
    }

    await db
      .insert(siteSettings)
      .values({
        key: 'corpus_data_version',
        label: 'Version du corpus juridique',
        category: 'EDITORIAL',
        value: CORPUS_DATA_VERSION,
        description: 'Identifiant de synchronisation automatique du corpus officiel Socialeg en base PostgreSQL.',
        updatedBy: 'Système Socialeg',
      })
      .onConflictDoUpdate({
        target: siteSettings.key,
        set: {
          value: CORPUS_DATA_VERSION,
          updatedBy: 'Système Socialeg',
          updatedAt: new Date(),
        },
      });

    seeded = true;
  } catch (error) {
    console.error('Database seed failed:', error);
    throw new Error('Échec de l’initialisation du corpus en base de données.', { cause: error });
  }
}

export async function ensureDatabaseSeeded(): Promise<void> {
  if (seeded) return;
  if (!seedPromise) {
    seedPromise = runSeed(false).finally(() => {
      seedPromise = null;
    });
  }
  await seedPromise;
}

export async function reseedMissingCorpus(): Promise<void> {
  await runSeed(true);
}
