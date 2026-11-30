import type {
  CollectiveAgreement,
  CourtDecision,
  DocumentCategory,
  InternationalInstrument,
  LegalAnalysis,
  LegalCode,
  LegalDocument,
  LegalDomain,
  LegalMagazine,
  LegalStatus,
  NewsArticle,
  PracticalResource,
  SearchResultItem,
  TopicDossier,
} from '../types/legal';

export interface SearchCorpus {
  codes: LegalCode[];
  documents: LegalDocument[];
  decisions: CourtDecision[];
  agreements: CollectiveAgreement[];
  instruments: InternationalInstrument[];
  topics: TopicDossier[];
  news: NewsArticle[];
  resources: PracticalResource[];
  analyses?: LegalAnalysis[];
  magazines?: LegalMagazine[];
}

export interface SearchQueryOptions {
  q?: string;
  type?: DocumentCategory | 'TOUS';
  domain?: LegalDomain | 'TOUS';
  status?: LegalStatus | 'TOUS';
  authority?: string;
  dateFrom?: string;
  dateTo?: string;
  sort?: 'relevance' | 'publicationDate' | 'effectiveDate';
}

const LEGAL_SYNONYMS: Record<string, string[]> = {
  smig: ['salaire minimum', '75 000', 'remuneration'],
  cdd: ['duree determinee', 'terme precis', 'terme imprecis'],
  cdi: ['duree indeterminee'],
  cnps: ['prevoyance sociale', 'cotisations sociales', 'retraite'],
  cmu: ['couverture maladie universelle', 'cnam', 'assurance maladie'],
  maternite: ['grossesse', 'accouchement', 'allaitement'],
  licenciement: ['rupture', 'preavis', 'indemnite', 'motif economique'],
  retraite: ['vieillesse', 'pension', '60 ans', 'reversion'],
  accident: ['trajet', 'maladie professionnelle', '48 heures'],
  conge: ['conges payes', '2,2 jours', 'repos'],
  essai: ['periode d essai', 'engagement a l essai'],
  syndicat: ['liberte syndicale', 'delegue du personnel', 'c087'],
};

export function normalizeText(input: string): string {
  return input
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[’']/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function extractQueryTokens(rawQuery: string): {
  exactPhrases: string[];
  tokens: string[];
  expandedTokens: string[];
  articleRefCandidate: string | null;
} {
  const exactPhrases: string[] = [];
  const quoteRegex = /"([^"]+)"/g;
  let match: RegExpExecArray | null;
  let stripped = rawQuery;
  while ((match = quoteRegex.exec(rawQuery)) !== null) {
    const phrase = normalizeText(match[1]);
    if (phrase) exactPhrases.push(phrase);
    stripped = stripped.replace(match[0], ' ');
  }

  const normalized = normalizeText(stripped);
  const articleMatch = normalized.match(/(?:art(?:icle)?\.?\s*)?(\d+(?:\.\d+)?)/i);
  const articleRefCandidate = articleMatch ? articleMatch[1] : null;

  const stopWords = new Set(['de', 'du', 'la', 'le', 'les', 'des', 'un', 'une', 'et', 'en', 'au', 'aux', 'pour', 'par', 'sur', 'a', 'l', 'd']);
  const tokens = normalized
    .split(/[^a-z0-9.]+/)
    .filter((t) => t.length >= 2 && !stopWords.has(t));

  const expandedSet = new Set<string>(tokens);
  for (const token of tokens) {
    if (LEGAL_SYNONYMS[token]) {
      for (const syn of LEGAL_SYNONYMS[token]) {
        expandedSet.add(normalizeText(syn));
      }
    }
  }

  return {
    exactPhrases,
    tokens,
    expandedTokens: Array.from(expandedSet),
    articleRefCandidate,
  };
}

export function buildExcerpt(body: string, rawQuery: string, maxLength = 210): string {
  if (!body) return '';
  const clean = body.replace(/\s+/g, ' ').trim();
  if (!rawQuery.trim()) {
    return clean.length > maxLength ? `${clean.slice(0, maxLength).trim()}…` : clean;
  }

  const normBody = normalizeText(clean);
  const { exactPhrases, tokens } = extractQueryTokens(rawQuery);
  const targets = [...exactPhrases, ...tokens];

  let matchIndex = -1;
  for (const target of targets) {
    const idx = normBody.indexOf(target);
    if (idx !== -1) {
      matchIndex = idx;
      break;
    }
  }

  if (matchIndex === -1) {
    return clean.length > maxLength ? `${clean.slice(0, maxLength).trim()}…` : clean;
  }

  const start = Math.max(0, matchIndex - 55);
  const end = Math.min(clean.length, start + maxLength);
  const prefix = start > 0 ? '…' : '';
  const suffix = end < clean.length ? '…' : '';
  return `${prefix}${clean.slice(start, end).trim()}${suffix}`;
}

