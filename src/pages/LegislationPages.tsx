import React, { useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import {
  Bookmark,
  BookmarkCheck,
  Calendar,
  ExternalLink,
  FileText,
  Flag,
  GitCompare,
  History,
  Landmark,
  Printer,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  Breadcrumbs,
  CATEGORY_LABELS,
  ConsolidationNotice,
  CopyCitationButton,
  ErrorReportModal,
  LegalStatusText,
} from '../components/LegalBadges';
import { PremiumPaywall, ProBadge } from '../components/PremiumPaywall';
import { OfficialExportButtons, ReaderSettingsControl } from '../components/ReaderSettingsControl';
import { computeWordDiff, formatFrenchDate, formatLegalCitation, resolveVersionAtDate } from '../lib/versionDiff';
import type { LegalDomain, LegalStatus } from '../types/legal';

const DOMAIN_LABELS: Record<LegalDomain, string> = {
  DROIT_DU_TRAVAIL: 'Droit du travail',
  PREVOYANCE_SOCIALE: 'Prévoyance sociale (CNPS)',
  NORMES_INTERNATIONALES: 'Normes internationales',
  RELATIONS_COLLECTIVES: 'Relations collectives',
  PROTECTION_MALADIE: 'Protection maladie (CMU)',
};

export function LegislationListPage() {
  const { publishedDocuments } = useApp();
  const [categoryFilter, setCategoryFilter] = useState<string>('ALL');
  const [domainFilter, setDomainFilter] = useState<string>('ALL');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return publishedDocuments.filter((doc) => {
      if (categoryFilter !== 'ALL' && doc.category !== categoryFilter) return false;
      if (domainFilter !== 'ALL' && doc.domain !== domainFilter) return false;
      if (statusFilter !== 'ALL' && doc.status !== statusFilter) return false;
      if (q) {
        const hay = `${doc.title} ${doc.reference} ${doc.summary} ${doc.keywords.join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [publishedDocuments, categoryFilter, domainFilter, statusFilter, query]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <Breadcrumbs items={[{ label: 'Accueil', to: '/' }, { label: 'Lois et règlements' }]} />

      <header className="pb-6 border-b border-border">
        <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-foreground">
          Lois, ordonnances, décrets et arrêtés
        </h1>
        <p className="text-sm sm:text-base text-muted-foreground mt-2 max-w-3xl leading-relaxed">
          Textes législatifs et réglementaires structurants du droit du travail et de la prévoyance sociale ivoirienne,
          accompagnés de leurs dates officielles, versions consolidées et sources primaires vérifiées.
        </p>
      </header>

      <section aria-label="Filtres de la législation" className="g-card p-5 mt-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3.5">
          <div>
            <label htmlFor="leg-q" className="block text-xs font-semibold text-muted-foreground mb-1.5">
              Filtrer par mot-clé ou numéro
            </label>
            <input
              id="leg-q"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Ex. SMIG, 2015-532, CMU…"
              className="w-full border border-border bg-surface rounded-lg px-3 py-2 text-sm text-foreground"
            />
          </div>
          <div>
            <label htmlFor="leg-cat" className="block text-xs font-semibold text-muted-foreground mb-1.5">
              Nature du texte
            </label>
            <select
              id="leg-cat"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="w-full border border-border bg-surface rounded-lg px-3 py-2 text-sm text-foreground"
            >
              <option value="ALL">Toutes les natures</option>
              <option value="LOI">Lois</option>
              <option value="ORDONNANCE">Ordonnances</option>
              <option value="DECRET">Décrets</option>
              <option value="ARRETE">Arrêtés</option>
            </select>
          </div>
          <div>
            <label htmlFor="leg-dom" className="block text-xs font-semibold text-muted-foreground mb-1.5">
              Domaine juridique
            </label>
            <select
              id="leg-dom"
              value={domainFilter}
              onChange={(e) => setDomainFilter(e.target.value)}
              className="w-full border border-transparent bg-surface-secondary focus:bg-surface rounded-xl px-3.5 py-2 text-sm text-foreground"
            >
              <option value="ALL">Tous les domaines</option>
              <option value="DROIT_DU_TRAVAIL">Droit du travail</option>
              <option value="PREVOYANCE_SOCIALE">Prévoyance sociale (CNPS)</option>
              <option value="PROTECTION_MALADIE">Protection maladie (CMU)</option>
              <option value="RELATIONS_COLLECTIVES">Relations collectives</option>
            </select>
          </div>
          <div>
            <label htmlFor="leg-status" className="block text-xs font-semibold text-muted-foreground mb-1.5">
              Statut juridique
            </label>
            <select
              id="leg-status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full border border-transparent bg-surface-secondary focus:bg-surface rounded-xl px-3.5 py-2 text-sm text-foreground"
            >
              <option value="ALL">Tous les statuts</option>
              <option value="EN_VIGUEUR">En vigueur</option>
              <option value="MODIFIE">En vigueur (modifié)</option>
              <option value="ABROGE">Abrogé</option>
              <option value="STATUT_A_VERIFIER">Statut à vérifier</option>
            </select>
          </div>
        </div>
      </section>

      <div className="mt-6 flex items-center justify-between text-xs text-muted-foreground">
        <span className="tabular-nums">
          {filtered.length} {filtered.length > 1 ? 'textes référencés' : 'texte référencé'}
        </span>
        {(categoryFilter !== 'ALL' || domainFilter !== 'ALL' || statusFilter !== 'ALL' || query) && (
          <button
            type="button"
            onClick={() => {
              setCategoryFilter('ALL');
              setDomainFilter('ALL');
              setStatusFilter('ALL');
              setQuery('');
            }}
            className="text-primary hover:underline cursor-pointer"
          >
            Réinitialiser les filtres
          </button>
        )}
      </div>

      {filtered.length === 0 ? (
        <div className="mt-6 g-card p-8 text-center">
          <p className="font-serif text-lg text-foreground">Aucun texte législatif ou réglementaire ne correspond à ces critères.</p>
          <p className="text-sm text-muted-foreground mt-2">
            Essayez d’élargir la nature du texte ou lancez une recherche transversale dans tout le corpus.
          </p>
          <Link
            to="/recherche"
            className="g-btn-primary inline-block mt-4 px-4 py-2 text-sm font-medium hover:no-underline"
          >
            Ouvrir la recherche globale
          </Link>
        </div>
      ) : (
        <ul className="mt-5 space-y-3.5">
          {filtered.map((doc) => (
            <li key={doc.id} className="g-card-interactive p-5 sm:p-6">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground mb-1.5">
                <span className="uppercase tracking-wider font-medium text-primary">{CATEGORY_LABELS[doc.category]}</span>
                <span aria-hidden="true">·</span>
                <span>{DOMAIN_LABELS[doc.domain]}</span>
                <span aria-hidden="true">·</span>
                <LegalStatusText status={doc.status as LegalStatus} />
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">Entrée en vigueur : {formatFrenchDate(doc.effectiveDate)}</span>
                <ProBadge isPremium={doc.isPremium} />
              </div>

              <h2 className="font-serif text-xl font-semibold text-foreground">
                <Link to={`/textes/${doc.slug}`} className="hover:text-primary hover:underline">
                  {doc.title}
                </Link>
              </h2>

              <p className="text-sm text-foreground mt-2 leading-relaxed max-w-4xl">{doc.summary}</p>

              <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
                <span>Autorité : {doc.issuingAuthority}</span>
                <span aria-hidden="true">·</span>
                <span>Source : {doc.sourceReference}</span>
                <span aria-hidden="true">·</span>
                <Link to={`/textes/${doc.slug}`} className="text-primary font-medium hover:underline">
                  Consulter le texte →
                </Link>
                {doc.versions.length > 1 && (
                  <>
                    <span aria-hidden="true">·</span>
                    <Link to={`/textes/${doc.slug}/comparaison`} className="text-primary hover:underline">
                      Comparer {doc.versions.length} versions
                    </Link>
                  </>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export function LegalTextPage({ initialTab }: { initialTab?: 'texte' | 'versions' | 'comparaison' }) {
  const { slug } = useParams<{ slug: string }>();
  const location = useLocation();
  const { publishedDocuments, isBookmarked, toggleBookmark, recordVisit, hasProAccess, readingTheme } = useApp();

  const doc = useMemo(() => {
    return publishedDocuments.find((d) => d.slug === slug);
  }, [publishedDocuments, slug]);

  const derivedTab: 'texte' | 'versions' | 'comparaison' = useMemo(() => {
    if (initialTab) return initialTab;
    if (location.pathname.endsWith('/versions')) return 'versions';
    if (location.pathname.endsWith('/comparaison')) return 'comparaison';
    return 'texte';
  }, [initialTab, location.pathname]);

  const [activeTab, setActiveTab] = useState<'texte' | 'versions' | 'comparaison'>(derivedTab);
  const [consultDate, setConsultDate] = useState<string>('');
  const [selectedVersionId, setSelectedVersionId] = useState<string>('');
  const [compareLeftId, setCompareLeftId] = useState<string>('');
  const [compareRightId, setCompareRightId] = useState<string>('');
  const [errorModalOpen, setErrorModalOpen] = useState(false);
  const [exportPaywallMsg, setExportPaywallMsg] = useState<string | null>(null);

  useEffect(() => {
    setActiveTab(derivedTab);
  }, [derivedTab]);

  useEffect(() => {
    if (!doc) return;
    recordVisit({
      path: `/textes/${doc.slug}`,
      title: doc.title,
      reference: doc.reference,
    });
    if (doc.versions.length > 0) {
      setSelectedVersionId(doc.versions[0].id);
      setCompareRightId(doc.versions[0].id);
      setCompareLeftId(doc.versions[doc.versions.length - 1].id);
    }
  }, [doc, recordVisit]);

  if (!doc) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12">
        <Breadcrumbs items={[{ label: 'Accueil', to: '/' }, { label: 'Lois et règlements', to: '/lois-reglements' }, { label: 'Texte introuvable' }]} />
        <h1 className="font-serif text-3xl font-semibold text-foreground">Texte juridique introuvable</h1>
        <p className="text-sm text-muted-foreground mt-3">
          La référence demandée ne figure pas parmi les textes publiés sur Socialeg.
        </p>
        <Link
          to="/lois-reglements"
          className="inline-block mt-6 px-4 py-2 text-sm font-medium bg-primary text-white rounded-md hover:bg-primary-hover hover:no-underline"
        >
          Retour aux lois et règlements
        </Link>
      </div>
    );
  }

  const versionByDate = consultDate ? resolveVersionAtDate(doc.versions, consultDate) : null;
  const activeVersion =
    (consultDate ? versionByDate : doc.versions.find((v) => v.id === selectedVersionId)) || doc.versions[0];

  const leftVersion = doc.versions.find((v) => v.id === compareLeftId) || doc.versions[doc.versions.length - 1];
  const rightVersion = doc.versions.find((v) => v.id === compareRightId) || doc.versions[0];

  const leftFullText = leftVersion
    ? leftVersion.sections.map((s) => `${s.heading}\n${s.paragraphs.join('\n')}`).join('\n\n')
    : '';
  const rightFullText = rightVersion
    ? rightVersion.sections.map((s) => `${s.heading}\n${s.paragraphs.join('\n')}`).join('\n\n')
    : '';
  const diffSegments = useMemo(
    () => (activeTab === 'comparaison' ? computeWordDiff(leftFullText, rightFullText) : []),
    [activeTab, leftFullText, rightFullText]
  );

  const relatedDocs = publishedDocuments.filter((d) => doc.relatedSlugs.includes(d.slug));
  const bookmarked = isBookmarked(doc.id);
  const citation = formatLegalCitation({
    codeOrTextTitle: doc.title,
    reference: doc.reference,
    versionDate: activeVersion?.validFrom,
    url: typeof window !== 'undefined' ? window.location.href : undefined,
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <Breadcrumbs
        items={[
          { label: 'Accueil', to: '/' },
          { label: 'Lois et règlements', to: '/lois-reglements' },
          { label: doc.reference },
        ]}
      />

      <header className="pb-5 border-b border-border">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground mb-2">
          <span className="uppercase tracking-wider font-semibold text-primary">{CATEGORY_LABELS[doc.category]}</span>
          <span aria-hidden="true">·</span>
          <span>{DOMAIN_LABELS[doc.domain]}</span>
          <span aria-hidden="true">·</span>
          <LegalStatusText status={doc.status} />
        </div>
        <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-foreground leading-tight">{doc.title}</h1>
        <p className="text-sm text-muted-foreground mt-2">{doc.officialTitle}</p>
      </header>

      {/* Document Toolbar */}
      <div className="g-card mt-4 px-4 py-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1" role="tablist" aria-label="Modes de consultation du texte">
          <Link
            to={`/textes/${doc.slug}`}
            role="tab"
            aria-selected={activeTab === 'texte'}
            onClick={() => setActiveTab('texte')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-sm rounded-lg hover:no-underline ${
              activeTab === 'texte'
                ? 'bg-primary-subtle text-primary font-semibold'
                : 'text-foreground hover:bg-primary-subtle/50 hover:text-primary'
            }`}
          >
            <FileText className="w-4 h-4" aria-hidden="true" />
            <span>Texte</span>
          </Link>
          <Link
            to={`/textes/${doc.slug}/versions`}
            role="tab"
            aria-selected={activeTab === 'versions'}
            onClick={() => setActiveTab('versions')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-sm rounded-lg hover:no-underline ${
              activeTab === 'versions'
                ? 'bg-primary-subtle text-primary font-semibold'
                : 'text-foreground hover:bg-primary-subtle/50 hover:text-primary'
            }`}
          >
            <History className="w-4 h-4" aria-hidden="true" />
            <span>Versions ({doc.versions.length})</span>
          </Link>
          <Link
            to={`/textes/${doc.slug}/comparaison`}
            role="tab"
            aria-selected={activeTab === 'comparaison'}
            onClick={() => setActiveTab('comparaison')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-sm rounded-lg hover:no-underline ${
              activeTab === 'comparaison'
                ? 'bg-primary-subtle text-primary font-semibold'
                : 'text-foreground hover:bg-primary-subtle/50 hover:text-primary'
            }`}
          >
            <GitCompare className="w-4 h-4" aria-hidden="true" />
            <span>Comparer</span>
          </Link>
        </div>

        <div className="flex items-center gap-2 text-xs">
          <Calendar className="w-4 h-4 text-muted-foreground" aria-hidden="true" />
          <label htmlFor="text-consult-date" className="text-muted-foreground font-medium">
            Consulter à une date :
          </label>
          <input
            id="text-consult-date"
            type="date"
            value={consultDate}
            onChange={(e) => {
              setConsultDate(e.target.value);
              setActiveTab('texte');
            }}
            className="border border-border bg-white rounded-md px-2 py-1 text-xs text-foreground tabular-nums"
          />
          {consultDate && (
            <button
              type="button"
              onClick={() => setConsultDate('')}
              className="text-primary hover:underline cursor-pointer"
            >
              Actuelle
            </button>
          )}
        </div>
      </div>

      {/* Reading comfort & official exports */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 no-print">
        <ReaderSettingsControl />
        <OfficialExportButtons
          pdfUrl={`/api/v1/export/documents/${doc.slug}/pdf`}
          docxUrl={`/api/v1/export/documents/${doc.slug}/docx`}
          slug={doc.slug}
          onRequireSubscription={(msg: string) => setExportPaywallMsg(msg)}
        />
      </div>

      {exportPaywallMsg && (
        <div className="mt-4 no-print">
          <PremiumPaywall
            compact
            contentKind="Export officiel PDF & Word"
            title="L’export officiel PDF / Word (.docx) est réservé aux abonnés Socialeg Pro"
            description={exportPaywallMsg}
          />
        </div>
      )}

      {/* Main Content + Right Metadata */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mt-6">
        <div className="lg:col-span-8">
          {activeTab === 'texte' && (
            <article
              data-reading-theme={readingTheme}
              className="reading-surface g-card-elevated p-6 sm:p-8"
            >
              {consultDate && !versionByDate && (
                <div className="mb-6 bg-surface-secondary rounded-md px-4 py-3 text-sm text-foreground">
                  Aucune version enregistrée de ce texte n’était en vigueur à la date du{' '}
                  <strong className="tabular-nums">{formatFrenchDate(consultDate)}</strong>. La version la plus récente est affichée par défaut.
                </div>
              )}

              <div className="pb-4 mb-6 border-b border-border flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="text-xs font-medium text-primary flex items-center gap-2">
                    <span>{activeVersion?.versionLabel}</span>
                    <ProBadge isPremium={doc.isPremium} />
                  </p>
                  <p className="text-xs text-muted-foreground mt-0.5 tabular-nums">
                    Applicable depuis le {formatFrenchDate(activeVersion?.validFrom)}
                    {activeVersion?.validTo ? ` jusqu’au ${formatFrenchDate(activeVersion.validTo)}` : ''}
                  </p>
                </div>
                <ConsolidationNotice type={doc.consolidationType} />
              </div>

              <div className="mb-6 g-card p-4">
                <p className="text-xs uppercase tracking-wider text-muted-foreground font-semibold mb-1">
                  Synthèse éditoriale Socialeg (non normative)
                </p>
                <p className="text-sm text-foreground leading-relaxed">{doc.summary}</p>
              </div>

              {(() => {
                const sections = activeVersion?.sections || [];
                const locked = Boolean(doc.isPremium && !hasProAccess);
                const visibleSections = locked ? sections.slice(0, 2) : sections;
                return (
                  <>
                    <div className="legal-prose space-y-6">
                      {visibleSections.map((section, idx) => (
                        <section key={idx} className="space-y-3">
                          <h2 className="font-serif text-xl font-semibold text-foreground">{section.heading}</h2>
                          {section.paragraphs.map((p, pIdx) => (
                            <p key={pIdx} className="text-foreground">
                              {p}
                            </p>
                          ))}
                        </section>
                      ))}
                    </div>
                    {locked && (
                      <div className="mt-8">
                        <PremiumPaywall
                          contentKind="Texte réglementaire Socialeg Pro"
                          title={`Consultez l’intégralité de ${doc.reference}`}
                          description={`Vous consultez un aperçu gratuit (${visibleSections.length} sur ${sections.length} section(s)). Abonnez-vous à Socialeg Pro pour accéder au texte intégral et aux exports officiels PDF / Word.`}
                        />
                      </div>
                    )}
                  </>
                );
              })()}

              {doc.slug === 'loi-2015-532-code-travail' && (
                <div className="mt-8 pt-6 border-t border-border flex flex-wrap items-center justify-between gap-4">
                  <p className="text-sm text-foreground">
                    Souhaitez-vous parcourir les articles numérotés et le sommaire hiérarchique du Code du travail ?
                  </p>
                  <Link
                    to="/codes/code-du-travail"
                    className="px-4 py-2 text-sm font-medium bg-primary text-white rounded-md hover:bg-primary-hover hover:no-underline"
                  >
                    Ouvrir le Code du travail →
                  </Link>
                </div>
              )}
            </article>
          )}

          {activeTab === 'versions' && (
            <section className="g-card-elevated p-6 sm:p-8">
              <h2 className="font-serif text-2xl font-semibold text-foreground mb-4">
                Historique des versions du texte
              </h2>
              <ol className="divide-y divide-border border-t border-b border-border">
                {doc.versions.map((ver) => (
                  <li key={ver.id} className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <p className="font-medium text-foreground">{ver.versionLabel}</p>
                      <p className="text-xs text-muted-foreground mt-1 tabular-nums">
                        Effet : {formatFrenchDate(ver.validFrom)}
                        {ver.validTo ? ` → ${formatFrenchDate(ver.validTo)}` : ' → en cours'} · {ver.modifyingText}
                      </p>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        Source : {ver.sourceJustification} · Validé par {ver.validatedBy} ({formatFrenchDate(ver.validatedAt)})
                      </p>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <LegalStatusText status={ver.status} />
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedVersionId(ver.id);
                          setConsultDate('');
                          setActiveTab('texte');
                        }}
                        className="px-3 py-1.5 text-xs font-medium bg-primary-subtle text-primary rounded-md hover:bg-primary-subtle-hover hover:text-primary cursor-pointer"
                      >
                        Lire cette version
                      </button>
                    </div>
                  </li>
                ))}
              </ol>
            </section>
          )}

          {activeTab === 'comparaison' && (
            <section className="g-card-elevated p-6 sm:p-8">
              <h2 className="font-serif text-2xl font-semibold text-foreground mb-2">
                Comparaison de versions
              </h2>
              {doc.versions.length < 2 ? (
                <p className="text-sm text-muted-foreground mt-3">
                  Une seule version consolidée est actuellement enregistrée pour ce texte. Dès qu’un texte modificatif est validé, la comparaison mot à mot est activée automatiquement.
                </p>
              ) : (
                <>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 my-4 bg-surface-secondary p-4 rounded-lg">
                    <div>
                      <label htmlFor="cmp-left" className="block text-xs font-medium text-muted-foreground mb-1">
                        Version antérieure (référence)
                      </label>
                      <select
                        id="cmp-left"
                        value={compareLeftId}
                        onChange={(e) => setCompareLeftId(e.target.value)}
                        className="w-full border border-border bg-white rounded-md px-3 py-1.5 text-sm"
                      >
                        {doc.versions.map((v) => (
                          <option key={v.id} value={v.id}>
                            {v.versionLabel}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label htmlFor="cmp-right" className="block text-xs font-medium text-muted-foreground mb-1">
                        Version comparée (plus récente)
                      </label>
                      <select
                        id="cmp-right"
                        value={compareRightId}
                        onChange={(e) => setCompareRightId(e.target.value)}
                        className="w-full border border-border bg-white rounded-md px-3 py-1.5 text-sm"
                      >
                        {doc.versions.map((v) => (
                          <option key={v.id} value={v.id}>
                            {v.versionLabel}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="flex items-center gap-4 text-xs text-muted-foreground mb-4">
                    <span className="inline-flex items-center gap-1.5">
                      <span className="inline-block w-3 h-3 rounded-xs bg-status-danger-subtle" />
                      Supprimé / remplacé
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <span className="inline-block w-3 h-3 rounded-xs bg-status-success-subtle" />
                      Ajouté / modifié
                    </span>
                  </div>

                  <div className="g-card p-5 font-serif text-base leading-relaxed whitespace-pre-line">
                    {diffSegments.map((seg, idx) => {
                      if (seg.type === 'removed') {
                        return (
                          <del key={idx} className="bg-status-danger-subtle text-status-danger px-0.5 mx-0.5">
                            {seg.text}
                          </del>
                        );
                      }
                      if (seg.type === 'added') {
                        return (
                          <ins key={idx} className="bg-status-success-subtle text-status-success no-underline font-medium px-0.5 mx-0.5">
                            {seg.text}
                          </ins>
                        );
                      }
                      return <span key={idx}> {seg.text} </span>;
                    })}
                  </div>
                </>
              )}
            </section>
          )}
        </div>

        {/* Right Metadata Column */}
        <aside className="lg:col-span-4 space-y-6" aria-label="Informations et outils du texte">
          <div className="g-card p-5 space-y-4">
            <h2 className="text-xs uppercase tracking-[0.12em] font-semibold text-foreground">
              Fiche juridique & traçabilité
            </h2>
            <dl className="space-y-3 text-sm">
              <div>
                <dt className="text-xs text-muted-foreground">Statut juridique</dt>
                <dd className="mt-0.5">
                  <LegalStatusText status={doc.status} />
                </dd>
              </div>
              <div>
                <dt className="text-xs text-muted-foreground">Autorité émettrice</dt>
                <dd className="text-foreground mt-0.5">{doc.issuingAuthority}</dd>
              </div>
              <div className="grid grid-cols-2 gap-2 pt-2 border-t border-border">
                <div>
                  <dt className="text-xs text-muted-foreground">Date d’adoption</dt>
                  <dd className="text-foreground text-xs mt-0.5 tabular-nums">{formatFrenchDate(doc.adoptionDate)}</dd>
                </div>
                {doc.promulgationDate && (
                  <div>
                    <dt className="text-xs text-muted-foreground">Promulgation</dt>
                    <dd className="text-foreground text-xs mt-0.5 tabular-nums">{formatFrenchDate(doc.promulgationDate)}</dd>
                  </div>
                )}
                <div>
                  <dt className="text-xs text-muted-foreground">Publication officielle</dt>
                  <dd className="text-foreground text-xs mt-0.5 tabular-nums">{formatFrenchDate(doc.publicationDate)}</dd>
                </div>
                <div>
                  <dt className="text-xs text-muted-foreground">Entrée en vigueur</dt>
                  <dd className="text-foreground text-xs mt-0.5 tabular-nums font-medium">{formatFrenchDate(doc.effectiveDate)}</dd>
                </div>
              </div>
              <div className="pt-2 border-t border-border">
                <dt className="text-xs text-muted-foreground">Source officielle</dt>
                <dd className="text-xs text-foreground mt-0.5">
                  {doc.officialSource} — {doc.sourceReference}
                </dd>
                {doc.sourceUrl && (
                  <a
                    href={doc.sourceUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-xs text-primary hover:underline mt-1"
                  >
                    <span>Consulter le portail institutionnel</span>
                    <ExternalLink className="w-3 h-3" aria-hidden="true" />
                  </a>
                )}
              </div>
              <div className="pt-2 border-t border-border">
                <dt className="text-xs text-muted-foreground">Disponibilité du PDF officiel</dt>
                <dd className="text-xs text-foreground mt-0.5">{doc.pdfNotice}</dd>
              </div>
              <div className="pt-2 border-t border-border">
                <dt className="text-xs text-muted-foreground">Dernière vérification éditoriale</dt>
                <dd className="text-xs text-foreground mt-0.5 tabular-nums">{formatFrenchDate(doc.lastVerifiedAt)}</dd>
              </div>
            </dl>
          </div>

          <div className="g-card p-5 space-y-3">
            <h2 className="text-xs uppercase tracking-[0.12em] font-semibold text-foreground">Outils</h2>
            <div className="flex flex-col items-start gap-2.5">
              <CopyCitationButton citation={citation} />
              <button
                type="button"
                onClick={() =>
                  toggleBookmark({
                    id: doc.id,
                    title: doc.title,
                    reference: doc.reference,
                    path: `/textes/${doc.slug}`,
                    type: doc.category,
                  })
                }
                className="inline-flex items-center gap-2 px-2.5 py-1.5 -mx-2.5 rounded-lg text-sm text-primary hover:bg-primary-subtle-hover hover:text-primary cursor-pointer"
              >
                {bookmarked ? <BookmarkCheck className="w-4 h-4" aria-hidden="true" /> : <Bookmark className="w-4 h-4" aria-hidden="true" />}
                <span>{bookmarked ? 'Retirer des favoris' : 'Ajouter aux favoris'}</span>
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-2 px-2.5 py-1.5 -mx-2.5 rounded-lg text-sm text-primary hover:bg-primary-subtle-hover hover:text-primary cursor-pointer"
              >
                <Printer className="w-4 h-4" aria-hidden="true" />
                <span>Imprimer le texte</span>
              </button>
              <button
                type="button"
                onClick={() => setErrorModalOpen(true)}
                className="inline-flex items-center gap-2 px-2.5 py-1.5 -mx-2.5 rounded-lg text-sm text-status-danger hover:bg-primary-subtle cursor-pointer"
              >
                <Flag className="w-4 h-4" aria-hidden="true" />
                <span>Signaler une erreur</span>
              </button>
            </div>
          </div>

          {relatedDocs.length > 0 && (
            <div className="g-card p-5">
              <h2 className="text-xs uppercase tracking-[0.12em] font-semibold text-foreground mb-3">
                Textes liés
              </h2>
              <ul className="space-y-2.5 text-sm">
                {relatedDocs.map((rel) => (
                  <li key={rel.id} className="border-l border-border pl-3">
                    <Link to={`/textes/${rel.slug}`} className="text-primary hover:underline font-medium">
                      {rel.reference}
                    </Link>
                    <p className="text-xs text-muted-foreground mt-0.5">{rel.title}</p>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </aside>
      </div>

      <ErrorReportModal
        isOpen={errorModalOpen}
        onClose={() => setErrorModalOpen(false)}
        documentRef={`${doc.reference} — ${doc.title}`}
        documentPath={`/textes/${doc.slug}`}
      />
    </div>
  );
}
