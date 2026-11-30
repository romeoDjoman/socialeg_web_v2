import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, ChevronRight, Search } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { formatFrenchDate } from '../lib/versionDiff';
import type { EditorialMediaKey } from '../lib/editorialMedia';
import { HeroNewsCarousel } from '../components/HeroNewsCarousel';
import { BusinessToolsShowcase } from '../components/BusinessToolsShowcase';

const PRIMARY_CODES_CONFIG: Array<{
  index: string;
  slug: string;
  monograph: string;
  citation: string;
  title: string;
  description: string;
  to: string;
  mediaKey: EditorialMediaKey;
  quickLinks: Array<{ label: string; to: string }>;
}> = [
  {
    index: '01',
    slug: 'code-du-travail',
    monograph: 'CT · 2015',
    citation: 'Loi n° 2015-532',
    title: 'Code du travail',
    description:
      'Relations individuelles et collectives de travail, contrats (CDI, CDD, essai), rémunération, durée du travail et ruptures.',
    to: '/codes/code-du-travail',
    mediaKey: 'codeTravail',
    quickLinks: [
      { label: 'Art. 14.1 Contrat', to: '/codes/code-du-travail/articles/ct-art-14-1' },
      { label: 'Art. 15.4 CDD', to: '/codes/code-du-travail/articles/ct-art-15-4' },
      { label: 'Art. 18.3 Rupture', to: '/codes/code-du-travail/articles/ct-art-18-3' },
    ],
  },
  {
    index: '02',
    slug: 'code-de-prevoyance-sociale',
    monograph: 'CPS · 1999',
    citation: 'Loi n° 99-477',
    title: 'Code de prévoyance sociale',
    description:
      'Affiliation et cotisations IPS-CNPS, prestations familiales, accidents du travail, maladies professionnelles et assurance vieillesse.',
    to: '/codes/code-de-prevoyance-sociale',
    mediaKey: 'prevoyanceSociale',
    quickLinks: [
      { label: 'Art. 23 Cotisations', to: '/codes/code-de-prevoyance-sociale/articles/cps-art-23' },
      { label: 'Art. 147 Retraite', to: '/codes/code-de-prevoyance-sociale/articles/cps-art-147' },
      { label: 'Dossier CNPS', to: '/thematiques/cotisations-sociales-cnps' },
    ],
  },
];

const QUICK_EXAMPLES = [
  'Simulateur licenciement',
  'Paie ITS & CNPS',
  'Contrat CDD / CDI',
  'Congé de maternité',
  'Article 15.4',
  'SMIG',
];

const NEWS_STAGE_LABELS: Record<string, string> = {
  ANNONCE_REFORME: 'Annonce de réforme',
  PROJET_TEXTE: 'Projet de texte',
  TEXTE_ADOPTE: 'Texte adopté',
  EN_VIGUEUR: 'En vigueur',
};

