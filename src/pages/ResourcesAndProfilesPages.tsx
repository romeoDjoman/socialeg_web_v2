import React, { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { BookOpen, Check, Copy, FileCheck2, FileText, Printer, Search } from 'lucide-react';
import { Breadcrumbs } from '../components/LegalBadges';
import { PremiumPaywall, ProBadge } from '../components/PremiumPaywall';
import { formatFrenchDate } from '../lib/versionDiff';
import { useApp } from '../context/AppContext';
import type { PracticalResource } from '../types/legal';

const RESOURCE_KIND_LABELS: Record<PracticalResource['kind'], string> = {
  GUIDE_PRATIQUE: 'Guide pratique',
  FICHE_JURIDIQUE: 'Fiche juridique',
  FORMULAIRE_ADMINISTRATIF: 'Formulaire administratif',
  MODELE_DOCUMENT: 'Modèle de document',
  PROCEDURE_SOCIALE: 'Procédure sociale',
  CALENDRIER_OBLIGATIONS: 'Calendrier des obligations',
  REPERTOIRE_INSTITUTIONNEL: 'Répertoire institutionnel',
};

const MODEL_KINDS: PracticalResource['kind'][] = ['MODELE_DOCUMENT', 'FORMULAIRE_ADMINISTRATIF'];

export function isModelResource(kind: PracticalResource['kind']): boolean {
  return MODEL_KINDS.includes(kind);
}

export function ResourcesSectionSwitcher({ active }: { active: 'revues' | 'modeles' | 'fiches' | 'all' }) {
  const tabs = [
    { id: 'revues', label: 'Revues', to: '/revues', icon: BookOpen },
    { id: 'modeles', label: 'Modèles', to: '/modeles', icon: FileCheck2 },
    { id: 'fiches', label: 'Fiches Pratiques', to: '/fiches-pratiques', icon: FileText },
  ] as const;

  return (
    <div
      role="navigation"
      aria-label="Sections du menu Ressources"
      className="flex flex-wrap items-center gap-2 mb-6"
    >
      {tabs.map((tab) => {
        const Icon = tab.icon;
        const isCurrent = active === tab.id;
        return (
          <Link
            key={tab.id}
            to={tab.to}
            className={`inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg hover:no-underline transition-colors ${
              isCurrent
                ? 'g-btn-primary'
                : 'g-btn-tonal hover:text-primary'
            }`}
          >
            <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{tab.label}</span>
          </Link>
        );
      })}
    </div>
  );
}

export function ResourcesPage({ section = 'all' }: { section?: 'all' | 'modeles' | 'fiches' }) {
  const { slug } = useParams<{ slug?: string }>();
  const { resources, magazines, hasProAccess } = useApp();
  const [audienceFilter, setAudienceFilter] = useState<'ALL' | 'EMPLOYEURS' | 'SALARIES' | 'TOUS'>('ALL');
  const [kindFilter, setKindFilter] = useState<'ALL' | PracticalResource['kind']>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const modelResources = useMemo(
    () => resources.filter((r) => isModelResource(r.kind)),
    [resources]
  );

  const fichesResources = useMemo(
    () => resources.filter((r) => !isModelResource(r.kind)),
    [resources]
  );

  const scopedResources = useMemo(() => {
    if (section === 'modeles') return modelResources;
    if (section === 'fiches') return fichesResources;
    return resources;
  }, [section, modelResources, fichesResources, resources]);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return scopedResources.filter((r) => {
      if (audienceFilter !== 'ALL' && r.audience !== audienceFilter) return false;
      if (kindFilter !== 'ALL' && r.kind !== kindFilter) return false;
      if (q) {
        const hay = `${r.title} ${r.summary} ${RESOURCE_KIND_LABELS[r.kind]}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [scopedResources, audienceFilter, kindFilter, searchQuery]);

  const sectionMeta = useMemo(() => {
    if (section === 'modeles') {
      return {
        label: 'Modèles',
        basePath: '/modeles',
        title: 'Modèles de documents & actes types RH',
        subtitle:
          'Contrats de travail (CDI, CDD), lettres disciplinaires, certificats de travail, reçus pour solde de tout compte et trames conformes au Code du travail ivoirien.',
        emptyLabel: 'Aucun modèle de document ne correspond à vos filtres.',
      };
    }
    if (section === 'fiches') {
      return {
        label: 'Fiches Pratiques',
        basePath: '/fiches-pratiques',
        title: 'Fiches Pratiques, guides & procédures sociales',
        subtitle:
          'Repères opérationnels sourcés pour les employeurs, responsables RH, salariés et assurés sociaux en République de Côte d’Ivoire.',
        emptyLabel: 'Aucune fiche pratique ne correspond à vos filtres.',
      };
    }
    return {
      label: 'Ressources',
      basePath: '/ressources',
      title: 'Centre de Ressources',
      subtitle:
        'Accédez directement à nos Revues PDF, nos Modèles de documents RH et nos Fiches Pratiques sourcées sur le droit social ivoirien.',
      emptyLabel: 'Aucune ressource ne correspond à vos filtres.',
    };
  }, [section]);

  const handleCopyModel = async (resource: PracticalResource) => {
    const lines = [
      resource.title,
      '='.repeat(Math.min(resource.title.length, 60)),
      '',
      ...resource.sections.flatMap((sec) => [sec.heading, ...sec.items.map((it) => `- ${it}`), '']),
      `Source : Socialeg (${resource.disclaimer})`,
    ];
    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      setCopiedId(resource.id);
      window.setTimeout(() => setCopiedId(null), 2500);
    } catch {
      // Ignore clipboard permission errors silently
    }
  };

  if (slug) {
    const resource = resources.find((r) => r.slug === slug);
    if (!resource) {
      return (
        <div className="max-w-4xl mx-auto px-4 py-12">
          <Breadcrumbs
            items={[
              { label: 'Accueil', to: '/' },
              { label: 'Ressources', to: '/ressources' },
              { label: sectionMeta.label, to: sectionMeta.basePath },
              { label: 'Introuvable' },
            ]}
          />
          <h1 className="font-serif text-3xl font-semibold text-foreground">Ressource introuvable</h1>
          <Link to={sectionMeta.basePath} className="inline-block mt-5 text-sm font-medium text-primary hover:underline">
            ← Retour à {sectionMeta.label}
          </Link>
        </div>
      );
    }

    const resourceIsModel = isModelResource(resource.kind);
    const parentSectionLabel = resourceIsModel ? 'Modèles' : 'Fiches Pratiques';
    const parentSectionPath = resourceIsModel ? '/modeles' : '/fiches-pratiques';
    const locked = Boolean(resource.isPremium && !hasProAccess);
    const visibleSections = locked ? resource.sections.slice(0, 1) : resource.sections;

    return (
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Breadcrumbs
          items={[
            { label: 'Accueil', to: '/' },
            { label: 'Ressources', to: '/ressources' },
            { label: parentSectionLabel, to: parentSectionPath },
            { label: RESOURCE_KIND_LABELS[resource.kind] },
          ]}
        />

        <article className="g-card-elevated p-6 sm:p-10">
          <header className="pb-5 border-b border-border flex flex-wrap items-start justify-between gap-4">
            <div>
              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-muted-foreground mb-1.5">
                <span className="uppercase tracking-wider font-semibold text-primary">
                  {RESOURCE_KIND_LABELS[resource.kind]}
                </span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">Mis à jour le {formatFrenchDate(resource.updatedAt)}</span>
                <ProBadge isPremium={resource.isPremium} />
              </div>
              <h1 className="font-serif text-2xl sm:text-3xl font-semibold text-foreground leading-tight">{resource.title}</h1>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {resourceIsModel && !locked && (
                <button
                  type="button"
                  onClick={() => handleCopyModel(resource)}
                  className="g-btn-primary inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium cursor-pointer"
                >
                  {copiedId === resource.id ? (
                    <>
                      <Check className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Modèle copié</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Copier le modèle</span>
                    </>
                  )}
                </button>
              )}
              <button
                type="button"
                onClick={() => window.print()}
                className="g-btn-tonal inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Imprimer</span>
              </button>
            </div>
          </header>

          <p className="mt-5 text-sm text-foreground leading-relaxed">{resource.summary}</p>

          <div className="mt-4 bg-surface-secondary rounded-lg px-4 py-3 text-xs text-foreground">
            <strong>Avertissement éditorial :</strong> {resource.disclaimer}
          </div>

          <div className="mt-8 space-y-6">
            {visibleSections.map((sec, idx) => (
              <section key={idx} className="pt-5 first:pt-0 border-t first:border-t-0 border-border-subtle">
                <h2 className="font-serif text-xl font-semibold text-foreground mb-3">{sec.heading}</h2>
                <ul className="list-disc pl-5 space-y-2 text-sm text-foreground leading-relaxed">
                  {sec.items.map((item, i) => (
                    <li key={i}>{item}</li>
                  ))}
                </ul>
              </section>
            ))}
            {locked && (
              <div className="pt-4">
                <PremiumPaywall
                  contentKind={resourceIsModel ? 'Modèle de document Socialeg Pro' : 'Fiche pratique Socialeg Pro'}
                  title={
                    resourceIsModel
                      ? 'Débloquez l’intégralité de ce modèle RH'
                      : 'Débloquez l’intégralité de cette fiche pratique'
                  }
                  description={
                    resourceIsModel
                      ? 'Abonnez-vous à Socialeg Pro pour copier et utiliser l’ensemble de nos modèles de contrats, lettres et actes types conformes au Code du travail ivoirien.'
                      : 'Les 20 fiches essentielles sont en libre accès. Abonnez-vous à Socialeg Pro pour consulter l’ensemble des fiches pratiques, guides et procédures sociales.'
                  }
                />
              </div>
            )}
          </div>

          <footer className="mt-8 pt-6 border-t border-border-subtle">
            <h2 className="font-sans text-xs uppercase tracking-wider font-semibold text-muted-foreground mb-3">
              Références légales associées
            </h2>
            <ul className="space-y-2 text-sm">
              {resource.relatedLinks.map((rl) => (
                <li key={rl.path}>
                  <Link to={rl.path} className="text-primary hover:underline font-medium">
                    {rl.label} →
                  </Link>
                </li>
              ))}
            </ul>
          </footer>
        </article>
      </div>
    );
  }

  return (
    <div className="max-w-[1160px] mx-auto px-4 sm:px-6 py-8">
      <Breadcrumbs
        items={
          section === 'all'
            ? [{ label: 'Accueil', to: '/' }, { label: 'Ressources' }]
            : [
                { label: 'Accueil', to: '/' },
                { label: 'Ressources', to: '/ressources' },
                { label: sectionMeta.label },
              ]
        }
      />

      <ResourcesSectionSwitcher active={section} />

      <header className="pb-6 border-b border-border">
        <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-foreground">
          {sectionMeta.title}
        </h1>
        <p className="text-sm sm:text-base text-muted-foreground mt-2 max-w-3xl leading-relaxed">
          {sectionMeta.subtitle}
        </p>
      </header>

      {/* Hub overview cards when on /ressources */}
      {section === 'all' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mt-6 mb-8">
          <Link
            to="/revues"
            className="g-card-interactive p-6 flex flex-col justify-between hover:no-underline"
          >
            <div>
              <div className="flex items-center justify-between gap-2 mb-3">
                <span className="w-10 h-10 rounded-lg bg-primary-subtle text-primary flex items-center justify-center">
                  <BookOpen className="w-5 h-5" aria-hidden="true" />
                </span>
                <span className="text-xs font-semibold text-primary tabular-nums">
                  {magazines.length} numéros
                </span>
              </div>
              <h2 className="font-serif text-xl font-semibold text-foreground">Revues</h2>
              <p className="text-sm text-muted-foreground mt-1.5 leading-relaxed">
                Revues trimestrielles, hors-séries CNPS/paie et synthèses jurisprudentielles au format PDF officiel.
              </p>
            </div>
            <span className="mt-4 text-xs font-semibold text-primary">Accéder aux Revues →</span>
          </Link>

          <Link
            to="/modeles"
            className="g-card-interactive p-6 flex flex-col justify-between hover:no-underline"
          >
            <div>
              <div className="flex items-center justify-between gap-2 mb-3">
                <span className="w-10 h-10 rounded-lg bg-primary-subtle text-primary flex items-center justify-center">
                  <FileCheck2 className="w-5 h-5" aria-hidden="true" />
                </span>
                <span className="text-xs font-semibold text-primary tabular-nums">
                  {modelResources.length} modèles
                </span>
              </div>
              <h2 className="font-serif text-xl font-semibold text-foreground">Modèles</h2>
              <p className="text-sm text-muted-foreground mt-1.5 leading-relaxed">
                Contrats CDI/CDD, lettres de licenciement ou démission, demandes d’explication, certificats de travail et actes types.
              </p>
            </div>
            <span className="mt-4 text-xs font-semibold text-primary">Accéder aux Modèles →</span>
          </Link>

          <Link
            to="/fiches-pratiques"
            className="g-card-interactive p-6 flex flex-col justify-between hover:no-underline"
          >
            <div>
              <div className="flex items-center justify-between gap-2 mb-3">
                <span className="w-10 h-10 rounded-lg bg-primary-subtle text-primary flex items-center justify-center">
                  <FileText className="w-5 h-5" aria-hidden="true" />
                </span>
                <span className="text-xs font-semibold text-primary tabular-nums">
                  {fichesResources.length} fiches
                </span>
              </div>
              <h2 className="font-serif text-xl font-semibold text-foreground">Fiches Pratiques</h2>
              <p className="text-sm text-muted-foreground mt-1.5 leading-relaxed">
                Fiches juridiques, guides opérationnels et procédures sociales détaillées pour employeurs et salariés.
              </p>
            </div>
            <span className="mt-4 text-xs font-semibold text-primary">Accéder aux Fiches Pratiques →</span>
          </Link>
        </div>
      )}

      {/* Search + Filters */}
      <div className="mt-6 flex flex-col md:flex-row gap-3 md:items-center justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={
              section === 'modeles'
                ? 'Rechercher un modèle (ex. CDI, certificat, démission)…'
                : 'Rechercher une fiche pratique (ex. CNPS, faute, congé)…'
            }
            className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-border bg-surface text-foreground placeholder:text-muted-foreground"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {[
            { id: 'ALL', label: 'Tous publics' },
            { id: 'EMPLOYEURS', label: 'Employeurs & RH' },
            { id: 'SALARIES', label: 'Salariés & assurés' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setAudienceFilter(tab.id as typeof audienceFilter)}
              className={`px-3.5 py-1.5 text-xs sm:text-sm rounded-md font-medium cursor-pointer ${
                audienceFilter === tab.id ? 'g-btn-primary' : 'g-btn-tonal'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Sub-kind filter for Fiches Pratiques */}
      {section === 'fiches' && (
        <div className="mt-3 flex flex-wrap items-center gap-2">
          {[
            { id: 'ALL', label: `Toutes (${fichesResources.length})` },
            { id: 'FICHE_JURIDIQUE', label: 'Fiches juridiques' },
            { id: 'GUIDE_PRATIQUE', label: 'Guides pratiques' },
            { id: 'PROCEDURE_SOCIALE', label: 'Procédures sociales' },
          ].map((sub) => (
            <button
              key={sub.id}
              type="button"
              onClick={() => setKindFilter(sub.id as typeof kindFilter)}
              className={`px-3 py-1 text-xs rounded-md font-medium cursor-pointer border transition-colors ${
                kindFilter === sub.id
                  ? 'bg-primary-subtle text-primary border-primary/30 font-semibold'
                  : 'bg-surface border-border text-muted-foreground hover:text-foreground'
              }`}
            >
              {sub.label}
            </button>
          ))}
        </div>
      )}

      {filtered.length === 0 ? (
        <div className="mt-6 g-card p-10 text-center text-sm text-muted-foreground">
          {sectionMeta.emptyLabel}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mt-6">
          {filtered.map((res) => {
            const detailPath = isModelResource(res.kind)
              ? `/modeles/${res.slug}`
              : `/fiches-pratiques/${res.slug}`;
            return (
              <article key={res.id} className="g-card-interactive group p-6 flex flex-col justify-between">
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                    <p className="text-xs uppercase tracking-wider font-semibold text-primary">
                      {RESOURCE_KIND_LABELS[res.kind]}
                    </p>
                    <ProBadge isPremium={res.isPremium} />
                  </div>
                  <h2 className="font-serif text-xl font-semibold text-foreground group-hover:text-primary transition-colors">
                    <Link to={detailPath} className="hover:text-primary hover:underline">
                      {res.title}
                    </Link>
                  </h2>
                  <p className="text-sm text-muted-foreground mt-2 leading-relaxed">{res.summary}</p>
                </div>
                <div className="mt-5 pt-3.5 border-t border-border-subtle flex items-center justify-between text-xs text-muted-foreground">
                  <span className="tabular-nums">Mis à jour le {formatFrenchDate(res.updatedAt)}</span>
                  <Link to={detailPath} className="text-primary font-medium hover:underline">
                    {isModelResource(res.kind) ? 'Consulter le modèle →' : 'Consulter la fiche →'}
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <section className="mt-10 g-card p-6 sm:p-8">
        <p className="text-xs font-semibold uppercase tracking-wider text-primary">
          Feuille de route Socialeg Outils
        </p>
        <h2 className="font-serif text-xl font-semibold text-foreground mt-1">
          Simulateurs de calcul social (à venir après audit réglementaire)
        </h2>
        <p className="text-sm text-muted-foreground mt-2 max-w-3xl leading-relaxed">
          Conformément à notre exigence de fiabilité juridique, aucun calculateur automatisé d’indemnité de licenciement, de préavis ou de cotisations CNPS n’est activé sans validation actuarielle et juridique préalable sur les barèmes sectoriels applicables. Les formules légales vérifiées sont consultables directement dans nos{' '}
          <Link to="/thematiques" className="text-primary font-medium hover:underline">
            dossiers thématiques
          </Link>
          .
        </p>
      </section>
    </div>
  );
}

export function ProfilePathPage({ profile }: { profile: 'employeurs' | 'salaries' }) {
  const { topics } = useApp();
  const isEmployer = profile === 'employeurs';

  const employerTasks = [
    {
      title: 'Embaucher et rédiger un contrat conforme',
      desc: 'Choisir entre CDI et CDD (plafond 2 ans et quota 1/3), rédiger la période d’essai et accomplir la déclaration d’embauche CNPS.',
      iconTone: 'g-icon-emerald',
      links: [
        { label: 'Fiche pratique : conclusion du contrat de travail', path: '/ressources/conclusion-contrat-regles-generales' },
        { label: 'Dossier : Contrat de travail (CDD/CDI)', path: '/thematiques/contrat-de-travail-cdd-cdi' },
        { label: 'Code du travail, Art. 14.1 & 15.1', path: '/codes/code-du-travail/articles/ct-art-15-1' },
      ],
    },
    {
      title: 'Gérer la paie, le SMIG et les cotisations sociales',
      desc: 'Appliquer le SMIG de 75 000 FCFA, la prime d’ancienneté conventionnelle, les cotisations IPS-CNPS, la CMU et le dépôt annuel DISA.',
      iconTone: 'g-icon-sapphire',
      links: [
        { label: 'Affiliation CNPS et obligations de l’employeur', path: '/ressources/obligation-affiliation-cnps-sanctions' },
        { label: 'Dossier : Cotisations sociales CNPS', path: '/thematiques/cotisations-sociales-cnps' },
        { label: 'Décret n° 2013-791 relatif au SMIG', path: '/textes/decret-n-2013-791-smig' },
      ],
    },
    {
      title: 'Encadrer la rupture de contrat et le licenciement',
      desc: 'Respecter la procédure disciplinaire ou collective (délai de 15 jours ouvrables), calculer les tranches d’indemnités et délivrer le certificat de travail et le relevé CNPS.',
      iconTone: 'g-icon-amber',
      links: [
        { label: 'Dossier : Licenciement économique et rupture', path: '/thematiques/licenciement-motif-economique' },
        { label: 'Décret n° 2017-210 (Indemnités de licenciement et de retraite)', path: '/textes/decret-2017-210-indemnite-licenciement-retraite' },
        { label: 'Décret n° 96-201 (Indemnité de licenciement)', path: '/textes/decret-96-201-indemnite-licenciement' },
      ],
    },
    {
      title: 'Dialogue social, santé et sécurité au travail',
      desc: 'Organiser les élections des délégués du personnel au-delà de 10 salariés, prévenir le harcèlement et déclarer tout accident du travail sous 48 heures.',
      iconTone: 'g-icon-indigo',
      links: [
        { label: 'Dossier : Délégués du personnel et syndicats', path: '/thematiques/representation-personnel-syndicats' },
        { label: 'Dossier : Accidents du travail (48 h)', path: '/thematiques/accidents-travail-maladies-pro' },
        { label: 'Code du travail, Art. 5 (Harcèlement)', path: '/codes/code-du-travail/articles/ct-art-5' },
      ],
    },
  ];

  const workerTasks = [
    {
      title: 'Comprendre son contrat, son salaire et ses congés',
      desc: 'Vérifier la validité de son CDD ou de sa période d’essai, le respect du SMIG (75 000 FCFA), les majorations d’heures supplémentaires et les 2,2 jours de congés payés par mois.',
      iconTone: 'g-icon-sapphire',
      links: [
        { label: 'Dossier : Contrat de travail (CDI, CDD, essai)', path: '/thematiques/contrat-de-travail-cdd-cdi' },
        { label: 'Dossier : Salaire minimum (SMIG) & prime d’ancienneté', path: '/thematiques/salaire-minimum-smig' },
        { label: 'Dossier : Durée du travail et congés payés', path: '/thematiques/duree-travail-conges-payes' },
      ],
    },
    {
      title: 'Faire valoir ses droits en cas de licenciement ou de litige',
      desc: 'Contrôler le motif écrit, le préavis, le solde de tout compte, le certificat de travail et le relevé nominatif CNPS ; saisir l’Inspection du travail.',
      iconTone: 'g-icon-amber',
      links: [
        { label: 'Fiche pratique : les différentes fautes en droit du travail', path: '/ressources/differentes-fautes-droit-travail' },
        { label: 'Code du travail, Art. 81.2 (Inspection et Tribunal du travail)', path: '/codes/code-du-travail/articles/ct-art-81-2' },
        { label: 'Jurisprudence : Contrôle du motif légitime', path: '/jurisprudence/controle-motif-legitime-licenciement-ci' },
      ],
    },
    {
      title: 'Maternité, maladie, accidents du travail et CMU',
      desc: 'Connaître le congé de maternité de 14 semaines indemnisé par la CNPS, la protection contre le licenciement, la prise en charge AT/MP et la Couverture Maladie Universelle.',
      iconTone: 'g-icon-emerald',
      links: [
        { label: 'Dossier : Congé de maternité et égalité', path: '/thematiques/protection-maternite-egalite' },
        { label: 'Dossier : Accidents du travail et de trajet', path: '/thematiques/accidents-travail-maladies-pro' },
        { label: 'Décret n° 2013-554 (Liste des maladies professionnelles)', path: '/textes/decret-2013-554-maladies-professionnelles' },
      ],
    },
    {
      title: 'Préparer sa retraite CNPS ou son affiliation RSTI',
      desc: 'Suivre son relevé de carrière, connaître les conditions d’âge (60 ans) et de cotisation (15 ans), la réversion et la couverture des travailleurs indépendants.',
      iconTone: 'g-icon-violet',
      links: [
        { label: 'Dossier : Retraite CNPS et pension de réversion', path: '/thematiques/retraite-assurance-vieillesse' },
        { label: 'Code de prévoyance sociale, Art. 147', path: '/codes/code-de-prevoyance-sociale/articles/cps-art-147' },
        { label: 'Fiche pratique : pension de retraite CNPS', path: '/ressources/pension-retraite' },
      ],
    },
  ];

  const tasks = isEmployer ? employerTasks : workerTasks;

  return (
    <div className="max-w-[1160px] mx-auto px-4 sm:px-6 py-8">
      <Breadcrumbs
        items={[
          { label: 'Accueil', to: '/' },
          { label: isEmployer ? 'Employeurs et RH' : 'Salariés et assurés sociaux' },
        ]}
      />

      <header className="pb-6 border-b border-border">
        <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-foreground">
          {isEmployer ? 'Employeurs, dirigeants et responsables RH' : 'Salariés, travailleurs indépendants et assurés sociaux'}
        </h1>
        <p className="text-sm sm:text-base text-muted-foreground mt-2 max-w-3xl leading-relaxed">
          {isEmployer
            ? 'Accès direct aux obligations légales, conventions collectives, échéances CNPS/CMU et procédures encadrées par le Code du travail ivoirien. Chaque entrée renvoie directement vers les textes canoniques.'
            : 'Repères juridiques clairs pour comprendre votre contrat de travail, votre rémunération, vos droits CNPS/CMU et vos voies de recours devant l’Inspection ou le Tribunal du travail.'}
        </p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-8">
        {tasks.map((block, idx) => (
          <section key={idx} className="g-card-interactive p-6 flex flex-col justify-between">
            <div>
              <h2 className="font-serif text-xl font-semibold text-foreground">{block.title}</h2>
              <p className="text-sm text-muted-foreground mt-2 leading-relaxed">{block.desc}</p>
            </div>
            <ul className="mt-5 pt-4 border-t border-border-subtle space-y-2 text-sm">
              {block.links.map((lk) => (
                <li key={lk.path}>
                  <Link to={lk.path} className="text-primary font-medium hover:underline">
                    {lk.label} →
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>

      <section className="mt-10 g-card p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-serif text-xl font-semibold text-foreground">
            Besoin d’un texte précis ou d’une définition juridique ?
          </h2>
          <p className="text-sm text-muted-foreground mt-1">
            Consultez le glossaire juridique ({topics.length} dossiers thématiques disponibles) ou le répertoire des institutions sociales.
          </p>
        </div>
        <div className="flex flex-wrap gap-3 shrink-0">
          <Link
            to="/glossaire"
            className="g-btn-tonal px-4 py-2 text-sm font-medium hover:text-primary hover:no-underline"
          >
            Glossaire juridique
          </Link>
          <Link
            to={isEmployer ? '/salaries' : '/employeurs'}
            className="g-btn-primary px-4 py-2 text-sm font-medium hover:no-underline"
          >
            {isEmployer ? 'Voir l’espace Salariés' : 'Voir l’espace Employeurs & RH'}
          </Link>
        </div>
      </section>
    </div>
  );
}
