import React, { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Bookmark, BookmarkCheck, Briefcase, ExternalLink, Flag, Gavel, Globe2 } from 'lucide-react';
import {
  Breadcrumbs,
  CopyCitationButton,
  ErrorReportModal,
  LegalStatusText,
} from '../components/LegalBadges';
import { formatFrenchDate } from '../lib/versionDiff';
import { useApp } from '../context/AppContext';
import { PremiumPaywall, ProBadge } from '../components/PremiumPaywall';
import { LegalRichText } from '../components/LegalRichText';

export function JurisprudencePage() {
  const { slug } = useParams<{ slug?: string }>();
  const { decisions, isBookmarked, toggleBookmark } = useApp();
  const [jurisdictionFilter, setJurisdictionFilter] = useState('ALL');
  const [query, setQuery] = useState('');
  const [errorModalOpen, setErrorModalOpen] = useState(false);

  if (slug) {
    const decision = decisions.find((d) => d.slug === slug);
    if (!decision) {
      return (
        <div className="max-w-4xl mx-auto px-4 py-12">
          <Breadcrumbs items={[{ label: 'Accueil', to: '/' }, { label: 'Jurisprudence', to: '/jurisprudence' }, { label: 'Notice introuvable' }]} />
          <h1 className="font-serif text-3xl font-semibold text-foreground">Notice jurisprudentielle introuvable</h1>
          <Link to="/jurisprudence" className="inline-block mt-5 text-sm text-primary hover:underline">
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

        <div className="mb-6 g-card px-5 py-4 text-sm text-foreground">
          <p className="font-semibold text-foreground">Politique d’intégrité et d’anonymisation Socialeg</p>
          <p className="mt-1 leading-relaxed">{decision.fullTextNotice}</p>
        </div>

        <header className="pb-5 border-b border-border">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground mb-2">
            <span className="font-semibold text-primary uppercase tracking-wider">{decision.jurisdiction}</span>
            <span aria-hidden="true">·</span>
            <span>{decision.formation}</span>
            <span aria-hidden="true">·</span>
            <LegalStatusText status={decision.status} />
          </div>
          <h1 className="font-serif text-3xl font-semibold text-foreground">{decision.title}</h1>
          <p className="text-xs text-muted-foreground mt-2">{decision.decisionNumber}</p>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mt-8">
          <article className="lg:col-span-8 space-y-6 g-card-elevated p-6 sm:p-8">
            <section>
              <h2 className="text-xs uppercase tracking-[0.12em] font-semibold text-foreground mb-2">Faits & contexte contentieux</h2>
              <p className="text-sm text-foreground leading-relaxed">{decision.facts}</p>
            </section>

            <section className="pt-4 border-t border-border">
              <h2 className="text-xs uppercase tracking-[0.12em] font-semibold text-foreground mb-2">Parcours procédural</h2>
              <p className="text-sm text-foreground leading-relaxed">{decision.procedure}</p>
            </section>

            <section className="pt-4 border-t border-border">
              <h2 className="text-xs uppercase tracking-[0.12em] font-semibold text-foreground mb-2">Questions juridiques posées</h2>
              <ul className="list-disc pl-5 space-y-1.5 text-sm text-foreground">
                {decision.legalQuestions.map((q, i) => (
                  <li key={i}>{q}</li>
                ))}
              </ul>
            </section>

            <section className="pt-4 border-t border-border">
              <h2 className="text-xs uppercase tracking-[0.12em] font-semibold text-foreground mb-2">
                Analyse des principes jurisprudentiels
              </h2>
              <LegalRichText content={decision.motifs} variant="legal" />
            </section>

            <section className="pt-4 border-t border-border">
              <h2 className="text-xs uppercase tracking-[0.12em] font-semibold text-foreground mb-2">Dispositif littéral</h2>
              <LegalRichText content={decision.dispositif} variant="compact" className="italic text-muted-foreground" />
            </section>

            <section className="g-card p-4">
              <h2 className="text-xs uppercase tracking-[0.12em] font-semibold text-foreground mb-1">
                Point pratique éditorial (distinct de la décision)
              </h2>
              <LegalRichText content={decision.editorialSummary} variant="compact" />
            </section>
          </article>

          <aside className="lg:col-span-4 space-y-6">
            <div className="g-card p-5 space-y-3 text-sm">
              <h2 className="text-xs uppercase tracking-[0.12em] font-semibold text-foreground">Métadonnées judiciaires</h2>
              <dl className="space-y-2.5 text-xs">
                <div>
                  <dt className="text-muted-foreground">Juridiction</dt>
                  <dd className="text-foreground font-medium mt-0.5">{decision.jurisdiction}</dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">Formation</dt>
                  <dd className="text-foreground mt-0.5">{decision.formation}</dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">Nature du litige</dt>
                  <dd className="text-foreground mt-0.5">{decision.litigationNature}</dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">Anonymisation</dt>
                  <dd className="text-foreground mt-0.5">{decision.anonymizationStatus}</dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">Source</dt>
                  <dd className="text-foreground mt-0.5">{decision.source}</dd>
                </div>
              </dl>
            </div>

            <div className="g-card p-5">
              <h2 className="text-xs uppercase tracking-[0.12em] font-semibold text-foreground mb-3">
                Textes cités dans le Code
              </h2>
              <ul className="space-y-2 text-sm">
                {decision.citedTexts.map((t) => (
                  <li key={t.path}>
                    <Link to={t.path} className="text-primary hover:underline">
                      {t.label} →
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div className="g-card p-5 space-y-2.5">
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
                  className="inline-flex items-center gap-2 px-2.5 py-1.5 -mx-2.5 rounded-lg text-sm text-primary hover:bg-primary-subtle-hover hover:text-primary cursor-pointer"
                >
                  {bookmarked ? <BookmarkCheck className="w-4 h-4" /> : <Bookmark className="w-4 h-4" />}
                  <span>{bookmarked ? 'Retirer des favoris' : 'Ajouter aux favoris'}</span>
                </button>
              </div>
              <div>
                <button
                  type="button"
                  onClick={() => setErrorModalOpen(true)}
                  className="inline-flex items-center gap-2 px-2.5 py-1.5 -mx-2.5 rounded-lg text-sm text-status-danger hover:bg-primary-subtle cursor-pointer"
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
    return decisions.filter((d) => {
      if (jurisdictionFilter !== 'ALL' && !d.jurisdiction.toLowerCase().includes(jurisdictionFilter)) return false;
      if (q && !`${d.title} ${d.litigationNature} ${d.keywords.join(' ')} ${d.motifs}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [decisions, jurisdictionFilter, query]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <Breadcrumbs items={[{ label: 'Accueil', to: '/' }, { label: 'Jurisprudence sociale' }]} />

      <header className="pb-6 border-b border-border">
        <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-foreground">Jurisprudence sociale</h1>
        <p className="text-sm sm:text-base text-muted-foreground mt-2 max-w-3xl leading-relaxed">
          Décisions et synthèses jurisprudentielles relatives aux différends individuels et collectifs du travail et de la prévoyance sociale en Côte d’Ivoire.
        </p>
      </header>

      <div className="mt-6 g-card px-5 py-4 text-sm text-foreground">
        <p className="font-semibold text-foreground">Transparence sur l’indexation des décisions de justice</p>
        <p className="mt-1 text-muted-foreground leading-relaxed">
          Socialeg ne publie aucun arrêt fictif et n’invente aucun numéro de décision. Dans l’attente de la numérisation et de l’anonymisation intégrale des bulletins des greffes ivoiriens (Cour de cassation, Cours d’appel, Tribunaux du travail), cette rubrique présente des notices analytiques de référence strictement adossées aux articles du Code du travail.
        </p>
      </div>

      <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-3.5 g-card p-5">
        <div className="md:col-span-2">
          <label htmlFor="jp-q" className="block text-xs font-semibold text-muted-foreground mb-1.5">
            Rechercher un thème contentieux
          </label>
          <input
            id="jp-q"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Ex. licenciement, CDD, délégué du personnel…"
            className="w-full border border-transparent bg-surface-secondary focus:bg-surface rounded-xl px-3.5 py-2 text-sm"
          />
        </div>
        <div>
          <label htmlFor="jp-jur" className="block text-xs font-semibold text-muted-foreground mb-1.5">
            Juridiction
          </label>
          <select
            id="jp-jur"
            value={jurisdictionFilter}
            onChange={(e) => setJurisdictionFilter(e.target.value)}
            className="w-full border border-transparent bg-surface-secondary focus:bg-surface rounded-xl px-3.5 py-2 text-sm"
          >
            <option value="ALL">Toutes les juridictions</option>
            <option value="cassation">Cour de cassation</option>
            <option value="appel">Cours d’appel et Tribunaux du travail</option>
          </select>
        </div>
      </div>

      <ul className="mt-6 space-y-3.5">
        {filtered.map((d) => (
          <li key={d.id} className="g-card-interactive p-5 sm:p-6">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground mb-1.5">
              <span className="font-semibold text-primary">{d.jurisdiction}</span>
              <span aria-hidden="true">·</span>
              <span>{d.formation}</span>
              <span aria-hidden="true">·</span>
              <span>{d.litigationNature}</span>
            </div>
            <h2 className="font-serif text-xl font-semibold text-foreground">
              <Link to={`/jurisprudence/${d.slug}`} className="hover:text-primary hover:underline">
                {d.title}
              </Link>
            </h2>
            <p className="text-sm text-foreground mt-2 leading-relaxed max-w-4xl">{d.facts}</p>
            <p className="text-xs text-muted-foreground mt-2.5">
              {d.decisionNumber} ·{' '}
              <Link to={`/jurisprudence/${d.slug}`} className="text-primary font-medium hover:underline">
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
  const { agreements, isBookmarked, toggleBookmark, hasProAccess } = useApp();
  const [sectorFilter, setSectorFilter] = useState('ALL');
  const [query, setQuery] = useState('');
  const [errorModalOpen, setErrorModalOpen] = useState(false);

  if (slug) {
    const cc = agreements.find((c) => c.slug === slug);
    if (!cc) {
      return (
        <div className="max-w-4xl mx-auto px-4 py-12">
          <Breadcrumbs items={[{ label: 'Accueil', to: '/' }, { label: 'Conventions collectives', to: '/conventions-collectives' }, { label: 'Introuvable' }]} />
          <h1 className="font-serif text-3xl font-semibold text-foreground">Convention collective introuvable</h1>
          <Link to="/conventions-collectives" className="inline-block mt-5 text-sm text-primary hover:underline">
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

        <header className="pb-5 border-b border-border">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground mb-2">
            <span className="uppercase tracking-wider font-semibold text-primary">{cc.sector}</span>
            <span aria-hidden="true">·</span>
            <LegalStatusText status={cc.status} />
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">Signée le {formatFrenchDate(cc.signatureDate)}</span>
          </div>
          <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-foreground">{cc.title}</h1>
          <p className="text-sm text-muted-foreground mt-2">{cc.branch}</p>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mt-8">
          <div className="lg:col-span-8 space-y-6">
            <section className="g-card p-5">
              <h2 className="text-xs uppercase tracking-[0.12em] font-semibold text-foreground mb-2">
                Champ d’application & extension
              </h2>
              <p className="text-sm text-foreground leading-relaxed">{cc.scope}</p>
              <p className="text-xs text-muted-foreground mt-2">{cc.extensionInfo}</p>
            </section>

            <section className="g-card-elevated p-6 sm:p-8">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                <h2 className="font-serif text-2xl font-semibold text-foreground">
                  Dispositions essentielles référencées ({cc.keyProvisions.length})
                </h2>
                {cc.keyProvisions.length > 15 && <ProBadge isPremium />}
              </div>
              {(() => {
                const isGated = cc.keyProvisions.length > 15 && !hasProAccess;
                const visibleProvisions = isGated ? cc.keyProvisions.slice(0, 15) : cc.keyProvisions;
                const remainingCount = cc.keyProvisions.length - visibleProvisions.length;
                return (
                  <>
                    <div className="divide-y divide-border">
                      {visibleProvisions.map((prov, idx) => (
                        <article key={idx} className="py-4 first:pt-0 last:pb-0">
                          <p className="text-xs uppercase tracking-wider font-semibold text-primary">{prov.articleRef}</p>
                          <h3 className="font-serif text-lg font-semibold text-foreground mt-0.5">{prov.title}</h3>
                          <LegalRichText content={prov.content} variant="legal" className="mt-2.5" />
                        </article>
                      ))}
                    </div>
                    {isGated && (
                      <div className="mt-8">
                        <PremiumPaywall
                          contentKind={`Convention collective intégrale (${cc.keyProvisions.length} articles)`}
                          title={`Accédez aux ${remainingCount} articles suivants de la Convention collective`}
                          description="Les 15 premiers articles de la Convention collective interprofessionnelle sont en accès libre. Activez Socialeg Pro pour consulter l’intégralité des dispositions conventionnelles."
                        />
                      </div>
                    )}
                  </>
                );
              })()}
            </section>

            {cc.amendments.length > 0 && (
              <section className="g-card-elevated p-6">
                <h2 className="font-serif text-xl font-semibold text-foreground mb-3">Avenants et évolutions</h2>
                <ul className="divide-y divide-border">
                  {cc.amendments.map((am, idx) => (
                    <li key={idx} className="py-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-medium text-sm text-foreground">{am.title}</span>
                        <LegalStatusText status={am.status} />
                      </div>
                      <p className="text-xs text-muted-foreground mt-1 tabular-nums">
                        Date : {formatFrenchDate(am.date)} — {am.scope}
                      </p>
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </div>

          <aside className="lg:col-span-4 space-y-6">
            <div className="g-card p-5 space-y-3 text-xs">
              <h2 className="text-xs uppercase tracking-[0.12em] font-semibold text-foreground">Parties signataires</h2>
              <div>
                <p className="text-muted-foreground font-medium">Organisations d’employeurs</p>
                <ul className="list-disc pl-4 mt-1 space-y-1 text-foreground">
                  {cc.signatories.employers.map((e, i) => (
                    <li key={i}>{e}</li>
                  ))}
                </ul>
              </div>
              <div className="pt-2 border-t border-border">
                <p className="text-muted-foreground font-medium">Organisations de travailleurs</p>
                <ul className="list-disc pl-4 mt-1 space-y-1 text-foreground">
                  {cc.signatories.unions.map((u, i) => (
                    <li key={i}>{u}</li>
                  ))}
                </ul>
              </div>
              <div className="pt-2 border-t border-border">
                <p className="text-muted-foreground">Source officielle : {cc.officialSource}</p>
                <p className="text-muted-foreground mt-1 tabular-nums">Vérifié le {formatFrenchDate(cc.lastVerifiedAt)}</p>
              </div>
            </div>

            <div className="g-card p-5">
              <h2 className="text-xs uppercase tracking-[0.12em] font-semibold text-foreground mb-3">
                Articulation avec le Code du travail
              </h2>
              <ul className="space-y-2 text-sm">
                {cc.relatedCodeArticlePaths.map((item) => (
                  <li key={item.path}>
                    <Link to={item.path} className="text-primary hover:underline">
                      {item.label} →
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div className="g-card p-5 space-y-2.5">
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
                  className="inline-flex items-center gap-2 px-2.5 py-1.5 -mx-2.5 rounded-lg text-sm text-primary hover:bg-primary-subtle-hover hover:text-primary cursor-pointer"
                >
                  {bookmarked ? <BookmarkCheck className="w-4 h-4" /> : <Bookmark className="w-4 h-4" />}
                  <span>{bookmarked ? 'Retirer des favoris' : 'Ajouter aux favoris'}</span>
                </button>
              </div>
              <div>
                <button
                  type="button"
                  onClick={() => setErrorModalOpen(true)}
                  className="inline-flex items-center gap-2 px-2.5 py-1.5 -mx-2.5 rounded-lg text-sm text-status-danger hover:bg-primary-subtle cursor-pointer"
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

  const sectors = Array.from(new Set(agreements.map((c) => c.sector)));
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return agreements.filter((c) => {
      if (sectorFilter !== 'ALL' && c.sector !== sectorFilter) return false;
      if (q && !`${c.title} ${c.sector} ${c.branch} ${c.summary}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [agreements, sectorFilter, query]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <Breadcrumbs items={[{ label: 'Accueil', to: '/' }, { label: 'Conventions collectives' }]} />

      <header className="pb-6 border-b border-border">
        <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-foreground">
          Conventions collectives et accords de branche
        </h1>
        <p className="text-sm sm:text-base text-muted-foreground mt-2 max-w-3xl leading-relaxed">
          Convention collective interprofessionnelle du 19 juillet 1977, annexes sectorielles et dispositions conventionnelles articulées avec le Code du travail.
        </p>
      </header>

      <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-3.5 g-card p-5">
        <div className="md:col-span-2">
          <label htmlFor="cc-q" className="block text-xs font-semibold text-muted-foreground mb-1.5">
            Rechercher par branche ou clause (essai, préavis, ancienneté…)
          </label>
          <input
            id="cc-q"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Ex. interprofessionnelle, banques, BTP, prime d’ancienneté…"
            className="w-full border border-transparent bg-surface-secondary focus:bg-surface rounded-xl px-3.5 py-2 text-sm"
          />
        </div>
        <div>
          <label htmlFor="cc-sec" className="block text-xs font-semibold text-muted-foreground mb-1.5">
            Secteur d’activité
          </label>
          <select
            id="cc-sec"
            value={sectorFilter}
            onChange={(e) => setSectorFilter(e.target.value)}
            className="w-full border border-transparent bg-surface-secondary focus:bg-surface rounded-xl px-3.5 py-2 text-sm"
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

      <ul className="mt-6 space-y-3.5">
        {filtered.map((cc) => (
          <li key={cc.id} className="g-card-interactive p-5 sm:p-6">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground mb-1.5">
              <span className="font-semibold text-primary uppercase tracking-wider">{cc.sector}</span>
              <span aria-hidden="true">·</span>
              <LegalStatusText status={cc.status} />
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">Signature : {formatFrenchDate(cc.signatureDate)}</span>
            </div>
            <h2 className="font-serif text-xl font-semibold text-foreground">
              <Link to={`/conventions-collectives/${cc.slug}`} className="hover:text-primary hover:underline">
                {cc.title}
              </Link>
            </h2>
            <p className="text-sm text-foreground mt-2 leading-relaxed max-w-4xl">{cc.summary}</p>
            <p className="text-xs text-muted-foreground mt-2.5">
              Branche : {cc.branch} ·{' '}
              <Link to={`/conventions-collectives/${cc.slug}`} className="text-primary font-medium hover:underline">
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
  const { instruments, isBookmarked, toggleBookmark } = useApp();

  if (slug) {
    const inst = instruments.find((i) => i.slug === slug);
    if (!inst) {
      return (
        <div className="max-w-4xl mx-auto px-4 py-12">
          <Breadcrumbs items={[{ label: 'Accueil', to: '/' }, { label: 'Normes internationales', to: '/normes-internationales' }, { label: 'Introuvable' }]} />
          <h1 className="font-serif text-3xl font-semibold text-foreground">Instrument international introuvable</h1>
          <Link to="/normes-internationales" className="inline-block mt-5 text-sm text-primary hover:underline">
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

        <header className="pb-5 border-b border-border">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground mb-2">
            <span className="font-semibold text-primary uppercase tracking-wider">{inst.organization}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono text-foreground">{inst.code}</span>
            <span aria-hidden="true">·</span>
            <LegalStatusText status={inst.status} />
          </div>
          <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-foreground">{inst.title}</h1>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mt-8">
          <div className="lg:col-span-8 space-y-6 g-card-elevated p-6 sm:p-8">
            <section>
              <h2 className="text-xs uppercase tracking-[0.12em] font-semibold text-foreground mb-2">Objet de l’instrument</h2>
              <LegalRichText content={inst.summary} variant="compact" />
            </section>

            <section className="pt-4 border-t border-border">
              <h2 className="text-xs uppercase tracking-[0.12em] font-semibold text-foreground mb-2">
                Applicabilité en droit interne ivoirien
              </h2>
              <LegalRichText content={inst.domesticApplicability} variant="compact" />
              <p className="text-xs text-muted-foreground mt-2">{inst.legalScope}</p>
            </section>

            <section className="pt-4 border-t border-border">
              <h2 className="text-xs uppercase tracking-[0.12em] font-semibold text-foreground mb-2">
                Obligations juridiques principales
              </h2>
              <ul className="list-disc pl-5 space-y-2 text-sm text-foreground">
                {inst.keyObligations.map((ob, idx) => (
                  <li key={idx}>{ob}</li>
                ))}
              </ul>
            </section>
          </div>

          <aside className="lg:col-span-4 space-y-6">
            <div className="g-card p-5 space-y-3 text-xs">
              <h2 className="text-xs uppercase tracking-[0.12em] font-semibold text-foreground">
                Statut d’engagement — Côte d’Ivoire
              </h2>
              <dl className="space-y-2.5">
                <div>
                  <dt className="text-muted-foreground">Adoption internationale</dt>
                  <dd className="text-foreground mt-0.5 tabular-nums">{formatFrenchDate(inst.adoptionDate)}</dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">Cadre d’adoption</dt>
                  <dd className="text-foreground mt-0.5">{inst.signatureInfo}</dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">Ratification par la Côte d’Ivoire</dt>
                  <dd className="text-primary font-semibold mt-0.5 tabular-nums">
                    {formatFrenchDate(inst.ratificationDate)}
                  </dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">Entrée en vigueur en Côte d’Ivoire</dt>
                  <dd className="text-foreground font-medium mt-0.5 tabular-nums">
                    {formatFrenchDate(inst.entryIntoForceCI)}
                  </dd>
                </div>
                <div className="pt-2 border-t border-border">
                  <dt className="text-muted-foreground">Source officielle</dt>
                  <dd className="text-foreground mt-0.5">{inst.officialSource}</dd>
                  <a
                    href={inst.sourceUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-primary hover:underline mt-1"
                  >
                    <span>Vérifier sur OIT NORMLEX</span>
                    <ExternalLink className="w-3 h-3" aria-hidden="true" />
                  </a>
                </div>
              </dl>
            </div>

            <div className="g-card p-5">
              <h2 className="text-xs uppercase tracking-[0.12em] font-semibold text-foreground mb-3">
                Transposition en droit interne
              </h2>
              <ul className="space-y-2 text-sm">
                {inst.relatedCodeArticlePaths.map((p) => (
                  <li key={p.path}>
                    <Link to={p.path} className="text-primary hover:underline">
                      {p.label} →
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div className="g-card p-5 space-y-2.5">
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
                  className="inline-flex items-center gap-2 px-2.5 py-1.5 -mx-2.5 rounded-lg text-sm text-primary hover:bg-primary-subtle-hover hover:text-primary cursor-pointer"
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

      <header className="pb-6 border-b border-border">
        <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-foreground">
          Normes internationales du travail (OIT & accords applicables)
        </h1>
        <p className="text-sm sm:text-base text-muted-foreground mt-2 max-w-3xl leading-relaxed">
          Conventions fondamentales de l’Organisation internationale du Travail ratifiées par la Côte d’Ivoire, avec distinction rigoureuse entre adoption, ratification, entrée en vigueur et applicabilité en droit interne.
        </p>
      </header>

      <div className="mt-6 overflow-x-auto g-card-elevated">
        <table className="w-full text-left border-collapse text-sm">
          <thead>
            <tr className="bg-surface-secondary/70 border-b border-border-subtle text-xs font-semibold text-muted-foreground">
              <th className="py-3 px-4 font-semibold">Code</th>
              <th className="py-3 px-4 font-semibold">Instrument</th>
              <th className="py-3 px-4 font-semibold">Adoption</th>
              <th className="py-3 px-4 font-semibold">Ratification CI</th>
              <th className="py-3 px-4 font-semibold">Entrée en vigueur CI</th>
              <th className="py-3 px-4 font-semibold">Statut</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border bg-white">
            {instruments.map((inst) => (
              <tr key={inst.id} className="hover:bg-primary-subtle/40">
                <td className="py-3.5 px-4 font-mono text-xs font-semibold text-primary whitespace-nowrap">
                  {inst.code}
                </td>
                <td className="py-3.5 px-4">
                  <Link
                    to={`/normes-internationales/${inst.slug}`}
                    className="font-serif text-base font-semibold text-foreground hover:text-foreground hover:underline"
                  >
                    {inst.title}
                  </Link>
                  <p className="text-xs text-muted-foreground mt-1">{inst.summary}</p>
                </td>
                <td className="py-3.5 px-4 text-xs text-muted-foreground tabular-nums whitespace-nowrap">
                  {formatFrenchDate(inst.adoptionDate)}
                </td>
                <td className="py-3.5 px-4 text-xs text-foreground font-medium tabular-nums whitespace-nowrap">
                  {formatFrenchDate(inst.ratificationDate)}
                </td>
                <td className="py-3.5 px-4 text-xs text-foreground tabular-nums whitespace-nowrap">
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
