import React, { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Printer } from 'lucide-react';
import { PRACTICAL_RESOURCES, TOPIC_DOSSIERS } from '../data/topicsAndResourcesData';
import { Breadcrumbs } from '../components/LegalBadges';
import { formatFrenchDate } from '../lib/versionDiff';
import type { PracticalResource } from '../types/legal';

const RESOURCE_KIND_LABELS: Record<PracticalResource['kind'], string> = {
  GUIDE_PRATIQUE: 'Guide pratique',
  FICHE_JURIDIQUE: 'Fiche juridique',
  FORMULAIRE_ADMINISTRATIF: 'Formulaire administratif',
  MODELE_DOCUMENT: 'Modèle indicatif',
  PROCEDURE_SOCIALE: 'Procédure sociale',
  CALENDRIER_OBLIGATIONS: 'Calendrier des obligations',
  REPERTOIRE_INSTITUTIONNEL: 'Répertoire institutionnel',
};

export function ResourcesPage() {
  const { slug } = useParams<{ slug?: string }>();
  const [audienceFilter, setAudienceFilter] = useState<'ALL' | 'EMPLOYEURS' | 'SALARIES' | 'TOUS'>('ALL');

  if (slug) {
    const resource = PRACTICAL_RESOURCES.find((r) => r.slug === slug);
    if (!resource) {
      return (
        <div className="max-w-4xl mx-auto px-4 py-12">
          <Breadcrumbs items={[{ label: 'Accueil', to: '/' }, { label: 'Ressources pratiques', to: '/ressources' }, { label: 'Introuvable' }]} />
          <h1 className="font-serif text-3xl font-semibold text-[#173F35]">Ressource pratique introuvable</h1>
          <Link to="/ressources" className="inline-block mt-5 text-sm text-[#173F35] hover:underline">
            ← Retour aux ressources pratiques
          </Link>
        </div>
      );
    }

    return (
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Breadcrumbs
          items={[
            { label: 'Accueil', to: '/' },
            { label: 'Ressources pratiques', to: '/ressources' },
            { label: RESOURCE_KIND_LABELS[resource.kind] },
          ]}
        />

        <article className="bg-white border border-[#DDE1DC] rounded-sm p-6 sm:p-10">
          <header className="pb-5 border-b border-[#DDE1DC] flex flex-wrap items-start justify-between gap-4">
            <div>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#66706A] mb-2">
                <span className="uppercase tracking-wider font-semibold text-[#173F35]">
                  {RESOURCE_KIND_LABELS[resource.kind]}
                </span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">Mis à jour le {formatFrenchDate(resource.updatedAt)}</span>
              </div>
              <h1 className="font-serif text-3xl font-semibold text-[#173F35] leading-tight">{resource.title}</h1>
            </div>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-2 px-3 py-1.5 text-xs font-medium border border-[#DDE1DC] text-[#173F35] rounded-sm hover:bg-[#F8F7F2] cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Imprimer</span>
            </button>
          </header>

          <p className="mt-5 text-sm text-[#202522] leading-relaxed">{resource.summary}</p>

          <div className="mt-4 border-l-2 border-[#B67D42] bg-[#F8F7F2] px-4 py-3 text-xs text-[#202522]">
            <strong>Avertissement éditorial :</strong> {resource.disclaimer}
          </div>

          <div className="mt-8 space-y-6">
            {resource.sections.map((sec, idx) => (
              <section key={idx} className="pt-5 first:pt-0 border-t first:border-t-0 border-[#DDE1DC]">
                <h2 className="font-serif text-xl font-semibold text-[#173F35] mb-3">{sec.heading}</h2>
                <ul className="list-disc pl-5 space-y-2 text-sm text-[#202522] leading-relaxed">
                  {sec.items.map((item, i) => (
                    <li key={i}>{item}</li>
                  ))}
                </ul>
              </section>
            ))}
          </div>

          <footer className="mt-8 pt-6 border-t border-[#DDE1DC]">
            <h2 className="text-xs uppercase tracking-[0.12em] font-semibold text-[#173F35] mb-3">
              Références légales associées
            </h2>
            <ul className="space-y-2 text-sm">
              {resource.relatedLinks.map((rl) => (
                <li key={rl.path}>
                  <Link to={rl.path} className="text-[#173F35] hover:underline font-medium">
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

  const filtered = useMemo(() => {
    return PRACTICAL_RESOURCES.filter((r) => audienceFilter === 'ALL' || r.audience === audienceFilter);
  }, [audienceFilter]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <Breadcrumbs items={[{ label: 'Accueil', to: '/' }, { label: 'Ressources pratiques' }]} />

      <header className="pb-6 border-b border-[#DDE1DC]">
        <p className="text-xs uppercase tracking-[0.12em] text-[#66706A] font-medium mb-2">
          Socialeg Éditions & Outils documentaires
        </p>
        <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#173F35]">
          Guides pratiques, calendriers et modèles indicatifs
        </h1>
        <p className="text-base text-[#202522] mt-2 max-w-3xl leading-relaxed">
          Repères opérationnels sourcés pour les employeurs, services RH, salariés et assurés sociaux en République de Côte d’Ivoire.
        </p>
      </header>

      <div className="mt-6 flex flex-wrap items-center gap-2 pb-4 border-b border-[#DDE1DC]">
        {[
          { id: 'ALL', label: 'Toutes les ressources' },
          { id: 'EMPLOYEURS', label: 'Employeurs & RH' },
          { id: 'SALARIES', label: 'Salariés & assurés' },
          { id: 'TOUS', label: 'Répertoires généraux' },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setAudienceFilter(tab.id as typeof audienceFilter)}
            className={`px-3.5 py-1.5 text-sm rounded-sm border cursor-pointer ${
              audienceFilter === tab.id
                ? 'bg-[#173F35] text-white border-[#173F35] font-medium'
                : 'bg-white text-[#202522] border-[#DDE1DC] hover:bg-[#F8F7F2]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
        {filtered.map((res) => (
          <article key={res.id} className="bg-white border border-[#DDE1DC] rounded-sm p-6 flex flex-col justify-between">
            <div>
              <p className="text-xs uppercase tracking-wider font-semibold text-[#173F35] mb-1.5">
                {RESOURCE_KIND_LABELS[res.kind]}
              </p>
              <h2 className="font-serif text-xl font-semibold text-[#173F35]">
                <Link to={`/ressources/${res.slug}`} className="hover:underline">
                  {res.title}
                </Link>
              </h2>
              <p className="text-sm text-[#202522] mt-2 leading-relaxed">{res.summary}</p>
            </div>
            <div className="mt-4 pt-3 border-t border-[#DDE1DC] flex items-center justify-between text-xs text-[#66706A]">
              <span className="tabular-nums">Mis à jour le {formatFrenchDate(res.updatedAt)}</span>
              <Link to={`/ressources/${res.slug}`} className="text-[#173F35] font-medium hover:underline">
                Consulter la ressource →
              </Link>
            </div>
          </article>
        ))}
      </div>

      <section className="mt-10 bg-[#F8F7F2] border border-[#DDE1DC] rounded-sm p-6">
        <p className="text-xs uppercase tracking-[0.12em] font-semibold text-[#173F35]">
          Feuille de route Socialeg Outils (V2)
        </p>
        <h2 className="font-serif text-xl font-semibold text-[#202522] mt-1">
          Simulateurs de calcul social (à venir après audit réglementaire)
        </h2>
        <p className="text-sm text-[#66706A] mt-2 max-w-3xl leading-relaxed">
          Conformément à notre exigence de fiabilité juridique, aucun calculateur automatisé d’indemnité de licenciement, de préavis ou de cotisations CNPS n’est activé sans validation actuarielle et juridique préalable sur les barèmes sectoriels applicables. Les formules légales vérifiées sont consultables directement dans nos{' '}
          <Link to="/thematiques" className="text-[#173F35] font-medium hover:underline">
            dossiers thématiques
          </Link>
          .
        </p>
      </section>
    </div>
  );
}

export function ProfilePathPage({ profile }: { profile: 'employeurs' | 'salaries' }) {
  const isEmployer = profile === 'employeurs';

  const employerTasks = [
    {
      title: 'Embaucher et rédiger un contrat conforme',
      desc: 'Choisir entre CDI et CDD (plafond 2 ans et quota 1/3), rédiger la période d’essai et accomplir la déclaration d’embauche CNPS.',
      links: [
        { label: 'Guide pratique : étapes de l’embauche', path: '/ressources/guide-pratique-embauche-salarie-cote-divoire' },
        { label: 'Dossier : Contrat de travail (CDD/CDI)', path: '/thematiques/contrat-de-travail-cdd-cdi' },
        { label: 'Code du travail, Art. 14.1 & 15.1', path: '/codes/code-du-travail/articles/ct-art-15-1' },
      ],
    },
    {
      title: 'Gérer la paie, le SMIG et les cotisations sociales',
      desc: 'Appliquer le SMIG de 75 000 FCFA, la prime d’ancienneté conventionnelle, les cotisations IPS-CNPS, la CMU et le dépôt annuel DISA.',
      links: [
        { label: 'Calendrier annuel des obligations sociales', path: '/ressources/calendrier-obligations-sociales-employeur' },
        { label: 'Dossier : Cotisations sociales CNPS', path: '/thematiques/cotisations-sociales-cnps' },
        { label: 'Décret n° 2022-988 (SMIG 75 000 FCFA)', path: '/textes/decret-2022-988-smig' },
      ],
    },
    {
      title: 'Encadrer la rupture de contrat et le licenciement',
      desc: 'Respecter la procédure disciplinaire ou collective (délai de 15 jours ouvrables), calculer les tranches d’indemnités et délivrer le certificat de travail et le relevé CNPS.',
      links: [
        { label: 'Dossier : Licenciement économique et rupture', path: '/thematiques/licenciement-motif-economique' },
        { label: 'Modèle indicatif : Certificat de travail (Art. 18.18)', path: '/ressources/modele-indicatif-certificat-de-travail' },
        { label: 'Décret n° 96-201 (Indemnité de licenciement)', path: '/textes/decret-96-201-indemnite-licenciement' },
      ],
    },
    {
      title: 'Dialogue social, santé et sécurité au travail',
      desc: 'Organiser les élections des délégués du personnel au-delà de 10 salariés, prévenir le harcèlement et déclarer tout accident du travail sous 48 heures.',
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
      links: [
        { label: 'Dossier : Contrat de travail (CDI, CDD, essai)', path: '/thematiques/contrat-de-travail-cdd-cdi' },
        { label: 'Dossier : Salaire minimum (SMIG) & prime d’ancienneté', path: '/thematiques/salaire-minimum-smig' },
        { label: 'Dossier : Durée du travail et congés payés', path: '/thematiques/duree-travail-conges-payes' },
      ],
    },
    {
      title: 'Faire valoir ses droits en cas de licenciement ou de litige',
      desc: 'Contrôler le motif écrit, le préavis, le solde de tout compte, le certificat de travail et le relevé nominatif CNPS ; saisir l’Inspection du travail.',
      links: [
        { label: 'Fiche salarié : vérifier ses droits en cas de licenciement', path: '/ressources/guide-salarie-verifier-droits-licenciement' },
        { label: 'Code du travail, Art. 81.2 (Inspection et Tribunal du travail)', path: '/codes/code-du-travail/articles/ct-art-81-2' },
        { label: 'Jurisprudence : Contrôle du motif légitime', path: '/jurisprudence/controle-motif-legitime-licenciement-ci' },
      ],
    },
    {
      title: 'Maternité, maladie, accidents du travail et CMU',
      desc: 'Connaître le congé de maternité de 14 semaines indemnisé par la CNPS, la protection contre le licenciement, la prise en charge AT/MP et la Couverture Maladie Universelle.',
      links: [
        { label: 'Dossier : Congé de maternité et égalité', path: '/thematiques/protection-maternite-egalite' },
        { label: 'Dossier : Accidents du travail et de trajet', path: '/thematiques/accidents-travail-maladies-pro' },
        { label: 'Loi n° 2014-131 instituant la CMU', path: '/textes/loi-2014-131-cmu' },
      ],
    },
    {
      title: 'Préparer sa retraite CNPS ou son affiliation RSTI',
      desc: 'Suivre son relevé de carrière, connaître les conditions d’âge (60 ans) et de cotisation (15 ans), la réversion et la couverture des travailleurs indépendants.',
      links: [
        { label: 'Dossier : Retraite CNPS et pension de réversion', path: '/thematiques/retraite-assurance-vieillesse' },
        { label: 'Code de prévoyance sociale, Art. 147', path: '/codes/code-de-prevoyance-sociale/articles/cps-art-147' },
        { label: 'Décret n° 2019-637 (RSTI)', path: '/textes/decret-2019-637-rsti' },
      ],
    },
  ];

  const tasks = isEmployer ? employerTasks : workerTasks;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <Breadcrumbs
        items={[
          { label: 'Accueil', to: '/' },
          { label: isEmployer ? 'Employeurs et RH' : 'Salariés et assurés sociaux' },
        ]}
      />

      <header className="pb-6 border-b border-[#DDE1DC]">
        <p className="text-xs uppercase tracking-[0.12em] text-[#66706A] font-medium mb-2">
          Parcours d’orientation — Droit social de Côte d’Ivoire
        </p>
        <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#173F35]">
          {isEmployer ? 'Employeurs, dirigeants et responsables RH' : 'Salariés, travailleurs indépendants et assurés sociaux'}
        </h1>
        <p className="text-base text-[#202522] mt-2 max-w-3xl leading-relaxed">
          {isEmployer
            ? 'Accès direct aux obligations légales, conventions collectives, échéances CNPS/CMU et procédures encadrées par le Code du travail ivoirien. Chaque entrée renvoie directement vers les textes canoniques.'
            : 'Repères juridiques clairs pour comprendre votre contrat de travail, votre rémunération, vos droits CNPS/CMU et vos voies de recours devant l’Inspection ou le Tribunal du travail.'}
        </p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-8">
        {tasks.map((block, idx) => (
          <section key={idx} className="bg-white border border-[#DDE1DC] rounded-sm p-6 flex flex-col justify-between">
            <div>
              <h2 className="font-serif text-xl font-semibold text-[#173F35]">{block.title}</h2>
              <p className="text-sm text-[#66706A] mt-2 leading-relaxed">{block.desc}</p>
            </div>
            <ul className="mt-5 pt-4 border-t border-[#DDE1DC] space-y-2 text-sm">
              {block.links.map((lk) => (
                <li key={lk.path}>
                  <Link to={lk.path} className="text-[#173F35] font-medium hover:underline">
                    {lk.label} →
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>

      <section className="mt-10 bg-[#F8F7F2] border border-[#DDE1DC] rounded-sm p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-serif text-xl font-semibold text-[#173F35]">
            Besoin d’un texte précis ou d’une définition juridique ?
          </h2>
          <p className="text-sm text-[#66706A] mt-1">
            Consultez le glossaire juridique ({TOPIC_DOSSIERS.length} dossiers thématiques disponibles) ou le répertoire des institutions sociales.
          </p>
        </div>
        <div className="flex flex-wrap gap-3 shrink-0">
          <Link
            to="/glossaire"
            className="px-4 py-2 text-sm font-medium border border-[#173F35] text-[#173F35] rounded-sm hover:bg-white"
          >
            Glossaire juridique
          </Link>
          <Link
            to={isEmployer ? '/salaries' : '/employeurs'}
            className="px-4 py-2 text-sm font-medium bg-[#173F35] text-white rounded-sm hover:bg-[#315B4C]"
          >
            {isEmployer ? 'Voir l’espace Salariés' : 'Voir l’espace Employeurs & RH'}
          </Link>
        </div>
      </section>
    </div>
  );
}
