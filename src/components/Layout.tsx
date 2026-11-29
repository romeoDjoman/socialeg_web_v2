import React, { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { ChevronDown, Menu, Search, User, X } from 'lucide-react';
import { useApp } from '../context/AppContext';

const CORPUS_DROPDOWN_ITEMS = [
  { label: 'Codes', to: '/codes', description: 'Code du travail & Code de prévoyance sociale' },
  { label: 'Lois et règlements', to: '/lois-reglements', description: 'Lois, ordonnances, décrets et arrêtés' },
  { label: 'Jurisprudence', to: '/jurisprudence', description: 'Décisions des juridictions sociales' },
  { label: 'Conventions collectives', to: '/conventions-collectives', description: 'Convention interprofessionnelle et branches' },
  { label: 'Normes internationales', to: '/normes-internationales', description: 'Conventions OIT ratifiées et traités' },
  { label: 'Thématiques', to: '/thematiques', description: 'Encyclopédie juridique par sujet' },
];

const TRAILING_NAV = [
  { label: 'Actualités', to: '/actualites', end: false },
  { label: 'Ressources', to: '/ressources', end: false },
];

export function Layout({ children }: { children: React.ReactNode }) {
  const { user, bookmarks, siteSettings } = useApp();
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [corpusMenuOpen, setCorpusMenuOpen] = useState(false);
  const [mobileCorpusOpen, setMobileCorpusOpen] = useState(false);
  const [headerQuery, setHeaderQuery] = useState('');
  const corpusDropdownRef = useRef<HTMLDivElement>(null);
  const hoverOpenedAtRef = useRef<number>(0);

  const isHome = location.pathname === '/';
  const isCodeReader = location.pathname.startsWith('/codes/') && location.pathname !== '/codes';
  const announcementBanner = (siteSettings.announcement_banner || '').trim();

  const isCorpusActive =
    CORPUS_DROPDOWN_ITEMS.some(
      (item) => location.pathname === item.to || location.pathname.startsWith(`${item.to}/`)
    ) || location.pathname.startsWith('/textes/');

  useEffect(() => {
    setCorpusMenuOpen(false);
    setMobileMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!corpusMenuOpen) return;
    const handlePointerDown = (event: MouseEvent) => {
      if (corpusDropdownRef.current && !corpusDropdownRef.current.contains(event.target as Node)) {
        setCorpusMenuOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setCorpusMenuOpen(false);
    };
    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [corpusMenuOpen]);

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

            <div className="flex items-center gap-2.5 shrink-0">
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

          {/* Primary Navigation Row */}
          <nav
            aria-label="Navigation principale"
            className="hidden lg:flex items-center gap-1 h-12"
          >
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

            {/* Unified Corpus juridique Dropdown */}
            <div
              ref={corpusDropdownRef}
              className="relative"
              onMouseEnter={() => {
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
                <span>Corpus juridique</span>
                <ChevronDown
                  className={`w-4 h-4 transition-transform duration-200 ${corpusMenuOpen ? 'rotate-180' : ''}`}
                  aria-hidden="true"
                />
              </button>

              {corpusMenuOpen && (
                <div
                  id="corpus-juridique-menu"
                  role="menu"
                  aria-label="Corpus juridiques"
                  className="drawer-slide-enter absolute left-0 top-full pt-2 z-50 w-[520px]"
                >
                  <div className="g-menu p-2 grid grid-cols-2 gap-1">
                    {CORPUS_DROPDOWN_ITEMS.map((item) => (
                      <NavLink
                        key={item.to}
                        to={item.to}
                        role="menuitem"
                        onClick={() => setCorpusMenuOpen(false)}
                        className={({ isActive }) =>
                          `g-row block px-3.5 py-2.5 hover:no-underline ${
                            isActive
                              ? 'bg-primary-subtle text-brand-blue'
                              : 'text-foreground hover:text-brand-blue'
                          }`
                        }
                      >
                        <span className="block text-sm font-semibold leading-snug">{item.label}</span>
                        <span className="block text-xs text-muted-foreground mt-0.5 leading-snug">
                          {item.description}
                        </span>
                      </NavLink>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {TRAILING_NAV.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `px-3.5 py-1.5 text-sm whitespace-nowrap shrink-0 rounded-md hover:no-underline ${
                    isActive
                      ? 'bg-primary-subtle text-brand-blue font-semibold'
                      : 'text-foreground font-medium hover:bg-surface-secondary hover:text-brand-blue'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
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
                  <span>Corpus juridique</span>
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
                          `px-3 py-1.5 text-sm rounded-md hover:no-underline ${
                            isActive
                              ? 'bg-primary-subtle text-primary font-semibold'
                              : 'text-foreground hover:bg-surface-secondary hover:text-primary'
                          }`
                        }
                      >
                        {item.label}
                      </NavLink>
                    ))}
                  </div>
                )}
              </div>

              {TRAILING_NAV.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  onClick={() => setMobileMenuOpen(false)}
                  className={({ isActive }) =>
                    `px-3 py-2 text-sm rounded-md hover:no-underline ${
                      isActive
                        ? 'bg-primary-subtle text-primary font-semibold'
                        : 'text-foreground font-medium hover:bg-surface-secondary hover:text-primary'
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              ))}
            </nav>

            <div className="pt-3 border-t border-border grid grid-cols-2 gap-1.5 text-xs text-muted-foreground">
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
          </div>
        )}
      </header>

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
                Parcours et compréhension
              </h3>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li><Link to="/employeurs" className="hover:text-primary hover:underline">Employeurs et professionnels RH</Link></li>
                <li><Link to="/salaries" className="hover:text-primary hover:underline">Salariés et assurés sociaux</Link></li>
                <li><Link to="/thematiques" className="hover:text-primary hover:underline">Encyclopédie thématique</Link></li>
                <li><Link to="/ressources" className="hover:text-primary hover:underline">Guides et ressources pratiques</Link></li>
                <li><Link to="/glossaire" className="hover:text-primary hover:underline">Glossaire juridique (A–Z)</Link></li>
                <li><Link to="/recherche-avancee" className="hover:text-primary hover:underline">Recherche avancée</Link></li>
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
              <Link to="/methodologie#accessibilite" className="hover:text-primary hover:underline">
                Accessibilité (WCAG 2.2 AA)
              </Link>
              <Link to="/a-propos#donnees-personnelles" className="hover:text-primary hover:underline">
                Protection des données personnelles
              </Link>
              <Link to="/contact" className="hover:text-primary hover:underline">
                Signaler une erreur
              </Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
