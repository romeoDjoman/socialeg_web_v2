import React, { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { ArrowRight, Bell, ChevronDown, Crown, Menu, Moon, Search, Sun, User, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { OfflineIndicator, PrivacyConsentBanner, PWAInstallButton } from './PWAComponents';
import { FEATURES } from '../config/features';
import { EDITORIAL_MEDIA } from '../lib/editorialMedia';

interface MegaMenuItem {
  label: string;
  to: string;
  description: string;
  image: string;
  meta: string;
}

const CORPUS_DROPDOWN_ITEMS: MegaMenuItem[] = [
  {
    label: 'Codes',
    to: '/codes',
    description: 'Code du travail & Code de prévoyance sociale',
    image: EDITORIAL_MEDIA.codeTravail,
    meta: '562 articles en libre accès',
  },
  {
    label: 'Lois et règlements',
    to: '/lois-reglements',
    description: 'Lois, ordonnances, décrets et arrêtés consolidés',
    image: EDITORIAL_MEDIA.loisReglements,
    meta: 'Textes législatifs & décrets',
  },
  {
    label: 'Jurisprudence',
    to: '/jurisprudence',
    description: 'Décisions et orientations des juridictions sociales',
    image: EDITORIAL_MEDIA.jurisprudence,
    meta: 'Arrêts & décisions commentées',
  },
  {
    label: 'Conventions collectives',
    to: '/conventions-collectives',
    description: 'Convention interprofessionnelle (1977) et branches',
    image: EDITORIAL_MEDIA.conventions,
    meta: 'CCI 1977 & accords de branche',
  },
  {
    label: 'Normes internationales',
    to: '/normes-internationales',
    description: 'Conventions OIT ratifiées et instruments régionaux',
    image: EDITORIAL_MEDIA.normesInternationales,
    meta: 'Conventions OIT applicables',
  },
  {
    label: 'Thématiques',
    to: '/thematiques',
    description: 'Encyclopédie juridique structurée par grand sujet',
    image: EDITORIAL_MEDIA.prevoyanceSociale,
    meta: 'Dossiers pratiques sourcés',
  },
];

const RESSOURCES_DROPDOWN_ITEMS: MegaMenuItem[] = [
  {
    label: 'Revues',
    to: '/revues',
    description: 'Revues trimestrielles et magazines PDF du droit social',
    image: EDITORIAL_MEDIA.loisReglements,
    meta: 'Éditions numériques PDF',
  },
  {
    label: 'Modèles',
    to: '/modeles',
    description: 'Modèles de contrats, lettres RH, certificats et actes types',
    image: EDITORIAL_MEDIA.codeTravail,
    meta: 'Actes types prêts à l’emploi',
  },
  {
    label: 'Fiches Pratiques',
    to: '/fiches-pratiques',
    description: 'Fiches juridiques, guides opérationnels et procédures sociales',
    image: EDITORIAL_MEDIA.prevoyanceSociale,
    meta: '98 fiches & guides RH',
  },
  {
    label: 'Analyses & Doctrine',
    to: '/analyses',
    description: 'Commentaires approfondis et éclairages juridiques',
    image: EDITORIAL_MEDIA.jurisprudence,
    meta: 'Doctrine & décryptages',
  },
];

export function Layout({ children }: { children: React.ReactNode }) {
  const {
    user,
    hasProAccess,
    bookmarks,
    siteSettings,
    globalDarkMode,
    toggleGlobalDarkMode,
    notifications,
    unreadNotificationsCount,
    markNotificationRead,
    markAllNotificationsRead,
  } = useApp();
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [corpusMenuOpen, setCorpusMenuOpen] = useState(false);
  const [resourcesMenuOpen, setResourcesMenuOpen] = useState(false);
  const [hoveredCorpusItem, setHoveredCorpusItem] = useState<MegaMenuItem>(CORPUS_DROPDOWN_ITEMS[0]);
  const [hoveredResourceItem, setHoveredResourceItem] = useState<MegaMenuItem>(RESSOURCES_DROPDOWN_ITEMS[0]);
  const [mobileCorpusOpen, setMobileCorpusOpen] = useState(false);
  const [mobileResourcesOpen, setMobileResourcesOpen] = useState(false);
  const [notifMenuOpen, setNotifMenuOpen] = useState(false);
  const [headerQuery, setHeaderQuery] = useState('');
  const corpusDropdownRef = useRef<HTMLDivElement>(null);
  const resourcesDropdownRef = useRef<HTMLDivElement>(null);
  const notifDropdownRef = useRef<HTMLDivElement>(null);
  const hoverOpenedAtRef = useRef<number>(0);
  const resourcesHoverOpenedAtRef = useRef<number>(0);

  const isHome = location.pathname === '/';
  const isCodeReader = location.pathname.startsWith('/codes/') && location.pathname !== '/codes';
  const announcementBanner = (siteSettings.announcement_banner || '').trim();

  const isCorpusActive =
    CORPUS_DROPDOWN_ITEMS.some(
      (item) => location.pathname === item.to || location.pathname.startsWith(`${item.to}/`)
    ) || location.pathname.startsWith('/textes/');

  const isResourcesActive =
    RESSOURCES_DROPDOWN_ITEMS.some(
      (item) => location.pathname === item.to || location.pathname.startsWith(`${item.to}/`)
    ) ||
    location.pathname === '/ressources' ||
    location.pathname.startsWith('/ressources/');

  useEffect(() => {
    setCorpusMenuOpen(false);
    setResourcesMenuOpen(false);
    setNotifMenuOpen(false);
    setMobileMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!corpusMenuOpen && !resourcesMenuOpen && !notifMenuOpen) return;
    const handlePointerDown = (event: MouseEvent) => {
      if (corpusDropdownRef.current && !corpusDropdownRef.current.contains(event.target as Node)) {
        setCorpusMenuOpen(false);
      }
      if (resourcesDropdownRef.current && !resourcesDropdownRef.current.contains(event.target as Node)) {
        setResourcesMenuOpen(false);
      }
      if (notifDropdownRef.current && !notifDropdownRef.current.contains(event.target as Node)) {
        setNotifMenuOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setCorpusMenuOpen(false);
        setResourcesMenuOpen(false);
        setNotifMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [corpusMenuOpen, resourcesMenuOpen, notifMenuOpen]);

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
            <span aria-hidden="true" className="text-white/40">·</span>
            <Link to="/administration" className="hover:text-white hover:underline whitespace-nowrap">
              Administration
            </Link>
          </div>
        </div>
      </div>

      {/* Main Institutional Header */}
      <header className="sticky top-0 z-40 bg-surface border-b border-border no-print">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6">
          {/* Top Masthead Row: Brand Wordmark + Search (interior) + Espace personnel */}
          <div className="h-16 flex items-center justify-between gap-4 border-b border-border-subtle">
            <Link to="/" className="group flex flex-col hover:no-underline whitespace-nowrap shrink-0">
              <span className="font-sans text-[26px] leading-none font-bold tracking-tight text-primary">
                socialeg<span className="text-accent">.</span>
              </span>
              <span className="text-[11px] text-muted-foreground tracking-wide mt-0.5">
                Le droit social ivoirien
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
                    placeholder="Rechercher un texte, un article (ex. Art. 18.9)…"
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
                  onClick={() => setNotifMenuOpen((v) => !v)}
                  aria-expanded={notifMenuOpen}
                  aria-label="Ouvrir le centre de notifications"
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
                  <div className="g-menu absolute right-0 top-full mt-2 w-80 sm:w-96 z-50 overflow-hidden drawer-slide-enter">
                    <div className="px-4 py-3 border-b border-border flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold uppercase tracking-wider text-foreground">
                        Notifications ({unreadNotificationsCount})
                      </span>
                      {user && unreadNotificationsCount > 0 && (
                        <button
                          type="button"
                          onClick={() => markAllNotificationsRead()}
                          className="text-[11px] font-medium text-primary hover:underline cursor-pointer"
                        >
                          Tout marquer lu
                        </button>
                      )}
                    </div>
                    <div className="max-h-80 overflow-y-auto divide-y divide-border-subtle">
                      {notifications.length === 0 ? (
                        <p className="p-4 text-xs text-muted-foreground text-center">
                          Aucune notification récente.
                        </p>
                      ) : (
                        notifications.slice(0, 6).map((n) => (
                          <Link
                            key={n.id}
                            to={n.linkPath || '/notifications'}
                            onClick={() => {
                              if (user && !n.isRead) markNotificationRead(n.id);
                              setNotifMenuOpen(false);
                            }}
                            className={`block px-4 py-3 hover:bg-surface-secondary hover:no-underline ${
                              !n.isRead ? 'bg-primary-subtle/35' : ''
                            }`}
                          >
                            <p className="text-xs font-semibold text-foreground line-clamp-1">{n.title}</p>
                            <p className="text-[11px] text-muted-foreground mt-0.5 line-clamp-2">{n.body}</p>
                          </Link>
                        ))
                      )}
                    </div>
                    <div className="px-4 py-2.5 border-t border-border bg-surface-secondary text-center">
                      <Link
                        to="/notifications"
                        onClick={() => setNotifMenuOpen(false)}
                        className="text-xs font-semibold text-primary hover:underline"
                      >
                        Voir toutes les notifications →
                      </Link>
                    </div>
                  </div>
                )}
              </div>

              <Link
                to="/abonnements"
                className={`hidden md:inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg hover:no-underline whitespace-nowrap shrink-0 ${
                  hasProAccess
                    ? 'bg-status-success-subtle text-status-success'
                    : 'g-btn-primary'
                }`}
              >
                <Crown className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>{hasProAccess ? 'Socialeg Pro' : 'Passer Pro'}</span>
              </Link>

              <Link
                to="/espace-personnel"
                className="g-btn-tonal hidden sm:inline-flex items-center gap-2 px-3.5 py-2 text-sm font-medium hover:text-brand-blue-hover hover:no-underline whitespace-nowrap shrink-0"
              >
                <User className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>
                  {user ? user.name.split(' ')[0] : 'Espace personnel'}
                  {bookmarks.length > 0 ? ` (${bookmarks.length})` : ''}
                </span>
              </Link>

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
              Accueil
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
              Actualité
            </NavLink>

            {/* 3. Corpus (Super-menu) */}
            <div
              ref={corpusDropdownRef}
              className="relative"
              onMouseEnter={() => {
                setResourcesMenuOpen(false);
                if (!corpusMenuOpen) {
                  hoverOpenedAtRef.current = Date.now();
                  setCorpusMenuOpen(true);
                }
              }}
              onMouseLeave={() => {
                hoverOpenedAtRef.current = 0;
                setCorpusMenuOpen(false);
              }}
            >
              <button
                type="button"
                aria-expanded={corpusMenuOpen}
                aria-haspopup="menu"
                aria-controls="corpus-juridique-menu"
                onClick={() => {
                  setResourcesMenuOpen(false);
                  if (Date.now() - hoverOpenedAtRef.current < 400) {
                    setCorpusMenuOpen(true);
                    return;
                  }
                  setCorpusMenuOpen((open) => !open);
                }}
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-sm whitespace-nowrap shrink-0 rounded-md cursor-pointer ${
                  isCorpusActive || corpusMenuOpen
                    ? 'bg-primary-subtle text-brand-blue font-semibold'
                    : 'text-foreground font-medium hover:bg-surface-secondary hover:text-brand-blue'
                }`}
              >
                <span>Corpus</span>
                <ChevronDown
                  className={`w-4 h-4 transition-transform duration-200 ${corpusMenuOpen ? 'rotate-180' : ''}`}
                  aria-hidden="true"
                />
              </button>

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
                            {CORPUS_DROPDOWN_ITEMS.map((item) => (
                              <NavLink
                                key={item.to}
                                to={item.to}
                                role="menuitem"
                                onMouseEnter={() => setHoveredCorpusItem(item)}
                                onFocus={() => setHoveredCorpusItem(item)}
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
                          <Link
                            to="/glossaire"
                            onClick={() => setCorpusMenuOpen(false)}
                            className="text-muted-foreground hover:text-brand-blue hover:underline font-medium"
                          >
                            Glossaire juridique (A–Z)
                          </Link>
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

            {/* 4. Ressources (Super-menu : Revues, Modèles, Fiches Pratiques, Analyses) */}
            <div
              ref={resourcesDropdownRef}
              className="relative"
              onMouseEnter={() => {
                setCorpusMenuOpen(false);
                if (!resourcesMenuOpen) {
                  resourcesHoverOpenedAtRef.current = Date.now();
                  setResourcesMenuOpen(true);
                }
              }}
              onMouseLeave={() => {
                resourcesHoverOpenedAtRef.current = 0;
                setResourcesMenuOpen(false);
              }}
            >
              <button
                type="button"
                aria-expanded={resourcesMenuOpen}
                aria-haspopup="menu"
                aria-controls="ressources-super-menu"
                onClick={() => {
                  setCorpusMenuOpen(false);
                  if (Date.now() - resourcesHoverOpenedAtRef.current < 400) {
                    setResourcesMenuOpen(true);
                    return;
                  }
                  setResourcesMenuOpen((open) => !open);
                }}
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-sm whitespace-nowrap shrink-0 rounded-md cursor-pointer ${
                  isResourcesActive || resourcesMenuOpen
                    ? 'bg-primary-subtle text-brand-blue font-semibold'
                    : 'text-foreground font-medium hover:bg-surface-secondary hover:text-brand-blue'
                }`}
              >
                <span>Ressources</span>
                <ChevronDown
                  className={`w-4 h-4 transition-transform duration-200 ${resourcesMenuOpen ? 'rotate-180' : ''}`}
                  aria-hidden="true"
                />
              </button>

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
                            {RESSOURCES_DROPDOWN_ITEMS.map((item) => (
                              <NavLink
                                key={item.to}
                                to={item.to}
                                role="menuitem"
                                onMouseEnter={() => setHoveredResourceItem(item)}
                                onFocus={() => setHoveredResourceItem(item)}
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

            {FEATURES.EXPERTS_ENABLED && (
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
                Accueil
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
                Actualité
              </NavLink>

              {/* 3. Corpus */}
              <div>
                <button
                  type="button"
                  aria-expanded={mobileCorpusOpen}
                  onClick={() => setMobileCorpusOpen((open) => !open)}
                  className={`w-full flex items-center justify-between px-3 py-2 text-sm rounded-md cursor-pointer ${
                    isCorpusActive
                      ? 'bg-primary-subtle text-primary font-semibold'
                      : 'text-foreground font-medium hover:bg-surface-secondary hover:text-primary'
                  }`}
                >
                  <span>Corpus</span>
                  <ChevronDown
                    className={`w-4 h-4 transition-transform duration-200 ${mobileCorpusOpen ? 'rotate-180' : ''}`}
                    aria-hidden="true"
                  />
                </button>
                {mobileCorpusOpen && (
                  <div className="mt-1 ml-2 pl-2 border-l border-border flex flex-col gap-1">
                    {CORPUS_DROPDOWN_ITEMS.map((item) => (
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
                <button
                  type="button"
                  aria-expanded={mobileResourcesOpen}
                  onClick={() => setMobileResourcesOpen((open) => !open)}
                  className={`w-full flex items-center justify-between px-3 py-2 text-sm rounded-md cursor-pointer ${
                    isResourcesActive
                      ? 'bg-primary-subtle text-primary font-semibold'
                      : 'text-foreground font-medium hover:bg-surface-secondary hover:text-primary'
                  }`}
                >
                  <span>Ressources</span>
                  <ChevronDown
                    className={`w-4 h-4 transition-transform duration-200 ${mobileResourcesOpen ? 'rotate-180' : ''}`}
                    aria-hidden="true"
                  />
                </button>
                {mobileResourcesOpen && (
                  <div className="mt-1 ml-2 pl-2 border-l border-border flex flex-col gap-1">
                    {RESSOURCES_DROPDOWN_ITEMS.map((item) => (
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

              {FEATURES.EXPERTS_ENABLED && (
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
              <Link to="/abonnements" onClick={() => setMobileMenuOpen(false)} className="px-2.5 py-2 rounded-md font-semibold text-primary hover:bg-surface-secondary hover:no-underline">
                Abonnements Pro
              </Link>
              <Link to="/notifications" onClick={() => setMobileMenuOpen(false)} className="px-2.5 py-2 rounded-md hover:bg-surface-secondary hover:text-primary hover:no-underline">
                Notifications ({unreadNotificationsCount})
              </Link>
              <Link to="/employeurs" onClick={() => setMobileMenuOpen(false)} className="px-2.5 py-2 rounded-md hover:bg-surface-secondary hover:text-primary hover:no-underline">
                Employeurs & RH
              </Link>
              <Link to="/salaries" onClick={() => setMobileMenuOpen(false)} className="px-2.5 py-2 rounded-md hover:bg-surface-secondary hover:text-primary hover:no-underline">
                Salariés & Assurés
              </Link>
              <Link to="/espace-personnel" onClick={() => setMobileMenuOpen(false)} className="px-2.5 py-2 rounded-md hover:bg-surface-secondary hover:text-primary hover:no-underline">
                Espace personnel
              </Link>
              <Link to="/administration" onClick={() => setMobileMenuOpen(false)} className="px-2.5 py-2 rounded-md hover:bg-surface-secondary hover:text-primary hover:no-underline">
                Administration
              </Link>
              <Link to="/sources" onClick={() => setMobileMenuOpen(false)} className="px-2.5 py-2 rounded-md hover:bg-surface-secondary hover:text-primary hover:no-underline">
                Sources juridiques
              </Link>
              <Link to="/glossaire" onClick={() => setMobileMenuOpen(false)} className="px-2.5 py-2 rounded-md hover:bg-surface-secondary hover:text-primary hover:no-underline">
                Glossaire
              </Link>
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

      {/* Institutional Footer */}
      <footer className="bg-surface-secondary border-t border-border text-foreground mt-16 no-print">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-12">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 pb-10 border-b border-border">
            <div>
              <Link to="/" className="inline-block hover:no-underline">
                <span className="font-sans text-2xl font-bold tracking-tight text-primary">
                  socialeg<span className="text-accent">.</span>
                </span>
              </Link>
              <p className="text-sm text-foreground font-medium mt-2.5">
                Le droit social ivoirien, accessible à tous.
              </p>
              <p className="text-xs text-muted-foreground leading-relaxed mt-2">
                Socialeg est une plateforme indépendante d’information juridique consacrée exclusivement au droit du travail et au droit de la prévoyance sociale de la République de Côte d’Ivoire. Elle n’est pas un service officiel de l’État ivoirien.
              </p>
            </div>

            <div>
              <h3 className="font-sans text-xs uppercase tracking-[0.12em] font-semibold text-foreground mb-3">
                Corpus juridiques
              </h3>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li><Link to="/codes/code-du-travail" className="hover:text-primary hover:underline">Code du travail (Loi n° 2015-532)</Link></li>
                <li><Link to="/codes/code-de-prevoyance-sociale" className="hover:text-primary hover:underline">Code de prévoyance sociale</Link></li>
                <li><Link to="/lois-reglements" className="hover:text-primary hover:underline">Lois, ordonnances et décrets</Link></li>
                <li><Link to="/jurisprudence" className="hover:text-primary hover:underline">Jurisprudence sociale</Link></li>
                <li><Link to="/conventions-collectives" className="hover:text-primary hover:underline">Conventions collectives</Link></li>
                <li><Link to="/normes-internationales" className="hover:text-primary hover:underline">Normes internationales (OIT)</Link></li>
              </ul>
            </div>

            <div>
              <h3 className="font-sans text-xs uppercase tracking-[0.12em] font-semibold text-foreground mb-3">
                Ressources et compréhension
              </h3>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li><Link to="/revues" className="hover:text-primary hover:underline">Revues & Magazines PDF</Link></li>
                <li><Link to="/modeles" className="hover:text-primary hover:underline">Modèles de documents RH</Link></li>
                <li><Link to="/fiches-pratiques" className="hover:text-primary hover:underline">Fiches Pratiques & Guides</Link></li>
                <li><Link to="/analyses" className="hover:text-primary hover:underline">Analyses & Doctrine sociale</Link></li>
                {FEATURES.EXPERTS_ENABLED && (
                  <li><Link to="/experts" className="hover:text-primary hover:underline">Annuaire d’experts & Rendez-vous</Link></li>
                )}
                <li><Link to="/abonnements" className="hover:text-primary hover:underline">Offres & Abonnements Socialeg Pro</Link></li>
                <li><Link to="/employeurs" className="hover:text-primary hover:underline">Employeurs et professionnels RH</Link></li>
                <li><Link to="/salaries" className="hover:text-primary hover:underline">Salariés et assurés sociaux</Link></li>
                <li><Link to="/glossaire" className="hover:text-primary hover:underline">Glossaire juridique (A–Z)</Link></li>
              </ul>
            </div>

            <div>
              <h3 className="font-sans text-xs uppercase tracking-[0.12em] font-semibold text-foreground mb-3">
                Sources, qualité et gouvernance
              </h3>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li><Link to="/sources" className="hover:text-primary hover:underline">Sources officielles et traçabilité</Link></li>
                <li><Link to="/methodologie" className="hover:text-primary hover:underline">Méthodologie et consolidation</Link></li>
                <li><Link to="/a-propos" className="hover:text-primary hover:underline">À propos de Socialeg</Link></li>
                <li><Link to="/aide" className="hover:text-primary hover:underline">Aide à la recherche</Link></li>
                <li><Link to="/contact" className="hover:text-primary hover:underline">Contact et signaler une erreur</Link></li>
                <li><Link to="/administration" className="hover:text-primary hover:underline">Back-office éditorial</Link></li>
              </ul>
            </div>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-muted-foreground">
            <p>
              © {new Date().getFullYear()} Socialeg — Bibliothèque numérique indépendante du droit social ivoirien. Seule la publication au Journal officiel de la République de Côte d’Ivoire (JORCI) fait foi.
            </p>
            <div className="flex flex-wrap items-center gap-4">
              <Link to="/confidentialite" className="hover:text-primary hover:underline">
                Confidentialité & Cookies (RGPD / ARTCI)
              </Link>
              <Link to="/cgu" className="hover:text-primary hover:underline">
                CGU & Abonnements
              </Link>
              <Link to="/methodologie#accessibilite" className="hover:text-primary hover:underline">
                Accessibilité (WCAG 2.2 AA)
              </Link>
              <Link to="/contact" className="hover:text-primary hover:underline">
                Signaler une erreur
              </Link>
            </div>
          </div>
        </div>
      </footer>

      <PrivacyConsentBanner />
    </div>
  );
}
