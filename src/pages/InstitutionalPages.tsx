import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, Calculator, ExternalLink, Newspaper, Scale, Send } from 'lucide-react';
import { Breadcrumbs } from '../components/LegalBadges';
import { formatFrenchDate } from '../lib/versionDiff';
import { useApp } from '../context/AppContext';
import type { ErrorReportItem } from '../types/legal';

export function GlossaryPage() {
  const { glossary } = useApp();
  const [selectedLetter, setSelectedLetter] = useState<string>('ALL');
  const [query, setQuery] = useState('');

  const letters = useMemo(() => {
    return Array.from(new Set(glossary.map((g) => g.letter))).sort();
  }, [glossary]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return glossary.filter((entry) => {
      if (selectedLetter !== 'ALL' && entry.letter !== selectedLetter) return false;
      if (q && !`${entry.term} ${entry.definition}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [glossary, selectedLetter, query]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <Breadcrumbs items={[{ label: 'Accueil', to: '/' }, { label: 'Glossaire juridique' }]} />

      <header className="pb-6 border-b border-border">
        <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-foreground">Glossaire juridique</h1>
        <p className="text-sm sm:text-base text-muted-foreground mt-2 max-w-3xl leading-relaxed">
          Définitions rigoureuses des notions clés du droit du travail et de la prévoyance sociale en République de Côte d’Ivoire, reliées aux articles officiels correspondants.
        </p>
      </header>

      <div className="mt-6 g-card p-5 space-y-4">
        <div className="max-w-md">
          <label htmlFor="gloss-q" className="block text-xs font-semibold text-muted-foreground mb-1.5">
            Rechercher un terme juridique
          </label>
          <input
            id="gloss-q"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Ex. DISA, SMIG, préavis, chômage technique…"
            className="w-full border border-border bg-surface rounded-lg px-3 py-2 text-sm"
          />
        </div>

        <nav aria-label="Index alphabétique du glossaire" className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setSelectedLetter('ALL')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md cursor-pointer ${
              selectedLetter === 'ALL'
                ? 'g-btn-primary'
                : 'bg-surface text-foreground hover:bg-primary-subtle hover:text-primary'
            }`}
          >
            Toutes ({glossary.length})
          </button>
          {letters.map((letter) => (
            <button
              key={letter}
              type="button"
              onClick={() => setSelectedLetter(letter)}
              className={`w-8 py-1.5 text-xs font-medium rounded-md cursor-pointer ${
                selectedLetter === letter
                  ? 'g-btn-primary'
                  : 'bg-surface text-foreground hover:bg-primary-subtle hover:text-primary'
              }`}
            >
              {letter}
            </button>
          ))}
        </nav>
      </div>

      <dl className="mt-6 space-y-3">
        {filtered.map((item) => (
          <div key={item.term} className="g-card-interactive p-5 grid grid-cols-1 md:grid-cols-12 gap-3">
            <dt className="md:col-span-4 font-serif text-lg font-semibold text-foreground">{item.term}</dt>
            <dd className="md:col-span-8 text-sm text-foreground leading-relaxed">
              <p>{item.definition}</p>
              {item.legalReference && (
                <p className="mt-2 text-xs">
                  <Link to={item.legalReference.path} className="text-primary font-medium hover:underline">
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
  const { sources } = useApp();
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <Breadcrumbs items={[{ label: 'Accueil', to: '/' }, { label: 'Sources officielles' }]} />

      <header className="pb-6 border-b border-border">
        <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-foreground">
          Inventaire des sources officielles
        </h1>
        <p className="text-sm sm:text-base text-muted-foreground mt-2 max-w-3xl leading-relaxed">
          Socialeg est une plateforme indépendante d’information juridique. Seules les publications officielles du Journal officiel de la République de Côte d’Ivoire (JORCI) et des autorités publiques compétentes font foi.
        </p>
      </header>

      <div className="mt-6 space-y-4">
        {sources.map((src) => (
          <article key={src.id} className="g-card-interactive p-6 grid grid-cols-1 lg:grid-cols-12 gap-4">
            <div className="lg:col-span-4">
              <p className="font-mono text-xs font-semibold text-primary">{src.acronym}</p>
              <h2 className="font-serif text-xl font-semibold text-foreground mt-1">{src.name}</h2>
              <a
                href={src.url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-xs text-primary hover:underline mt-2"
              >
                <span>{src.url}</span>
                <ExternalLink className="w-3 h-3" aria-hidden="true" />
              </a>
            </div>
            <div className="lg:col-span-8 space-y-2 text-sm text-foreground">
              <p>
                <span className="font-semibold text-foreground">Disponibilité :</span> {src.availability}
              </p>
              <p>
                <span className="font-semibold text-foreground">Politique de réutilisation :</span> {src.reusePolicy}
              </p>
              <p>
                <span className="font-semibold text-foreground">Contrôle éditorial :</span> {src.verificationNotes}
              </p>
              <p className="text-xs text-muted-foreground tabular-nums">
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
  const { cmsPages } = useApp();
  const page = cmsPages.find((p) => p.slug === 'methodologie');

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <Breadcrumbs items={[{ label: 'Accueil', to: '/' }, { label: 'Méthodologie, consolidation & accessibilité' }]} />

      <header className="pb-6 border-b border-border">
        <p className="text-xs uppercase tracking-[0.12em] text-muted-foreground font-medium mb-2">
          {page?.eyebrow || 'Rigueur éditoriale et gouvernance documentaire'}
        </p>
        <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-foreground">
          {page?.title || 'Méthodologie éditoriale, consolidation et conformité'}
        </h1>
        {page?.lead && (
          <p className="text-sm sm:text-base text-muted-foreground mt-2 max-w-3xl leading-relaxed">
            {page.lead}
          </p>
        )}
      </header>

      <div className="mt-8 space-y-8 g-card-elevated p-6 sm:p-8 text-sm text-foreground leading-relaxed">
        {page && page.sections.length > 0 ? (
          page.sections.map((sec, idx) => (
            <section
              key={`${sec.heading}-${idx}`}
              id={sec.heading.toLowerCase().includes('accessibilit') ? 'accessibilite' : undefined}
              className={idx > 0 ? 'pt-6 border-t border-border' : undefined}
            >
              <h2 className="font-serif text-2xl font-semibold text-foreground mb-2">{sec.heading}</h2>
              <p className="whitespace-pre-line">{sec.body}</p>
              {Array.isArray(sec.bullets) && sec.bullets.length > 0 && (
                <ol className="list-decimal pl-5 mt-3 space-y-1.5">
                  {sec.bullets.map((b, bIdx) => (
                    <li key={bIdx}>{b}</li>
                  ))}
                </ol>
              )}
            </section>
          ))
        ) : (
          <section>
            <h2 className="font-serif text-2xl font-semibold text-foreground mb-2">
              1. Indépendance et statut juridique de la plateforme
            </h2>
            <p>
              Socialeg est une bibliothèque juridique numérique indépendante dédiée au droit social de la République de Côte d’Ivoire.
            </p>
          </section>
        )}
      </div>
    </div>
  );
}

export function HelpPage() {
  const { cmsPages } = useApp();
  const page = cmsPages.find((p) => p.slug === 'aide');

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <Breadcrumbs items={[{ label: 'Accueil', to: '/' }, { label: 'Aide à la recherche et à la consultation' }]} />

      <header className="pb-6 border-b border-border">
        <p className="text-xs uppercase tracking-[0.12em] text-muted-foreground font-medium mb-2">
          {page?.eyebrow || 'Guide d’utilisation'}
        </p>
        <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-foreground">
          {page?.title || 'Aide à la recherche juridique'}
        </h1>
        {page?.lead && (
          <p className="text-sm sm:text-base text-muted-foreground mt-2 max-w-3xl leading-relaxed">
            {page.lead}
          </p>
        )}
      </header>

      <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-6">
        {page && page.sections.length > 0 ? (
          page.sections.map((sec, idx) => (
            <section key={`${sec.heading}-${idx}`} className="g-card p-6 space-y-2">
              <h2 className="font-serif text-xl font-semibold text-foreground">{sec.heading}</h2>
              <p className="text-sm text-foreground leading-relaxed whitespace-pre-line">{sec.body}</p>
              {Array.isArray(sec.bullets) && sec.bullets.length > 0 && (
                <ul className="list-disc pl-5 pt-1 space-y-1 text-sm text-muted-foreground">
                  {sec.bullets.map((b, bIdx) => (
                    <li key={bIdx}>{b}</li>
                  ))}
                </ul>
              )}
            </section>
          ))
        ) : (
          <section className="g-card p-6 space-y-2">
            <h2 className="font-serif text-xl font-semibold text-foreground">Rechercher par numéro d’article ou de loi</h2>
            <p className="text-sm text-foreground leading-relaxed">
              Saisissez directement une référence exacte telle que Article 15.4 ou 2015-532 dans la barre de recherche.
            </p>
          </section>
        )}
      </div>
    </div>
  );
}

export function AboutPage() {
  const { cmsPages } = useApp();
  const page = cmsPages.find((p) => p.slug === 'a-propos');
  const sectionIcons = [BookOpen, Calculator, Newspaper, Scale];

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <Breadcrumbs items={[{ label: 'Accueil', to: '/' }, { label: 'À propos de Socialeg' }]} />

      <header className="pb-6 border-b border-border">
        <p className="text-xs uppercase tracking-[0.12em] text-muted-foreground font-medium mb-2">
          {page?.eyebrow || 'socialeg. — Le droit social ivoirien, accessible à tous.'}
        </p>
        <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-foreground">
          {page?.title || 'Mission et architecture de Socialeg'}
        </h1>
        <p className="text-base text-foreground mt-3 max-w-3xl leading-relaxed">
          {page?.lead ||
            'Socialeg a pour mission de rendre le droit du travail et le droit de la prévoyance sociale de la République de Côte d’Ivoire lisibles, vérifiables, versionnés dans le temps et librement consultables par les citoyens, salariés, employeurs, juristes et chercheurs.'}
        </p>
      </header>

      {page && page.sections.length > 0 && (
        <section className="mt-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {page.sections.map((sec, idx) => {
              const Icon = sectionIcons[idx % sectionIcons.length];
              return (
                <div
                  key={`${sec.heading}-${idx}`}
                  id={sec.heading.toLowerCase().includes('données') ? 'donnees-personnelles' : undefined}
                  className="g-card p-6 space-y-2.5"
                >
                  <div className="flex items-center gap-2.5 text-foreground">
                    <Icon className="w-5 h-5 text-primary shrink-0" aria-hidden="true" />
                    <h2 className="font-serif text-lg font-semibold text-foreground">{sec.heading}</h2>
                  </div>
                  <p className="text-sm text-foreground leading-relaxed whitespace-pre-line">{sec.body}</p>
                  {Array.isArray(sec.bullets) && sec.bullets.length > 0 && (
                    <ul className="list-disc pl-5 pt-1 space-y-1 text-xs sm:text-sm text-muted-foreground">
                      {sec.bullets.map((b, bIdx) => (
                        <li key={bIdx}>{b}</li>
                      ))}
                    </ul>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}

export function ContactPage() {
  const { submitErrorReport, submitContactMessage, user, cmsPages } = useApp();
  const page = cmsPages.find((p) => p.slug === 'contact');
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
    const res =
      category === 'AUTRE' && email.trim().includes('@')
        ? await submitContactMessage({
            senderName: user?.name || email.trim().split('@')[0],
            senderEmail: email.trim(),
            organization: user?.organization,
            subject: documentRef.trim(),
            message: description.trim(),
          })
        : await submitErrorReport({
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

      <header className="pb-6 border-b border-border">
        <p className="text-xs uppercase tracking-[0.12em] text-muted-foreground font-medium mb-2">
          {page?.eyebrow || 'Équipe éditoriale Socialeg'}
        </p>
        <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-foreground">
          {page?.title || 'Nous contacter ou signaler une anomalie documentaire'}
        </h1>
        <p className="text-sm text-muted-foreground mt-2 leading-relaxed">
          {page?.lead ||
            'Ce formulaire est destiné aux signalements d’erreurs de texte, suggestions de textes officiels à intégrer ou questions sur notre méthodologie. Socialeg ne délivre pas de consultation juridique individuelle.'}
        </p>
      </header>

      <form onSubmit={handleSubmit} className="mt-8 g-card p-6 sm:p-8 space-y-5">
        <div>
          <label htmlFor="c-ref" className="block text-sm font-medium text-foreground mb-1">
            Objet ou référence juridique concernée *
          </label>
          <input
            id="c-ref"
            type="text"
            required
            value={documentRef}
            onChange={(e) => setDocumentRef(e.target.value)}
            placeholder="Ex. Code du travail Art. 15.4, Décret SMIG, Suggestion de texte…"
            className="w-full border border-border rounded-md px-3 py-2 text-sm"
          />
        </div>

        <div>
          <label htmlFor="c-cat" className="block text-sm font-medium text-foreground mb-1">
            Catégorie de la demande
          </label>
          <select
            id="c-cat"
            value={category}
            onChange={(e) => setCategory(e.target.value as ErrorReportItem['category'])}
            className="w-full border border-border rounded-md px-3 py-2 text-sm bg-white"
          >
            <option value="TEXTE_INEXACT">Inexactitude dans un texte publié</option>
            <option value="STATUT_OBSOLETE">Statut juridique à actualiser</option>
            <option value="SOURCE_MANQUANTE">Proposition de source officielle ou PDF JORCI</option>
            <option value="REFERENCE_BRISEE">Lien ou renvoi d’article brisé</option>
            <option value="AUTRE">Question éditoriale ou partenariat documentaire</option>
          </select>
        </div>

        <div>
          <label htmlFor="c-desc" className="block text-sm font-medium text-foreground mb-1">
            Message détaillé *
          </label>
          <textarea
            id="c-desc"
            rows={5}
            required
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Précisez votre demande et toute référence officielle utile…"
            className="w-full border border-border rounded-md px-3 py-2 text-sm"
          />
        </div>

        <div>
          <label htmlFor="c-email" className="block text-sm font-medium text-foreground mb-1">
            Adresse électronique (facultative)
          </label>
          <input
            id="c-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="vous@organisation.ci"
            className="w-full border border-border rounded-md px-3 py-2 text-sm"
          />
        </div>

        {statusMsg && (
          <p
            role="alert"
            className={`text-sm px-4 py-3 rounded-xl ${
              statusMsg.type === 'ok'
                ? 'bg-primary-subtle text-primary'
                : 'bg-status-danger-subtle text-status-danger'
            }`}
          >
            {statusMsg.text}
          </p>
        )}

        <div className="pt-2">
          <button
            type="submit"
            disabled={submitting}
            className="g-btn-primary inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium rounded-xl disabled:opacity-60 cursor-pointer"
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
      <p className="text-xs uppercase tracking-[0.15em] text-muted-foreground font-medium">Erreur 404</p>
      <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-foreground mt-2">
        Page juridique introuvable
      </h1>
      <p className="text-sm text-muted-foreground mt-3 max-w-xl mx-auto leading-relaxed">
        L’adresse demandée ne correspond à aucun texte, dossier ou rubrique publiée sur Socialeg. Vous pouvez revenir à l’accueil ou lancer une recherche dans le corpus ivoirien.
      </p>
      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        <Link to="/" className="g-btn-primary px-5 py-2.5 text-sm font-medium rounded-xl hover:no-underline">
          Retour à l’accueil
        </Link>
        <Link
          to="/recherche"
          className="g-btn-tonal px-5 py-2.5 text-sm font-medium rounded-xl hover:no-underline"
        >
          Rechercher un texte
        </Link>
      </div>
    </div>
  );
}
