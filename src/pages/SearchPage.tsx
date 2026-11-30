import React, { useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { Bookmark, RotateCcw, Search } from 'lucide-react';
import { extractQueryTokens, normalizeText, searchLegalCorpus } from '../lib/searchEngine';
import { formatFrenchDate } from '../lib/versionDiff';
import { useApp } from '../context/AppContext';
import { Breadcrumbs, CATEGORY_LABELS, LegalStatusText } from '../components/LegalBadges';
import type { DocumentCategory, LegalDomain, LegalStatus } from '../types/legal';

function HighlightedText({ text, query }: { text: string; query: string }) {
  if (!query.trim()) return <>{text}</>;
  const { exactPhrases, tokens } = extractQueryTokens(query);
  const terms = [...exactPhrases, ...tokens].filter((t) => t.length >= 2);
  if (!terms.length) return <>{text}</>;

  const words = text.split(/(\s+)/);
  return (
    <>
      {words.map((chunk, idx) => {
        const normChunk = normalizeText(chunk);
        const matched = normChunk.length >= 2 && terms.some((t) => normChunk.includes(t));
        return matched ? (
          <mark key={idx} className="bg-primary-subtle text-primary px-0.5 rounded-[2px] font-medium">
            {chunk}
          </mark>
        ) : (
          <React.Fragment key={idx}>{chunk}</React.Fragment>
        );
      })}
    </>
  );
}

export function SearchPage() {
  const {
    codes,
    publishedDocuments,
    decisions,
    agreements,
    instruments,
    topics,
    news,
    resources,
    hrTools,
    toolsEnabled,
    saveSearch,
  } = useApp();
  const location = useLocation();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const isAdvancedRoute = location.pathname === '/recherche-avancee';

  const [q, setQ] = useState(searchParams.get('q') || '');
  const [type, setType] = useState<DocumentCategory | 'TOUS' | 'OUTILS_RH'>(
    (searchParams.get('type') as DocumentCategory | 'OUTILS_RH') || 'TOUS'
  );
  const [domain, setDomain] = useState<LegalDomain | 'TOUS'>((searchParams.get('domain') as LegalDomain) || 'TOUS');
  const [status, setStatus] = useState<LegalStatus | 'TOUS'>((searchParams.get('status') as LegalStatus) || 'TOUS');
  const [authority, setAuthority] = useState(searchParams.get('authority') || '');
  const [dateFrom, setDateFrom] = useState(searchParams.get('dateFrom') || '');
  const [dateTo, setDateTo] = useState(searchParams.get('dateTo') || '');
  const [sort, setSort] = useState<'relevance' | 'publicationDate' | 'effectiveDate'>(
    (searchParams.get('sort') as 'relevance' | 'publicationDate' | 'effectiveDate') || 'relevance'
  );
  const [savedNotice, setSavedNotice] = useState(false);

  useEffect(() => {
    setQ(searchParams.get('q') || '');
    setType((searchParams.get('type') as DocumentCategory | 'OUTILS_RH') || 'TOUS');
    setDomain((searchParams.get('domain') as LegalDomain) || 'TOUS');
    setStatus((searchParams.get('status') as LegalStatus) || 'TOUS');
    setAuthority(searchParams.get('authority') || '');
    setDateFrom(searchParams.get('dateFrom') || '');
    setDateTo(searchParams.get('dateTo') || '');
    setSort((searchParams.get('sort') as 'relevance' | 'publicationDate' | 'effectiveDate') || 'relevance');
  }, [searchParams]);

  const applyParams = (overrides?: Partial<Record<string, string>>) => {
    const next = new URLSearchParams();
    const state = {
      q,
      type,
      domain,
      status,
      authority,
      dateFrom,
      dateTo,
      sort,
      ...overrides,
    };
    if (state.q.trim()) next.set('q', state.q.trim());
    if (state.type !== 'TOUS') next.set('type', state.type);
    if (state.domain !== 'TOUS') next.set('domain', state.domain);
    if (state.status !== 'TOUS') next.set('status', state.status);
    if (state.authority.trim()) next.set('authority', state.authority.trim());
    if (state.dateFrom) next.set('dateFrom', state.dateFrom);
    if (state.dateTo) next.set('dateTo', state.dateTo);
    if (state.sort !== 'relevance') next.set('sort', state.sort);

    if (isAdvancedRoute) {
      navigate(`/recherche${next.toString() ? `?${next.toString()}` : ''}`);
    } else {
      setSearchParams(next);
    }
  };

  const resetFilters = () => {
    setQ('');
    setType('TOUS');
    setDomain('TOUS');
    setStatus('TOUS');
    setAuthority('');
    setDateFrom('');
    setDateTo('');
    setSort('relevance');
    setSearchParams(new URLSearchParams());
  };

  const urlType: DocumentCategory | 'TOUS' | 'OUTILS_RH' =
    (searchParams.get('type') as DocumentCategory | 'OUTILS_RH' | null) || 'TOUS';
  const activeQuery = searchParams.get('q') || '';

  const matchingHrTools = useMemo(() => {
    if (!toolsEnabled) return [];
    const active = hrTools.filter((t) => t.isActive !== false);
    if (urlType !== 'TOUS' && urlType !== 'OUTILS_RH') return [];
    const normQ = normalizeText(activeQuery);
    if (!normQ) {
      return urlType === 'OUTILS_RH' ? active : [];
    }
    const { tokens } = extractQueryTokens(activeQuery);
    return active.filter((tool) => {
      const haystack = normalizeText(
        `${tool.title} ${tool.shortTitle || ''} ${tool.tagline} ${tool.legalRef} ${tool.audience || ''} ${tool.slug} simulateur outil calcul rh paie contrat indemnite conformite`
      );
      return tokens.some((tok) => tok.length >= 2 && haystack.includes(tok));
    });
  }, [hrTools, toolsEnabled, urlType, activeQuery]);

  const results = useMemo(() => {
    if (urlType === 'OUTILS_RH') return [];
    return searchLegalCorpus(
      {
        codes,
        documents: publishedDocuments,
        decisions,
        agreements,
        instruments,
        topics,
        news,
        resources,
      },
      {
        q: activeQuery,
        type: (urlType as DocumentCategory | 'TOUS') || 'TOUS',
        domain: (searchParams.get('domain') as LegalDomain) || 'TOUS',
        status: (searchParams.get('status') as LegalStatus) || 'TOUS',
        authority: searchParams.get('authority') || undefined,
        dateFrom: searchParams.get('dateFrom') || undefined,
        dateTo: searchParams.get('dateTo') || undefined,
        sort: (searchParams.get('sort') as 'relevance' | 'publicationDate' | 'effectiveDate') || 'relevance',
      }
    );
  }, [codes, publishedDocuments, decisions, agreements, instruments, topics, news, resources, searchParams, urlType, activeQuery]);

  const handleSaveCurrentSearch = () => {
    const label = activeQuery ? `Recherche : « ${activeQuery} »` : `Filtre documentaire (${type})`;
    const qs = searchParams.toString() ? `?${searchParams.toString()}` : '';
    saveSearch(label, qs);
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 2400);
  };

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-8">
      <Breadcrumbs
        items={[
          { label: 'Accueil', to: '/' },
          { label: isAdvancedRoute ? 'Recherche avancée' : 'Recherche juridique' },
        ]}
      />

      <div className="pb-6 border-b border-border">
        <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-foreground">
          {isAdvancedRoute ? 'Recherche documentaire avancée' : 'Moteur de recherche juridique'}
        </h1>
        <p className="text-sm sm:text-base text-muted-foreground mt-1.5">
          Recherche plein texte sur les codes, lois, conventions, modèles RH et simulateurs opérationnels du droit social.
        </p>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            applyParams();
          }}
          className="g-search-surface mt-6 flex flex-col sm:flex-row sm:items-center rounded-xl overflow-hidden p-1.5"
        >
          <div className="flex-1 flex items-center pl-3">
            <Search className="w-4 h-4 text-muted-foreground shrink-0 hidden sm:block" aria-hidden="true" />
            <label htmlFor="search-page-query" className="sr-only">
              Termes de recherche
            </label>
            <input
              id="search-page-query"
              type="search"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder='Ex. simulateur licenciement, paie ITS, contrat CDD, Article 23.5, CNPS…'
              className="flex-1 h-11 px-3 text-sm sm:text-base text-foreground placeholder:text-muted-foreground bg-transparent border-0 focus:shadow-none focus:border-transparent"
            />
          </div>
          <button
            type="submit"
            className="g-btn-primary h-10 px-6 text-sm font-medium inline-flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer"
          >
            <Search className="w-4 h-4" aria-hidden="true" />
            <span>Rechercher</span>
          </button>
        </form>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mt-6">
        {/* Faceted Filters Panel */}
        <aside className="lg:col-span-3 space-y-5 g-card p-5 self-start">
          <div className="flex items-center justify-between border-b border-border-subtle pb-2.5">
            <h2 className="font-sans text-sm font-semibold text-foreground">Filtres documentaires</h2>
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-1 text-xs text-primary hover:text-foreground cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" aria-hidden="true" />
              <span>Réinitialiser</span>
            </button>
          </div>

          <div>
            <label htmlFor="filter-type" className="block text-xs font-semibold text-foreground mb-1">
              Type de document
            </label>
            <select
              id="filter-type"
              value={type}
              onChange={(e) => {
                const v = e.target.value as DocumentCategory | 'TOUS' | 'OUTILS_RH';
                setType(v);
                if (!isAdvancedRoute) applyParams({ type: v });
              }}
              className="w-full border border-border bg-white rounded-md px-2.5 py-2 text-sm"
            >
              <option value="TOUS">Tous les contenus</option>
              {toolsEnabled && <option value="OUTILS_RH">Simulateurs &amp; Outils RH</option>}
              <option value="RESSOURCE">Modèles &amp; Fiches pratiques</option>
              <option value="CODE">Codes et articles</option>
              <option value="LOI">Lois</option>
              <option value="ORDONNANCE">Ordonnances</option>
              <option value="DECRET">Décrets</option>
              <option value="ARRETE">Arrêtés</option>
              <option value="JURISPRUDENCE">Jurisprudence sociale</option>
              <option value="CONVENTION_COLLECTIVE">Conventions collectives</option>
              <option value="NORME_INTERNATIONALE">Normes internationales (OIT)</option>
              <option value="THEMATIQUE">Encyclopédie thématique</option>
              <option value="ACTUALITE">Actualités juridiques</option>
              <option value="ANALYSE">Analyses &amp; Doctrine</option>
              <option value="REVUE">Revues &amp; Magazines PDF</option>
            </select>
          </div>

          <div>
            <label htmlFor="filter-domain" className="block text-xs font-semibold text-foreground mb-1">
              Domaine juridique
            </label>
            <select
              id="filter-domain"
              value={domain}
              onChange={(e) => {
                const v = e.target.value as LegalDomain | 'TOUS';
                setDomain(v);
                if (!isAdvancedRoute) applyParams({ domain: v });
              }}
              className="w-full border border-border bg-white rounded-md px-2.5 py-2 text-sm"
            >
              <option value="TOUS">Tous les domaines</option>
              <option value="DROIT_DU_TRAVAIL">Droit du travail</option>
              <option value="PREVOYANCE_SOCIALE">Prévoyance sociale (CNPS)</option>
              <option value="PROTECTION_MALADIE">Couverture maladie (CMU)</option>
              <option value="RELATIONS_COLLECTIVES">Relations collectives</option>
              <option value="NORMES_INTERNATIONALES">Normes internationales</option>
            </select>
          </div>

          <div>
            <label htmlFor="filter-status" className="block text-xs font-semibold text-foreground mb-1">
              Statut juridique
            </label>
            <select
              id="filter-status"
              value={status}
              onChange={(e) => {
                const v = e.target.value as LegalStatus | 'TOUS';
                setStatus(v);
                if (!isAdvancedRoute) applyParams({ status: v });
              }}
              className="w-full border border-border bg-white rounded-md px-2.5 py-2 text-sm"
            >
              <option value="TOUS">Tous les statuts</option>
              <option value="EN_VIGUEUR">En vigueur</option>
              <option value="MODIFIE">Modifié</option>
              <option value="ABROGE">Abrogé</option>
              <option value="STATUT_A_VERIFIER">Statut à vérifier</option>
            </select>
          </div>

          <div>
            <label htmlFor="filter-authority" className="block text-xs font-semibold text-foreground mb-1">
              Autorité émettrice / Source
            </label>
            <input
              id="filter-authority"
              type="text"
              value={authority}
              onChange={(e) => setAuthority(e.target.value)}
              placeholder="Ex. JORCI, CNPS, OIT, Assemblée…"
              className="w-full border border-border bg-white rounded-md px-2.5 py-2 text-sm"
            />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label htmlFor="filter-date-from" className="block text-xs font-semibold text-foreground mb-1">
                Du
              </label>
              <input
                id="filter-date-from"
                type="date"
                value={dateFrom}
                onChange={(e) => setDateFrom(e.target.value)}
                className="w-full border border-border bg-white rounded-md px-2 py-1.5 text-xs tabular-nums"
              />
            </div>
            <div>
              <label htmlFor="filter-date-to" className="block text-xs font-semibold text-foreground mb-1">
                Au
              </label>
              <input
                id="filter-date-to"
                type="date"
                value={dateTo}
                onChange={(e) => setDateTo(e.target.value)}
                className="w-full border border-border bg-white rounded-md px-2 py-1.5 text-xs tabular-nums"
              />
            </div>
          </div>

          <button
            type="button"
            onClick={() => applyParams()}
            className="g-btn-primary w-full py-2.5 px-4 text-sm font-medium cursor-pointer"
          >
            Appliquer les filtres
          </button>
        </aside>

        {/* Documentary Results List */}
        <div className="lg:col-span-9">
          <div className="flex flex-wrap items-center justify-between gap-4 pb-3 border-b border-border">
            <p className="text-sm text-foreground tabular-nums">
              <span className="font-semibold">{results.length + matchingHrTools.length}</span> résultat{results.length + matchingHrTools.length > 1 ? 's' : ''}
              {activeQuery ? (
                <>
                  {' '}pour <span className="font-semibold text-primary">« {activeQuery} »</span>
                </>
              ) : null}
            </p>

            <div className="flex items-center gap-4">
              <button
                type="button"
                onClick={handleSaveCurrentSearch}
                className="g-btn-tonal inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium hover:text-primary cursor-pointer whitespace-nowrap"
              >
                <Bookmark className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{savedNotice ? 'Recherche enregistrée' : 'Sauvegarder la recherche'}</span>
              </button>

              <div className="flex items-center gap-2">
                <label htmlFor="sort-results" className="text-xs text-muted-foreground">
                  Trier par :
                </label>
                <select
                  id="sort-results"
                  value={sort}
                  onChange={(e) => {
                    const nextSort = e.target.value as 'relevance' | 'publicationDate' | 'effectiveDate';
                    setSort(nextSort);
                    applyParams({ sort: nextSort });
                  }}
                  className="border border-border rounded-lg px-2.5 py-1.5 text-xs bg-white text-foreground"
                >
                  <option value="relevance">Pertinence</option>
                  <option value="publicationDate">Date de publication</option>
                  <option value="effectiveDate">Date d’entrée en vigueur</option>
                </select>
              </div>
            </div>
          </div>

          {matchingHrTools.length > 0 && (
            <div className="mt-5 mb-6 bg-surface-secondary border border-border-subtle rounded-xl p-4 sm:p-5">
              <div className="flex items-center justify-between gap-3 pb-2.5 border-b border-border-subtle">
                <p className="text-xs font-semibold uppercase tracking-wider text-primary">
                  Simulateurs &amp; Outils RH correspondants ({matchingHrTools.length})
                </p>
                <Link to="/outils" className="text-xs font-medium text-brand-blue hover:underline whitespace-nowrap">
                  Toute la suite RH →
                </Link>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-3">
                {matchingHrTools.map((tool) => (
                  <Link
                    key={tool.slug}
                    to={`/outils/${tool.slug}`}
                    className="group bg-surface border border-border-subtle hover:border-primary/40 rounded-lg p-3.5 transition-colors hover:no-underline flex flex-col justify-between"
                  >
                    <div>
                      <p className="text-[11px] font-mono text-muted-foreground">{tool.legalRef}</p>
                      <h3 className="font-serif text-base font-semibold text-foreground group-hover:text-primary mt-0.5">
                        {tool.title}
                      </h3>
                      <p className="text-xs text-muted-foreground mt-1 line-clamp-2 leading-relaxed">
                        {tool.tagline}
                      </p>
                    </div>
                    <span className="mt-2.5 inline-flex items-center gap-1 text-xs font-semibold text-primary">
                      Ouvrir le simulateur →
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          )}

          {results.length === 0 && matchingHrTools.length === 0 ? (
            <div className="g-card mt-5 p-8 text-center">
              <h2 className="font-serif text-xl text-foreground">Aucun résultat ne correspond à vos critères</h2>
              <p className="text-sm text-muted-foreground mt-2 max-w-lg mx-auto">
                Essayez des termes plus généraux, supprimez les guillemets, vérifiez un numéro d’article (ex. « Article 15.4 ») ou réinitialisez les filtres documentaires.
              </p>
              <button
                type="button"
                onClick={resetFilters}
                className="g-btn-tonal mt-5 px-4 py-2 text-sm font-medium hover:text-primary cursor-pointer"
              >
                Afficher tout le corpus indexé
              </button>
            </div>
          ) : results.length > 0 ? (
            <ol className="space-y-2 mt-3">
              {results.map((item) => (
                <li key={item.id} className="g-row p-4 -mx-4">
                  <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-muted-foreground tabular-nums">
                    <span className="font-semibold text-primary uppercase tracking-wide">
                      {CATEGORY_LABELS[item.type]}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono text-[11px] text-foreground">{item.reference}</span>
                    <span aria-hidden="true">·</span>
                    <span>{formatFrenchDate(item.date)}</span>
                    <span aria-hidden="true">·</span>
                    <LegalStatusText status={item.status} />
                    {item.isExactRefMatch && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="text-primary font-semibold">Correspondance exacte de référence</span>
                      </>
                    )}
                  </div>

                  <h2 className="font-serif text-xl font-medium text-foreground mt-1.5 leading-snug">
                    <Link to={item.path} className="hover:text-primary hover:underline">
                      <HighlightedText text={item.title} query={activeQuery} />
                    </Link>
                  </h2>

                  <p className="text-sm text-foreground/85 mt-1.5 leading-relaxed">
                    <HighlightedText text={item.excerpt} query={activeQuery} />
                  </p>

                  <div className="mt-2 text-xs text-muted-foreground">
                    Source : <span className="text-foreground">{item.source}</span>
                  </div>
                </li>
              ))}
            </ol>
          ) : null}
        </div>
      </div>
    </div>
  );
}
