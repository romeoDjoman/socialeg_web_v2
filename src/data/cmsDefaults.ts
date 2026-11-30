import type { CmsPageRecord, HrRatesOverride, HrToolConfigRecord, SubscriptionPlanCode } from '../types/legal';

export interface SubscriptionPlanSeed {
  code: SubscriptionPlanCode;
  name: string;
  tagline: string;
  billingCycle: 'MONTHLY' | 'ANNUAL';
  durationDays: number;
  priceXof: number;
  priceEurCents: number;
  priceEurDisplay: string;
  badge: string | null;
  features: string[];
  isActive: boolean;
  sortOrder: number;
}

export const DEFAULT_SUBSCRIPTION_PLANS: SubscriptionPlanSeed[] = [
  {
    code: 'PRO_MONTHLY',
    name: 'Socialeg Pro Mensuel',
    tagline: 'Pour juristes, RH et praticiens en veille permanente.',
    billingCycle: 'MONTHLY',
    durationDays: 31,
    priceXof: 5000,
    priceEurCents: 790,
    priceEurDisplay: '7,90 € / mois',
    badge: null,
    features: [
      'Accès illimité aux 10+ Analyses & Doctrine d’experts',
      'Téléchargement intégral des Revues & Magazines PDF',
      'Accès complet aux 44 lois, décrets, arrêtés & 106 articles CCI 1977',
      'Accès intégral aux 98 Fiches pratiques et modèles RH',
      'Exports officiels PDF & Word (.docx) de tous les codes et textes',
      'Accès complet aux 6 simulateurs RH & générateur de contrats Word',
    ],
    isActive: true,
    sortOrder: 1,
  },
  {
    code: 'PRO_ANNUAL',
    name: 'Socialeg Pro Annuel',
    tagline: '2 mois offerts — la formule privilégiée par les cabinets et DRH.',
    billingCycle: 'ANNUAL',
    durationDays: 366,
    priceXof: 48000,
    priceEurCents: 7500,
    priceEurDisplay: '75,00 € / an',
    badge: 'Meilleur rapport qualité-prix',
    features: [
      'Tous les avantages de Socialeg Pro Mensuel pendant 12 mois',
      'Économie de 20 % par rapport au tarif mensuel (soit 4 000 FCFA/mois)',
      'Exports PDF & Word (.docx) illimités pour vos dossiers contentieux',
      'Accès complet aux archives de la Revue Sociale Socialeg',
      'Alertes de veille juridique illimitées et collections thématiques',
    ],
    isActive: true,
    sortOrder: 2,
  },
  {
    code: 'ENTERPRISE_ANNUAL',
    name: 'Socialeg Entreprise & Cabinet',
    tagline: 'Pour directions juridiques, cabinets d’avocats et groupes multi-sites.',
    billingCycle: 'ANNUAL',
    durationDays: 366,
    priceXof: 120000,
    priceEurCents: 18500,
    priceEurDisplay: '185,00 € / an',
    badge: 'Organisations & Cabinets',
    features: [
      'Tous les avantages de Socialeg Pro Annuel',
      'Accompagnement prioritaire sur les mises à jour JORCI / CNPS',
      'Exports illimités PDF & Word (.docx) avec références consolidées',
      'Diagnostic conformité RH et générateur d’actes pour équipes multi-sites',
      'Facturation annuelle dédiée et justificatifs comptables',
    ],
    isActive: true,
    sortOrder: 3,
  },
];

