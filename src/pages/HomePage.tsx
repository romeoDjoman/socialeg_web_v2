import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { NEWS_ARTICLES, TOPIC_DOSSIERS } from '../data/topicsAndResourcesData';
import { formatFrenchDate } from '../lib/versionDiff';

const CORPUS_ENTRIES = [
  {
    title: 'Code du travail',
    description: 'Loi n° 2015-532 · Relations individuelles et collectives',
    to: '/codes/code-du-travail',
  },
  {
    title: 'Code de prévoyance sociale',
    description: 'Loi n° 99-477 / Ord. 2012-03 · Cotisations, prestations et retraite',
    to: '/codes/code-de-prevoyance-sociale',
  },
  {
    title: 'Lois et règlements',
    description: 'Lois, ordonnances, décrets et arrêtés applicables en Côte d’Ivoire',
    to: '/lois-reglements',
  },
  {
    title: 'Jurisprudence sociale',
    description: 'Décisions et orientations des juridictions sociales ivoiriennes',
    to: '/jurisprudence',
  },
  {
    title: 'Conventions collectives',
    description: 'Convention collective interprofessionnelle de 1977 et branches',
    to: '/conventions-collectives',
  },
  {
    title: 'Normes internationales',
    description: 'Conventions OIT ratifiées et instruments applicables en Côte d’Ivoire',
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
      {/* Compact Documentary Search Band — matches Maquette_conceptuelle_de_la_page_d_accueil */}
      <section className="bg-[#F8F7F2] border-b border-[#E3E7E2]">
        <div className="max-w-[1160px] mx-auto px-4 sm:px-6 py-10 sm:py-12">
          <h1 className="font-serif text-3xl sm:text-[38px] leading-tight font-medium text-[#173F35] text-balance">
            Accédez au droit social ivoirien
          </h1>
          <p className="text-base text-[#66706A] mt-2 max-w-2xl">
            Recherchez les textes, articles, conventions et décisions qui encadrent les relations de travail et la prévoyance sociale en République de Côte d’Ivoire.
          </p>

          <form
            onSubmit={handleSearch}
            role="search"
            aria-label="Recherche documentaire principale"
            className="mt-6 flex flex-col sm:flex-row border border-[#DDE3DE] bg-white rounded-2xl overflow-hidden shadow-[0_2px_12px_rgba(23,63,53,0.06)] hover:border-[#C5D0C9] focus-within:border-[#173F35]/40 focus-within:shadow-[0_8px_28px_rgba(23,63,53,0.10),0_0_0_3.5px_rgba(23,63,53,0.09)] transition-all duration-300"
          >
            <div className="relative sm:w-56 border-b sm:border-b-0 sm:border-r border-[#E6EAE5] bg-white">
              <label htmlFor="home-doc-type" className="sr-only">
                Type de document
              </label>
              <select
                id="home-doc-type"
                value={docType}
                onChange={(e) => setDocType(e.target.value)}
                className="w-full h-12 pl-4 pr-9 text-sm text-[#202522] bg-white appearance-none cursor-pointer border-0 focus:shadow-none focus:border-transparent"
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
                className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-[#66706A] text-xs"
              >
                ▾
              </span>
            </div>

            <div className="flex-1">
              <label htmlFor="home-search-input" className="sr-only">
                Mot-clé, numéro d’article ou référence juridique
              </label>
              <input
                id="home-search-input"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Mot-clé, numéro d’article (ex. Art. 18.9), référence de loi…"
                className="w-full h-12 px-4 text-base text-[#202522] placeholder:text-[#66706A] bg-white border-0 focus:shadow-none focus:border-transparent"
              />
            </div>

            <button
              type="submit"
              className="h-11 sm:h-10 sm:my-1 sm:mr-1 px-6 bg-[#173F35] text-white text-sm font-semibold rounded-none sm:rounded-xl hover:bg-[#315B4C] shadow-[0_1px_3px_rgba(23,63,53,0.18)] hover:shadow-[0_4px_12px_rgba(23,63,53,0.22)] whitespace-nowrap shrink-0 cursor-pointer"
            >
              Rechercher
            </button>
          </form>

          <div className="mt-3.5 flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1.5 text-[#66706A]">
              <span>Exemples :</span>
              {QUICK_EXAMPLES.map((term) => (
                <Link
                  key={term}
                  to={`/recherche?q=${encodeURIComponent(term)}`}
                  className="px-2 py-0.5 rounded-md text-[#315B4C] hover:text-[#173F35] hover:bg-[#173F35]/[0.07] hover:no-underline soft-link-press"
                >
                  {term}
                </Link>
              ))}
            </div>
            <div className="flex items-center gap-3 shrink-0">
              <Link
                to="/recherche-avancee"
                className="px-2 py-0.5 rounded-md font-semibold text-[#173F35] hover:bg-[#173F35]/[0.07] hover:no-underline whitespace-nowrap soft-link-press"
              >
                Recherche avancée
              </Link>
              <span aria-hidden="true" className="text-[#D8DDD7]">|</span>
              <Link
                to="/aide"
                className="px-2 py-0.5 rounded-md text-[#66706A] hover:text-[#173F35] hover:bg-[#173F35]/[0.06] hover:no-underline whitespace-nowrap soft-link-press"
              >
                Aide à la recherche
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Main Editorial Directory: Les corpus juridiques */}
      <section className="max-w-[1160px] mx-auto px-4 sm:px-6 pt-10 pb-6" aria-labelledby="heading-corpus">
        <div className="flex items-baseline justify-between gap-4 pb-3 border-b border-[#202522]/85">
          <h2 id="heading-corpus" className="font-serif text-2xl sm:text-[26px] font-medium text-[#202522]">
            Les corpus juridiques
          </h2>
          <Link
            to="/codes"
            className="text-sm text-[#173F35] font-medium px-2.5 py-1 -mr-2.5 rounded-lg hover:bg-[#F8F7F2] hover:no-underline whitespace-nowrap soft-link-press"
          >
            Tout le répertoire →
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-10 mt-1">
          {CORPUS_ENTRIES.map((entry) => (
            <div key={entry.to} className="border-b border-[#E3E7E2] py-1">
              <Link
                to={entry.to}
                className="group flex items-center justify-between gap-4 py-3 px-3.5 -mx-3.5 rounded-xl hover:bg-[#F8F7F2] hover:no-underline soft-link-press"
              >
                <div>
                  <h3 className="font-sans text-base font-semibold text-[#202522] group-hover:text-[#173F35] transition-colors">
                    {entry.title}
                  </h3>
                  <p className="text-sm text-[#66706A] mt-0.5">{entry.description}</p>
                </div>
                <ArrowRight
                  className="w-4 h-4 text-[#66706A] group-hover:text-[#173F35] group-hover:translate-x-1 transition-all duration-200 shrink-0"
                  aria-hidden="true"
                />
              </Link>
            </div>
          ))}
        </div>
      </section>

      {/* Profile Pathways: Employeurs et RH | Salariés et assurés sociaux */}
      <section className="max-w-[1160px] mx-auto px-4 sm:px-6 py-8" aria-label="Accès par profil">
        <div className="bg-[#F8F7F2] border border-[#E3E7E2] rounded-2xl soft-surface grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-[#E3E7E2] overflow-hidden">
          <div className="p-6 sm:p-8 flex flex-col justify-between">
            <div>
              <h2 className="font-serif text-2xl font-medium text-[#173F35]">
                Employeurs et RH
              </h2>
              <p className="text-sm text-[#66706A] mt-1">
                Sécurisez vos obligations en droit du travail, paie et prévoyance sociale.
              </p>
              <ul className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-y-1 gap-x-3 text-sm text-[#202522]">
                <li>
                  <Link to="/ressources/guide-pratique-embauche-salarie-cote-divoire" className="inline-block px-2 py-1 -mx-2 rounded-lg hover:bg-white/85 hover:text-[#173F35] hover:no-underline soft-link-press">
                    Embaucher un salarié
                  </Link>
                </li>
                <li>
                  <Link to="/thematiques/contrat-de-travail-cdd-cdi" className="inline-block px-2 py-1 -mx-2 rounded-lg hover:bg-white/85 hover:text-[#173F35] hover:no-underline soft-link-press">
                    Gérer un contrat de travail
                  </Link>
                </li>
                <li>
                  <Link to="/thematiques/cotisations-sociales-cnps" className="inline-block px-2 py-1 -mx-2 rounded-lg hover:bg-white/85 hover:text-[#173F35] hover:no-underline soft-link-press">
                    Déclarer les travailleurs (CNPS)
                  </Link>
                </li>
                <li>
                  <Link to="/ressources/calendrier-obligations-sociales-employeur" className="inline-block px-2 py-1 -mx-2 rounded-lg hover:bg-white/85 hover:text-[#173F35] hover:no-underline soft-link-press">
                    Calendrier des cotisations & DISA
                  </Link>
                </li>
                <li>
                  <Link to="/thematiques/licenciement-motif-economique" className="inline-block px-2 py-1 -mx-2 rounded-lg hover:bg-white/85 hover:text-[#173F35] hover:no-underline soft-link-press">
                    Gérer une rupture de contrat
                  </Link>
                </li>
                <li>
                  <Link to="/thematiques/representation-personnel-syndicats" className="inline-block px-2 py-1 -mx-2 rounded-lg hover:bg-white/85 hover:text-[#173F35] hover:no-underline soft-link-press">
                    Représentation du personnel
                  </Link>
                </li>
              </ul>
            </div>
            <div className="mt-6">
              <Link
                to="/employeurs"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#173F35] px-3 py-1.5 -ml-3 rounded-xl hover:bg-white/85 hover:no-underline soft-link-press"
              >
                Accéder au parcours Employeurs et RH →
              </Link>
            </div>
          </div>

          <div className="p-6 sm:p-8 flex flex-col justify-between">
            <div>
              <h2 className="font-serif text-2xl font-medium text-[#173F35]">
                Salariés et assurés sociaux
              </h2>
              <p className="text-sm text-[#66706A] mt-1">
                Comprenez vos droits, votre contrat, vos congés et vos prestations sociales.
              </p>
              <ul className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-y-1 gap-x-3 text-sm text-[#202522]">
                <li>
                  <Link to="/thematiques/contrat-de-travail-cdd-cdi" className="inline-block px-2 py-1 -mx-2 rounded-lg hover:bg-white/85 hover:text-[#173F35] hover:no-underline soft-link-press">
                    Comprendre son contrat
                  </Link>
                </li>
                <li>
                  <Link to="/thematiques/salaire-minimum-smig" className="inline-block px-2 py-1 -mx-2 rounded-lg hover:bg-white/85 hover:text-[#173F35] hover:no-underline soft-link-press">
                    Salaire minimum (SMIG) et paie
                  </Link>
                </li>
                <li>
                  <Link to="/thematiques/duree-travail-conges-payes" className="inline-block px-2 py-1 -mx-2 rounded-lg hover:bg-white/85 hover:text-[#173F35] hover:no-underline soft-link-press">
                    Vérifier ses droits aux congés
                  </Link>
                </li>
                <li>
                  <Link to="/ressources/guide-salarie-verifier-droits-licenciement" className="inline-block px-2 py-1 -mx-2 rounded-lg hover:bg-white/85 hover:text-[#173F35] hover:no-underline soft-link-press">
                    Comprendre un licenciement
                  </Link>
                </li>
                <li>
                  <Link to="/thematiques/protection-maternite-egalite" className="inline-block px-2 py-1 -mx-2 rounded-lg hover:bg-white/85 hover:text-[#173F35] hover:no-underline soft-link-press">
                    Maternité et prestations CNPS
                  </Link>
                </li>
                <li>
                  <Link to="/thematiques/retraite-assurance-vieillesse" className="inline-block px-2 py-1 -mx-2 rounded-lg hover:bg-white/85 hover:text-[#173F35] hover:no-underline soft-link-press">
                    Préparer sa retraite (60 ans)
                  </Link>
                </li>
              </ul>
            </div>
            <div className="mt-6">
              <Link
                to="/salaries"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#173F35] px-3 py-1.5 -ml-3 rounded-xl hover:bg-white/85 hover:no-underline soft-link-press"
              >
                Connaître vos droits →
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Two-Column Editorial Section: Actualités juridiques vérifiées + Index thématique */}
      <section className="max-w-[1160px] mx-auto px-4 sm:px-6 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* Verified Legal News */}
          <div className="lg:col-span-7">
            <div className="flex items-baseline justify-between gap-4 pb-3 border-b border-[#202522]/85">
              <h2 className="font-serif text-2xl font-medium text-[#202522]">
                Actualité juridique vérifiée
              </h2>
              <Link
                to="/actualites"
                className="text-sm text-[#173F35] font-medium px-2.5 py-1 -mr-2.5 rounded-lg hover:bg-[#F8F7F2] hover:no-underline whitespace-nowrap soft-link-press"
              >
                Toute la veille →
              </Link>
            </div>

            <div className="divide-y divide-[#E3E7E2] mt-1">
              {NEWS_ARTICLES.slice(0, 4).map((article) => (
                <article key={article.id} className="py-4 px-3 -mx-3 rounded-xl hover:bg-[#F8F7F2]/75 transition-colors">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#66706A] tabular-nums">
                    <time dateTime={article.publishedAt}>{formatFrenchDate(article.publishedAt)}</time>
                    <span aria-hidden="true">·</span>
                    <span className="text-[#173F35] font-semibold">
                      {NEWS_STAGE_LABELS[article.stage] || article.stage}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{article.source}</span>
                  </div>
                  <h3 className="font-serif text-lg font-medium text-[#202522] mt-1 leading-snug">
                    <Link to={`/actualites/${article.slug}`} className="hover:text-[#173F35] hover:underline">
                      {article.title}
                    </Link>
                  </h3>
                  <p className="text-sm text-[#66706A] mt-1 line-clamp-2">{article.summary}</p>
                </article>
              ))}
            </div>
          </div>

          {/* Thematic Index */}
          <div className="lg:col-span-5">
            <div className="flex items-baseline justify-between gap-4 pb-3 border-b border-[#202522]/85">
              <h2 className="font-serif text-2xl font-medium text-[#202522]">
                Index thématique
              </h2>
              <Link
                to="/thematiques"
                className="text-sm text-[#173F35] font-medium px-2.5 py-1 -mr-2.5 rounded-lg hover:bg-[#F8F7F2] hover:no-underline whitespace-nowrap soft-link-press"
              >
                Encyclopédie →
              </Link>
            </div>

            <ul className="divide-y divide-[#E3E7E2] mt-1">
              {TOPIC_DOSSIERS.map((topic) => (
                <li key={topic.id}>
                  <Link
                    to={`/thematiques/${topic.slug}`}
                    className="group flex items-start justify-between gap-3 py-3 px-3 -mx-3 rounded-xl hover:bg-[#F8F7F2]/85 hover:no-underline soft-link-press"
                  >
                    <div>
                      <span className="text-sm font-semibold text-[#202522] group-hover:text-[#173F35] transition-colors">
                        {topic.title}
                      </span>
                      <p className="text-xs text-[#66706A] mt-0.5 line-clamp-1">{topic.shortDescription}</p>
                    </div>
                    <ArrowRight className="w-3.5 h-3.5 text-[#66706A] mt-1 shrink-0 group-hover:text-[#173F35] group-hover:translate-x-1 transition-all duration-200" aria-hidden="true" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>
    </div>
  );
}
