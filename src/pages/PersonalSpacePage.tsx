import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Bell, Bookmark, Check, Download, FolderPlus, LogOut, Search, Trash2, User } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Breadcrumbs, CATEGORY_LABELS } from '../components/LegalBadges';
import { formatFrenchDate } from '../lib/versionDiff';
import type { LegalAlertItem, UserProfile } from '../types/legal';

export function AuthPage({ mode }: { mode: 'connexion' | 'inscription' }) {
  const { signInWithGoogle, user, authError } = useApp();
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);

  const handleGoogleAuth = async () => {
    setLocalError(null);
    setSubmitting(true);
    const res = await signInWithGoogle();
    setSubmitting(false);
    if (!res.ok) {
      setLocalError(res.error || 'Connexion impossible.');
      return;
    }
    navigate('/espace-personnel');
  };

  return (
    <div className="max-w-lg mx-auto px-4 sm:px-6 py-10">
      <Breadcrumbs
        items={[
          { label: 'Accueil', to: '/' },
          { label: mode === 'connexion' ? 'Connexion' : 'Créer un compte' },
        ]}
      />

      <div className="g-card-elevated p-6 sm:p-8">
        <h1 className="font-serif text-3xl font-semibold text-foreground">
          {mode === 'connexion' ? 'Connexion à votre espace personnel' : 'Activer votre espace personnel Socialeg'}
        </h1>
        <p className="text-sm text-muted-foreground mt-2 leading-relaxed">
          Connectez-vous avec votre compte Google pour synchroniser vos favoris juridiques, dossiers thématiques, annotations et alertes de veille sociale.
        </p>

        {user ? (
          <div className="mt-6 g-card p-4 space-y-3">
            <p className="text-sm text-foreground font-medium">
              Vous êtes connecté en tant que <strong>{user.name}</strong> ({user.email}).
            </p>
            <div className="flex flex-wrap gap-2">
              <Link
                to="/espace-personnel"
                className="px-4 py-2 text-xs font-medium bg-primary text-white rounded-md hover:bg-primary-hover hover:no-underline"
              >
                Accéder à mon espace →
              </Link>
              {user.role !== 'UTILISATEUR' && (
                <Link
                  to="/administration"
                  className="px-4 py-2 text-xs font-medium bg-primary-subtle text-primary rounded-md hover:bg-primary-subtle-hover hover:text-primary hover:no-underline"
                >
                  Ouvrir le back-office →
                </Link>
              )}
            </div>
          </div>
        ) : (
          <div className="mt-6 space-y-4">
            {(localError || authError) && (
              <p role="alert" className="text-xs text-status-danger bg-status-danger-subtle px-3 py-2.5 rounded-md">
                {localError || authError}
              </p>
            )}

            <button
              type="button"
              disabled={submitting}
              onClick={handleGoogleAuth}
              className="w-full py-3 px-4 text-sm font-medium bg-primary text-white rounded-md hover:bg-primary-hover disabled:opacity-60 flex items-center justify-center gap-2.5 cursor-pointer"
            >
              <User className="w-4 h-4" aria-hidden="true" />
              <span>{submitting ? 'Authentification en cours…' : 'Continuer avec Google'}</span>
            </button>

            <p className="text-xs text-muted-foreground leading-relaxed">
              Votre profil est synchronisé de façon sécurisée. Les membres habilités du comité éditorial accèdent automatiquement au back-office selon leur rôle attribué.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

export function PersonalSpacePage() {
  const location = useLocation();
  const {
    user,
    signOut,
    bookmarks,
    toggleBookmark,
    assignBookmarkCollection,
    collections,
    createCollection,
    deleteCollection,
    savedSearches,
    removeSavedSearch,
    alerts,
    addAlert,
    toggleAlertActive,
    removeAlert,
    notes,
    history,
  } = useApp();

  const initialTab = location.pathname.endsWith('/favoris')
    ? 'favoris'
    : location.pathname.endsWith('/collections')
      ? 'collections'
      : location.pathname.endsWith('/alertes')
        ? 'alertes'
        : 'apercu';

  const [activeTab, setActiveTab] = useState<'apercu' | 'favoris' | 'collections' | 'alertes'>(initialTab);
  const [colName, setColName] = useState('');
  const [colDesc, setColDesc] = useState('');
  const [alertTopic, setAlertTopic] = useState('');
  const [alertFreq, setAlertFreq] = useState<LegalAlertItem['frequency']>('HEBDOMADAIRE');
  const [colError, setColError] = useState<string | null>(null);

  const handleCreateCollection = (e: React.FormEvent) => {
    e.preventDefault();
    setColError(null);
    if (colName.trim().length < 2) {
      setColError('Indiquez un nom de dossier d’au moins 2 caractères.');
      return;
    }
    createCollection(colName, colDesc);
    setColName('');
    setColDesc('');
  };

  const handleAddAlert = async (e: React.FormEvent) => {
    e.preventDefault();
    if (alertTopic.trim().length < 3) return;
    await addAlert(alertTopic.trim(), alertFreq);
    setAlertTopic('');
  };

  const handleExportBibliography = (format: 'txt' | 'json') => {
    const content =
      format === 'json'
        ? JSON.stringify({ exportedAt: new Date().toISOString(), bookmarks, collections, notes }, null, 2)
        : [
            'SOCIALEG — RÉFÉRENCES JURIDIQUES ENREGISTRÉES (CÔTE D’IVOIRE)',
            `Exporté le ${formatFrenchDate(new Date().toISOString().slice(0, 10))}`,
            '',
            ...bookmarks.map((b, i) => `${i + 1}. [${CATEGORY_LABELS[b.type]}] ${b.reference} — ${b.title} (${b.path})`),
          ].join('\n');

    const blob = new Blob([content], { type: format === 'json' ? 'application/json' : 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `socialeg-references.${format}`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const noteEntries = Object.entries(notes).filter(([, v]) => v.trim().length > 0);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <Breadcrumbs items={[{ label: 'Accueil', to: '/' }, { label: 'Espace personnel' }]} />

      <header className="pb-6 border-b border-border flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.12em] text-muted-foreground font-medium mb-1">
            Bibliothèque personnelle — Droit social ivoirien
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-foreground">
            {user ? `Espace de ${user.name}` : 'Espace personnel'}
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            {user
              ? `${user.email}${user.organization ? ` · ${user.organization}` : ''}`
              : 'Mode session locale active : vos favoris, collections et alertes sont enregistrés sur ce navigateur.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {user ? (
            <button
              type="button"
              onClick={signOut}
              className="g-btn-tonal inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Se déconnecter</span>
            </button>
          ) : (
            <>
              <Link
                to="/connexion"
                className="g-btn-primary inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium hover:no-underline"
              >
                <User className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Se connecter</span>
              </Link>
              <Link
                to="/inscription"
                className="g-btn-tonal px-4 py-2 text-xs font-medium hover:text-primary hover:no-underline"
              >
                Créer un compte
              </Link>
            </>
          )}
        </div>
      </header>

      {/* Navigation Tabs */}
      <nav aria-label="Sections de l’espace personnel" className="mt-6 flex flex-wrap gap-1 border-b border-border">
        {[
          { id: 'apercu', label: 'Vue d’ensemble', to: '/espace-personnel' },
          { id: 'favoris', label: `Favoris (${bookmarks.length})`, to: '/espace-personnel/favoris' },
          { id: 'collections', label: `Dossiers & Collections (${collections.length})`, to: '/espace-personnel/collections' },
          { id: 'alertes', label: `Alertes & Veille (${alerts.length})`, to: '/espace-personnel/alertes' },
        ].map((tab) => (
          <Link
            key={tab.id}
            to={tab.to}
            onClick={() => setActiveTab(tab.id as typeof activeTab)}
            className={`px-4 py-2.5 text-sm border-b-2 -mb-px hover:no-underline ${
              activeTab === tab.id
                ? 'border-primary text-primary font-semibold'
                : 'border-transparent text-muted-foreground hover:text-foreground'
            }`}
          >
            {tab.label}
          </Link>
        ))}
      </nav>

      {/* Overview */}
      {activeTab === 'apercu' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mt-8">
          <div className="lg:col-span-8 space-y-8">
            <section className="g-card p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-serif text-xl font-semibold text-foreground">Historique récent de consultation</h2>
                <span className="text-xs text-muted-foreground tabular-nums">{history.length} consulté(s)</span>
              </div>
              {history.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  Aucun texte consulté durant cette session. Explorez le{' '}
                  <Link to="/codes/code-du-travail" className="text-primary underline">
                    Code du travail
                  </Link>{' '}
                  ou les{' '}
                  <Link to="/lois-reglements" className="text-primary underline">
                    lois et règlements
                  </Link>
                  .
                </p>
              ) : (
                <ul className="divide-y divide-border text-sm">
                  {history.slice(0, 8).map((h) => (
                    <li key={h.path} className="py-2.5 flex items-center justify-between gap-4">
                      <div>
                        <Link to={h.path} className="font-medium text-primary hover:underline">
                          {h.title}
                        </Link>
                        <p className="text-xs text-muted-foreground">{h.reference}</p>
                      </div>
                      <span className="text-xs text-muted-foreground tabular-nums shrink-0">
                        {formatFrenchDate(h.visitedAt.slice(0, 10))}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            <section className="g-card p-6">
              <h2 className="font-serif text-xl font-semibold text-foreground mb-4">
                Recherches sauvegardées ({savedSearches.length})
              </h2>
              {savedSearches.length === 0 ? (
                <p className="text-sm text-muted-foreground">Aucune recherche sauvegardée.</p>
              ) : (
                <ul className="divide-y divide-border text-sm">
                  {savedSearches.map((s) => (
                    <li key={s.id} className="py-3 flex items-center justify-between gap-4">
                      <Link
                        to={`/recherche${s.queryString}`}
                        className="inline-flex items-center gap-2 text-primary font-medium hover:underline"
                      >
                        <Search className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>{s.label}</span>
                      </Link>
                      <button
                        type="button"
                        onClick={() => removeSavedSearch(s.id)}
                        aria-label={`Supprimer la recherche ${s.label}`}
                        className="text-xs text-status-danger hover:underline cursor-pointer"
                      >
                        Supprimer
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            <section className="g-card p-6">
              <h2 className="font-serif text-xl font-semibold text-foreground mb-4">
                Notes personnelles sur les articles ({noteEntries.length})
              </h2>
              {noteEntries.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  Vous pouvez annoter n’importe quel article depuis sa page de lecture dans la colonne Informations.
                </p>
              ) : (
                <ul className="divide-y divide-border text-sm">
                  {noteEntries.map(([articleId, text]) => (
                    <li key={articleId} className="py-3">
                      <p className="font-mono text-xs font-semibold text-primary">{articleId}</p>
                      <p className="text-sm text-foreground mt-1">{text}</p>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>

          <aside className="lg:col-span-4 space-y-6">
            <div className="g-card p-5 space-y-3">
              <h2 className="text-xs uppercase tracking-[0.12em] font-semibold text-foreground">
                Export de références
              </h2>
              <p className="text-xs text-muted-foreground">
                Téléchargez la liste de vos textes favoris et notes personnelles au format texte ou JSON structuré.
              </p>
              <div className="flex flex-col gap-2">
                <button
                  type="button"
                  onClick={() => handleExportBibliography('txt')}
                  className="inline-flex items-center justify-center gap-2 px-3 py-2 text-xs font-medium bg-primary text-white rounded-md hover:bg-primary-hover cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Exporter en texte (.txt)</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleExportBibliography('json')}
                  className="inline-flex items-center justify-center gap-2 px-3 py-2 text-xs font-medium bg-primary-subtle text-primary rounded-md hover:bg-primary-subtle-hover hover:text-primary cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Exporter en JSON (.json)</span>
                </button>
              </div>
            </div>

            <div className="g-card p-5 space-y-2 text-xs">
              <h2 className="uppercase tracking-[0.12em] font-semibold text-foreground">Accès éditorial</h2>
              <p className="text-muted-foreground">
                Vous êtes juriste validateur ou administrateur documentaire Socialeg ?
              </p>
              <Link to="/administration" className="inline-block text-primary font-medium hover:underline">
                Ouvrir le back-office éditorial →
              </Link>
            </div>
          </aside>
        </div>
      )}

      {/* Bookmarks */}
      {activeTab === 'favoris' && (
        <section className="mt-8 g-card p-6">
          <h2 className="font-serif text-2xl font-semibold text-foreground mb-4">Textes et articles favoris</h2>
          {bookmarks.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              Aucun favori enregistré pour l’instant. Cliquez sur « Ajouter aux favoris » sur n’importe quel article ou texte.
            </p>
          ) : (
            <ul className="divide-y divide-border border-t border-b border-border">
              {bookmarks.map((b) => (
                <li key={b.id} className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <p className="text-xs text-muted-foreground uppercase tracking-wider font-medium">
                      {CATEGORY_LABELS[b.type]} · {b.reference}
                    </p>
                    <Link to={b.path} className="font-serif text-lg font-semibold text-foreground hover:text-foreground hover:underline">
                      {b.title}
                    </Link>
                  </div>
                  <div className="flex flex-wrap items-center gap-3 shrink-0">
                    <select
                      aria-label={`Classer ${b.title} dans une collection`}
                      value={b.collectionId || ''}
                      onChange={(e) => assignBookmarkCollection(b.id, e.target.value || undefined)}
                      className="border border-border bg-white rounded-md px-2.5 py-1.5 text-xs"
                    >
                      <option value="">Sans dossier</option>
                      {collections.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={() => toggleBookmark(b)}
                      aria-label={`Retirer ${b.title} des favoris`}
                      className="inline-flex items-center gap-1 text-xs text-status-danger hover:underline cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Retirer</span>
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}

      {/* Collections */}
      {activeTab === 'collections' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mt-8">
          <div className="lg:col-span-7 space-y-4">
            {collections.map((col) => {
              const items = bookmarks.filter((b) => b.collectionId === col.id);
              return (
                <article key={col.id} className="g-card p-5">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <h2 className="font-serif text-xl font-semibold text-foreground">{col.name}</h2>
                      {col.description && <p className="text-sm text-muted-foreground mt-1">{col.description}</p>}
                    </div>
                    <button
                      type="button"
                      onClick={() => deleteCollection(col.id)}
                      aria-label={`Supprimer le dossier ${col.name}`}
                      className="text-xs text-status-danger hover:underline cursor-pointer"
                    >
                      Supprimer
                    </button>
                  </div>
                  <div className="mt-4 pt-3 border-t border-border">
                    {items.length === 0 ? (
                      <p className="text-xs text-muted-foreground">
                        Aucun favori classé dans ce dossier. Classez vos textes depuis l’onglet Favoris.
                      </p>
                    ) : (
                      <ul className="space-y-1.5 text-sm">
                        {items.map((it) => (
                          <li key={it.id} className="flex items-center gap-2">
                            <Bookmark className="w-3.5 h-3.5 text-primary" />
                            <Link to={it.path} className="text-primary hover:underline">
                              {it.reference} — {it.title}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </article>
              );
            })}
          </div>

          <div className="lg:col-span-5">
            <form onSubmit={handleCreateCollection} className="g-card p-6 space-y-4">
              <div className="flex items-center gap-2 text-foreground">
                <FolderPlus className="w-4 h-4 text-primary" aria-hidden="true" />
                <h2 className="font-serif text-lg font-semibold text-foreground">Nouveau dossier thématique</h2>
              </div>
              <div>
                <label htmlFor="col-name" className="block text-xs font-medium text-foreground mb-1">
                  Intitulé du dossier *
                </label>
                <input
                  id="col-name"
                  type="text"
                  required
                  value={colName}
                  onChange={(e) => setColName(e.target.value)}
                  placeholder="Ex. Contentieux CDD 2026"
                  className="w-full border border-border bg-white rounded-md px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label htmlFor="col-desc" className="block text-xs font-medium text-foreground mb-1">
                  Description (facultative)
                </label>
                <textarea
                  id="col-desc"
                  rows={3}
                  value={colDesc}
                  onChange={(e) => setColDesc(e.target.value)}
                  className="w-full border border-border bg-white rounded-md px-3 py-2 text-sm"
                />
              </div>
              {colError && <p role="alert" className="text-xs text-status-danger">{colError}</p>}
              <button
                type="submit"
                className="px-4 py-2 text-sm font-medium bg-primary text-white rounded-md hover:bg-primary-hover cursor-pointer"
              >
                Créer le dossier
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Alerts */}
      {activeTab === 'alertes' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mt-8">
          <div className="lg:col-span-7 g-card p-6">
            <h2 className="font-serif text-2xl font-semibold text-foreground mb-4">Vos alertes de veille juridique</h2>
            {alerts.length === 0 ? (
              <p className="text-sm text-muted-foreground">Aucune alerte configurée pour le moment.</p>
            ) : (
              <ul className="divide-y divide-border border-t border-b border-border">
                {alerts.map((al) => (
                  <li key={al.id} className="py-4 flex items-center justify-between gap-4">
                    <div>
                      <p className="font-medium text-sm text-foreground">{al.topic}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        Fréquence : {al.frequency} · Statut : {al.active ? 'Active' : 'En pause'}
                      </p>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <button
                        type="button"
                        onClick={() => toggleAlertActive(al.id)}
                        className="text-xs text-primary hover:underline cursor-pointer"
                      >
                        {al.active ? 'Mettre en pause' : 'Réactiver'}
                      </button>
                      <button
                        type="button"
                        onClick={() => removeAlert(al.id)}
                        className="text-xs text-status-danger hover:underline cursor-pointer"
                      >
                        Supprimer
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="lg:col-span-5">
            <form onSubmit={handleAddAlert} className="g-card p-6 space-y-4">
              <div className="flex items-center gap-2 text-foreground">
                <Bell className="w-4 h-4 text-primary" aria-hidden="true" />
                <h2 className="font-serif text-lg font-semibold text-foreground">Créer une alerte thématique</h2>
              </div>
              <div>
                <label htmlFor="al-topic" className="block text-xs font-medium text-foreground mb-1">
                  Sujet ou référence à surveiller *
                </label>
                <input
                  id="al-topic"
                  type="text"
                  required
                  value={alertTopic}
                  onChange={(e) => setAlertTopic(e.target.value)}
                  placeholder="Ex. Décrets d’application SMIG, DISA CNPS…"
                  className="w-full border border-border bg-white rounded-md px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label htmlFor="al-freq" className="block text-xs font-medium text-foreground mb-1">
                  Fréquence de synthèse
                </label>
                <select
                  id="al-freq"
                  value={alertFreq}
                  onChange={(e) => setAlertFreq(e.target.value as LegalAlertItem['frequency'])}
                  className="w-full border border-border bg-white rounded-md px-3 py-2 text-sm"
                >
                  <option value="IMMEDIATE">Immédiate</option>
                  <option value="HEBDOMADAIRE">Hebdomadaire</option>
                  <option value="MENSUELLE">Mensuelle</option>
                </select>
              </div>
              <button
                type="submit"
                className="px-4 py-2 text-sm font-medium bg-primary text-white rounded-md hover:bg-primary-hover cursor-pointer"
              >
                Enregistrer l’alerte
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