export const DEFAULT_CMS_PAGES: CmsPageRecord[] = [
  {
    slug: 'a-propos',
    eyebrow: 'socialeg. — Le droit social ivoirien, accessible à tous.',
    title: 'Mission et architecture de Socialeg',
    lead: 'Socialeg a pour mission de rendre le droit du travail et le droit de la prévoyance sociale de la République de Côte d’Ivoire lisibles, vérifiables, versionnés dans le temps et librement consultables par les citoyens, salariés, employeurs, juristes et chercheurs.',
    updatedBy: 'Comité éditorial Socialeg',
    sections: [
      {
        heading: 'Socialeg Droit — Le corpus officiel consolidé',
        body: 'Codes officiels (Code du travail, Code de prévoyance sociale), lois, ordonnances, décrets, arrêtés, jurisprudence sociale, Convention collective interprofessionnelle de 1977 et conventions fondamentales de l’OIT ratifiées par la Côte d’Ivoire.',
        bullets: [
          '562 articles codifiés en accès libre permanent',
          '44 lois et textes réglementaires consolidés',
          'Comparaison historique mot à mot des versions',
        ],
      },
      {
        heading: 'Socialeg Outils — La suite opérationnelle RH & Paie',
        body: 'Six outils métier interactifs conçus pour les DRH, DAF, dirigeants de PME et juristes : simulateur d’indemnité de licenciement, calcul de paie Brut/Net ITS 2024 & CNPS, congés payés & ancienneté, générateur d’actes Word, diagnostic conformité et calendrier des délais légaux.',
      },
      {
        heading: 'Socialeg Éditions — Doctrine, Revues & Ressources',
        body: 'Veille législative sourcée, revues trimestrielles téléchargeables en PDF, analyses doctrinales, dossiers thématiques encyclopédiques et 98 fiches pratiques et modèles RH.',
      },
      {
        heading: 'Mentions légales et protection des données personnelles',
        body: 'Socialeg est une plateforme privée et indépendante d’information juridique, sans lien organique avec l’administration publique ivoirienne. Les données de l’espace personnel (favoris, collections, alertes, notes personnelles) sont conservées exclusivement pour les usages documentaires de l’utilisateur et peuvent être supprimées intégralement à tout moment depuis l’Espace personnel, conformément à la loi ivoirienne n° 2013-450 (ARTCI) et au RGPD.',
      },
    ],
  },
  {
    slug: 'methodologie',
    eyebrow: 'Rigueur éditoriale et gouvernance documentaire',
    title: 'Méthodologie éditoriale, consolidation et conformité',
    lead: 'Chaque texte, commentaire ou barème publié sur Socialeg fait l’objet d’une traçabilité stricte des sources primaires et d’un double contrôle juridique humain.',
    updatedBy: 'Comité éditorial Socialeg',
    sections: [
      {
        heading: '1. Indépendance et statut juridique de la plateforme',
        body: 'Socialeg est une bibliothèque juridique numérique indépendante dédiée au droit social de la République de Côte d’Ivoire. Elle n’est ni un service public officiel, ni un organe du Gouvernement ivoirien, ni un cabinet d’avocats. Les informations diffusées ont une finalité d’accès au droit et ne constituent pas une consultation juridique personnalisée.',
      },
      {
        heading: '2. Politique de consolidation et chaîne de validation',
        body: 'Chaque texte législatif ou réglementaire intégré sur Socialeg suit un circuit de validation strict avant publication :',
        bullets: [
          'Collecte et horodatage de la source primaire (JORCI, SGG, MEPS, IPS-CNPS, IPS-CNAM, OIT NORMLEX).',
          'Structuration hiérarchique par livre, titre, chapitre, section et article, avec séparation stricte entre texte normatif et note éditoriale.',
          'Vérification juridique humaine obligatoire avant toute mise en ligne.',
          'Mention explicite du type de consolidation : Version officielle publiée ou Consolidation éditoriale Socialeg.',
          'En cas d’incertitude sur une abrogation ou une modification, le statut affiché demeure « Statut à vérifier » plutôt que « En vigueur ».',
        ],
      },
      {
        heading: '3. Intégrité jurisprudentielle et anonymisation',
        body: 'Socialeg ne fabrique jamais de numéro d’arrêt, de date de décision ou de motivation judiciaire fictive. Lorsque le texte intégral anonymisé d’une décision des greffes ivoiriens n’est pas disponible, Socialeg l’indique explicitement. Toute décision intégrale versée est préalablement anonymisée conformément aux règles de protection de la vie privée.',
      },
      {
        heading: '4. Politique relative à l’automatisation et aux aides éditoriales',
        body: 'Socialeg ne propose pas de chatbot juridique automatisé et ne génère jamais de texte légal ou de conseil juridique par intelligence artificielle. Toute opération technique d’aide à l’indexation documentaire interne est strictement subordonnée au contrôle d’un juriste validateur humain et traçable dans le journal d’audit.',
      },
      {
        heading: '5. Accessibilité numérique (WCAG 2.2 AA)',
        body: 'L’interface de Socialeg est conçue pour garantir une lecture prolongée et accessible à tous : hiérarchie sémantique HTML5, lien d’évitement vers le contenu principal, contrastes conformes WCAG AA, navigation complète au clavier, focus visible et feuille de style d’impression dédiée pour les textes juridiques.',
      },
    ],
  },
  {
    slug: 'aide',
    eyebrow: 'Guide d’utilisation',
    title: 'Aide à la recherche juridique',
    lead: 'Découvrez comment interroger efficacement les codes, consulter un article à une date antérieure et organiser votre veille sociale sur Socialeg.',
    updatedBy: 'Comité éditorial Socialeg',
    sections: [
      {
        heading: 'Rechercher par numéro d’article ou de loi',
        body: 'Saisissez directement une référence exacte telle que « Article 15.4 », « 2015-532 » ou « Décret 2022-988 » : le moteur place la correspondance exacte en tête des résultats.',
      },
      {
        heading: 'Expressions exactes et synonymes sociaux',
        body: 'Utilisez les guillemets pour rechercher une expression littérale (ex. "licenciement économique"). Le moteur reconnaît également les sigles courants (SMIG, CDD, CDI, CNPS, CMU, DISA, RSTI, OIT) et tolère l’absence d’accents.',
      },
      {
        heading: 'Consulter un article à une date donnée',
        body: 'Dans la barre d’outils du Code du travail ou du Code de prévoyance sociale, sélectionnez une date (par exemple 01/01/2010) pour afficher l’état du droit antérieur à la réforme de 2015 ou 2012, puis cliquez sur Comparer pour visualiser les ajouts et suppressions mot à mot.',
      },
      {
        heading: 'Favoris, dossiers et signalement',
        body: 'Enregistrez vos articles clés dans votre Espace personnel, ajoutez des notes privées et signalez toute anomalie documentaire via le bouton « Signaler une erreur » présent sur chaque fiche.',
      },
    ],
  },
  {
    slug: 'contact',
    eyebrow: 'Équipe éditoriale Socialeg',
    title: 'Nous contacter ou signaler une anomalie documentaire',
    lead: 'Ce formulaire est destiné aux signalements d’erreurs de texte, suggestions de textes officiels à intégrer ou questions sur notre méthodologie. Socialeg ne délivre pas de consultation juridique individuelle.',
    updatedBy: 'Comité éditorial Socialeg',
    sections: [],
  },
  {
    slug: 'confidentialite',
    eyebrow: 'Conformité Loi n° 2013-450 (ARTCI Côte d’Ivoire) & RGPD',
    title: 'Politique de confidentialité & Gestion des cookies',
    lead: 'Dernière mise à jour : 2026 · Responsable de traitement : Socialeg Éditions (Abidjan, République de Côte d’Ivoire).',
    updatedBy: 'Comité éditorial Socialeg',
    sections: [
      {
        heading: '1. Données personnelles collectées',
        body: 'Socialeg collecte uniquement les données nécessaires à la fourniture de la bibliothèque juridique et de ses services : identité (nom, courriel), informations professionnelles facultatives (organisation, téléphone, profil métier), favoris/collections, demandes de rendez-vous et historique de facturation d’abonnement (sans jamais stocker vos numéros de carte bancaire ou codes PIN Mobile Money).',
      },
      {
        heading: '2. Finalités et base légale',
        body: 'Les traitements reposent sur l’exécution du contrat d’abonnement Socialeg Pro, votre consentement explicite (notifications, cookies de confort, demandes de contact) et le respect des obligations légales applicables en République de Côte d’Ivoire (Loi n° 2013-450 relative à la protection des données à caractère personnel).',
      },
      {
        heading: '3. Sous-traitants techniques & Paiements',
        body: 'L’authentification est opérée par Google Firebase Authentication et par le système sécurisé Socialeg, l’hébergement des données par Google Cloud SQL (PostgreSQL chiffré), les paiements locaux Côte d’Ivoire par CinetPay et les abonnements internationaux par Stripe. Aucune donnée n’est cédée ni vendue à des tiers publicitaires.',
      },
      {
        heading: '4. Vos droits (accès, rectification, suppression)',
        body: 'Vous pouvez modifier votre profil ou exercer votre droit à l’effacement définitif directement depuis votre Espace personnel (onglet Sécurité & Compte). La suppression efface irréversiblement votre compte, vos collections, vos notes et votre identifiant d’authentification.',
      },
    ],
  },
  {
    slug: 'cgu',
    eyebrow: 'Cadre contractuel Socialeg',
    title: 'Conditions Générales d’Utilisation & d’Abonnement (CGU)',
    lead: 'Applicables à l’ensemble des lecteurs gratuits et des abonnés Socialeg Pro.',
    updatedBy: 'Comité éditorial Socialeg',
    sections: [
      {
        heading: '1. Nature du service et valeur juridique des textes',
        body: 'Socialeg est une bibliothèque numérique indépendante dédiée au droit du travail et à la prévoyance sociale en République de Côte d’Ivoire. Les consolidations, analyses doctrinales, revues, simulateurs et fiches pratiques sont préparés avec rigueur éditoriale, mais seule la publication au Journal officiel de la République de Côte d’Ivoire (JORCI) fait foi. Les contenus ne se substituent pas à une consultation juridique individualisée.',
      },
      {
        heading: '2. Modèle Freemium et Abonnements Socialeg Pro',
        body: 'L’accès en ligne au Code du travail, au Code de prévoyance sociale, aux actualités juridiques, aux normes internationales et au glossaire est entièrement gratuit. Les contenus experts (analyses doctrinales Pro, revues PDF, textes réglementaires spécialisés, intégralité de la CCI 1977, fiches pratiques avancées et exports officiels PDF/Word) sont accessibles exclusivement par abonnement récurrent (Mensuel, Annuel ou Entreprise), sans achat ponctuel à l’acte.',
      },
      {
        heading: '3. Modalités de paiement et résiliation',
        body: 'Les abonnements sont réglés soit en Francs CFA (XOF) via CinetPay (Orange Money, MTN MoMo, Wave, Moov Money), soit en Euros (€) par carte bancaire via Stripe. L’abonné peut résilier son abonnement à tout moment depuis son espace personnel ou la page Abonnements.',
      },
      {
        heading: '4. Propriété intellectuelle & Usage autorisé',
        body: 'Les textes officiels relèvent du domaine public légal. En revanche, la structure éditoriale, les commentaires, analyses doctrinales, revues PDF, fiches pratiques, simulateurs et mises en forme exportées sont la propriété de Socialeg Éditions et sont concédés pour un usage interne et professionnel personnel de l’abonné (toute redistribution commerciale ou aspiration automatisée est interdite).',
      },
      {
        heading: '5. Droit applicable & Juridiction',
        body: 'Les présentes conditions sont régies par le droit de la République de Côte d’Ivoire. Tout différend relatif à leur interprétation ou exécution relève de la compétence des juridictions d’Abidjan.',
      },
    ],
  },
];

