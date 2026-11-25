import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Bell, Bookmark, Check, Download, FolderPlus, LogOut, Search, Trash2, User } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Breadcrumbs, CATEGORY_LABELS } from '../components/LegalBadges';
import { formatFrenchDate } from '../lib/versionDiff';
import type { LegalAlertItem, UserProfile } from '../types/legal';

export function AuthPage({ mode }: { mode: 'connexion' | 'inscription' }) {
  const { signIn } = useApp();
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [organization, setOrganization] = useState('');
  const [profileType, setProfileType] = useState<UserProfile['profileType']>('EMPLOYEUR_RH');
  const [showReset, setShowReset] = useState(false);
  const [resetSent, setResetSent] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!email.trim() || !email.includes('@')) {
      setErrorMsg('Veuillez saisir une adresse électronique valide.');
      return;
    }
    if (password.trim().length < 6) {
      setErrorMsg('Le mot de passe doit comporter au moins 6 caractères.');
      return;
    }
    if (mode === 'inscription' && name.trim().length < 2) {
      setErrorMsg('Veuillez renseigner votre nom complet.');
      return;
    }

    signIn({
      id: `user-${Date.now()}`,
      name: mode === 'inscription' ? name.trim() : email.split('@')[0],
      email: email.trim(),
      organization: organization.trim() || undefined,
      profileType,
      role: 'UTILISATEUR',
      emailVerified: mode === 'connexion',
    });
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

      <div className="bg-white border border-[#DDE1DC] rounded-sm p-6 sm:p-8">
        <h1 className="font-serif text-3xl font-semibold text-[#173F35]">
          {mode === 'connexion' ? 'Connexion à votre espace personnel' : 'Créer un espace personnel Socialeg'}
        </h1>
        <p className="text-sm text-[#66706A] mt-2">
          Conservez vos favoris juridiques, dossiers thématiques, recherches sauvegardées et alertes de veille sociale.
        </p>

        {showReset ? (
          <div className="mt-6 space-y-4">
            <h2 className="font-serif text-lg font-semibold text-[#202522]">Réinitialisation du mot de passe</h2>
            {resetSent ? (
              <p className="text-sm text-[#173F35] bg-[#173F35]/5 border border-[#173F35]/25 p-3 rounded-sm">
                Si un compte correspond à l’adresse indiquée, un lien de réinitialisation sécurisé vient d’être préparé.
              </p>
            ) : (
              <>
                <div>
                  <label htmlFor="reset-email" className="block text-sm font-medium text-[#202522] mb-1">
                    Adresse électronique du compte
                  </label>
                  <input
                    id="reset-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="nom@organisation.ci"
                    className="w-full border border-[#DDE1DC] rounded-sm px-3 py-2 text-sm"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => {
                    if (email.includes('@')) setResetSent(true);
                  }}
                  className="px-4 py-2 text-sm font-medium bg-[#173F35] text-white rounded-sm hover:bg-[#315B4C] cursor-pointer"
                >
                  Envoyer le lien de réinitialisation
                </button>
              </>
            )}
            <div>
              <button
                type="button"
                onClick={() => {
                  setShowReset(false);
                  setResetSent(false);
                }}
                className="text-xs text-[#173F35] hover:underline cursor-pointer"
              >
                ← Retour à la connexion
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            {mode === 'inscription' && (
              <>
                <div>
                  <label htmlFor="auth-name" className="block text-sm font-medium text-[#202522] mb-1">
                    Nom complet *
                  </label>
                  <input
                    id="auth-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Ex. Kouassi Amenan"
                    className="w-full border border-[#DDE1DC] rounded-sm px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="auth-profile" className="block text-sm font-medium text-[#202522] mb-1">
                    Profil principal
                  </label>
                  <select
                    id="auth-profile"
                    value={profileType}
                    onChange={(e) => setProfileType(e.target.value as UserProfile['profileType'])}
                    className="w-full border border-[#DDE1DC] rounded-sm px-3 py-2 text-sm bg-white"
                  >
                    <option value="EMPLOYEUR_RH">Employeur / Responsable RH</option>
                    <option value="SALARIE_ASSURE">Salarié / Assuré social</option>
                    <option value="JURISTE_AVOCAT">Juriste / Avocat / Inspecteur</option>
                    <option value="ETUDIANT_CHERCHEUR">Étudiant / Chercheur</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="auth-org" className="block text-sm font-medium text-[#202522] mb-1">
                    Organisation / Cabinet (facultatif)
                  </label>
                  <input
                    id="auth-org"
                    type="text"
                    value={organization}
                    onChange={(e) => setOrganization(e.target.value)}
                    className="w-full border border-[#DDE1DC] rounded-sm px-3 py-2 text-sm"
                  />
                </div>
              </>
            )}

            <div>
              <label htmlFor="auth-email" className="block text-sm font-medium text-[#202522] mb-1">
                Adresse électronique *
              </label>
              <input
                id="auth-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="nom@organisation.ci"
                className="w-full border border-[#DDE1DC] rounded-sm px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label htmlFor="auth-pass" className="block text-sm font-medium text-[#202522] mb-1">
                Mot de passe *
              </label>
              <input
                id="auth-pass"
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full border border-[#DDE1DC] rounded-sm px-3 py-2 text-sm"
              />
            </div>

            {errorMsg && (
              <p role="alert" className="text-xs text-[#8B2E2E] bg-[#8B2E2E]/5 border border-[#8B2E2E]/25 px-3 py-2 rounded-sm">
                {errorMsg}
              </p>
            )}

            <button
              type="submit"
              className="w-full py-2.5 text-sm font-medium bg-[#173F35] text-white rounded-sm hover:bg-[#315B4C] cursor-pointer"
            >
              {mode === 'connexion' ? 'Se connecter' : 'Créer mon espace personnel'}
            </button>

            <div className="pt-3 border-t border-[#DDE1DC] flex flex-wrap items-center justify-between gap-2 text-xs text-[#66706A]">
              {mode === 'connexion' ? (
                <>
                  <button
                    type="button"
                    onClick={() => setShowReset(true)}
                    className="text-[#173F35] hover:underline cursor-pointer"
                  >
                    Mot de passe oublié ?
                  </button>
                  <Link to="/inscription" className="text-[#173F35] font-medium hover:underline">
                    Créer un compte →
                  </Link>
                </>
              ) : (
                <Link to="/connexion" className="text-[#173F35] font-medium hover:underline">
                  Déjà inscrit ? Se connecter →
                </Link>
              )}
            </div>
          </form>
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
    verifyEmail,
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

      <header className="pb-6 border-b border-[#DDE1DC] flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.12em] text-[#66706A] font-medium mb-1">
            Bibliothèque personnelle — Droit social ivoirien
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#173F35]">
            {user ? `Espace de ${user.name}` : 'Espace personnel'}
          </h1>
          <p className="text-sm text-[#66706A] mt-1">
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
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium border border-[#DDE1DC] text-[#202522] rounded-sm hover:bg-[#F8F7F2] cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Se déconnecter</span>
            </button>
          ) : (
            <>
              <Link
                to="/connexion"
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium bg-[#173F35] text-white rounded-sm hover:bg-[#315B4C]"
              >
                <User className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Se connecter</span>
              </Link>
              <Link
                to="/inscription"
                className="px-4 py-2 text-xs font-medium border border-[#173F35] text-[#173F35] rounded-sm hover:bg-[#F8F7F2]"
              >
                Créer un compte
              </Link>
            </>
          )}
        </div>
      </header>

      {user && !user.emailVerified && (
        <div className="mt-5 border-l-2 border-[#B67D42] bg-[#F8F7F2] px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-sm">
          <span>Votre adresse électronique n’est pas encore confirmée pour les alertes par courriel.</span>
          <button
            type="button"
            onClick={verifyEmail}
            className="inline-flex items-center gap-1.5 px-3 py-1 text-xs font-medium bg-[#173F35] text-white rounded-sm hover:bg-[#315B4C] cursor-pointer"
          >
            <Check className="w-3.5 h-3.5" />
            <span>Confirmer mon adresse</span>
          </button>
        </div>
      )}

      {/* Navigation Tabs */}
      <nav aria-label="Sections de l’espace personnel" className="mt-6 flex flex-wrap gap-1 border-b border-[#DDE1DC]">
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
            className={`px-4 py-2.5 text-sm border-b-2 -mb-px ${
              activeTab === tab.id
                ? 'border-[#173F35] text-[#173F35] font-semibold'
                : 'border-transparent text-[#66706A] hover:text-[#202522]'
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
            <section className="bg-white border border-[#DDE1DC] rounded-sm p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-serif text-xl font-semibold text-[#173F35]">Historique récent de consultation</h2>
                <span className="text-xs text-[#66706A] tabular-nums">{history.length} consulté(s)</span>
              </div>
              {history.length === 0 ? (
                <p className="text-sm text-[#66706A]">
                  Aucun texte consulté durant cette session. Explorez le{' '}
                  <Link to="/codes/code-du-travail" className="text-[#173F35] underline">
                    Code du travail
                  </Link>{' '}
                  ou les{' '}
                  <Link to="/lois-reglements" className="text-[#173F35] underline">
                    lois et règlements
                  </Link>
                  .
                </p>
              ) : (
                <ul className="divide-y divide-[#DDE1DC] text-sm">
                  {history.slice(0, 8).map((h) => (
                    <li key={h.path} className="py-2.5 flex items-center justify-between gap-4">
                      <div>
                        <Link to={h.path} className="font-medium text-[#173F35] hover:underline">
                          {h.title}
                        </Link>
                        <p className="text-xs text-[#66706A]">{h.reference}</p>
                      </div>
                      <span className="text-xs text-[#66706A] tabular-nums shrink-0">
                        {formatFrenchDate(h.visitedAt.slice(0, 10))}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            <section className="bg-white border border-[#DDE1DC] rounded-sm p-6">
              <h2 className="font-serif text-xl font-semibold text-[#173F35] mb-4">
                Recherches sauvegardées ({savedSearches.length})
              </h2>
              {savedSearches.length === 0 ? (
                <p className="text-sm text-[#66706A]">Aucune recherche sauvegardée.</p>
              ) : (
                <ul className="divide-y divide-[#DDE1DC] text-sm">
                  {savedSearches.map((s) => (
                    <li key={s.id} className="py-3 flex items-center justify-between gap-4">
                      <Link
                        to={`/recherche${s.queryString}`}
                        className="inline-flex items-center gap-2 text-[#173F35] font-medium hover:underline"
                      >
                        <Search className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>{s.label}</span>
                      </Link>
                      <button
                        type="button"
                        onClick={() => removeSavedSearch(s.id)}
                        aria-label={`Supprimer la recherche ${s.label}`}
                        className="text-xs text-[#8B2E2E] hover:underline cursor-pointer"
                      >
                        Supprimer
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            <section className="bg-white border border-[#DDE1DC] rounded-sm p-6">
              <h2 className="font-serif text-xl font-semibold text-[#173F35] mb-4">
                Notes personnelles sur les articles ({noteEntries.length})
              </h2>
              {noteEntries.length === 0 ? (
                <p className="text-sm text-[#66706A]">
                  Vous pouvez annoter n’importe quel article depuis sa page de lecture dans la colonne Informations.
                </p>
              ) : (
                <ul className="divide-y divide-[#DDE1DC] text-sm">
                  {noteEntries.map(([articleId, text]) => (
                    <li key={articleId} className="py-3">
                      <p className="font-mono text-xs font-semibold text-[#173F35]">{articleId}</p>
                      <p className="text-sm text-[#202522] mt-1">{text}</p>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>

          <aside className="lg:col-span-4 space-y-6">
            <div className="bg-[#F8F7F2] border border-[#DDE1DC] rounded-sm p-5 space-y-3">
              <h2 className="text-xs uppercase tracking-[0.12em] font-semibold text-[#173F35]">
                Export de références
              </h2>
              <p className="text-xs text-[#66706A]">
                Téléchargez la liste de vos textes favoris et notes personnelles au format texte ou JSON structuré.
              </p>
              <div className="flex flex-col gap-2">
                <button
                  type="button"
                  onClick={() => handleExportBibliography('txt')}
                  className="inline-flex items-center justify-center gap-2 px-3 py-2 text-xs font-medium bg-[#173F35] text-white rounded-sm hover:bg-[#315B4C] cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Exporter en texte (.txt)</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleExportBibliography('json')}
                  className="inline-flex items-center justify-center gap-2 px-3 py-2 text-xs font-medium border border-[#173F35] text-[#173F35] bg-white rounded-sm hover:bg-[#F8F7F2] cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Exporter en JSON (.json)</span>
                </button>
              </div>
            </div>

            <div className="bg-white border border-[#DDE1DC] rounded-sm p-5 space-y-2 text-xs">
              <h2 className="uppercase tracking-[0.12em] font-semibold text-[#173F35]">Accès éditorial</h2>
              <p className="text-[#66706A]">
                Vous êtes juriste validateur ou administrateur documentaire Socialeg ?
              </p>
              <Link to="/administration" className="inline-block text-[#173F35] font-medium hover:underline">
                Ouvrir le back-office éditorial →
              </Link>
            </div>
          </aside>
        </div>
      )}

      {/* Bookmarks */}
      {activeTab === 'favoris' && (
        <section className="mt-8 bg-white border border-[#DDE1DC] rounded-sm p-6">
          <h2 className="font-serif text-2xl font-semibold text-[#173F35] mb-4">Textes et articles favoris</h2>
          {bookmarks.length === 0 ? (
            <p className="text-sm text-[#66706A]">
              Aucun favori enregistré pour l’instant. Cliquez sur « Ajouter aux favoris » sur n’importe quel article ou texte.
            </p>
          ) : (
            <ul className="divide-y divide-[#DDE1DC] border-t border-b border-[#DDE1DC]">
              {bookmarks.map((b) => (
                <li key={b.id} className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <p className="text-xs text-[#66706A] uppercase tracking-wider font-medium">
                      {CATEGORY_LABELS[b.type]} · {b.reference}
                    </p>
                    <Link to={b.path} className="font-serif text-lg font-semibold text-[#173F35] hover:underline">
                      {b.title}
                    </Link>
                  </div>
                  <div className="flex flex-wrap items-center gap-3 shrink-0">
                    <select
                      aria-label={`Classer ${b.title} dans une collection`}
                      value={b.collectionId || ''}
                      onChange={(e) => assignBookmarkCollection(b.id, e.target.value || undefined)}
                      className="border border-[#DDE1DC] bg-white rounded-sm px-2.5 py-1.5 text-xs"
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
                      className="inline-flex items-center gap-1 text-xs text-[#8B2E2E] hover:underline cursor-pointer"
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
                <article key={col.id} className="bg-white border border-[#DDE1DC] rounded-sm p-5">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <h2 className="font-serif text-xl font-semibold text-[#173F35]">{col.name}</h2>
                      {col.description && <p className="text-sm text-[#66706A] mt-1">{col.description}</p>}
                    </div>
                    <button
                      type="button"
                      onClick={() => deleteCollection(col.id)}
                      aria-label={`Supprimer le dossier ${col.name}`}
                      className="text-xs text-[#8B2E2E] hover:underline cursor-pointer"
                    >
                      Supprimer
                    </button>
                  </div>
                  <div className="mt-4 pt-3 border-t border-[#DDE1DC]">
                    {items.length === 0 ? (
                      <p className="text-xs text-[#66706A]">
                        Aucun favori classé dans ce dossier. Classez vos textes depuis l’onglet Favoris.
                      </p>
                    ) : (
                      <ul className="space-y-1.5 text-sm">
                        {items.map((it) => (
                          <li key={it.id} className="flex items-center gap-2">
                            <Bookmark className="w-3.5 h-3.5 text-[#173F35]" />
                            <Link to={it.path} className="text-[#173F35] hover:underline">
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
            <form onSubmit={handleCreateCollection} className="bg-[#F8F7F2] border border-[#DDE1DC] rounded-sm p-6 space-y-4">
              <div className="flex items-center gap-2 text-[#173F35]">
                <FolderPlus className="w-4 h-4" aria-hidden="true" />
                <h2 className="font-serif text-lg font-semibold">Nouveau dossier thématique</h2>
              </div>
              <div>
                <label htmlFor="col-name" className="block text-xs font-medium text-[#202522] mb-1">
                  Intitulé du dossier *
                </label>
                <input
                  id="col-name"
                  type="text"
                  required
                  value={colName}
                  onChange={(e) => setColName(e.target.value)}
                  placeholder="Ex. Contentieux CDD 2026"
                  className="w-full border border-[#DDE1DC] bg-white rounded-sm px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label htmlFor="col-desc" className="block text-xs font-medium text-[#202522] mb-1">
                  Description (facultative)
                </label>
                <textarea
                  id="col-desc"
                  rows={3}
                  value={colDesc}
                  onChange={(e) => setColDesc(e.target.value)}
                  className="w-full border border-[#DDE1DC] bg-white rounded-sm px-3 py-2 text-sm"
                />
              </div>
              {colError && <p role="alert" className="text-xs text-[#8B2E2E]">{colError}</p>}
              <button
                type="submit"
                className="px-4 py-2 text-sm font-medium bg-[#173F35] text-white rounded-sm hover:bg-[#315B4C] cursor-pointer"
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
          <div className="lg:col-span-7 bg-white border border-[#DDE1DC] rounded-sm p-6">
            <h2 className="font-serif text-2xl font-semibold text-[#173F35] mb-4">Vos alertes de veille juridique</h2>
            {alerts.length === 0 ? (
              <p className="text-sm text-[#66706A]">Aucune alerte configurée pour le moment.</p>
            ) : (
              <ul className="divide-y divide-[#DDE1DC] border-t border-b border-[#DDE1DC]">
                {alerts.map((al) => (
                  <li key={al.id} className="py-4 flex items-center justify-between gap-4">
                    <div>
                      <p className="font-medium text-sm text-[#202522]">{al.topic}</p>
                      <p className="text-xs text-[#66706A] mt-0.5">
                        Fréquence : {al.frequency} · Statut : {al.active ? 'Active' : 'En pause'}
                      </p>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <button
                        type="button"
                        onClick={() => toggleAlertActive(al.id)}
                        className="text-xs text-[#173F35] hover:underline cursor-pointer"
                      >
                        {al.active ? 'Mettre en pause' : 'Réactiver'}
                      </button>
                      <button
                        type="button"
                        onClick={() => removeAlert(al.id)}
                        className="text-xs text-[#8B2E2E] hover:underline cursor-pointer"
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
            <form onSubmit={handleAddAlert} className="bg-[#F8F7F2] border border-[#DDE1DC] rounded-sm p-6 space-y-4">
              <div className="flex items-center gap-2 text-[#173F35]">
                <Bell className="w-4 h-4" aria-hidden="true" />
                <h2 className="font-serif text-lg font-semibold">Créer une alerte thématique</h2>
              </div>
              <div>
                <label htmlFor="al-topic" className="block text-xs font-medium text-[#202522] mb-1">
                  Sujet ou référence à surveiller *
                </label>
                <input
                  id="al-topic"
                  type="text"
                  required
                  value={alertTopic}
                  onChange={(e) => setAlertTopic(e.target.value)}
                  placeholder="Ex. Décrets d’application SMIG, DISA CNPS…"
                  className="w-full border border-[#DDE1DC] bg-white rounded-sm px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label htmlFor="al-freq" className="block text-xs font-medium text-[#202522] mb-1">
                  Fréquence de synthèse
                </label>
                <select
                  id="al-freq"
                  value={alertFreq}
                  onChange={(e) => setAlertFreq(e.target.value as LegalAlertItem['frequency'])}
                  className="w-full border border-[#DDE1DC] bg-white rounded-sm px-3 py-2 text-sm"
                >
                  <option value="IMMEDIATE">Immédiate</option>
                  <option value="HEBDOMADAIRE">Hebdomadaire</option>
                  <option value="MENSUELLE">Mensuelle</option>
                </select>
              </div>
              <button
                type="submit"
                className="px-4 py-2 text-sm font-medium bg-[#173F35] text-white rounded-sm hover:bg-[#315B4C] cursor-pointer"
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
