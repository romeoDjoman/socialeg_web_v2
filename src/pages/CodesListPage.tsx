import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen } from 'lucide-react';
import { LEGAL_CODES } from '../data/codesData';
import { formatFrenchDate } from '../lib/versionDiff';
import { Breadcrumbs, ConsolidationNotice, LegalStatusText } from '../components/LegalBadges';

export function CodesListPage() {
  return (
    <div className="max-w-[1160px] mx-auto px-4 sm:px-6 py-8">
      <Breadcrumbs items={[{ label: 'Accueil', to: '/' }, { label: 'Bibliothèque des codes' }]} />

      <div className="pb-6 border-b border-[#202522]">
        <h1 className="font-serif text-3xl sm:text-4xl font-medium text-[#173F35]">
          Bibliothèque des codes juridiques
        </h1>
        <p className="text-sm sm:text-base text-[#66706A] mt-2 max-w-3xl">
          Consultez les codes fondamentaux du droit social de la République de Côte d’Ivoire dans leur structure hiérarchique réelle, avec historique des versions, comparaison côte à côte et traçabilité des sources officielles.
        </p>
      </div>

      <div className="divide-y divide-[#DDE1DC] mt-2">
        {LEGAL_CODES.map((code) => (
          <article key={code.id} className="py-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-8">
              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#66706A] tabular-nums">
                <span className="font-mono text-[#202522]">{code.reference}</span>
                <span aria-hidden="true">·</span>
                <LegalStatusText status={code.status} />
                <span aria-hidden="true">·</span>
                <span>Vérifié le {formatFrenchDate(code.lastVerifiedAt)}</span>
              </div>

              <h2 className="font-serif text-2xl sm:text-[28px] font-medium text-[#202522] mt-2">
                <Link to={`/codes/${code.slug}`} className="hover:text-[#173F35] hover:underline">
                  {code.title}
                </Link>
              </h2>
              <p className="text-xs text-[#66706A] mt-1">{code.officialTitle}</p>
              <p className="text-sm text-[#202522] leading-relaxed mt-3">{code.description}</p>

              <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-[#66706A]">
                <span>Source : <strong className="font-medium text-[#202522]">{code.officialSource}</strong></span>
                <ConsolidationNotice type={code.consolidationType} />
              </div>

              <div className="mt-5 flex flex-wrap items-center gap-4">
                <Link
                  to={`/codes/${code.slug}`}
                  className="inline-flex items-center gap-2 px-4 py-2 bg-[#173F35] text-white text-sm font-medium rounded-sm hover:bg-[#315B4C] transition-colors"
                >
                  <BookOpen className="w-4 h-4" aria-hidden="true" />
                  <span>Consulter le code ({code.articles.length} articles consolidés)</span>
                </Link>
                <Link
                  to={`/codes/${code.slug}?vue=versions`}
                  className="text-sm text-[#173F35] font-medium hover:underline"
                >
                  Chronologie & versions
                </Link>
                <Link
                  to={`/codes/${code.slug}?vue=comparer`}
                  className="text-sm text-[#173F35] font-medium hover:underline"
                >
                  Comparer les versions
                </Link>
              </div>
            </div>

            <div className="lg:col-span-4 bg-[#F8F7F2] border border-[#DDE1DC] rounded-sm p-5">
              <h3 className="font-sans text-xs font-semibold uppercase tracking-wider text-[#173F35] pb-2 border-b border-[#DDE1DC]">
                Structure du code
              </h3>
              <ul className="mt-3 space-y-2 text-sm">
                {code.hierarchy.map((node) => {
                  const firstArticle = node.children?.[0]?.articleIds?.[0] || code.articles[0]?.id;
                  return (
                    <li key={node.id}>
                      <Link
                        to={`/codes/${code.slug}/articles/${firstArticle}`}
                        className="group flex items-start justify-between gap-2 text-[#202522] hover:text-[#173F35]"
                      >
                        <span>
                          <span className="font-semibold">{node.label}</span> — {node.title}
                        </span>
                        <ArrowRight className="w-3.5 h-3.5 mt-1 shrink-0 text-[#66706A] group-hover:text-[#173F35]" aria-hidden="true" />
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
