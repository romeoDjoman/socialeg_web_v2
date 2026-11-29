import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, ChevronRight, Search } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { formatFrenchDate } from '../lib/versionDiff';

const CORPUS_ENTRIES = [
  {
    title: 'Code du travail',
    description: 'Relations individuelles et collectives de travail, contrats, rémunération et ruptures.',
    to: '/codes/code-du-travail',
  },
  {
    title: 'Code de prévoyance sociale',
    description: 'Cotisations CNPS, prestations familiales, risques professionnels et retraite.',
    to: '/codes/code-de-prevoyance-sociale',
  },
  {
    title: 'Lois et règlements',
    description: 'Textes législatifs et réglementaires applicables en Côte d’Ivoire.',
    to: '/lois-reglements',
  },
  {
    title: 'Jurisprudence sociale',
    description: 'Décisions anonymisées et grandes orientations des juridictions sociales.',
    to: '/jurisprudence',
  },
  {
    title: 'Conventions collectives',
    description: 'Convention collective interprofessionnelle et accords de branche.',
    to: '/conventions-collectives',
  },
  {
    title: 'Normes internationales',
    description: 'Conventions de l’OIT et instruments applicables ratifiés par la Côte d’Ivoire.',
    to: '/normes-internationales',
  },
];

const QUICK_EXAMPLES = [
  'Licenciement économique',
  'Congé de maternité',
  'Cotisations sociales',
  'Contrat à durée déterminée',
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
  const { news, topics } = useApp();
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [docType, setDocType] = useState('TOUS');

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (query.trim()) params.set('q', query.trim());
    if (docType !== 'TOUS') params.set('type', docType);
    navigate(`/recherche${params.toString() ? `?${params.toString()}` : ''}`);
  };

  return (
    <div>
      {/* Institutional Editorial Hero on #F5F6F3 */}
      <section className="bg-surface-secondary border-b border-border">
        <div className="max-w-[1160px] mx-auto px-4 sm:px-6 py-12 sm:py-16">
          <div className="max-w-3xl">
            <h1 className="font-serif text-4xl sm:text-[50px] leading-[1.1] font-semibold tracking-tight text-foreground">
              Accédez au droit social ivoirien
            </h1>
            <p className="text-base sm:text-lg text-muted-foreground leading-relaxed mt-4 max-w-2xl">
              Recherchez les textes, articles, conventions et décisions qui encadrent les relations de travail et la prévoyance sociale en République de Côte d’Ivoire.
            </p>
          </div>

          <form
            onSubmit={handleSearch}
            role="search"
            aria-label="Recherche documentaire principale"
            className="g-search-surface max-w-4xl mt-7 flex flex-col sm:flex-row sm:items-center rounded-xl overflow-hidden p-1.5"
          >
            <div className="relative sm:w-48 border-b sm:border-b-0 sm:border-r border-border">
              <label htmlFor="home-doc-type" className="sr-only">
                Type de document
              </label>
              <select
                id="home-doc-type"
                value={docType}
                onChange={(e) => setDocType(e.target.value)}
                className="w-full h-11 pl-3.5 pr-8 text-sm font-medium text-foreground bg-transparent appearance-none cursor-pointer border-0 focus:shadow-none focus:border-transparent"
              >
                <option value="TOUS">Tous les documents</option>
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
                className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground text-xs"
              >
                ▾
              </span>
            </div>

            <div className="flex-1 flex items-center pl-3">
              <label htmlFor="home-search-input" className="sr-only">
                Mot-clé, numéro d’article ou référence juridique
              </label>
              <input
                id="home-search-input"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Mot-clé, numéro d’article (ex. Art. 18.9), référence de loi…"
                className="w-full h-11 px-2 text-base text-foreground placeholder:text-muted-foreground bg-transparent border-0 focus:shadow-none focus:border-transparent"
              />
            </div>

            <button
              type="submit"
              className="g-btn-primary h-10 sm:h-11 px-6 text-sm font-medium inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Search className="w-4 h-4 sm:hidden" aria-hidden="true" />
              <span>Rechercher</span>
            </button>
          </form>

          {/* Search Examples & Utility Links */}
          <div className="max-w-4xl mt-4 flex flex-wrap items-center justify-between gap-3 text-xs text-muted-foreground">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
              <span className="font-medium text-muted-foreground">Exemples :</span>
              {QUICK_EXAMPLES.map((term) => (
                <Link
                  key={term}
                  to={`/recherche?q=${encodeURIComponent(term)}`}
                  className="text-foreground hover:text-primary hover:underline"
                >
                  {term}
                </Link>
              ))}
            </div>
            <div className="flex items-center gap-3">
              <Link
                to="/recherche-avancee"
                className="text-brand-blue font-medium hover:underline whitespace-nowrap"
              >
                Recherche avancée
              </Link>
              <span aria-hidden="true" className="text-border">|</span>
              <Link
                to="/aide"
                className="text-muted-foreground hover:text-brand-blue hover:underline whitespace-nowrap"
              >
                Aide à la recherche
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Editorial Corpus Directory — 2-Column Structured Presentation */}
      <section className="max-w-[1160px] mx-auto px-4 sm:px-6 pt-12 pb-10" aria-labelledby="heading-corpus">
        <div className="pb-3 border-b border-primary">
          <h2 id="heading-corpus" className="font-serif text-3xl sm:text-4xl font-semibold text-foreground">
            Les corpus juridiques
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-10 mt-2">
          {CORPUS_ENTRIES.map((entry) => (
            <Link
              key={entry.to}
              to={entry.to}
              className="group flex items-center justify-between gap-4 py-5 px-3 -mx-3 border-b border-border rounded-lg hover:bg-surface-secondary hover:no-underline transition-colors"
            >
              <div>
                <h3 className="font-sans text-lg font-semibold text-foreground group-hover:text-brand-blue transition-colors">
                  {entry.title}
                </h3>
                <p className="text-sm text-muted-foreground mt-1 leading-relaxed">
                  {entry.description}
                </p>
              </div>
              <ArrowRight
                className="w-5 h-5 text-brand-blue shrink-0 group-hover:translate-x-1 transition-transform duration-200"
                aria-hidden="true"
              />
            </Link>
          ))}
        </div>
      </section>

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
                  { label: 'Embaucher un salarié', to: '/ressources/guide-pratique-embauche-salarie-cote-divoire' },
                  { label: 'Gérer un contrat', to: '/thematiques/contrat-de-travail-cdd-cdi' },
                  { label: 'Déclarations CNPS', to: '/thematiques/cotisations-sociales-cnps' },
                  { label: 'Calendrier & DISA', to: '/ressources/calendrier-obligations-sociales-employeur' },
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
                  { label: 'En cas de licenciement', to: '/ressources/guide-salarie-verifier-droits-licenciement' },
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
