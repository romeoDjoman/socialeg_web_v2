import React, { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Bell, BookMarked, Bookmark, BookmarkCheck, Check, Flag, Newspaper } from 'lucide-react';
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
  ANNONCE_REFORME: { label: 'Annonce de réforme', colorClass: 'text-muted-foreground' },
  PROJET_TEXTE: { label: 'Projet de texte', colorClass: 'text-status-info' },
  TEXTE_ADOPTE: { label: 'Texte adopté', colorClass: 'text-status-warning' },
  EN_VIGUEUR: { label: 'En vigueur', colorClass: 'text-primary font-semibold' },
};

export function TopicsPage() {
  const { slug } = useParams<{ slug?: string }>();
  const { topics, isBookmarked, toggleBookmark } = useApp();
  const [domainFilter, setDomainFilter] = useState<string>('ALL');
  const [errorModalOpen, setErrorModalOpen] = useState(false);

  if (slug) {
    const topic = topics.find((t) => t.slug === slug);
    if (!topic) {
      return (
        <div className="max-w-4xl mx-auto px-4 py-12">
          <Breadcrumbs items={[{ label: 'Accueil', to: '/' }, { label: 'Thématiques', to: '/thematiques' }, { label: 'Dossier introuvable' }]} />
          <h1 className="font-serif text-3xl font-semibold text-foreground">Dossier thématique introuvable</h1>
          <Link to="/thematiques" className="inline-block mt-5 text-sm text-primary hover:underline">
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

        <header className="pb-5 border-b border-border">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground mb-2">
            <span className="uppercase tracking-wider font-semibold text-primary">{DOMAIN_LABELS[topic.domain]}</span>
            <span aria-hidden="true">·</span>
            <span>Dossier encyclopédique Socialeg (synthèse doctrinale non normative)</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">Mis à jour le {formatFrenchDate(topic.updatedAt)}</span>
          </div>
          <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-foreground leading-tight">{topic.title}</h1>
          <p className="text-base text-foreground mt-2 max-w-4xl leading-relaxed">{topic.shortDescription}</p>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mt-8">
          {/* Quick TOC Left */}
          <nav aria-label="Plan du dossier" className="lg:col-span-3">
            <div className="sticky top-32 g-card p-4 space-y-2 text-xs">
              <p className="uppercase tracking-[0.12em] font-semibold text-foreground pb-2 border-b border-border">
                Plan du dossier
              </p>
              <ul className="space-y-0.5 text-foreground">
                <li><a href="#definition" className="block px-2 py-1 -mx-2 rounded-lg hover:bg-primary-subtle-hover hover:text-primary hover:no-underline">1. Définition</a></li>
                <li><a href="#cadre" className="block px-2 py-1 -mx-2 rounded-lg hover:bg-primary-subtle-hover hover:text-primary hover:no-underline">2. Cadre juridique</a></li>
                <li><a href="#conditions" className="block px-2 py-1 -mx-2 rounded-lg hover:bg-primary-subtle-hover hover:text-primary hover:no-underline">3. Conditions d’application</a></li>
                <li><a href="#droits-obligations" className="block px-2 py-1 -mx-2 rounded-lg hover:bg-primary-subtle-hover hover:text-primary hover:no-underline">4. Droits & obligations</a></li>
                <li><a href="#procedures" className="block px-2 py-1 -mx-2 rounded-lg hover:bg-primary-subtle-hover hover:text-primary hover:no-underline">5. Procédures</a></li>
                <li><a href="#delais" className="block px-2 py-1 -mx-2 rounded-lg hover:bg-primary-subtle-hover hover:text-primary hover:no-underline">6. Délais & seuils légaux</a></li>
                <li><a href="#exceptions" className="block px-2 py-1 -mx-2 rounded-lg hover:bg-primary-subtle-hover hover:text-primary hover:no-underline">7. Exceptions & cas particuliers</a></li>
                <li><a href="#exemples" className="block px-2 py-1 -mx-2 rounded-lg hover:bg-primary-subtle-hover hover:text-primary hover:no-underline">8. Exemples pratiques</a></li>
                <li><a href="#textes-ref" className="block px-2 py-1 -mx-2 rounded-lg hover:bg-primary-subtle-hover hover:text-primary hover:no-underline">9. Textes de référence</a></li>
                <li><a href="#faq" className="block px-2 py-1 -mx-2 rounded-lg hover:bg-primary-subtle-hover hover:text-primary hover:no-underline">10. Questions fréquentes</a></li>
              </ul>

              <div className="pt-3 mt-3 border-t border-border space-y-2">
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
                  className="inline-flex items-center gap-1.5 text-xs text-primary hover:text-foreground hover:underline cursor-pointer"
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
                    className="inline-flex items-center gap-1.5 text-xs text-status-danger hover:underline cursor-pointer"
                  >
                    <Flag className="w-3.5 h-3.5" />
                    <span>Signaler une erreur</span>
                  </button>
                </div>
              </div>
            </div>
          </nav>

          {/* 13-part structured dossier body */}
          <article className="lg:col-span-9 space-y-8 g-card-elevated p-6 sm:p-8">
            <section id="definition">
              <h2 className="font-serif text-2xl font-semibold text-foreground mb-2">1. Définition</h2>
              <p className="text-base text-foreground leading-relaxed">{topic.definition}</p>
            </section>

            <section id="cadre" className="pt-6 border-t border-border">
              <h2 className="font-serif text-2xl font-semibold text-foreground mb-2">2. Cadre juridique applicable (Côte d’Ivoire)</h2>
              <p className="text-sm text-foreground leading-relaxed g-card p-4">
                {topic.legalFramework}
              </p>
            </section>

            <section id="conditions" className="pt-6 border-t border-border">
              <h2 className="font-serif text-2xl font-semibold text-foreground mb-3">3. Conditions légales</h2>
              <ul className="list-disc pl-5 space-y-2 text-sm text-foreground leading-relaxed">
                {topic.conditions.map((c, i) => (
                  <li key={i}>{c}</li>
                ))}
              </ul>
            </section>

            <section id="droits-obligations" className="pt-6 border-t border-border">
              <h2 className="font-serif text-2xl font-semibold text-foreground mb-4">
                4. Droits et obligations respectifs
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="g-card p-4">
                  <h3 className="text-xs uppercase tracking-[0.12em] font-semibold text-foreground mb-2.5">
                    Côté employeurs & RH
                  </h3>
                  <ul className="list-disc pl-4 space-y-1.5 text-sm text-foreground">
                    {topic.rightsAndObligations.employers.map((item, idx) => (
                      <li key={idx}>{item}</li>
                    ))}
                  </ul>
                </div>
                <div className="g-card p-4">
                  <h3 className="text-xs uppercase tracking-[0.12em] font-semibold text-foreground mb-2.5">
                    Côté salariés & assurés sociaux
                  </h3>
                  <ul className="list-disc pl-4 space-y-1.5 text-sm text-foreground">
                    {topic.rightsAndObligations.workers.map((item, idx) => (
                      <li key={idx}>{item}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </section>

            <section id="procedures" className="pt-6 border-t border-border">
              <h2 className="font-serif text-2xl font-semibold text-foreground mb-3">5. Procédures à suivre</h2>
              <ol className="list-decimal pl-5 space-y-2 text-sm text-foreground leading-relaxed">
                {topic.procedures.map((p, i) => (
                  <li key={i}>{p}</li>
                ))}
              </ol>
            </section>

            <section id="delais" className="pt-6 border-t border-border">
              <h2 className="font-serif text-2xl font-semibold text-foreground mb-3">6. Délais et seuils réglementaires</h2>
              <div className="overflow-x-auto rounded-lg bg-surface-secondary">
                <table className="w-full text-left text-sm border-collapse">
                  <thead>
                    <tr className="bg-surface-secondary border-b border-border text-xs uppercase tracking-wider text-muted-foreground">
                      <th className="py-2.5 px-4 font-semibold">Échéance ou seuil</th>
                      <th className="py-2.5 px-4 font-semibold">Durée / valeur légale</th>
                      <th className="py-2.5 px-4 font-semibold">Référence</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {topic.deadlines.map((d, idx) => (
                      <tr key={idx}>
                        <td className="py-2.5 px-4 text-foreground font-medium">{d.label}</td>
                        <td className="py-2.5 px-4 text-primary font-semibold tabular-nums">{d.duration}</td>
                        <td className="py-2.5 px-4 text-xs text-muted-foreground">{d.reference}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            <section id="exceptions" className="pt-6 border-t border-border">
              <h2 className="font-serif text-2xl font-semibold text-foreground mb-3">7. Exceptions et points de vigilance</h2>
              <ul className="list-disc pl-5 space-y-2 text-sm text-foreground leading-relaxed">
                {topic.exceptions.map((ex, idx) => (
                  <li key={idx}>{ex}</li>
                ))}
              </ul>
            </section>

            <section id="exemples" className="pt-6 border-t border-border">
              <h2 className="font-serif text-2xl font-semibold text-foreground mb-3">
                8. Exemples pratiques (illustrations pédagogiques)
              </h2>
              <p className="text-xs text-muted-foreground mb-3">
                Les cas ci-dessous sont des illustrations éditoriales distinctes du texte de loi et ne constituent pas un conseil juridique individualisé.
              </p>
              <div className="space-y-4">
                {topic.practicalExamples.map((ex, idx) => (
                  <div key={idx} className="g-card px-4 py-3.5 rounded-lg">
                    <h3 className="font-semibold text-sm text-foreground">{ex.title}</h3>
                    <p className="text-sm text-foreground mt-1.5">
                      <span className="font-medium">Situation :</span> {ex.scenario}
                    </p>
                    <p className="text-sm text-foreground mt-1.5">
                      <span className="font-medium">Application du droit ivoirien :</span> {ex.application}
                    </p>
                  </div>
                ))}
              </div>
            </section>

            <section id="textes-ref" className="pt-6 border-t border-border">
              <h2 className="font-serif text-2xl font-semibold text-foreground mb-3">
                9. Textes de référence et jurisprudence liée
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h3 className="text-xs uppercase tracking-[0.12em] font-semibold text-foreground mb-2">
                    Articles et textes normatifs
                  </h3>
                  <ul className="space-y-2 text-sm">
                    {topic.referenceTexts.map((r) => (
                      <li key={r.path}>
                        <Link to={r.path} className="text-primary hover:underline font-medium">
                          {r.label} →
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h3 className="text-xs uppercase tracking-[0.12em] font-semibold text-foreground mb-2">
                    Notices jurisprudentielles liées
                  </h3>
                  {topic.relevantJurisprudence.length > 0 ? (
                    <ul className="space-y-2 text-sm">
                      {topic.relevantJurisprudence.map((j) => (
                        <li key={j.path}>
                          <Link to={j.path} className="text-primary hover:underline font-medium">
                            {j.label} →
                          </Link>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-xs text-muted-foreground">
                      Aucune notice contentieuse rattachée pour le moment.{' '}
                      <Link to="/jurisprudence" className="text-primary hover:underline">
                        Voir la rubrique Jurisprudence
                      </Link>
                    </p>
                  )}
                </div>
              </div>
            </section>

            <section id="faq" className="pt-6 border-t border-border">
              <h2 className="font-serif text-2xl font-semibold text-foreground mb-3">10. Questions fréquentes</h2>
              <dl className="divide-y divide-border border-t border-b border-border">
                {topic.faq.map((item, idx) => (
                  <div key={idx} className="py-3.5">
                    <dt className="font-semibold text-sm text-foreground">{item.question}</dt>
                    <dd className="text-sm text-muted-foreground mt-1.5 leading-relaxed">{item.answer}</dd>
                  </div>
                ))}
              </dl>
            </section>

            <footer className="pt-6 border-t border-border text-xs text-muted-foreground flex flex-wrap items-center justify-between gap-2">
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
    return topics.filter((t) => domainFilter === 'ALL' || t.domain === domainFilter);
  }, [topics, domainFilter]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <Breadcrumbs items={[{ label: 'Accueil', to: '/' }, { label: 'Thématiques juridiques' }]} />

      <header className="pb-6 border-b border-border">
        <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-foreground">
          Dossiers thématiques structurés
        </h1>
        <p className="text-sm sm:text-base text-muted-foreground mt-2 max-w-3xl leading-relaxed">
          Synthèses éditoriales complètes adossées aux articles du Code du travail, du Code de prévoyance sociale et des conventions collectives de Côte d’Ivoire.
        </p>
      </header>

      <div className="mt-6 flex flex-wrap items-center gap-2 pb-2" role="group" aria-label="Filtrer par domaine">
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
            className={`px-3.5 py-1.5 text-sm rounded-md font-medium cursor-pointer ${
              domainFilter === item.key
                ? 'g-btn-primary'
                : 'g-btn-tonal'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mt-5">
        {filtered.map((topic) => (
          <article key={topic.id} className="g-card-interactive group p-6 flex flex-col justify-between">
            <div>
              <p className="text-xs font-semibold text-primary mb-1.5">
                {DOMAIN_LABELS[topic.domain]}
              </p>
              <h2 className="font-serif text-xl font-bold text-foreground group-hover:text-primary transition-colors">
                <Link to={`/thematiques/${topic.slug}`} className="hover:text-primary hover:underline">
                  {topic.title}
                </Link>
              </h2>
              <p className="text-sm text-muted-foreground mt-2 leading-relaxed">{topic.shortDescription}</p>
            </div>
            <div className="mt-5 pt-3.5 border-t border-border-subtle flex items-center justify-between text-xs text-muted-foreground">
              <span className="tabular-nums">Mis à jour le {formatFrenchDate(topic.updatedAt)}</span>
              <Link to={`/thematiques/${topic.slug}`} className="text-primary font-medium hover:underline">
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
  const { news, addAlert } = useApp();
  const [catFilter, setCatFilter] = useState<string>('ALL');
  const [alertSubscribed, setAlertSubscribed] = useState<string | null>(null);

  const handleSubscribe = async (topicLabel: string) => {
    await addAlert(topicLabel, 'HEBDOMADAIRE');
    setAlertSubscribed(topicLabel);
    window.setTimeout(() => setAlertSubscribed(null), 3500);
  };

  if (slug) {
    const article = news.find((a) => a.slug === slug);
    if (!article) {
      return (
        <div className="max-w-4xl mx-auto px-4 py-12">
          <Breadcrumbs items={[{ label: 'Accueil', to: '/' }, { label: 'Actualités juridiques', to: '/actualites' }, { label: 'Article introuvable' }]} />
          <h1 className="font-serif text-3xl font-semibold text-foreground">Actualité juridique introuvable</h1>
          <Link to="/actualites" className="inline-block mt-5 text-sm text-primary hover:underline">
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

        <article className="g-card-elevated p-6 sm:p-10">
          <header className="pb-6 border-b border-border">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground mb-2">
              <span className="uppercase tracking-wider font-semibold text-primary">
                {NEWS_CAT_LABELS[article.category]}
              </span>
              <span aria-hidden="true">·</span>
              <span className={stageMeta.colorClass}>Stade juridique : {stageMeta.label}</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">Publié le {formatFrenchDate(article.publishedAt)}</span>
            </div>
            <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-foreground leading-tight">
              {article.title}
            </h1>
            <p className="text-sm text-muted-foreground mt-3">
              Source primaire : {article.source} ({article.sourceRef})
            </p>
          </header>

          <p className="text-base font-medium text-foreground mt-6 leading-relaxed bg-surface-secondary p-4 rounded-lg">
            {article.summary}
          </p>

          <div className="legal-prose mt-6 space-y-4">
            {article.body.map((para, idx) => (
              <p key={idx} className="text-foreground">
                {para}
              </p>
            ))}
          </div>

          <section className="mt-8 pt-6 border-t border-border">
            <h2 className="text-xs uppercase tracking-[0.12em] font-semibold text-foreground mb-3">
              Textes et dossiers associés
            </h2>
            <ul className="space-y-2 text-sm">
              {article.relatedLinks.map((rl) => (
                <li key={rl.path}>
                  <Link to={rl.path} className="text-primary hover:underline font-medium">
                    {rl.label} →
                  </Link>
                </li>
              ))}
            </ul>
          </section>

          <div className="mt-8 pt-6 border-t border-border-subtle flex flex-wrap items-center justify-between gap-4">
            <button
              type="button"
              onClick={() => handleSubscribe(`Veille — ${NEWS_CAT_LABELS[article.category]}`)}
              className="g-btn-primary inline-flex items-center gap-2 px-4 py-2 text-sm font-medium cursor-pointer"
            >
              {alertSubscribed ? <Check className="w-4 h-4" /> : <Bell className="w-4 h-4" />}
              <span>
                {alertSubscribed
                  ? 'Alerte enregistrée dans votre espace personnel'
                  : `Suivre cette rubrique (${NEWS_CAT_LABELS[article.category]})`}
              </span>
            </button>
            <Link to="/actualites" className="text-sm text-primary hover:underline">
              ← Toutes les actualités
            </Link>
          </div>
        </article>
      </div>
    );
  }

  const filtered = useMemo(() => {
    return news.filter((a) => catFilter === 'ALL' || a.category === catFilter);
  }, [news, catFilter]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <Breadcrumbs items={[{ label: 'Accueil', to: '/' }, { label: 'Actualités et veille juridique' }]} />

      <header className="pb-6 border-b border-border flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.12em] text-muted-foreground font-medium mb-2">
            Veille réglementaire vérifiée — Côte d’Ivoire
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-foreground">
            Actualités du droit social ivoirien
          </h1>
          <p className="text-base text-foreground mt-2 max-w-3xl leading-relaxed">
            Suivi sourcé des décrets, réformes de prévoyance sociale, campagnes déclaratives CNPS/CMU et engagements OIT, avec distinction systématique entre annonce, projet, adoption et entrée en vigueur.
          </p>
        </div>
        <button
          type="button"
          onClick={() => handleSubscribe('Veille générale — Droit social de Côte d’Ivoire')}
          className="g-btn-primary inline-flex items-center gap-2 px-4 py-2 text-sm font-medium shrink-0 cursor-pointer"
        >
          {alertSubscribed ? <Check className="w-4 h-4" /> : <Bell className="w-4 h-4" />}
          <span>{alertSubscribed ? 'Alerte activée' : 'Créer une alerte veille'}</span>
        </button>
      </header>

      <div className="mt-6 flex flex-wrap items-center gap-2 pb-4">
        <button
          type="button"
          onClick={() => setCatFilter('ALL')}
          className={`px-3.5 py-1.5 text-xs rounded-md cursor-pointer ${
            catFilter === 'ALL' ? 'g-btn-primary font-medium' : 'g-btn-tonal'
          }`}
        >
          Toutes les rubriques
        </button>
        {(['DECRETS_ARRETES', 'PROTECTION_SOCIALE', 'PUBLICATIONS_ADMINISTRATIVES', 'NORMES_INTERNATIONALES'] as const).map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setCatFilter(cat)}
            className={`px-3.5 py-1.5 text-xs rounded-md cursor-pointer ${
              catFilter === cat ? 'g-btn-primary font-medium' : 'g-btn-tonal'
            }`}
          >
            {NEWS_CAT_LABELS[cat]}
          </button>
        ))}
      </div>

      <ul className="mt-2 space-y-3.5">
        {filtered.map((item) => {
          const st = STAGE_LABELS[item.stage];
          return (
            <li key={item.id} className="g-card-interactive p-5 sm:p-6">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground mb-1.5">
                <span className="uppercase tracking-wider font-semibold text-primary">
                  {NEWS_CAT_LABELS[item.category]}
                </span>
                <span aria-hidden="true">·</span>
                <span className={st.colorClass}>{st.label}</span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">{formatFrenchDate(item.publishedAt)}</span>
                <span aria-hidden="true">·</span>
                <span>Source : {item.source}</span>
              </div>
              <h2 className="font-serif text-xl font-semibold text-foreground">
                <Link to={`/actualites/${item.slug}`} className="hover:text-primary hover:underline">
                  {item.title}
                </Link>
              </h2>
              <p className="text-sm text-foreground mt-2 leading-relaxed max-w-4xl">{item.summary}</p>
              <Link
                to={`/actualites/${item.slug}`}
                className="inline-block mt-2.5 text-xs font-medium text-primary hover:underline"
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