export const DEFAULT_HR_TOOL_CONFIGS: HrToolConfigRecord[] = [
  {
    slug: 'licenciement',
    indexCode: '01',
    title: 'Simulateur Licenciement & Solde de tout compte',
    shortTitle: 'Licenciement & STC',
    tagline: 'Chiffrez instantanément indemnités légales, préavis, congés et risques prud’homaux.',
    benefit: 'Barème 30 % / 35 % / 40 % exact, préavis CCI 1977, prorata gratification et barème dommages-intérêts.',
    legalRef: 'Art. 18.15 & 18.16 CT · Art. 34 & 39 CCI 1977',
    ctaLabel: 'Simuler une rupture',
    audience: 'DRH, DAF, Juristes & Salariés',
    mediaKey: 'outilLicenciement',
    imageUrl: '/images/socialeg/outils-rh/socialeg-outil-licenciement.jpeg',
    isActive: true,
    sortOrder: 1,
  },
  {
    slug: 'paie-cnps',
    indexCode: '02',
    title: 'Simulateur Paie Brut / Net, CNPS & ITS 2024',
    shortTitle: 'Paie, CNPS & ITS',
    tagline: 'Calculez le salaire net à payer et le coût total employeur selon la réforme ITS 2024.',
    benefit: 'Tranches progressives ITS 2024, réduction RICF par parts fiscales, plafonds CNPS, CMU et FDFP.',
    legalRef: 'Ord. 2023-719 (ITS 2024) · Code prévoyance sociale',
    ctaLabel: 'Calculer une paie',
    audience: 'Gestionnaires paie, DAF & Candidats',
    mediaKey: 'outilPaieCnps',
    imageUrl: '/images/socialeg/outils-rh/socialeg-outil-paie-cnps.jpeg',
    isActive: true,
    sortOrder: 2,
  },
  {
    slug: 'conges-anciennete',
    indexCode: '03',
    title: 'Calculateur Congés payés & Prime d’ancienneté',
    shortTitle: 'Congés & Ancienneté',
    tagline: 'Déterminez les jours acquis, l’allocation de congés et la prime d’ancienneté obligatoire.',
    benefit: 'Base 2,2 j/mois, majorations d’ancienneté CCI 1977, majoration mères de famille et barème 2 % à 25 %.',
    legalRef: 'Art. 25.1 & 25.2 CT · Art. 55 & 69 CCI 1977',
    ctaLabel: 'Calculer les droits',
    audience: 'Services RH & Salariés',
    mediaKey: 'outilCongesAnciennete',
    imageUrl: '/images/socialeg/outils-rh/socialeg-outil-conges-anciennete.jpeg',
    isActive: true,
    sortOrder: 3,
  },
  {
    slug: 'generateur-actes',
    indexCode: '04',
    title: 'Générateur d’Actes & Contrats RH conformes',
    shortTitle: 'Générateur d’actes',
    tagline: 'Produisez en 2 minutes des contrats CDI, CDD, avertissements et certificats prêts à signer.',
    benefit: 'Clauses vérifiées selon la Loi n° 2015-532 avec contrôle automatique des durées maximales et export Word.',
    legalRef: 'Art. 14.1, 15.4, 17.2 & 18.18 CT',
    ctaLabel: 'Générer un acte',
    audience: 'Employeurs, PME & Juristes',
    mediaKey: 'outilContrats',
    imageUrl: '/images/socialeg/outils-rh/socialeg-outil-contrats.jpeg',
    isActive: true,
    sortOrder: 4,
  },
  {
    slug: 'audit-conformite',
    indexCode: '05',
    title: 'Diagnostic Conformité RH & Risques Inspection',
    shortTitle: 'Audit conformité RH',
    tagline: 'Évaluez votre exposition aux contrôles de l’Inspection du travail et de la CNPS en 3 minutes.',
    benefit: '12 points de contrôle obligatoires, score sur 100, cartographie des sanctions et plan d’action prioritaire.',
    legalRef: 'Code du travail 2015 · Obligations CNPS',
    ctaLabel: 'Lancer l’audit express',
    audience: 'Dirigeants PME/PMI & DRH',
    mediaKey: 'outilConformite',
    imageUrl: '/images/socialeg/outils-rh/socialeg-outil-conformite.jpeg',
    isActive: true,
    sortOrder: 5,
  },
  {
    slug: 'delais-procedures',
    indexCode: '06',
    title: 'Calculateur Période d’essai, Préavis & Délais',
    shortTitle: 'Essai, Préavis & Délais',
    tagline: 'Sécurisez les dates limites d’essai, de renouvellement, de préavis et de procédure disciplinaire.',
    benefit: 'Calcul calendaire automatique par catégorie professionnelle et rappel des délais impératifs de notification.',
    legalRef: 'Art. 14.5 CT · Décret 96-195 · Art. 34 CCI',
    ctaLabel: 'Vérifier mes délais',
    audience: 'DRH, Managers & Juristes',
    mediaKey: 'outilPreavisDelais',
    imageUrl: '/images/socialeg/outils-rh/socialeg-outil-preavis-delais.jpeg',
    isActive: true,
    sortOrder: 6,
  },
];

