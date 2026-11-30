import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, Search } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { formatFrenchDate } from '../lib/versionDiff';
import { Breadcrumbs, LegalStatusText } from '../components/LegalBadges';
import { ProBadge } from '../components/PremiumPaywall';

type CorpusFilterTab =
  | 'TOUS'
  | 'CODES'
  | 'LOIS'
  | 'JURISPRUDENCE'
  | 'CONVENTIONS'
  | 'INTERNATIONAL'
  | 'THEMATIQUES';

export function CorpusDirectoryPage() {
  const { codes, publishedDocuments, decisions, agreements, instruments, topics, glossary } = useApp();
  const [activeTab, setActiveTab] = useState<CorpusFilterTab>('TOUS');
  const [query, setQuery] = useState('');

  const q = query.trim().toLowerCase();

  const filteredCodes = useMemo(
    () =>
      codes.filter(
        (c) =>
          !q ||
          `${c.title} ${c.officialTitle} ${c.reference} ${c.description}`.toLowerCase().includes(q)
      ),
    [codes, q]
  );

  const filteredDocs = useMemo(
    () =>
      publishedDocuments.filter(
        (d) =>
          !q ||
          `${d.title} ${d.reference} ${d.category} ${d.summary}`.toLowerCase().includes(q)
      ),
    [publishedDocuments, q]
  );

  const filteredDecisions = useMemo(
    () =>
      decisions.filter(
        (d) =>
          !q ||
          `${d.title} ${d.jurisdiction} ${d.decisionNumber} ${d.editorialSummary}`.toLowerCase().includes(q)
      ),
    [decisions, q]
  );

  const filteredAgreements = useMemo(
    () =>
      agreements.filter(
        (a) =>
          !q ||
          `${a.title} ${a.sector} ${a.branch} ${a.summary}`.toLowerCase().includes(q)
      ),
    [agreements, q]
  );

  const filteredInstruments = useMemo(
    () =>
      instruments.filter(
        (i) =>
          !q ||
          `${i.code} ${i.title} ${i.organization} ${i.summary}`.toLowerCase().includes(q)
      ),
    [instruments, q]
  );

  const filteredTopics = useMemo(
    () =>
      topics.filter(
        (t) =>
          !q ||
          `${t.title} ${t.shortDescription} ${t.legalFramework}`.toLowerCase().includes(q)
      ),
    [topics, q]
  );

  const totalArticles = codes.reduce((sum, c) => sum + c.articles.length, 0);

  const tabs: Array<{ id: CorpusFilterTab; label: string; count: number }> = [
    {
      id: 'TOUS',
      label: 'Tout le corpus',
      count:
        filteredCodes.length +
        filteredDocs.length +
        filteredDecisions.length +
        filteredAgreements.length +
        filteredInstruments.length +
        filteredTopics.length,
    },
    { id: 'CODES', label: 'Codes officiels', count: filteredCodes.length },
    { id: 'LOIS', label: 'Lois & règlements', count: filteredDocs.length },
    { id: 'JURISPRUDENCE', label: 'Jurisprudence', count: filteredDecisions.length },
    { id: 'CONVENTIONS', label: 'Conventions collectives', count: filteredAgreements.length },
    { id: 'INTERNATIONAL', label: 'Normes OIT', count: filteredInstruments.length },
    { id: 'THEMATIQUES', label: 'Thématiques', count: filteredTopics.length },
  ];

  const showSection = (section: Exclude<CorpusFilterTab, 'TOUS'>) =>
    activeTab === 'TOUS' || activeTab === section;

  const displayedDocs = activeTab === 'LOIS' || q ? filteredDocs : filteredDocs.slice(0, 8);

  return (
    <div className="max-w-[1160px] mx-auto px-4 sm:px-6 py-8">
      <Breadcrumbs items={[{ label: 'Accueil', to: '/' }, { label: 'Corpus juridique complet' }]} />

      <header className="pb-6 border-b border-border-subtle flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-foreground">
            Corpus juridique complet
          </h1>
          <p className="text-sm sm:text-base text-muted-foreground mt-2 max-w-3xl leading-relaxed">
            L’ensemble des sources normatives du droit social ivoirien réunies en un seul répertoire : codes officiels ({totalArticles} articles), lois et règlements, jurisprudence sociale, conventions collectives, normes internationales de l’OIT et dossiers thématiques.
          </p>
        </div>

        <Link
          to="/glossaire"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-brand-blue hover:underline whitespace-nowrap shrink-0"
        >
          <span>Glossaire juridique ({glossary.length} termes)</span>
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </Link>
      </header>

      {/* Search & Category Filter Bar */}
      <div className="mt-6 space-y-4">
        <div className="relative max-w-lg">
          <Search className="w-4 h-4 text-muted-foreground absolute left-3.5 top-1/2 -translate-y-1/2" aria-hidden="true" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filtrer le corpus (ex. décret SMIG, CNPS, licenciement, OIT…)"
            className="w-full pl-10 pr-4 py-2.5 text-sm rounded-xl border border-border bg-surface text-foreground placeholder:text-muted-foreground"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`px-3.5 py-1.5 text-xs sm:text-sm rounded-lg font-medium cursor-pointer transition-colors tabular-nums ${
                activeTab === tab.id ? 'g-btn-primary' : 'g-btn-tonal hover:text-primary'
              }`}
            >
              {tab.label} ({tab.count})
            </button>
          ))}
        </div>
      </div>

      <div className="mt-8 space-y-10">
        {/* 01. Codes officiels */}
        {showSection('CODES') && filteredCodes.length > 0 && (
          <section aria-labelledby="corpus-codes-heading">
            <div className="pb-3 border-b border-border-subtle flex items-end justify-between gap-4">
              <div>
                <p className="font-mono text-xs text-muted-foreground">01 · Codes fondamentaux</p>
                <h2 id="corpus-codes-heading" className="font-serif text-2xl font-semibold text-foreground mt-0.5">
                  Bibliothèque des codes juridiques
                </h2>
              </div>
              <Link
                to="/codes"
                className="inline-flex items-center gap-1 text-xs sm:text-sm font-medium text-brand-blue hover:underline whitespace-nowrap shrink-0"
              >
                <span>Vue détaillée des codes</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-px bg-border-subtle border-b border-border-subtle">
              {filteredCodes.map((code) => (
                <article
                  key={code.id}
                  className="bg-surface hover:bg-surface-secondary/60 transition-colors p-6 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted-foreground tabular-nums">
                      <span className="font-mono text-foreground/80">{code.reference}</span>
                      <span aria-hidden="true">·</span>
                      <LegalStatusText status={code.status} />
                      <span aria-hidden="true">·</span>
                      <span className="text-status-success font-medium">Libre accès</span>
                    </div>
                    <h3 className="font-serif text-xl font-semibold text-foreground mt-1.5">
                      <Link to={`/codes/${code.slug}`} className="hover:text-brand-blue hover:underline">
                        {code.title}
                      </Link>
                    </h3>
                    <p className="text-sm text-muted-foreground mt-1.5 leading-relaxed">{code.description}</p>
                  </div>

                  <div className="mt-5 pt-3.5 border-t border-border-subtle flex items-center justify-between text-xs">
                    <span className="text-muted-foreground tabular-nums">
                      {code.articles.length} articles · Vérifié le {formatFrenchDate(code.lastVerifiedAt)}
                    </span>
                    <Link
                      to={`/codes/${code.slug}`}
                      className="inline-flex items-center gap-1.5 font-semibold text-brand-blue hover:underline"
                    >
                      <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Consulter</span>
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}

        {/* 02. Lois et règlements */}
        {showSection('LOIS') && filteredDocs.length > 0 && (
          <section aria-labelledby="corpus-lois-heading">
            <div className="pb-3 border-b border-border-subtle flex items-end justify-between gap-4">
              <div>
                <p className="font-mono text-xs text-muted-foreground">
                  02 · Textes législatifs &amp; réglementaires ({filteredDocs.length})
                </p>
                <h2 id="corpus-lois-heading" className="font-serif text-2xl font-semibold text-foreground mt-0.5">
                  Lois, ordonnances, décrets et arrêtés
                </h2>
              </div>
              <Link
                to="/lois-reglements"
                className="inline-flex items-center gap-1 text-xs sm:text-sm font-medium text-brand-blue hover:underline whitespace-nowrap shrink-0"
              >
                <span>Tous les textes ({publishedDocuments.length})</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-px bg-border-subtle border-b border-border-subtle">
              {displayedDocs.map((doc) => (
                <Link
                  key={doc.id}
                  to={`/textes/${doc.slug}`}
                  className="group bg-surface hover:bg-surface-secondary/60 transition-colors p-5 flex flex-col justify-between hover:no-underline"
                >
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground tabular-nums">
                      <span className="font-mono text-foreground/80 truncate">{doc.reference}</span>
                      <ProBadge isPremium={doc.isPremium} />
                    </div>
                    <h3 className="font-serif text-base sm:text-lg font-semibold text-foreground group-hover:text-brand-blue mt-1.5 leading-snug">
                      {doc.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-muted-foreground mt-1.5 line-clamp-2 leading-relaxed">
                      {doc.summary}
                    </p>
                  </div>
                  <div className="mt-3.5 pt-3 border-t border-border-subtle flex items-center justify-between text-xs text-muted-foreground tabular-nums">
                    <span>Publié le {formatFrenchDate(doc.publicationDate)}</span>
                    <span className="text-brand-blue font-medium">Lire le texte →</span>
                  </div>
                </Link>
              ))}
            </div>

            {activeTab === 'TOUS' && !q && filteredDocs.length > displayedDocs.length && (
              <div className="pt-3 flex justify-end">
                <Link
                  to="/lois-reglements"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-blue hover:underline"
                >
                  <span>Afficher les {filteredDocs.length} lois, ordonnances et décrets</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </Link>
              </div>
            )}
          </section>
        )}

        {/* 03. Jurisprudence sociale */}
        {showSection('JURISPRUDENCE') && filteredDecisions.length > 0 && (
          <section aria-labelledby="corpus-juris-heading">
            <div className="pb-3 border-b border-border-subtle flex items-end justify-between gap-4">
              <div>
                <p className="font-mono text-xs text-muted-foreground">
                  03 · Décisions de justice ({filteredDecisions.length})
                </p>
                <h2 id="corpus-juris-heading" className="font-serif text-2xl font-semibold text-foreground mt-0.5">
                  Jurisprudence sociale
                </h2>
              </div>
              <Link
                to="/jurisprudence"
                className="inline-flex items-center gap-1 text-xs sm:text-sm font-medium text-brand-blue hover:underline whitespace-nowrap shrink-0"
              >
                <span>Toute la jurisprudence</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>

            <div className="divide-y divide-border-subtle border-b border-border-subtle">
              {filteredDecisions.map((dec) => (
                <Link
                  key={dec.id}
                  to={`/jurisprudence/${dec.slug}`}
                  className="group block py-4 px-3 -mx-3 rounded-xl hover:bg-surface-secondary/60 hover:no-underline transition-colors"
                >
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-muted-foreground tabular-nums">
                    <span className="font-medium text-foreground/85">{dec.jurisdiction}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono">{dec.decisionNumber}</span>
                    <span aria-hidden="true">·</span>
                    <span>{formatFrenchDate(dec.decisionDate)}</span>
                  </div>
                  <div className="flex items-start justify-between gap-4 mt-1">
                    <h3 className="font-serif text-lg font-semibold text-foreground group-hover:text-brand-blue leading-snug">
                      {dec.title}
                    </h3>
                    <ArrowRight className="w-4 h-4 text-brand-blue shrink-0 mt-1 group-hover:translate-x-0.5 transition-transform" aria-hidden="true" />
                  </div>
                  <p className="text-sm text-muted-foreground mt-1 line-clamp-2 leading-relaxed">
                    {dec.editorialSummary}
                  </p>
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* 04. Conventions collectives */}
        {showSection('CONVENTIONS') && filteredAgreements.length > 0 && (
          <section aria-labelledby="corpus-cc-heading">
            <div className="pb-3 border-b border-border-subtle flex items-end justify-between gap-4">
              <div>
                <p className="font-mono text-xs text-muted-foreground">
                  04 · Accords collectifs ({filteredAgreements.length})
                </p>
                <h2 id="corpus-cc-heading" className="font-serif text-2xl font-semibold text-foreground mt-0.5">
                  Conventions collectives
                </h2>
              </div>
              <Link
                to="/conventions-collectives"
                className="inline-flex items-center gap-1 text-xs sm:text-sm font-medium text-brand-blue hover:underline whitespace-nowrap shrink-0"
              >
                <span>Consulter les conventions</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>

            <div className="divide-y divide-border-subtle border-b border-border-subtle">
              {filteredAgreements.map((agr) => (
                <Link
                  key={agr.id}
                  to={`/conventions-collectives/${agr.slug}`}
                  className="group block py-4 px-3 -mx-3 rounded-xl hover:bg-surface-secondary/60 hover:no-underline transition-colors"
                >
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-muted-foreground tabular-nums">
                    <span>{agr.sector}</span>
                    <span aria-hidden="true">·</span>
                    <span>En vigueur depuis le {formatFrenchDate(agr.effectiveDate)}</span>
                  </div>
                  <div className="flex items-start justify-between gap-4 mt-1">
                    <h3 className="font-serif text-lg font-semibold text-foreground group-hover:text-brand-blue leading-snug">
                      {agr.title}
                    </h3>
                    <ArrowRight className="w-4 h-4 text-brand-blue shrink-0 mt-1 group-hover:translate-x-0.5 transition-transform" aria-hidden="true" />
                  </div>
                  <p className="text-sm text-muted-foreground mt-1 line-clamp-2 leading-relaxed">{agr.summary}</p>
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* 05. Normes internationales */}
        {showSection('INTERNATIONAL') && filteredInstruments.length > 0 && (
          <section aria-labelledby="corpus-intl-heading">
            <div className="pb-3 border-b border-border-subtle flex items-end justify-between gap-4">
              <div>
                <p className="font-mono text-xs text-muted-foreground">
                  05 · Traités &amp; Conventions OIT ({filteredInstruments.length})
                </p>
                <h2 id="corpus-intl-heading" className="font-serif text-2xl font-semibold text-foreground mt-0.5">
                  Normes internationales ratifiées
                </h2>
              </div>
              <Link
                to="/normes-internationales"
                className="inline-flex items-center gap-1 text-xs sm:text-sm font-medium text-brand-blue hover:underline whitespace-nowrap shrink-0"
              >
                <span>Toutes les normes</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-px bg-border-subtle border-b border-border-subtle">
              {filteredInstruments.map((inst) => (
                <Link
                  key={inst.id}
                  to={`/normes-internationales/${inst.slug}`}
                  className="group bg-surface hover:bg-surface-secondary/60 transition-colors p-5 flex flex-col justify-between hover:no-underline"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-muted-foreground tabular-nums">
                      <span className="font-mono text-foreground/85">{inst.code}</span>
                      <span aria-hidden="true">·</span>
                      <span>{inst.organization}</span>
                      {inst.ratificationDate && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span>Ratifiée le {formatFrenchDate(inst.ratificationDate)}</span>
                        </>
                      )}
                    </div>
                    <h3 className="font-serif text-base sm:text-lg font-semibold text-foreground group-hover:text-brand-blue mt-1.5 leading-snug">
                      {inst.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-muted-foreground mt-1.5 line-clamp-2 leading-relaxed">
                      {inst.summary}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* 06. Dossiers thématiques */}
        {showSection('THEMATIQUES') && filteredTopics.length > 0 && (
          <section aria-labelledby="corpus-topics-heading">
            <div className="pb-3 border-b border-border-subtle flex items-end justify-between gap-4">
              <div>
                <p className="font-mono text-xs text-muted-foreground">
                  06 · Encyclopédie juridique ({filteredTopics.length})
                </p>
                <h2 id="corpus-topics-heading" className="font-serif text-2xl font-semibold text-foreground mt-0.5">
                  Dossiers thématiques
                </h2>
              </div>
              <Link
                to="/thematiques"
                className="inline-flex items-center gap-1 text-xs sm:text-sm font-medium text-brand-blue hover:underline whitespace-nowrap shrink-0"
              >
                <span>Toutes les thématiques</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-px bg-border-subtle border-b border-border-subtle">
              {filteredTopics.map((topic) => (
                <Link
                  key={topic.id}
                  to={`/thematiques/${topic.slug}`}
                  className="group bg-surface hover:bg-surface-secondary/60 transition-colors p-5 flex items-start justify-between gap-4 hover:no-underline"
                >
                  <div className="min-w-0">
                    <h3 className="font-serif text-base sm:text-lg font-semibold text-foreground group-hover:text-brand-blue leading-snug">
                      {topic.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-muted-foreground mt-1.5 line-clamp-2 leading-relaxed">
                      {topic.shortDescription}
                    </p>
                  </div>
                  <ArrowRight className="w-4 h-4 text-brand-blue shrink-0 mt-1 group-hover:translate-x-0.5 transition-transform" aria-hidden="true" />
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
