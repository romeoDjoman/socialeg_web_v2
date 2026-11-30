import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Bell,
  Bookmark,
  CheckCheck,
  ChevronDown,
  Circle,
  Crown,
  LogIn,
  LogOut,
  Menu,
  Moon,
  RefreshCw,
  Search,
  Settings,
  Shield,
  Sun,
  User,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { OfflineIndicator, PrivacyConsentBanner, PWAInstallButton } from './PWAComponents';
import { Footer } from './Footer';
import type { EditorialMediaKey } from '../lib/editorialMedia';
import { isSafeMediaUrl } from '../data/cmsDefaults';
import { formatRelativeFrenchDate, NOTIFICATION_CATEGORY_META } from '../lib/notificationsUtils';

interface MegaMenuItem {
  label: string;
  to: string;
  description: string;
  image: string;
  meta: string;
}

export function Layout({ children }: { children: React.ReactNode }) {
  const {
    user,
    isAdminUser,
    hasProAccess,
    signOut,
    bookmarks,
    siteSettings,
    hrTools,
    editorialMedia,
    expertsEnabled,
    toolsEnabled,
    subscriptionsEnabled,
    globalDarkMode,
    toggleGlobalDarkMode,
    notifications,
    unreadNotificationsCount,
    refreshNotifications,
    markNotificationRead,
    markNotificationUnread,
    markAllNotificationsRead,
  } = useApp();
  const location = useLocation();
  const navigate = useNavigate();

  const corpusDropdownItems = useMemo<MegaMenuItem[]>(
    () => [
      {
        label: 'Codes',
        to: '/codes',
        description: 'Code du travail & Code de prévoyance sociale',
        image: editorialMedia.codeTravail,
        meta: '562 articles en libre accès',
      },
      {
        label: 'Lois et règlements',
        to: '/lois-reglements',
        description: 'Lois, ordonnances, décrets et arrêtés consolidés',
        image: editorialMedia.loisReglements,
        meta: 'Textes législatifs & décrets',
      },
      {
        label: 'Jurisprudence',
        to: '/jurisprudence',
        description: 'Décisions et orientations des juridictions sociales',
        image: editorialMedia.jurisprudence,
        meta: 'Arrêts & décisions commentées',
      },
      {
        label: 'Conventions collectives',
        to: '/conventions-collectives',
        description: 'Convention interprofessionnelle (1977) et branches',
        image: editorialMedia.conventions,
        meta: 'CCI 1977 & accords de branche',
      },
      {
        label: 'Normes internationales',
        to: '/normes-internationales',
        description: 'Conventions OIT ratifiées et instruments régionaux',
        image: editorialMedia.normesInternationales,
        meta: 'Conventions OIT applicables',
      },
      {
        label: 'Thématiques',
        to: '/thematiques',
        description: 'Encyclopédie juridique structurée par grand sujet',
        image: editorialMedia.prevoyanceSociale,
        meta: 'Dossiers pratiques sourcés',
      },
    ],
    [editorialMedia]
  );

  const ressourcesDropdownItems = useMemo<MegaMenuItem[]>(
    () => [
      {
        label: 'Revues',
        to: '/revues',
        description: 'Revues trimestrielles et magazines PDF du droit social',
        image: editorialMedia.ressourcesRevues,
        meta: 'Éditions numériques PDF',
      },
      {
        label: 'Modèles',
        to: '/modeles',
        description: 'Modèles de contrats, lettres RH, certificats et actes types',
        image: editorialMedia.ressourcesModeles,
        meta: 'Actes types prêts à l’emploi',
      },
      {
        label: 'Fiches Pratiques',
        to: '/fiches-pratiques',
        description: 'Fiches juridiques, guides opérationnels et procédures sociales',
        image: editorialMedia.ressourcesFichesPratiques,
        meta: '98 fiches & guides RH',
      },
      {
        label: 'Analyses & Doctrine',
        to: '/analyses',
        description: 'Commentaires approfondis et éclairages juridiques',
        image: editorialMedia.ressourcesDoctrine,
        meta: 'Doctrine & décryptages',
      },
    ],
    [editorialMedia]
  );

  const outilsDropdownItems = useMemo<MegaMenuItem[]>(() => {
    const activeTools = hrTools.filter((t) => t.isActive !== false);
    return activeTools.map((t) => ({
      label: t.shortTitle || t.title,
      to: `/outils/${t.slug}`,
      description: t.tagline,
      image:
        isSafeMediaUrl(t.imageUrl) ||
        editorialMedia[(t.mediaKey as EditorialMediaKey) || 'outilsSimulateur'] ||
        editorialMedia.outilsSimulateur,
      meta: t.legalRef,
    }));
  }, [hrTools, editorialMedia]);

  const navLabelAccueil = siteSettings.nav_label_accueil?.trim() || 'Accueil';
  const navLabelActualites = siteSettings.nav_label_actualites?.trim() || 'Actualité';
  const navLabelCorpus = siteSettings.nav_label_corpus?.trim() || 'Corpus';
  const navLabelRessources = siteSettings.nav_label_ressources?.trim() || 'Ressources';
  const navLabelOutils = siteSettings.nav_label_outils?.trim() || 'Outils RH';

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [corpusMenuOpen, setCorpusMenuOpen] = useState(false);
  const [resourcesMenuOpen, setResourcesMenuOpen] = useState(false);
  const [toolsMenuOpen, setToolsMenuOpen] = useState(false);
  const [hoveredCorpusIndex, setHoveredCorpusIndex] = useState(0);
  const [hoveredResourceIndex, setHoveredResourceIndex] = useState(0);
  const [hoveredToolIndex, setHoveredToolIndex] = useState(0);
  const hoveredCorpusItem = corpusDropdownItems[hoveredCorpusIndex] || corpusDropdownItems[0];
  const hoveredResourceItem = ressourcesDropdownItems[hoveredResourceIndex] || ressourcesDropdownItems[0];
  const hoveredToolItem = outilsDropdownItems[hoveredToolIndex] || outilsDropdownItems[0];
  const [mobileCorpusOpen, setMobileCorpusOpen] = useState(false);
  const [mobileResourcesOpen, setMobileResourcesOpen] = useState(false);
  const [mobileToolsOpen, setMobileToolsOpen] = useState(false);
  const [notifMenuOpen, setNotifMenuOpen] = useState(false);
  const [notifFilter, setNotifFilter] = useState<'all' | 'unread'>('all');
  const [refreshingNotifs, setRefreshingNotifs] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [headerQuery, setHeaderQuery] = useState('');
  const corpusDropdownRef = useRef<HTMLDivElement>(null);
  const resourcesDropdownRef = useRef<HTMLDivElement>(null);
  const toolsDropdownRef = useRef<HTMLDivElement>(null);
  const notifDropdownRef = useRef<HTMLDivElement>(null);
  const profileDropdownRef = useRef<HTMLDivElement>(null);

  const isHome = location.pathname === '/';
  const isCodeReader = location.pathname.startsWith('/codes/') && location.pathname !== '/codes';
  const announcementBanner = (siteSettings.announcement_banner || '').trim();

  const isCorpusActive =
    corpusDropdownItems.some(
      (item) => location.pathname === item.to || location.pathname.startsWith(`${item.to}/`)
    ) ||
    location.pathname === '/corpus' ||
    location.pathname.startsWith('/textes/');

  const isResourcesActive =
    ressourcesDropdownItems.some(
      (item) => location.pathname === item.to || location.pathname.startsWith(`${item.to}/`)
    ) ||
    location.pathname === '/ressources' ||
    location.pathname.startsWith('/ressources/');

  const isToolsActive =
    location.pathname === '/outils' || location.pathname.startsWith('/outils/');

  useEffect(() => {
    setCorpusMenuOpen(false);
    setResourcesMenuOpen(false);
    setToolsMenuOpen(false);
    setNotifMenuOpen(false);
    setProfileMenuOpen(false);
    setMobileMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!corpusMenuOpen && !resourcesMenuOpen && !toolsMenuOpen && !notifMenuOpen && !profileMenuOpen) return;
    const handlePointerDown = (event: MouseEvent) => {
      if (corpusDropdownRef.current && !corpusDropdownRef.current.contains(event.target as Node)) {
        setCorpusMenuOpen(false);
      }
      if (resourcesDropdownRef.current && !resourcesDropdownRef.current.contains(event.target as Node)) {
        setResourcesMenuOpen(false);
      }
      if (toolsDropdownRef.current && !toolsDropdownRef.current.contains(event.target as Node)) {
        setToolsMenuOpen(false);
      }
      if (notifDropdownRef.current && !notifDropdownRef.current.contains(event.target as Node)) {
        setNotifMenuOpen(false);
      }
      if (profileDropdownRef.current && !profileDropdownRef.current.contains(event.target as Node)) {
        setProfileMenuOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setCorpusMenuOpen(false);
        setResourcesMenuOpen(false);
        setToolsMenuOpen(false);
        setNotifMenuOpen(false);
        setProfileMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [corpusMenuOpen, resourcesMenuOpen, toolsMenuOpen, notifMenuOpen, profileMenuOpen]);

  const codeMatch = location.pathname.match(/^\/codes\/([^/]+)/);
  const routeTransitionKey = codeMatch ? `/codes/${codeMatch[1]}` : location.pathname;

  const handleHeaderSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = headerQuery.trim();
    navigate(q ? `/recherche?q=${encodeURIComponent(q)}` : '/recherche');
  };

  return (
    <div className="min-h-screen flex flex-col bg-surface text-foreground">
      <a
        href="#contenu-principal"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:bg-primary focus:text-white focus:px-4 focus:py-2 focus:text-sm focus:rounded-md"
      >
        Aller au contenu principal
      </a>

      {/* Optional Announcement Banner managed live from Back-Office site_settings */}
      {announcementBanner && (
        <div className="bg-primary-subtle border-b border-border text-primary text-xs no-print">
          <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-2 text-center font-medium">
            {announcementBanner}
          </div>
        </div>
      )}

      {/* Institutional Top Utility Bar */}
      <div className="bg-primary text-white text-xs no-print">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 h-8 flex items-center justify-between gap-4">
          <span className="truncate text-white/95">
            {isCodeReader
              ? 'Socialeg — Bibliothèque juridique · République de Côte d’Ivoire'
              : 'Plateforme indépendante d’information juridique · Côte d’Ivoire'}
          </span>
          <div className="hidden sm:flex items-center gap-3 text-white/90 shrink-0">
            <Link to="/sources" className="hover:text-white hover:underline whitespace-nowrap">
              Sources
            </Link>
            <span aria-hidden="true" className="text-white/40">·</span>
            <Link to="/methodologie" className="hover:text-white hover:underline whitespace-nowrap">
              Méthodologie
            </Link>
            <span aria-hidden="true" className="text-white/40">·</span>
            <Link to="/aide" className="hover:text-white hover:underline whitespace-nowrap">
              Aide
            </Link>
            <span aria-hidden="true" className="text-white/40">·</span>
            <Link to="/contact" className="hover:text-white hover:underline whitespace-nowrap">
              Contact
            </Link>
            {isAdminUser && (
              <>
                <span aria-hidden="true" className="text-white/40">·</span>
                <Link to="/administration" className="hover:text-white hover:underline whitespace-nowrap">
                  Administration
                </Link>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Main Institutional Header */}
      <header className="sticky top-0 z-40 bg-surface border-b border-border no-print">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6">
          {/* Top Masthead Row: Brand Wordmark + Search (interior) + Espace personnel */}
          <div className="h-16 flex items-center justify-between gap-4 border-b border-border-subtle">
            <Link to="/" className="group inline-flex items-center gap-2.5 hover:no-underline whitespace-nowrap shrink-0">
              <span className="w-11 h-11 rounded-lg overflow-hidden bg-primary border border-border-subtle shrink-0 inline-flex items-center justify-center">
                <img
                  src="/images/socialeg-logo-scl.jpg"
                  alt="Logo Socialeg"
                  className="w-full h-full object-cover scale-[1.34]"
                />
              </span>
              <span className="flex flex-col">
                <span className="font-sans text-[24px] leading-none font-bold tracking-tight text-primary">
                  socialeg<span className="text-brand-blue">.</span>
                </span>
                <span className="text-[11px] text-muted-foreground tracking-wide mt-0.5">
                  Le droit social
                </span>
              </span>
            </Link>

            {!isHome && (
              <form
                onSubmit={handleHeaderSearch}
                role="search"
                aria-label="Rechercher dans la bibliothèque"
                className="hidden md:flex flex-1 max-w-md mx-4"
              >
                <div className="relative w-full flex items-center bg-surface-secondary rounded-lg pl-3 pr-1.5 py-1 hover:bg-surface-hover focus-within:bg-surface focus-within:ring-2 focus-within:ring-primary/20">
                  <Search className="w-4 h-4 text-muted-foreground shrink-0" aria-hidden="true" />
                  <label htmlFor="header-library-search" className="sr-only">
                    Rechercher dans la bibliothèque
                  </label>
                  <input
                    id="header-library-search"
                    type="search"
                    value={headerQuery}
                    onChange={(e) => setHeaderQuery(e.target.value)}
                    placeholder="Texte, article (Art. 18.9), simulateur RH, modèle…"
                    className="w-full bg-transparent border-0 px-2.5 py-1 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:shadow-none focus:ring-0"
                  />
                  <button
                    type="submit"
                    aria-label="Lancer la recherche"
                    className="g-btn-primary px-3 py-1 text-xs font-medium cursor-pointer shrink-0"
                  >
                    Rechercher
                  </button>
                </div>
              </form>
            )}

            <div className="flex items-center gap-2 shrink-0">
              <div className="hidden xl:block">
                <PWAInstallButton />
              </div>

              <button
                type="button"
                onClick={toggleGlobalDarkMode}
                aria-label={globalDarkMode ? 'Passer au thème clair' : 'Passer au thème sombre'}
                title={globalDarkMode ? 'Thème clair' : 'Thème sombre'}
                className="g-btn-tonal inline-flex items-center justify-center w-9 h-9 cursor-pointer"
              >
                {globalDarkMode ? (
                  <Sun className="w-4 h-4" aria-hidden="true" />
                ) : (
                  <Moon className="w-4 h-4" aria-hidden="true" />
                )}
              </button>

              {/* Notification Center Bell */}
              <div ref={notifDropdownRef} className="relative">
                <button
                  type="button"
                  onClick={() => {
                    setProfileMenuOpen(false);
                    setNotifMenuOpen((v) => !v);
                  }}
                  aria-expanded={notifMenuOpen}
                  aria-label={
                    unreadNotificationsCount > 0
                      ? `Ouvrir les notifications (${unreadNotificationsCount} non lue${unreadNotificationsCount > 1 ? 's' : ''})`
                      : 'Ouvrir le centre de notifications'
                  }
                  title="Notifications"
                  className="g-btn-tonal relative inline-flex items-center justify-center w-9 h-9 cursor-pointer"
                >
                  <Bell className="w-4 h-4" aria-hidden="true" />
                  {unreadNotificationsCount > 0 && (
                    <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-status-danger text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
                      {unreadNotificationsCount > 9 ? '9+' : unreadNotificationsCount}
                    </span>
                  )}
                </button>

                {notifMenuOpen && (
                  <div className="g-menu absolute right-0 top-full mt-2 w-[340px] sm:w-[400px] z-50 overflow-hidden drawer-slide-enter">
                    <div className="px-4 py-3 border-b border-border bg-surface-secondary/60 flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="text-xs font-semibold uppercase tracking-wider text-foreground">
                          Notifications
                        </span>
                        {unreadNotificationsCount > 0 && (
                          <span className="px-1.5 py-0.5 rounded-md bg-primary-subtle text-brand-blue text-[11px] font-semibold tabular-nums">
                            {unreadNotificationsCount} non lue{unreadNotificationsCount > 1 ? 's' : ''}
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={async () => {
                            setRefreshingNotifs(true);
                            try {
                              await refreshNotifications();
                            } finally {
                              setRefreshingNotifs(false);
                            }
                          }}
                          aria-label="Actualiser les notifications"
                          title="Actualiser"
                          className="p-1.5 rounded-md text-muted-foreground hover:text-foreground hover:bg-surface-secondary cursor-pointer transition-colors"
                        >
                          <RefreshCw className={`w-3.5 h-3.5 ${refreshingNotifs ? 'animate-spin' : ''}`} aria-hidden="true" />
                        </button>
                        {unreadNotificationsCount > 0 && (
                          <button
                            type="button"
                            onClick={() => markAllNotificationsRead()}
                            className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-semibold text-brand-blue hover:bg-primary-subtle cursor-pointer transition-colors"
                          >
                            <CheckCheck className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Tout lire</span>
                          </button>
                        )}
                      </div>
                    </div>

                    <div className="px-4 py-2 border-b border-border-subtle flex items-center gap-1.5 bg-surface">
                      <button
                        type="button"
                        onClick={() => setNotifFilter('all')}
                        className={`px-2.5 py-1 rounded-md text-[11px] font-semibold cursor-pointer transition-colors ${
                          notifFilter === 'all'
                            ? 'bg-primary-subtle text-brand-blue'
                            : 'text-muted-foreground hover:bg-surface-secondary hover:text-foreground'
                        }`}
                      >
                        Toutes ({notifications.length})
                      </button>
                      <button
                        type="button"
                        onClick={() => setNotifFilter('unread')}
                        className={`px-2.5 py-1 rounded-md text-[11px] font-semibold cursor-pointer transition-colors ${
                          notifFilter === 'unread'
                            ? 'bg-primary-subtle text-brand-blue'
                            : 'text-muted-foreground hover:bg-surface-secondary hover:text-foreground'
                        }`}
                      >
                        Non lues ({unreadNotificationsCount})
                      </button>
                    </div>

                    <div className="max-h-96 overflow-y-auto divide-y divide-border-subtle">
                      {(() => {
                        const visibleNotifs =
                          notifFilter === 'unread'
                            ? notifications.filter((n) => !n.isRead)
                            : notifications;
                        if (visibleNotifs.length === 0) {
                          return (
                            <div className="px-4 py-8 text-center">
                              <Bell className="w-5 h-5 text-muted-foreground mx-auto mb-2 opacity-60" aria-hidden="true" />
                              <p className="text-xs font-medium text-foreground">
                                {notifFilter === 'unread'
                                  ? 'Vous êtes à jour !'
                                  : 'Aucune notification récente.'}
                              </p>
                              <p className="text-[11px] text-muted-foreground mt-0.5">
                                {notifFilter === 'unread'
                                  ? 'Toutes vos notifications ont été consultées.'
                                  : 'Les alertes et mises à jour apparaîtront ici.'}
                              </p>
                            </div>
                          );
                        }
                        return visibleNotifs.slice(0, 8).map((n) => {
                          const meta = NOTIFICATION_CATEGORY_META[n.category] || NOTIFICATION_CATEGORY_META.SYSTEME;
                          return (
                            <div
                              key={n.id}
                              className={`group flex items-start gap-2.5 px-4 py-3 transition-colors hover:bg-surface-secondary/70 ${
                                !n.isRead ? 'bg-primary-subtle/30' : ''
                              }`}
                            >
                              <Link
                                to={n.linkPath || '/notifications'}
                                onClick={() => {
                                  if (!n.isRead) markNotificationRead(n.id);
                                  setNotifMenuOpen(false);
                                }}
                                className="flex-1 min-w-0 hover:no-underline"
                              >
                                <div className="flex items-center gap-1.5 flex-wrap mb-1">
                                  {!n.isRead && (
                                    <span
                                      aria-hidden="true"
                                      className="w-2 h-2 rounded-full bg-brand-blue shrink-0"
                                    />
                                  )}
                                  <span
                                    className={`px-1.5 py-0.5 rounded text-[10px] font-semibold ${meta.badgeClass}`}
                                  >
                                    {meta.shortLabel}
                                  </span>
                                  <span className="text-[10px] text-muted-foreground tabular-nums">
                                    {formatRelativeFrenchDate(n.createdAt)}
                                  </span>
                                </div>
                                <p className="text-xs font-semibold text-foreground line-clamp-1 group-hover:text-brand-blue">
                                  {n.title}
                                </p>
                                <p className="text-[11px] text-muted-foreground mt-0.5 line-clamp-2 leading-relaxed">
                                  {n.body}
                                </p>
                              </Link>
                              <button
                                type="button"
                                onClick={() =>
                                  n.isRead ? markNotificationUnread(n.id) : markNotificationRead(n.id)
                                }
                                title={n.isRead ? 'Marquer comme non lue' : 'Marquer comme lue'}
                                aria-label={n.isRead ? 'Marquer comme non lue' : 'Marquer comme lue'}
                                className="mt-1 p-1 rounded text-muted-foreground hover:text-brand-blue hover:bg-primary-subtle cursor-pointer shrink-0 transition-colors"
                              >
                                <Circle
                                  className={`w-3 h-3 ${!n.isRead ? 'fill-brand-blue text-brand-blue' : ''}`}
                                  aria-hidden="true"
                                />
                              </button>
                            </div>
                          );
                        });
                      })()}
                    </div>
                    <div className="px-4 py-2.5 border-t border-border bg-surface-secondary flex items-center justify-between gap-2 text-xs">
                      <Link
                        to="/notifications"
                        onClick={() => setNotifMenuOpen(false)}
                        className="font-semibold text-brand-blue hover:underline"
                      >
                        Centre de notifications →
                      </Link>
                      {user && (
                        <Link
                          to="/espace-personnel/alertes"
                          onClick={() => setNotifMenuOpen(false)}
                          className="text-muted-foreground hover:text-brand-blue hover:underline"
                        >
                          Mes alertes
                        </Link>
                      )}
                    </div>
                  </div>
                )}
              </div>

              {subscriptionsEnabled && (
                <Link
                  to="/abonnements"
                  aria-label={hasProAccess ? 'Socialeg Pro actif' : 'Passer à Socialeg Pro'}
                  title={hasProAccess ? 'Socialeg Pro actif' : 'Passer à Socialeg Pro'}
                  className="relative inline-flex items-center justify-center w-9 h-9 rounded-lg bg-status-success-subtle text-status-success hover:bg-[#D5ECDF] hover:no-underline transition-colors shrink-0"
                >
                  <Crown className="w-4 h-4" aria-hidden="true" />
                  {hasProAccess && (
                    <span
                      aria-hidden="true"
                      className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-status-success"
                    />
                  )}
                </Link>
              )}

              {user ? (
                <>
                  {/* Menu Espace Profil */}
                  <div ref={profileDropdownRef} className="relative">
                    <button
                      type="button"
                      onClick={() => {
                        setNotifMenuOpen(false);
                        setProfileMenuOpen((v) => !v);
                      }}
                      aria-expanded={profileMenuOpen}
                      aria-haspopup="menu"
                      aria-label="Ouvrir le menu de votre profil"
                      className="inline-flex items-center gap-2 pl-1.5 pr-2.5 py-1.5 rounded-lg bg-primary-subtle hover:bg-primary-subtle-hover text-brand-blue text-sm font-medium cursor-pointer transition-colors shrink-0"
                    >
                      {user.avatarUrl ? (
                        <img
                          src={user.avatarUrl}
                          alt={user.name}
                          className="w-6 h-6 rounded-full object-cover border border-border-subtle shrink-0"
                        />
                      ) : (
                        <span className="w-6 h-6 rounded-full bg-primary text-white text-[11px] font-semibold inline-flex items-center justify-center shrink-0">
                          {(user.name || user.email || 'U')
                            .split(' ')
                            .map((part) => part[0])
                            .join('')
                            .slice(0, 2)
                            .toUpperCase()}
                        </span>
                      )}
                      <span className="hidden md:inline max-w-[110px] truncate">
                        {user.name.split(' ')[0]}
                      </span>
                      <ChevronDown
                        className={`w-3.5 h-3.5 shrink-0 transition-transform duration-150 ${profileMenuOpen ? 'rotate-180' : ''}`}
                        aria-hidden="true"
                      />
                    </button>

                    {profileMenuOpen && (
                      <div
                        role="menu"
                        className="g-menu absolute right-0 top-full mt-2 w-64 z-50 overflow-hidden drawer-slide-enter"
                      >
                        <div className="px-4 py-3 border-b border-border bg-surface-secondary">
                          <p className="text-sm font-semibold text-foreground truncate">{user.name}</p>
                          <p className="text-xs text-muted-foreground truncate mt-0.5">{user.email}</p>
                          <div className="flex items-center gap-2 mt-1.5">
                            <span className="text-[11px] font-medium text-brand-blue">
                              {user.role === 'UTILISATEUR' ? 'Membre Socialeg' : user.role}
                            </span>
                            {hasProAccess && (
                              <>
                                <span aria-hidden="true" className="text-border">·</span>
                                <span className="text-[11px] font-semibold text-status-success">Pro actif</span>
                              </>
                            )}
                          </div>
                        </div>

                        <div className="p-1.5 space-y-0.5">
                          <Link
                            to="/profil"
                            role="menuitem"
                            onClick={() => setProfileMenuOpen(false)}
                            className="flex items-center gap-2.5 px-3 py-2 text-sm text-foreground rounded-lg hover:bg-primary-subtle hover:text-brand-blue hover:no-underline"
                          >
                            <Settings className="w-4 h-4 shrink-0" aria-hidden="true" />
                            <span>Mon profil &amp; compte</span>
                          </Link>
                          <Link
                            to="/espace-personnel"
                            role="menuitem"
                            onClick={() => setProfileMenuOpen(false)}
                            className="flex items-center gap-2.5 px-3 py-2 text-sm text-foreground rounded-lg hover:bg-primary-subtle hover:text-brand-blue hover:no-underline"
                          >
                            <User className="w-4 h-4 shrink-0" aria-hidden="true" />
                            <span>Espace personnel</span>
                          </Link>
                          <Link
                            to="/espace-personnel/favoris"
                            role="menuitem"
                            onClick={() => setProfileMenuOpen(false)}
                            className="flex items-center justify-between gap-2 px-3 py-2 text-sm text-foreground rounded-lg hover:bg-primary-subtle hover:text-brand-blue hover:no-underline"
                          >
                            <span className="inline-flex items-center gap-2.5">
                              <Bookmark className="w-4 h-4 shrink-0" aria-hidden="true" />
                              <span>Mes favoris &amp; dossiers</span>
                            </span>
                            {bookmarks.length > 0 && (
                              <span className="text-xs font-mono text-brand-blue tabular-nums">
                                {bookmarks.length}
                              </span>
                            )}
                          </Link>
                          <Link
                            to="/espace-personnel/alertes"
                            role="menuitem"
                            onClick={() => setProfileMenuOpen(false)}
                            className="flex items-center gap-2.5 px-3 py-2 text-sm text-foreground rounded-lg hover:bg-primary-subtle hover:text-brand-blue hover:no-underline"
                          >
                            <Bell className="w-4 h-4 shrink-0" aria-hidden="true" />
                            <span>Mes alertes juridiques</span>
                          </Link>
                          {isAdminUser && (
                            <Link
                              to="/administration"
                              role="menuitem"
                              onClick={() => setProfileMenuOpen(false)}
                              className="flex items-center gap-2.5 px-3 py-2 text-sm text-foreground rounded-lg hover:bg-primary-subtle hover:text-brand-blue hover:no-underline"
                            >
                              <Shield className="w-4 h-4 shrink-0" aria-hidden="true" />
                              <span>Administration</span>
                            </Link>
                          )}
                        </div>

                        <div className="p-1.5 border-t border-border">
                          <button
                            type="button"
                            role="menuitem"
                            onClick={async () => {
                              setProfileMenuOpen(false);
                              await signOut();
                              navigate('/');
                            }}
                            className="w-full flex items-center gap-2.5 px-3 py-2 text-sm text-status-danger rounded-lg hover:bg-status-danger-subtle cursor-pointer transition-colors"
                          >
                            <LogOut className="w-4 h-4 shrink-0" aria-hidden="true" />
                            <span>Se déconnecter</span>
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </>
              ) : (
                <Link
                  to="/connexion"
                  className="g-btn-tonal inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-medium hover:text-brand-blue-hover hover:no-underline whitespace-nowrap shrink-0"
                >
                  <LogIn className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Connexion</span>
                </Link>
              )}

              <button
                type="button"
                onClick={() => setMobileMenuOpen((v) => !v)}
                aria-expanded={mobileMenuOpen}
                aria-controls="mobile-navigation-drawer"
                aria-label={mobileMenuOpen ? 'Fermer le menu de navigation' : 'Ouvrir le menu de navigation'}
                className="g-btn-tonal lg:hidden inline-flex items-center justify-center w-9 h-9 cursor-pointer"
              >
                {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>

          {/* Primary Navigation Row: Accueil, Actualité, Corpus, Ressources */}
          <nav
            aria-label="Navigation principale"
            className="hidden lg:flex items-center gap-1 h-12"
          >
            {/* 1. Accueil */}
            <NavLink
              to="/"
              end
              className={({ isActive }) =>
                `px-3.5 py-1.5 text-sm whitespace-nowrap shrink-0 rounded-md hover:no-underline ${
                  isActive
                    ? 'bg-primary-subtle text-brand-blue font-semibold'
                    : 'text-foreground font-medium hover:bg-surface-secondary hover:text-brand-blue'
                }`
              }
            >
              {navLabelAccueil}
            </NavLink>

            {/* 2. Actualité */}
            <NavLink
              to="/actualites"
              className={({ isActive }) =>
                `px-3.5 py-1.5 text-sm whitespace-nowrap shrink-0 rounded-md hover:no-underline ${
                  isActive
                    ? 'bg-primary-subtle text-brand-blue font-semibold'
                    : 'text-foreground font-medium hover:bg-surface-secondary hover:text-brand-blue'
                }`
              }
            >
              {navLabelActualites}
            </NavLink>

            {/* 3. Corpus (Super-menu cliquable -> /corpus) */}
            <div
              ref={corpusDropdownRef}
              className="relative"
              onMouseEnter={() => {
                setResourcesMenuOpen(false);
                setToolsMenuOpen(false);
                setCorpusMenuOpen(true);
              }}
              onMouseLeave={() => setCorpusMenuOpen(false)}
            >
              <Link
                to="/corpus"
                aria-expanded={corpusMenuOpen}
                aria-haspopup="menu"
                aria-controls="corpus-juridique-menu"
                onClick={() => {
                  setCorpusMenuOpen(false);
                  setResourcesMenuOpen(false);
                  setToolsMenuOpen(false);
                }}
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-sm whitespace-nowrap shrink-0 rounded-md hover:no-underline ${
                  isCorpusActive || corpusMenuOpen
                    ? 'bg-primary-subtle text-brand-blue font-semibold'
                    : 'text-foreground font-medium hover:bg-surface-secondary hover:text-brand-blue'
                }`}
              >
                <span>{navLabelCorpus}</span>
                <ChevronDown
                  className={`w-4 h-4 transition-transform duration-200 ${corpusMenuOpen ? 'rotate-180' : ''}`}
                  aria-hidden="true"
                />
              </Link>

              {corpusMenuOpen && (
                <div
                  id="corpus-juridique-menu"
                  role="menu"
                  aria-label="Corpus juridique"
                  className="drawer-slide-enter absolute left-0 top-full pt-2.5 z-50 w-[760px] max-w-[calc(100vw-2rem)]"
                >
                  <div className="bg-surface border border-border rounded-2xl shadow-[0_12px_32px_rgba(13,22,39,0.08)] overflow-hidden">
                    <div className="flex">
                      {/* Left Editorial Preview Panel */}
                      <div className="w-[236px] shrink-0 bg-surface-secondary/70 border-r border-border-subtle p-4 flex flex-col justify-between">
                        <div>
                          <div className="aspect-[4/3] w-full rounded-xl overflow-hidden bg-surface-hover">
                            <img
                              key={hoveredCorpusItem.to}
                              src={hoveredCorpusItem.image}
                              alt={hoveredCorpusItem.label}
                              referrerPolicy="no-referrer"
                              className="w-full h-full object-cover panel-fade-enter"
                            />
                          </div>
                          <p className="text-[11px] font-medium text-brand-blue mt-3">
                            {hoveredCorpusItem.meta}
                          </p>
                          <p className="font-serif text-base font-semibold text-foreground mt-0.5 leading-snug">
                            {hoveredCorpusItem.label}
                          </p>
                          <p className="text-xs text-muted-foreground mt-1 leading-relaxed">
                            {hoveredCorpusItem.description}
                          </p>
                        </div>

                        <Link
                          to={hoveredCorpusItem.to}
                          onClick={() => setCorpusMenuOpen(false)}
                          className="mt-4 inline-flex items-center gap-1.5 text-xs font-medium text-brand-blue hover:underline"
                        >
                          <span>Explorer cette rubrique</span>
                          <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                        </Link>
                      </div>

                      {/* Right Sub-menu Grid with Left Thumbnails */}
                      <div className="flex-1 p-3.5 flex flex-col justify-between">
                        <div>
                          <div className="px-2 pb-2.5 mb-2 border-b border-border-subtle flex items-center justify-between">
                            <span className="text-xs font-medium text-muted-foreground">
                              Corpus juridique consolidé
                            </span>
                            <span className="text-[11px] text-muted-foreground">Côte d’Ivoire</span>
                          </div>
                          <div className="grid grid-cols-2 gap-1.5">
                            {corpusDropdownItems.map((item, idx) => (
                              <NavLink
                                key={item.to}
                                to={item.to}
                                role="menuitem"
                                onMouseEnter={() => setHoveredCorpusIndex(idx)}
                                onFocus={() => setHoveredCorpusIndex(idx)}
                                onClick={() => setCorpusMenuOpen(false)}
                                className={({ isActive }) =>
                                  `group flex items-center gap-3 p-2 rounded-xl hover:no-underline transition-colors ${
                                    isActive
                                      ? 'bg-primary-subtle/80 text-brand-blue'
                                      : 'text-foreground hover:bg-surface-secondary'
                                  }`
                                }
                              >
                                <div className="w-14 h-11 rounded-lg overflow-hidden shrink-0 bg-surface-secondary border border-border-subtle">
                                  <img
                                    src={item.image}
                                    alt=""
                                    aria-hidden="true"
                                    referrerPolicy="no-referrer"
                                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                                  />
                                </div>
                                <div className="min-w-0">
                                  <span className="block text-sm font-semibold leading-snug text-foreground group-hover:text-brand-blue truncate">
                                    {item.label}
                                  </span>
                                  <span className="block text-xs text-muted-foreground mt-0.5 leading-snug line-clamp-2">
                                    {item.description}
                                  </span>
                                </div>
                              </NavLink>
                            ))}
                          </div>
                        </div>

                        <div className="mt-3 pt-2.5 border-t border-border-subtle px-2 flex items-center justify-between text-xs">
                          <div className="flex items-center gap-3">
                            <Link
                              to="/corpus"
                              onClick={() => setCorpusMenuOpen(false)}
                              className="text-foreground hover:text-brand-blue hover:underline font-medium"
                            >
                              Tout le corpus juridique
                            </Link>
                            <span aria-hidden="true" className="text-border">·</span>
                            <Link
                              to="/glossaire"
                              onClick={() => setCorpusMenuOpen(false)}
                              className="text-muted-foreground hover:text-brand-blue hover:underline font-medium"
                            >
                              Glossaire (A–Z)
                            </Link>
                          </div>
                          <Link
                            to="/recherche-avancee"
                            onClick={() => setCorpusMenuOpen(false)}
                            className="inline-flex items-center gap-1 text-brand-blue font-medium hover:underline"
                          >
                            <span>Recherche avancée</span>
                            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                          </Link>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* 4. Ressources (Super-menu cliquable -> /ressources) */}
            <div
              ref={resourcesDropdownRef}
              className="relative"
              onMouseEnter={() => {
                setCorpusMenuOpen(false);
                setToolsMenuOpen(false);
                setResourcesMenuOpen(true);
              }}
              onMouseLeave={() => setResourcesMenuOpen(false)}
            >
              <Link
                to="/ressources"
                aria-expanded={resourcesMenuOpen}
                aria-haspopup="menu"
                aria-controls="ressources-super-menu"
                onClick={() => {
                  setCorpusMenuOpen(false);
                  setResourcesMenuOpen(false);
                  setToolsMenuOpen(false);
                }}
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-sm whitespace-nowrap shrink-0 rounded-md hover:no-underline ${
                  isResourcesActive || resourcesMenuOpen
                    ? 'bg-primary-subtle text-brand-blue font-semibold'
                    : 'text-foreground font-medium hover:bg-surface-secondary hover:text-brand-blue'
                }`}
              >
                <span>{navLabelRessources}</span>
                <ChevronDown
                  className={`w-4 h-4 transition-transform duration-200 ${resourcesMenuOpen ? 'rotate-180' : ''}`}
                  aria-hidden="true"
                />
              </Link>

              {resourcesMenuOpen && (
                <div
                  id="ressources-super-menu"
                  role="menu"
                  aria-label="Ressources"
                  className="drawer-slide-enter absolute left-0 top-full pt-2.5 z-50 w-[700px] max-w-[calc(100vw-2rem)]"
                >
                  <div className="bg-surface border border-border rounded-2xl shadow-[0_12px_32px_rgba(13,22,39,0.08)] overflow-hidden">
                    <div className="flex">
                      {/* Left Editorial Preview Panel */}
                      <div className="w-[228px] shrink-0 bg-surface-secondary/70 border-r border-border-subtle p-4 flex flex-col justify-between">
                        <div>
                          <div className="aspect-[4/3] w-full rounded-xl overflow-hidden bg-surface-hover">
                            <img
                              key={hoveredResourceItem.to}
                              src={hoveredResourceItem.image}
                              alt={hoveredResourceItem.label}
                              referrerPolicy="no-referrer"
                              className="w-full h-full object-cover panel-fade-enter"
                            />
                          </div>
                          <p className="text-[11px] font-medium text-brand-blue mt-3">
                            {hoveredResourceItem.meta}
                          </p>
                          <p className="font-serif text-base font-semibold text-foreground mt-0.5 leading-snug">
                            {hoveredResourceItem.label}
                          </p>
                          <p className="text-xs text-muted-foreground mt-1 leading-relaxed">
                            {hoveredResourceItem.description}
                          </p>
                        </div>

                        <Link
                          to={hoveredResourceItem.to}
                          onClick={() => setResourcesMenuOpen(false)}
                          className="mt-4 inline-flex items-center gap-1.5 text-xs font-medium text-brand-blue hover:underline"
                        >
                          <span>Ouvrir {hoveredResourceItem.label}</span>
                          <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                        </Link>
                      </div>

                      {/* Right Sub-menu Items with Left Thumbnails */}
                      <div className="flex-1 p-3.5 flex flex-col justify-between">
                        <div>
                          <div className="px-2 pb-2.5 mb-2 border-b border-border-subtle flex items-center justify-between">
                            <span className="text-xs font-medium text-muted-foreground">
                              Outils, publications &amp; documentation pratique
                            </span>
                          </div>
                          <div className="grid grid-cols-1 gap-1.5">
                            {ressourcesDropdownItems.map((item, idx) => (
                              <NavLink
                                key={item.to}
                                to={item.to}
                                role="menuitem"
                                onMouseEnter={() => setHoveredResourceIndex(idx)}
                                onFocus={() => setHoveredResourceIndex(idx)}
                                onClick={() => setResourcesMenuOpen(false)}
                                className={({ isActive }) =>
                                  `group flex items-center gap-3.5 p-2 rounded-xl hover:no-underline transition-colors ${
                                    isActive
                                      ? 'bg-primary-subtle/80 text-brand-blue'
                                      : 'text-foreground hover:bg-surface-secondary'
                                  }`
                                }
                              >
                                <div className="w-16 h-12 rounded-lg overflow-hidden shrink-0 bg-surface-secondary border border-border-subtle">
                                  <img
                                    src={item.image}
                                    alt=""
                                    aria-hidden="true"
                                    referrerPolicy="no-referrer"
                                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                                  />
                                </div>
                                <div className="min-w-0 flex-1">
                                  <div className="flex items-center justify-between gap-2">
                                    <span className="text-sm font-semibold leading-snug text-foreground group-hover:text-brand-blue truncate">
                                      {item.label}
                                    </span>
                                    <span className="text-[11px] text-muted-foreground shrink-0">
                                      {item.meta}
                                    </span>
                                  </div>
                                  <span className="block text-xs text-muted-foreground mt-0.5 leading-snug line-clamp-1">
                                    {item.description}
                                  </span>
                                </div>
                              </NavLink>
                            ))}
                          </div>
                        </div>

                        <div className="mt-3 pt-2.5 border-t border-border-subtle px-2 flex items-center justify-between text-xs">
                          <Link
                            to="/ressources"
                            onClick={() => setResourcesMenuOpen(false)}
                            className="text-muted-foreground hover:text-brand-blue hover:underline font-medium"
                          >
                            Vue d’ensemble des ressources
                          </Link>
                          <Link
                            to="/abonnements"
                            onClick={() => setResourcesMenuOpen(false)}
                            className="inline-flex items-center gap-1 text-brand-blue font-medium hover:underline"
                          >
                            <span>Offre Socialeg Pro</span>
                            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                          </Link>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* 5. Outils RH (Super-menu cliquable -> /outils) */}
            {toolsEnabled && outilsDropdownItems.length > 0 && (
              <div
                ref={toolsDropdownRef}
                className="relative"
                onMouseEnter={() => {
                  setCorpusMenuOpen(false);
                  setResourcesMenuOpen(false);
                  setToolsMenuOpen(true);
                }}
                onMouseLeave={() => setToolsMenuOpen(false)}
              >
                <Link
                  to="/outils"
                  aria-expanded={toolsMenuOpen}
                  aria-haspopup="menu"
                  aria-controls="outils-rh-super-menu"
                  onClick={() => {
                    setCorpusMenuOpen(false);
                    setResourcesMenuOpen(false);
                    setToolsMenuOpen(false);
                  }}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-sm whitespace-nowrap shrink-0 rounded-md hover:no-underline ${
                    isToolsActive || toolsMenuOpen
                      ? 'bg-primary-subtle text-brand-blue font-semibold'
                      : 'text-foreground font-medium hover:bg-surface-secondary hover:text-brand-blue'
                  }`}
                >
                  <span>{navLabelOutils}</span>
                  <ChevronDown
                    className={`w-4 h-4 transition-transform duration-200 ${toolsMenuOpen ? 'rotate-180' : ''}`}
                    aria-hidden="true"
                  />
                </Link>

                {toolsMenuOpen && hoveredToolItem && (
                  <div
                    id="outils-rh-super-menu"
                    role="menu"
                    aria-label="Outils RH et simulateurs métier"
                    className="drawer-slide-enter absolute left-0 top-full pt-2.5 z-50 w-[780px] max-w-[calc(100vw-2rem)]"
                  >
                    <div className="bg-surface border border-border rounded-2xl shadow-[0_12px_32px_rgba(13,22,39,0.08)] overflow-hidden">
                      <div className="flex">
                        {/* Left Editorial Preview Panel */}
                        <div className="w-[236px] shrink-0 bg-surface-secondary/70 border-r border-border-subtle p-4 flex flex-col justify-between">
                          <div>
                            <div className="aspect-[4/3] w-full rounded-xl overflow-hidden bg-surface-hover">
                              <img
                                key={hoveredToolItem.to}
                                src={hoveredToolItem.image}
                                alt={hoveredToolItem.label}
                                referrerPolicy="no-referrer"
                                className="w-full h-full object-cover panel-fade-enter"
                              />
                            </div>
                            <p className="text-[11px] font-medium text-brand-blue mt-3">
                              {hoveredToolItem.meta}
                            </p>
                            <p className="font-serif text-base font-semibold text-foreground mt-0.5 leading-snug">
                              {hoveredToolItem.label}
                            </p>
                            <p className="text-xs text-muted-foreground mt-1 leading-relaxed">
                              {hoveredToolItem.description}
                            </p>
                          </div>

                          <Link
                            to={hoveredToolItem.to}
                            onClick={() => setToolsMenuOpen(false)}
                            className="mt-4 inline-flex items-center gap-1.5 text-xs font-medium text-brand-blue hover:underline"
                          >
                            <span>Lancer cet outil</span>
                            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                          </Link>
                        </div>

                        {/* Right Sub-menu Grid */}
                        <div className="flex-1 p-3.5 flex flex-col justify-between">
                          <div>
                            <div className="px-2 pb-2.5 mb-2 border-b border-border-subtle flex items-center justify-between">
                              <span className="text-xs font-medium text-muted-foreground">
                                Suite métier RH &amp; Simulateurs juridiques
                              </span>
                              <span className="text-[11px] text-muted-foreground">Barèmes CI 2024–2026</span>
                            </div>
                            <div className="grid grid-cols-2 gap-1.5">
                              {outilsDropdownItems.map((item, idx) => (
                                <NavLink
                                  key={item.to}
                                  to={item.to}
                                  role="menuitem"
                                  onMouseEnter={() => setHoveredToolIndex(idx)}
                                  onFocus={() => setHoveredToolIndex(idx)}
                                  onClick={() => setToolsMenuOpen(false)}
                                  className={({ isActive }) =>
                                    `group flex items-center gap-3 p-2 rounded-xl hover:no-underline transition-colors ${
                                      isActive
                                        ? 'bg-primary-subtle/80 text-brand-blue'
                                        : 'text-foreground hover:bg-surface-secondary'
                                    }`
                                  }
                                >
                                  <div className="w-14 h-11 rounded-lg overflow-hidden shrink-0 bg-surface-secondary border border-border-subtle">
                                    <img
                                      src={item.image}
                                      alt=""
                                      aria-hidden="true"
                                      referrerPolicy="no-referrer"
                                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                                    />
                                  </div>
                                  <div className="min-w-0">
                                    <span className="block text-sm font-semibold leading-snug text-foreground group-hover:text-brand-blue truncate">
                                      {item.label}
                                    </span>
                                    <span className="block text-xs text-muted-foreground mt-0.5 leading-snug line-clamp-2">
                                      {item.description}
                                    </span>
                                  </div>
                                </NavLink>
                              ))}
                            </div>
                          </div>

                          <div className="mt-3 pt-2.5 border-t border-border-subtle px-2 flex items-center justify-between text-xs">
                            <Link
                              to="/outils"
                              onClick={() => setToolsMenuOpen(false)}
                              className="text-foreground hover:text-brand-blue hover:underline font-medium"
                            >
                              Tous les simulateurs RH
                            </Link>
                            {subscriptionsEnabled && (
                              <Link
                                to="/abonnements"
                                onClick={() => setToolsMenuOpen(false)}
                                className="inline-flex items-center gap-1 text-brand-blue font-medium hover:underline"
                              >
                                <span>Accès illimité Socialeg Pro</span>
                                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                              </Link>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

            {expertsEnabled && (
              <NavLink
                to="/experts"
                className={({ isActive }) =>
                  `px-3.5 py-1.5 text-sm whitespace-nowrap shrink-0 rounded-md hover:no-underline ${
                    isActive
                      ? 'bg-primary-subtle text-brand-blue font-semibold'
                      : 'text-foreground font-medium hover:bg-surface-secondary hover:text-brand-blue'
                  }`
                }
              >
                Experts
              </NavLink>
            )}
          </nav>
        </div>

        {/* Mobile Accessible Drawer */}
        {mobileMenuOpen && (
          <div
            id="mobile-navigation-drawer"
            className="drawer-slide-enter lg:hidden bg-surface px-4 py-4 space-y-4 border-t border-border shadow-lg"
          >
            <form onSubmit={handleHeaderSearch} role="search" className="g-search-surface rounded-lg flex items-center pl-3 pr-1 py-1">
              <Search className="w-4 h-4 text-muted-foreground shrink-0" aria-hidden="true" />
              <label htmlFor="mobile-library-search" className="sr-only">
                Rechercher un texte juridique
              </label>
              <input
                id="mobile-library-search"
                type="search"
                value={headerQuery}
                onChange={(e) => setHeaderQuery(e.target.value)}
                placeholder="Mot-clé, article, loi…"
                className="flex-1 bg-transparent border-0 px-2.5 py-1.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:shadow-none"
              />
              <button
                type="submit"
                className="g-btn-primary px-3.5 py-1.5 text-xs font-medium cursor-pointer"
              >
                Rechercher
              </button>
            </form>

            <nav aria-label="Navigation mobile" className="flex flex-col gap-1">
              {/* 1. Accueil */}
              <NavLink
                to="/"
                end
                onClick={() => setMobileMenuOpen(false)}
                className={({ isActive }) =>
                  `px-3 py-2 text-sm rounded-md hover:no-underline ${
                    isActive
                      ? 'bg-primary-subtle text-primary font-semibold'
                      : 'text-foreground font-medium hover:bg-surface-secondary hover:text-primary'
                  }`
                }
              >
                {navLabelAccueil}
              </NavLink>

              {/* 2. Actualité */}
              <NavLink
                to="/actualites"
                onClick={() => setMobileMenuOpen(false)}
                className={({ isActive }) =>
                  `px-3 py-2 text-sm rounded-md hover:no-underline ${
                    isActive
                      ? 'bg-primary-subtle text-primary font-semibold'
                      : 'text-foreground font-medium hover:bg-surface-secondary hover:text-primary'
                  }`
                }
              >
                {navLabelActualites}
              </NavLink>

              {/* 3. Corpus */}
              <div>
                <div
                  className={`w-full flex items-center justify-between rounded-md ${
                    isCorpusActive
                      ? 'bg-primary-subtle text-primary font-semibold'
                      : 'text-foreground font-medium hover:bg-surface-secondary hover:text-primary'
                  }`}
                >
                  <Link
                    to="/corpus"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex-1 px-3 py-2 text-sm hover:no-underline"
                  >
                    {navLabelCorpus}
                  </Link>
                  <button
                    type="button"
                    aria-expanded={mobileCorpusOpen}
                    aria-label="Afficher les sous-rubriques Corpus"
                    onClick={() => setMobileCorpusOpen((open) => !open)}
                    className="w-9 h-9 inline-flex items-center justify-center rounded-md cursor-pointer"
                  >
                    <ChevronDown
                      className={`w-4 h-4 transition-transform duration-200 ${mobileCorpusOpen ? 'rotate-180' : ''}`}
                      aria-hidden="true"
                    />
                  </button>
                </div>
                {mobileCorpusOpen && (
                  <div className="mt-1 ml-2 pl-2 border-l border-border flex flex-col gap-1">
                    {corpusDropdownItems.map((item) => (
                      <NavLink
                        key={item.to}
                        to={item.to}
                        onClick={() => setMobileMenuOpen(false)}
                        className={({ isActive }) =>
                          `flex items-center gap-2.5 px-2.5 py-1.5 text-sm rounded-lg hover:no-underline ${
                            isActive
                              ? 'bg-primary-subtle text-primary font-semibold'
                              : 'text-foreground hover:bg-surface-secondary hover:text-primary'
                          }`
                        }
                      >
                        <img
                          src={item.image}
                          alt=""
                          aria-hidden="true"
                          referrerPolicy="no-referrer"
                          className="w-9 h-7 rounded-md object-cover shrink-0 border border-border-subtle"
                        />
                        <span className="truncate">{item.label}</span>
                      </NavLink>
                    ))}
                  </div>
                )}
              </div>

              {/* 4. Ressources */}
              <div>
                <div
                  className={`w-full flex items-center justify-between rounded-md ${
                    isResourcesActive
                      ? 'bg-primary-subtle text-primary font-semibold'
                      : 'text-foreground font-medium hover:bg-surface-secondary hover:text-primary'
                  }`}
                >
                  <Link
                    to="/ressources"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex-1 px-3 py-2 text-sm hover:no-underline"
                  >
                    {navLabelRessources}
                  </Link>
                  <button
                    type="button"
                    aria-expanded={mobileResourcesOpen}
                    aria-label="Afficher les sous-rubriques Ressources"
                    onClick={() => setMobileResourcesOpen((open) => !open)}
                    className="w-9 h-9 inline-flex items-center justify-center rounded-md cursor-pointer"
                  >
                    <ChevronDown
                      className={`w-4 h-4 transition-transform duration-200 ${mobileResourcesOpen ? 'rotate-180' : ''}`}
                      aria-hidden="true"
                    />
                  </button>
                </div>
                {mobileResourcesOpen && (
                  <div className="mt-1 ml-2 pl-2 border-l border-border flex flex-col gap-1">
                    {ressourcesDropdownItems.map((item) => (
                      <NavLink
                        key={item.to}
                        to={item.to}
                        onClick={() => setMobileMenuOpen(false)}
                        className={({ isActive }) =>
                          `flex items-center gap-2.5 px-2.5 py-1.5 text-sm rounded-lg hover:no-underline ${
                            isActive
                              ? 'bg-primary-subtle text-primary font-semibold'
                              : 'text-foreground hover:bg-surface-secondary hover:text-primary'
                          }`
                        }
                      >
                        <img
                          src={item.image}
                          alt=""
                          aria-hidden="true"
                          referrerPolicy="no-referrer"
                          className="w-9 h-7 rounded-md object-cover shrink-0 border border-border-subtle"
                        />
                        <span className="truncate">{item.label}</span>
                      </NavLink>
                    ))}
                  </div>
                )}
              </div>

              {/* 5. Outils RH */}
              {toolsEnabled && outilsDropdownItems.length > 0 && (
                <div>
                  <div
                    className={`w-full flex items-center justify-between rounded-md ${
                      isToolsActive
                        ? 'bg-primary-subtle text-primary font-semibold'
                        : 'text-foreground font-medium hover:bg-surface-secondary hover:text-primary'
                    }`}
                  >
                    <Link
                      to="/outils"
                      onClick={() => setMobileMenuOpen(false)}
                      className="flex-1 px-3 py-2 text-sm hover:no-underline"
                    >
                      {navLabelOutils}
                    </Link>
                    <button
                      type="button"
                      aria-expanded={mobileToolsOpen}
                      aria-label="Afficher les sous-rubriques Outils RH"
                      onClick={() => setMobileToolsOpen((open) => !open)}
                      className="w-9 h-9 inline-flex items-center justify-center rounded-md cursor-pointer"
                    >
                      <ChevronDown
                        className={`w-4 h-4 transition-transform duration-200 ${mobileToolsOpen ? 'rotate-180' : ''}`}
                        aria-hidden="true"
                      />
                    </button>
                  </div>
                  {mobileToolsOpen && (
                    <div className="mt-1 ml-2 pl-2 border-l border-border flex flex-col gap-1">
                      {outilsDropdownItems.map((item) => (
                        <NavLink
                          key={item.to}
                          to={item.to}
                          onClick={() => setMobileMenuOpen(false)}
                          className={({ isActive }) =>
                            `flex items-center gap-2.5 px-2.5 py-1.5 text-sm rounded-lg hover:no-underline ${
                              isActive
                                ? 'bg-primary-subtle text-primary font-semibold'
                                : 'text-foreground hover:bg-surface-secondary hover:text-primary'
                            }`
                          }
                        >
                          <img
                            src={item.image}
                            alt=""
                            aria-hidden="true"
                            referrerPolicy="no-referrer"
                            className="w-9 h-7 rounded-md object-cover shrink-0 border border-border-subtle"
                          />
                          <span className="truncate">{item.label}</span>
                        </NavLink>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {expertsEnabled && (
                <NavLink
                  to="/experts"
                  onClick={() => setMobileMenuOpen(false)}
                  className={({ isActive }) =>
                    `px-3 py-2 text-sm rounded-md hover:no-underline ${
                      isActive
                        ? 'bg-primary-subtle text-primary font-semibold'
                        : 'text-foreground font-medium hover:bg-surface-secondary hover:text-primary'
                    }`
                  }
                >
                  Experts
                </NavLink>
              )}
            </nav>

            <div className="pt-3 border-t border-border grid grid-cols-2 gap-1.5 text-xs text-muted-foreground">
              {user ? (
                <>
                  <Link to="/profil" onClick={() => setMobileMenuOpen(false)} className="px-2.5 py-2 rounded-md font-semibold text-brand-blue bg-primary-subtle hover:no-underline">
                    Mon profil ({user.name.split(' ')[0]})
                  </Link>
                  <Link to="/espace-personnel" onClick={() => setMobileMenuOpen(false)} className="px-2.5 py-2 rounded-md font-semibold text-brand-blue hover:bg-surface-secondary hover:no-underline">
                    Espace personnel
                  </Link>
                </>
              ) : (
                <>
                  <Link to="/connexion" onClick={() => setMobileMenuOpen(false)} className="px-2.5 py-2 rounded-md font-semibold text-brand-blue bg-primary-subtle hover:no-underline">
                    Connexion
                  </Link>
                  <Link to="/inscription" onClick={() => setMobileMenuOpen(false)} className="px-2.5 py-2 rounded-md font-semibold text-foreground hover:bg-surface-secondary hover:text-brand-blue hover:no-underline">
                    Créer un compte
                  </Link>
                </>
              )}
              <Link to="/abonnements" onClick={() => setMobileMenuOpen(false)} className="px-2.5 py-2 rounded-md font-semibold text-foreground hover:bg-surface-secondary hover:text-brand-blue hover:no-underline">
                Abonnements Pro
              </Link>
              <Link to="/notifications" onClick={() => setMobileMenuOpen(false)} className="px-2.5 py-2 rounded-md hover:bg-surface-secondary hover:text-brand-blue hover:no-underline">
                Notifications ({unreadNotificationsCount})
              </Link>
              <Link to="/employeurs" onClick={() => setMobileMenuOpen(false)} className="px-2.5 py-2 rounded-md hover:bg-surface-secondary hover:text-brand-blue hover:no-underline">
                Employeurs &amp; RH
              </Link>
              <Link to="/salaries" onClick={() => setMobileMenuOpen(false)} className="px-2.5 py-2 rounded-md hover:bg-surface-secondary hover:text-brand-blue hover:no-underline">
                Salariés &amp; Assurés
              </Link>
              {isAdminUser && (
                <Link to="/administration" onClick={() => setMobileMenuOpen(false)} className="px-2.5 py-2 rounded-md hover:bg-surface-secondary hover:text-brand-blue hover:no-underline">
                  Administration
                </Link>
              )}
              <Link to="/sources" onClick={() => setMobileMenuOpen(false)} className="px-2.5 py-2 rounded-md hover:bg-surface-secondary hover:text-brand-blue hover:no-underline">
                Sources juridiques
              </Link>
              <Link to="/glossaire" onClick={() => setMobileMenuOpen(false)} className="px-2.5 py-2 rounded-md hover:bg-surface-secondary hover:text-brand-blue hover:no-underline">
                Glossaire
              </Link>
              {user && (
                <button
                  type="button"
                  onClick={async () => {
                    setMobileMenuOpen(false);
                    await signOut();
                    navigate('/');
                  }}
                  className="px-2.5 py-2 rounded-md text-left font-medium text-status-danger hover:bg-status-danger-subtle cursor-pointer"
                >
                  Se déconnecter
                </button>
              )}
            </div>
            <div className="pt-2">
              <PWAInstallButton />
            </div>
          </div>
        )}
      </header>

      <OfflineIndicator />

      {/* Main Content */}
      <main id="contenu-principal" className="flex-1">
        <div key={routeTransitionKey} className="page-transition-enter">
          {children}
        </div>
      </main>

      <Footer />

      <PrivacyConsentBanner />
    </div>
  );
}
