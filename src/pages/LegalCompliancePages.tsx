import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Bell, CheckCheck, CheckCircle2, Cookie, FileText, ShieldCheck } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { getSavedCookieConsent, saveCookieConsent } from '../components/PWAComponents';

export function PrivacyAndCookiesPage() {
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
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#2A4DD0] mb-2">
          <ShieldCheck className="w-4 h-4" />
          Conformité Loi n° 2013-450 (ARTCI Côte d’Ivoire) &amp; RGPD
        </span>
        <h1 className="text-3xl font-semibold text-[#0D1627]">
          Politique de confidentialité &amp; Gestion des cookies
        </h1>
        <p className="text-sm text-[#474C5B] mt-2">
          Dernière mise à jour : 2026 · Responsable de traitement : Socialeg Éditions (Abidjan, République de Côte d’Ivoire).
        </p>
      </div>

      {/* Cookie Preferences Panel */}
      <div className="g-card-elevated border border-[#E2E7F0] p-6 mb-8">
        <div className="flex items-center gap-2 mb-4">
          <Cookie className="w-5 h-5 text-[#2A4DD0]" />
          <h2 className="text-lg font-semibold text-[#0D1627]">Vos préférences de cookies</h2>
        </div>

        <div className="space-y-4">
          <div className="flex items-start justify-between gap-4 pb-4 border-b border-[#EBEEF5]">
            <div>
              <div className="text-sm font-semibold text-[#0D1627]">Cookies strictement essentiels</div>
              <p className="text-xs text-[#474C5B] mt-0.5">
                Nécessaires à l’authentification Firebase, à la sécurité des sessions et à la vérification de votre abonnement Socialeg Pro.
              </p>
            </div>
            <span className="px-2.5 py-1 rounded bg-[#E9F5EE] text-[#2B6E4F] text-xs font-semibold shrink-0">
              Toujours actifs
            </span>
          </div>

          <label className="flex items-start justify-between gap-4 pb-4 border-b border-[#EBEEF5] cursor-pointer">
            <div>
              <div className="text-sm font-semibold text-[#0D1627]">Préférences de lecture &amp; Mode hors-ligne</div>
              <p className="text-xs text-[#474C5B] mt-0.5">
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
              <div className="text-sm font-semibold text-[#0D1627]">Mesure d’audience anonymisée</div>
              <p className="text-xs text-[#474C5B] mt-0.5">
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
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#2B6E4F]">
              <CheckCircle2 className="w-4 h-4" />
              Préférences enregistrées
            </span>
          )}
        </div>
      </div>

      {/* Legal Policy Text */}
      <div className="g-card-elevated border border-[#E2E7F0] p-6 sm:p-8 space-y-6 text-sm text-[#111729] leading-relaxed">
        <section>
          <h2 className="text-lg font-semibold text-[#0D1627] mb-2">1. Données personnelles collectées</h2>
          <p className="text-[#474C5B]">
            Socialeg collecte uniquement les données nécessaires à la fourniture de la bibliothèque juridique et de ses services : identité (nom, courriel via Google/Firebase), informations professionnelles facultatives (organisation, téléphone, profil métier), favoris/collections, demandes de rendez-vous avec les experts et historique de facturation d’abonnement (sans jamais stocker vos numéros de carte bancaire ou codes PIN Mobile Money).
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-[#0D1627] mb-2">2. Finalités et base légale</h2>
          <p className="text-[#474C5B]">
            Les traitements reposent sur l’exécution du contrat d’abonnement Socialeg Pro, votre consentement explicite (notifications, cookies de confort, demandes de rendez-vous) et le respect des obligations légales applicables en République de Côte d’Ivoire (Loi n° 2013-450 relative à la protection des données à caractère personnel).
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-[#0D1627] mb-2">3. Sous-traitants techniques &amp; Paiements</h2>
          <p className="text-[#474C5B]">
            L’authentification est opérée par Google Firebase Authentication, l’hébergement des données par Google Cloud SQL (PostgreSQL chiffré), les paiements locaux Côte d’Ivoire par CinetPay et les abonnements internationaux par Stripe. Aucune donnée n’est cédée ni vendue à des tiers publicitaires.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-[#0D1627] mb-2">4. Vos droits (accès, rectification, suppression)</h2>
          <p className="text-[#474C5B]">
            Vous pouvez modifier votre profil ou exercer votre droit à l’effacement définitif directement depuis votre{' '}
            <Link to="/espace-personnel" className="text-[#2A4DD0] font-medium hover:underline">
              Espace personnel
            </Link>{' '}
            (onglet Sécurité &amp; Compte). La suppression efface irréversiblement votre compte, vos collections, vos notes et votre identifiant d’authentification.
          </p>
        </section>
      </div>
    </div>
  );
}

export function TermsPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 page-transition-enter">
      <div className="mb-8">
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#2A4DD0] mb-2">
          <FileText className="w-4 h-4" />
          Cadre contractuel Socialeg
        </span>
        <h1 className="text-3xl font-semibold text-[#0D1627]">
          Conditions Générales d’Utilisation &amp; d’Abonnement (CGU)
        </h1>
        <p className="text-sm text-[#474C5B] mt-2">
          Applicables à l’ensemble des lecteurs gratuits et des abonnés Socialeg Pro.
        </p>
      </div>

      <div className="g-card-elevated border border-[#E2E7F0] p-6 sm:p-8 space-y-6 text-sm text-[#474C5B] leading-relaxed">
        <section>
          <h2 className="text-lg font-semibold text-[#0D1627] mb-2">1. Nature du service et valeur juridique des textes</h2>
          <p>
            Socialeg est une bibliothèque numérique indépendante dédiée au droit du travail et à la prévoyance sociale en République de Côte d’Ivoire. Les consolidations, analyses doctrinales, revues et fiches pratiques sont préparées avec rigueur éditoriale, mais <strong>seule la publication au Journal officiel de la République de Côte d’Ivoire (JORCI) fait foi</strong>. Les contenus ne se substituent pas à une consultation juridique individualisée.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-[#0D1627] mb-2">2. Modèle Freemium et Abonnements Socialeg Pro</h2>
          <p>
            L’accès en ligne au Code du travail, au Code de prévoyance sociale, aux actualités juridiques, aux normes internationales et au glossaire est entièrement gratuit. Les contenus experts (analyses doctrinales Pro, revues PDF, textes réglementaires spécialisés, intégralité de la CCI 1977, fiches pratiques avancées et exports officiels PDF/Word) sont accessibles exclusivement par <strong>abonnement récurrent</strong> (Mensuel, Annuel ou Entreprise), sans achat ponctuel à l’acte.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-[#0D1627] mb-2">3. Modalités de paiement et résiliation</h2>
          <p>
            Les abonnements sont réglés soit en Francs CFA (XOF) via <strong>CinetPay</strong> (Orange Money, MTN MoMo, Wave, Moov Money), soit en Euros (€) par carte bancaire via <strong>Stripe</strong>. L’abonné peut résilier son abonnement à tout moment depuis son espace personnel ou la page{' '}
            <Link to="/abonnements" className="text-[#2A4DD0] font-medium hover:underline">
              Abonnements
            </Link>
            .
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-[#0D1627] mb-2">4. Propriété intellectuelle &amp; Usage autorisé</h2>
          <p>
            Les textes officiels relèvent du domaine public légal. En revanche, la structure éditoriale, les commentaires, analyses doctrinales, revues PDF, fiches pratiques et mises en forme exportées sont la propriété de Socialeg Éditions et sont concédés pour un usage interne et professionnel personnel de l’abonné (toute redistribution commerciale ou aspiration automatisée est interdite).
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-[#0D1627] mb-2">5. Droit applicable &amp; Juridiction</h2>
          <p>
            Les présentes conditions sont régies par le droit de la République de Côte d’Ivoire. Tout différend relatif à leur interprétation ou exécution relève de la compétence des juridictions d’Abidjan.
          </p>
        </section>
      </div>
    </div>
  );
}

export function NotificationsPage() {
  const { notifications, unreadNotificationsCount, markNotificationRead, markAllNotificationsRead } = useApp();
  const [filterCat, setFilterCat] = useState<string>('ALL');

  const filtered = notifications.filter((n) => (filterCat === 'ALL' ? true : n.category === filterCat));

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 page-transition-enter">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#2A4DD0] mb-1">
            <Bell className="w-3.5 h-3.5" />
            Centre de veille &amp; alertes
          </span>
          <h1 className="text-2xl sm:text-3xl font-semibold text-[#0D1627]">
            Notifications ({unreadNotificationsCount} non lue{unreadNotificationsCount > 1 ? 's' : ''})
          </h1>
        </div>

        {unreadNotificationsCount > 0 && (
          <button
            type="button"
            onClick={() => markAllNotificationsRead()}
            className="g-btn-tonal inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold"
          >
            <CheckCheck className="w-4 h-4" />
            Tout marquer comme lu
          </button>
        )}
      </div>

      <div className="flex flex-wrap gap-2 mb-5">
        {['ALL', 'ACTUALITE', 'ANALYSE', 'REVUE', 'ABONNEMENT', 'SYSTEME'].map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setFilterCat(cat)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium ${
              filterCat === cat
                ? 'bg-[#0D1627] text-white'
                : 'bg-[#F1F4F9] text-[#474C5B] hover:bg-[#E6ECF5]'
            }`}
          >
            {cat === 'ALL' ? 'Toutes' : cat}
          </button>
        ))}
      </div>

      <div className="space-y-3">
        {filtered.map((notif) => (
          <div
            key={notif.id}
            className={`rounded-xl border p-4 transition ${
              notif.isRead
                ? 'bg-white border-[#E2E7F0]'
                : 'bg-[#F8FAFF] border-[#2A4DD0]/30 shadow-xs'
            }`}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  {!notif.isRead && <span className="w-2 h-2 rounded-full bg-[#2A4DD0]" />}
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-[#2A4DD0]">
                    {notif.category}
                  </span>
                  <span className="text-[11px] text-[#474C5B]">
                    {new Date(notif.createdAt).toLocaleDateString('fr-FR')}
                  </span>
                </div>
                <h2 className="text-sm font-semibold text-[#0D1627]">{notif.title}</h2>
                <p className="text-xs sm:text-sm text-[#474C5B] mt-1 leading-relaxed">{notif.body}</p>
                {notif.linkPath && (
                  <Link
                    to={notif.linkPath}
                    onClick={() => markNotificationRead(notif.id)}
                    className="inline-block mt-2 text-xs font-semibold text-[#2A4DD0] hover:underline"
                  >
                    Consulter →
                  </Link>
                )}
              </div>

              {!notif.isRead && (
                <button
                  type="button"
                  onClick={() => markNotificationRead(notif.id)}
                  className="text-xs font-medium text-[#474C5B] hover:text-[#0D1627] shrink-0"
                >
                  Marquer lu
                </button>
              )}
            </div>
          </div>
        ))}

        {filtered.length === 0 && (
          <div className="g-card p-8 text-center text-sm text-[#474C5B]">
            Aucune notification dans cette catégorie.
          </div>
        )}
      </div>
    </div>
  );
}
