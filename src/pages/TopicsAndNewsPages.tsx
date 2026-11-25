import React, { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Bell, Bookmark, BookmarkCheck, Check, Flag } from 'lucide-react';
import { NEWS_ARTICLES, TOPIC_DOSSIERS } from '../data/topicsAndResourcesData';
import { Breadcrumbs, CopyCitationButton, ErrorReportModal } from '../components/LegalBadges';
import { formatFrenchDate } from '../lib/versionDiff';
import { useApp } from '../context/AppContext';
import type { LegalDomain, NewsArticle } from '../types/legal';

const DOMAIN_LABELS: Record<LegalDomain, string> = {
  DROIT_DU_TRAVAIL: 'Droit du travail',
  PREVOYANCE_SOCIALE: 'Prévoyance sociale (CNPS)',
  NORMES_INTERNATIONALES: 'Normes internationales',
  RELATIONS_COLLECTIVES: 'Relations collectives',
  PROTECTION_MALADIE: 'Protection maladie (CMU)',
};

const NEWS_CAT_LABELS: Record<NewsArticle['category'], string> = {
  REFORMES_LEGISLATIVES: 'Réformes législatives',
  DECRETS_ARRETES: 'Décrets & arrêtés',
  JURISPRUDENCE: 'Jurisprudence',
  PROTECTION_SOCIALE: 'Protection sociale',
  RELATIONS_PROFESSIONNELLES: 'Relations professionnelles',
  PUBLICATIONS_ADMINISTRATIVES: 'Publications administratives',
  NORMES_INTERNATIONALES: 'Normes internationales',
};

const STAGE_LABELS: Record<NewsArticle['stage'], { label: string; colorClass: string }> = {
  ANNONCE_REFORME: { label: 'Annonce de réforme', colorClass: 'text-[#66706A]' },
  PROJET_TEXTE: { label: 'Projet de texte', colorClass: 'text-[#3B5368]' },
  TEXTE_ADOPTE: { label: 'Texte adopté', colorClass: 'text-[#8C5A2B]' },
  EN_VIGUEUR: { label: 'En vigueur', colorClass: 'text-[#173F35] font-semibold' },
};

