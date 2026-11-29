import { count } from 'drizzle-orm';
import { db } from './index.ts';
import {
  auditLogs,
  codeArticles,
  collectiveAgreements,
  contactMessages,
  courtDecisions,
  errorReports,
  glossaryEntries,
  internationalInstruments,
  legalCodes,
  legalDocuments,
  newsArticles,
  officialSources,
  practicalResources,
  siteSettings,
  topicDossiers,
} from './schema.ts';
import { LEGAL_CODES } from '../data/codesData.ts';
import { LEGAL_DOCUMENTS } from '../data/legislationData.ts';
import {
  COLLECTIVE_AGREEMENTS,
  COURT_DECISIONS,
  INTERNATIONAL_INSTRUMENTS,
} from '../data/collectiveAndIntlData.ts';
import {
  NEWS_ARTICLES,
  PRACTICAL_RESOURCES,
  TOPIC_DOSSIERS,
} from '../data/topicsAndResourcesData.ts';
import { GLOSSARY_ENTRIES, OFFICIAL_SOURCES } from '../data/sources.ts';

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

async function runSeed(forceCheckAll = false): Promise<void> {
  try {
    if (!forceCheckAll) {
      const [{ total }] = await db.select({ total: count() }).from(legalCodes);
      if (Number(total) > 0) {
        seeded = true;
        return;
      }
    }

    // 1. Legal Codes & Articles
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
        })
        .onConflictDoNothing();

      for (let i = 0; i < code.articles.length; i += 1) {
        const art = code.articles[i];
        await db
          .insert(codeArticles)
          .values({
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
          })
          .onConflictDoNothing();
      }
    }

    // 2. Legal Documents (including editorial draft in verification queue)
    const docsToSeed = [
      ...LEGAL_DOCUMENTS,
      {
        id: 'doc-draft-arrete-sst',
        slug: 'projet-fiche-arrete-comite-sante-securite',
        title: 'Arrêté relatif au fonctionnement des Comités de Santé et Sécurité au Travail (CSST)',
        officialTitle: 'Notice en cours de vérification — Arrêté d’application sur les CSST',
        category: 'ARRETE' as const,
        domain: 'DROIT_DU_TRAVAIL' as const,
        reference: 'Arrêté MEPS — Référence JORCI à vérifier',
        adoptionDate: '2026-09-10',
        publicationDate: '2026-09-10',
        effectiveDate: '2026-09-10',
        issuingAuthority: 'Ministère de l’Emploi et de la Protection sociale',
        officialSource: 'MEPS (Extraction préliminaire)',
        sourceReference: 'En attente de collationnement sur le numéro JORCI officiel',
        pdfAvailable: false,
        pdfNotice: 'Import en attente de validation juridique par un juriste validateur.',
        status: 'STATUT_A_VERIFIER' as const,
        consolidationType: 'CONSOLIDATION_SOCIALEG' as const,
        lastVerifiedAt: '2026-10-18',
        summary: 'Document importé en file de vérification éditoriale : rappel des seuils d’effectifs et missions des CSST.',
        keywords: ['CSST', 'santé au travail', 'sécurité', 'prévention'],
        relatedSlugs: ['loi-2015-532-code-travail'],
        workflowStatus: 'EN_VERIFICATION' as const,
        isDemoData: true,
        versions: [
          {
            id: 'v-draft-csst',
            versionLabel: 'Extraction en cours de contrôle',
            validFrom: '2026-09-10',
            modifyingText: 'Import structuré initial',
            sourceJustification: 'Contrôle JORCI requis avant validation',
            consolidationType: 'CONSOLIDATION_SOCIALEG' as const,
            validatedBy: 'En attente',
            validatedAt: '2026-10-18',
            status: 'STATUT_A_VERIFIER' as const,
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
    ];

    for (const doc of docsToSeed) {
      await db
        .insert(legalDocuments)
        .values({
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
        })
        .onConflictDoNothing();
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

    // 4. Collective Agreements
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
        .onConflictDoNothing();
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
        .onConflictDoNothing();
    }

    // 7. News Articles
    for (const news of NEWS_ARTICLES) {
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
        .onConflictDoNothing();
    }

    // 8. Practical Resources
    for (const res of PRACTICAL_RESOURCES) {
      await db
        .insert(practicalResources)
        .values({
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
        })
        .onConflictDoNothing();
    }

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
        .onConflictDoNothing();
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
          id: 'audit-init-2',
          actor: 'Éditeur juridique',
          role: 'EDITEUR_JURIDIQUE',
          action: 'SOUMISSION_VERIFICATION',
          resourceType: 'legal_documents',
          target: 'Arrêté CSST (doc-draft-arrete-sst)',
          details: 'Passage de IMPORTE à EN_VERIFICATION pour contrôle sur source officielle JORCI.',
        },
      ])
      .onConflictDoNothing();

    for (const s of DEFAULT_SETTINGS) {
      await db.insert(siteSettings).values(s).onConflictDoNothing();
    }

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
