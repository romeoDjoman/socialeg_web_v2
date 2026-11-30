import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Bell,
  BellOff,
  BellRing,
  CheckCheck,
  CheckCircle2,
  Circle,
  Cookie,
  FileText,
  Megaphone,
  RefreshCw,
  Search,
  Send,
  ShieldCheck,
  SlidersHorizontal,
  Trash2,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { getSavedCookieConsent, saveCookieConsent } from '../components/PWAComponents';
import {
  ALL_NOTIFICATION_CATEGORIES,
  formatRelativeFrenchDate,
  NOTIFICATION_CATEGORY_META,
} from '../lib/notificationsUtils';
import type { AppNotification } from '../types/legal';

export function PrivacyAndCookiesPage() {
  const { cmsPages } = useApp();
  const page = cmsPages.find((p) => p.slug === 'confidentialite');
  const existing = getSavedCookieConsent();
  const [preferences, setPreferences] = useState(existing?.preferences ?? true);
  const [analytics, setAnalytics] = useState(existing?.analytics ?? false);
  const [savedToast, setSavedToast] = useState(false);

  const handleSave = () => {
    saveCookieConsent({ essential: true, preferences, analytics });
    setSavedToast(true);
    setTimeout(() => setSavedToast(false), 3000);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 page-transition-enter">
      <div className="mb-8">
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-brand-blue mb-2">
          <ShieldCheck className="w-4 h-4" />
          {page?.eyebrow || 'Conformité Loi n° 2013-450 (ARTCI Côte d’Ivoire) & RGPD'}
        </span>
        <h1 className="text-3xl font-semibold text-foreground">
          {page?.title || 'Politique de confidentialité & Gestion des cookies'}
        </h1>
        <p className="text-sm text-muted-foreground mt-2">
          {page?.lead ||
            'Dernière mise à jour : 2026 · Responsable de traitement : Socialeg Éditions (Abidjan, République de Côte d’Ivoire).'}
        </p>
      </div>

      {/* Cookie Preferences Panel */}
      <div className="g-card-elevated border border-border p-6 mb-8">
        <div className="flex items-center gap-2 mb-4">
          <Cookie className="w-5 h-5 text-brand-blue" />
          <h2 className="text-lg font-semibold text-foreground">Vos préférences de cookies</h2>
        </div>

        <div className="space-y-4">
          <div className="flex items-start justify-between gap-4 pb-4 border-b border-border-subtle">
            <div>
              <div className="text-sm font-semibold text-foreground">Cookies strictement essentiels</div>
              <p className="text-xs text-muted-foreground mt-0.5">
                Nécessaires à l’authentification Firebase, à la sécurité des sessions et à la vérification de votre abonnement Socialeg Pro.
              </p>
            </div>
            <span className="px-2.5 py-1 rounded bg-status-success-subtle text-status-success text-xs font-semibold shrink-0">
              Toujours actifs
            </span>
          </div>

          <label className="flex items-start justify-between gap-4 pb-4 border-b border-border-subtle cursor-pointer">
            <div>
              <div className="text-sm font-semibold text-foreground">Préférences de lecture &amp; Mode hors-ligne</div>
              <p className="text-xs text-muted-foreground mt-0.5">
                Mémorisation de la taille de police (14–22 px), du contraste Papier/Sépia/Sombre et des codes enregistrés hors connexion.
              </p>
            </div>
            <input
              type="checkbox"
              checked={preferences}
              onChange={(e) => setPreferences(e.target.checked)}
              className="mt-1 h-4 w-4 accent-[#2A4DD0]"
            />
          </label>

          <label className="flex items-start justify-between gap-4 cursor-pointer">
            <div>
              <div className="text-sm font-semibold text-foreground">Mesure d’audience anonymisée</div>
              <p className="text-xs text-muted-foreground mt-0.5">
                Statistiques agrégées de lecture des analyses et des textes les plus consultés afin d’améliorer la veille juridique.
              </p>
            </div>
            <input
              type="checkbox"
              checked={analytics}
              onChange={(e) => setAnalytics(e.target.checked)}
              className="mt-1 h-4 w-4 accent-[#2A4DD0]"
            />
          </label>
        </div>

        <div className="mt-5 flex items-center gap-3">
          <button type="button" onClick={handleSave} className="g-btn-primary px-4 py-2 text-xs font-semibold">
            Enregistrer mes préférences
          </button>
          {savedToast && (
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-status-success">
              <CheckCircle2 className="w-4 h-4" />
              Préférences enregistrées
            </span>
          )}
        </div>
      </div>

      {/* Legal Policy Text */}
      <div className="g-card-elevated border border-border p-6 sm:p-8 space-y-6 text-sm text-foreground leading-relaxed">
        {page && page.sections.length > 0 ? (
          page.sections.map((sec, idx) => (
            <section key={`${sec.heading}-${idx}`}>
              <h2 className="text-lg font-semibold text-foreground mb-2">{sec.heading}</h2>
              <p className="text-muted-foreground whitespace-pre-line">{sec.body}</p>
              {Array.isArray(sec.bullets) && sec.bullets.length > 0 && (
                <ul className="list-disc pl-5 mt-2 space-y-1 text-muted-foreground">
                  {sec.bullets.map((b, bIdx) => (
                    <li key={bIdx}>{b}</li>
                  ))}
                </ul>
              )}
            </section>
          ))
        ) : (
          <section>
            <h2 className="text-lg font-semibold text-foreground mb-2">Protection des données</h2>
            <p className="text-muted-foreground">
              Gérez vos données et votre compte depuis votre{' '}
              <Link to="/espace-personnel" className="text-brand-blue font-medium hover:underline">
                Espace personnel
              </Link>
              .
            </p>
          </section>
        )}
      </div>
    </div>
  );
}

