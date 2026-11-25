import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, Calculator, ExternalLink, Newspaper, Scale, Send } from 'lucide-react';
import { GLOSSARY_ENTRIES, OFFICIAL_SOURCES } from '../data/sources';
import { Breadcrumbs } from '../components/LegalBadges';
import { formatFrenchDate } from '../lib/versionDiff';
import { useApp } from '../context/AppContext';
import type { ErrorReportItem } from '../types/legal';

export function GlossaryPage() {
  const [selectedLetter, setSelectedLetter] = useState<string>('ALL');
  const [query, setQuery] = useState('');

  const letters = useMemo(() => {
    return Array.from(new Set(GLOSSARY_ENTRIES.map((g) => g.letter))).sort();
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return GLOSSARY_ENTRIES.filter((entry) => {
      if (selectedLetter !== 'ALL' && entry.letter !== selectedLetter) return false;
      if (q && !`${entry.term} ${entry.definition}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [selectedLetter, query]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <Breadcrumbs items={[{ label: 'Accueil', to: '/' }, { label: 'Glossaire juridique' }]} />

      <header className="pb-6 border-b border-[#DDE1DC]">
        <p className="text-xs uppercase tracking-[0.12em] text-[#66706A] font-medium mb-2">
          Vocabulaire du droit social ivoirien
        </p>
        <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#173F35]">Glossaire juridique</h1>
        <p className="text-base text-[#202522] mt-2 max-w-3xl leading-relaxed">
          Définitions rigoureuses des notions clés du droit du travail et de la prévoyance sociale en République de Côte d’Ivoire, reliées aux articles officiels correspondants.
        </p>
      </header>

      <div className="mt-6 bg-[#F8F7F2] border border-[#DDE1DC] rounded-sm p-4 space-y-4">
        <div className="max-w-md">
          <label htmlFor="gloss-q" className="block text-xs font-medium text-[#66706A] mb-1">
            Rechercher un terme juridique
          </label>
          <input
            id="gloss-q"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Ex. DISA, SMIG, préavis, chômage technique…"
            className="w-full border border-[#DDE1DC] bg-white rounded-sm px-3 py-2 text-sm"
          />
        </div>

        <nav aria-label="Index alphabétique du glossaire" className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setSelectedLetter('ALL')}
            className={`px-2.5 py-1 text-xs rounded-sm border cursor-pointer ${
              selectedLetter === 'ALL'
                ? 'bg-[#173F35] text-white border-[#173F35] font-medium'
                : 'bg-white border-[#DDE1DC] text-[#202522]'
            }`}
          >
            Toutes ({GLOSSARY_ENTRIES.length})
          </button>
          {letters.map((letter) => (
            <button
              key={letter}
              type="button"
              onClick={() => setSelectedLetter(letter)}
              className={`w-8 py-1 text-xs rounded-sm border cursor-pointer ${
                selectedLetter === letter
                  ? 'bg-[#173F35] text-white border-[#173F35] font-medium'
                  : 'bg-white border-[#DDE1DC] text-[#202522] hover:bg-white/70'
              }`}
            >
              {letter}
            </button>
          ))}
        </nav>
      </div>

      <dl className="mt-6 divide-y divide-[#DDE1DC] border-t border-b border-[#DDE1DC]">
        {filtered.map((item) => (
          <div key={item.term} className="py-5 grid grid-cols-1 md:grid-cols-12 gap-3">
            <dt className="md:col-span-4 font-serif text-lg font-semibold text-[#173F35]">{item.term}</dt>
            <dd className="md:col-span-8 text-sm text-[#202522] leading-relaxed">
              <p>{item.definition}</p>
              {item.legalReference && (
                <p className="mt-2 text-xs">
                  <Link to={item.legalReference.path} className="text-[#173F35] font-medium hover:underline">
                    Texte de référence : {item.legalReference.label} →
                  </Link>
                </p>
              )}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

export function SourcesPage() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <Breadcrumbs items={[{ label: 'Accueil', to: '/' }, { label: 'Sources officielles' }]} />

      <header className="pb-6 border-b border-[#DDE1DC]">
        <p className="text-xs uppercase tracking-[0.12em] text-[#66706A] font-medium mb-2">
          Traçabilité documentaire — République de Côte d’Ivoire
        </p>
        <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#173F35]">
          Inventaire des sources officielles
        </h1>
        <p className="text-base text-[#202522] mt-2 max-w-3xl leading-relaxed">
          Socialeg est une plateforme indépendante d’information juridique. Seules les publications officielles du Journal officiel de la République de Côte d’Ivoire (JORCI) et des autorités publiques compétentes font foi.
        </p>
      </header>

      <div className="mt-6 divide-y divide-[#DDE1DC] border-t border-b border-[#DDE1DC]">
        {OFFICIAL_SOURCES.map((src) => (
          <article key={src.id} className="py-6 grid grid-cols-1 lg:grid-cols-12 gap-4">
            <div className="lg:col-span-4">
              <p className="font-mono text-xs font-semibold text-[#173F35]">{src.acronym}</p>
              <h2 className="font-serif text-xl font-semibold text-[#202522] mt-1">{src.name}</h2>
              <a
                href={src.url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-xs text-[#173F35] hover:underline mt-2"
              >
                <span>{src.url}</span>
                <ExternalLink className="w-3 h-3" aria-hidden="true" />
              </a>
            </div>
            <div className="lg:col-span-8 space-y-2 text-sm text-[#202522]">
              <p>
                <span className="font-semibold text-[#173F35]">Disponibilité :</span> {src.availability}
              </p>
              <p>
                <span className="font-semibold text-[#173F35]">Politique de réutilisation :</span> {src.reusePolicy}
              </p>
              <p>
                <span className="font-semibold text-[#173F35]">Contrôle éditorial :</span> {src.verificationNotes}
              </p>
              <p className="text-xs text-[#66706A] tabular-nums">
                Dernier contrôle de source : {formatFrenchDate(src.lastCheckedAt)}
              </p>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}

export function MethodologyPage() {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <Breadcrumbs items={[{ label: 'Accueil', to: '/' }, { label: 'Méthodologie, consolidation & accessibilité' }]} />

      <header className="pb-6 border-b border-[#DDE1DC]">
        <p className="text-xs uppercase tracking-[0.12em] text-[#66706A] font-medium mb-2">
          Rigueur éditoriale et gouvernance documentaire
        </p>
        <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#173F35]">
          Méthodologie éditoriale, consolidation et conformité
        </h1>
      </header>

      <div className="mt-8 space-y-8 bg-white border border-[#DDE1DC] rounded-sm p-6 sm:p-8 text-sm text-[#202522] leading-relaxed">
        <section>
          <h2 className="font-serif text-2xl font-semibold text-[#173F35] mb-2">
            1. Indépendance et statut juridique de la plateforme
          </h2>
          <p>
            Socialeg est une bibliothèque juridique numérique indépendante dédiée au droit social de la République de Côte d’Ivoire. Elle n’est ni un service public officiel, ni un organe du Gouvernement ivoirien, ni un cabinet d’avocats. Les informations diffusées ont une finalité d’accès au droit et ne constituent pas une consultation juridique personnalisée.
          </p>
        </section>

        <section className="pt-6 border-t border-[#DDE1DC]">
          <h2 className="font-serif text-2xl font-semibold text-[#173F35] mb-2">
            2. Politique de consolidation et chaîne de validation
          </h2>
          <p>
            Chaque texte législatif ou réglementaire intégré sur Socialeg suit un circuit de validation strict :
          </p>
          <ol className="list-decimal pl-5 mt-3 space-y-1.5">
            <li>Collecte et horodatage de la source primaire (JORCI, SGG, MEPS, IPS-CNPS, IPS-CNAM, OIT NORMLEX).</li>
            <li>Structuration hiérarchique par livre, titre, chapitre, section et article, avec séparation stricte entre texte normatif et note éditoriale.</li>
            <li>Vérification juridique humaine obligatoire avant toute mise en ligne (aucun import automatique n’est jamais publié directement).</li>
            <li>Mention explicite du type de consolidation : <strong>Version officielle publiée</strong> ou <strong>Consolidation éditoriale Socialeg</strong>.</li>
            <li>En cas d’incertitude sur une abrogation ou une modification, le statut affiché demeure <strong>« Statut à vérifier »</strong> plutôt que « En vigueur ».</li>
          </ol>
        </section>

        <section className="pt-6 border-t border-[#DDE1DC]">
          <h2 className="font-serif text-2xl font-semibold text-[#173F35] mb-2">
            3. Intégrité jurisprudentielle et anonymisation
          </h2>
          <p>
            Socialeg ne fabrique jamais de numéro d’arrêt, de date de décision ou de motivation judiciaire fictive. Lorsque le texte intégral anonymisé d’une décision des greffes ivoiriens n’est pas disponible, Socialeg l’indique explicitement. Toute décision intégrale versée est préalablement anonymisée conformément aux règles de protection de la vie privée et des données à caractère personnel.
          </p>
        </section>

        <section className="pt-6 border-t border-[#DDE1DC]">
          <h2 className="font-serif text-2xl font-semibold text-[#173F35] mb-2">
            4. Politique relative à l’automatisation et aux aides éditoriales
          </h2>
          <p>
            Socialeg ne propose pas de chatbot juridique automatisé et ne génère jamais de texte légal ou de conseil juridique par intelligence artificielle. Toute opération technique d’aide à l’indexation documentaire interne est strictement subordonnée au contrôle d’un juriste validateur humain et traçable dans le journal d’audit.
          </p>
        </section>

        <section id="accessibilite" className="pt-6 border-t border-[#DDE1DC]">
          <h2 className="font-serif text-2xl font-semibold text-[#173F35] mb-2">
            5. Accessibilité numérique (WCAG 2.2 AA)
          </h2>
          <p>
            L’interface de Socialeg est conçue pour garantir une lecture prolongée et accessible à tous : hiérarchie sémantique HTML5, lien d’évitement vers le contenu principal, contrastes conformes WCAG AA sur fond blanc et ivoire, navigation complète au clavier, focus visible, et feuille de style d’impression dédiée pour les textes juridiques.
          </p>
        </section>
      </div>
    </div>
  );
}

export function HelpPage() {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <Breadcrumbs items={[{ label: 'Accueil', to: '/' }, { label: 'Aide à la recherche et à la consultation' }]} />

      <header className="pb-6 border-b border-[#DDE1DC]">
        <p className="text-xs uppercase tracking-[0.12em] text-[#66706A] font-medium mb-2">Guide d’utilisation</p>
        <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#173F35]">
          Aide à la recherche juridique
        </h1>
      </header>

      <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-6">
        <section className="bg-white border border-[#DDE1DC] rounded-sm p-6 space-y-2">
          <h2 className="font-serif text-xl font-semibold text-[#173F35]">Rechercher par numéro d’article ou de loi</h2>
          <p className="text-sm text-[#202522] leading-relaxed">
            Saisissez directement une référence exacte telle que <code className="font-mono text-xs bg-[#F8F7F2] px-1.5 py-0.5 border border-[#DDE1DC]">Article 15.4</code>,{' '}
            <code className="font-mono text-xs bg-[#F8F7F2] px-1.5 py-0.5 border border-[#DDE1DC]">2015-532</code> ou{' '}
            <code className="font-mono text-xs bg-[#F8F7F2] px-1.5 py-0.5 border border-[#DDE1DC]">Décret 2022-988</code> : le moteur place la correspondance exacte en tête des résultats.
          </p>
        </section>

        <section className="bg-white border border-[#DDE1DC] rounded-sm p-6 space-y-2">
          <h2 className="font-serif text-xl font-semibold text-[#173F35]">Expressions exactes et synonymes sociaux</h2>
          <p className="text-sm text-[#202522] leading-relaxed">
            Utilisez les guillemets pour rechercher une expression littérale (ex.{' '}
            <code className="font-mono text-xs bg-[#F8F7F2] px-1.5 py-0.5 border border-[#DDE1DC]">"licenciement économique"</code>). Le moteur reconnaît également les sigles courants (SMIG, CDD, CDI, CNPS, CMU, DISA, RSTI, OIT) et tolère l’absence d’accents.
          </p>
        </section>

        <section className="bg-white border border-[#DDE1DC] rounded-sm p-6 space-y-2">
          <h2 className="font-serif text-xl font-semibold text-[#173F35]">Consulter un article à une date donnée</h2>
          <p className="text-sm text-[#202522] leading-relaxed">
            Dans la barre d’outils du Code du travail ou du Code de prévoyance sociale, sélectionnez une date (par exemple <span className="tabular-nums">01/01/2010</span>) pour afficher l’état du droit antérieur à la réforme de 2015 ou 2012, puis cliquez sur <strong>Comparer</strong> pour visualiser les ajouts et suppressions mot à mot.
          </p>
        </section>

        <section className="bg-white border border-[#DDE1DC] rounded-sm p-6 space-y-2">
          <h2 className="font-serif text-xl font-semibold text-[#173F35]">Favoris, dossiers et signalement</h2>
          <p className="text-sm text-[#202522] leading-relaxed">
            Enregistrez vos articles clés dans votre <Link to="/espace-personnel" className="text-[#173F35] underline">Espace personnel</Link>, ajoutez des notes privées et signalez toute anomalie documentaire via le bouton <strong>Signaler une erreur</strong> présent sur chaque fiche.
          </p>
        </section>
      </div>
    </div>
  );
}

export function AboutPage() {
  const pillars = [
    {
      icon: BookOpen,
      name: 'Socialeg Droit',
      desc: 'Codes, législation, jurisprudence, conventions collectives et normes internationales.',
      badge: 'Fondation prioritaire — Actif',
    },
    {
      icon: Newspaper,
      name: 'Socialeg Éditions',
      desc: 'Actualités sourcées, dossiers thématiques encyclopédiques, analyses et guides pratiques.',
      badge: 'Actif en V1',
    },
    {
      icon: Calculator,
      name: 'Socialeg Outils',
      desc: 'Simulateurs certifiés, conformité RH et outils professionnels après audit réglementaire.',
      badge: 'Feuille de route V2',
    },
    {
      icon: Scale,
      name: 'Socialeg Services',
      desc: 'Veille institutionnelle avancée, exports documentaires structurés et accompagnement éditorial.',
      badge: 'Feuille de route V2',
    },
  ];

  const roadmap = [
    {
      phase: 'MVP (Socle fondateur)',
      scope: 'Code du travail, Code de prévoyance sociale, lois et décrets clés, moteur de recherche juridique, versions et comparaison.',
      status: 'Déployé',
    },
    {
      phase: 'V1 (Bibliothèque étendue)',
      scope: 'Conventions collectives, normes OIT ratifiées, dossiers thématiques, parcours Employeurs & Salariés, espace personnel, back-office éditorial avec audit.',
      status: 'Déployé',
    },
    {
      phase: 'V2 (Services & outils avancés)',
      scope: 'Indexation intégrale anonymisée des bulletins de la Cour de cassation, fac-similés JORCI archivés, simulateurs sociaux audités.',
      status: 'En préparation',
    },
  ];

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <Breadcrumbs items={[{ label: 'Accueil', to: '/' }, { label: 'À propos de Socialeg' }]} />

      <header className="pb-6 border-b border-[#DDE1DC]">
        <p className="text-xs uppercase tracking-[0.12em] text-[#66706A] font-medium mb-2">
          socialeg. — Le droit social ivoirien, accessible à tous.
        </p>
        <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#173F35]">
          Mission et architecture de Socialeg
        </h1>
        <p className="text-base text-[#202522] mt-3 max-w-3xl leading-relaxed">
          Socialeg a pour mission de rendre le droit du travail et le droit de la prévoyance sociale de la République de Côte d’Ivoire lisibles, vérifiables, versionnés dans le temps et librement consultables par les citoyens, salariés, employeurs, juristes et chercheurs.
        </p>
      </header>

      <section className="mt-8">
        <h2 className="font-serif text-2xl font-semibold text-[#173F35] mb-4">
          Architecture stratégique autour de quatre piliers
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {pillars.map((p) => {
            const Icon = p.icon;
            return (
              <div key={p.name} className="bg-white border border-[#DDE1DC] rounded-sm p-5">
                <div className="flex items-center gap-2.5 text-[#173F35]">
                  <Icon className="w-5 h-5" aria-hidden="true" />
                  <h3 className="font-serif text-lg font-semibold">{p.name}</h3>
                </div>
                <p className="text-sm text-[#202522] mt-2 leading-relaxed">{p.desc}</p>
                <p className="text-xs font-medium text-[#315B4C] mt-3">{p.badge}</p>
              </div>
            );
          })}
        </div>
      </section>

      <section className="mt-10">
        <h2 className="font-serif text-2xl font-semibold text-[#173F35] mb-4">Feuille de route de déploiement</h2>
        <div className="overflow-x-auto border border-[#DDE1DC] rounded-sm">
          <table className="w-full text-left border-collapse text-sm bg-white">
            <thead>
              <tr className="bg-[#F8F7F2] border-b border-[#DDE1DC] text-xs uppercase tracking-wider text-[#66706A]">
                <th className="py-3 px-4 font-semibold">Étape</th>
                <th className="py-3 px-4 font-semibold">Périmètre fonctionnel et documentaire</th>
                <th className="py-3 px-4 font-semibold">Avancement</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#DDE1DC]">
              {roadmap.map((r) => (
                <tr key={r.phase}>
                  <td className="py-3 px-4 font-semibold text-[#173F35] whitespace-nowrap">{r.phase}</td>
                  <td className="py-3 px-4 text-[#202522]">{r.scope}</td>
                  <td className="py-3 px-4 text-xs font-medium text-[#315B4C] whitespace-nowrap">{r.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section id="donnees-personnelles" className="mt-10 bg-[#F8F7F2] border border-[#DDE1DC] rounded-sm p-6 space-y-2 text-sm text-[#202522]">
        <h2 className="font-serif text-xl font-semibold text-[#173F35]">
          Mentions légales et protection des données personnelles
        </h2>
        <p className="leading-relaxed">
          Socialeg est une plateforme privée et indépendante d’information juridique, sans lien organique avec l’administration publique ivoirienne. Les données de l’espace personnel (favoris, collections, alertes, notes personnelles) sont conservées exclusivement pour les usages documentaires de l’utilisateur et peuvent être supprimées intégralement à tout moment depuis l’Espace personnel.
        </p>
      </section>
    </div>
  );
}

export function ContactPage() {
  const { submitErrorReport, user } = useApp();
  const [documentRef, setDocumentRef] = useState('');
  const [category, setCategory] = useState<ErrorReportItem['category']>('AUTRE');
  const [description, setDescription] = useState('');
  const [email, setEmail] = useState(user?.email || '');
  const [statusMsg, setStatusMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatusMsg(null);
    if (!documentRef.trim() || description.trim().length < 10) {
      setStatusMsg({
        type: 'err',
        text: 'Veuillez indiquer l’objet ou la référence du texte et un message d’au moins 10 caractères.',
      });
      return;
    }
    setSubmitting(true);
    const res = await submitErrorReport({
      documentRef: documentRef.trim(),
      documentPath: '/contact',
      category,
      description: description.trim(),
      reporterEmail: email.trim() || undefined,
    });
    setSubmitting(false);
    if (!res.ok) {
      setStatusMsg({ type: 'err', text: res.error || 'Erreur lors de l’envoi.' });
      return;
    }
    setDocumentRef('');
    setDescription('');
    setStatusMsg({
      type: 'ok',
      text: 'Votre message a bien été enregistré dans la file de traitement éditorial de Socialeg.',
    });
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <Breadcrumbs items={[{ label: 'Accueil', to: '/' }, { label: 'Contact & signalement' }]} />

      <header className="pb-6 border-b border-[#DDE1DC]">
        <p className="text-xs uppercase tracking-[0.12em] text-[#66706A] font-medium mb-2">Équipe éditoriale Socialeg</p>
        <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#173F35]">
          Nous contacter ou signaler une anomalie documentaire
        </h1>
        <p className="text-sm text-[#66706A] mt-2 leading-relaxed">
          Ce formulaire est destiné aux signalements d’erreurs de texte, suggestions de textes officiels à intégrer ou questions sur notre méthodologie. Socialeg ne délivre pas de consultation juridique individuelle.
        </p>
      </header>

      <form onSubmit={handleSubmit} className="mt-8 bg-white border border-[#DDE1DC] rounded-sm p-6 sm:p-8 space-y-5">
        <div>
          <label htmlFor="c-ref" className="block text-sm font-medium text-[#202522] mb-1">
            Objet ou référence juridique concernée *
          </label>
          <input
            id="c-ref"
            type="text"
            required
            value={documentRef}
            onChange={(e) => setDocumentRef(e.target.value)}
            placeholder="Ex. Code du travail Art. 15.4, Décret SMIG, Suggestion de texte…"
            className="w-full border border-[#DDE1DC] rounded-sm px-3 py-2 text-sm"
          />
        </div>

        <div>
          <label htmlFor="c-cat" className="block text-sm font-medium text-[#202522] mb-1">
            Catégorie de la demande
          </label>
          <select
            id="c-cat"
            value={category}
            onChange={(e) => setCategory(e.target.value as ErrorReportItem['category'])}
            className="w-full border border-[#DDE1DC] rounded-sm px-3 py-2 text-sm bg-white"
          >
            <option value="TEXTE_INEXACT">Inexactitude dans un texte publié</option>
            <option value="STATUT_OBSOLETE">Statut juridique à actualiser</option>
            <option value="SOURCE_MANQUANTE">Proposition de source officielle ou PDF JORCI</option>
            <option value="REFERENCE_BRISEE">Lien ou renvoi d’article brisé</option>
            <option value="AUTRE">Question éditoriale ou partenariat documentaire</option>
          </select>
        </div>

        <div>
          <label htmlFor="c-desc" className="block text-sm font-medium text-[#202522] mb-1">
            Message détaillé *
          </label>
          <textarea
            id="c-desc"
            rows={5}
            required
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Précisez votre demande et toute référence officielle utile…"
            className="w-full border border-[#DDE1DC] rounded-sm px-3 py-2 text-sm"
          />
        </div>

        <div>
          <label htmlFor="c-email" className="block text-sm font-medium text-[#202522] mb-1">
            Adresse électronique (facultative)
          </label>
          <input
            id="c-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="vous@organisation.ci"
            className="w-full border border-[#DDE1DC] rounded-sm px-3 py-2 text-sm"
          />
        </div>

        {statusMsg && (
          <p
            role="alert"
            className={`text-sm px-4 py-3 rounded-sm border ${
              statusMsg.type === 'ok'
                ? 'bg-[#173F35]/5 border-[#173F35]/30 text-[#173F35]'
                : 'bg-[#8B2E2E]/5 border-[#8B2E2E]/30 text-[#8B2E2E]'
            }`}
          >
            {statusMsg.text}
          </p>
        )}

        <div className="pt-2">
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium bg-[#173F35] text-white rounded-sm hover:bg-[#315B4C] disabled:opacity-60 cursor-pointer"
          >
            <Send className="w-4 h-4" aria-hidden="true" />
            <span>{submitting ? 'Transmission…' : 'Transmettre à la rédaction'}</span>
          </button>
        </div>
      </form>
    </div>
  );
}

export function NotFoundPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-16 text-center">
      <p className="text-xs uppercase tracking-[0.15em] text-[#66706A] font-medium">Erreur 404</p>
      <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#173F35] mt-2">
        Page juridique introuvable
      </h1>
      <p className="text-sm text-[#66706A] mt-3 max-w-xl mx-auto leading-relaxed">
        L’adresse demandée ne correspond à aucun texte, dossier ou rubrique publiée sur Socialeg. Vous pouvez revenir à l’accueil ou lancer une recherche dans le corpus ivoirien.
      </p>
      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        <Link to="/" className="px-5 py-2.5 text-sm font-medium bg-[#173F35] text-white rounded-sm hover:bg-[#315B4C]">
          Retour à l’accueil
        </Link>
        <Link
          to="/recherche"
          className="px-5 py-2.5 text-sm font-medium border border-[#173F35] text-[#173F35] rounded-sm hover:bg-[#F8F7F2]"
        >
          Rechercher un texte
        </Link>
      </div>
    </div>
  );
}
