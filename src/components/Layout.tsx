import React, { useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { Menu, Search, User, X } from 'lucide-react';
import { useApp } from '../context/AppContext';

const PRIMARY_NAV = [
  { label: 'Accueil', to: '/', end: true },
  { label: 'Codes', to: '/codes', end: false },
  { label: 'Lois et règlements', to: '/lois-reglements', end: false },
  { label: 'Jurisprudence', to: '/jurisprudence', end: false },
  { label: 'Conventions collectives', to: '/conventions-collectives', end: false },
  { label: 'Normes internationales', to: '/normes-internationales', end: false },
  { label: 'Thématiques', to: '/thematiques', end: false },
  { label: 'Actualités', to: '/actualites', end: false },
  { label: 'Ressources', to: '/ressources', end: false },
];

export function Layout({ children }: { children: React.ReactNode }) {
  const { user, bookmarks } = useApp();
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [headerQuery, setHeaderQuery] = useState('');

  const isHome = location.pathname === '/';
  const isCodeReader = location.pathname.startsWith('/codes/') && location.pathname !== '/codes';

  // Keep CodeReaderPage mounted smoothly when switching articles within the same code;
  // animate full page transitions between distinct routes
  const codeMatch = location.pathname.match(/^\/codes\/([^/]+)/);
  const routeTransitionKey = codeMatch ? `/codes/${codeMatch[1]}` : location.pathname;

  const handleHeaderSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = headerQuery.trim();
    navigate(q ? `/recherche?q=${encodeURIComponent(q)}` : '/recherche');
  };

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#202522]">
      <a
        href="#contenu-principal"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:bg-[#173F35] focus:text-white focus:px-4 focus:py-2 focus:text-sm focus:rounded-xl"
      >
        Aller au contenu principal
      </a>

      {/* Institutional Utility Strip */}
      <div className="bg-[#173F35] text-white text-xs no-print">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 h-8 flex items-center justify-between gap-4">
          <span className="truncate text-white/90">
            {isCodeReader
              ? 'Socialeg — Bibliothèque juridique · République de Côte d’Ivoire'
              : 'Plateforme indépendante d’information juridique · Côte d’Ivoire'}
          </span>
          <div className="hidden sm:flex items-center gap-2 text-white/85 shrink-0">
            <Link to="/sources" className="px-2 py-0.5 rounded-md hover:bg-white/10 hover:text-white whitespace-nowrap soft-link-press">
              Sources
            </Link>
            <span aria-hidden="true" className="text-white/30">·</span>
            <Link to="/methodologie" className="px-2 py-0.5 rounded-md hover:bg-white/10 hover:text-white whitespace-nowrap soft-link-press">
              Méthodologie
            </Link>
            <span aria-hidden="true" className="text-white/30">·</span>
            <Link to="/aide" className="px-2 py-0.5 rounded-md hover:bg-white/10 hover:text-white whitespace-nowrap soft-link-press">
              Aide
            </Link>
            <span aria-hidden="true" className="text-white/30">·</span>
            <Link to="/contact" className="px-2 py-0.5 rounded-md hover:bg-white/10 hover:text-white whitespace-nowrap soft-link-press">
              Contact
            </Link>
            <span aria-hidden="true" className="text-white/30">·</span>
            <Link to="/administration" className="px-2 py-0.5 rounded-md hover:bg-white/10 hover:text-white whitespace-nowrap soft-link-press">
              Administration
            </Link>
          </div>
        </div>
      </div>

      {/* Main Masthead — Translucent sticky macOS / Google style */}
      <header className="sticky top-0 z-40 bg-white/88 backdrop-blur-md border-b border-[#173F35]/[0.09] shadow-[0_1px_12px_rgba(23,63,53,0.03)] no-print">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-3 flex items-center justify-between gap-4 sm:gap-8">
          <div className="flex items-center gap-4 shrink-0">
            <Link to="/" className="group block soft-link-press">
              <span className="block text-[26px] sm:text-[30px] leading-none font-bold tracking-tight text-[#173F35] font-sans group-hover:opacity-85 transition-opacity">
                socialeg<span className="text-[#B67D42]">.</span>
              </span>
              {isHome && (
                <span className="block text-xs text-[#66706A] mt-1">
                  Le droit social ivoirien
                </span>
              )}
            </Link>
          </div>

          {/* Contextual library search bar on interior pages (soft Google NotebookLM / macOS search capsule) */}
          {!isHome && (
            <form
              onSubmit={handleHeaderSearch}
              role="search"
              aria-label="Rechercher dans la bibliothèque"
              className="hidden md:flex flex-1 max-w-xl"
            >
              <div className="relative w-full flex items-center bg-[#F8F7F2] border border-[#DFE4DF] rounded-xl p-1 transition-all duration-200 hover:border-[#C5CFC9] focus-within:bg-white focus-within:border-[#173F35]/40 focus-within:shadow-[0_4px_16px_rgba(23,63,53,0.07),0_0_0_3px_rgba(23,63,53,0.09)]">
                <label htmlFor="header-library-search" className="sr-only">
                  Rechercher dans la bibliothèque
                </label>
                <input
                  id="header-library-search"
                  type="search"
                  value={headerQuery}
                  onChange={(e) => setHeaderQuery(e.target.value)}
                  placeholder="Rechercher dans la bibliothèque (article, loi, notion)…"
                  className="w-full bg-transparent border-0 px-3 py-1.5 text-sm text-[#202522] placeholder:text-[#66706A] focus:outline-none focus:shadow-none focus:ring-0"
                />
                <button
                  type="submit"
                  aria-label="Lancer la recherche"
                  className="px-3 py-1.5 bg-[#173F35] text-white rounded-lg hover:bg-[#315B4C] hover:shadow-[0_2px_8px_rgba(23,63,53,0.18)] cursor-pointer shrink-0"
                >
                  <Search className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </form>
          )}

          <div className="flex items-center gap-3 shrink-0">
            <Link
              to="/espace-personnel"
              className="hidden sm:inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-[#173F35] border border-[#173F35]/25 bg-[#F8F7F2]/60 rounded-xl hover:bg-[#173F35] hover:text-white hover:border-[#173F35] hover:shadow-[0_4px_14px_rgba(23,63,53,0.14)] soft-link-press whitespace-nowrap"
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
              className="lg:hidden inline-flex items-center justify-center w-11 h-11 border border-[#DFE4DF] bg-[#F8F7F2]/70 rounded-xl text-[#173F35] hover:bg-[#F8F7F2] hover:border-[#C5CFC9] cursor-pointer"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Desktop Primary Navigation Row — soft macOS / Google hover washes */}
        <nav aria-label="Navigation principale" className="hidden lg:block border-t border-[#173F35]/[0.06] bg-white/70">
          <div className="max-w-[1280px] mx-auto px-6 py-1.5 flex items-center gap-1.5 overflow-x-auto">
            {PRIMARY_NAV.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `relative px-3 py-1.5 text-sm whitespace-nowrap shrink-0 rounded-lg soft-link-press ${
                    isActive
                      ? 'bg-[#173F35]/[0.09] text-[#173F35] font-semibold'
                      : 'text-[#202522] hover:text-[#173F35] hover:bg-[#F8F7F2]'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </div>
        </nav>

        {/* Mobile Accessible Drawer */}
        {mobileMenuOpen && (
          <div
            id="mobile-navigation-drawer"
            className="drawer-slide-enter lg:hidden border-t border-[#E3E7E2] bg-[#F8F7F2]/95 backdrop-blur-md px-4 py-4 space-y-4 shadow-[0_12px_32px_rgba(23,63,53,0.08)]"
          >
            <form onSubmit={handleHeaderSearch} role="search" className="flex bg-white border border-[#DFE4DF] rounded-xl p-1 shadow-[0_1px_4px_rgba(23,63,53,0.04)]">
              <label htmlFor="mobile-library-search" className="sr-only">
                Rechercher un texte juridique
              </label>
              <input
                id="mobile-library-search"
                type="search"
                value={headerQuery}
                onChange={(e) => setHeaderQuery(e.target.value)}
                placeholder="Mot-clé, article, loi…"
                className="flex-1 bg-transparent border-0 px-3 py-2 text-sm focus:outline-none focus:shadow-none"
              />
              <button
                type="submit"
                className="px-4 py-2 bg-[#173F35] text-white text-sm font-medium rounded-lg hover:bg-[#315B4C]"
              >
                Rechercher
              </button>
            </form>

            <nav aria-label="Navigation mobile" className="flex flex-col gap-1">
              {PRIMARY_NAV.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  onClick={() => setMobileMenuOpen(false)}
                  className={({ isActive }) =>
                    `px-3 py-2.5 text-sm rounded-xl soft-link-press ${
                      isActive ? 'bg-[#173F35]/[0.09] text-[#173F35] font-semibold' : 'text-[#202522] hover:bg-white/80'
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              ))}
            </nav>

            <div className="pt-3 border-t border-[#DDE1DC] grid grid-cols-2 gap-1.5 text-xs text-[#315B4C]">
              <Link to="/employeurs" onClick={() => setMobileMenuOpen(false)} className="px-2.5 py-2 rounded-lg hover:bg-white/80">
                Parcours Employeurs & RH
              </Link>
              <Link to="/salaries" onClick={() => setMobileMenuOpen(false)} className="px-2.5 py-2 rounded-lg hover:bg-white/80">
                Parcours Salariés & Assurés
              </Link>
              <Link to="/espace-personnel" onClick={() => setMobileMenuOpen(false)} className="px-2.5 py-2 rounded-lg hover:bg-white/80">
                Espace personnel
              </Link>
              <Link to="/administration" onClick={() => setMobileMenuOpen(false)} className="px-2.5 py-2 rounded-lg hover:bg-white/80">
                Administration éditoriale
              </Link>
              <Link to="/sources" onClick={() => setMobileMenuOpen(false)} className="px-2.5 py-2 rounded-lg hover:bg-white/80">
                Sources juridiques
              </Link>
              <Link to="/glossaire" onClick={() => setMobileMenuOpen(false)} className="px-2.5 py-2 rounded-lg hover:bg-white/80">
                Glossaire
              </Link>
            </div>
          </div>
        )}
      </header>

      {/* Main Content with silky page-change entrance */}
      <main id="contenu-principal" className="flex-1">
        <div key={routeTransitionKey} className="page-transition-enter">
          {children}
        </div>
      </main>

      {/* Institutional Footer */}
      <footer className="bg-[#F8F7F2] border-t border-[#DDE1DC] text-[#202522] mt-16 no-print">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-12">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 pb-10 border-b border-[#DDE1DC]">
            <div>
              <Link to="/" className="text-2xl font-bold tracking-tight text-[#173F35]">
                socialeg<span className="text-[#B67D42]">.</span>
              </Link>
              <p className="text-sm text-[#202522] font-medium mt-2">
                Le droit social ivoirien, accessible à tous.
              </p>
              <p className="text-xs text-[#66706A] leading-relaxed mt-3">
                Socialeg est une plateforme indépendante d’information juridique consacrée exclusivement au droit du travail et au droit de la prévoyance sociale de la République de Côte d’Ivoire. Elle n’est pas un service officiel de l’État ivoirien.
              </p>
            </div>

            <div>
              <h3 className="font-sans text-xs font-semibold uppercase tracking-wider text-[#173F35] mb-3">
                Corpus juridiques
              </h3>
              <ul className="space-y-2 text-sm text-[#202522]">
                <li><Link to="/codes/code-du-travail" className="hover:text-[#173F35] hover:underline">Code du travail (Loi n° 2015-532)</Link></li>
                <li><Link to="/codes/code-de-prevoyance-sociale" className="hover:text-[#173F35] hover:underline">Code de prévoyance sociale</Link></li>
                <li><Link to="/lois-reglements" className="hover:text-[#173F35] hover:underline">Lois, ordonnances et décrets</Link></li>
                <li><Link to="/jurisprudence" className="hover:text-[#173F35] hover:underline">Jurisprudence sociale</Link></li>
                <li><Link to="/conventions-collectives" className="hover:text-[#173F35] hover:underline">Conventions collectives</Link></li>
                <li><Link to="/normes-internationales" className="hover:text-[#173F35] hover:underline">Normes internationales (OIT)</Link></li>
              </ul>
            </div>

            <div>
              <h3 className="font-sans text-xs font-semibold uppercase tracking-wider text-[#173F35] mb-3">
                Parcours et compréhension
              </h3>
              <ul className="space-y-2 text-sm text-[#202522]">
                <li><Link to="/employeurs" className="hover:text-[#173F35] hover:underline">Employeurs et professionnels RH</Link></li>
                <li><Link to="/salaries" className="hover:text-[#173F35] hover:underline">Salariés et assurés sociaux</Link></li>
                <li><Link to="/thematiques" className="hover:text-[#173F35] hover:underline">Encyclopédie thématique</Link></li>
                <li><Link to="/ressources" className="hover:text-[#173F35] hover:underline">Guides et ressources pratiques</Link></li>
                <li><Link to="/glossaire" className="hover:text-[#173F35] hover:underline">Glossaire juridique (A–Z)</Link></li>
                <li><Link to="/recherche-avancee" className="hover:text-[#173F35] hover:underline">Recherche avancée</Link></li>
              </ul>
            </div>

            <div>
              <h3 className="font-sans text-xs font-semibold uppercase tracking-wider text-[#173F35] mb-3">
                Sources, qualité et gouvernance
              </h3>
              <ul className="space-y-2 text-sm text-[#202522]">
                <li><Link to="/sources" className="hover:text-[#173F35] hover:underline">Sources officielles et traçabilité</Link></li>
                <li><Link to="/methodologie" className="hover:text-[#173F35] hover:underline">Méthodologie et consolidation</Link></li>
                <li><Link to="/a-propos" className="hover:text-[#173F35] hover:underline">À propos de Socialeg</Link></li>
                <li><Link to="/aide" className="hover:text-[#173F35] hover:underline">Aide à la recherche</Link></li>
                <li><Link to="/contact" className="hover:text-[#173F35] hover:underline">Contact et signaler une erreur</Link></li>
                <li><Link to="/administration" className="hover:text-[#173F35] hover:underline">Back-office éditorial</Link></li>
              </ul>
            </div>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#66706A]">
            <p>
              © {new Date().getFullYear()} Socialeg — Bibliothèque numérique indépendante du droit social ivoirien. Seule la publication au Journal officiel de la République de Côte d’Ivoire (JORCI) fait foi.
            </p>
            <div className="flex flex-wrap items-center gap-4">
              <Link to="/methodologie#accessibilite" className="hover:text-[#173F35] hover:underline">
                Accessibilité (WCAG 2.2 AA)
              </Link>
              <Link to="/a-propos#donnees-personnelles" className="hover:text-[#173F35] hover:underline">
                Protection des données personnelles
              </Link>
              <Link to="/contact" className="hover:text-[#173F35] hover:underline">
                Signaler une erreur
              </Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
