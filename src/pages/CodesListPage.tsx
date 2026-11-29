import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { formatFrenchDate } from '../lib/versionDiff';
import { Breadcrumbs, ConsolidationNotice, LegalStatusText } from '../components/LegalBadges';

export function CodesListPage() {
  const { codes } = useApp();
  return (
    <div className="max-w-[1160px] mx-auto px-4 sm:px-6 py-8">
      <Breadcrumbs items={[{ label: 'Accueil', to: '/' }, { label: 'Bibliothèque des codes' }]} />

      <header className="pb-6 border-b border-border">
        <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-foreground">
          Bibliothèque des codes juridiques
        </h1>
        <p className="text-sm sm:text-base text-muted-foreground mt-2 max-w-3xl leading-relaxed">
          Consultez les codes fondamentaux du droit social de la République de Côte d’Ivoire dans leur structure hiérarchique réelle, avec historique des versions, comparaison côte à côte et traçabilité des sources officielles.
        </p>
      </header>

      <div className="space-y-6 mt-7">
        {codes.map((code) => (
          <article key={code.id} className="g-card p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-8">
              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-muted-foreground tabular-nums">
                <span className="font-mono font-medium text-primary">{code.reference}</span>
                <span aria-hidden="true">·</span>
                <LegalStatusText status={code.status} />
                <span aria-hidden="true">·</span>
                <span>Vérifié le {formatFrenchDate(code.lastVerifiedAt)}</span>
              </div>

              <h2 className="font-serif text-2xl sm:text-[28px] font-semibold text-foreground mt-2">
                <Link to={`/codes/${code.slug}`} className="hover:text-primary hover:underline">
                  {code.title}
                </Link>
              </h2>
              <p className="text-xs text-muted-foreground mt-1">{code.officialTitle}</p>

              <p className="text-sm text-foreground leading-relaxed mt-4">{code.description}</p>

              <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-muted-foreground">
                <span>Source : <strong className="font-medium text-foreground">{code.officialSource}</strong></span>
                <ConsolidationNotice type={code.consolidationType} />
              </div>

              <div className="mt-5 flex flex-wrap items-center gap-2.5">
                <Link
                  to={`/codes/${code.slug}`}
                  className="g-btn-primary inline-flex items-center gap-2 px-4 py-2 text-sm font-medium hover:no-underline"
                >
                  <BookOpen className="w-4 h-4" aria-hidden="true" />
                  <span>Consulter le code ({code.articles.length} articles)</span>
                </Link>
                <Link
                  to={`/codes/${code.slug}?vue=versions`}
                  className="g-btn-tonal inline-flex items-center px-4 py-2 text-sm font-medium hover:text-primary hover:no-underline"
                >
                  Chronologie & versions
                </Link>
                <Link
                  to={`/codes/${code.slug}?vue=comparer`}
                  className="g-btn-tonal inline-flex items-center px-4 py-2 text-sm font-medium hover:text-primary hover:no-underline"
                >
                  Comparer les versions
                </Link>
              </div>
            </div>

            <div className="lg:col-span-4 bg-surface rounded-xl p-5">
              <h3 className="font-sans text-xs uppercase tracking-[0.1em] font-semibold text-muted-foreground pb-2.5 border-b border-border">
                Structure du code
              </h3>
              <ul className="mt-3 space-y-1 text-sm">
                {code.hierarchy.map((node) => {
                  const firstArticle = node.children?.[0]?.articleIds?.[0] || code.articles[0]?.id;
                  return (
                    <li key={node.id}>
                      <Link
                        to={`/codes/${code.slug}/articles/${firstArticle}`}
                        className="g-row group flex items-start justify-between gap-2 px-2.5 py-2 -mx-2 text-foreground hover:text-primary hover:no-underline"
                      >
                        <span>
                          <span className="font-semibold">{node.label}</span> — {node.title}
                        </span>
                        <ArrowRight className="w-3.5 h-3.5 mt-1 shrink-0 text-primary group-hover:translate-x-0.5 transition-transform" aria-hidden="true" />
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
