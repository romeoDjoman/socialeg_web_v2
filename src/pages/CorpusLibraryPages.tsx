import React, { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Bookmark, BookmarkCheck, ExternalLink, Flag } from 'lucide-react';
import { COLLECTIVE_AGREEMENTS, COURT_DECISIONS, INTERNATIONAL_INSTRUMENTS } from '../data/collectiveAndIntlData';
import {
  Breadcrumbs,
  CopyCitationButton,
  ErrorReportModal,
  LegalStatusText,
} from '../components/LegalBadges';
import { formatFrenchDate } from '../lib/versionDiff';
import { useApp } from '../context/AppContext';

export function JurisprudencePage() {
  const { slug } = useParams<{ slug?: string }>();
  const { isBookmarked, toggleBookmark } = useApp();
  const [jurisdictionFilter, setJurisdictionFilter] = useState('ALL');
  const [query, setQuery] = useState('');
  const [errorModalOpen, setErrorModalOpen] = useState(false);

  if (slug) {
    const decision = COURT_DECISIONS.find((d) => d.slug === slug);
    if (!decision) {
      return (
        <div className="max-w-4xl mx-auto px-4 py-12">
          <Breadcrumbs items={[{ label: 'Accueil', to: '/' }, { label: 'Jurisprudence', to: '/jurisprudence' }, { label: 'Notice introuvable' }]} />
          <h1 className="font-serif text-3xl font-semibold text-[#173F35]">Notice jurisprudentielle introuvable</h1>
          <Link to="/jurisprudence" className="inline-block mt-5 text-sm text-[#173F35] hover:underline">
            ← Retour à la jurisprudence sociale
          </Link>
        </div>
      );
    }

    const bookmarked = isBookmarked(decision.id);
    return (
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Breadcrumbs
          items={[
            { label: 'Accueil', to: '/' },
            { label: 'Jurisprudence sociale', to: '/jurisprudence' },
            { label: decision.litigationNature },
          ]}
        />

        <div className="mb-6 border-l-2 border-[#B67D42] bg-[#F8F7F2] px-5 py-4 text-sm text-[#202522]">
          <p className="font-semibold text-[#173F35]">Politique d’intégrité et d’anonymisation Socialeg</p>
          <p className="mt-1 leading-relaxed">{decision.fullTextNotice}</p>
        </div>

        <header className="pb-5 border-b border-[#DDE1DC]">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#66706A] mb-2">
            <span className="font-semibold text-[#173F35] uppercase tracking-wider">{decision.jurisdiction}</span>
            <span aria-hidden="true">·</span>
            <span>{decision.formation}</span>
            <span aria-hidden="true">·</span>
            <LegalStatusText status={decision.status} />
          </div>
          <h1 className="font-serif text-3xl font-semibold text-[#173F35]">{decision.title}</h1>
          <p className="text-xs text-[#66706A] mt-2">{decision.decisionNumber}</p>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mt-8">
          <article className="lg:col-span-8 space-y-6 bg-white border border-[#DDE1DC] rounded-sm p-6 sm:p-8">
            <section>
              <h2 className="text-xs uppercase tracking-[0.12em] font-semibold text-[#173F35] mb-2">Faits & contexte contentieux</h2>
              <p className="text-sm text-[#202522] leading-relaxed">{decision.facts}</p>
            </section>

            <section className="pt-4 border-t border-[#DDE1DC]">
              <h2 className="text-xs uppercase tracking-[0.12em] font-semibold text-[#173F35] mb-2">Parcours procédural</h2>
              <p className="text-sm text-[#202522] leading-relaxed">{decision.procedure}</p>
            </section>

            <section className="pt-4 border-t border-[#DDE1DC]">
              <h2 className="text-xs uppercase tracking-[0.12em] font-semibold text-[#173F35] mb-2">Questions juridiques posées</h2>
              <ul className="list-disc pl-5 space-y-1.5 text-sm text-[#202522]">
                {decision.legalQuestions.map((q, i) => (
                  <li key={i}>{q}</li>
                ))}
              </ul>
            </section>

            <section className="pt-4 border-t border-[#DDE1DC]">
              <h2 className="text-xs uppercase tracking-[0.12em] font-semibold text-[#173F35] mb-2">
                Analyse des principes jurisprudentiels
              </h2>
              <p className="font-serif text-base text-[#202522] leading-relaxed">{decision.motifs}</p>
            </section>

            <section className="pt-4 border-t border-[#DDE1DC]">
              <h2 className="text-xs uppercase tracking-[0.12em] font-semibold text-[#173F35] mb-2">Dispositif littéral</h2>
              <p className="text-sm text-[#66706A] italic">{decision.dispositif}</p>
            </section>

            <section className="bg-[#F8F7F2] border border-[#DDE1DC] rounded-sm p-4">
              <h2 className="text-xs uppercase tracking-[0.12em] font-semibold text-[#8C5A2B] mb-1">
                Point pratique éditorial (distinct de la décision)
              </h2>
              <p className="text-sm text-[#202522] leading-relaxed">{decision.editorialSummary}</p>
            </section>
          </article>

          <aside className="lg:col-span-4 space-y-6">
            <div className="bg-[#F8F7F2] border border-[#DDE1DC] rounded-sm p-5 space-y-3 text-sm">
              <h2 className="text-xs uppercase tracking-[0.12em] font-semibold text-[#173F35]">Métadonnées judiciaires</h2>
              <dl className="space-y-2.5 text-xs">
                <div>
                  <dt className="text-[#66706A]">Juridiction</dt>
                  <dd className="text-[#202522] font-medium mt-0.5">{decision.jurisdiction}</dd>
                </div>
                <div>
                  <dt className="text-[#66706A]">Formation</dt>
                  <dd className="text-[#202522] mt-0.5">{decision.formation}</dd>
                </div>
                <div>
                  <dt className="text-[#66706A]">Nature du litige</dt>
                  <dd className="text-[#202522] mt-0.5">{decision.litigationNature}</dd>
                </div>
                <div>
                  <dt className="text-[#66706A]">Anonymisation</dt>
                  <dd className="text-[#202522] mt-0.5">{decision.anonymizationStatus}</dd>
                </div>
                <div>
                  <dt className="text-[#66706A]">Source</dt>
                  <dd className="text-[#202522] mt-0.5">{decision.source}</dd>
                </div>
              </dl>
            </div>

            <div className="bg-white border border-[#DDE1DC] rounded-sm p-5">
              <h2 className="text-xs uppercase tracking-[0.12em] font-semibold text-[#173F35] mb-3">
                Textes cités dans le Code
              </h2>
              <ul className="space-y-2 text-sm">
                {decision.citedTexts.map((t) => (
                  <li key={t.path}>
                    <Link to={t.path} className="text-[#173F35] hover:underline">
                      {t.label} →
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div className="bg-white border border-[#DDE1DC] rounded-sm p-5 space-y-2.5">
              <CopyCitationButton citation={`${decision.title} — ${decision.jurisdiction} (${decision.decisionNumber}) — Socialeg`} />
              <div>
                <button
                  type="button"
                  onClick={() =>
                    toggleBookmark({
                      id: decision.id,
                      title: decision.title,
                      reference: decision.litigationNature,
                      path: `/jurisprudence/${decision.slug}`,
                      type: 'JURISPRUDENCE',
                    })
                  }
                  className="inline-flex items-center gap-2 text-sm text-[#173F35] hover:underline cursor-pointer"
                >
                  {bookmarked ? <BookmarkCheck className="w-4 h-4" /> : <Bookmark className="w-4 h-4" />}
                  <span>{bookmarked ? 'Retirer des favoris' : 'Ajouter aux favoris'}</span>
                </button>
              </div>
              <div>
                <button
                  type="button"
                  onClick={() => setErrorModalOpen(true)}
                  className="inline-flex items-center gap-2 text-sm text-[#8B2E2E] hover:underline cursor-pointer"
                >
                  <Flag className="w-4 h-4" />
                  <span>Signaler une erreur ou proposer un arrêt</span>
                </button>
              </div>
            </div>
          </aside>
        </div>

        <ErrorReportModal
          isOpen={errorModalOpen}
          onClose={() => setErrorModalOpen(false)}
          documentRef={decision.title}
          documentPath={`/jurisprudence/${decision.slug}`}
        />
      </div>
    );
  }

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return COURT_DECISIONS.filter((d) => {
      if (jurisdictionFilter !== 'ALL' && !d.jurisdiction.toLowerCase().includes(jurisdictionFilter)) return false;
      if (q && !`${d.title} ${d.litigationNature} ${d.keywords.join(' ')} ${d.motifs}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [jurisdictionFilter, query]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <Breadcrumbs items={[{ label: 'Accueil', to: '/' }, { label: 'Jurisprudence sociale' }]} />

      <header className="pb-6 border-b border-[#DDE1DC]">
        <p className="text-xs uppercase tracking-[0.12em] text-[#66706A] font-medium mb-2">
          Juridictions sociales de Côte d’Ivoire
        </p>
        <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#173F35]">Jurisprudence sociale</h1>
        <p className="text-base text-[#202522] mt-2 max-w-3xl leading-relaxed">
          Décisions et synthèses jurisprudentielles relatives aux différends individuels et collectifs du travail et de la prévoyance sociale en Côte d’Ivoire.
        </p>
      </header>

      <div className="mt-6 border-l-2 border-[#B67D42] bg-[#F8F7F2] px-5 py-4 text-sm text-[#202522]">
        <p className="font-semibold text-[#173F35]">Transparence sur l’indexation des décisions de justice</p>
        <p className="mt-1 leading-relaxed">
          Socialeg ne publie aucun arrêt fictif et n’invente aucun numéro de décision. Dans l’attente de la numérisation et de l’anonymisation intégrale des bulletins des greffes ivoiriens (Cour de cassation, Cours d’appel, Tribunaux du travail), cette rubrique présente des notices analytiques de référence strictement adossées aux articles du Code du travail.
        </p>
      </div>

      <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-3 bg-[#F8F7F2] border border-[#DDE1DC] rounded-sm p-4">
        <div className="md:col-span-2">
          <label htmlFor="jp-q" className="block text-xs font-medium text-[#66706A] mb-1">
            Rechercher un thème contentieux
          </label>
          <input
            id="jp-q"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Ex. licenciement, CDD, délégué du personnel…"
            className="w-full border border-[#DDE1DC] bg-white rounded-sm px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label htmlFor="jp-jur" className="block text-xs font-medium text-[#66706A] mb-1">
            Juridiction
          </label>
          <select
            id="jp-jur"
            value={jurisdictionFilter}
            onChange={(e) => setJurisdictionFilter(e.target.value)}
            className="w-full border border-[#DDE1DC] bg-white rounded-sm px-3 py-2 text-sm"
          >
            <option value="ALL">Toutes les juridictions</option>
            <option value="cassation">Cour de cassation</option>
            <option value="appel">Cours d’appel et Tribunaux du travail</option>
          </select>
        </div>
      </div>

      <ul className="mt-6 divide-y divide-[#DDE1DC] border-t border-b border-[#DDE1DC]">
        {filtered.map((d) => (
          <li key={d.id} className="py-5">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#66706A] mb-1.5">
              <span className="font-semibold text-[#173F35]">{d.jurisdiction}</span>
              <span aria-hidden="true">·</span>
              <span>{d.formation}</span>
              <span aria-hidden="true">·</span>
              <span>{d.litigationNature}</span>
            </div>
            <h2 className="font-serif text-xl font-semibold text-[#173F35]">
              <Link to={`/jurisprudence/${d.slug}`} className="hover:underline">
                {d.title}
              </Link>
            </h2>
            <p className="text-sm text-[#202522] mt-2 leading-relaxed max-w-4xl">{d.facts}</p>
            <p className="text-xs text-[#66706A] mt-2">
              {d.decisionNumber} ·{' '}
              <Link to={`/jurisprudence/${d.slug}`} className="text-[#173F35] font-medium hover:underline">
                Lire la notice structurée →
              </Link>
            </p>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function CollectiveAgreementsPage() {
  const { slug } = useParams<{ slug?: string }>();
  const { isBookmarked, toggleBookmark } = useApp();
  const [sectorFilter, setSectorFilter] = useState('ALL');
  const [query, setQuery] = useState('');
  const [errorModalOpen, setErrorModalOpen] = useState(false);

  if (slug) {
    const cc = COLLECTIVE_AGREEMENTS.find((c) => c.slug === slug);
    if (!cc) {
      return (
        <div className="max-w-4xl mx-auto px-4 py-12">
          <Breadcrumbs items={[{ label: 'Accueil', to: '/' }, { label: 'Conventions collectives', to: '/conventions-collectives' }, { label: 'Introuvable' }]} />
          <h1 className="font-serif text-3xl font-semibold text-[#173F35]">Convention collective introuvable</h1>
          <Link to="/conventions-collectives" className="inline-block mt-5 text-sm text-[#173F35] hover:underline">
            ← Retour aux conventions collectives
          </Link>
        </div>
      );
    }

    const bookmarked = isBookmarked(cc.id);

    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Breadcrumbs
          items={[
            { label: 'Accueil', to: '/' },
            { label: 'Conventions collectives', to: '/conventions-collectives' },
            { label: cc.sector },
          ]}
        />

        <header className="pb-5 border-b border-[#DDE1DC]">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#66706A] mb-2">
            <span className="uppercase tracking-wider font-semibold text-[#173F35]">{cc.sector}</span>
            <span aria-hidden="true">·</span>
            <LegalStatusText status={cc.status} />
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">Signée le {formatFrenchDate(cc.signatureDate)}</span>
          </div>
          <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#173F35]">{cc.title}</h1>
          <p className="text-sm text-[#66706A] mt-2">{cc.branch}</p>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mt-8">
          <div className="lg:col-span-8 space-y-6">
            <section className="bg-[#F8F7F2] border border-[#DDE1DC] rounded-sm p-5">
              <h2 className="text-xs uppercase tracking-[0.12em] font-semibold text-[#173F35] mb-2">
                Champ d’application & extension
              </h2>
              <p className="text-sm text-[#202522] leading-relaxed">{cc.scope}</p>
              <p className="text-xs text-[#66706A] mt-2">{cc.extensionInfo}</p>
            </section>

            <section className="bg-white border border-[#DDE1DC] rounded-sm p-6 sm:p-8">
              <h2 className="font-serif text-2xl font-semibold text-[#173F35] mb-4">
                Dispositions essentielles référencées
              </h2>
              <div className="divide-y divide-[#DDE1DC]">
                {cc.keyProvisions.map((prov, idx) => (
                  <article key={idx} className="py-4 first:pt-0 last:pb-0">
                    <p className="text-xs uppercase tracking-wider font-semibold text-[#173F35]">{prov.articleRef}</p>
                    <h3 className="font-serif text-lg font-semibold text-[#202522] mt-0.5">{prov.title}</h3>
                    <p className="text-sm text-[#202522] mt-2 leading-relaxed">{prov.content}</p>
                  </article>
                ))}
              </div>
            </section>

            {cc.amendments.length > 0 && (
              <section className="bg-white border border-[#DDE1DC] rounded-sm p-6">
                <h2 className="font-serif text-xl font-semibold text-[#173F35] mb-3">Avenants et évolutions</h2>
                <ul className="divide-y divide-[#DDE1DC]">
                  {cc.amendments.map((am, idx) => (
                    <li key={idx} className="py-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-medium text-sm text-[#202522]">{am.title}</span>
                        <LegalStatusText status={am.status} />
                      </div>
                      <p className="text-xs text-[#66706A] mt-1 tabular-nums">
                        Date : {formatFrenchDate(am.date)} — {am.scope}
                      </p>
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </div>

          <aside className="lg:col-span-4 space-y-6">
            <div className="bg-[#F8F7F2] border border-[#DDE1DC] rounded-sm p-5 space-y-3 text-xs">
              <h2 className="text-xs uppercase tracking-[0.12em] font-semibold text-[#173F35]">Parties signataires</h2>
              <div>
                <p className="text-[#66706A] font-medium">Organisations d’employeurs</p>
                <ul className="list-disc pl-4 mt-1 space-y-1 text-[#202522]">
                  {cc.signatories.employers.map((e, i) => (
                    <li key={i}>{e}</li>
                  ))}
                </ul>
              </div>
              <div className="pt-2 border-t border-[#DDE1DC]">
                <p className="text-[#66706A] font-medium">Organisations de travailleurs</p>
                <ul className="list-disc pl-4 mt-1 space-y-1 text-[#202522]">
                  {cc.signatories.unions.map((u, i) => (
                    <li key={i}>{u}</li>
                  ))}
                </ul>
              </div>
              <div className="pt-2 border-t border-[#DDE1DC]">
                <p className="text-[#66706A]">Source officielle : {cc.officialSource}</p>
                <p className="text-[#66706A] mt-1 tabular-nums">Vérifié le {formatFrenchDate(cc.lastVerifiedAt)}</p>
              </div>
            </div>

            <div className="bg-white border border-[#DDE1DC] rounded-sm p-5">
              <h2 className="text-xs uppercase tracking-[0.12em] font-semibold text-[#173F35] mb-3">
                Articulation avec le Code du travail
              </h2>
              <ul className="space-y-2 text-sm">
                {cc.relatedCodeArticlePaths.map((item) => (
                  <li key={item.path}>
                    <Link to={item.path} className="text-[#173F35] hover:underline">
                      {item.label} →
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div className="bg-white border border-[#DDE1DC] rounded-sm p-5 space-y-2.5">
              <CopyCitationButton citation={`${cc.title}, signée le ${formatFrenchDate(cc.signatureDate)} — Socialeg`} />
              <div>
                <button
                  type="button"
                  onClick={() =>
                    toggleBookmark({
                      id: cc.id,
                      title: cc.title,
                      reference: cc.sector,
                      path: `/conventions-collectives/${cc.slug}`,
                      type: 'CONVENTION_COLLECTIVE',
                    })
                  }
                  className="inline-flex items-center gap-2 text-sm text-[#173F35] hover:underline cursor-pointer"
                >
                  {bookmarked ? <BookmarkCheck className="w-4 h-4" /> : <Bookmark className="w-4 h-4" />}
                  <span>{bookmarked ? 'Retirer des favoris' : 'Ajouter aux favoris'}</span>
                </button>
              </div>
              <div>
                <button
                  type="button"
                  onClick={() => setErrorModalOpen(true)}
                  className="inline-flex items-center gap-2 text-sm text-[#8B2E2E] hover:underline cursor-pointer"
                >
                  <Flag className="w-4 h-4" />
                  <span>Signaler un avenant ou une erreur</span>
                </button>
              </div>
            </div>
          </aside>
        </div>

        <ErrorReportModal
          isOpen={errorModalOpen}
          onClose={() => setErrorModalOpen(false)}
          documentRef={cc.title}
          documentPath={`/conventions-collectives/${cc.slug}`}
        />
      </div>
    );
  }

  const sectors = Array.from(new Set(COLLECTIVE_AGREEMENTS.map((c) => c.sector)));
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return COLLECTIVE_AGREEMENTS.filter((c) => {
      if (sectorFilter !== 'ALL' && c.sector !== sectorFilter) return false;
      if (q && !`${c.title} ${c.sector} ${c.branch} ${c.summary}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [sectorFilter, query]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <Breadcrumbs items={[{ label: 'Accueil', to: '/' }, { label: 'Conventions collectives' }]} />

      <header className="pb-6 border-b border-[#DDE1DC]">
        <p className="text-xs uppercase tracking-[0.12em] text-[#66706A] font-medium mb-2">
          Droit conventionnel — République de Côte d’Ivoire
        </p>
        <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#173F35]">
          Conventions collectives et accords de branche
        </h1>
        <p className="text-base text-[#202522] mt-2 max-w-3xl leading-relaxed">
          Convention collective interprofessionnelle du 19 juillet 1977, annexes sectorielles et dispositions conventionnelles articulées avec le Code du travail.
        </p>
      </header>

      <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-3 bg-[#F8F7F2] border border-[#DDE1DC] rounded-sm p-4">
        <div className="md:col-span-2">
          <label htmlFor="cc-q" className="block text-xs font-medium text-[#66706A] mb-1">
            Rechercher par branche ou clause (essai, préavis, ancienneté…)
          </label>
          <input
            id="cc-q"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Ex. interprofessionnelle, banques, BTP, prime d’ancienneté…"
            className="w-full border border-[#DDE1DC] bg-white rounded-sm px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label htmlFor="cc-sec" className="block text-xs font-medium text-[#66706A] mb-1">
            Secteur d’activité
          </label>
          <select
            id="cc-sec"
            value={sectorFilter}
            onChange={(e) => setSectorFilter(e.target.value)}
            className="w-full border border-[#DDE1DC] bg-white rounded-sm px-3 py-2 text-sm"
          >
            <option value="ALL">Tous les secteurs</option>
            {sectors.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>
      </div>

      <ul className="mt-6 divide-y divide-[#DDE1DC] border-t border-b border-[#DDE1DC]">
        {filtered.map((cc) => (
          <li key={cc.id} className="py-5">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#66706A] mb-1.5">
              <span className="font-semibold text-[#173F35] uppercase tracking-wider">{cc.sector}</span>
              <span aria-hidden="true">·</span>
              <LegalStatusText status={cc.status} />
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">Signature : {formatFrenchDate(cc.signatureDate)}</span>
            </div>
            <h2 className="font-serif text-xl font-semibold text-[#173F35]">
              <Link to={`/conventions-collectives/${cc.slug}`} className="hover:underline">
                {cc.title}
              </Link>
            </h2>
            <p className="text-sm text-[#202522] mt-2 leading-relaxed max-w-4xl">{cc.summary}</p>
            <p className="text-xs text-[#66706A] mt-2">
              Branche : {cc.branch} ·{' '}
              <Link to={`/conventions-collectives/${cc.slug}`} className="text-[#173F35] font-medium hover:underline">
                Consulter les dispositions →
              </Link>
            </p>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function InternationalPage() {
  const { slug } = useParams<{ slug?: string }>();
  const { isBookmarked, toggleBookmark } = useApp();

  if (slug) {
    const inst = INTERNATIONAL_INSTRUMENTS.find((i) => i.slug === slug);
    if (!inst) {
      return (
        <div className="max-w-4xl mx-auto px-4 py-12">
          <Breadcrumbs items={[{ label: 'Accueil', to: '/' }, { label: 'Normes internationales', to: '/normes-internationales' }, { label: 'Introuvable' }]} />
          <h1 className="font-serif text-3xl font-semibold text-[#173F35]">Instrument international introuvable</h1>
          <Link to="/normes-internationales" className="inline-block mt-5 text-sm text-[#173F35] hover:underline">
            ← Retour aux normes internationales
          </Link>
        </div>
      );
    }

    const bookmarked = isBookmarked(inst.id);
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Breadcrumbs
          items={[
            { label: 'Accueil', to: '/' },
            { label: 'Normes internationales', to: '/normes-internationales' },
            { label: `Convention ${inst.code}` },
          ]}
        />

        <header className="pb-5 border-b border-[#DDE1DC]">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#66706A] mb-2">
            <span className="font-semibold text-[#173F35] uppercase tracking-wider">{inst.organization}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono text-[#202522]">{inst.code}</span>
            <span aria-hidden="true">·</span>
            <LegalStatusText status={inst.status} />
          </div>
          <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#173F35]">{inst.title}</h1>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mt-8">
          <div className="lg:col-span-8 space-y-6 bg-white border border-[#DDE1DC] rounded-sm p-6 sm:p-8">
            <section>
              <h2 className="text-xs uppercase tracking-[0.12em] font-semibold text-[#173F35] mb-2">Objet de l’instrument</h2>
              <p className="text-sm text-[#202522] leading-relaxed">{inst.summary}</p>
            </section>

            <section className="pt-4 border-t border-[#DDE1DC]">
              <h2 className="text-xs uppercase tracking-[0.12em] font-semibold text-[#173F35] mb-2">
                Applicabilité en droit interne ivoirien
              </h2>
              <p className="text-sm text-[#202522] leading-relaxed">{inst.domesticApplicability}</p>
              <p className="text-xs text-[#66706A] mt-2">{inst.legalScope}</p>
            </section>

            <section className="pt-4 border-t border-[#DDE1DC]">
              <h2 className="text-xs uppercase tracking-[0.12em] font-semibold text-[#173F35] mb-2">
                Obligations juridiques principales
              </h2>
              <ul className="list-disc pl-5 space-y-2 text-sm text-[#202522]">
                {inst.keyObligations.map((ob, idx) => (
                  <li key={idx}>{ob}</li>
                ))}
              </ul>
            </section>
          </div>

          <aside className="lg:col-span-4 space-y-6">
            <div className="bg-[#F8F7F2] border border-[#DDE1DC] rounded-sm p-5 space-y-3 text-xs">
              <h2 className="text-xs uppercase tracking-[0.12em] font-semibold text-[#173F35]">
                Statut d’engagement — Côte d’Ivoire
              </h2>
              <dl className="space-y-2.5">
                <div>
                  <dt className="text-[#66706A]">Adoption internationale</dt>
                  <dd className="text-[#202522] mt-0.5 tabular-nums">{formatFrenchDate(inst.adoptionDate)}</dd>
                </div>
                <div>
                  <dt className="text-[#66706A]">Cadre d’adoption</dt>
                  <dd className="text-[#202522] mt-0.5">{inst.signatureInfo}</dd>
                </div>
                <div>
                  <dt className="text-[#66706A]">Ratification par la Côte d’Ivoire</dt>
                  <dd className="text-[#173F35] font-semibold mt-0.5 tabular-nums">
                    {formatFrenchDate(inst.ratificationDate)}
                  </dd>
                </div>
                <div>
                  <dt className="text-[#66706A]">Entrée en vigueur en Côte d’Ivoire</dt>
                  <dd className="text-[#202522] font-medium mt-0.5 tabular-nums">
                    {formatFrenchDate(inst.entryIntoForceCI)}
                  </dd>
                </div>
                <div className="pt-2 border-t border-[#DDE1DC]">
                  <dt className="text-[#66706A]">Source officielle</dt>
                  <dd className="text-[#202522] mt-0.5">{inst.officialSource}</dd>
                  <a
                    href={inst.sourceUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-[#173F35] hover:underline mt-1"
                  >
                    <span>Vérifier sur OIT NORMLEX</span>
                    <ExternalLink className="w-3 h-3" aria-hidden="true" />
                  </a>
                </div>
              </dl>
            </div>

            <div className="bg-white border border-[#DDE1DC] rounded-sm p-5">
              <h2 className="text-xs uppercase tracking-[0.12em] font-semibold text-[#173F35] mb-3">
                Transposition en droit interne
              </h2>
              <ul className="space-y-2 text-sm">
                {inst.relatedCodeArticlePaths.map((p) => (
                  <li key={p.path}>
                    <Link to={p.path} className="text-[#173F35] hover:underline">
                      {p.label} →
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div className="bg-white border border-[#DDE1DC] rounded-sm p-5 space-y-2.5">
              <CopyCitationButton citation={`OIT, ${inst.title} (${inst.code}), ratifiée par la Côte d’Ivoire le ${formatFrenchDate(inst.ratificationDate)}`} />
              <div>
                <button
                  type="button"
                  onClick={() =>
                    toggleBookmark({
                      id: inst.id,
                      title: inst.title,
                      reference: `OIT ${inst.code}`,
                      path: `/normes-internationales/${inst.slug}`,
                      type: 'NORME_INTERNATIONALE',
                    })
                  }
                  className="inline-flex items-center gap-2 text-sm text-[#173F35] hover:underline cursor-pointer"
                >
                  {bookmarked ? <BookmarkCheck className="w-4 h-4" /> : <Bookmark className="w-4 h-4" />}
                  <span>{bookmarked ? 'Retirer des favoris' : 'Ajouter aux favoris'}</span>
                </button>
              </div>
            </div>
          </aside>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <Breadcrumbs items={[{ label: 'Accueil', to: '/' }, { label: 'Normes internationales et régionales' }]} />

      <header className="pb-6 border-b border-[#DDE1DC]">
        <p className="text-xs uppercase tracking-[0.12em] text-[#66706A] font-medium mb-2">
          Engagements internationaux de la République de Côte d’Ivoire
        </p>
        <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#173F35]">
          Normes internationales du travail (OIT & accords applicables)
        </h1>
        <p className="text-base text-[#202522] mt-2 max-w-3xl leading-relaxed">
          Conventions fondamentales de l’Organisation internationale du Travail ratifiées par la Côte d’Ivoire, avec distinction rigoureuse entre adoption, ratification, entrée en vigueur et applicabilité en droit interne.
        </p>
      </header>

      <div className="mt-6 overflow-x-auto border border-[#DDE1DC] rounded-sm">
        <table className="w-full text-left border-collapse text-sm">
          <thead>
            <tr className="bg-[#F8F7F2] border-b border-[#DDE1DC] text-xs uppercase tracking-wider text-[#66706A]">
              <th className="py-3 px-4 font-semibold">Code</th>
              <th className="py-3 px-4 font-semibold">Instrument</th>
              <th className="py-3 px-4 font-semibold">Adoption</th>
              <th className="py-3 px-4 font-semibold">Ratification CI</th>
              <th className="py-3 px-4 font-semibold">Entrée en vigueur CI</th>
              <th className="py-3 px-4 font-semibold">Statut</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#DDE1DC] bg-white">
            {INTERNATIONAL_INSTRUMENTS.map((inst) => (
              <tr key={inst.id} className="hover:bg-[#F8F7F2]/60">
                <td className="py-3.5 px-4 font-mono text-xs font-semibold text-[#173F35] whitespace-nowrap">
                  {inst.code}
                </td>
                <td className="py-3.5 px-4">
                  <Link
                    to={`/normes-internationales/${inst.slug}`}
                    className="font-serif text-base font-semibold text-[#173F35] hover:underline"
                  >
                    {inst.title}
                  </Link>
                  <p className="text-xs text-[#66706A] mt-1">{inst.summary}</p>
                </td>
                <td className="py-3.5 px-4 text-xs text-[#66706A] tabular-nums whitespace-nowrap">
                  {formatFrenchDate(inst.adoptionDate)}
                </td>
                <td className="py-3.5 px-4 text-xs text-[#202522] font-medium tabular-nums whitespace-nowrap">
                  {formatFrenchDate(inst.ratificationDate)}
                </td>
                <td className="py-3.5 px-4 text-xs text-[#202522] tabular-nums whitespace-nowrap">
                  {formatFrenchDate(inst.entryIntoForceCI)}
                </td>
                <td className="py-3.5 px-4 whitespace-nowrap">
                  <LegalStatusText status={inst.status} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