export function TermsPage() {
  const { cmsPages } = useApp();
  const page = cmsPages.find((p) => p.slug === 'cgu');

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 page-transition-enter">
      <div className="mb-8">
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-brand-blue mb-2">
          <FileText className="w-4 h-4" />
          {page?.eyebrow || 'Cadre contractuel Socialeg'}
        </span>
        <h1 className="text-3xl font-semibold text-foreground">
          {page?.title || 'Conditions Générales d’Utilisation & d’Abonnement (CGU)'}
        </h1>
        <p className="text-sm text-muted-foreground mt-2">
          {page?.lead || 'Applicables à l’ensemble des lecteurs gratuits et des abonnés Socialeg Pro.'}
        </p>
      </div>

      <div className="g-card-elevated border border-border p-6 sm:p-8 space-y-6 text-sm text-muted-foreground leading-relaxed">
        {page && page.sections.length > 0 ? (
          page.sections.map((sec, idx) => (
            <section key={`${sec.heading}-${idx}`}>
              <h2 className="text-lg font-semibold text-foreground mb-2">{sec.heading}</h2>
              <p className="whitespace-pre-line">{sec.body}</p>
              {Array.isArray(sec.bullets) && sec.bullets.length > 0 && (
                <ul className="list-disc pl-5 mt-2 space-y-1">
                  {sec.bullets.map((b, bIdx) => (
                    <li key={bIdx}>{b}</li>
                  ))}
                </ul>
              )}
            </section>
          ))
        ) : (
          <section>
            <h2 className="text-lg font-semibold text-foreground mb-2">Cadre d’utilisation</h2>
            <p>
              Consultez les offres sur la page{' '}
              <Link to="/abonnements" className="text-brand-blue font-medium hover:underline">
                Abonnements
              </Link>
              .
            </p>
          </section>
        )}
      </div>
    </div>
  );
}

