import React, { useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import {
  Bookmark,
  Calendar,
  ChevronDown,
  ChevronRight,
  Download,
  Flag,
  ListTree,
  PanelRightClose,
  PanelRightOpen,
  Printer,
  Scale,
  ShieldCheck,
  StickyNote,
} from 'lucide-react';
import { computeWordDiff, formatFrenchDate, formatLegalCitation, resolveVersionAtDate } from '../lib/versionDiff';
import { normalizeText } from '../lib/searchEngine';
import { useApp } from '../context/AppContext';
import {
  Breadcrumbs,
  ConsolidationNotice,
  CopyCitationButton,
  ErrorReportModal,
  LegalStatusText,
} from '../components/LegalBadges';
import {
  OfficialExportButtons,
  OfflineSaveButton,
  QuickArticleActions,
  ReaderSettingsControl,
} from '../components/ReaderSettingsControl';
import { PremiumPaywall } from '../components/PremiumPaywall';
import { LegalRichText } from '../components/LegalRichText';
import type { CodeArticle, DocumentNode } from '../types/legal';

type CodeViewTab = 'texte' | 'versions' | 'comparer' | 'sources';

export function CodeReaderPage() {
  const { slug, articleId } = useParams<{ slug: string; articleId?: string }>();
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const { codes, isBookmarked, toggleBookmark, notes, saveNote, recordVisit, readingTheme } = useApp();

  const code = codes.find((c) => c.slug === slug);

  const deriveTabFromLocation = (): CodeViewTab => {
    const paramTab = searchParams.get('vue') as CodeViewTab | null;
    if (paramTab && ['texte', 'versions', 'comparer', 'sources'].includes(paramTab)) {
      return paramTab;
    }
    if (location.pathname.endsWith('/versions')) return 'versions';
    if (location.pathname.endsWith('/comparaison')) return 'comparer';
    return 'texte';
  };

  const [activeTab, setActiveTab] = useState<CodeViewTab>(deriveTabFromLocation);
  const [tocFilter, setTocFilter] = useState('');
  const [consultDate, setConsultDate] = useState(searchParams.get('date') || '');
  const [showDatePicker, setShowDatePicker] = useState(Boolean(searchParams.get('date')));
  const [rightPanelOpen, setRightPanelOpen] = useState(true);
  const [mobileTocOpen, setMobileTocOpen] = useState(false);
  const [collapsedNodes, setCollapsedNodes] = useState<Record<string, boolean>>({});
  const [errorModalOpen, setErrorModalOpen] = useState(false);
  const [noteDraft, setNoteDraft] = useState('');
  const [noteSavedToast, setNoteSavedToast] = useState(false);
  const [exportPaywallMsg, setExportPaywallMsg] = useState<string | null>(null);

  const articlesById = useMemo(() => {
    const map = new Map<string, CodeArticle>();
    if (code) {
      for (const a of code.articles) map.set(a.id, a);
    }
    return map;
  }, [code]);

  const currentArticle: CodeArticle | undefined = useMemo(() => {
    if (!code) return undefined;
    if (articleId) {
      const found = code.articles.find((a) => a.id === articleId);
      if (found) return found;
    }
    return code.articles[0];
  }, [code, articleId]);

  const currentIdx = useMemo(() => {
    if (!code || !currentArticle) return -1;
    return code.articles.findIndex((a) => a.id === currentArticle.id);
  }, [code, currentArticle]);

  const prevArticle = code && currentIdx > 0 ? code.articles[currentIdx - 1] : null;
  const nextArticle = code && currentIdx >= 0 && currentIdx < code.articles.length - 1 ? code.articles[currentIdx + 1] : null;

  useEffect(() => {
    setActiveTab(deriveTabFromLocation());
  }, [searchParams, location.pathname]);

  useEffect(() => {
    if (code && currentArticle) {
      setNoteDraft(notes[currentArticle.id] || '');
      recordVisit({
        path: `/codes/${code.slug}/articles/${currentArticle.id}`,
        title: `${code.title} — ${currentArticle.number}`,
        reference: currentArticle.sourceReference,
      });
    }
  }, [code, currentArticle, notes, recordVisit]);

  // Resolve version applicable at chosen date (or latest version by default)
  const displayedVersion = useMemo(() => {
    if (!currentArticle) return null;
    if (!consultDate) return currentArticle.versions[0];
    return resolveVersionAtDate(currentArticle.versions, consultDate);
  }, [currentArticle, consultDate]);

  // For comparison mode, default to current article if it has >=2 versions, otherwise let user pick among multi-version articles
  const multiVersionArticles = useMemo(
    () => (code ? code.articles.filter((a) => a.versions.length >= 2) : []),
    [code]
  );
  const [compareArticleId, setCompareArticleId] = useState<string>('');
  const compareTarget = useMemo(() => {
    if (!code) return undefined;
    if (currentArticle && currentArticle.versions.length >= 2 && !compareArticleId) {
      return currentArticle;
    }
    return (
      code.articles.find((a) => a.id === compareArticleId) ||
      (currentArticle && currentArticle.versions.length >= 2 ? currentArticle : multiVersionArticles[0])
    );
  }, [code, currentArticle, compareArticleId, multiVersionArticles]);

  const [leftVersionId, setLeftVersionId] = useState<string>('');
  const [rightVersionId, setRightVersionId] = useState<string>('');

  useEffect(() => {
    if (compareTarget && compareTarget.versions.length >= 2) {
      setLeftVersionId(compareTarget.versions[compareTarget.versions.length - 1].id);
      setRightVersionId(compareTarget.versions[0].id);
    }
  }, [compareTarget]);

  if (!code || !currentArticle) {
    return (
      <div className="max-w-[1160px] mx-auto px-4 sm:px-6 py-12">
        <h1 className="font-serif text-3xl text-foreground">Code juridique introuvable</h1>
        <p className="text-sm text-muted-foreground mt-2">
          Le code demandé n’est pas encore disponible dans le corpus public de Socialeg.
        </p>
        <Link to="/codes" className="inline-block mt-4 text-sm font-semibold text-primary hover:underline">
          ← Retour à la bibliothèque des codes
        </Link>
      </div>
    );
  }

  const permalink = `${window.location.origin}/codes/${code.slug}/articles/${currentArticle.id}`;
  const citationText = formatLegalCitation({
    codeOrTextTitle: code.title,
    articleNumber: currentArticle.number,
    reference: code.reference,
    versionDate: consultDate || currentArticle.effectiveDate,
    url: permalink,
  });

  const bookmarked = isBookmarked(currentArticle.id);

  const handleTabChange = (tab: CodeViewTab) => {
    setActiveTab(tab);
    const next = new URLSearchParams(searchParams);
    if (tab === 'texte') next.delete('vue');
    else next.set('vue', tab);
    if (location.pathname.endsWith('/versions') || location.pathname.endsWith('/comparaison')) {
      const qs = next.toString();
      navigate(`/codes/${code.slug}/articles/${currentArticle.id}${qs ? `?${qs}` : ''}`, { replace: true });
      return;
    }
    setSearchParams(next, { replace: true });
  };

  const handleDateChange = (val: string) => {
    setConsultDate(val);
    const next = new URLSearchParams(searchParams);
    if (val) next.set('date', val);
    else next.delete('date');
    setSearchParams(next, { replace: true });
  };

  const handleExportTxt = () => {
    const version = displayedVersion || currentArticle.versions[0];
    const lines = [
      `SOCIALEG — Bibliothèque numérique du droit social ivoirien`,
      `${code.title} (${code.reference})`,
      `${currentArticle.hierarchyPath.join(' / ')}`,
      `${currentArticle.number}${currentArticle.title ? ` — ${currentArticle.title}` : ''}`,
      `Statut : ${currentArticle.status} | Date d'application : ${formatFrenchDate(version.validFrom)}`,
      `Source officielle : ${currentArticle.officialSource}`,
      `URL permanente : ${permalink}`,
      `------------------------------------------------------------`,
      ...version.content,
      `------------------------------------------------------------`,
      `Citation : ${citationText}`,
    ];
    const blob = new Blob([lines.join('\n\n')], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${code.slug}-${currentArticle.id}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const toggleNode = (id: string) => {
    setCollapsedNodes((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const normFilter = normalizeText(tocFilter);

  const renderTocNode = (node: DocumentNode, depth = 0): React.ReactNode => {
    const isCollapsed = collapsedNodes[node.id];
    const matchingArticles = (node.articleIds || [])
      .map((id) => articlesById.get(id))
      .filter((a): a is CodeArticle => {
        if (!a) return false;
        if (!normFilter) return true;
        return (
          normalizeText(a.number).includes(normFilter) ||
          normalizeText(a.title || '').includes(normFilter) ||
          normalizeText(a.versions[0]?.content.join(' ') || '').includes(normFilter)
        );
      });

    const renderedChildren = (node.children || []).map((child) => renderTocNode(child, depth + 1)).filter(Boolean);

    if (normFilter && matchingArticles.length === 0 && renderedChildren.length === 0) {
      return null;
    }

    return (
      <div key={node.id} className={depth > 0 ? 'ml-3 mt-1.5' : 'mt-2.5 first:mt-0'}>
        <button
          type="button"
          onClick={() => toggleNode(node.id)}
          aria-expanded={!isCollapsed}
          className="w-full flex items-start gap-1.5 text-left px-2 py-1.5 -mx-2 rounded-lg text-xs font-semibold text-foreground hover:text-foreground hover:bg-primary-subtle cursor-pointer"
        >
          {isCollapsed ? (
            <ChevronRight className="w-3.5 h-3.5 mt-0.5 shrink-0 text-muted-foreground" aria-hidden="true" />
          ) : (
            <ChevronDown className="w-3.5 h-3.5 mt-0.5 shrink-0 text-muted-foreground" aria-hidden="true" />
          )}
          <span>
            <span className="text-foreground">{node.label}</span>
            {node.title ? <span className="font-normal text-muted-foreground"> · {node.title}</span> : null}
          </span>
        </button>

        {!isCollapsed && (
          <div className="ml-4 mt-1 space-y-0.5 drawer-slide-enter">
            {renderedChildren}
            {matchingArticles.map((art) => {
              const isSelected = art.id === currentArticle.id;
              return (
                <Link
                  key={art.id}
                  to={`/codes/${code.slug}/articles/${art.id}${consultDate ? `?date=${consultDate}` : ''}`}
                  onClick={() => {
                    setMobileTocOpen(false);
                    if (activeTab !== 'texte') handleTabChange('texte');
                  }}
                  aria-current={isSelected ? 'location' : undefined}
                  className={`block px-2.5 py-1.5 text-xs rounded-lg hover:no-underline ${
                    isSelected
                      ? 'bg-primary-subtle text-primary font-semibold'
                      : 'text-foreground hover:bg-primary-subtle-hover hover:text-primary'
                  }`}
                >
                  <span className="block">{art.number}</span>
                  {art.title && (
                    <span className="block text-[11px] text-muted-foreground truncate">{art.title}</span>
                  )}
                </Link>
              );
            })}
          </div>
        )}
      </div>
    );
  };

  const renderTocContent = () => (
    <div className="g-card p-4">
      <h2 className="font-sans text-sm font-semibold text-foreground mb-3">Sommaire</h2>
      <div className="mb-3">
        <label htmlFor="toc-article-search" className="sr-only">
          Rechercher un article dans ce code
        </label>
        <input
          id="toc-article-search"
          type="search"
          value={tocFilter}
          onChange={(e) => setTocFilter(e.target.value)}
          placeholder="Rechercher un article…"
          className="w-full bg-white border border-border rounded-md px-3 py-1.5 text-xs text-foreground placeholder:text-muted-foreground"
        />
      </div>
      <nav aria-label={`Sommaire du ${code.title}`} className="max-h-[65vh] overflow-y-auto pr-1">
        {code.hierarchy.map((node) => renderTocNode(node))}
      </nav>
    </div>
  );

  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-6">
      <Breadcrumbs
        items={[
          { label: 'Accueil', to: '/' },
          { label: 'Codes', to: '/codes' },
          { label: code.title },
        ]}
      />

      {/* Code Title Block */}
      <div className="pb-4 border-b border-border">
        <h1 className="font-serif text-3xl sm:text-[36px] font-semibold text-foreground leading-tight">
          {code.title}
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          République de Côte d’Ivoire · Consultation documentaire · <span className="font-mono text-xs text-primary font-medium">{code.reference}</span>
        </p>
      </div>

      {/* Document Consultation Toolbar */}
      <div className="g-card px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-3 my-5 no-print">
        <div
          role="tablist"
          aria-label="Modes de consultation du code"
          className="flex flex-wrap items-center gap-1"
        >
          {[
            { id: 'texte' as const, label: 'Texte intégral' },
            { id: 'versions' as const, label: 'Versions' },
            { id: 'comparer' as const, label: 'Comparer' },
            { id: 'sources' as const, label: 'Sources' },
          ].map((tab) => (
            <button
              key={tab.id}
              role="tab"
              type="button"
              aria-selected={activeTab === tab.id}
              onClick={() => handleTabChange(tab.id)}
              className={`text-sm px-3.5 py-1.5 rounded-lg whitespace-nowrap cursor-pointer transition-all duration-200 ${
                activeTab === tab.id
                  ? 'bg-surface text-primary font-semibold shadow-xs'
                  : 'text-muted-foreground font-medium hover:text-foreground hover:bg-surface/60'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowDatePicker((v) => !v)}
              className="g-btn-tonal inline-flex items-center gap-1.5 px-3.5 py-1.5 text-sm font-medium whitespace-nowrap cursor-pointer"
            >
              <Calendar className="w-4 h-4" aria-hidden="true" />
              <span>Consulter à une date donnée</span>
            </button>
            {showDatePicker && (
              <div className="flex items-center gap-1.5 panel-fade-enter">
                <label htmlFor="consult-date-input" className="sr-only">
                  Date de consultation historique
                </label>
                <input
                  id="consult-date-input"
                  type="date"
                  value={consultDate}
                  onChange={(e) => handleDateChange(e.target.value)}
                  className="bg-surface border border-border rounded-lg px-2.5 py-1 text-xs tabular-nums text-foreground"
                />
                {consultDate && (
                  <button
                    type="button"
                    onClick={() => handleDateChange('')}
                    className="px-2.5 py-1 rounded-md text-xs font-medium text-primary hover:bg-primary-subtle cursor-pointer"
                  >
                    Aujourd’hui
                  </button>
                )}
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => setRightPanelOpen((v) => !v)}
            aria-label={rightPanelOpen ? 'Replier le panneau d’informations' : 'Afficher le panneau d’informations'}
            className="hidden lg:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-muted-foreground hover:text-foreground hover:bg-surface/70 cursor-pointer whitespace-nowrap"
          >
            {rightPanelOpen ? (
              <>
                <PanelRightClose className="w-4 h-4" aria-hidden="true" />
                <span>Replier les métadonnées</span>
              </>
            ) : (
              <>
                <PanelRightOpen className="w-4 h-4" aria-hidden="true" />
                <span>Afficher les métadonnées</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Reading Comfort, Offline & Official Export Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5 no-print">
        <ReaderSettingsControl />
        <div className="flex flex-wrap items-center gap-2">
          <OfflineSaveButton
            itemId={`code:${code.slug}`}
            payload={{ slug: code.slug, title: code.title, reference: code.reference, articleCount: code.articles.length }}
            label="Hors-ligne"
          />
          <OfficialExportButtons
            pdfUrl={`/api/v1/export/codes/${code.slug}/pdf`}
            docxUrl={`/api/v1/export/codes/${code.slug}/docx`}
            slug={code.slug}
            onRequireSubscription={(msg: string) => setExportPaywallMsg(msg)}
          />
        </div>
      </div>

      {exportPaywallMsg && (
        <div className="mb-5 no-print">
          <PremiumPaywall
            compact
            contentKind="Export officiel PDF & Word"
            title="L’export officiel PDF / Word (.docx) est inclus dans Socialeg Pro"
            description={exportPaywallMsg}
          />
        </div>
      )}

      {/* Mobile TOC Button */}
      <div className="lg:hidden mb-4 no-print">
        <button
          type="button"
          onClick={() => setMobileTocOpen((v) => !v)}
          aria-expanded={mobileTocOpen}
          className="g-btn-tonal w-full flex items-center justify-between px-4 py-3 text-sm font-medium cursor-pointer"
        >
          <span className="inline-flex items-center gap-2">
            <ListTree className="w-4 h-4" aria-hidden="true" />
            <span>Sommaire du {code.title} ({currentArticle.number})</span>
          </span>
          <ChevronDown className={`w-4 h-4 transition-transform duration-200 ${mobileTocOpen ? 'rotate-180' : ''}`} aria-hidden="true" />
        </button>
        {mobileTocOpen && <div className="mt-2 drawer-slide-enter">{renderTocContent()}</div>}
      </div>

      {/* 3-Zone Documentary Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Zone 1: Left Hierarchical TOC */}
        <aside className="hidden lg:block lg:col-span-3 sticky top-32 no-print">
          {renderTocContent()}
        </aside>

        {/* Zone 2: Center Legal Reading Sheet */}
        <section
          data-reading-theme={readingTheme}
          className={`reading-surface rounded-xl ${rightPanelOpen ? 'lg:col-span-6' : 'lg:col-span-9'} bg-surface px-3 sm:px-5 py-4`}
          aria-live="polite"
        >
          <div key={`${currentArticle.id}-${activeTab}-${consultDate}`} className="panel-fade-enter">
          {activeTab === 'texte' && (
            <div>
              {consultDate && (
                <div className="mb-4 px-4 py-2.5 bg-primary-subtle rounded-lg text-xs text-foreground flex flex-wrap items-center justify-between gap-2">
                  <span>
                    Consultation historique à la date du <strong>{formatFrenchDate(consultDate)}</strong>
                    {displayedVersion ? ` — ${displayedVersion.versionLabel}` : ' — Aucune version enregistrée à cette date.'}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleDateChange('')}
                    className="text-primary font-semibold hover:underline cursor-pointer"
                  >
                    Revenir à la version actuelle
                  </button>
                </div>
              )}

              <p className="text-xs font-medium text-muted-foreground">{currentArticle.hierarchyPath.join(' / ')}</p>

              <h2 className="font-serif text-3xl font-bold text-foreground mt-1.5">
                {currentArticle.number}
              </h2>
              {currentArticle.title && (
                <p className="text-base font-semibold text-foreground mt-1">{currentArticle.title}</p>
              )}

              <div className="mt-2.5 pb-4 border-b border-border-subtle flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
                <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                  <span>
                    {displayedVersion ? displayedVersion.versionLabel : 'Version indisponible à la date demandée'}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono text-[11px] font-medium text-primary">{currentArticle.sourceReference}</span>
                </div>
                {displayedVersion && (
                  <QuickArticleActions
                    title={`${code.title} — ${currentArticle.number}`}
                    reference={`${code.reference} · ${currentArticle.sourceReference}`}
                    bodyText={displayedVersion.content.join('\n\n')}
                    sharePath={`/codes/${code.slug}/articles/${currentArticle.id}`}
                  />
                )}
              </div>

              {/* Strictly Normative Legal Text Block */}
              {displayedVersion ? (
                <div className="py-6 legal-prose max-w-[70ch]">
                  <LegalRichText content={displayedVersion.content} variant="legal" />
                </div>
              ) : (
                <div className="py-8 text-sm text-muted-foreground g-card p-5 my-4">
                  Aucune version de cet article n’était applicable à la date sélectionnée ({formatFrenchDate(consultDate)}). Vous pouvez revenir à la version en vigueur ou consulter l’onglet « Versions ».
                </div>
              )}

              <div className="pt-3 pb-5 border-t border-border text-xs text-muted-foreground flex flex-wrap items-center justify-between gap-2">
                <span>Zone réservée au texte juridique normatif · <ConsolidationNotice type={displayedVersion?.consolidationType || code.consolidationType} /></span>
                <span className="font-mono text-[11px]">URL permanente : /codes/{code.slug}/articles/{currentArticle.id}</span>
              </div>

              {/* Strictly Separated Editorial Commentary */}
              {currentArticle.editorialCommentary && (
                <div className="mt-4 g-card p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-border">
                    <h3 className="font-sans text-xs font-semibold uppercase tracking-wider text-foreground">
                      Note éditoriale Socialeg (distincte du texte officiel)
                    </h3>
                    <span className="text-[11px] text-muted-foreground">
                      Mise à jour : {formatFrenchDate(currentArticle.editorialCommentary.updatedAt)}
                    </span>
                  </div>
                  <p className="text-sm text-foreground leading-relaxed mt-3">
                    {currentArticle.editorialCommentary.summary}
                  </p>
                  {currentArticle.editorialCommentary.keyPoints.length > 0 && (
                    <ul className="mt-3 space-y-1.5 text-sm text-foreground list-disc pl-5">
                      {currentArticle.editorialCommentary.keyPoints.map((pt, i) => (
                        <li key={i}>{pt}</li>
                      ))}
                    </ul>
                  )}
                </div>
              )}

              {/* Cross-references */}
              {(currentArticle.relatedArticleIds.length > 0 || currentArticle.relatedTopicSlugs.length > 0) && (
                <div className="mt-6 pt-5 border-t border-border grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                  {currentArticle.relatedArticleIds.length > 0 && (
                    <div>
                      <h3 className="font-sans text-xs font-semibold uppercase tracking-wider text-foreground mb-2">
                        Articles associés
                      </h3>
                      <ul className="space-y-1.5">
                        {currentArticle.relatedArticleIds.map((relId) => {
                          const targetCode = codes.find((c) => c.articles.some((a) => a.id === relId));
                          const targetArt = targetCode?.articles.find((a) => a.id === relId);
                          if (!targetCode || !targetArt) return null;
                          return (
                            <li key={relId}>
                              <Link
                                to={`/codes/${targetCode.slug}/articles/${targetArt.id}`}
                                className="text-primary hover:underline"
                              >
                                {targetCode.title}, {targetArt.number} — {targetArt.title}
                              </Link>
                            </li>
                          );
                        })}
                      </ul>
                    </div>
                  )}

                  {currentArticle.relatedTopicSlugs.length > 0 && (
                    <div>
                      <h3 className="font-sans text-xs font-semibold uppercase tracking-wider text-foreground mb-2">
                        Dossiers thématiques liés
                      </h3>
                      <ul className="space-y-1.5">
                        {currentArticle.relatedTopicSlugs.map((tSlug) => (
                          <li key={tSlug}>
                            <Link to={`/thematiques/${tSlug}`} className="text-primary hover:underline">
                              Consulter le dossier thématique →
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              )}

              {/* Personal Annotation Block */}
              <div className="mt-6 pt-5 border-t border-border no-print">
                <label htmlFor="personal-article-note" className="flex items-center gap-1.5 text-xs font-semibold text-foreground mb-2">
                  <StickyNote className="w-3.5 h-3.5 text-primary" aria-hidden="true" />
                  <span>Note personnelle sur {currentArticle.number} (enregistrée dans votre espace)</span>
                </label>
                <textarea
                  id="personal-article-note"
                  rows={2}
                  value={noteDraft}
                  onChange={(e) => setNoteDraft(e.target.value)}
                  placeholder="Ajoutez un rappel de dossier, une question RH ou une référence interne…"
                  className="w-full border border-border rounded-md px-3 py-2 text-sm text-foreground bg-white"
                />
                <div className="mt-2 flex items-center justify-between">
                  <span className="text-xs text-primary font-medium">{noteSavedToast ? 'Note enregistrée.' : ''}</span>
                  <button
                    type="button"
                    onClick={() => {
                      saveNote(currentArticle.id, noteDraft);
                      setNoteSavedToast(true);
                      window.setTimeout(() => setNoteSavedToast(false), 2000);
                    }}
                    className="px-3.5 py-1.5 text-xs font-medium bg-primary-subtle rounded-md text-primary hover:bg-primary-subtle-hover hover:text-primary cursor-pointer"
                  >
                    Enregistrer la note
                  </button>
                </div>
              </div>

              {/* Previous / Next Article Navigation */}
              <div className="mt-8 pt-5 border-t border-border flex items-center justify-between gap-4 text-sm no-print">
                {prevArticle ? (
                  <Link
                    to={`/codes/${code.slug}/articles/${prevArticle.id}`}
                    className="px-3 py-2 -ml-3 rounded-md text-primary font-medium hover:bg-primary-subtle-hover hover:text-primary hover:no-underline"
                  >
                    ← {prevArticle.number}
                  </Link>
                ) : (
                  <span className="text-muted-foreground">Début du code</span>
                )}

                {nextArticle ? (
                  <Link
                    to={`/codes/${code.slug}/articles/${nextArticle.id}`}
                    className="px-3 py-2 -mr-3 rounded-md text-primary font-medium hover:bg-primary-subtle-hover hover:text-primary hover:no-underline text-right"
                  >
                    {nextArticle.number} →
                  </Link>
                ) : (
                  <span className="text-muted-foreground">Fin des articles indexés</span>
                )}
              </div>
            </div>
          )}

          {activeTab === 'versions' && (
            <div className="space-y-6">
              <div>
                <h2 className="font-serif text-2xl font-medium text-foreground">
                  Historique des versions — {currentArticle.number}
                </h2>
                <p className="text-sm text-muted-foreground mt-1">
                  Les versions historiques ne sont jamais écrasées. Chaque version comporte ses dates d’application, le texte modificatif et son statut de consolidation.
                </p>
              </div>

              <ol className="divide-y divide-border border-t border-b border-border">
                {currentArticle.versions.map((ver) => (
                  <li key={ver.id} className="py-5 space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="font-sans text-base font-semibold text-foreground">{ver.versionLabel}</h3>
                      <LegalStatusText status={ver.status} />
                    </div>
                    <div className="text-xs text-muted-foreground tabular-nums space-y-1">
                      <p>
                        Période d’application : <strong>{formatFrenchDate(ver.validFrom)}</strong>
                        {ver.validTo ? ` au ${formatFrenchDate(ver.validTo)}` : ' — en cours'}
                      </p>
                      <p>Texte modificatif : <span className="text-foreground">{ver.modifyingTextRef}</span></p>
                      <p>Source justificative : {ver.sourceJustification}</p>
                      <p>
                        Validation : {ver.validatedBy} ({formatFrenchDate(ver.validatedAt)}) ·{' '}
                        <ConsolidationNotice type={ver.consolidationType} />
                      </p>
                    </div>
                    <div className="pt-2">
                      <button
                        type="button"
                        onClick={() => {
                          setShowDatePicker(true);
                          handleDateChange(ver.validFrom);
                          handleTabChange('texte');
                        }}
                        className="inline-flex items-center px-3 py-1.5 rounded-md text-xs font-semibold bg-primary-subtle text-primary hover:bg-primary-subtle-hover hover:text-primary cursor-pointer"
                      >
                        Consulter cet article dans cette version →
                      </button>
                    </div>
                  </li>
                ))}
              </ol>

              <div>
                <h3 className="font-serif text-xl font-medium text-foreground mb-3">
                  Chronologie législative du {code.title}
                </h3>
                <ol className="divide-y divide-border border-t border-border">
                  {code.timelineDates.map((ev) => (
                    <li key={ev.date + ev.label} className="py-3 grid grid-cols-1 sm:grid-cols-12 gap-2 text-sm">
                      <span className="sm:col-span-3 font-mono text-xs text-primary tabular-nums pt-0.5">
                        {formatFrenchDate(ev.date)}
                      </span>
                      <div className="sm:col-span-9">
                        <p className="font-semibold text-foreground">{ev.label}</p>
                        <p className="text-xs text-muted-foreground mt-0.5">{ev.description}</p>
                      </div>
                    </li>
                  ))}
                </ol>
              </div>
            </div>
          )}

          {activeTab === 'comparer' && (
            <div className="space-y-5">
              <div>
                <h2 className="font-serif text-2xl font-medium text-foreground">
                  Comparaison côte à côte des versions
                </h2>
                <p className="text-sm text-muted-foreground mt-1">
                  Visualisez les ajouts et suppressions entre une rédaction historique et la rédaction en vigueur.
                </p>
              </div>

              {multiVersionArticles.length === 0 || !compareTarget ? (
                <p className="text-sm text-muted-foreground bg-surface-secondary p-4 rounded-lg">
                  Cet article ne comporte qu’une seule version enregistrée dans le corpus consolidé.
                </p>
              ) : (
                <>
                  <div className="g-card p-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label htmlFor="compare-art-select" className="block text-xs font-semibold text-foreground mb-1">
                        Article comparé
                      </label>
                      <select
                        id="compare-art-select"
                        value={compareTarget.id}
                        onChange={(e) => {
                          setCompareArticleId(e.target.value);
                          navigate(`/codes/${code.slug}/articles/${e.target.value}?vue=comparer`);
                        }}
                        className="w-full bg-white border border-border rounded-md px-2.5 py-1.5 text-xs"
                      >
                        {multiVersionArticles.map((a) => (
                          <option key={a.id} value={a.id}>
                            {a.number} — {a.title}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label htmlFor="compare-left-ver" className="block text-xs font-semibold text-foreground mb-1">
                        Version de référence (ancienne)
                      </label>
                      <select
                        id="compare-left-ver"
                        value={leftVersionId}
                        onChange={(e) => setLeftVersionId(e.target.value)}
                        className="w-full bg-white border border-border rounded-md px-2.5 py-1.5 text-xs"
                      >
                        {compareTarget.versions.map((v) => (
                          <option key={v.id} value={v.id}>
                            {v.versionLabel}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label htmlFor="compare-right-ver" className="block text-xs font-semibold text-foreground mb-1">
                        Version comparée (récente)
                      </label>
                      <select
                        id="compare-right-ver"
                        value={rightVersionId}
                        onChange={(e) => setRightVersionId(e.target.value)}
                        className="w-full bg-white border border-border rounded-md px-2.5 py-1.5 text-xs"
                      >
                        {compareTarget.versions.map((v) => (
                          <option key={v.id} value={v.id}>
                            {v.versionLabel}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {(() => {
                    const leftVer =
                      compareTarget.versions.find((v) => v.id === leftVersionId) ||
                      compareTarget.versions[compareTarget.versions.length - 1];
                    const rightVer =
                      compareTarget.versions.find((v) => v.id === rightVersionId) || compareTarget.versions[0];
                    const diffSegments = computeWordDiff(leftVer.content.join(' '), rightVer.content.join(' '));

                    return (
                      <div className="space-y-4">
                        <div className="flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
                          <span className="inline-flex items-center gap-1.5">
                            <span className="px-1.5 py-0.5 bg-status-success-subtle text-status-success font-medium">Passage ajouté</span>
                          </span>
                          <span className="inline-flex items-center gap-1.5">
                            <span className="px-1.5 py-0.5 bg-status-danger-subtle text-status-danger line-through">Passage supprimé</span>
                          </span>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div className="rounded-lg p-4 bg-surface-secondary">
                            <h3 className="text-xs font-semibold text-muted-foreground pb-2 border-b border-border">
                              {leftVer.versionLabel} ({formatFrenchDate(leftVer.validFrom)})
                            </h3>
                            <div className="legal-prose text-sm mt-3">
                              {leftVer.content.map((p, i) => (
                                <p key={i}>{p}</p>
                              ))}
                            </div>
                          </div>

                          <div className="rounded-lg p-4 bg-surface-secondary">
                            <h3 className="text-xs font-semibold text-foreground pb-2 border-b border-border">
                              {rightVer.versionLabel} ({formatFrenchDate(rightVer.validFrom)})
                            </h3>
                            <div className="legal-prose text-sm mt-3">
                              {rightVer.content.map((p, i) => (
                                <p key={i}>{p}</p>
                              ))}
                            </div>
                          </div>
                        </div>

                        <div className="rounded-lg p-5 bg-surface-secondary">
                          <h3 className="font-sans text-xs font-semibold uppercase tracking-wider text-foreground pb-2 border-b border-border">
                            Synthèse différentielle annotée
                          </h3>
                          <p className="legal-prose text-[15px] mt-3">
                            {diffSegments.map((seg, i) => {
                              if (seg.type === 'added') {
                                return (
                                  <ins
                                    key={i}
                                    className="no-underline bg-status-success-subtle text-status-success px-1 rounded-[2px] mx-0.5"
                                  >
                                    {seg.text}
                                  </ins>
                                );
                              }
                              if (seg.type === 'removed') {
                                return (
                                  <del
                                    key={i}
                                    className="bg-status-danger-subtle text-status-danger px-1 rounded-[2px] mx-0.5"
                                  >
                                    {seg.text}
                                  </del>
                                );
                              }
                              return <span key={i}> {seg.text} </span>;
                            })}
                          </p>
                        </div>
                      </div>
                    );
                  })()}
                </>
              )}
            </div>
          )}

          {activeTab === 'sources' && (
            <div className="space-y-6">
              <div>
                <h2 className="font-serif text-2xl font-medium text-foreground">
                  Sources officielles et traçabilité — {code.title}
                </h2>
                <p className="text-sm text-muted-foreground mt-1">{code.officialTitle}</p>
              </div>

              <dl className="divide-y divide-border border-t border-b border-border text-sm">
                <div className="py-3 grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <dt className="text-muted-foreground">Nature et référence</dt>
                  <dd className="sm:col-span-2 font-medium text-foreground">{code.reference}</dd>
                </div>
                <div className="py-3 grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <dt className="text-muted-foreground">Date d’adoption</dt>
                  <dd className="sm:col-span-2 tabular-nums">{formatFrenchDate(code.adoptionDate)}</dd>
                </div>
                <div className="py-3 grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <dt className="text-muted-foreground">Date de promulgation</dt>
                  <dd className="sm:col-span-2 tabular-nums">{formatFrenchDate(code.promulgationDate)}</dd>
                </div>
                <div className="py-3 grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <dt className="text-muted-foreground">Date de publication (JORCI)</dt>
                  <dd className="sm:col-span-2 tabular-nums">{formatFrenchDate(code.publicationDate)}</dd>
                </div>
                <div className="py-3 grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <dt className="text-muted-foreground">Date d’entrée en vigueur</dt>
                  <dd className="sm:col-span-2 tabular-nums">{formatFrenchDate(code.effectiveDate)}</dd>
                </div>
                <div className="py-3 grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <dt className="text-muted-foreground">Autorité émettrice</dt>
                  <dd className="sm:col-span-2">{code.issuingAuthority}</dd>
                </div>
                <div className="py-3 grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <dt className="text-muted-foreground">Source officielle</dt>
                  <dd className="sm:col-span-2">
                    {code.officialSource} — {code.sourceReference}
                  </dd>
                </div>
                <div className="py-3 grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <dt className="text-muted-foreground">Statut de consolidation</dt>
                  <dd className="sm:col-span-2">
                    <ConsolidationNotice type={code.consolidationType} />
                  </dd>
                </div>
                <div className="py-3 grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <dt className="text-muted-foreground">Fichier PDF officiel</dt>
                  <dd className="sm:col-span-2 text-muted-foreground">{code.pdfNotice}</dd>
                </div>
              </dl>

              <div>
                <h3 className="font-serif text-xl font-medium text-foreground mb-3">
                  Textes modificatifs et d’application recensés
                </h3>
                <ul className="divide-y divide-border border-t border-border text-sm">
                  {code.modifyingTexts.map((m) => (
                    <li key={m.reference} className="py-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        {m.slug ? (
                          <Link to={`/textes/${m.slug}`} className="font-semibold text-primary hover:underline">
                            {m.reference} — {m.title}
                          </Link>
                        ) : (
                          <span className="font-semibold text-foreground">
                            {m.reference} — {m.title}
                          </span>
                        )}
                        <span className="text-xs text-muted-foreground tabular-nums">{formatFrenchDate(m.date)}</span>
                      </div>
                      <p className="text-xs text-muted-foreground mt-1">{m.impact}</p>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}
          </div>
        </section>

        {/* Zone 3: Right Metadata & Documentary Tools Panel */}
        {rightPanelOpen && (
          <aside className="lg:col-span-3 g-card p-5 space-y-6 sticky top-32 no-print panel-fade-enter">
            <div>
              <h2 className="font-sans text-sm font-semibold text-foreground pb-2.5 border-b border-border-subtle">
                Informations
              </h2>

              <dl className="mt-3 space-y-3.5 text-sm">
                <div>
                  <dt className="text-xs text-muted-foreground">Statut juridique</dt>
                  <dd className="mt-0.5">
                    <LegalStatusText status={displayedVersion?.status || currentArticle.status} />
                  </dd>
                </div>

                <div>
                  <dt className="text-xs text-muted-foreground">Date d’application</dt>
                  <dd className="mt-0.5 text-sm font-medium text-foreground tabular-nums">
                    {formatFrenchDate(displayedVersion?.validFrom || currentArticle.effectiveDate)}
                  </dd>
                </div>

                <div>
                  <dt className="text-xs text-muted-foreground">Source officielle</dt>
                  <dd className="mt-0.5 text-sm text-foreground">{currentArticle.officialSource}</dd>
                </div>

                <div>
                  <dt className="text-xs text-muted-foreground">Textes modificatifs</dt>
                  <dd className="mt-0.5 text-xs text-foreground">
                    {displayedVersion?.modifyingTextSlug ? (
                      <Link
                        to={`/textes/${displayedVersion.modifyingTextSlug}`}
                        className="text-primary hover:underline"
                      >
                        {displayedVersion.modifyingTextRef}
                      </Link>
                    ) : (
                      displayedVersion?.modifyingTextRef || code.reference
                    )}
                  </dd>
                </div>

                <div>
                  <dt className="text-xs text-muted-foreground">Dernière vérification</dt>
                  <dd className="mt-0.5 text-xs text-foreground tabular-nums">
                    {formatFrenchDate(currentArticle.lastVerifiedAt)}
                  </dd>
                </div>
              </dl>
            </div>

            <div className="pt-4 border-t border-border-subtle flex flex-col gap-1">
              <CopyCitationButton citation={citationText} />

              <button
                type="button"
                onClick={() =>
                  toggleBookmark({
                    id: currentArticle.id,
                    title: `${code.title} — ${currentArticle.number}`,
                    reference: currentArticle.sourceReference,
                    path: `/codes/${code.slug}/articles/${currentArticle.id}`,
                    type: 'CODE',
                  })
                }
                className="g-row inline-flex items-center gap-2 px-3 py-2 -mx-3 text-sm text-primary hover:text-primary hover:no-underline cursor-pointer text-left"
              >
                <Bookmark
                  className={`w-4 h-4 shrink-0 ${bookmarked ? 'fill-primary' : ''}`}
                  aria-hidden="true"
                />
                <span>{bookmarked ? 'Retirer des favoris' : 'Ajouter aux favoris'}</span>
              </button>

              <button
                type="button"
                onClick={() => window.print()}
                className="g-row inline-flex items-center gap-2 px-3 py-2 -mx-3 text-sm text-primary hover:text-primary hover:no-underline cursor-pointer text-left"
              >
                <Printer className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Imprimer</span>
              </button>

              <button
                type="button"
                onClick={handleExportTxt}
                className="g-row inline-flex items-center gap-2 px-3 py-2 -mx-3 text-sm text-primary hover:text-primary hover:no-underline cursor-pointer text-left"
              >
                <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Exporter la fiche (TXT)</span>
              </button>

              <button
                type="button"
                onClick={() => setErrorModalOpen(true)}
                className="g-row inline-flex items-center gap-2 px-3 py-2 -mx-3 text-sm text-muted-foreground hover:text-foreground hover:no-underline cursor-pointer text-left"
              >
                <Flag className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Signaler une erreur</span>
              </button>
            </div>
          </aside>
        )}
      </div>

      <ErrorReportModal
        isOpen={errorModalOpen}
        onClose={() => setErrorModalOpen(false)}
        documentRef={`${code.title}, ${currentArticle.number} (${code.reference})`}
        documentPath={`/codes/${code.slug}/articles/${currentArticle.id}`}
      />
    </div>
  );
}