export const DEFAULT_CMS_SITE_SETTINGS = [
  // ── MODULES (Interrupteurs fonctionnels) ──
  {
    key: 'module_experts_enabled',
    label: 'Module Experts & Rendez-vous',
    category: 'MODULES',
    value: 'false',
    description: 'Saisir "true" pour réactiver le menu, l’annuaire et la prise de rendez-vous Experts ; "false" pour masquer.',
    updatedBy: 'Système Socialeg',
  },
  {
    key: 'module_outils_rh_enabled',
    label: 'Module Outils métier & Simulateurs RH',
    category: 'MODULES',
    value: 'true',
    description: 'Saisir "true" pour afficher la suite Outils RH dans le menu et sur la page d’accueil.',
    updatedBy: 'Système Socialeg',
  },
  {
    key: 'module_abonnements_enabled',
    label: 'Module Abonnements Socialeg Pro',
    category: 'MODULES',
    value: 'true',
    description: 'Saisir "true" pour activer l’affichage des boutons et de la page d’abonnements Socialeg Pro.',
    updatedBy: 'Système Socialeg',
  },

  // ── VITRINE (Page d'accueil, Menus & Pied de page) ──
  {
    key: 'hero_title',
    label: 'Accueil — Titre principal (H1)',
    category: 'VITRINE',
    value: 'Accédez au droit social',
    description: 'Titre principal affiché dans le bandeau supérieur de la page d’accueil.',
    updatedBy: 'Système Socialeg',
  },
  {
    key: 'hero_subtitle',
    label: 'Accueil — Sous-titre d’introduction',
    category: 'VITRINE',
    value: 'Consultez les textes officiels, sécurisez vos décisions d’entreprise et pilotez votre gestion RH grâce à nos simulateurs de paie, calculateurs d’indemnités, modèles d’actes et outils de conformité sociale.',
    description: 'Texte d’accroche sous le titre principal de la page d’accueil.',
    updatedBy: 'Système Socialeg',
  },
  {
    key: 'hero_search_placeholder',
    label: 'Accueil — Texte indicatif de recherche',
    category: 'VITRINE',
    value: 'Texte, article (Art. 18.9), simulateur RH, paie, contrat…',
    description: 'Placeholder affiché dans la barre de recherche principale.',
    updatedBy: 'Système Socialeg',
  },
  {
    key: 'tools_section_eyebrow',
    label: 'Accueil Outils RH — Surtitre',
    category: 'VITRINE',
    value: 'Suite métier RH & Juridique · Côte d’Ivoire',
    description: 'Étiquette éditoriale au-dessus de la section Simulateurs RH.',
    updatedBy: 'Système Socialeg',
  },
  {
    key: 'tools_section_title',
    label: 'Accueil Outils RH — Titre de section',
    category: 'VITRINE',
    value: 'Simulateurs RH et outils opérationnels',
    description: 'Titre principal du bloc marketing Outils métier sur la page d’accueil.',
    updatedBy: 'Système Socialeg',
  },
  {
    key: 'tools_section_subtitle',
    label: 'Accueil Outils RH — Description',
    category: 'VITRINE',
    value: 'Passez de la consultation des textes à l’exécution sécurisée : calculez une paie ITS 2024, chiffrez un solde de tout compte, générez un contrat conforme ou auditez vos obligations CNPS en quelques secondes.',
    description: 'Texte de présentation de la suite Outils RH sur la page d’accueil.',
    updatedBy: 'Système Socialeg',
  },
  {
    key: 'tools_page_title',
    label: 'Page /outils — Titre campagne',
    category: 'VITRINE',
    value: 'Automatisez vos calculs RH et sécurisez chaque décision sociale',
    description: 'Titre principal (H1) de la page vitrine des simulateurs RH (/outils).',
    updatedBy: 'Système Socialeg',
  },
  {
    key: 'tools_page_subtitle',
    label: 'Page /outils — Sous-titre campagne',
    category: 'VITRINE',
    value: 'Six outils métier conçus pour les DRH, DAF, dirigeants de PME et juristes en Côte d’Ivoire : indemnités de licenciement, paie Brut/Net ITS 2024 & CNPS, congés payés, générateur de contrats et audit de conformité.',
    description: 'Description d’accroche en haut de la page /outils.',
    updatedBy: 'Système Socialeg',
  },
  {
    key: 'corpus_section_title',
    label: 'Accueil Corpus — Titre de section',
    category: 'VITRINE',
    value: 'Les corpus juridiques',
    description: 'Titre de la section Corpus juridique sur la page d’accueil.',
    updatedBy: 'Système Socialeg',
  },
  {
    key: 'corpus_section_subtitle',
    label: 'Accueil Corpus — Sous-titre',
    category: 'VITRINE',
    value: 'Sources normatives consolidées, référencées au Journal officiel (JORCI) et structurées pour la consultation juridique.',
    description: 'Description affichée sous le titre Les corpus juridiques.',
    updatedBy: 'Système Socialeg',
  },
  {
    key: 'nav_label_accueil',
    label: 'Menu principal — Libellé Accueil',
    category: 'VITRINE',
    value: 'Accueil',
    description: 'Intitulé du lien Accueil dans la barre de navigation.',
    updatedBy: 'Système Socialeg',
  },
  {
    key: 'nav_label_actualites',
    label: 'Menu principal — Libellé Actualité',
    category: 'VITRINE',
    value: 'Actualité',
    description: 'Intitulé du lien Actualité dans la barre de navigation.',
    updatedBy: 'Système Socialeg',
  },
  {
    key: 'nav_label_corpus',
    label: 'Menu principal — Libellé Corpus',
    category: 'VITRINE',
    value: 'Corpus',
    description: 'Intitulé du méga-menu Corpus dans la barre de navigation.',
    updatedBy: 'Système Socialeg',
  },
  {
    key: 'nav_label_ressources',
    label: 'Menu principal — Libellé Ressources',
    category: 'VITRINE',
    value: 'Ressources',
    description: 'Intitulé du méga-menu Ressources dans la barre de navigation.',
    updatedBy: 'Système Socialeg',
  },
  {
    key: 'nav_label_outils',
    label: 'Menu principal — Libellé Outils RH',
    category: 'VITRINE',
    value: 'Outils RH',
    description: 'Intitulé du méga-menu Outils RH dans la barre de navigation.',
    updatedBy: 'Système Socialeg',
  },
  {
    key: 'footer_tagline',
    label: 'Pied de page — Présentation courte',
    category: 'VITRINE',
    value: 'Droit du travail, prévoyance sociale et simulateurs RH en Côte d’Ivoire.',
    description: 'Phrase courte affichée sous le logo Socialeg dans le pied de page.',
    updatedBy: 'Système Socialeg',
  },
  {
    key: 'newsletter_title',
    label: 'Newsletter — Titre',
    category: 'VITRINE',
    value: 'Newsletter droit social',
    description: 'Titre du bandeau d’inscription à la newsletter dans le pied de page.',
    updatedBy: 'Système Socialeg',
  },
  {
    key: 'newsletter_subtitle',
    label: 'Newsletter — Sous-titre',
    category: 'VITRINE',
    value: 'Décrets, barèmes CNPS et nouveaux outils RH chaque semaine.',
    description: 'Phrase courte expliquant le contenu de la newsletter.',
    updatedBy: 'Système Socialeg',
  },
  {
    key: 'social_linkedin_url',
    label: 'Réseau social — LinkedIn (URL https://)',
    category: 'VITRINE',
    value: 'https://www.linkedin.com',
    description: 'Lien vers la page LinkedIn officielle de Socialeg (laisser vide pour masquer le bouton).',
    updatedBy: 'Système Socialeg',
  },
  {
    key: 'social_facebook_url',
    label: 'Réseau social — Facebook (URL https://)',
    category: 'VITRINE',
    value: 'https://www.facebook.com',
    description: 'Lien vers la page Facebook officielle de Socialeg (laisser vide pour masquer le bouton).',
    updatedBy: 'Système Socialeg',
  },
  {
    key: 'social_x_url',
    label: 'Réseau social — X / Twitter (URL https://)',
    category: 'VITRINE',
    value: 'https://x.com',
    description: 'Lien vers le compte X officiel de Socialeg (laisser vide pour masquer le bouton).',
    updatedBy: 'Système Socialeg',
  },
  {
    key: 'social_youtube_url',
    label: 'Réseau social — YouTube (URL https://)',
    category: 'VITRINE',
    value: 'https://www.youtube.com',
    description: 'Lien vers la chaîne YouTube officielle de Socialeg (laisser vide pour masquer le bouton).',
    updatedBy: 'Système Socialeg',
  },
  {
    key: 'social_whatsapp_url',
    label: 'Réseau social — Chaîne WhatsApp (URL https://)',
    category: 'VITRINE',
    value: 'https://whatsapp.com',
    description: 'Lien vers la chaîne ou le contact WhatsApp officiel de Socialeg (laisser vide pour masquer le bouton).',
    updatedBy: 'Système Socialeg',
  },

  // ── BAREMES_RH (Paramètres numériques des simulateurs RH — modifiables en cas de décret) ──
  {
    key: 'hr_smig_fcfa',
    label: 'Barème RH — SMIG mensuel (FCFA)',
    category: 'BAREMES_RH',
    value: '75000',
    description: 'Montant légal du SMIG mensuel en Côte d’Ivoire (en FCFA). Impacte les calculs de paie et plafonds.',
    updatedBy: 'Système Socialeg',
  },
  {
    key: 'hr_prime_transport_fcfa',
    label: 'Barème RH — Prime de transport exonérée (FCFA)',
    category: 'BAREMES_RH',
    value: '30000',
    description: 'Plafond mensuel exonéré de la prime de transport (Abidjan : 30 000 FCFA).',
    updatedBy: 'Système Socialeg',
  },
  {
    key: 'hr_cnps_retraite_plafond_fcfa',
    label: 'Barème RH — Plafond CNPS Retraite (FCFA)',
    category: 'BAREMES_RH',
    value: '3375000',
    description: 'Assiette mensuelle plafonnée pour l’assurance vieillesse IPS-CNPS (45 × SMIG = 3 375 000 FCFA).',
    updatedBy: 'Système Socialeg',
  },
  {
    key: 'hr_cnps_pf_at_plafond_fcfa',
    label: 'Barème RH — Plafond CNPS PF & AT (FCFA)',
    category: 'BAREMES_RH',
    value: '70000',
    description: 'Plafond mensuel de cotisation Prestations Familiales et Accidents du Travail (70 000 FCFA).',
    updatedBy: 'Système Socialeg',
  },
  {
    key: 'hr_cnps_retraite_salarie_pct',
    label: 'Barème RH — Taux CNPS Retraite Salarié (%)',
    category: 'BAREMES_RH',
    value: '6.3',
    description: 'Taux salarial de cotisation vieillesse IPS-CNPS en pourcentage (ex. 6.3 pour 6,3 %).',
    updatedBy: 'Système Socialeg',
  },
  {
    key: 'hr_cnps_retraite_employeur_pct',
    label: 'Barème RH — Taux CNPS Retraite Employeur (%)',
    category: 'BAREMES_RH',
    value: '7.7',
    description: 'Taux patronal de cotisation vieillesse IPS-CNPS en pourcentage (ex. 7.7 pour 7,7 %).',
    updatedBy: 'Système Socialeg',
  },
  {
    key: 'hr_cnps_pf_employeur_pct',
    label: 'Barème RH — Taux CNPS Prestations Familiales (%)',
    category: 'BAREMES_RH',
    value: '5.75',
    description: 'Taux patronal Prestations Familiales + Maternité en pourcentage (ex. 5.75 pour 5,75 %).',
    updatedBy: 'Système Socialeg',
  },
  {
    key: 'hr_fdfp_employeur_pct',
    label: 'Barème RH — Taux FDFP Employeur (%)',
    category: 'BAREMES_RH',
    value: '1.6',
    description: 'Taxe d’apprentissage (0,4 %) + Formation continue (1,2 %) = 1,6 %.',
    updatedBy: 'Système Socialeg',
  },
  {
    key: 'hr_cmu_part_unitaire_fcfa',
    label: 'Barème RH — Cotisation CMU par bénéficiaire et part (FCFA)',
    category: 'BAREMES_RH',
    value: '500',
    description: 'Montant mensuel par part (500 FCFA salarié + 500 FCFA employeur = 1 000 FCFA/bénéficiaire).',
    updatedBy: 'Système Socialeg',
  },
  {
    key: 'hr_indemnite_taux_1_5_pct',
    label: 'Barème RH — Licenciement 1 à 5 ans (%)',
    category: 'BAREMES_RH',
    value: '30',
    description: 'Pourcentage du salaire mensuel moyen par année d’ancienneté de 1 à 5 ans (Art. 39 CCI 1977).',
    updatedBy: 'Système Socialeg',
  },
  {
    key: 'hr_indemnite_taux_6_10_pct',
    label: 'Barème RH — Licenciement 6 à 10 ans (%)',
    category: 'BAREMES_RH',
    value: '35',
    description: 'Pourcentage du salaire mensuel moyen par année d’ancienneté de 6 à 10 ans (Art. 39 CCI 1977).',
    updatedBy: 'Système Socialeg',
  },
  {
    key: 'hr_indemnite_taux_plus_10_pct',
    label: 'Barème RH — Licenciement au-delà de 10 ans (%)',
    category: 'BAREMES_RH',
    value: '40',
    description: 'Pourcentage du salaire mensuel moyen par année au-delà de 10 ans (Art. 39 CCI 1977).',
    updatedBy: 'Système Socialeg',
  },
  {
    key: 'hr_conges_jours_par_mois',
    label: 'Barème RH — Congés payés (jours ouvrables / mois)',
    category: 'BAREMES_RH',
    value: '2.2',
    description: 'Nombre de jours ouvrables acquis par mois de service effectif (Art. 25.1 Code du travail : 2,2).',
    updatedBy: 'Système Socialeg',
  },

  // ── MEDIAS (URLs d'illustrations personnalisables — laisser vide pour conserver les photos officielles /images/socialeg/) ──
  {
    key: 'media_code_travail',
    label: 'Visuel — Code du travail (URL https:// ou /images/...)',
    category: 'MEDIAS',
    value: '',
    description: 'URL d’image personnalisée pour le Code du travail. Laisser vide pour /images/socialeg/corpus/socialeg-code-du-travail.jpeg.',
    updatedBy: 'Système Socialeg',
  },
  {
    key: 'media_prevoyance_sociale',
    label: 'Visuel — Code de prévoyance sociale',
    category: 'MEDIAS',
    value: '',
    description: 'URL d’image personnalisée pour la Prévoyance sociale / CNPS. Laisser vide pour /images/socialeg/corpus/socialeg-code-prevoyance-sociale.jpeg.',
    updatedBy: 'Système Socialeg',
  },
  {
    key: 'media_lois_reglements',
    label: 'Visuel — Lois et règlements',
    category: 'MEDIAS',
    value: '',
    description: 'URL d’image personnalisée pour Lois et règlements. Laisser vide pour /images/socialeg/corpus/socialeg-lois-reglements.jpeg.',
    updatedBy: 'Système Socialeg',
  },
  {
    key: 'media_jurisprudence',
    label: 'Visuel — Jurisprudence sociale',
    category: 'MEDIAS',
    value: '',
    description: 'URL d’image personnalisée pour la Jurisprudence sociale. Laisser vide pour /images/socialeg/corpus/socialeg-jurisprudence-sociale.jpeg.',
    updatedBy: 'Système Socialeg',
  },
  {
    key: 'media_conventions',
    label: 'Visuel — Conventions collectives',
    category: 'MEDIAS',
    value: '',
    description: 'URL d’image personnalisée pour les Conventions collectives. Laisser vide pour /images/socialeg/corpus/socialeg-conventions-collectives.jpeg.',
    updatedBy: 'Système Socialeg',
  },
  {
    key: 'media_normes_internationales',
    label: 'Visuel — Normes internationales',
    category: 'MEDIAS',
    value: '',
    description: 'URL d’image personnalisée pour les Normes internationales OIT. Laisser vide pour /images/socialeg/corpus/socialeg-normes-internationales.jpeg.',
    updatedBy: 'Système Socialeg',
  },
  {
    key: 'media_outils_simulateur',
    label: 'Visuel — Suite Outils RH',
    category: 'MEDIAS',
    value: '',
    description: 'URL d’image personnalisée pour la Suite Outils RH. Laisser vide pour /images/socialeg/outils-rh/socialeg-suite-rh.jpeg.',
    updatedBy: 'Système Socialeg',
  },
  {
    key: 'media_outils_audit',
    label: 'Visuel — Audit conformité RH',
    category: 'MEDIAS',
    value: '',
    description: 'URL d’image personnalisée pour l’Audit conformité. Laisser vide pour /images/socialeg/outils-rh/socialeg-outil-conformite.jpeg.',
    updatedBy: 'Système Socialeg',
  },
];

