import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  Bell,
  Bookmark,
  Calendar,
  Check,
  CreditCard,
  Crown,
  Download,
  FolderPlus,
  KeyRound,
  LogOut,
  Search,
  Trash2,
  Upload,
  User,
  WifiOff,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Breadcrumbs, CATEGORY_LABELS } from '../components/LegalBadges';
import { EmailPasswordAuthForm } from '../components/EmailPasswordAuthForm';
import { formatFrenchDate } from '../lib/versionDiff';
import type { LegalAlertItem, UserProfile } from '../types/legal';

export function AuthPage({ mode }: { mode: 'connexion' | 'inscription' }) {
  const { user, isAdminUser } = useApp();
  const navigate = useNavigate();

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
          {mode === 'connexion'
            ? 'Connexion à votre espace personnel'
            : 'Créer votre compte Socialeg'}
        </h1>
        <p className="text-sm text-muted-foreground mt-2 leading-relaxed">
          {mode === 'connexion'
            ? 'Accédez à vos favoris juridiques, dossiers thématiques, simulations RH et alertes de veille sociale.'
            : 'Inscrivez-vous en quelques secondes avec votre adresse courriel ou votre compte Google.'}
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
              {isAdminUser && (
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
            <EmailPasswordAuthForm
              initialMode={mode}
              allowRegistration={true}
              contextLabel="public"
              onModeChange={(next) => {
                navigate(next === 'connexion' ? '/connexion' : '/inscription', { replace: true });
              }}
              onAuthenticated={() => {
                navigate('/espace-personnel');
              }}
            />

            <p className="text-xs text-muted-foreground leading-relaxed pt-1">
              Votre profil est synchronisé de façon sécurisée. Les membres pré-autorisés de l’équipe éditoriale définissent leur mot de passe directement lors de leur première connexion.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

export function PersonalSpacePage() {
  const location = useLocation();
  const navigate = useNavigate();
  const {
    user,
    isAdminUser,
    hasProAccess,
    signOut,
    updateOwnProfile,
    changePassword,
    requestPasswordReset,
    deleteOwnAccount,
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
    appointments,
    subscriptions,
    payments,
    cancelActiveSubscription,
    offlineSavedIds,
    expertsEnabled,
  } = useApp();

  const resolveTabFromPath = (pathname: string): 'apercu' | 'favoris' | 'collections' | 'alertes' | 'compte' => {
    if (pathname === '/profil' || pathname.endsWith('/compte')) return 'compte';
    if (pathname.endsWith('/favoris')) return 'favoris';
    if (pathname.endsWith('/collections')) return 'collections';
    if (pathname.endsWith('/alertes')) return 'alertes';
    return 'apercu';
  };

  const [activeTab, setActiveTab] = useState<'apercu' | 'favoris' | 'collections' | 'alertes' | 'compte'>(
    resolveTabFromPath(location.pathname)
  );

  useEffect(() => {
    setActiveTab(resolveTabFromPath(location.pathname));
  }, [location.pathname]);
  const [colName, setColName] = useState('');
  const [colDesc, setColDesc] = useState('');
  const [alertTopic, setAlertTopic] = useState('');
  const [alertFreq, setAlertFreq] = useState<LegalAlertItem['frequency']>('HEBDOMADAIRE');
  const [colError, setColError] = useState<string | null>(null);

  // Account & profile editor states
  const [profileName, setProfileName] = useState(user?.name || '');
  const [profileOrg, setProfileOrg] = useState(user?.organization || '');
  const [profilePhone, setProfilePhone] = useState(user?.phone || '');
  const [profileType, setProfileType] = useState<UserProfile['profileType']>(user?.profileType || 'EMPLOYEUR_RH');
  const [profileAvatar, setProfileAvatar] = useState(user?.avatarUrl || '');
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileMsg, setProfileMsg] = useState<{ tone: 'ok' | 'err'; text: string } | null>(null);
  const [currentPwd, setCurrentPwd] = useState('');
  const [newPwd, setNewPwd] = useState('');
  const [confirmPwd, setConfirmPwd] = useState('');
  const [pwdSaving, setPwdSaving] = useState(false);
  const [pwdMsg, setPwdMsg] = useState<{ tone: 'ok' | 'err'; text: string } | null>(null);
  const [resetMsg, setResetMsg] = useState<string | null>(null);
  const [cancelSubMsg, setCancelSubMsg] = useState<string | null>(null);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [deleteConfirmText, setDeleteConfirmText] = useState('');
  const [deleteSubmitting, setDeleteSubmitting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  useEffect(() => {
    if (user) {
      setProfileName(user.name || '');
      setProfileOrg(user.organization || '');
      setProfilePhone(user.phone || '');
      setProfileType(user.profileType || 'EMPLOYEUR_RH');
      setProfileAvatar(user.avatarUrl || '');
    }
  }, [user]);

  const handleAvatarFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setProfileMsg({ tone: 'err', text: 'Veuillez sélectionner un fichier image (PNG, JPG ou WebP).' });
      return;
    }
    if (file.size > 300 * 1024) {
      setProfileMsg({ tone: 'err', text: 'L’image ne doit pas dépasser 300 Ko.' });
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setProfileAvatar(reader.result);
        setProfileMsg(null);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileSaving(true);
    setProfileMsg(null);
    const res = await updateOwnProfile({
      name: profileName.trim(),
      organization: profileOrg.trim(),
      phone: profilePhone.trim(),
      profileType,
      avatarUrl: profileAvatar.trim(),
    });
    setProfileSaving(false);
    if (res.ok) {
      setProfileMsg({ tone: 'ok', text: 'Profil mis à jour et enregistré dans PostgreSQL.' });
    } else {
      setProfileMsg({ tone: 'err', text: res.error || 'Mise à jour impossible.' });
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPwdMsg(null);
    if (newPwd.length < 8 || !/[A-Za-zÀ-ÖØ-öø-ÿ]/.test(newPwd) || !/\d/.test(newPwd)) {
      setPwdMsg({
        tone: 'err',
        text: 'Le nouveau mot de passe doit contenir au moins 8 caractères, une lettre et un chiffre.',
      });
      return;
    }
    if (newPwd !== confirmPwd) {
      setPwdMsg({ tone: 'err', text: 'Les deux mots de passe ne correspondent pas.' });
      return;
    }
    setPwdSaving(true);
    const res = await changePassword({
      currentPassword: user?.hasPassword ? currentPwd : undefined,
      newPassword: newPwd,
    });
    setPwdSaving(false);
    if (res.ok) {
      setCurrentPwd('');
      setNewPwd('');
      setConfirmPwd('');
      setPwdMsg({
        tone: 'ok',
        text: user?.hasPassword
          ? 'Votre mot de passe a été modifié avec succès.'
          : 'Mot de passe enregistré. Vous pouvez désormais vous connecter par e-mail et mot de passe.',
      });
    } else {
      setPwdMsg({ tone: 'err', text: res.error || 'Modification impossible.' });
    }
  };

  const handlePasswordReset = async () => {
    setResetMsg(null);
    const res = await requestPasswordReset();
    setResetMsg(
      res.ok
        ? `Un lien de réinitialisation a été envoyé à ${user?.email || 'votre adresse'}.`
        : res.error || 'Impossible d’envoyer le lien de réinitialisation.'
    );
  };

  const handleDeleteAccountConfirm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (deleteConfirmText.trim().toUpperCase() !== 'SUPPRIMER') {
      setDeleteError('Veuillez saisir SUPPRIMER pour confirmer.');
      return;
    }
    setDeleteError(null);
    setDeleteSubmitting(true);
    const res = await deleteOwnAccount();
    setDeleteSubmitting(false);
    if (!res.ok) {
      setDeleteError(res.error || 'Suppression impossible.');
      return;
    }
    setDeleteModalOpen(false);
    navigate('/');
  };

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
          { id: 'compte', label: 'Mon compte & Abonnement', to: '/espace-personnel/compte' },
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

            {isAdminUser && (
              <div className="g-card p-5 space-y-2 text-xs">
                <h2 className="uppercase tracking-[0.12em] font-semibold text-foreground">Accès éditorial</h2>
                <p className="text-muted-foreground">
                  Accédez à l’interface d’administration documentaire Socialeg Studio.
                </p>
                <Link to="/administration" className="inline-block text-primary font-medium hover:underline">
                  Ouvrir le back-office éditorial →
                </Link>
              </div>
            )}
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
      {/* Account, Subscription, Appointments & RGPD */}
      {activeTab === 'compte' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mt-8">
          <div className="lg:col-span-7 space-y-6">
            {/* Profile Form */}
            <section className="g-card p-6">
              <h2 className="font-serif text-2xl font-semibold text-foreground mb-1">Profil utilisateur</h2>
              <p className="text-xs text-muted-foreground mb-5">
                Personnalisez vos informations professionnelles, coordonnées et photo de profil.
              </p>

              {!user ? (
                <div className="bg-surface-secondary rounded-lg p-5 space-y-3">
                  <p className="text-sm text-foreground">
                    {expertsEnabled
                      ? 'Connectez-vous pour gérer votre profil, votre abonnement Socialeg Pro et vos rendez-vous experts.'
                      : 'Connectez-vous pour gérer votre profil, vos préférences et votre abonnement Socialeg Pro.'}
                  </p>
                  <Link
                    to="/connexion"
                    className="g-btn-primary inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold hover:no-underline"
                  >
                    <User className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Se connecter</span>
                  </Link>
                </div>
              ) : (
                <form onSubmit={handleSaveProfile} className="space-y-4">
                  <div className="flex flex-wrap items-center gap-4 pb-4 border-b border-border-subtle">
                    <div className="w-16 h-16 rounded-full bg-primary-subtle text-primary flex items-center justify-center overflow-hidden shrink-0 border border-border">
                      {profileAvatar ? (
                        <img src={profileAvatar} alt={user.name} className="w-full h-full object-cover" />
                      ) : (
                        <span className="font-serif text-xl font-bold">{user.name.slice(0, 1).toUpperCase()}</span>
                      )}
                    </div>
                    <div className="space-y-1.5">
                      <label className="g-btn-tonal inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium cursor-pointer">
                        <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Changer la photo (max 300 Ko)</span>
                        <input
                          type="file"
                          accept="image/png,image/jpeg,image/webp"
                          onChange={handleAvatarFileChange}
                          className="sr-only"
                        />
                      </label>
                      {profileAvatar && (
                        <button
                          type="button"
                          onClick={() => setProfileAvatar('')}
                          className="block text-[11px] text-status-danger hover:underline cursor-pointer"
                        >
                          Retirer la photo
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="prof-name" className="block text-xs font-medium text-foreground mb-1">
                        Nom complet *
                      </label>
                      <input
                        id="prof-name"
                        type="text"
                        required
                        value={profileName}
                        onChange={(e) => setProfileName(e.target.value)}
                        className="w-full border border-border bg-surface rounded-md px-3 py-2 text-sm text-foreground"
                      />
                    </div>
                    <div>
                      <label htmlFor="prof-org" className="block text-xs font-medium text-foreground mb-1">
                        Organisation / Entreprise / Cabinet
                      </label>
                      <input
                        id="prof-org"
                        type="text"
                        value={profileOrg}
                        onChange={(e) => setProfileOrg(e.target.value)}
                        className="w-full border border-border bg-surface rounded-md px-3 py-2 text-sm text-foreground"
                      />
                    </div>
                    <div>
                      <label htmlFor="prof-phone" className="block text-xs font-medium text-foreground mb-1">
                        Téléphone (Côte d’Ivoire / International)
                      </label>
                      <input
                        id="prof-phone"
                        type="tel"
                        value={profilePhone}
                        onChange={(e) => setProfilePhone(e.target.value)}
                        placeholder="+225 07 00 00 00 00"
                        className="w-full border border-border bg-surface rounded-md px-3 py-2 text-sm text-foreground"
                      />
                    </div>
                    <div>
                      <label htmlFor="prof-type" className="block text-xs font-medium text-foreground mb-1">
                        Profil métier
                      </label>
                      <select
                        id="prof-type"
                        value={profileType}
                        onChange={(e) => setProfileType(e.target.value as UserProfile['profileType'])}
                        className="w-full border border-border bg-surface rounded-md px-3 py-2 text-sm text-foreground"
                      >
                        <option value="EMPLOYEUR_RH">Employeur / Responsable RH</option>
                        <option value="SALARIE_ASSURE">Salarié / Assuré social</option>
                        <option value="JURISTE_AVOCAT">Juriste / Avocat / Inspecteur</option>
                        <option value="ETUDIANT_CHERCHEUR">Étudiant / Chercheur</option>
                      </select>
                    </div>
                  </div>

                  {profileMsg && (
                    <p
                      role="status"
                      className={`text-xs px-3 py-2 rounded-md ${
                        profileMsg.tone === 'ok'
                          ? 'bg-status-success-subtle text-status-success'
                          : 'bg-status-danger-subtle text-status-danger'
                      }`}
                    >
                      {profileMsg.text}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={profileSaving}
                    className="g-btn-primary inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold disabled:opacity-60 cursor-pointer"
                  >
                    <Check className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{profileSaving ? 'Enregistrement…' : 'Enregistrer les modifications'}</span>
                  </button>
                </form>
              )}
            </section>

            {/* Payments History */}
            {user && (
              <section className="g-card p-6">
                <div className="flex items-center justify-between gap-2 mb-4">
                  <h2 className="font-serif text-xl font-semibold text-foreground flex items-center gap-2">
                    <CreditCard className="w-4 h-4 text-primary" aria-hidden="true" />
                    <span>Historique des paiements ({payments.length})</span>
                  </h2>
                  <Link to="/abonnements" className="text-xs text-primary font-medium hover:underline">
                    Voir les formules →
                  </Link>
                </div>
                {payments.length === 0 ? (
                  <p className="text-sm text-muted-foreground">Aucun paiement enregistré sur votre compte.</p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs border-collapse">
                      <thead>
                        <tr className="border-b border-border text-muted-foreground">
                          <th className="py-2 pr-3 font-semibold">Date</th>
                          <th className="py-2 pr-3 font-semibold">Passerelle</th>
                          <th className="py-2 pr-3 font-semibold">Montant</th>
                          <th className="py-2 font-semibold">Statut</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-border-subtle">
                        {payments.map((pay) => (
                          <tr key={pay.id}>
                            <td className="py-2.5 pr-3 tabular-nums">
                              {formatFrenchDate(pay.createdAt.slice(0, 10))}
                            </td>
                            <td className="py-2.5 pr-3 font-mono">{pay.provider}</td>
                            <td className="py-2.5 pr-3 tabular-nums font-medium">
                              {pay.amount.toLocaleString('fr-FR')} {pay.currency}
                            </td>
                            <td className="py-2.5 font-semibold text-primary">{pay.status}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </section>
            )}

            {/* Appointments Summary */}
            {expertsEnabled && user && (
              <section className="g-card p-6">
                <div className="flex items-center justify-between gap-2 mb-4">
                  <h2 className="font-serif text-xl font-semibold text-foreground flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-primary" aria-hidden="true" />
                    <span>Mes rendez-vous experts ({appointments.length})</span>
                  </h2>
                  <Link to="/experts" className="text-xs text-primary font-medium hover:underline">
                    Prendre un rendez-vous →
                  </Link>
                </div>
                {appointments.length === 0 ? (
                  <p className="text-sm text-muted-foreground">
                    Aucun rendez-vous programmé avec un expert du droit social.
                  </p>
                ) : (
                  <ul className="divide-y divide-border text-sm">
                    {appointments.slice(0, 5).map((appt) => (
                      <li key={appt.id} className="py-3 flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <p className="font-medium text-foreground">{appt.subject}</p>
                          <p className="text-xs text-muted-foreground tabular-nums">
                            {formatFrenchDate(appt.preferredDate.slice(0, 10))}
                            {appt.expertName ? ` · ${appt.expertName}` : ''}
                          </p>
                        </div>
                        <span className="text-[11px] font-semibold px-2 py-0.5 rounded bg-surface-secondary text-primary">
                          {appt.status}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            )}
          </div>

          <aside className="lg:col-span-5 space-y-6">
            {/* Active Subscription Box */}
            <section className="g-card p-6 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-serif text-xl font-semibold text-foreground flex items-center gap-2">
                  <Crown className="w-4 h-4 text-accent" aria-hidden="true" />
                  <span>Abonnement Socialeg</span>
                </h2>
                <span
                  className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-md ${
                    hasProAccess
                      ? 'bg-status-success-subtle text-status-success'
                      : 'bg-surface-secondary text-muted-foreground'
                  }`}
                >
                  {hasProAccess ? 'Actif (Pro)' : 'Gratuit (Freemium)'}
                </span>
              </div>

              {hasProAccess ? (
                <div className="space-y-2 text-xs text-muted-foreground">
                  <p className="text-sm text-foreground font-medium">
                    Formule active : {user?.subscriptionPlan || subscriptions.find((s) => s.status === 'ACTIVE')?.plan || 'Socialeg Pro'}
                  </p>
                  {user?.subscriptionEndsAt && (
                    <p className="tabular-nums">
                      Valable jusqu’au <strong>{formatFrenchDate(user.subscriptionEndsAt.slice(0, 10))}</strong>
                    </p>
                  )}
                  <div className="pt-2 flex flex-wrap gap-2">
                    <Link to="/abonnements" className="g-btn-tonal px-3 py-1.5 text-xs font-medium hover:no-underline">
                      Gérer ma formule
                    </Link>
                    {subscriptions.some((s) => s.status === 'ACTIVE') && (
                      <button
                        type="button"
                        onClick={async () => {
                          const res = await cancelActiveSubscription();
                          setCancelSubMsg(
                            res.ok
                              ? 'Résiliation enregistrée. Votre accès reste actif jusqu’à la fin de la période en cours.'
                              : res.error || 'Résiliation impossible.'
                          );
                        }}
                        className="px-3 py-1.5 text-xs font-medium text-status-danger bg-status-danger-subtle rounded-md cursor-pointer"
                      >
                        Résilier le renouvellement
                      </button>
                    )}
                  </div>
                  {cancelSubMsg && <p className="text-xs text-primary pt-1">{cancelSubMsg}</p>}
                </div>
              ) : (
                <div className="space-y-3">
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    Vous bénéficiez gratuitement de l’accès intégral aux Codes, actualités et glossaire. Passez à Socialeg Pro pour débloquer les Analyses, Revues PDF, la CCI intégrale et les exports officiels PDF / Word.
                  </p>
                  <Link
                    to="/abonnements"
                    className="g-btn-primary inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold hover:no-underline"
                  >
                    <Crown className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Découvrir les abonnements Pro</span>
                  </Link>
                </div>
              )}
            </section>

            {/* Offline Saved Texts Summary */}
            <section className="g-card p-5 space-y-2">
              <h2 className="text-xs uppercase tracking-[0.12em] font-semibold text-foreground flex items-center gap-2">
                <WifiOff className="w-3.5 h-3.5 text-primary" aria-hidden="true" />
                <span>Lecture hors-ligne (PWA)</span>
              </h2>
              <p className="text-xs text-muted-foreground">
                <strong className="text-foreground tabular-nums">{offlineSavedIds.length}</strong> texte(s) enregistré(s) localement dans le cache de cet appareil pour une consultation sans connexion Internet.
              </p>
            </section>

            {/* Security & RGPD */}
            {user && (
              <section className="g-card p-6 space-y-5">
                <h2 className="text-xs uppercase tracking-[0.12em] font-semibold text-foreground">
                  Sécurité & Droits RGPD
                </h2>

                <form onSubmit={handleChangePassword} className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-semibold text-foreground flex items-center gap-1.5">
                      <KeyRound className="w-3.5 h-3.5 text-primary" aria-hidden="true" />
                      <span>{user.hasPassword ? 'Modifier mon mot de passe' : 'Définir un mot de passe'}</span>
                    </p>
                    <span className="text-[11px] text-muted-foreground">
                      {user.hasPassword ? 'Actif' : 'Google uniquement'}
                    </span>
                  </div>

                  {user.hasPassword && (
                    <input
                      type="password"
                      value={currentPwd}
                      onChange={(e) => setCurrentPwd(e.target.value)}
                      placeholder="Mot de passe actuel"
                      autoComplete="current-password"
                      required
                      className="w-full px-3 py-2 text-xs bg-surface border border-border rounded-md focus:outline-none focus:border-primary"
                    />
                  )}

                  <input
                    type="password"
                    value={newPwd}
                    onChange={(e) => setNewPwd(e.target.value)}
                    placeholder="Nouveau mot de passe (8 car., lettre + chiffre)"
                    autoComplete="new-password"
                    required
                    className="w-full px-3 py-2 text-xs bg-surface border border-border rounded-md focus:outline-none focus:border-primary"
                  />

                  <input
                    type="password"
                    value={confirmPwd}
                    onChange={(e) => setConfirmPwd(e.target.value)}
                    placeholder="Confirmer le nouveau mot de passe"
                    autoComplete="new-password"
                    required
                    className="w-full px-3 py-2 text-xs bg-surface border border-border rounded-md focus:outline-none focus:border-primary"
                  />

                  {pwdMsg && (
                    <p
                      className={`text-xs px-2.5 py-2 rounded-md ${
                        pwdMsg.tone === 'ok'
                          ? 'text-status-success bg-status-success-subtle'
                          : 'text-status-danger bg-status-danger-subtle'
                      }`}
                    >
                      {pwdMsg.text}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={pwdSaving}
                    className="w-full g-btn-tonal inline-flex items-center justify-center gap-2 px-3.5 py-2 text-xs font-semibold cursor-pointer disabled:opacity-60"
                  >
                    <KeyRound className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>
                      {pwdSaving
                        ? 'Enregistrement…'
                        : user.hasPassword
                          ? 'Mettre à jour le mot de passe'
                          : 'Activer la connexion par mot de passe'}
                    </span>
                  </button>
                </form>

                {user.authProvider !== 'EMAIL' && (
                  <div className="pt-3 border-t border-border-subtle space-y-2">
                    <button
                      type="button"
                      onClick={handlePasswordReset}
                      className="w-full text-xs text-muted-foreground hover:text-primary text-left cursor-pointer"
                    >
                      Envoyer un lien de réinitialisation Google / Firebase →
                    </button>
                    {resetMsg && <p className="text-xs text-primary">{resetMsg}</p>}
                  </div>
                )}

                <div className="pt-4 border-t border-border-subtle space-y-2">
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    Conformément à la loi ivoirienne n° 2013-450 relative à la protection des données à caractère personnel (ARTCI) et au RGPD, vous pouvez demander l’effacement définitif de votre compte et de vos données personnelles.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setDeleteConfirmText('');
                      setDeleteError(null);
                      setDeleteModalOpen(true);
                    }}
                    className="w-full inline-flex items-center justify-center gap-2 px-3.5 py-2 text-xs font-semibold text-status-danger bg-status-danger-subtle rounded-md hover:opacity-90 cursor-pointer"
                  >
                    <AlertTriangle className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Supprimer définitivement mon compte</span>
                  </button>
                </div>
              </section>
            )}
          </aside>
        </div>
      )}

      {/* RGPD Permanent Account Deletion Modal */}
      {deleteModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/45 p-4"
          role="alertdialog"
          aria-modal="true"
          aria-labelledby="rgpd-delete-title"
        >
          <div className="g-menu w-full max-w-md p-6 space-y-4">
            <h2 id="rgpd-delete-title" className="font-serif text-xl font-semibold text-status-danger">
              Suppression définitive du compte
            </h2>
            <p className="text-xs text-foreground leading-relaxed">
              Cette opération efface immédiatement votre profil, vos favoris, collections, alertes et notes de la base PostgreSQL. Les écritures comptables légales sont anonymisées. Cette action est irréversible.
            </p>
            <form onSubmit={handleDeleteAccountConfirm} className="space-y-3">
              <div>
                <label htmlFor="rgpd-confirm-input" className="block text-xs font-semibold text-foreground mb-1">
                  Tapez <span className="font-mono text-status-danger">SUPPRIMER</span> pour confirmer :
                </label>
                <input
                  id="rgpd-confirm-input"
                  type="text"
                  required
                  value={deleteConfirmText}
                  onChange={(e) => setDeleteConfirmText(e.target.value)}
                  placeholder="SUPPRIMER"
                  className="w-full border border-border bg-surface rounded-md px-3 py-2 text-sm text-foreground"
                />
              </div>
              {deleteError && <p className="text-xs text-status-danger">{deleteError}</p>}
              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setDeleteModalOpen(false)}
                  className="g-btn-tonal px-3.5 py-2 text-xs font-medium cursor-pointer"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  disabled={deleteSubmitting}
                  className="px-4 py-2 text-xs font-semibold bg-status-danger text-white rounded-md disabled:opacity-60 cursor-pointer"
                >
                  {deleteSubmitting ? 'Suppression…' : 'Confirmer la suppression'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