export function NotificationsPage() {
  const {
    user,
    isAdminUser,
    notifications,
    unreadNotificationsCount,
    mutedNotificationCategories,
    toggleNotificationCategoryMute,
    refreshNotifications,
    markNotificationRead,
    markNotificationUnread,
    markAllNotificationsRead,
    deleteNotification,
    broadcastNotification,
  } = useApp();

  const [filterCat, setFilterCat] = useState<'ALL' | AppNotification['category']>('ALL');
  const [statusFilter, setStatusFilter] = useState<'all' | 'unread' | 'read'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [refreshing, setRefreshing] = useState(false);

  // Browser notification permission state
  const supportsBrowserNotif = typeof window !== 'undefined' && 'Notification' in window;
  const [browserPermission, setBrowserPermission] = useState<NotificationPermission>(
    supportsBrowserNotif ? Notification.permission : 'denied'
  );

  // Admin broadcast composer state
  const [broadcastTitle, setBroadcastTitle] = useState('');
  const [broadcastBody, setBroadcastBody] = useState('');
  const [broadcastCategory, setBroadcastCategory] = useState<AppNotification['category']>('ACTUALITE');
  const [broadcastLink, setBroadcastLink] = useState('');
  const [broadcasting, setBroadcasting] = useState(false);
  const [broadcastFeedback, setBroadcastFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { ALL: notifications.length };
    for (const cat of ALL_NOTIFICATION_CATEGORIES) {
      counts[cat] = 0;
    }
    for (const n of notifications) {
      counts[n.category] = (counts[n.category] || 0) + 1;
    }
    return counts;
  }, [notifications]);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return notifications.filter((n) => {
      if (filterCat !== 'ALL' && n.category !== filterCat) return false;
      if (statusFilter === 'unread' && n.isRead) return false;
      if (statusFilter === 'read' && !n.isRead) return false;
      if (q) {
        const hay = `${n.title} ${n.body} ${n.category}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [notifications, filterCat, statusFilter, searchQuery]);

  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      await refreshNotifications();
    } finally {
      setRefreshing(false);
    }
  };

  const handleRequestBrowserPermission = async () => {
    if (!supportsBrowserNotif) return;
    try {
      const result = await Notification.requestPermission();
      setBrowserPermission(result);
    } catch {
      // Ignore browser permission errors
    }
  };

  const handleBroadcastSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBroadcastFeedback(null);
    const title = broadcastTitle.trim();
    const body = broadcastBody.trim();
    const linkPath = broadcastLink.trim();

    if (title.length < 3 || body.length < 5) {
      setBroadcastFeedback({
        type: 'error',
        text: 'Renseignez un titre (3 caractères min.) et un message (5 caractères min.).',
      });
      return;
    }

    setBroadcasting(true);
    try {
      const result = await broadcastNotification({
        title,
        body,
        category: broadcastCategory,
        linkPath: linkPath || undefined,
      });
      if (result.ok) {
        setBroadcastTitle('');
        setBroadcastBody('');
        setBroadcastLink('');
        setBroadcastFeedback({
          type: 'success',
          text: 'Notification diffusée à l’ensemble des utilisateurs Socialeg.',
        });
      } else {
        setBroadcastFeedback({
          type: 'error',
          text: result.error || 'Impossible de diffuser la notification. Vérifiez votre session administrateur.',
        });
      }
    } finally {
      setBroadcasting(false);
    }
  };

  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-8 page-transition-enter">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-border">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-brand-blue mb-1.5">
            <Bell className="w-3.5 h-3.5" aria-hidden="true" />
            Centre de notifications &amp; veille sociale
          </span>
          <h1 className="font-serif text-2xl sm:text-3xl font-semibold text-foreground">
            Notifications
            {unreadNotificationsCount > 0 && (
              <span className="ml-2.5 align-middle inline-flex items-center px-2.5 py-0.5 rounded-md bg-primary-subtle text-brand-blue font-sans text-xs font-semibold tabular-nums">
                {unreadNotificationsCount} non lue{unreadNotificationsCount > 1 ? 's' : ''}
              </span>
            )}
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Suivez en temps réel les nouveaux textes publiés, analyses juridiques, mises à jour RH et confirmations liées à votre compte.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {supportsBrowserNotif && browserPermission !== 'granted' && (
            <button
              type="button"
              onClick={handleRequestBrowserPermission}
              className="g-btn-tonal inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold cursor-pointer"
            >
              <BellRing className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Activer alertes navigateur</span>
            </button>
          )}
          <button
            type="button"
            onClick={handleRefresh}
            disabled={refreshing}
            className="g-btn-tonal inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold cursor-pointer disabled:opacity-60"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`} aria-hidden="true" />
            <span>Actualiser</span>
          </button>
          {unreadNotificationsCount > 0 && (
            <button
              type="button"
              onClick={() => markAllNotificationsRead()}
              className="g-btn-primary inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold cursor-pointer"
            >
              <CheckCheck className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Tout marquer comme lu</span>
            </button>
          )}
        </div>
      </div>

      {/* Main Layout: Feed + Preferences Sidebar */}
      <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Feed Column */}
        <div className="lg:col-span-8 space-y-4">
          {/* Search + Status Filter Bar */}
          <div className="g-card p-4 space-y-3">
            <div className="flex flex-col sm:flex-row gap-2.5">
              <div className="relative flex-1">
                <Search
                  className="w-4 h-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Rechercher une notification, un texte, un décret…"
                  aria-label="Rechercher dans vos notifications"
                  className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-border bg-surface text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-brand-blue/25"
                />
              </div>
              <div className="inline-flex rounded-lg bg-surface-secondary p-1 shrink-0">
                {(
                  [
                    { id: 'all', label: 'Toutes' },
                    { id: 'unread', label: `Non lues (${unreadNotificationsCount})` },
                    { id: 'read', label: 'Lues' },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setStatusFilter(tab.id)}
                    className={`px-3 py-1.5 rounded-md text-xs font-semibold cursor-pointer transition-colors ${
                      statusFilter === tab.id
                        ? 'bg-surface text-foreground shadow-xs'
                        : 'text-muted-foreground hover:text-foreground'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Category Filters */}
            <div className="flex flex-wrap gap-1.5 pt-1">
              <button
                type="button"
                onClick={() => setFilterCat('ALL')}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer transition-colors ${
                  filterCat === 'ALL'
                    ? 'bg-primary text-white'
                    : 'bg-surface-secondary text-muted-foreground hover:bg-surface-hover hover:text-foreground'
                }`}
              >
                Toutes ({categoryCounts.ALL || 0})
              </button>
              {ALL_NOTIFICATION_CATEGORIES.map((cat) => {
                const meta = NOTIFICATION_CATEGORY_META[cat];
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setFilterCat(cat)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer transition-colors ${
                      filterCat === cat
                        ? 'bg-primary text-white'
                        : 'bg-surface-secondary text-muted-foreground hover:bg-surface-hover hover:text-foreground'
                    }`}
                  >
                    {meta.shortLabel} ({categoryCounts[cat] || 0})
                  </button>
                );
              })}
            </div>
          </div>

          {/* Notification Cards */}
          <div className="space-y-3">
            {filtered.map((notif) => {
              const meta = NOTIFICATION_CATEGORY_META[notif.category] || NOTIFICATION_CATEGORY_META.SYSTEME;
              const isPersonal = Boolean(notif.userUid);
              return (
                <article
                  key={notif.id}
                  className={`rounded-xl border p-4 sm:p-5 transition-colors ${
                    notif.isRead
                      ? 'bg-surface border-border'
                      : 'bg-primary-subtle/25 border-brand-blue/30'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 flex-wrap mb-1.5">
                        {!notif.isRead && (
                          <span
                            aria-label="Non lue"
                            className="w-2 h-2 rounded-full bg-brand-blue shrink-0"
                          />
                        )}
                        <span className={`px-2 py-0.5 rounded text-[11px] font-semibold ${meta.badgeClass}`}>
                          {meta.label}
                        </span>
                        {isPersonal && (
                          <span className="px-2 py-0.5 rounded bg-surface-secondary text-muted-foreground text-[11px] font-medium">
                            Personnelle
                          </span>
                        )}
                        <time
                          dateTime={notif.createdAt}
                          title={new Date(notif.createdAt).toLocaleString('fr-FR')}
                          className="text-xs text-muted-foreground tabular-nums"
                        >
                          {formatRelativeFrenchDate(notif.createdAt)}
                        </time>
                      </div>

                      <h2 className="text-sm sm:text-base font-semibold text-foreground leading-snug">
                        {notif.title}
                      </h2>
                      <p className="text-xs sm:text-sm text-muted-foreground mt-1.5 leading-relaxed">
                        {notif.body}
                      </p>

                      <div className="mt-3 flex flex-wrap items-center gap-3">
                        {notif.linkPath && (
                          <Link
                            to={notif.linkPath}
                            onClick={() => {
                              if (!notif.isRead) markNotificationRead(notif.id);
                            }}
                            className="text-xs font-semibold text-brand-blue hover:underline"
                          >
                            Consulter →
                          </Link>
                        )}
                        <button
                          type="button"
                          onClick={() =>
                            notif.isRead ? markNotificationUnread(notif.id) : markNotificationRead(notif.id)
                          }
                          className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground hover:text-foreground cursor-pointer"
                        >
                          <Circle
                            className={`w-3 h-3 ${!notif.isRead ? 'fill-brand-blue text-brand-blue' : ''}`}
                            aria-hidden="true"
                          />
                          <span>{notif.isRead ? 'Marquer non lue' : 'Marquer comme lue'}</span>
                        </button>
                      </div>
                    </div>

                    {isPersonal && user && (
                      <button
                        type="button"
                        onClick={() => deleteNotification(notif.id)}
                        aria-label="Supprimer cette notification personnelle"
                        title="Supprimer"
                        className="p-1.5 rounded-lg text-muted-foreground hover:text-status-danger hover:bg-status-danger-subtle cursor-pointer shrink-0 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" aria-hidden="true" />
                      </button>
                    )}
                  </div>
                </article>
              );
            })}

            {filtered.length === 0 && (
              <div className="g-card p-10 text-center space-y-2">
                <BellOff className="w-6 h-6 text-muted-foreground mx-auto opacity-60" aria-hidden="true" />
                <p className="text-sm font-semibold text-foreground">
                  Aucune notification ne correspond à vos filtres.
                </p>
                <p className="text-xs text-muted-foreground">
                  Essayez d’afficher toutes les catégories ou vérifiez vos préférences de réception ci-contre.
                </p>
                {(filterCat !== 'ALL' || statusFilter !== 'all' || searchQuery) && (
                  <button
                    type="button"
                    onClick={() => {
                      setFilterCat('ALL');
                      setStatusFilter('all');
                      setSearchQuery('');
                    }}
                    className="g-btn-tonal mt-2 px-3 py-1.5 text-xs font-semibold cursor-pointer"
                  >
                    Réinitialiser les filtres
                  </button>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Right Sidebar: Preferences, Alerts shortcut, Admin Broadcast */}
        <aside className="lg:col-span-4 space-y-5">
          {/* Category Mute Preferences */}
          <div className="g-card p-5 space-y-4">
            <div className="flex items-center gap-2">
              <SlidersHorizontal className="w-4 h-4 text-brand-blue shrink-0" aria-hidden="true" />
              <h2 className="text-sm font-semibold text-foreground">Préférences de réception</h2>
            </div>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Choisissez les thématiques affichées dans votre fil et comptabilisées sur la cloche de notification.
            </p>
            <div className="space-y-2.5">
              {ALL_NOTIFICATION_CATEGORIES.map((cat) => {
                const meta = NOTIFICATION_CATEGORY_META[cat];
                const isMuted = mutedNotificationCategories.includes(cat);
                return (
                  <label
                    key={cat}
                    className="flex items-start justify-between gap-3 p-2.5 rounded-lg border border-border-subtle hover:bg-surface-secondary/60 cursor-pointer transition-colors"
                  >
                    <div className="min-w-0">
                      <span className="block text-xs font-semibold text-foreground">{meta.label}</span>
                      <span className="block text-[11px] text-muted-foreground mt-0.5 leading-snug">
                        {meta.description}
                      </span>
                    </div>
                    <input
                      type="checkbox"
                      checked={!isMuted}
                      onChange={() => toggleNotificationCategoryMute(cat)}
                      className="mt-0.5 h-4 w-4 accent-[#2A4DD0] shrink-0 cursor-pointer"
                    />
                  </label>
                );
              })}
            </div>
          </div>

          {/* Personalized Legal Watch Alerts Shortcut */}
          <div className="g-card p-5 space-y-3">
            <h2 className="text-sm font-semibold text-foreground">Alertes juridiques sur mesure</h2>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Créez des alertes ciblées sur un mot-clé, un article du Code du travail ou une convention collective pour recevoir automatiquement une notification dédiée.
            </p>
            <Link
              to={user ? '/espace-personnel/alertes' : '/connexion'}
              className="g-btn-tonal w-full inline-flex items-center justify-center gap-1.5 px-3.5 py-2 text-xs font-semibold hover:no-underline"
            >
              <Bell className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{user ? 'Gérer mes alertes juridiques' : 'Se connecter pour créer une alerte'}</span>
            </Link>
          </div>

          {/* Admin-only Broadcast Composer (strictly limited to Paul, Emmanuel & Roméo) */}
          {isAdminUser && (
            <div className="g-card p-5 space-y-3.5 border-brand-blue/25">
              <div className="flex items-center gap-2">
                <Megaphone className="w-4 h-4 text-brand-blue shrink-0" aria-hidden="true" />
                <h2 className="text-sm font-semibold text-foreground">Diffuser une notification</h2>
              </div>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Publiez une alerte immédiate visible par tous les utilisateurs de la plateforme Socialeg.
              </p>

              <form onSubmit={handleBroadcastSubmit} className="space-y-3">
                <div>
                  <label htmlFor="broadcast-cat" className="block text-xs font-medium text-foreground mb-1">
                    Catégorie
                  </label>
                  <select
                    id="broadcast-cat"
                    value={broadcastCategory}
                    onChange={(e) => setBroadcastCategory(e.target.value as AppNotification['category'])}
                    className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-brand-blue/25"
                  >
                    {ALL_NOTIFICATION_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {NOTIFICATION_CATEGORY_META[cat].label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="broadcast-title" className="block text-xs font-medium text-foreground mb-1">
                    Titre
                  </label>
                  <input
                    id="broadcast-title"
                    type="text"
                    required
                    value={broadcastTitle}
                    onChange={(e) => setBroadcastTitle(e.target.value)}
                    placeholder="Ex. Nouveau décret sur le SMIG publié au JORCI"
                    className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-brand-blue/25"
                  />
                </div>

                <div>
                  <label htmlFor="broadcast-body" className="block text-xs font-medium text-foreground mb-1">
                    Message
                  </label>
                  <textarea
                    id="broadcast-body"
                    rows={3}
                    required
                    value={broadcastBody}
                    onChange={(e) => setBroadcastBody(e.target.value)}
                    placeholder="Résumé clair de l’information ou de la mise à jour…"
                    className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-brand-blue/25"
                  />
                </div>

                <div>
                  <label htmlFor="broadcast-link" className="block text-xs font-medium text-foreground mb-1">
                    Lien interne (optionnel)
                  </label>
                  <input
                    id="broadcast-link"
                    type="text"
                    value={broadcastLink}
                    onChange={(e) => setBroadcastLink(e.target.value)}
                    placeholder="/actualites ou /outils/paie"
                    className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-brand-blue/25"
                  />
                </div>

                {broadcastFeedback && (
                  <p
                    role="status"
                    className={`text-xs font-medium rounded-lg px-3 py-2 ${
                      broadcastFeedback.type === 'success'
                        ? 'bg-status-success-subtle text-status-success'
                        : 'bg-status-danger-subtle text-status-danger'
                    }`}
                  >
                    {broadcastFeedback.text}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={broadcasting}
                  className="g-btn-primary w-full inline-flex items-center justify-center gap-1.5 px-3.5 py-2 text-xs font-semibold cursor-pointer disabled:opacity-60"
                >
                  <Send className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{broadcasting ? 'Diffusion en cours…' : 'Diffuser à tous les lecteurs'}</span>
                </button>
              </form>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