function parsePositiveNumber(raw: string | undefined, fallback: number): number {
  if (!raw) return fallback;
  const parsed = Number(raw.replace(',', '.').trim());
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
}

export function resolveHrRatesFromSettings(
  siteSettings: Record<string, string> | undefined
): Required<HrRatesOverride> {
  const s = siteSettings || {};
  return {
    smig: parsePositiveNumber(s.hr_smig_fcfa, 75000),
    primeTransportExoneree: parsePositiveNumber(s.hr_prime_transport_fcfa, 30000),
    cnpsRetraitePlafond: parsePositiveNumber(s.hr_cnps_retraite_plafond_fcfa, 3375000),
    cnpsPfAtPlafond: parsePositiveNumber(s.hr_cnps_pf_at_plafond_fcfa, 70000),
    cnpsRetraiteSalarie: parsePositiveNumber(s.hr_cnps_retraite_salarie_pct, 6.3) / 100,
    cnpsRetraiteEmployeur: parsePositiveNumber(s.hr_cnps_retraite_employeur_pct, 7.7) / 100,
    cnpsPfEmployeur: parsePositiveNumber(s.hr_cnps_pf_employeur_pct, 5.75) / 100,
    fdfpEmployeur: parsePositiveNumber(s.hr_fdfp_employeur_pct, 1.6) / 100,
    cmuPartUnitaire: parsePositiveNumber(s.hr_cmu_part_unitaire_fcfa, 500),
    indemniteTaux1: parsePositiveNumber(s.hr_indemnite_taux_1_5_pct, 30) / 100,
    indemniteTaux2: parsePositiveNumber(s.hr_indemnite_taux_6_10_pct, 35) / 100,
    indemniteTaux3: parsePositiveNumber(s.hr_indemnite_taux_plus_10_pct, 40) / 100,
    congesJoursParMois: parsePositiveNumber(s.hr_conges_jours_par_mois, 2.2),
  };
}

export function isModuleEnabled(
  siteSettings: Record<string, string> | undefined,
  settingKey: string,
  fallback: boolean
): boolean {
  const raw = siteSettings?.[settingKey];
  if (raw === undefined || raw === '') return fallback;
  const normalized = raw.trim().toLowerCase();
  if (normalized === 'true' || normalized === '1' || normalized === 'oui') return true;
  if (normalized === 'false' || normalized === '0' || normalized === 'non') return false;
  return fallback;
}

export function isSafeMediaUrl(url: string | null | undefined): string | null {
  if (!url) return null;
  const trimmed = url.trim();
  if (!trimmed) return null;
  if (
    (trimmed.startsWith('/assets/') || trimmed.startsWith('/images/')) &&
    !trimmed.includes('..') &&
    !trimmed.startsWith('//')
  ) {
    return trimmed;
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:') return parsed.toString();
  } catch {
    return null;
  }
  return null;
}
