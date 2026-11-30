import React, { useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { AppProvider, useApp } from './context/AppContext';
import { Layout } from './components/Layout';
import { HomePage } from './pages/HomePage';
import { SearchPage } from './pages/SearchPage';
import { CodesListPage } from './pages/CodesListPage';
import { CorpusDirectoryPage } from './pages/CorpusDirectoryPage';
import { CodeReaderPage } from './pages/CodeReaderPage';
import { LegalTextPage, LegislationListPage } from './pages/LegislationPages';
import { CollectiveAgreementsPage, InternationalPage, JurisprudencePage } from './pages/CorpusLibraryPages';
import { NewsPage, TopicsPage } from './pages/TopicsAndNewsPages';
import { ProfilePathPage, ResourcesPage } from './pages/ResourcesAndProfilesPages';
import {
  AboutPage,
  ContactPage,
  GlossaryPage,
  HelpPage,
  MethodologyPage,
  NotFoundPage,
  SourcesPage,
} from './pages/InstitutionalPages';
import { AuthPage, PersonalSpacePage } from './pages/PersonalSpacePage';
import { AdminPage } from './pages/AdminPage';
import { AnalysesPage, MagazinesPage } from './pages/AnalysesAndMagazinesPages';
import { ExpertsPage } from './pages/ExpertsPage';
import { PaymentReturnPage, SubscriptionPage } from './pages/SubscriptionPage';
import { NotificationsPage, PrivacyAndCookiesPage, TermsPage } from './pages/LegalCompliancePages';
import { BusinessToolsPage } from './pages/BusinessToolsPage';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    const isArticleSwitch = pathname.includes('/articles/');
    window.scrollTo({
      top: 0,
      behavior: isArticleSwitch ? 'smooth' : 'auto',
    });
  }, [pathname]);
  return null;
}

function AppRoutes() {
  const location = useLocation();
  const { expertsEnabled, toolsEnabled } = useApp();
  const isBackOffice =
    location.pathname === '/administration' ||
    location.pathname.startsWith('/administration/') ||
    location.pathname === '/admin' ||
    location.pathname.startsWith('/admin/');

  if (isBackOffice) {
    return (
      <Routes>
        <Route path="/administration/*" element={<AdminPage />} />
        <Route path="/admin/*" element={<AdminPage />} />
      </Routes>
    );
  }

  return (
    <Layout>
      <Routes>
        {/* Accueil & Recherche */}
        <Route path="/" element={<HomePage />} />
        <Route path="/recherche" element={<SearchPage />} />
        <Route path="/recherche-avancee" element={<SearchPage />} />

        {/* Bibliothèque des codes & Corpus juridique complet */}
        <Route path="/corpus" element={<CorpusDirectoryPage />} />
        <Route path="/codes" element={<CodesListPage />} />
        <Route path="/codes/:slug" element={<CodeReaderPage />} />
        <Route path="/codes/:slug/articles/:articleId" element={<CodeReaderPage />} />
        <Route path="/codes/:slug/versions" element={<CodeReaderPage />} />
        <Route path="/codes/:slug/comparaison" element={<CodeReaderPage />} />

        {/* Lois & règlements */}
        <Route path="/lois-reglements" element={<LegislationListPage />} />
        <Route path="/textes/:slug" element={<LegalTextPage initialTab="texte" />} />
        <Route path="/textes/:slug/versions" element={<LegalTextPage initialTab="versions" />} />
        <Route path="/textes/:slug/comparaison" element={<LegalTextPage initialTab="comparaison" />} />

        {/* Jurisprudence, Conventions collectives & Normes internationales */}
        <Route path="/jurisprudence" element={<JurisprudencePage />} />
        <Route path="/jurisprudence/:slug" element={<JurisprudencePage />} />
        <Route path="/conventions-collectives" element={<CollectiveAgreementsPage />} />
        <Route path="/conventions-collectives/:slug" element={<CollectiveAgreementsPage />} />
        <Route path="/normes-internationales" element={<InternationalPage />} />
        <Route path="/normes-internationales/:slug" element={<InternationalPage />} />

        {/* Thématiques, Actualités, Ressources (Revues, Modèles, Fiches Pratiques) & Parcours */}
        <Route path="/thematiques" element={<TopicsPage />} />
        <Route path="/thematiques/:slug" element={<TopicsPage />} />
        <Route path="/actualites" element={<NewsPage />} />
        <Route path="/actualites/:slug" element={<NewsPage />} />
        <Route path="/revues" element={<MagazinesPage />} />
        <Route path="/modeles" element={<ResourcesPage section="modeles" />} />
        <Route path="/modeles/:slug" element={<ResourcesPage section="modeles" />} />
        <Route path="/fiches-pratiques" element={<ResourcesPage section="fiches" />} />
        <Route path="/fiches-pratiques/:slug" element={<ResourcesPage section="fiches" />} />
        <Route path="/ressources" element={<ResourcesPage section="all" />} />
        <Route path="/ressources/:slug" element={<ResourcesPage section="all" />} />
        <Route path="/employeurs" element={<ProfilePathPage profile="employeurs" />} />
        <Route path="/salaries" element={<ProfilePathPage profile="salaries" />} />

        {/* Suite Outils Métier & Simulateurs RH */}
        <Route path="/outils" element={toolsEnabled ? <BusinessToolsPage /> : <Navigate to="/" replace />} />
        <Route path="/outils/:toolSlug" element={toolsEnabled ? <BusinessToolsPage /> : <Navigate to="/" replace />} />

        {/* Doctrine, Abonnements & Notifications */}
        <Route path="/analyses" element={<AnalysesPage />} />
        <Route path="/analyses/:slug" element={<AnalysesPage />} />
        <Route
          path="/experts"
          element={expertsEnabled ? <ExpertsPage /> : <Navigate to="/" replace />}
        />
        <Route path="/abonnements" element={<SubscriptionPage />} />
        <Route path="/paiement/retour" element={<PaymentReturnPage />} />
        <Route path="/notifications" element={<NotificationsPage />} />

        {/* Institutionnel, Conformité RGPD & Références */}
        <Route path="/glossaire" element={<GlossaryPage />} />
        <Route path="/sources" element={<SourcesPage />} />
        <Route path="/methodologie" element={<MethodologyPage />} />
        <Route path="/aide" element={<HelpPage />} />
        <Route path="/a-propos" element={<AboutPage />} />
        <Route path="/contact" element={<ContactPage />} />
        <Route path="/confidentialite" element={<PrivacyAndCookiesPage />} />
        <Route path="/cgu" element={<TermsPage />} />

        {/* Authentification, Profil & Espace personnel */}
        <Route path="/connexion" element={<AuthPage mode="connexion" />} />
        <Route path="/inscription" element={<AuthPage mode="inscription" />} />
        <Route path="/profil" element={<PersonalSpacePage />} />
        <Route path="/espace-personnel" element={<PersonalSpacePage />} />
        <Route path="/espace-personnel/favoris" element={<PersonalSpacePage />} />
        <Route path="/espace-personnel/collections" element={<PersonalSpacePage />} />
        <Route path="/espace-personnel/alertes" element={<PersonalSpacePage />} />
        <Route path="/espace-personnel/compte" element={<PersonalSpacePage />} />

        {/* 404 */}
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </Layout>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppProvider>
        <ScrollToTop />
        <AppRoutes />
      </AppProvider>
    </BrowserRouter>
  );
}