function indexCorpus(corpus: SearchCorpus): Array<SearchResultItem & { searchableText: string; normalizedRef: string }> {
  const items: Array<SearchResultItem & { searchableText: string; normalizedRef: string }> = [];

  for (const code of corpus.codes) {
    items.push({
      id: `code:${code.id}`,
      type: 'CODE',
      domain: code.domain,
      title: code.title,
      reference: code.reference,
      date: code.publicationDate,
      effectiveDate: code.effectiveDate,
      status: code.status,
      source: code.officialSource,
      authority: code.issuingAuthority,
      excerpt: code.description,
      path: `/codes/${code.slug}`,
      score: 0,
      searchableText: normalizeText(`${code.title} ${code.officialTitle} ${code.reference} ${code.description}`),
      normalizedRef: normalizeText(code.reference),
    });

    for (const art of code.articles) {
      const currentVersion = art.versions[0];
      const fullContent = currentVersion ? currentVersion.content.join(' ') : '';
      const commentary = art.editorialCommentary?.summary || '';
      items.push({
        id: `article:${art.id}`,
        type: 'CODE',
        domain: code.domain,
        title: `${art.number} — ${art.title || code.title}`,
        reference: `${code.title}, ${art.number} (${code.reference})`,
        date: art.effectiveDate,
        effectiveDate: art.effectiveDate,
        status: art.status,
        source: art.officialSource,
        authority: code.issuingAuthority,
        excerpt: fullContent,
        path: `/codes/${code.slug}/articles/${art.id}`,
        score: 0,
        searchableText: normalizeText(
          `${code.title} ${art.number} ${art.title || ''} ${art.hierarchyPath.join(' ')} ${fullContent} ${commentary}`
        ),
        normalizedRef: normalizeText(`${art.number} ${art.sourceReference}`),
      });
    }
  }

  for (const doc of corpus.documents) {
    if (doc.workflowStatus !== 'PUBLIE') continue;
    const latestText = doc.versions[0]?.sections.map((s) => `${s.heading} ${s.paragraphs.join(' ')}`).join(' ') || '';
    items.push({
      id: `doc:${doc.id}`,
      type: doc.category,
      domain: doc.domain,
      title: doc.title,
      reference: doc.reference,
      date: doc.publicationDate,
      effectiveDate: doc.effectiveDate,
      status: doc.status,
      source: doc.officialSource,
      authority: doc.issuingAuthority,
      excerpt: doc.summary,
      path: `/textes/${doc.slug}`,
      score: 0,
      searchableText: normalizeText(`${doc.title} ${doc.officialTitle} ${doc.reference} ${doc.summary} ${doc.keywords.join(' ')} ${latestText}`),
      normalizedRef: normalizeText(doc.reference),
    });
  }

  for (const dec of corpus.decisions) {
    items.push({
      id: `jp:${dec.id}`,
      type: 'JURISPRUDENCE',
      domain: dec.domain,
      title: dec.title,
      reference: dec.decisionNumber,
      date: dec.decisionDate,
      effectiveDate: dec.decisionDate,
      status: dec.status,
      source: dec.source,
      jurisdiction: dec.jurisdiction,
      authority: dec.jurisdiction,
      excerpt: dec.editorialSummary,
      path: `/jurisprudence/${dec.slug}`,
      score: 0,
      searchableText: normalizeText(
        `${dec.title} ${dec.jurisdiction} ${dec.litigationNature} ${dec.keywords.join(' ')} ${dec.facts} ${dec.motifs} ${dec.editorialSummary}`
      ),
      normalizedRef: normalizeText(dec.decisionNumber),
    });
  }

  for (const cc of corpus.agreements) {
    const provisionsText = cc.keyProvisions.map((p) => `${p.articleRef} ${p.title} ${p.content}`).join(' ');
    items.push({
      id: `cc:${cc.id}`,
      type: 'CONVENTION_COLLECTIVE',
      domain: 'RELATIONS_COLLECTIVES',
      title: cc.title,
      reference: `Signée le ${cc.signatureDate} · ${cc.sector}`,
      date: cc.signatureDate,
      effectiveDate: cc.effectiveDate,
      status: cc.status,
      source: cc.officialSource,
      sector: cc.sector,
      authority: cc.signatories.employers.join(', '),
      excerpt: cc.summary,
      path: `/conventions-collectives/${cc.slug}`,
      score: 0,
      searchableText: normalizeText(`${cc.title} ${cc.sector} ${cc.branch} ${cc.summary} ${provisionsText}`),
      normalizedRef: normalizeText(`${cc.title} ${cc.signatureDate}`),
    });
  }

  for (const intl of corpus.instruments) {
    items.push({
      id: `intl:${intl.id}`,
      type: 'NORME_INTERNATIONALE',
      domain: 'NORMES_INTERNATIONALES',
      title: `${intl.code} — ${intl.title}`,
      reference: `${intl.organization} · ${intl.code}`,
      date: intl.ratificationDate || intl.adoptionDate,
      effectiveDate: intl.entryIntoForceCI || intl.adoptionDate,
      status: intl.status,
      source: intl.officialSource,
      authority: intl.organization,
      excerpt: intl.summary,
      path: `/normes-internationales/${intl.slug}`,
      score: 0,
      searchableText: normalizeText(`${intl.code} ${intl.title} ${intl.summary} ${intl.keyObligations.join(' ')} ${intl.domesticApplicability}`),
      normalizedRef: normalizeText(intl.code),
    });
  }

  for (const topic of corpus.topics) {
    items.push({
      id: `topic:${topic.id}`,
      type: 'THEMATIQUE',
      domain: topic.domain,
      title: topic.title,
      reference: 'Encyclopédie thématique Socialeg',
      date: topic.updatedAt,
      effectiveDate: topic.updatedAt,
      status: 'EN_VIGUEUR',
      source: 'Rédaction juridique Socialeg',
      excerpt: topic.shortDescription,
      path: `/thematiques/${topic.slug}`,
      score: 0,
      searchableText: normalizeText(
        `${topic.title} ${topic.shortDescription} ${topic.definition} ${topic.legalFramework} ${topic.conditions.join(' ')}`
      ),
      normalizedRef: normalizeText(topic.slug),
    });
  }

  for (const news of corpus.news) {
    items.push({
      id: `news:${news.id}`,
      type: 'ACTUALITE',
      domain: 'DROIT_DU_TRAVAIL',
      title: news.title,
      reference: news.sourceRef,
      date: news.publishedAt,
      effectiveDate: news.publishedAt,
      status: news.stage === 'EN_VIGUEUR' ? 'EN_VIGUEUR' : 'STATUT_A_VERIFIER',
      source: news.source,
      excerpt: news.summary,
      path: `/actualites/${news.slug}`,
      score: 0,
      searchableText: normalizeText(`${news.title} ${news.summary} ${news.body.join(' ')} ${news.sourceRef}`),
      normalizedRef: normalizeText(news.sourceRef),
    });
  }

  for (const res of corpus.resources) {
    const isModel = res.kind === 'MODELE_DOCUMENT' || res.kind === 'FORMULAIRE_ADMINISTRATIF';
    items.push({
      id: `res:${res.id}`,
      type: 'RESSOURCE',
      domain: 'DROIT_DU_TRAVAIL',
      title: res.title,
      reference: isModel ? 'Modèle de document Socialeg' : 'Fiche pratique Socialeg',
      date: res.updatedAt,
      effectiveDate: res.updatedAt,
      status: 'EN_VIGUEUR',
      source: 'Socialeg Éditions',
      excerpt: res.summary,
      path: isModel ? `/modeles/${res.slug}` : `/fiches-pratiques/${res.slug}`,
      score: 0,
      searchableText: normalizeText(`${res.title} ${res.summary} ${res.sections.map((s) => `${s.heading} ${s.items.join(' ')}`).join(' ')}`),
      normalizedRef: normalizeText(res.slug),
    });
  }

  for (const analysis of corpus.analyses || []) {
    if (analysis.status !== 'PUBLISHED') continue;
    items.push({
      id: `analysis:${analysis.id}`,
      type: 'ANALYSE',
      domain: 'DROIT_DU_TRAVAIL',
      title: analysis.title,
      reference: analysis.isPremium ? 'Analyse doctrinale · Socialeg Pro' : 'Analyse doctrinale · Accès libre',
      date: analysis.publishedAt,
      effectiveDate: analysis.publishedAt,
      status: 'EN_VIGUEUR',
      source: 'Comité d’experts Socialeg',
      excerpt: analysis.excerpt,
      path: `/analyses/${analysis.slug}`,
      score: 0,
      searchableText: normalizeText(`${analysis.title} ${analysis.excerpt} ${analysis.content}`),
      normalizedRef: normalizeText(analysis.slug),
    });
  }

  for (const mag of corpus.magazines || []) {
    if (mag.status !== 'PUBLISHED') continue;
    items.push({
      id: `mag:${mag.id}`,
      type: 'REVUE',
      domain: 'DROIT_DU_TRAVAIL',
      title: `${mag.title} (${mag.issueNumber})`,
      reference: mag.isPremium ? `Revue Sociale · ${mag.issueNumber} · Pro` : `Revue Sociale · ${mag.issueNumber}`,
      date: mag.publishedDate,
      effectiveDate: mag.publishedDate,
      status: 'EN_VIGUEUR',
      source: 'Socialeg Éditions',
      excerpt: mag.description,
      path: `/revues`,
      score: 0,
      searchableText: normalizeText(`${mag.title} ${mag.issueNumber} ${mag.description}`),
      normalizedRef: normalizeText(`${mag.issueNumber} ${mag.slug}`),
    });
  }

  return items;
}