export function TopicsPage() {
  const { slug } = useParams<{ slug?: string }>();
  const { isBookmarked, toggleBookmark } = useApp();
  const [domainFilter, setDomainFilter] = useState<string>('ALL');
  const [errorModalOpen, setErrorModalOpen] = useState(false);

  if (slug) {
    const topic = TOPIC_DOSSIERS.find((t) => t.slug === slug);
    if (!topic) {
      return (
        <div className="max-w-4xl mx-auto px-4 py-12">
          <Breadcrumbs items={[{ label: 'Accueil', to: '/' }, { label: 'Thématiques', to: '/thematiques' }, { label: 'Dossier introuvable' }]} />
          <h1 className="font-serif text-3xl font-semibold text-[#173F35]">Dossier thématique introuvable</h1>
          <Link to="/thematiques" className="inline-block mt-5 text-sm text-[#173F35] hover:underline">
            ← Retour à l’encyclopédie thématique
          </Link>
        </div>
      );
    }

    const bookmarked = isBookmarked(topic.id);

    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Breadcrumbs
          items={[
            { label: 'Accueil', to: '/' },
            { label: 'Thématiques juridiques', to: '/thematiques' },
            { label: topic.title },
          ]}
        />

        <header className="pb-5 border-b border-[#DDE1DC]">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#66706A] mb-2">
            <span className="uppercase tracking-wider font-semibold text-[#173F35]">{DOMAIN_LABELS[topic.domain]}</span>
            <span aria-hidden="true">·</span>
            <span>Dossier encyclopédique Socialeg (synthèse doctrinale non normative)</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">Mis à jour le {formatFrenchDate(topic.updatedAt)}</span>
          </div>
          <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#173F35] leading-tight">{topic.title}</h1>
          <p className="text-base text-[#202522] mt-2 max-w-4xl leading-relaxed">{topic.shortDescription}</p>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mt-8">
          {/* Quick TOC Left */}
          <nav aria-label="Plan du dossier" className="lg:col-span-3">
            <div className="sticky top-32 bg-[#F8F7F2] border border-[#E3E7E2] rounded-2xl shadow-[0_2px_10px_rgba(23,63,53,0.04)] p-4 space-y-2 text-xs">
              <p className="uppercase tracking-[0.12em] font-semibold text-[#173F35] pb-2 border-b border-[#E3E7E2]">
                Plan du dossier
              </p>
              <ul className="space-y-0.5 text-[#202522]">
                <li><a href="#definition" className="block px-2 py-1 -mx-2 rounded-lg hover:bg-white/85 hover:text-[#173F35] hover:no-underline soft-link-press">1. Définition</a></li>
                <li><a href="#cadre" className="block px-2 py-1 -mx-2 rounded-lg hover:bg-white/85 hover:text-[#173F35] hover:no-underline soft-link-press">2. Cadre juridique</a></li>
                <li><a href="#conditions" className="block px-2 py-1 -mx-2 rounded-lg hover:bg-white/85 hover:text-[#173F35] hover:no-underline soft-link-press">3. Conditions d’application</a></li>
                <li><a href="#droits-obligations" className="block px-2 py-1 -mx-2 rounded-lg hover:bg-white/85 hover:text-[#173F35] hover:no-underline soft-link-press">4. Droits & obligations</a></li>
                <li><a href="#procedures" className="block px-2 py-1 -mx-2 rounded-lg hover:bg-white/85 hover:text-[#173F35] hover:no-underline soft-link-press">5. Procédures</a></li>
                <li><a href="#delais" className="block px-2 py-1 -mx-2 rounded-lg hover:bg-white/85 hover:text-[#173F35] hover:no-underline soft-link-press">6. Délais & seuils légaux</a></li>
                <li><a href="#exceptions" className="block px-2 py-1 -mx-2 rounded-lg hover:bg-white/85 hover:text-[#173F35] hover:no-underline soft-link-press">7. Exceptions & cas particuliers</a></li>
                <li><a href="#exemples" className="block px-2 py-1 -mx-2 rounded-lg hover:bg-white/85 hover:text-[#173F35] hover:no-underline soft-link-press">8. Exemples pratiques</a></li>
                <li><a href="#textes-ref" className="block px-2 py-1 -mx-2 rounded-lg hover:bg-white/85 hover:text-[#173F35] hover:no-underline soft-link-press">9. Textes de référence</a></li>
                <li><a href="#faq" className="block px-2 py-1 -mx-2 rounded-lg hover:bg-white/85 hover:text-[#173F35] hover:no-underline soft-link-press">10. Questions fréquentes</a></li>
              </ul>

              <div className="pt-3 mt-3 border-t border-[#DDE1DC] space-y-2">
                <button
                  type="button"
                  onClick={() =>
                    toggleBookmark({
                      id: topic.id,
                      title: topic.title,
                      reference: 'Dossier thématique',
                      path: `/thematiques/${topic.slug}`,
                      type: 'THEMATIQUE',
                    })
                  }
                  className="inline-flex items-center gap-1.5 text-xs text-[#173F35] hover:underline cursor-pointer"
                >
                  {bookmarked ? <BookmarkCheck className="w-3.5 h-3.5" /> : <Bookmark className="w-3.5 h-3.5" />}
                  <span>{bookmarked ? 'Retirer des favoris' : 'Enregistrer en favori'}</span>
                </button>
                <div>
                  <CopyCitationButton
                    label="Copier la référence"
                    citation={`Socialeg, Dossier « ${topic.title} », mis à jour le ${formatFrenchDate(topic.updatedAt)}`}
                  />
                </div>
                <div>
                  <button
                    type="button"
                    onClick={() => setErrorModalOpen(true)}
                    className="inline-flex items-center gap-1.5 text-xs text-[#8B2E2E] hover:underline cursor-pointer"
                  >
                    <Flag className="w-3.5 h-3.5" />
                    <span>Signaler une erreur</span>
                  </button>
                </div>
              </div>
            </div>
          </nav>

          {/* 13-part structured dossier body */}
          <article className="lg:col-span-9 space-y-8 bg-white border border-[#DDE1DC] rounded-sm p-6 sm:p-8">
            <section id="definition">
              <h2 className="font-serif text-2xl font-semibold text-[#173F35] mb-2">1. Définition</h2>
              <p className="text-base text-[#202522] leading-relaxed">{topic.definition}</p>
            </section>

            <section id="cadre" className="pt-6 border-t border-[#DDE1DC]">
              <h2 className="font-serif text-2xl font-semibold text-[#173F35] mb-2">2. Cadre juridique applicable (Côte d’Ivoire)</h2>
              <p className="text-sm text-[#202522] leading-relaxed bg-[#F8F7F2] border border-[#DDE1DC] rounded-sm p-4">
                {topic.legalFramework}
              </p>
            </section>

            <section id="conditions" className="pt-6 border-t border-[#DDE1DC]">
              <h2 className="font-serif text-2xl font-semibold text-[#173F35] mb-3">3. Conditions légales</h2>
              <ul className="list-disc pl-5 space-y-2 text-sm text-[#202522] leading-relaxed">
                {topic.conditions.map((c, i) => (
                  <li key={i}>{c}</li>
                ))}
              </ul>
            </section>

            <section id="droits-obligations" className="pt-6 border-t border-[#DDE1DC]">
              <h2 className="font-serif text-2xl font-semibold text-[#173F35] mb-4">
                4. Droits et obligations respectifs
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="bg-[#F8F7F2] border border-[#DDE1DC] rounded-sm p-4">
                  <h3 className="text-xs uppercase tracking-[0.12em] font-semibold text-[#173F35] mb-2.5">
                    Côté employeurs & RH
                  </h3>
                  <ul className="list-disc pl-4 space-y-1.5 text-sm text-[#202522]">
                    {topic.rightsAndObligations.employers.map((item, idx) => (
                      <li key={idx}>{item}</li>
                    ))}
                  </ul>
                </div>
                <div className="bg-[#F8F7F2] border border-[#DDE1DC] rounded-sm p-4">
                  <h3 className="text-xs uppercase tracking-[0.12em] font-semibold text-[#173F35] mb-2.5">
                    Côté salariés & assurés sociaux
                  </h3>
                  <ul className="list-disc pl-4 space-y-1.5 text-sm text-[#202522]">
                    {topic.rightsAndObligations.workers.map((item, idx) => (
                      <li key={idx}>{item}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </section>

            <section id="procedures" className="pt-6 border-t border-[#DDE1DC]">
              <h2 className="font-serif text-2xl font-semibold text-[#173F35] mb-3">5. Procédures à suivre</h2>
              <ol className="list-decimal pl-5 space-y-2 text-sm text-[#202522] leading-relaxed">
                {topic.procedures.map((p, i) => (
                  <li key={i}>{p}</li>
                ))}
              </ol>
            </section>

            <section id="delais" className="pt-6 border-t border-[#DDE1DC]">
              <h2 className="font-serif text-2xl font-semibold text-[#173F35] mb-3">6. Délais et seuils réglementaires</h2>
              <div className="overflow-x-auto border border-[#DDE1DC] rounded-sm">
                <table className="w-full text-left text-sm border-collapse">
                  <thead>
                    <tr className="bg-[#F8F7F2] border-b border-[#DDE1DC] text-xs uppercase tracking-wider text-[#66706A]">
                      <th className="py-2.5 px-4 font-semibold">Échéance ou seuil</th>
                      <th className="py-2.5 px-4 font-semibold">Durée / valeur légale</th>
                      <th className="py-2.5 px-4 font-semibold">Référence</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#DDE1DC]">
                    {topic.deadlines.map((d, idx) => (
                      <tr key={idx}>
                        <td className="py-2.5 px-4 text-[#202522] font-medium">{d.label}</td>
                        <td className="py-2.5 px-4 text-[#173F35] font-semibold tabular-nums">{d.duration}</td>
                        <td className="py-2.5 px-4 text-xs text-[#66706A]">{d.reference}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            <section id="exceptions" className="pt-6 border-t border-[#DDE1DC]">
              <h2 className="font-serif text-2xl font-semibold text-[#173F35] mb-3">7. Exceptions et points de vigilance</h2>
              <ul className="list-disc pl-5 space-y-2 text-sm text-[#202522] leading-relaxed">
                {topic.exceptions.map((ex, idx) => (
                  <li key={idx}>{ex}</li>
                ))}
              </ul>
            </section>

            <section id="exemples" className="pt-6 border-t border-[#DDE1DC]">
              <h2 className="font-serif text-2xl font-semibold text-[#173F35] mb-3">
                8. Exemples pratiques (illustrations pédagogiques)
              </h2>
              <p className="text-xs text-[#66706A] mb-3">
                Les cas ci-dessous sont des illustrations éditoriales distinctes du texte de loi et ne constituent pas un conseil juridique individualisé.
              </p>
              <div className="space-y-4">
                {topic.practicalExamples.map((ex, idx) => (
                  <div key={idx} className="border-l-2 border-[#B67D42] bg-[#F8F7F2] px-4 py-3.5 rounded-r-sm">
                    <h3 className="font-semibold text-sm text-[#173F35]">{ex.title}</h3>
                    <p className="text-sm text-[#202522] mt-1.5">
                      <span className="font-medium">Situation :</span> {ex.scenario}
                    </p>
                    <p className="text-sm text-[#202522] mt-1.5">
                      <span className="font-medium">Application du droit ivoirien :</span> {ex.application}
                    </p>
                  </div>
                ))}
              </div>
            </section>

            <section id="textes-ref" className="pt-6 border-t border-[#DDE1DC]">
              <h2 className="font-serif text-2xl font-semibold text-[#173F35] mb-3">
                9. Textes de référence et jurisprudence liée
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h3 className="text-xs uppercase tracking-[0.12em] font-semibold text-[#66706A] mb-2">
                    Articles et textes normatifs
                  </h3>
                  <ul className="space-y-2 text-sm">
                    {topic.referenceTexts.map((r) => (
                      <li key={r.path}>
                        <Link to={r.path} className="text-[#173F35] hover:underline font-medium">
                          {r.label} →
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h3 className="text-xs uppercase tracking-[0.12em] font-semibold text-[#66706A] mb-2">
                    Notices jurisprudentielles liées
                  </h3>
                  {topic.relevantJurisprudence.length > 0 ? (
                    <ul className="space-y-2 text-sm">
                      {topic.relevantJurisprudence.map((j) => (
                        <li key={j.path}>
                          <Link to={j.path} className="text-[#173F35] hover:underline font-medium">
                            {j.label} →
                          </Link>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-xs text-[#66706A]">
                      Aucune notice contentieuse rattachée pour le moment.{' '}
                      <Link to="/jurisprudence" className="text-[#173F35] hover:underline">
                        Voir la rubrique Jurisprudence
                      </Link>
                    </p>
                  )}
                </div>
              </div>
            </section>

            <section id="faq" className="pt-6 border-t border-[#DDE1DC]">
              <h2 className="font-serif text-2xl font-semibold text-[#173F35] mb-3">10. Questions fréquentes</h2>
              <dl className="divide-y divide-[#DDE1DC] border-t border-b border-[#DDE1DC]">
                {topic.faq.map((item, idx) => (
                  <div key={idx} className="py-3.5">
                    <dt className="font-semibold text-sm text-[#202522]">{item.question}</dt>
                    <dd className="text-sm text-[#66706A] mt-1.5 leading-relaxed">{item.answer}</dd>
                  </div>
                ))}
              </dl>
            </section>

            <footer className="pt-6 border-t border-[#DDE1DC] text-xs text-[#66706A] flex flex-wrap items-center justify-between gap-2">
              <span>
                Rédaction : {topic.author} · Validation : {topic.editorialValidator}
              </span>
              <span className="tabular-nums">Dernière mise à jour : {formatFrenchDate(topic.updatedAt)}</span>
            </footer>
          </article>
        </div>

        <ErrorReportModal
          isOpen={errorModalOpen}
          onClose={() => setErrorModalOpen(false)}
          documentRef={`Dossier thématique — ${topic.title}`}
          documentPath={`/thematiques/${topic.slug}`}
        />
      </div>
    );
  }

  const filtered = useMemo(() => {
    return TOPIC_DOSSIERS.filter((t) => domainFilter === 'ALL' || t.domain === domainFilter);
  }, [domainFilter]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <Breadcrumbs items={[{ label: 'Accueil', to: '/' }, { label: 'Thématiques juridiques' }]} />

      <header className="pb-6 border-b border-[#DDE1DC]">
        <p className="text-xs uppercase tracking-[0.12em] text-[#66706A] font-medium mb-2">
          Encyclopédie du droit social ivoirien
        </p>
        <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#173F35]">
          Dossiers thématiques structurés
        </h1>
        <p className="text-base text-[#202522] mt-2 max-w-3xl leading-relaxed">
          Synthèses éditoriales complètes adossées aux articles du Code du travail, du Code de prévoyance sociale et des conventions collectives de Côte d’Ivoire.
        </p>
      </header>

      <div className="mt-6 flex flex-wrap items-center gap-2 border-b border-[#DDE1DC] pb-4" role="group" aria-label="Filtrer par domaine">
        {[
          { key: 'ALL', label: 'Tous les dossiers' },
          { key: 'DROIT_DU_TRAVAIL', label: 'Droit du travail' },
          { key: 'PREVOYANCE_SOCIALE', label: 'Prévoyance sociale (CNPS)' },
          { key: 'RELATIONS_COLLECTIVES', label: 'Relations collectives' },
        ].map((item) => (
          <button
            key={item.key}
            type="button"
            onClick={() => setDomainFilter(item.key)}
            className={`px-3.5 py-1.5 text-sm rounded-sm border cursor-pointer ${
              domainFilter === item.key
                ? 'bg-[#173F35] text-white border-[#173F35] font-medium'
                : 'bg-white text-[#202522] border-[#DDE1DC] hover:bg-[#F8F7F2]'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
        {filtered.map((topic) => (
          <article key={topic.id} className="bg-white border border-[#DDE1DC] rounded-sm p-6 flex flex-col justify-between">
            <div>
              <p className="text-xs uppercase tracking-wider font-semibold text-[#173F35] mb-1.5">
                {DOMAIN_LABELS[topic.domain]}
              </p>
              <h2 className="font-serif text-xl font-semibold text-[#173F35]">
                <Link to={`/thematiques/${topic.slug}`} className="hover:underline">
                  {topic.title}
                </Link>
              </h2>
              <p className="text-sm text-[#202522] mt-2 leading-relaxed">{topic.shortDescription}</p>
            </div>
            <div className="mt-4 pt-3 border-t border-[#DDE1DC] flex items-center justify-between text-xs text-[#66706A]">
              <span className="tabular-nums">Mis à jour le {formatFrenchDate(topic.updatedAt)}</span>
              <Link to={`/thematiques/${topic.slug}`} className="text-[#173F35] font-medium hover:underline">
                Ouvrir le dossier →
              </Link>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}

export function NewsPage() {
  const { slug } = useParams<{ slug?: string }>();
  const { addAlert } = useApp();
  const [catFilter, setCatFilter] = useState<string>('ALL');
  const [alertSubscribed, setAlertSubscribed] = useState<string | null>(null);

  const handleSubscribe = async (topicLabel: string) => {
    await addAlert(topicLabel, 'HEBDOMADAIRE');
    setAlertSubscribed(topicLabel);
    window.setTimeout(() => setAlertSubscribed(null), 3500);
  };

  if (slug) {
    const article = NEWS_ARTICLES.find((a) => a.slug === slug);
    if (!article) {
      return (
        <div className="max-w-4xl mx-auto px-4 py-12">
          <Breadcrumbs items={[{ label: 'Accueil', to: '/' }, { label: 'Actualités juridiques', to: '/actualites' }, { label: 'Article introuvable' }]} />
          <h1 className="font-serif text-3xl font-semibold text-[#173F35]">Actualité juridique introuvable</h1>
          <Link to="/actualites" className="inline-block mt-5 text-sm text-[#173F35] hover:underline">
            ← Retour aux actualités juridiques
          </Link>
        </div>
      );
    }

    const stageMeta = STAGE_LABELS[article.stage];

    return (
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Breadcrumbs
          items={[
            { label: 'Accueil', to: '/' },
            { label: 'Actualités juridiques', to: '/actualites' },
            { label: NEWS_CAT_LABELS[article.category] },
          ]}
        />

        <article className="bg-white border border-[#DDE1DC] rounded-sm p-6 sm:p-10">
          <header className="pb-6 border-b border-[#DDE1DC]">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#66706A] mb-2">
              <span className="uppercase tracking-wider font-semibold text-[#173F35]">
                {NEWS_CAT_LABELS[article.category]}
              </span>
              <span aria-hidden="true">·</span>
              <span className={stageMeta.colorClass}>Stade juridique : {stageMeta.label}</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">Publié le {formatFrenchDate(article.publishedAt)}</span>
            </div>
            <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#173F35] leading-tight">
              {article.title}
            </h1>
            <p className="text-sm text-[#66706A] mt-3">
              Source primaire : {article.source} ({article.sourceRef})
            </p>
          </header>

          <p className="text-base font-medium text-[#202522] mt-6 leading-relaxed bg-[#F8F7F2] border border-[#DDE1DC] p-4 rounded-sm">
            {article.summary}
          </p>

          <div className="legal-prose mt-6 space-y-4">
            {article.body.map((para, idx) => (
              <p key={idx} className="text-[#202522]">
                {para}
              </p>
            ))}
          </div>

          <section className="mt-8 pt-6 border-t border-[#DDE1DC]">
            <h2 className="text-xs uppercase tracking-[0.12em] font-semibold text-[#173F35] mb-3">
              Textes et dossiers associés
            </h2>
            <ul className="space-y-2 text-sm">
              {article.relatedLinks.map((rl) => (
                <li key={rl.path}>
                  <Link to={rl.path} className="text-[#173F35] hover:underline font-medium">
                    {rl.label} →
                  </Link>
                </li>
              ))}
            </ul>
          </section>

          <div className="mt-8 pt-6 border-t border-[#DDE1DC] flex flex-wrap items-center justify-between gap-4">
            <button
              type="button"
              onClick={() => handleSubscribe(`Veille — ${NEWS_CAT_LABELS[article.category]}`)}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium bg-[#173F35] text-white rounded-sm hover:bg-[#315B4C] cursor-pointer"
            >
              {alertSubscribed ? <Check className="w-4 h-4" /> : <Bell className="w-4 h-4" />}
              <span>
                {alertSubscribed
                  ? 'Alerte enregistrée dans votre espace personnel'
                  : `Suivre cette rubrique (${NEWS_CAT_LABELS[article.category]})`}
              </span>
            </button>
            <Link to="/actualites" className="text-sm text-[#173F35] hover:underline">
              ← Toutes les actualités
            </Link>
          </div>
        </article>
      </div>
    );
  }

  const filtered = useMemo(() => {
    return NEWS_ARTICLES.filter((a) => catFilter === 'ALL' || a.category === catFilter);
  }, [catFilter]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <Breadcrumbs items={[{ label: 'Accueil', to: '/' }, { label: 'Actualités et veille juridique' }]} />

      <header className="pb-6 border-b border-[#DDE1DC] flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.12em] text-[#66706A] font-medium mb-2">
            Veille réglementaire vérifiée — Côte d’Ivoire
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#173F35]">
            Actualités du droit social ivoirien
          </h1>
          <p className="text-base text-[#202522] mt-2 max-w-3xl leading-relaxed">
            Suivi sourcé des décrets, réformes de prévoyance sociale, campagnes déclaratives CNPS/CMU et engagements OIT, avec distinction systématique entre annonce, projet, adoption et entrée en vigueur.
          </p>
        </div>
        <button
          type="button"
          onClick={() => handleSubscribe('Veille générale — Droit social de Côte d’Ivoire')}
          className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium bg-[#173F35] text-white rounded-sm hover:bg-[#315B4C] shrink-0 cursor-pointer"
        >
          {alertSubscribed ? <Check className="w-4 h-4" /> : <Bell className="w-4 h-4" />}
          <span>{alertSubscribed ? 'Alerte activée' : 'Créer une alerte veille'}</span>
        </button>
      </header>

      <div className="mt-6 flex flex-wrap items-center gap-2 pb-4 border-b border-[#DDE1DC]">
        <button
          type="button"
          onClick={() => setCatFilter('ALL')}
          className={`px-3 py-1.5 text-xs rounded-sm border cursor-pointer ${
            catFilter === 'ALL' ? 'bg-[#173F35] text-white border-[#173F35] font-medium' : 'bg-white border-[#DDE1DC] text-[#202522]'
          }`}
        >
          Toutes les rubriques
        </button>
        {(['DECRETS_ARRETES', 'PROTECTION_SOCIALE', 'PUBLICATIONS_ADMINISTRATIVES', 'NORMES_INTERNATIONALES'] as const).map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setCatFilter(cat)}
            className={`px-3 py-1.5 text-xs rounded-sm border cursor-pointer ${
              catFilter === cat ? 'bg-[#173F35] text-white border-[#173F35] font-medium' : 'bg-white border-[#DDE1DC] text-[#202522]'
            }`}
          >
            {NEWS_CAT_LABELS[cat]}
          </button>
        ))}
      </div>

      <ul className="divide-y divide-[#DDE1DC] border-b border-[#DDE1DC]">
        {filtered.map((item) => {
          const st = STAGE_LABELS[item.stage];
          return (
            <li key={item.id} className="py-6">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#66706A] mb-1.5">
                <span className="uppercase tracking-wider font-semibold text-[#173F35]">
                  {NEWS_CAT_LABELS[item.category]}
                </span>
                <span aria-hidden="true">·</span>
                <span className={st.colorClass}>{st.label}</span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">{formatFrenchDate(item.publishedAt)}</span>
                <span aria-hidden="true">·</span>
                <span>Source : {item.source}</span>
              </div>
              <h2 className="font-serif text-xl font-semibold text-[#173F35]">
                <Link to={`/actualites/${item.slug}`} className="hover:underline">
                  {item.title}
                </Link>
              </h2>
              <p className="text-sm text-[#202522] mt-2 leading-relaxed max-w-4xl">{item.summary}</p>
              <Link
                to={`/actualites/${item.slug}`}
                className="inline-block mt-2.5 text-xs font-medium text-[#173F35] hover:underline"
              >
                Lire l’analyse complète →
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
