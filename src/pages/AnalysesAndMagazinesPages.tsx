import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  BookOpen,
  Bookmark,
  Calendar,
  Clock,
  Crown,
  Download,
  Eye,
  FileText,
  Filter,
  Search,
  UserCheck,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { FEATURES } from '../config/features';
import { Breadcrumbs } from '../components/LegalBadges';
import { PremiumPaywall, ProBadge } from '../components/PremiumPaywall';
import { QuickArticleActions, ReaderSettingsControl } from '../components/ReaderSettingsControl';
import { ResourcesSectionSwitcher } from './ResourcesAndProfilesPages';

function renderStructuredContent(markdownText: string) {
  const blocks = markdownText
    .split(/\n{2,}/)
    .map((b) => b.trim())
    .filter(Boolean);

  return blocks.map((block, idx) => {
    if (block.startsWith('### ')) {
      return (
        <h3 key={idx} className="text-lg font-semibold text-[#0D1627] mt-6 mb-2">
          {block.replace(/^###\s+/, '')}
        </h3>
      );
    }
    if (block.startsWith('## ')) {
      return (
        <h2 key={idx} className="text-xl font-semibold text-[#0D1627] mt-7 mb-2.5">
          {block.replace(/^##\s+/, '')}
        </h2>
      );
    }
    if (block.startsWith('# ')) {
      return (
        <h2 key={idx} className="text-2xl font-semibold text-[#0D1627] mt-7 mb-3">
          {block.replace(/^#\s+/, '')}
        </h2>
      );
    }
    const lines = block.split('\n');
    const isList = lines.every((l) => /^[-*•]\s+/.test(l.trim()) || /^\d+\.\s+/.test(l.trim()));
    if (isList) {
      return (
        <ul key={idx} className="list-disc pl-5 space-y-1.5 my-3">
          {lines.map((line, i) => (
            <li key={i}>{line.trim().replace(/^([-*•]|\d+\.)\s+/, '').replace(/\*\*/g, '')}</li>
          ))}
        </ul>
      );
    }
    return (
      <p key={idx} className="mb-3 leading-relaxed">
        {block.replace(/\*\*/g, '')}
      </p>
    );
  });
}

export function AnalysesPage() {
  const { slug } = useParams<{ slug?: string }>();
  const navigate = useNavigate();
  const {
    analyses,
    categories,
    experts,
    hasProAccess,
    readingTheme,
    toggleBookmark,
    isBookmarked,
    recordVisit,
  } = useApp();

  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [accessFilter, setAccessFilter] = useState<'ALL' | 'FREE' | 'PRO'>('ALL');

  const categoryById = useMemo(
    () => new Map(categories.map((c) => [c.id, c])),
    [categories]
  );
  const expertById = useMemo(
    () => new Map(experts.map((e) => [e.id, e])),
    [experts]
  );

  const selectedAnalysis = useMemo(
    () => (slug ? analyses.find((a) => a.slug === slug) : undefined),
    [analyses, slug]
  );

  useEffect(() => {
    if (!selectedAnalysis) return;
    recordVisit({
      path: `/analyses/${selectedAnalysis.slug}`,
      title: selectedAnalysis.title,
      reference: 'Analyse doctrinale Socialeg',
    });
    fetch(`/api/v1/analyses/${encodeURIComponent(selectedAnalysis.slug)}`).catch(() => {});
  }, [selectedAnalysis, recordVisit]);

  const filteredAnalyses = useMemo(() => {
    const q = query.trim().toLowerCase();
    return analyses.filter((item) => {
      if (selectedCategory !== 'ALL' && item.categoryId !== selectedCategory) return false;
      if (accessFilter === 'FREE' && item.isPremium) return false;
      if (accessFilter === 'PRO' && !item.isPremium) return false;
      if (!q) return true;
      return `${item.title} ${item.excerpt} ${item.content}`.toLowerCase().includes(q);
    });
  }, [analyses, query, selectedCategory, accessFilter]);

  if (slug) {
    if (!selectedAnalysis) {
      return (
        <div className="max-w-4xl mx-auto px-4 py-12">
          <div className="g-card p-8 text-center">
            <h1 className="text-xl font-semibold mb-2">Analyse doctrinale introuvable</h1>
            <p className="text-sm text-[#474C5B] mb-5">
              Cet article n’existe plus ou a été déplacé.
            </p>
            <Link to="/analyses" className="g-btn-primary inline-flex items-center gap-2 px-4 py-2 text-sm font-medium no-underline">
              <ArrowLeft className="w-4 h-4" />
              Retour aux analyses
            </Link>
          </div>
        </div>
      );
    }

    const cat = categoryById.get(selectedAnalysis.categoryId);
    const author = expertById.get(selectedAnalysis.expertId);
    const isLocked = selectedAnalysis.isPremium && !hasProAccess;
    const paragraphs = selectedAnalysis.content
      .split(/\n{2,}/)
      .map((p) => p.trim())
      .filter(Boolean);
    const visibleContent = isLocked ? paragraphs.slice(0, 2).join('\n\n') : selectedAnalysis.content;
    const bookmarked = isBookmarked(`analysis:${selectedAnalysis.id}`);

    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 page-transition-enter">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
          <button
            type="button"
            onClick={() => navigate('/analyses')}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#2A4DD0] hover:underline"
          >
            <ArrowLeft className="w-4 h-4" />
            Toutes les analyses &amp; doctrine
          </button>
          <ReaderSettingsControl />
        </div>

        <article
          className="reading-surface rounded-2xl border border-[#E2E7F0] bg-white p-6 sm:p-10 shadow-sm"
          data-reading-theme={readingTheme}
        >
          <div className="flex flex-wrap items-center gap-2 mb-4">
            {cat && (
              <span
                className="inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-semibold text-white"
                style={{ backgroundColor: cat.colorCode }}
              >
                {cat.name}
              </span>
            )}
            <ProBadge isPremium={selectedAnalysis.isPremium} />
            <span className="inline-flex items-center gap-1 text-xs text-[#474C5B]">
              <Clock className="w-3.5 h-3.5" />
              {selectedAnalysis.readingTimeMinutes} min de lecture
            </span>
            <span className="inline-flex items-center gap-1 text-xs text-[#474C5B]">
              <Calendar className="w-3.5 h-3.5" />
              {selectedAnalysis.publishedAt}
            </span>
            <span className="inline-flex items-center gap-1 text-xs text-[#474C5B]">
              <Eye className="w-3.5 h-3.5" />
              {selectedAnalysis.viewCount} lectures
            </span>
          </div>

          <h1 className="text-2xl sm:text-3xl font-semibold text-[#0D1627] leading-tight mb-4">
            {selectedAnalysis.title}
          </h1>

          <p className="text-base text-[#474C5B] leading-relaxed mb-6 pb-6 border-b border-[#E2E7F0]">
            {selectedAnalysis.excerpt}
          </p>

          <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
            {author && (
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-[#E8EEF8] text-[#2A4DD0] flex items-center justify-center font-semibold text-sm">
                  {author.fullName
                    .split(' ')
                    .map((s) => s[0])
                    .slice(0, 2)
                    .join('')}
                </div>
                <div>
                  <div className="text-sm font-semibold text-[#0D1627]">{author.fullName}</div>
                  <div className="text-xs text-[#474C5B]">
                    {author.profession} · {author.organization || author.speciality}
                  </div>
                </div>
              </div>
            )}

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  toggleBookmark({
                    id: `analysis:${selectedAnalysis.id}`,
                    title: selectedAnalysis.title,
                    reference: `${cat?.name || 'Analyse'} · ${selectedAnalysis.publishedAt}`,
                    path: `/analyses/${selectedAnalysis.slug}`,
                    type: 'ANALYSE',
                  })
                }
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-medium ${
                  bookmarked
                    ? 'bg-[#E8EEF8] border-[#2A4DD0]/30 text-[#2A4DD0]'
                    : 'bg-white border-[#E2E7F0] text-[#111729] hover:bg-[#F1F4F9]'
                }`}
              >
                <Bookmark className={`w-3.5 h-3.5 ${bookmarked ? 'fill-current' : ''}`} />
                {bookmarked ? 'Enregistré' : 'Favori'}
              </button>
              <QuickArticleActions
                title={selectedAnalysis.title}
                reference={`${author?.fullName || 'Socialeg'} — ${selectedAnalysis.publishedAt}`}
                bodyText={selectedAnalysis.excerpt}
                sharePath={`/analyses/${selectedAnalysis.slug}`}
              />
            </div>
          </div>

          <div className="legal-prose">{renderStructuredContent(visibleContent)}</div>

          {isLocked && (
            <div className="mt-8 relative">
              <div className="h-12 -mt-14 bg-gradient-to-t from-white to-transparent pointer-events-none relative z-10" />
              <PremiumPaywall
                contentKind="Analyse doctrinale Pro"
                title="Accédez à l’analyse intégrale et aux recommandations d’experts"
                description={`Vous consultez un aperçu gratuit de cette analyse (${selectedAnalysis.readingTimeMinutes} min). Abonnez-vous à Socialeg Pro pour débloquer l’intégralité de la doctrine, des revues PDF et des exports officiels.`}
              />
            </div>
          )}

          {FEATURES.EXPERTS_ENABLED && author && (
            <div className="mt-10 pt-6 border-t border-[#E2E7F0] flex flex-wrap items-center justify-between gap-4">
              <div className="text-sm text-[#474C5B]">
                Besoin d’un avis juridique personnalisé sur ce sujet ?
              </div>
              <Link
                to="/experts"
                className="g-btn-tonal inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold no-underline"
              >
                <UserCheck className="w-4 h-4" />
                Prendre rendez-vous avec un expert
              </Link>
            </div>
          )}
        </article>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 page-transition-enter">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-8">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#2A4DD0] mb-2">
            <BookOpen className="w-3.5 h-3.5" />
            Doctrine &amp; Éclairages pratiques
          </span>
          <h1 className="text-2xl sm:text-3xl font-semibold text-[#0D1627]">
            Analyses &amp; Doctrine du droit social
          </h1>
          <p className="text-sm text-[#474C5B] mt-1.5 max-w-2xl">
            Commentaires approfondis du Code du travail, décryptages CNPS, jurisprudence commentée et guides opérationnels rédigés par nos spécialistes en Côte d’Ivoire.
          </p>
        </div>

        <Link
          to="/revues"
          className="g-btn-tonal inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold no-underline self-start lg:self-auto"
        >
          <FileText className="w-4 h-4" />
          Voir les Revues &amp; Magazines PDF
        </Link>
      </div>

      {/* Filters */}
      <div className="g-card p-4 mb-6 flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-[#474C5B] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Rechercher une analyse (ex: licenciement, CNPS, CDD, préavis)..."
            className="w-full pl-9 pr-3 py-2 rounded-lg bg-white border border-[#E2E7F0] text-sm"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1 text-xs font-medium text-[#474C5B]">
            <Filter className="w-3.5 h-3.5" />
            Catégorie :
          </span>
          <button
            type="button"
            onClick={() => setSelectedCategory('ALL')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium ${
              selectedCategory === 'ALL'
                ? 'bg-[#0D1627] text-white'
                : 'bg-white text-[#474C5B] hover:bg-[#E8EEF8]'
            }`}
          >
            Toutes ({analyses.length})
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setSelectedCategory(cat.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium ${
                selectedCategory === cat.id
                  ? 'bg-[#0D1627] text-white'
                  : 'bg-white text-[#474C5B] hover:bg-[#E8EEF8]'
              }`}
            >
              {cat.name}
            </button>
          ))}

          <select
            value={accessFilter}
            onChange={(e) => setAccessFilter(e.target.value as 'ALL' | 'FREE' | 'PRO')}
            className="px-3 py-1.5 rounded-lg bg-white border border-[#E2E7F0] text-xs font-medium"
            aria-label="Filtrer par accès"
          >
            <option value="ALL">Tous les accès</option>
            <option value="FREE">Accès libre uniquement</option>
            <option value="PRO">Socialeg Pro uniquement</option>
          </select>
        </div>
      </div>

      {/* Articles Grid */}
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filteredAnalyses.map((item) => {
          const cat = categoryById.get(item.categoryId);
          const author = expertById.get(item.expertId);
          return (
            <Link
              key={item.id}
              to={`/analyses/${item.slug}`}
              className="g-card-interactive p-5 flex flex-col justify-between no-underline group"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span
                    className="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-semibold text-white"
                    style={{ backgroundColor: cat?.colorCode || '#2A4DD0' }}
                  >
                    {cat?.name || 'Doctrine'}
                  </span>
                  <ProBadge isPremium={item.isPremium} />
                </div>

                <h2 className="text-base font-semibold text-[#0D1627] group-hover:text-[#2A4DD0] leading-snug mb-2">
                  {item.title}
                </h2>
                <p className="text-xs sm:text-sm text-[#474C5B] line-clamp-3 leading-relaxed mb-4">
                  {item.excerpt}
                </p>
              </div>

              <div className="pt-3 border-t border-[#E2E7F0]/80 flex items-center justify-between text-xs text-[#474C5B]">
                <span className="truncate font-medium text-[#111729]">
                  {author?.fullName || 'Équipe Socialeg'}
                </span>
                <span className="inline-flex items-center gap-1 shrink-0">
                  <Clock className="w-3.5 h-3.5" />
                  {item.readingTimeMinutes} min
                </span>
              </div>
            </Link>
          );
        })}
      </div>

      {filteredAnalyses.length === 0 && (
        <div className="g-card p-10 text-center text-sm text-[#474C5B]">
          Aucune analyse ne correspond à vos filtres actuels.
        </div>
      )}
    </div>
  );
}

export function MagazinesPage() {
  const navigate = useNavigate();
  const { magazines, hasProAccess, downloadOfficialExport } = useApp();
  const [downloadingSlug, setDownloadingSlug] = useState<string | null>(null);
  const [paywallMessage, setPaywallMessage] = useState<string | null>(null);

  const handleDownload = async (slug: string, isPremium: boolean) => {
    setPaywallMessage(null);
    if (isPremium && !hasProAccess) {
      setPaywallMessage(
        'Ce numéro de la Revue Sociale est inclus dans l’abonnement Socialeg Pro. Découvrez nos formules mensuelles et annuelles.'
      );
      return;
    }
    setDownloadingSlug(slug);
    const result = await downloadOfficialExport(
      `/api/v1/export/magazines/${encodeURIComponent(slug)}/pdf`,
      `socialeg-revue-${slug}.pdf`
    );
    setDownloadingSlug(null);
    if (!result.ok) {
      setPaywallMessage(result.error || 'Téléchargement indisponible.');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 page-transition-enter">
      <Breadcrumbs
        items={[
          { label: 'Accueil', to: '/' },
          { label: 'Ressources', to: '/ressources' },
          { label: 'Revues' },
        ]}
      />
      <ResourcesSectionSwitcher active="revues" />

      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-8">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#2A4DD0] mb-2">
            <FileText className="w-3.5 h-3.5" />
            Éditions numériques téléchargeables
          </span>
          <h1 className="text-2xl sm:text-3xl font-semibold text-[#0D1627]">
            Revues &amp; Magazines du droit social
          </h1>
          <p className="text-sm text-[#474C5B] mt-1.5 max-w-2xl">
            Nos dossiers trimestriels, hors-séries CNPS/paie et synthèses jurisprudentielles mis en page au format PDF officiel pour vos archives et comités de direction.
          </p>
        </div>

        <Link
          to="/abonnements"
          className="g-btn-primary inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold no-underline self-start lg:self-auto"
        >
          <Crown className="w-4 h-4 text-[#E9A23B]" />
          {hasProAccess ? 'Votre accès Pro est actif' : 'S’abonner à Socialeg Pro'}
        </Link>
      </div>

      {paywallMessage && (
        <div className="mb-6">
          <PremiumPaywall
            compact
            contentKind="Revue PDF Socialeg Pro"
            title="Téléchargement intégral réservé aux abonnés Socialeg Pro"
            description={paywallMessage}
          />
        </div>
      )}

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {magazines.map((mag) => {
          const isBusy = downloadingSlug === mag.slug;
          const locked = mag.isPremium && !hasProAccess;

          return (
            <div
              key={mag.id}
              className="g-card-elevated overflow-hidden flex flex-col justify-between border border-[#E2E7F0]"
            >
              <div>
                <div className="bg-gradient-to-br from-[#0D1627] via-[#172544] to-[#2A4DD0] p-6 text-white relative">
                  <div className="flex items-center justify-between gap-2 mb-6">
                    <span className="px-2.5 py-0.5 rounded bg-white/15 text-xs font-semibold backdrop-blur-sm">
                      {mag.issueNumber}
                    </span>
                    <ProBadge isPremium={mag.isPremium} />
                  </div>
                  <div className="text-[11px] uppercase tracking-widest text-[#93C5FD] font-semibold mb-1">
                    Revue Sociale Socialeg
                  </div>
                  <h2 className="text-lg font-semibold text-white leading-snug">{mag.title}</h2>
                  <div className="mt-3 text-xs text-white/75 flex items-center gap-3">
                    <span>Parution : {mag.publishedDate}</span>
                    <span>·</span>
                    <span>{mag.downloadCount} téléchargements</span>
                  </div>
                </div>

                <div className="p-5">
                  <p className="text-sm text-[#474C5B] leading-relaxed">{mag.description}</p>
                </div>
              </div>

              <div className="px-5 pb-5 pt-2 flex items-center gap-2">
                <button
                  type="button"
                  disabled={isBusy}
                  onClick={() => handleDownload(mag.slug, mag.isPremium)}
                  className={`flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-xs font-semibold transition ${
                    locked
                      ? 'bg-[#E8EEF8] text-[#2A4DD0] hover:bg-[#D8E3F5]'
                      : 'g-btn-primary'
                  }`}
                >
                  <Download className="w-4 h-4" />
                  <span>
                    {isBusy
                      ? 'Génération du PDF…'
                      : locked
                        ? 'Débloquer avec Socialeg Pro'
                        : 'Télécharger la revue (PDF)'}
                  </span>
                </button>
                {locked && (
                  <button
                    type="button"
                    onClick={() => navigate('/abonnements')}
                    className="px-3 py-2.5 rounded-lg border border-[#E2E7F0] text-xs font-medium text-[#111729] hover:bg-[#F1F4F9]"
                  >
                    Tarifs
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
