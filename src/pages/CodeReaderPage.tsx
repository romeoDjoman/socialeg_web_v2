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
  StickyNote,
} from 'lucide-react';
import { LEGAL_CODES } from '../data/codesData';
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
import type { CodeArticle, DocumentNode } from '../types/legal';

type CodeViewTab = 'texte' | 'versions' | 'comparer' | 'sources';

export function CodeReaderPage() {
  const { slug, articleId } = useParams<{ slug: string; articleId?: string }>();
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const { isBookmarked, toggleBookmark, notes, saveNote, recordVisit } = useApp();

  const code = LEGAL_CODES.find((c) => c.slug === slug);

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
        <h1 className="font-serif text-3xl text-[#173F35]">Code juridique introuvable</h1>
        <p className="text-sm text-[#66706A] mt-2">
          Le code demandé n’est pas encore disponible dans le corpus public de Socialeg.
        </p>
        <Link to="/codes" className="inline-block mt-4 text-sm font-semibold text-[#173F35] hover:underline">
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
          className="w-full flex items-start gap-1.5 text-left px-2 py-1.5 -mx-2 rounded-lg text-xs font-semibold text-[#202522] hover:text-[#173F35] hover:bg-white/75 soft-link-press cursor-pointer"
        >
          {isCollapsed ? (
            <ChevronRight className="w-3.5 h-3.5 mt-0.5 shrink-0 text-[#66706A]" aria-hidden="true" />
          ) : (
            <ChevronDown className="w-3.5 h-3.5 mt-0.5 shrink-0 text-[#66706A]" aria-hidden="true" />
          )}
          <span>
            <span className="text-[#173F35]">{node.label}</span>
            {node.title ? <span className="font-normal text-[#66706A]"> · {node.title}</span> : null}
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
                  className={`block px-2.5 py-1.5 text-xs rounded-lg hover:no-underline soft-link-press ${
                    isSelected
                      ? 'bg-[#DCE5E0]/90 text-[#173F35] font-semibold shadow-[0_1px_2px_rgba(23,63,53,0.06)]'
                      : 'text-[#202522] hover:bg-white/90 hover:text-[#173F35]'
                  }`}
                >
                  <span className="block">{art.number}</span>
                  {art.title && (
                    <span className="block text-[11px] text-[#66706A] truncate">{art.title}</span>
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
    <div className="bg-[#F8F7F2] border border-[#E3E7E2] rounded-2xl p-4 shadow-[0_2px_10px_rgba(23,63,53,0.04)]">
      <h2 className="font-sans text-sm font-semibold text-[#202522] mb-3">Sommaire</h2>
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
          className="w-full bg-white border border-[#DDE3DE] rounded-xl px-3 py-1.5 text-xs text-[#202522] placeholder:text-[#66706A]"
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

      {/* Code Title Block — matches Interface_de_consultation_de_la_page_juridique.svg */}
      <div className="pb-4">
        <h1 className="font-serif text-3xl sm:text-[36px] font-medium text-[#202522] leading-tight">
          {code.title}
        </h1>
        <p className="text-sm text-[#66706A] mt-1">
          République de Côte d’Ivoire · Consultation documentaire · {code.reference}
        </p>
      </div>

      {/* Ivory Document Toolbar */}
      <div className="bg-[#F8F7F2] border border-[#E3E7E2] rounded-2xl shadow-[0_2px_10px_rgba(23,63,53,0.04)] px-3.5 py-2 flex flex-wrap items-center justify-between gap-3 mb-6 no-print">
        <div
          role="tablist"
          aria-label="Modes de consultation du code"
          className="flex flex-wrap items-center gap-1 bg-[#EAECE7]/70 p-1 rounded-xl"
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
              className={`text-sm px-3 py-1.5 rounded-lg whitespace-nowrap cursor-pointer ${
                activeTab === tab.id
                  ? 'bg-white text-[#173F35] font-semibold shadow-[0_1px_4px_rgba(23,63,53,0.09)]'
                  : 'text-[#66706A] hover:text-[#202522] hover:bg-white/55'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowDatePicker((v) => !v)}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-sm font-medium text-[#173F35] hover:bg-white/80 whitespace-nowrap cursor-pointer"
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
                  className="bg-white border border-[#DDE3DE] rounded-xl px-2.5 py-1 text-xs tabular-nums text-[#202522]"
                />
                {consultDate && (
                  <button
                    type="button"
                    onClick={() => handleDateChange('')}
                    className="px-2 py-1 rounded-lg text-xs text-[#66706A] hover:text-[#173F35] hover:bg-white/80 cursor-pointer"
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
            className="hidden lg:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs text-[#66706A] hover:text-[#173F35] hover:bg-white/80 cursor-pointer whitespace-nowrap"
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

      {/* Mobile TOC Button */}
      <div className="lg:hidden mb-4 no-print">
        <button
          type="button"
          onClick={() => setMobileTocOpen((v) => !v)}
          aria-expanded={mobileTocOpen}
          className="w-full flex items-center justify-between px-4 py-3 bg-[#F8F7F2] border border-[#E3E7E2] rounded-xl soft-surface text-sm font-medium text-[#173F35] cursor-pointer"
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
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Zone 1: Left Hierarchical TOC */}
        <aside className="hidden lg:block lg:col-span-3 sticky top-32 no-print">
          {renderTocContent()}
        </aside>

        {/* Zone 2: Center Legal Reading / Versions / Comparison / Sources */}
        <section
          className={rightPanelOpen ? 'lg:col-span-6' : 'lg:col-span-9'}
          aria-live="polite"
        >
          <div key={`${currentArticle.id}-${activeTab}-${consultDate}`} className="panel-fade-enter">
          {activeTab === 'texte' && (
            <div>
              {consultDate && (
                <div className="mb-4 px-4 py-2.5 bg-[#F8F7F2] border border-[#B67D42]/40 rounded-xl text-xs text-[#202522] flex flex-wrap items-center justify-between gap-2">
                  <span>
                    Consultation historique à la date du <strong>{formatFrenchDate(consultDate)}</strong>
                    {displayedVersion ? ` — ${displayedVersion.versionLabel}` : ' — Aucune version enregistrée à cette date.'}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleDateChange('')}
                    className="text-[#173F35] font-semibold hover:underline cursor-pointer"
                  >
                    Revenir à la version actuelle
                  </button>
                </div>
              )}

              <p className="text-xs text-[#66706A]">{currentArticle.hierarchyPath.join(' / ')}</p>

              <h2 className="font-serif text-3xl font-medium text-[#202522] mt-1">
                {currentArticle.number}
              </h2>
              {currentArticle.title && (
                <p className="text-base font-medium text-[#315B4C] mt-1">{currentArticle.title}</p>
              )}

              <div className="mt-2 pb-4 border-b border-[#DDE1DC] flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#66706A]">
                <span>
                  {displayedVersion ? displayedVersion.versionLabel : 'Version indisponible à la date demandée'}
                </span>
                <span aria-hidden="true">·</span>
                <span className="font-mono text-[11px] text-[#202522]">{currentArticle.sourceReference}</span>
              </div>

              {/* Strictly Normative Legal Text Block */}
              {displayedVersion ? (
                <div className="py-6 legal-prose text-[17px] max-w-[70ch]">
                  {displayedVersion.content.map((para, idx) => (
                    <p key={idx}>{para}</p>
                  ))}
                </div>
              ) : (
                <div className="py-8 text-sm text-[#66706A] bg-[#F8F7F2] border border-[#DDE1DC] rounded-sm p-5 my-4">
                  Aucune version de cet article n’était applicable à la date sélectionnée ({formatFrenchDate(consultDate)}). Vous pouvez revenir à la version en vigueur ou consulter l’onglet « Versions ».
                </div>
              )}

              <div className="pt-3 pb-5 border-t border-[#DDE1DC] text-xs text-[#66706A] flex flex-wrap items-center justify-between gap-2">
                <span>Zone réservée au texte juridique normatif · <ConsolidationNotice type={displayedVersion?.consolidationType || code.consolidationType} /></span>
                <span className="font-mono text-[11px]">URL permanente : /codes/{code.slug}/articles/{currentArticle.id}</span>
              </div>

              {/* Strictly Separated Editorial Commentary */}
              {currentArticle.editorialCommentary && (
                <div className="mt-4 bg-[#F8F7F2] border border-[#DDE1DC] rounded-sm p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[#DDE1DC]">
                    <h3 className="font-sans text-xs font-semibold uppercase tracking-wider text-[#173F35]">
                      Note éditoriale Socialeg (distincte du texte officiel)
                    </h3>
                    <span className="text-[11px] text-[#66706A]">
                      Mise à jour : {formatFrenchDate(currentArticle.editorialCommentary.updatedAt)}
                    </span>
                  </div>
                  <p className="text-sm text-[#202522] leading-relaxed mt-3">
                    {currentArticle.editorialCommentary.summary}
                  </p>
                  {currentArticle.editorialCommentary.keyPoints.length > 0 && (
                    <ul className="mt-3 space-y-1.5 text-sm text-[#202522] list-disc pl-5">
                      {currentArticle.editorialCommentary.keyPoints.map((pt, i) => (
                        <li key={i}>{pt}</li>
                      ))}
                    </ul>
                  )}
                </div>
              )}

              {/* Cross-references */}
              {(currentArticle.relatedArticleIds.length > 0 || currentArticle.relatedTopicSlugs.length > 0) && (
                <div className="mt-6 pt-5 border-t border-[#DDE1DC] grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                  {currentArticle.relatedArticleIds.length > 0 && (
                    <div>
                      <h3 className="font-sans text-xs font-semibold uppercase tracking-wider text-[#66706A] mb-2">
                        Articles associés
                      </h3>
                      <ul className="space-y-1.5">
                        {currentArticle.relatedArticleIds.map((relId) => {
                          const targetCode = LEGAL_CODES.find((c) => c.articles.some((a) => a.id === relId));
                          const targetArt = targetCode?.articles.find((a) => a.id === relId);
                          if (!targetCode || !targetArt) return null;
                          return (
                            <li key={relId}>
                              <Link
                                to={`/codes/${targetCode.slug}/articles/${targetArt.id}`}
                                className="text-[#173F35] hover:underline"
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
                      <h3 className="font-sans text-xs font-semibold uppercase tracking-wider text-[#66706A] mb-2">
                        Dossiers thématiques liés
                      </h3>
                      <ul className="space-y-1.5">
                        {currentArticle.relatedTopicSlugs.map((tSlug) => (
                          <li key={tSlug}>
                            <Link to={`/thematiques/${tSlug}`} className="text-[#173F35] hover:underline">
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
              <div className="mt-6 pt-5 border-t border-[#DDE1DC] no-print">
                <label htmlFor="personal-article-note" className="flex items-center gap-1.5 text-xs font-semibold text-[#202522] mb-2">
                  <StickyNote className="w-3.5 h-3.5 text-[#173F35]" aria-hidden="true" />
                  <span>Note personnelle sur {currentArticle.number} (enregistrée dans votre espace)</span>
                </label>
                <textarea
                  id="personal-article-note"
                  rows={2}
                  value={noteDraft}
                  onChange={(e) => setNoteDraft(e.target.value)}
                  placeholder="Ajoutez un rappel de dossier, une question RH ou une référence interne…"
                  className="w-full border border-[#DDE1DC] rounded-sm px-3 py-2 text-sm text-[#202522] bg-white"
                />
                <div className="mt-2 flex items-center justify-between">
                  <span className="text-xs text-[#315B4C]">{noteSavedToast ? 'Note enregistrée.' : ''}</span>
                  <button
                    type="button"
                    onClick={() => {
                      saveNote(currentArticle.id, noteDraft);
                      setNoteSavedToast(true);
                      window.setTimeout(() => setNoteSavedToast(false), 2000);
                    }}
                    className="px-3 py-1.5 text-xs font-medium border border-[#DDE1DC] rounded-sm text-[#202522] hover:border-[#173F35] hover:text-[#173F35] cursor-pointer"
                  >
                    Enregistrer la note
                  </button>
                </div>
              </div>

              {/* Previous / Next Article Navigation */}
              <div className="mt-8 pt-5 border-t border-[#E3E7E2] flex items-center justify-between gap-4 text-sm no-print">
                {prevArticle ? (
                  <Link
                    to={`/codes/${code.slug}/articles/${prevArticle.id}`}
                    className="px-3 py-2 -ml-3 rounded-xl text-[#173F35] font-medium hover:bg-[#F8F7F2] hover:no-underline soft-link-press"
                  >
                    ← {prevArticle.number}
                  </Link>
                ) : (
                  <span className="text-[#66706A]">Début du code</span>
                )}

                {nextArticle ? (
                  <Link
                    to={`/codes/${code.slug}/articles/${nextArticle.id}`}
                    className="px-3 py-2 -mr-3 rounded-xl text-[#173F35] font-medium hover:bg-[#F8F7F2] hover:no-underline text-right soft-link-press"
                  >
                    {nextArticle.number} →
                  </Link>
                ) : (
                  <span className="text-[#66706A]">Fin des articles indexés</span>
                )}
              </div>
            </div>
          )}

          {activeTab === 'versions' && (
            <div className="space-y-6">
              <div>
                <h2 className="font-serif text-2xl font-medium text-[#202522]">
                  Historique des versions — {currentArticle.number}
                </h2>
                <p className="text-sm text-[#66706A] mt-1">
                  Les versions historiques ne sont jamais écrasées. Chaque version comporte ses dates d’application, le texte modificatif et son statut de consolidation.
                </p>
              </div>

              <ol className="divide-y divide-[#DDE1DC] border-t border-b border-[#DDE1DC]">
                {currentArticle.versions.map((ver) => (
                  <li key={ver.id} className="py-5 space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="font-sans text-base font-semibold text-[#173F35]">{ver.versionLabel}</h3>
                      <LegalStatusText status={ver.status} />
                    </div>
                    <div className="text-xs text-[#66706A] tabular-nums space-y-1">
                      <p>
                        Période d’application : <strong>{formatFrenchDate(ver.validFrom)}</strong>
                        {ver.validTo ? ` au ${formatFrenchDate(ver.validTo)}` : ' — en cours'}
                      </p>
                      <p>Texte modificatif : <span className="text-[#202522]">{ver.modifyingTextRef}</span></p>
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
                        className="text-xs font-semibold text-[#173F35] hover:underline cursor-pointer"
                      >
                        Consulter cet article dans cette version →
                      </button>
                    </div>
                  </li>
                ))}
              </ol>

              <div>
                <h3 className="font-serif text-xl font-medium text-[#202522] mb-3">
                  Chronologie législative du {code.title}
                </h3>
                <ol className="divide-y divide-[#DDE1DC] border-t border-[#DDE1DC]">
                  {code.timelineDates.map((ev) => (
                    <li key={ev.date + ev.label} className="py-3 grid grid-cols-1 sm:grid-cols-12 gap-2 text-sm">
                      <span className="sm:col-span-3 font-mono text-xs text-[#173F35] tabular-nums pt-0.5">
                        {formatFrenchDate(ev.date)}
                      </span>
                      <div className="sm:col-span-9">
                        <p className="font-semibold text-[#202522]">{ev.label}</p>
                        <p className="text-xs text-[#66706A] mt-0.5">{ev.description}</p>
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
                <h2 className="font-serif text-2xl font-medium text-[#202522]">
                  Comparaison côte à côte des versions
                </h2>
                <p className="text-sm text-[#66706A] mt-1">
                  Visualisez les ajouts et suppressions entre une rédaction historique et la rédaction en vigueur.
                </p>
              </div>

              {multiVersionArticles.length === 0 || !compareTarget ? (
                <p className="text-sm text-[#66706A] bg-[#F8F7F2] border border-[#DDE1DC] p-4 rounded-sm">
                  Cet article ne comporte qu’une seule version enregistrée dans le corpus consolidé.
                </p>
              ) : (
                <>
                  <div className="bg-[#F8F7F2] border border-[#DDE1DC] rounded-sm p-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label htmlFor="compare-art-select" className="block text-xs font-semibold text-[#202522] mb-1">
                        Article comparé
                      </label>
                      <select
                        id="compare-art-select"
                        value={compareTarget.id}
                        onChange={(e) => {
                          setCompareArticleId(e.target.value);
                          navigate(`/codes/${code.slug}/articles/${e.target.value}?vue=comparer`);
                        }}
                        className="w-full bg-white border border-[#DDE1DC] rounded-sm px-2.5 py-1.5 text-xs"
                      >
                        {multiVersionArticles.map((a) => (
                          <option key={a.id} value={a.id}>
                            {a.number} — {a.title}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label htmlFor="compare-left-ver" className="block text-xs font-semibold text-[#202522] mb-1">
                        Version de référence (ancienne)
                      </label>
                      <select
                        id="compare-left-ver"
                        value={leftVersionId}
                        onChange={(e) => setLeftVersionId(e.target.value)}
                        className="w-full bg-white border border-[#DDE1DC] rounded-sm px-2.5 py-1.5 text-xs"
                      >
                        {compareTarget.versions.map((v) => (
                          <option key={v.id} value={v.id}>
                            {v.versionLabel}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label htmlFor="compare-right-ver" className="block text-xs font-semibold text-[#202522] mb-1">
                        Version comparée (récente)
                      </label>
                      <select
                        id="compare-right-ver"
                        value={rightVersionId}
                        onChange={(e) => setRightVersionId(e.target.value)}
                        className="w-full bg-white border border-[#DDE1DC] rounded-sm px-2.5 py-1.5 text-xs"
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
                        <div className="flex flex-wrap items-center gap-4 text-xs text-[#66706A]">
                          <span className="inline-flex items-center gap-1.5">
                            <span className="px-1.5 py-0.5 bg-[#DCE5E0] text-[#173F35] font-medium">Passage ajouté</span>
                          </span>
                          <span className="inline-flex items-center gap-1.5">
                            <span className="px-1.5 py-0.5 bg-[#8B2E2E]/10 text-[#8B2E2E] line-through">Passage supprimé</span>
                          </span>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div className="border border-[#DDE1DC] rounded-sm p-4 bg-[#F8F7F2]/50">
                            <h3 className="text-xs font-semibold text-[#66706A] pb-2 border-b border-[#DDE1DC]">
                              {leftVer.versionLabel} ({formatFrenchDate(leftVer.validFrom)})
                            </h3>
                            <div className="legal-prose text-sm mt-3">
                              {leftVer.content.map((p, i) => (
                                <p key={i}>{p}</p>
                              ))}
                            </div>
                          </div>

                          <div className="border border-[#DDE1DC] rounded-sm p-4 bg-white">
                            <h3 className="text-xs font-semibold text-[#173F35] pb-2 border-b border-[#DDE1DC]">
                              {rightVer.versionLabel} ({formatFrenchDate(rightVer.validFrom)})
                            </h3>
                            <div className="legal-prose text-sm mt-3">
                              {rightVer.content.map((p, i) => (
                                <p key={i}>{p}</p>
                              ))}
                            </div>
                          </div>
                        </div>

                        <div className="border border-[#DDE1DC] rounded-sm p-5 bg-white">
                          <h3 className="font-sans text-xs font-semibold uppercase tracking-wider text-[#173F35] pb-2 border-b border-[#DDE1DC]">
                            Synthèse différentielle annotée
                          </h3>
                          <p className="legal-prose text-[15px] mt-3">
                            {diffSegments.map((seg, i) => {
                              if (seg.type === 'added') {
                                return (
                                  <ins
                                    key={i}
                                    className="no-underline bg-[#DCE5E0] text-[#173F35] px-1 rounded-[2px] mx-0.5"
                                  >
                                    {seg.text}
                                  </ins>
                                );
                              }
                              if (seg.type === 'removed') {
                                return (
                                  <del
                                    key={i}
                                    className="bg-[#8B2E2E]/10 text-[#8B2E2E] px-1 rounded-[2px] mx-0.5"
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
                <h2 className="font-serif text-2xl font-medium text-[#202522]">
                  Sources officielles et traçabilité — {code.title}
                </h2>
                <p className="text-sm text-[#66706A] mt-1">{code.officialTitle}</p>
              </div>

              <dl className="divide-y divide-[#DDE1DC] border-t border-b border-[#DDE1DC] text-sm">
                <div className="py-3 grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <dt className="text-[#66706A]">Nature et référence</dt>
                  <dd className="sm:col-span-2 font-medium text-[#202522]">{code.reference}</dd>
                </div>
                <div className="py-3 grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <dt className="text-[#66706A]">Date d’adoption</dt>
                  <dd className="sm:col-span-2 tabular-nums">{formatFrenchDate(code.adoptionDate)}</dd>
                </div>
                <div className="py-3 grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <dt className="text-[#66706A]">Date de promulgation</dt>
                  <dd className="sm:col-span-2 tabular-nums">{formatFrenchDate(code.promulgationDate)}</dd>
                </div>
                <div className="py-3 grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <dt className="text-[#66706A]">Date de publication (JORCI)</dt>
                  <dd className="sm:col-span-2 tabular-nums">{formatFrenchDate(code.publicationDate)}</dd>
                </div>
                <div className="py-3 grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <dt className="text-[#66706A]">Date d’entrée en vigueur</dt>
                  <dd className="sm:col-span-2 tabular-nums">{formatFrenchDate(code.effectiveDate)}</dd>
                </div>
                <div className="py-3 grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <dt className="text-[#66706A]">Autorité émettrice</dt>
                  <dd className="sm:col-span-2">{code.issuingAuthority}</dd>
                </div>
                <div className="py-3 grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <dt className="text-[#66706A]">Source officielle</dt>
                  <dd className="sm:col-span-2">
                    {code.officialSource} — {code.sourceReference}
                  </dd>
                </div>
                <div className="py-3 grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <dt className="text-[#66706A]">Statut de consolidation</dt>
                  <dd className="sm:col-span-2">
                    <ConsolidationNotice type={code.consolidationType} />
                  </dd>
                </div>
                <div className="py-3 grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <dt className="text-[#66706A]">Fichier PDF officiel</dt>
                  <dd className="sm:col-span-2 text-[#66706A]">{code.pdfNotice}</dd>
                </div>
              </dl>

              <div>
                <h3 className="font-serif text-xl font-medium text-[#202522] mb-3">
                  Textes modificatifs et d’application recensés
                </h3>
                <ul className="divide-y divide-[#DDE1DC] border-t border-[#DDE1DC] text-sm">
                  {code.modifyingTexts.map((m) => (
                    <li key={m.reference} className="py-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        {m.slug ? (
                          <Link to={`/textes/${m.slug}`} className="font-semibold text-[#173F35] hover:underline">
                            {m.reference} — {m.title}
                          </Link>
                        ) : (
                          <span className="font-semibold text-[#202522]">
                            {m.reference} — {m.title}
                          </span>
                        )}
                        <span className="text-xs text-[#66706A] tabular-nums">{formatFrenchDate(m.date)}</span>
                      </div>
                      <p className="text-xs text-[#66706A] mt-1">{m.impact}</p>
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
          <aside className="lg:col-span-3 lg:border-l lg:border-[#E3E7E2] lg:pl-6 space-y-6 sticky top-32 no-print panel-fade-enter">
            <div>
              <h2 className="font-sans text-sm font-semibold text-[#202522] pb-2 border-b border-[#E3E7E2]">
                Informations
              </h2>

              <dl className="mt-3 space-y-3.5 text-sm">
                <div>
                  <dt className="text-xs text-[#66706A]">Statut juridique</dt>
                  <dd className="mt-0.5">
                    <LegalStatusText status={displayedVersion?.status || currentArticle.status} />
                  </dd>
                </div>

                <div>
                  <dt className="text-xs text-[#66706A]">Date d’application</dt>
                  <dd className="mt-0.5 text-sm font-medium text-[#202522] tabular-nums">
                    {formatFrenchDate(displayedVersion?.validFrom || currentArticle.effectiveDate)}
                  </dd>
                </div>

                <div>
                  <dt className="text-xs text-[#66706A]">Source officielle</dt>
                  <dd className="mt-0.5 text-sm text-[#202522]">{currentArticle.officialSource}</dd>
                </div>

                <div>
                  <dt className="text-xs text-[#66706A]">Textes modificatifs</dt>
                  <dd className="mt-0.5 text-xs text-[#202522]">
                    {displayedVersion?.modifyingTextSlug ? (
                      <Link
                        to={`/textes/${displayedVersion.modifyingTextSlug}`}
                        className="text-[#173F35] hover:underline"
                      >
                        {displayedVersion.modifyingTextRef}
                      </Link>
                    ) : (
                      displayedVersion?.modifyingTextRef || code.reference
                    )}
                  </dd>
                </div>

                <div>
                  <dt className="text-xs text-[#66706A]">Dernière vérification</dt>
                  <dd className="mt-0.5 text-xs text-[#202522] tabular-nums">
                    {formatFrenchDate(currentArticle.lastVerifiedAt)}
                  </dd>
                </div>
              </dl>
            </div>

            <div className="pt-4 border-t border-[#E3E7E2] flex flex-col gap-1">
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
                className="inline-flex items-center gap-2 px-2.5 py-1.5 -mx-2.5 rounded-lg text-sm text-[#173F35] hover:bg-[#F8F7F2] hover:no-underline soft-link-press cursor-pointer text-left"
              >
                <Bookmark
                  className={`w-4 h-4 shrink-0 ${bookmarked ? 'fill-[#173F35]' : ''}`}
                  aria-hidden="true"
                />
                <span>{bookmarked ? 'Retirer des favoris' : 'Ajouter aux favoris'}</span>
              </button>

              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-2 px-2.5 py-1.5 -mx-2.5 rounded-lg text-sm text-[#173F35] hover:bg-[#F8F7F2] hover:no-underline soft-link-press cursor-pointer text-left"
              >
                <Printer className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Imprimer</span>
              </button>

              <button
                type="button"
                onClick={handleExportTxt}
                className="inline-flex items-center gap-2 px-2.5 py-1.5 -mx-2.5 rounded-lg text-sm text-[#173F35] hover:bg-[#F8F7F2] hover:no-underline soft-link-press cursor-pointer text-left"
              >
                <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Exporter la fiche (TXT)</span>
              </button>

              <button
                type="button"
                onClick={() => setErrorModalOpen(true)}
                className="inline-flex items-center gap-2 px-2.5 py-1.5 -mx-2.5 rounded-lg text-sm text-[#66706A] hover:text-[#8B2E2E] hover:bg-[#8B2E2E]/[0.06] hover:no-underline soft-link-press cursor-pointer text-left"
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