export function HomePage() {
  const {
    codes,
    publishedDocuments,
    decisions,
    agreements,
    instruments,
    news,
    topics,
    siteSettings,
    editorialMedia,
    toolsEnabled,
  } = useApp();
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [docType, setDocType] = useState('TOUS');
  const [failedCorpusImgs, setFailedCorpusImgs] = useState<Record<string, boolean>>({});

  const heroTitle = siteSettings.hero_title?.trim() || 'Accédez au droit social';
  const heroSubtitle =
    siteSettings.hero_subtitle?.trim() ||
    'Consultez les textes officiels, sécurisez vos décisions d’entreprise et pilotez votre gestion RH grâce à nos simulateurs de paie, calculateurs d’indemnités, modèles d’actes et outils de conformité sociale.';
  const heroSearchPlaceholder =
    siteSettings.hero_search_placeholder?.trim() || 'Texte, article (Art. 18.9), simulateur RH, paie, contrat…';
  const corpusSectionTitle = siteSettings.corpus_section_title?.trim() || 'Les corpus juridiques';
  const corpusSectionSubtitle =
    siteSettings.corpus_section_subtitle?.trim() ||
    'Sources normatives consolidées, référencées au Journal officiel (JORCI) et structurées pour la consultation juridique.';

  const totalCodeArticles = codes.reduce((sum, c) => sum + c.articles.length, 0);

  const secondarySources = [
    {
      index: '03',
      title: 'Lois et règlements',
      meta: `JORCI · ${publishedDocuments.length || 44} textes consolidés`,
      description: 'Lois, ordonnances, décrets et arrêtés d’application en vigueur en Côte d’Ivoire.',
      to: '/lois-reglements',
      image: editorialMedia.loisReglements,
    },
    {
      index: '04',
      title: 'Jurisprudence sociale',
      meta: `Cour de cassation & Tribunaux · ${decisions.length} ${decisions.length > 1 ? 'décisions' : 'décision'}`,
      description: 'Arrêts de principe, décisions anonymisées et grandes orientations des juridictions sociales.',
      to: '/jurisprudence',
      image: editorialMedia.jurisprudence,
    },
    {
      index: '05',
      title: 'Conventions collectives',
      meta: `CCI 1977 & branches · ${agreements.length} ${agreements.length > 1 ? 'conventions' : 'convention'}`,
      description: 'Convention collective interprofessionnelle du 19 juillet 1977 et accords sectoriels.',
      to: '/conventions-collectives',
      image: editorialMedia.conventions,
    },
    {
      index: '06',
      title: 'Normes internationales',
      meta: `OIT & traités · ${instruments.length} ${instruments.length > 1 ? 'instruments ratifiés' : 'instrument ratifié'}`,
      description: 'Conventions fondamentales de l’OIT et engagements internationaux applicables en droit interne.',
      to: '/normes-internationales',
      image: editorialMedia.normesInternationales,
    },
  ];

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (docType === 'OUTILS_RH' && !query.trim()) {
      navigate('/outils');
      return;
    }
    const params = new URLSearchParams();
    if (query.trim()) params.set('q', query.trim());
    if (docType !== 'TOUS') params.set('type', docType);
    navigate(`/recherche${params.toString() ? `?${params.toString()}` : ''}`);
  };

  return (
    <div>
      {/* Institutional Editorial Hero — Same Vertical Dimension, 2-Column Split with Dynamic News Carousel */}
      <section className="bg-surface-secondary border-b border-border-subtle shadow-none">
        <div className="max-w-[1160px] mx-auto px-4 sm:px-6 py-10 sm:py-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-8 items-stretch">
            {/* Left Column: Title, Search & Quick Examples */}
            <div className="lg:col-span-7 flex flex-col justify-center">
              <h1 className="font-serif text-3xl sm:text-[42px] leading-[1.1] font-semibold tracking-tight text-foreground [text-wrap:balance]">
                {heroTitle}
              </h1>
              <p className="text-sm sm:text-base text-muted-foreground leading-relaxed mt-3.5 max-w-xl">
                {heroSubtitle}
              </p>

              <form
                onSubmit={handleSearch}
                role="search"
                aria-label="Recherche documentaire principale"
                className="bg-surface border border-border focus-within:border-brand-blue mt-6 flex flex-col sm:flex-row sm:items-center rounded-xl overflow-hidden p-1.5 transition-colors"
              >
                <div className="relative sm:w-48 border-b sm:border-b-0 sm:border-r border-border-subtle">
                  <label htmlFor="home-doc-type" className="sr-only">
                    Type de contenu
                  </label>
                  <select
                    id="home-doc-type"
                    value={docType}
                    onChange={(e) => setDocType(e.target.value)}
                    className="w-full h-10 pl-3 pr-7 text-sm font-medium text-foreground bg-transparent appearance-none cursor-pointer border-0 focus:shadow-none focus:border-transparent"
                  >
                    <option value="TOUS">Textes &amp; Outils RH</option>
                    {toolsEnabled && <option value="OUTILS_RH">Simulateurs &amp; Outils RH</option>}
                    <option value="RESSOURCE">Modèles &amp; Fiches RH</option>
                    <option value="CODE">Codes et articles</option>
                    <option value="LOI">Lois</option>
                    <option value="ORDONNANCE">Ordonnances</option>
                    <option value="DECRET">Décrets</option>
                    <option value="JURISPRUDENCE">Jurisprudence</option>
                    <option value="CONVENTION_COLLECTIVE">Conventions collectives</option>
                    <option value="NORME_INTERNATIONALE">Normes internationales</option>
                    <option value="THEMATIQUE">Encyclopédie thématique</option>
                  </select>
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground text-xs"
                  >
                    ▾
                  </span>
                </div>

                <div className="flex-1 flex items-center pl-2.5">
                  <label htmlFor="home-search-input" className="sr-only">
                    Texte juridique, article, simulateur RH ou modèle d’acte
                  </label>
                  <input
                    id="home-search-input"
                    type="search"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder={heroSearchPlaceholder}
                    className="w-full h-10 px-2 text-sm sm:text-base text-foreground placeholder:text-muted-foreground bg-transparent border-0 focus:shadow-none focus:border-transparent"
                  />
                </div>

                <button
                  type="submit"
                  className="g-btn-primary h-10 px-5 text-sm font-medium inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Search className="w-4 h-4 sm:hidden" aria-hidden="true" />
                  <span>Rechercher</span>
                </button>
              </form>

              {/* Search Examples & Utility Links */}
              <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2.5 text-xs text-muted-foreground">
                <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                  <span className="font-medium text-muted-foreground">Exemples :</span>
                  {QUICK_EXAMPLES.slice(0, 5).map((term) => (
                    <Link
                      key={term}
                      to={`/recherche?q=${encodeURIComponent(term)}`}
                      className="text-foreground hover:text-brand-blue hover:underline"
                    >
                      {term}
                    </Link>
                  ))}
                </div>
                <div className="flex items-center gap-2.5">
                  <Link
                    to="/recherche-avancee"
                    className="text-brand-blue font-medium hover:underline whitespace-nowrap"
                  >
                    Recherche avancée
                  </Link>
                  <span aria-hidden="true" className="text-border">·</span>
                  <Link
                    to="/aide"
                    className="text-muted-foreground hover:text-brand-blue hover:underline whitespace-nowrap"
                  >
                    Aide
                  </Link>
                </div>
              </div>

              {/* Enterprise & HR Value Proposition Strip */}
              {toolsEnabled && (
                <div className="mt-5 pt-4 border-t border-border-subtle">
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
                    <span className="text-xs font-semibold text-foreground">
                      Apport aux entreprises &amp; outils RH opérationnels
                    </span>
                    <Link
                      to="/outils"
                      className="inline-flex items-center gap-1 text-xs font-semibold text-brand-blue hover:text-brand-blue-hover hover:underline whitespace-nowrap"
                    >
                      <span>Toute la suite RH</span>
                      <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </Link>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {[
                      {
                        label: 'Licenciement',
                        sub: 'Indemnités & préavis',
                        to: '/outils/licenciement',
                      },
                      {
                        label: 'Paie ITS & CNPS',
                        sub: 'Brut / Net & charges',
                        to: '/outils/paie-cnps',
                      },
                      {
                        label: 'Contrats & actes',
                        sub: 'CDI, CDD, modèles',
                        to: '/outils/generateur-actes',
                      },
                      {
                        label: 'Audit conformité',
                        sub: 'Diagnostic entreprise',
                        to: '/outils/audit-conformite',
                      },
                    ].map((tool) => (
                      <Link
                        key={tool.to}
                        to={tool.to}
                        className="group bg-surface border border-border-subtle hover:border-brand-blue/40 rounded-lg px-3 py-2 transition-colors hover:no-underline"
                      >
                        <span className="block text-xs font-semibold text-foreground group-hover:text-brand-blue leading-tight">
                          {tool.label}
                        </span>
                        <span className="block text-[11px] text-muted-foreground mt-0.5 leading-tight truncate">
                          {tool.sub}
                        </span>
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Right Column: Dynamic Informative News Carousel */}
            <div className="lg:col-span-5 flex">
              <HeroNewsCarousel news={news} />
            </div>
          </div>
        </div>
      </section>

      {/* Authoritative Legislative Corpus Directory — Positioned ABOVE Simulateurs RH */}
      <section className="max-w-[1160px] mx-auto px-4 sm:px-6 pt-12 pb-6" aria-labelledby="heading-corpus">
        <div className="pb-5 border-b border-border-subtle flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <h2 id="heading-corpus" className="font-serif text-3xl sm:text-4xl font-semibold text-foreground">
              {corpusSectionTitle}
            </h2>
            <p className="text-sm text-muted-foreground mt-1.5 max-w-2xl">
              {corpusSectionSubtitle}
            </p>
          </div>
          <div className="flex items-center gap-4 text-xs text-muted-foreground tabular-nums shrink-0">
            <span>{totalCodeArticles || 562} articles codifiés</span>
            <span aria-hidden="true" className="text-border">·</span>
            <Link
              to="/corpus"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-brand-blue hover:underline whitespace-nowrap"
            >
              <span>Tout le corpus</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>
        </div>

        {/* Tier 1: Les 2 Codes Fondamentaux (Codex Monograph Panels — Horizontal Legislative Layout) */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-px bg-border-subtle border-b border-border-subtle">
          {PRIMARY_CODES_CONFIG.map((item) => {
            const liveCode = codes.find((c) => c.slug === item.slug);
            const articleCount = liveCode?.articles.length || (item.slug === 'code-du-travail' ? 383 : 179);
            const imgFailed = Boolean(failedCorpusImgs[item.to]);

            return (
              <article
                key={item.to}
                className="group bg-surface hover:bg-surface-secondary/60 transition-colors p-6 sm:p-7 flex flex-col justify-between shadow-none"
              >
                <div className="flex items-start gap-5">
                  {/* Compact Vertical Legal Codex Cover Thumbnail */}
                  <Link
                    to={item.to}
                    aria-label={`Ouvrir ${item.title}`}
                    className="relative w-20 h-24 sm:w-24 sm:h-28 rounded-xl overflow-hidden shrink-0 bg-primary border border-border-subtle hover:no-underline"
                  >
                    {!imgFailed ? (
                      <img
                        src={editorialMedia[item.mediaKey]}
                        alt=""
                        aria-hidden="true"
                        referrerPolicy="no-referrer"
                        onError={() =>
                          setFailedCorpusImgs((prev) => ({ ...prev, [item.to]: true }))
                        }
                        className="w-full h-full object-cover saturate-[0.72] brightness-[0.88] group-hover:scale-[1.04] transition-transform duration-300"
                      />
                    ) : (
                      <div className="w-full h-full bg-gradient-to-br from-[#0B0D12] to-[#1D222C]" />
                    )}
                    <div
                      className="absolute inset-0 bg-gradient-to-t from-[#0B0D12]/92 via-[#0B0D12]/35 to-transparent"
                      aria-hidden="true"
                    />
                    <span className="absolute top-2 left-2 font-mono text-[10px] font-medium text-white/80 tabular-nums">
                      {item.index}
                    </span>
                    <span className="absolute bottom-2 left-2 right-2 font-mono text-[10px] font-semibold tracking-wider text-white uppercase leading-tight">
                      {item.monograph}
                    </span>
                  </Link>

                  {/* Statutory Metadata & Title */}
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-muted-foreground tabular-nums">
                      <span className="font-mono text-foreground/80">{item.citation}</span>
                      <span aria-hidden="true">·</span>
                      <span>{articleCount} articles</span>
                      <span aria-hidden="true">·</span>
                      <span className="text-status-success font-medium">Libre accès</span>
                    </div>

                    <h3 className="font-serif text-xl sm:text-2xl font-semibold text-foreground mt-1.5 leading-snug">
                      <Link
                        to={item.to}
                        className="hover:text-brand-blue hover:no-underline transition-colors"
                      >
                        {item.title}
                      </Link>
                    </h3>

                    <p className="text-sm text-muted-foreground mt-1.5 leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                </div>

                {/* Direct Statutory Entry Points + Primary Link */}
                <div className="mt-5 pt-3.5 border-t border-border-subtle flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
                    <span className="text-muted-foreground">Accès direct :</span>
                    {item.quickLinks.map((ql, qIdx) => (
                      <React.Fragment key={ql.to}>
                        {qIdx > 0 && (
                          <span aria-hidden="true" className="text-border">·</span>
                        )}
                        <Link
                          to={ql.to}
                          className="text-foreground font-medium hover:text-brand-blue hover:underline whitespace-nowrap"
                        >
                          {ql.label}
                        </Link>
                      </React.Fragment>
                    ))}
                  </div>

                  <Link
                    to={item.to}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-blue hover:underline whitespace-nowrap shrink-0"
                  >
                    <span>Ouvrir le code</span>
                    <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" aria-hidden="true" />
                  </Link>
                </div>
              </article>
            );
          })}
        </div>

        {/* Tier 2: Sources Législatives, Jurisprudentielles, Conventionnelles & Internationales (2x2 Legal Index Rows) */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-px bg-border-subtle border-b border-border-subtle">
          {secondarySources.map((source) => {
            const imgFailed = Boolean(failedCorpusImgs[source.to]);
            return (
              <Link
                key={source.to}
                to={source.to}
                className="group flex items-start gap-4 p-5 sm:p-6 bg-surface shadow-none hover:bg-surface-secondary/65 hover:no-underline transition-colors"
              >
                {/* Compact Square Archival Thumbnail (Understated & Legal) */}
                <div className="relative w-16 h-16 sm:w-[72px] sm:h-[72px] rounded-xl overflow-hidden shrink-0 bg-primary border border-border-subtle">
                  {!imgFailed ? (
                    <img
                      src={source.image}
                      alt=""
                      aria-hidden="true"
                      referrerPolicy="no-referrer"
                      onError={() =>
                        setFailedCorpusImgs((prev) => ({ ...prev, [source.to]: true }))
                      }
                      className="w-full h-full object-cover saturate-[0.68] brightness-[0.9] group-hover:scale-[1.05] transition-transform duration-300"
                    />
                  ) : (
                    <div className="w-full h-full bg-surface-secondary" />
                  )}
                  <div
                    className="absolute inset-0 bg-gradient-to-t from-[#0B0D12]/80 via-[#0B0D12]/20 to-transparent"
                    aria-hidden="true"
                  />
                  <span className="absolute bottom-1.5 left-2 font-mono text-[10px] font-semibold text-white/95 tabular-nums">
                    {source.index}
                  </span>
                </div>

                {/* Legislative Entry Copy */}
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-xs text-muted-foreground tabular-nums truncate">
                        {source.meta}
                      </p>
                      <h3 className="font-serif text-lg sm:text-[19px] font-semibold text-foreground group-hover:text-brand-blue transition-colors mt-0.5 leading-snug">
                        {source.title}
                      </h3>
                    </div>
                    <ArrowRight
                      className="w-4 h-4 text-brand-blue shrink-0 mt-1 group-hover:translate-x-1 transition-transform duration-200"
                      aria-hidden="true"
                    />
                  </div>
                  <p className="text-sm text-muted-foreground mt-1.5 leading-relaxed line-clamp-2">
                    {source.description}
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Flagship Product-Led Showcase: Suite Métier & Simulateurs RH */}
      {toolsEnabled && <BusinessToolsShowcase />}

      {/* Profile Pathways: Employeurs et RH | Salariés et assurés sociaux */}
      <section className="max-w-[1160px] mx-auto px-4 sm:px-6 py-8" aria-label="Accès par profil">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="g-card p-6 sm:p-8 flex flex-col justify-between">
            <div>
              <h2 className="font-serif text-2xl font-semibold text-foreground">
                Employeurs et RH
              </h2>
              <p className="text-sm text-muted-foreground mt-2 leading-relaxed">
                Sécurisez vos obligations en droit du travail, gestion de la paie et prévoyance sociale.
              </p>
              <ul className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm text-foreground">
                {[
                  { label: 'Embaucher un salarié', to: '/ressources/conclusion-contrat-regles-generales' },
                  { label: 'Gérer un contrat', to: '/thematiques/contrat-de-travail-cdd-cdi' },
                  { label: 'Déclarations CNPS', to: '/thematiques/cotisations-sociales-cnps' },
                  { label: 'Affiliation CNPS & sanctions', to: '/ressources/obligation-affiliation-cnps-sanctions' },
                  { label: 'Rupture de contrat', to: '/thematiques/licenciement-motif-economique' },
                  { label: 'Délégués & syndicats', to: '/thematiques/representation-personnel-syndicats' },
                ].map((item) => (
                  <li key={item.to}>
                    <Link
                      to={item.to}
                      className="g-row group flex items-center justify-between py-2 px-3 bg-surface/70 hover:bg-surface hover:text-primary font-medium hover:no-underline"
                    >
                      <span>{item.label}</span>
                      <ChevronRight className="w-3.5 h-3.5 text-muted-foreground group-hover:text-primary group-hover:translate-x-0.5 transition-transform" aria-hidden="true" />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
            <div className="mt-6">
              <Link
                to="/employeurs"
                className="g-btn-primary inline-flex items-center gap-2 text-sm font-medium px-4 py-2 hover:no-underline"
              >
                <span>Parcours Employeurs et RH</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>
          </div>

          <div className="g-card p-6 sm:p-8 flex flex-col justify-between">
            <div>
              <h2 className="font-serif text-2xl font-semibold text-foreground">
                Salariés et assurés sociaux
              </h2>
              <p className="text-sm text-muted-foreground mt-2 leading-relaxed">
                Comprenez vos droits, votre contrat de travail, vos congés payés et vos prestations sociales.
              </p>
              <ul className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm text-foreground">
                {[
                  { label: 'Comprendre son contrat', to: '/thematiques/contrat-de-travail-cdd-cdi' },
                  { label: 'SMIG et bulletin de paie', to: '/thematiques/salaire-minimum-smig' },
                  { label: 'Droits aux congés', to: '/thematiques/duree-travail-conges-payes' },
                  { label: 'Fautes et rupture', to: '/ressources/differentes-fautes-droit-travail' },
                  { label: 'Maternité & CNPS', to: '/thematiques/protection-maternite-egalite' },
                  { label: 'Préparer sa retraite', to: '/thematiques/retraite-assurance-vieillesse' },
                ].map((item) => (
                  <li key={item.to}>
                    <Link
                      to={item.to}
                      className="g-row group flex items-center justify-between py-2 px-3 bg-surface/70 hover:bg-surface hover:text-primary font-medium hover:no-underline"
                    >
                      <span>{item.label}</span>
                      <ChevronRight className="w-3.5 h-3.5 text-muted-foreground group-hover:text-primary group-hover:translate-x-0.5 transition-transform" aria-hidden="true" />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
            <div className="mt-6">
              <Link
                to="/salaries"
                className="g-btn-tonal inline-flex items-center gap-2 text-sm font-medium px-4 py-2 hover:text-primary hover:no-underline"
              >
                <span>Connaître vos droits</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Two-Column Section: Actualité juridique vérifiée + Index thématique */}
      <section className="max-w-[1160px] mx-auto px-4 sm:px-6 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-7">
            <div className="flex items-end justify-between gap-4 pb-3 border-b border-border">
              <h2 className="font-serif text-2xl font-semibold text-foreground">
                Actualité juridique vérifiée
              </h2>
              <Link
                to="/actualites"
                className="text-sm text-brand-blue font-medium hover:underline whitespace-nowrap"
              >
                Toute la veille →
              </Link>
            </div>

            <div className="space-y-3 mt-5">
              {news.slice(0, 4).map((article) => (
                <article key={article.id} className="g-card-interactive p-5">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted-foreground tabular-nums">
                    <time dateTime={article.publishedAt}>
                      {formatFrenchDate(article.publishedAt)}
                    </time>
                    <span aria-hidden="true">·</span>
                    <span className="text-status-success font-medium">
                      {NEWS_STAGE_LABELS[article.stage] || article.stage}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{article.source}</span>
                  </div>
                  <h3 className="font-serif text-lg font-semibold text-foreground mt-1.5 leading-snug">
                    <Link to={`/actualites/${article.slug}`} className="hover:text-brand-blue hover:underline">
                      {article.title}
                    </Link>
                  </h3>
                  <p className="text-sm text-muted-foreground mt-1.5 line-clamp-2 leading-relaxed">{article.summary}</p>
                </article>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="flex items-end justify-between gap-4 pb-3 border-b border-border">
              <h2 className="font-serif text-2xl font-semibold text-foreground">
                Index thématique
              </h2>
              <Link
                to="/thematiques"
                className="text-sm text-brand-blue font-medium hover:underline whitespace-nowrap"
              >
                Encyclopédie →
              </Link>
            </div>

            <div className="g-card p-3 mt-5">
              <ul className="space-y-1">
                {topics.map((topic) => (
                  <li key={topic.id}>
                    <Link
                      to={`/thematiques/${topic.slug}`}
                      className="g-row group flex items-start justify-between gap-3 py-2.5 px-3 hover:no-underline"
                    >
                      <div className="min-w-0">
                        <span className="text-sm font-medium text-foreground group-hover:text-brand-blue transition-colors block">
                          {topic.title}
                        </span>
                        <p className="text-xs text-muted-foreground mt-0.5 line-clamp-1">{topic.shortDescription}</p>
                      </div>
                      <ChevronRight className="w-4 h-4 text-muted-foreground group-hover:text-brand-blue mt-0.5 shrink-0 group-hover:translate-x-0.5 transition-transform" aria-hidden="true" />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