export function searchLegalCorpus(corpus: SearchCorpus, options: SearchQueryOptions): SearchResultItem[] {
  const indexed = indexCorpus(corpus);
  const rawQuery = (options.q || '').trim();
  const normalizedQuery = normalizeText(rawQuery);
  const { exactPhrases, tokens, expandedTokens, articleRefCandidate } = extractQueryTokens(rawQuery);

  const results: SearchResultItem[] = [];

  for (const item of indexed) {
    if (options.type && options.type !== 'TOUS' && item.type !== options.type) continue;
    if (options.domain && options.domain !== 'TOUS' && item.domain !== options.domain) continue;
    if (options.status && options.status !== 'TOUS' && item.status !== options.status) continue;
    if (options.authority && options.authority.trim()) {
      const authNorm = normalizeText(options.authority);
      if (!normalizeText(item.authority || item.source).includes(authNorm)) continue;
    }
    if (options.dateFrom && item.date < options.dateFrom) continue;
    if (options.dateTo && item.date > options.dateTo) continue;

    let score = 0;
    let isExactRefMatch = false;

    if (!normalizedQuery) {
      score = 1;
    } else {
      const normTitle = normalizeText(item.title);

      // Priority 1: Exact article or legal reference match
      if (articleRefCandidate) {
        const refRegex = new RegExp(`\\b(?:article\\s+)?${articleRefCandidate.replace('.', '\\.')}\\b`, 'i');
        if (refRegex.test(item.normalizedRef) || refRegex.test(normTitle)) {
          score += 120;
          isExactRefMatch = true;
        }
      }

      if (item.normalizedRef.includes(normalizedQuery)) {
        score += 90;
        isExactRefMatch = true;
      }

      // Exact phrase checks (mandatory if user put quotes)
      let missedExactPhrase = false;
      for (const phrase of exactPhrases) {
        if (item.searchableText.includes(phrase)) {
          score += 65;
        } else {
          missedExactPhrase = true;
        }
      }
      if (missedExactPhrase) continue;

      // Full query substring match in title or body
      if (normTitle.includes(normalizedQuery)) {
        score += 55;
      } else if (item.searchableText.includes(normalizedQuery)) {
        score += 35;
      }

      // Token matches
      let matchedCoreTokens = 0;
      for (const token of tokens) {
        if (normTitle.includes(token)) {
          score += 20;
          matchedCoreTokens++;
        } else if (item.searchableText.includes(token)) {
          score += 10;
          matchedCoreTokens++;
        }
      }

      // Expanded legal synonym matches
      for (const syn of expandedTokens) {
        if (!tokens.includes(syn) && item.searchableText.includes(syn)) {
          score += 8;
        }
      }

      // Ensure meaningful match when tokens exist
      if (score === 0 || (tokens.length > 1 && matchedCoreTokens === 0 && score < 16)) {
        continue;
      }

      // Slight preference for primary legal texts (codes & statutes) on ties
      if (item.type === 'CODE' || item.type === 'LOI' || item.type === 'DECRET' || item.type === 'ORDONNANCE') {
        score += 4;
      }
    }

    results.push({
      id: item.id,
      type: item.type,
      domain: item.domain,
      title: item.title,
      reference: item.reference,
      date: item.date,
      effectiveDate: item.effectiveDate,
      status: item.status,
      source: item.source,
      authority: item.authority,
      jurisdiction: item.jurisdiction,
      sector: item.sector,
      excerpt: buildExcerpt(item.excerpt, rawQuery),
      path: item.path,
      score,
      isExactRefMatch,
    });
  }

  const sortMode = options.sort || 'relevance';
  results.sort((a, b) => {
    if (sortMode === 'publicationDate') {
      return b.date.localeCompare(a.date);
    }
    if (sortMode === 'effectiveDate') {
      return (b.effectiveDate || b.date).localeCompare(a.effectiveDate || a.date);
    }
    if (b.score !== a.score) return b.score - a.score;
    return b.date.localeCompare(a.date);
  });

  return results;
}
