import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import type { NewsArticle } from '../types/legal';
import { useApp } from '../context/AppContext';
import { formatFrenchDate } from '../lib/versionDiff';
import { getNewsEditorialImage } from '../lib/editorialMedia';

const NEWS_STAGE_LABELS: Record<string, string> = {
  ANNONCE_REFORME: 'Réforme annoncée',
  PROJET_TEXTE: 'Projet de texte',
  TEXTE_ADOPTE: 'Texte adopté',
  EN_VIGUEUR: 'En vigueur',
};

const NEWS_CATEGORY_LABELS: Record<string, string> = {
  REFORME_LEGISLATIVE: 'Réforme législative',
  PROTECTION_SOCIALE: 'Protection sociale',
  DROIT_DU_TRAVAIL: 'Droit du travail',
  PUBLICATIONS_ADMINISTRATIVES: 'Veille administrative',
  JURISPRUDENCE: 'Jurisprudence',
  NORMES_INTERNATIONALES: 'Normes OIT',
  DIALOGUE_SOCIAL: 'Dialogue social',
};

interface HeroNewsCarouselProps {
  news: NewsArticle[];
}

export function HeroNewsCarousel({ news }: HeroNewsCarouselProps) {
  const { editorialMedia } = useApp();
  const featured = useMemo(() => {
    const sorted = [...news].sort((a, b) => (b.publishedAt || '').localeCompare(a.publishedAt || ''));
    return sorted.slice(0, 5);
  }, [news]);

  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (featured.length <= 1 || paused) return;
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % featured.length);
    }, 5500);
    return () => window.clearInterval(timer);
  }, [featured.length, paused]);

  useEffect(() => {
    if (activeIndex >= featured.length && featured.length > 0) {
      setActiveIndex(0);
    }
  }, [activeIndex, featured.length]);

  if (featured.length === 0) {
    return (
      <div className="w-full h-full min-h-[250px] bg-surface border border-border rounded-2xl p-5 flex flex-col justify-between">
        <div>
          <p className="text-xs font-medium text-brand-blue">Veille juridique · Côte d’Ivoire</p>
          <p className="font-serif text-lg font-semibold text-foreground mt-2">
            Actualités du droit social
          </p>
          <p className="text-xs text-muted-foreground mt-1.5 leading-relaxed">
            Suivez les réformes du Code du travail, les décrets d’application et les obligations IPS-CNPS / CMU vérifiées par la rédaction.
          </p>
        </div>
        <Link
          to="/actualites"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-brand-blue hover:underline mt-4"
        >
          <span>Accéder à l’actualité</span>
          <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
        </Link>
      </div>
    );
  }

  const current = featured[activeIndex] || featured[0];
  const imageSrc = getNewsEditorialImage(current.category, activeIndex, editorialMedia);
  const imageFailed = Boolean(failedImages[current.id]);
  const stageLabel = NEWS_STAGE_LABELS[current.stage] || current.stage;
  const categoryLabel = NEWS_CATEGORY_LABELS[current.category] || 'Actualité sociale';

  const handlePrev = () => {
    setActiveIndex((prev) => (prev - 1 + featured.length) % featured.length);
  };

  const handleNext = () => {
    setActiveIndex((prev) => (prev + 1) % featured.length);
  };

  return (
    <aside
      aria-label="Actualités pertinentes à la une"
      aria-roledescription="carrousel"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      className="w-full h-full flex flex-col justify-between bg-surface border border-border rounded-2xl overflow-hidden shadow-none"
    >
      {/* Top Visual Banner with Measured Scrim */}
      <div className="relative h-[126px] shrink-0 overflow-hidden bg-primary">
        {!imageFailed ? (
          <img
            key={`img-${current.id}`}
            src={imageSrc}
            alt={current.title}
            referrerPolicy="no-referrer"
            onError={() => setFailedImages((prev) => ({ ...prev, [current.id]: true }))}
            className="w-full h-full object-cover transition-transform duration-500 scale-[1.01]"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-[#0B0D12] via-[#1D222C] to-[#2A4DD0]" />
        )}
        <div
          className="absolute inset-0 bg-gradient-to-t from-[#0B0D12]/88 via-[#0B0D12]/35 to-[#0B0D12]/20"
          aria-hidden="true"
        />

        {/* Top bar: Kicker + Prev/Next controls */}
        <div className="absolute top-3 left-3.5 right-3 flex items-center justify-between gap-2">
          <span className="text-[11px] font-medium text-white/95 tracking-wide tabular-nums">
            À la une · {String(activeIndex + 1).padStart(2, '0')} / {String(featured.length).padStart(2, '0')}
          </span>
          {featured.length > 1 && (
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={handlePrev}
                aria-label="Actualité précédente"
                className="w-7 h-7 rounded-full bg-white/15 hover:bg-white/28 text-white inline-flex items-center justify-center backdrop-blur-xs cursor-pointer transition-colors"
              >
                <ChevronLeft className="w-4 h-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={handleNext}
                aria-label="Actualité suivante"
                className="w-7 h-7 rounded-full bg-white/15 hover:bg-white/28 text-white inline-flex items-center justify-center backdrop-blur-xs cursor-pointer transition-colors"
              >
                <ChevronRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          )}
        </div>

        {/* Bottom overlay metadata */}
        <div className="absolute bottom-2.5 left-3.5 right-3.5 flex items-center gap-2 text-[11px] text-white/90 tabular-nums truncate">
          <time dateTime={current.publishedAt}>{formatFrenchDate(current.publishedAt)}</time>
          <span aria-hidden="true" className="text-white/50">·</span>
          <span className="truncate">{current.source}</span>
        </div>
      </div>

      {/* Informative Slide Content */}
      <div key={current.id} className="panel-fade-enter px-4 py-3.5 flex-1 flex flex-col justify-between">
        <div>
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <span className="font-medium text-brand-blue">{categoryLabel}</span>
            <span aria-hidden="true">·</span>
            <span className="text-status-success font-medium">{stageLabel}</span>
          </div>

          <h2 className="font-serif text-[16px] leading-snug font-semibold text-foreground mt-1.5 line-clamp-2">
            <Link
              to={`/actualites/${current.slug}`}
              className="hover:text-brand-blue hover:underline"
            >
              {current.title}
            </Link>
          </h2>

          <p className="text-xs text-muted-foreground leading-relaxed mt-1.5 line-clamp-2">
            {current.summary}
          </p>
        </div>
      </div>

      {/* Soft Hairline Footer Rail: Progress Indicators + Action */}
      <div className="px-4 py-2.5 border-t border-border-subtle flex items-center justify-between gap-3">
        <div className="flex items-center gap-1.5" role="tablist" aria-label="Sélectionner une actualité">
          {featured.map((item, idx) => {
            const isCurrent = idx === activeIndex;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={isCurrent}
                aria-label={`Afficher l’actualité ${idx + 1} : ${item.title}`}
                onClick={() => setActiveIndex(idx)}
                className={`h-1.5 rounded-full transition-all cursor-pointer ${
                  isCurrent
                    ? 'w-6 bg-brand-blue'
                    : 'w-2 bg-border hover:bg-muted-foreground/50'
                }`}
              />
            );
          })}
        </div>

        <Link
          to={`/actualites/${current.slug}`}
          className="inline-flex items-center gap-1 text-xs font-medium text-brand-blue hover:underline whitespace-nowrap shrink-0"
        >
          <span>Lire</span>
          <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
        </Link>
      </div>
    </aside>
  );
}
