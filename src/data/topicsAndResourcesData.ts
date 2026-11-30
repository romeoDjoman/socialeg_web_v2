import type { NewsArticle, PracticalResource, TopicDossier } from '../types/legal';
import practicalResourcesJson from './corpus/practicalResources.json' with { type: 'json' };

export const TOPIC_DOSSIERS: TopicDossier[] = [
  {
    id: 'top-cdd-cdi',
    slug: 'contrat-de-travail-cdd-cdi',
    title: 'Contrat de travail : CDI, CDD et période d’essai',
    domain: 'DROIT_DU_TRAVAIL',
    shortDescription: 'Conditions de conclusion, forme écrite, période d’essai, durée maximale du CDD (2 ans), renouvellement et indemnité de fin de contrat.',
    definition:
      'Le contrat de travail est la convention par laquelle une personne physique s’engage à exercer une activité professionnelle moyennant rémunération sous la direction et l’autorité d’un employeur. Le contrat à durée indéterminée (CDI) est le droit commun ; le contrat à durée déterminée (CDD) est strictement encadré par le Code du travail ivoirien.',
    legalFramework:
      'Loi n° 2015-532 du 20 juillet 2015 portant Code du travail (Articles 14.1 à 15.10), Décret n° 96-195 relatif à l’engagement à l’essai, et Convention collective interprofessionnelle du 19 juillet 1977 (Article 14).',
    conditions: [
      'Tout CDD (à terme précis ou imprécis) doit impérativement être constaté par écrit ou par une lettre d’embauche.',
      'La période d’essai et son unique renouvellement doivent être stipulés par écrit dès l’origine.',
      'Les CDD affectés à des emplois permanents ne peuvent dépasser le tiers (1/3) de l’effectif total de l’entreprise.',
      'La durée totale d’un CDD à terme précis, renouvellements compris, ne peut excéder deux (2) ans.',
    ],
    rightsAndObligations: {
      employers: [
        'Déclarer le travailleur à l’IPS-CNPS dès la prise de service.',
        'Remettre un exemplaire écrit du contrat et respecter la classification catégorielle.',
        'Verser l’indemnité de fin de contrat (3 % des salaires bruts) à l’échéance du CDD si aucun CDI n’est conclu.',
      ],
      workers: [
        'Exécuter personnellement et loyalement la prestation de travail convenue.',
        'Respecter le règlement intérieur et les consignes de santé et sécurité au travail.',
        'Bénéficier des mêmes droits collectifs et conditions de travail que les salariés en CDI.',
      ],
    },
    procedures: [
      'Rédaction du contrat mentionnant l’identité des parties, le poste, la catégorie, le lieu de travail, la rémunération, la durée de l’essai et le terme éventuel.',
      'Immatriculation du salarié auprès de l’IPS-CNPS et déclaration CMU auprès de l’IPS-CNAM.',
      'En cas de renouvellement d’essai, notification écrite expresse avant l’expiration de la période initiale.',
    ],
    deadlines: [
      { label: 'Essai ouvriers/employés payés au mois', duration: '1 mois (renouvelable 1 fois)', reference: 'CCI Art. 14' },
      { label: 'Essai agents de maîtrise et techniciens', duration: '2 mois (renouvelable 1 fois)', reference: 'CCI Art. 14' },
      { label: 'Essai ingénieurs et cadres', duration: '3 mois (renouvelable 1 fois)', reference: 'CCI Art. 14' },
      { label: 'Durée maximale CDD à terme précis', duration: '2 ans (renouvellements inclus)', reference: 'Code du travail, Art. 15.4' },
    ],
    exceptions: [
      'Le CDD à terme imprécis (remplacement d’un salarié absent, surcroît occasionnel, travail saisonnier, chantier) n’est pas soumis au plafond fixe de 2 ans mais prend fin à la réalisation de son objet.',
      'L’indemnité de fin de contrat (3 %) n’est pas due si le salarié refuse un CDI pour un emploi similaire ou en cas de faute lourde.',
    ],
    practicalExamples: [
      {
        title: 'Exemple pratique — Renouvellement successif d’un CDD',
        scenario: 'Une entreprise à Abidjan conclut un CDD de 12 mois avec un comptable, puis le renouvelle deux fois pour 8 mois chacun (soit 28 mois au total).',
        application:
          'En dépassant le plafond légal de 24 mois fixé par l’article 15.4 du Code du travail, le contrat est réputé transformé en contrat à durée indéterminée (CDI) avec toutes les conséquences en cas de rupture.',
      },
    ],
    referenceTexts: [
      { label: 'Code du travail, Art. 14.1 (Contrat de travail)', path: '/codes/code-du-travail/articles/ct-art-14-1' },
      { label: 'Code du travail, Art. 14.5 (Période d’essai)', path: '/codes/code-du-travail/articles/ct-art-14-5' },
      { label: 'Code du travail, Art. 15.1 (CDD — écrit et quota)', path: '/codes/code-du-travail/articles/ct-art-15-1' },
      { label: 'Code du travail, Art. 15.4 (Durée 2 ans et 3 %)', path: '/codes/code-du-travail/articles/ct-art-15-4' },
    ],
    relevantJurisprudence: [
      { label: 'Requalification du CDD en CDI au-delà de 2 ans', path: '/jurisprudence/requalification-cdd-depassement-duree-maximale' },
    ],
    faq: [
      {
        question: 'Un contrat de travail verbal est-il valable en Côte d’Ivoire ?',
        answer: 'Un CDI à temps plein sans période d’essai peut être prouvé par tout moyen. En revanche, un CDD ou une période d’essai non constatés par écrit sont automatiquement requalifiés en CDI définitif.',
      },
      {
        question: 'Peut-on rompre un CDD avant son terme ?',
        answer: 'Hors accord écrit des deux parties, force majeure ou faute lourde, la rupture anticipée d’un CDD ouvre droit à des dommages-intérêts correspondant aux salaires restant à courir jusqu’au terme prévu.',
      },
    ],
    updatedAt: '2026-10-18',
    author: 'Rédaction juridique Socialeg',
    editorialValidator: 'Comité de validation — Droit du travail CI',
  },
  {
    id: 'top-licenciement-eco',
    slug: 'licenciement-motif-economique',
    title: 'Licenciement pour motif économique et rupture du contrat',
    domain: 'DROIT_DU_TRAVAIL',
    shortDescription: 'Définition légale, procédure collective devant les délégués du personnel et l’Inspecteur du travail (délai de 15 jours ouvrables), indemnités et priorité de réembauche.',
    definition:
      'Le licenciement pour motif économique est la rupture du contrat de travail décidée par l’employeur pour un motif non inhérent à la personne du salarié, résultant d’une suppression ou transformation d’emploi consécutive à des mutations technologiques, une restructuration ou des difficultés économiques compromettant l’équilibre financier de l’entreprise.',
    legalFramework:
      'Code du travail (Loi n° 2015-532), Articles 18.3 à 18.18 ; Décret n° 96-201 relatif à l’indemnité de licenciement ; Convention collective interprofessionnelle (Articles 34 à 39).',
    conditions: [
      'Existence réelle et démontrable de difficultés économiques, restructuration ou mutations technologiques.',
      'Lorsque plus d’un salarié est concerné : obligation d’organiser une réunion d’information et d’explication avec les délégués du personnel en présence de l’Inspecteur du travail.',
      'Respect de critères objectifs d’ordre des licenciements (aptitudes professionnelles, ancienneté, charges de famille).',
    ],
    rightsAndObligations: {
      employers: [
        'Transmettre le dossier économique complet aux délégués du personnel et à l’Inspecteur du travail au moins 15 jours ouvrables avant la réunion.',
        'Notifier individuellement chaque licenciement par écrit motivé après la réunion et le procès-verbal.',
        'Verser l’indemnité de licenciement, le préavis, l’indemnité compensatrice de congés, et remettre le certificat de travail ainsi que le relevé nominatif CNPS.',
      ],
      workers: [
        'Être informé et représenté par les délégués du personnel (qui peuvent être assistés de représentants syndicaux).',
        'Percevoir l’intégralité des droits de rupture légaux et conventionnels.',
        'Bénéficier d’une priorité de réembauche pendant deux (2) ans dans la même catégorie d’emploi.',
      ],
    },
    procedures: [
      'Étape 1 : Constitution du dossier économique (causes, critères, liste nominative, calendrier, mesures sociales envisagées).',
      'Étape 2 : Envoi simultané aux délégués du personnel et à l’Inspecteur du travail 15 jours ouvrables avant la réunion.',
      'Étape 3 : Tenue de la réunion d’information et d’explication avec l’Inspecteur du travail et établissement d’un procès-verbal.',
      'Étape 4 : Notification écrite des licenciements et règlement du solde de tout compte + documents de fin de contrat.',
    ],
    deadlines: [
      { label: 'Transmission préalable du dossier économique', duration: '15 jours ouvrables minimum avant la réunion', reference: 'Code du travail, Art. 18.10' },
      { label: 'Priorité de réembauche du salarié licencié', duration: '2 ans à compter de la rupture', reference: 'Code du travail, Art. 18.13' },
      { label: 'Ancienneté minimale pour l’indemnité de licenciement', duration: '1 an de service continu', reference: 'Décret n° 96-201' },
    ],
    exceptions: [
      'Si le licenciement pour motif économique ne concerne qu’un seul salarié, la procédure collective de réunion avec les délégués ne s’applique pas, mais la réalité du motif économique et la notification écrite demeurent impératives.',
      'Si un délégué du personnel figure sur la liste, son licenciement reste soumis à l’autorisation préalable expresse de l’Inspecteur du travail (Art. 61.8).',
    ],
    practicalExamples: [
      {
        title: 'Exemple pratique — Calcul indicatif des tranches d’indemnité (Art. 39 CCI / Décret n° 96-201)',
        scenario: 'Un salarié ayant 8 années d’ancienneté et un salaire mensuel moyen des 12 derniers mois de 300 000 FCFA est licencié pour motif économique.',
        application:
          'Tranche 1 (5 premières années à 30 %) : 5 × 30 % × 300 000 = 450 000 FCFA. Tranche 2 (3 années suivantes à 35 %) : 3 × 35 % × 300 000 = 315 000 FCFA. Total indemnité de licenciement : 765 000 FCFA (hors préavis et congés payés). Exemple pédagogique ne valant pas liquidation juridique définitive.',
      },
    ],
    referenceTexts: [
      { label: 'Code du travail, Art. 18.9 (Licenciement économique)', path: '/codes/code-du-travail/articles/ct-art-18-9' },
      { label: 'Code du travail, Art. 18.16 (Indemnité de licenciement)', path: '/codes/code-du-travail/articles/ct-art-18-16' },
      { label: 'Code du travail, Art. 18.18 (Certificat et relevé CNPS)', path: '/codes/code-du-travail/articles/ct-art-18-18' },
      { label: 'Décret n° 96-201 (Indemnité de licenciement)', path: '/textes/decret-96-201-indemnite-licenciement' },
    ],
    relevantJurisprudence: [
      { label: 'Contrôle du motif légitime de licenciement', path: '/jurisprudence/controle-motif-legitime-licenciement-ci' },
    ],
    faq: [
      {
        question: 'L’employeur peut-il recourir au chômage technique avant un licenciement économique ?',
        answer: 'Oui. L’article 16.11 autorise la mise en chômage technique pour difficultés économiques graves (2 mois maximum imposables sur 12 mois, prorogeables de 4 mois par accord moyennant au moins 1/3 du salaire brut).',
      },
    ],
    updatedAt: '2026-10-18',
    author: 'Rédaction juridique Socialeg',
    editorialValidator: 'Comité de validation — Droit du travail CI',
  },
  {
    id: 'top-maternite',
    slug: 'protection-maternite-egalite',
    title: 'Congé de maternité, allaitement et protection contre les discriminations',
    domain: 'DROIT_DU_TRAVAIL',
    shortDescription: 'Durée du congé de maternité (14 semaines + majorations), indemnisation à 100 % par la CNPS, protection contre le licenciement et repos pour allaitement.',
    definition:
      'Ensemble des règles légales et de prévoyance sociale garantissant la santé de la salariée enceinte ou accouchée, le maintien de son emploi et la compensation intégrale de sa rémunération pendant le congé de maternité.',
    legalFramework:
      'Code du travail (Articles 4, 5, 23.3 à 23.8) ; Code de prévoyance sociale (Articles 52 et 53) ; Conventions OIT n° 100 et n° 111.',
    conditions: [
      'Grossesse médicalement constatée et déclarée à l’employeur et à l’IPS-CNPS.',
      'Pour l’indemnité journalière CNPS : justifier d’au moins 3 mois de travail effectif immatriculé.',
    ],
    rightsAndObligations: {
      employers: [
        'Respecter l’interdiction absolue de licencier pendant la grossesse et le congé de maternité (hors faute lourde étrangère à la grossesse ou impossibilité absolue de maintien).',
        'Délivrer les attestations nécessaires à la constitution du dossier CNPS de la salariée.',
        'Aménager les postes exposant la salariée enceinte à des travaux pénibles ou dangereux.',
      ],
      workers: [
        'Suspendre le travail pendant 14 semaines consécutives (6 semaines avant et 8 semaines après l’accouchement), +2 semaines en cas de naissance multiple, +3 semaines en cas de maladie liée à la grossesse ou aux couches.',
        'Percevoir 100 % du salaire antérieur via l’indemnité journalière CNPS.',
        'Bénéficier d’une heure de repos payée par jour pour allaitement pendant 15 mois après la naissance.',
      ],
    },
    procedures: [
      'Remise du certificat médical de grossesse à l’employeur.',
      'Dépôt du dossier d’indemnités journalières auprès de l’agence IPS-CNPS (certificat de grossesse, attestation d’arrêt de travail, bulletins de paie, pièce d’identité).',
    ],
    deadlines: [
      { label: 'Durée légale du congé de maternité', duration: '14 semaines (6 avant / 8 après)', reference: 'Code du travail, Art. 23.5' },
      { label: 'Prolongation naissance multiple', duration: '+2 semaines postnatales', reference: 'Code du travail, Art. 23.5' },
      { label: 'Repos d’allaitement', duration: '1 heure/jour pendant 15 mois', reference: 'Code du travail, Art. 23.7' },
    ],
    exceptions: [
      'La salariée enceinte peut quitter son emploi sans préavis et sans indemnité de rupture pendant sa grossesse ou durant la période d’allaitement.',
    ],
    practicalExamples: [
      {
        title: 'Exemple pratique — Naissance gémellaire',
        scenario: 'Une salariée immatriculée depuis 2 ans accouche de jumeaux.',
        application:
          'En application de l’article 23.5 du Code du travail (Loi n° 2015-532), son congé postnatal est porté de 8 à 10 semaines, soit un congé total de 16 semaines indemnisées.',
      },
    ],
    referenceTexts: [
      { label: 'Code du travail, Art. 23.5 (Congé de maternité)', path: '/codes/code-du-travail/articles/ct-art-23-5' },
      { label: 'Code de prévoyance sociale, Art. 52 (Indemnités maternité)', path: '/codes/code-de-prevoyance-sociale/articles/cps-art-52' },
      { label: 'Code du travail, Art. 4 & 5 (Discriminations et harcèlement)', path: '/codes/code-du-travail/articles/ct-art-4' },
    ],
    relevantJurisprudence: [],
    faq: [
      {
        question: 'Le congé de maternité réduit-il les droits aux congés payés annuels ?',
        answer: 'Non. La période de congé de maternité est légalement assimilée à une période de service effectif pour l’acquisition des congés payés et de l’ancienneté.',
      },
    ],
    updatedAt: '2026-10-18',
    author: 'Rédaction juridique Socialeg',
    editorialValidator: 'Comité de validation — Droit social CI',
  },
  {
    id: 'top-cnps-cotisations',
    slug: 'cotisations-sociales-cnps',
    title: 'Cotisations sociales CNPS, affiliation et obligations déclaratives',
    domain: 'PREVOYANCE_SOCIALE',
    shortDescription: 'Affiliation obligatoire, immatriculation des salariés, taux par branche (prestations familiales, AT/MP, retraite 14 %), DISA annuelle et échéances.',
    definition:
      'Ensemble des contributions obligatoires versées par les employeurs et les salariés à l’IPS-CNPS pour financer les prestations familiales, la maternité, les accidents du travail/maladies professionnelles et la retraite.',
    legalFramework:
      'Code de prévoyance sociale (Loi n° 99-477 modifiée par l’Ordonnance n° 2012-03), Articles 5 et 23 et suivants ; Décret n° 2019-637 (RSTI pour les travailleurs indépendants).',
    conditions: [
      'Obligatoire dès l’embauche du premier travailleur salarié en Côte d’Ivoire.',
      'Assiette constituée de l’ensemble des rémunérations brutes soumises à cotisation dans la limite des plafonds réglementaires de chaque branche.',
    ],
    rightsAndObligations: {
      employers: [
        'S’affilier auprès de l’IPS-CNPS et déclarer chaque salarié dès son recrutement.',
        'Déclarer et verser les cotisations mensuellement (20 salariés et plus) ou trimestriellement (moins de 20 salariés) au plus tard le 15 du mois suivant.',
        'Déposer chaque année la Déclaration Individuelle des Salaires Annuels (DISA) avant le 31 mars.',
      ],
      workers: [
        'Vérifier son numéro d’immatriculation CNPS et la mention des retenues retraite (6,3 %) sur son bulletin de paie.',
        'Consulter son relevé de carrière et exiger le relevé nominatif CNPS en fin de contrat (Art. 18.18 Code du travail).',
      ],
    },
    procedures: [
      'Immatriculation employeur et télédéclaration via le portail e-CNPS (cnps.ci).',
      'Calcul et versement mensuel/trimestriel des cotisations des trois branches + CMU auprès de la CNAM.',
      'Dépôt annuel de la DISA pour la mise à jour des droits individuels à la retraite.',
    ],
    deadlines: [
      { label: 'Appel de cotisations mensuel / trimestriel', duration: 'Au plus tard le 15 du mois suivant', reference: 'Code de prévoyance sociale, Art. 23' },
      { label: 'Déclaration annuelle DISA', duration: 'Avant le 31 mars de l’année N+1', reference: 'Réglementation IPS-CNPS' },
    ],
    exceptions: [
      'Les travailleurs indépendants relèvent du Régime Social des Travailleurs Indépendants (RSTI, cotisation globale de 12 % sur revenu catégoriel déclaré).',
    ],
    practicalExamples: [
      {
        title: 'Exemple pratique — Répartition indicative des taux de cotisation CNPS',
        scenario: 'Une entreprise tertiaire (taux AT/MP de 2 %) emploie 25 salariés.',
        application:
          'Part patronale : Prestations familiales 5,75 % (dont 0,75 % maternité) + AT/MP 2 % (sur plafond 70 000 FCFA) + Retraite 7,7 % (sur plafond retraite). Part salariale : Retraite 6,3 %. Déclaration mensuelle obligatoire avant le 15 du mois suivant.',
      },
    ],
    referenceTexts: [
      { label: 'Code de prévoyance sociale, Art. 5 (Affiliation)', path: '/codes/code-de-prevoyance-sociale/articles/cps-art-5' },
      { label: 'Code de prévoyance sociale, Art. 23 (Cotisations)', path: '/codes/code-de-prevoyance-sociale/articles/cps-art-23' },
      { label: 'Code de prévoyance sociale (Texte intégral)', path: '/codes/code-de-prevoyance-sociale' },
      { label: 'Fiche pratique : pension de retraite CNPS', path: '/ressources/pension-retraite' },
    ],
    relevantJurisprudence: [],
    faq: [
      {
        question: 'Que faire si mon employeur retient la CNPS sur mon salaire sans la reverser ?',
        answer: 'Le salarié peut demander un relevé de carrière auprès d’une agence IPS-CNPS et saisir le service de contrôle employeurs de la CNPS ou l’Inspection du travail.',
      },
    ],
    updatedAt: '2026-10-18',
    author: 'Rédaction juridique Socialeg',
    editorialValidator: 'Comité de validation — Prévoyance sociale CI',
  },
  {
    id: 'top-smig-salaire',
    slug: 'salaire-minimum-smig',
    title: 'Salaire minimum (SMIG à 75 000 FCFA), bulletin de paie et prime d’ancienneté',
    domain: 'DROIT_DU_TRAVAIL',
    shortDescription: 'Revalorisation du SMIG par le Décret n° 2022-988, égalité de rémunération, périodicité de paiement et prime d’ancienneté conventionnelle.',
    definition:
      'Le salaire constitue la contrepartie directe du travail fourni. En République de Côte d’Ivoire, aucun travailleur du secteur privé non agricole ne peut percevoir un salaire mensuel inférieur au SMIG légal de 75 000 FCFA.',
    legalFramework:
      'Code du travail (Articles 31.1 à 32.7), Décret n° 2022-988 du 21 décembre 2022 portant revalorisation du SMIG, Convention collective interprofessionnelle (Articles 44 à 56).',
    conditions: [
      'Application impérative du SMIG de 75 000 FCFA/mois à tout salarié non agricole depuis le 1er janvier 2023.',
      'Respect des salaires minima catégoriels de branche lorsqu’ils dépassent le SMIG.',
    ],
    rightsAndObligations: {
      employers: [
        'Payer le salaire à intervalles réguliers (au plus tard 8 jours après la fin du mois pour les mensuels).',
        'Délivrer un bulletin de paie individuel détaillé à chaque échéance.',
        'Appliquer la prime d’ancienneté (2 % après 2 ans puis +1 %/an jusqu’à 25 %) conformément à l’article 55 de la CCI.',
      ],
      workers: [
        'Recevoir une rémunération égale pour un travail de valeur égale.',
        'Conserver ses bulletins de paie pour justifier sa carrière auprès de la CNPS et en cas de litige.',
      ],
    },
    procedures: [
      'Vérification de la catégorie professionnelle sur la grille de la convention collective applicable.',
      'En cas de non-paiement de salaire : mise en demeure écrite puis saisine de l’Inspecteur du travail.',
    ],
    deadlines: [
      { label: 'Paiement du salaire mensuel', duration: 'Au plus tard 8 jours après la fin du mois', reference: 'Code du travail, Art. 32.3' },
      { label: 'Entrée en vigueur SMIG 75 000 FCFA', duration: '1er janvier 2023', reference: 'Décret n° 2022-988' },
    ],
    exceptions: [
      'Le secteur agricole dispose d’un régime de salaire minimum agricole garanti (SMAG) spécifique.',
    ],
    practicalExamples: [
      {
        title: 'Exemple pratique — Prime d’ancienneté (Article 55 CCI)',
        scenario: 'Un salarié justifie de 6 ans d’ancienneté dans son entreprise avec un salaire minimum catégoriel de 120 000 FCFA.',
        application:
          'Le taux de la prime d’ancienneté est de 6 % (2 % à 2 ans + 4 % pour les 4 années supplémentaires), soit 7 200 FCFA par mois en sus du salaire de base.',
      },
    ],
    referenceTexts: [
      { label: 'Code du travail, Art. 31.1 (Égalité salariale)', path: '/codes/code-du-travail/articles/ct-art-31-1' },
      { label: 'Code du travail, Art. 31.8 (SMIG)', path: '/codes/code-du-travail/articles/ct-art-31-8' },
      { label: 'Décret n° 2013-791 (SMIG)', path: '/textes/decret-n-2013-791-smig' },
    ],
    relevantJurisprudence: [],
    faq: [
      {
        question: 'Les primes de transport sont-elles incluses dans le calcul du SMIG ?',
        answer: 'Non. La prime de transport est une indemnité représentative de frais professionnels distincte du salaire minimum de base.',
      },
    ],
    updatedAt: '2026-10-18',
    author: 'Rédaction juridique Socialeg',
    editorialValidator: 'Comité de validation — Droit du travail CI',
  },
  {
    id: 'top-duree-conges',
    slug: 'duree-travail-conges-payes',
    title: 'Durée du travail (40 h), heures supplémentaires et congés payés',
    domain: 'DROIT_DU_TRAVAIL',
    shortDescription: 'Durée hebdomadaire de 40 heures, majorations d’heures supplémentaires (15 % à 100 %), repos hebdomadaire et acquisition de 2,2 jours de congés payés par mois.',
    definition:
      'Règles fixant la durée maximale normale de travail, la rémunération majorée des heures supplémentaires, les repos obligatoires et le droit au congé annuel payé.',
    legalFramework:
      'Code du travail (Articles 21.2 à 25.10), Décret n° 96-203 relatif à la durée du travail, Convention collective interprofessionnelle (Article 69).',
    conditions: [
      '40 heures par semaine dans le secteur non agricole ; 48 heures par semaine (2 400 h/an) dans le secteur agricole.',
      'Acquisition de 2,2 jours ouvrables de congés par mois de service effectif ; jouissance ouverte après 12 mois.',
    ],
    rightsAndObligations: {
      employers: [
        'Afficher l’horaire collectif de travail et respecter le repos hebdomadaire minimal de 24 heures consécutives.',
        'Rémunérer les heures supplémentaires aux taux majorés (15 %, 50 %, 75 %, 100 %).',
        'Verser l’allocation de congé avant le départ effectif du salarié.',
      ],
      workers: [
        'Prendre effectivement ses congés annuels (le rachat des congés en cours de contrat est prohibé).',
        'Bénéficier des majorations de congés pour ancienneté et maternité prévues par la CCI.',
      ],
    },
    procedures: [
      'Planification de l’ordre des départs en congé portée à la connaissance du personnel au moins 15 jours à l’avance.',
    ],
    deadlines: [
      { label: 'Durée légale non agricole', duration: '40 heures / semaine', reference: 'Code du travail, Art. 21.2' },
      { label: 'Acquisition des congés payés', duration: '2,2 jours ouvrables / mois', reference: 'Code du travail, Art. 25.1' },
      { label: 'Plafond heures supplémentaires', duration: '15 h/semaine et 75 h/an (hors dérogation)', reference: 'Décret n° 96-203' },
    ],
    exceptions: [
      'Régimes d’équivalence applicables dans certains secteurs (hôtellerie, gardiennage, commerce de détail) fixés par décret.',
    ],
    practicalExamples: [
      {
        title: 'Exemple pratique — Majoration des heures supplémentaires',
        scenario: 'Un technicien effectue 48 heures de travail de jour en semaine.',
        application:
          'Les 40 premières heures sont payées au taux normal ; les 6 heures suivantes (41e à 46e) sont majorées de 15 % ; les 2 dernières heures (47e et 48e) sont majorées de 50 %.',
      },
    ],
    referenceTexts: [
      { label: 'Code du travail, Art. 21.2 (Durée légale)', path: '/codes/code-du-travail/articles/ct-art-21-2' },
      { label: 'Code du travail, Art. 25.1 (Congés payés)', path: '/codes/code-du-travail/articles/ct-art-25-1' },
      { label: 'Décret n° 96-203 (Heures supplémentaires)', path: '/textes/decret-96-203-duree-travail' },
    ],
    relevantJurisprudence: [],
    faq: [
      {
        question: 'Les jours fériés chômés et payés réduisent-ils le salaire mensuel ?',
        answer: 'Non. Le chômage des jours fériés légaux ne peut entraîner aucune réduction des traitements et salaires mensuels.',
      },
    ],
    updatedAt: '2026-10-18',
    author: 'Rédaction juridique Socialeg',
    editorialValidator: 'Comité de validation — Droit du travail CI',
  },
  {
    id: 'top-retraite',
    slug: 'retraite-assurance-vieillesse',
    title: 'Retraite CNPS, assurance vieillesse et pension de réversion',
    domain: 'PREVOYANCE_SOCIALE',
    shortDescription: 'Âge légal de départ à 60 ans, durée minimale de 15 ans de cotisation, retraite anticipée dès 55 ans et protection des survivants.',
    definition:
      'Branche de prévoyance sociale assurant un revenu de remplacement viager aux salariés ayant atteint l’âge légal de la retraite ainsi qu’une pension de réversion à leurs ayants droit.',
    legalFramework:
      'Code de prévoyance sociale (Loi n° 99-477 modifiée par l’Ordonnance n° 2012-03 du 11 janvier 2012), Articles 147 à 163.',
    conditions: [
      'Avoir atteint 60 ans révolus (ou 55 ans en cas de départ anticipé avec abattement de 5 % par année d’anticipation).',
      'Justifier d’au moins 15 années (180 mois) d’activité salariée soumise à cotisation CNPS.',
      'Avoir cessé toute activité salariée.',
    ],
    rightsAndObligations: {
      employers: [
        'Déclarer et reverser régulièrement les 14 % de cotisation retraite (7,7 % employeur + 6,3 % salarié).',
        'Transmettre la DISA annuelle afin que chaque année soit créditée sur le compte individuel du salarié.',
      ],
      workers: [
        'Vérifier périodiquement son relevé de carrière auprès de l’IPS-CNPS bien avant l’âge de 60 ans.',
        'Constituer le dossier de liquidation de pension auprès de l’agence CNPS compétente.',
      ],
    },
    procedures: [
      'Demande de relevé de carrière et régularisation des périodes manquantes (bulletins de paie / certificats de travail).',
      'Dépôt du formulaire de demande de pension accompagné de l’attestation de cessation d’activité et des pièces d’état civil.',
    ],
    deadlines: [
      { label: 'Âge légal de retraite à taux plein', duration: '60 ans révolus', reference: 'Code de prévoyance sociale, Art. 147' },
      { label: 'Durée minimale de cotisation', duration: '15 années (180 mois)', reference: 'Code de prévoyance sociale, Art. 147' },
      { label: 'Mariage minimal pour réversion (sans enfant)', duration: '2 ans avant le décès', reference: 'Code de prévoyance sociale, Art. 155' },
    ],
    exceptions: [
      'En cas d’inaptitude au travail médicalement reconnue dès 55 ans, la pension est liquidée sans abattement d’anticipation.',
      'Si l’assuré compte moins de 15 ans de cotisation à 60 ans, il peut prétendre à une allocation de solidarité (si ≥ 2 ans) ou au remboursement des cotisations salariales.',
    ],
    practicalExamples: [
      {
        title: 'Exemple pratique — Anticipation volontaire à 58 ans',
        scenario: 'Un cadre ayant cotisé 22 ans demande la liquidation volontaire de sa retraite à 58 ans.',
        application:
          'Il subit un abattement définitif de 5 % par année d’anticipation par rapport à 60 ans, soit 10 % d’abattement permanent sur sa pension.',
      },
    ],
    referenceTexts: [
      { label: 'Code de prévoyance sociale, Art. 147 (Retraite)', path: '/codes/code-de-prevoyance-sociale/articles/cps-art-147' },
      { label: 'Code de prévoyance sociale, Art. 155 (Réversion)', path: '/codes/code-de-prevoyance-sociale/articles/cps-art-155' },
      { label: 'Code de prévoyance sociale (Texte intégral)', path: '/codes/code-de-prevoyance-sociale' },
    ],
    relevantJurisprudence: [],
    faq: [
      {
        question: 'Comment préparer sa retraite CNPS sans retard de liquidation ?',
        answer: 'Il est recommandé de demander un bilan de carrière à l’IPS-CNPS au moins 2 à 3 ans avant l’âge de 60 ans afin de faire régulariser d’éventuelles années de DISA non reportées.',
      },
    ],
    updatedAt: '2026-10-18',
    author: 'Rédaction juridique Socialeg',
    editorialValidator: 'Comité de validation — Prévoyance sociale CI',
  },
  {
    id: 'top-atmp',
    slug: 'accidents-travail-maladies-pro',
    title: 'Accidents du travail, accidents de trajet et maladies professionnelles',
    domain: 'PREVOYANCE_SOCIALE',
    shortDescription: 'Qualification légale, obligation de déclaration sous 48 heures à la CNPS, prise en charge des soins et indemnisation.',
    definition:
      'Régime spécifique de réparation forfaitaire couvrant les atteintes corporelles subies par le travailleur par le fait ou à l’occasion du travail, durant le trajet protégé ou en raison d’une maladie professionnelle inscrite aux tableaux réglementaires.',
    legalFramework:
      'Code de prévoyance sociale (Livre III, Articles 66 à 146) ; Code du travail (Article 16.1 sur la suspension du contrat).',
    conditions: [
      'Accident survenu au temps et au lieu du travail ou sur le trajet direct domicile-travail non détourné pour intérêt personnel.',
      'Déclaration à la CNPS dans les 48 heures par l’employeur.',
    ],
    rightsAndObligations: {
      employers: [
        'Déclarer l’accident à l’IPS-CNPS dans un délai impératif de 48 heures.',
        'Remettre immédiatement à la victime la feuille d’accident du travail permettant la prise en charge des soins.',
        'Maintenir l’emploi pendant toute la période d’indisponibilité jusqu’à guérison ou consolidation.',
      ],
      workers: [
        'Informer immédiatement l’employeur (au plus tard dans les 24 heures, sauf force majeure).',
        'Suivre les prescriptions médicales et contrôles de la CNPS ; en cas de carence de l’employeur, déclarer soi-même l’accident sous 2 ans.',
      ],
    },
    procedures: [
      'Remise de la feuille d’accident par l’employeur et prise en charge sanitaire.',
      'Dépôt de la déclaration d’accident du travail (DAT) et du certificat médical initial à l’IPS-CNPS sous 48 h.',
    ],
    deadlines: [
      { label: 'Déclaration par l’employeur à la CNPS', duration: '48 heures', reference: 'Code de prévoyance sociale, Art. 72' },
      { label: 'Déclaration subsidiaire par la victime', duration: '2 ans', reference: 'Code de prévoyance sociale, Art. 72' },
    ],
    exceptions: [
      'L’accident causé intentionnellement par la victime ne donne pas lieu aux prestations forfaitaires.',
    ],
    practicalExamples: [
      {
        title: 'Exemple pratique — Accident sur le trajet domicile-bureau',
        scenario: 'Un salarié est victime d’un accident de la circulation à 7 h 30 sur son itinéraire habituel entre Yopougon et le Plateau.',
        application:
          'L’accident est qualifié d’accident de trajet assimilé à un accident du travail (Art. 66 CPS), ouvrant droit à la prise en charge CNPS après déclaration sous 48 heures.',
      },
    ],
    referenceTexts: [
      { label: 'Code de prévoyance sociale, Art. 66 (Définition)', path: '/codes/code-de-prevoyance-sociale/articles/cps-art-66' },
      { label: 'Code de prévoyance sociale, Art. 72 (Déclaration 48 h)', path: '/codes/code-de-prevoyance-sociale/articles/cps-art-72' },
      { label: 'Code du travail, Art. 16.1 (Suspension du contrat)', path: '/codes/code-du-travail/articles/ct-art-16-1' },
    ],
    relevantJurisprudence: [],
    faq: [
      {
        question: 'L’employeur peut-il licencier un salarié pendant un arrêt pour accident du travail ?',
        answer: 'Non. Le contrat est suspendu jusqu’à guérison ou consolidation de la blessure sans la limite de six mois applicable à la maladie ordinaire.',
      },
    ],
    updatedAt: '2026-10-18',
    author: 'Rédaction juridique Socialeg',
    editorialValidator: 'Comité de validation — Prévoyance sociale CI',
  },
  {
    id: 'top-syndicats',
    slug: 'representation-personnel-syndicats',
    title: 'Délégués du personnel, syndicats et dialogue social',
    domain: 'RELATIONS_COLLECTIVES',
    shortDescription: 'Seuil de 11 salariés pour l’élection des délégués du personnel, protection contre le licenciement, liberté syndicale et négociation collective.',
    definition:
      'Dispositifs légaux permettant l’expression collective des travailleurs dans l’entreprise, la défense de leurs intérêts professionnels et la prévention des conflits collectifs.',
    legalFramework:
      'Code du travail (Titres V et VI, Articles 51.1 à 62.4) ; Conventions OIT n° 87 et n° 98 ratifiées par la Côte d’Ivoire.',
    conditions: [
      'Élection obligatoire de délégués du personnel dans tout établissement employant habituellement plus de 10 travailleurs.',
      'Liberté de constitution de syndicats et désignation de délégués syndicaux dans les entreprises atteignant les seuils réglementaires.',
    ],
    rightsAndObligations: {
      employers: [
        'Organiser les élections des délégués du personnel tous les 2 ans et recevoir les délégués au moins une fois par mois.',
        'Recueillir l’autorisation préalable de l’Inspecteur du travail avant tout licenciement d’un représentant protégé.',
      ],
      workers: [
        'Présenter des réclamations individuelles ou collectives relatives aux salaires, classifications et conditions de travail.',
        'Bénéficier d’un crédit d’heures mensuel payé (15 heures) pour l’exercice du mandat de délégué du personnel.',
      ],
    },
    procedures: [
      'Organisation du scrutin électoral par collèges (ouvriers/employés et cadres/maîtrise) sous contrôle éventuel de l’Inspecteur du travail.',
    ],
    deadlines: [
      { label: 'Durée du mandat de délégué du personnel', duration: '2 ans (rééligible)', reference: 'Code du travail, Art. 61.1' },
      { label: 'Réunion mensuelle obligatoire', duration: '1 fois par mois minimum', reference: 'Code du travail, Titre VI' },
    ],
    exceptions: [
      'En cas de faute lourde d’un délégué, l’employeur peut prononcer une mise à pied provisoire en attendant la décision de l’Inspecteur du travail.',
    ],
    practicalExamples: [
      {
        title: 'Exemple pratique — Entreprise franchissant le seuil de 11 salariés',
        scenario: 'Une PME de services à Cocody passe de 9 à 14 salariés permanents.',
        application:
          'L’employeur est tenu d’organiser l’élection d’un délégué du personnel titulaire et d’un délégué suppléant conformément à l’article 61.1 du Code du travail.',
      },
    ],
    referenceTexts: [
      { label: 'Code du travail, Art. 51.1 (Liberté syndicale)', path: '/codes/code-du-travail/articles/ct-art-51-1' },
      { label: 'Code du travail, Art. 61.1 (Délégués du personnel)', path: '/codes/code-du-travail/articles/ct-art-61-1' },
      { label: 'Convention OIT n° 87', path: '/normes-internationales/convention-oit-c087-liberte-syndicale' },
    ],
    relevantJurisprudence: [
      { label: 'Protection statutaire du délégué du personnel', path: '/jurisprudence/nullite-licenciement-delegue-personnel-sans-autorisation' },
    ],
    faq: [
      {
        question: 'Les délégués du personnel doivent-ils être consultés avant un licenciement économique collectif ?',
        answer: 'Oui, dès que plus d’un salarié est concerné, le dossier économique doit leur être transmis 15 jours ouvrables avant la réunion d’information.',
      },
    ],
    updatedAt: '2026-10-18',
    author: 'Rédaction juridique Socialeg',
    editorialValidator: 'Comité de validation — Relations collectives CI',
  },
];

export const NEWS_ARTICLES: NewsArticle[] = [
  {
    id: 'news-smig-75000',
    slug: 'application-smig-75000-fcfa-bilan-obligations',
    title: 'SMIG à 75 000 FCFA : rappel des incidences sur les salaires minima et les plafonds sociaux',
    category: 'DECRETS_ARRETES',
    stage: 'EN_VIGUEUR',
    publishedAt: '2026-10-14',
    source: 'JORCI / Décret n° 2022-988',
    sourceRef: 'Décret n° 2022-988 du 21 décembre 2022',
    summary:
      'Point juridique consolidé sur l’application du SMIG mensuel de 75 000 FCFA entré en vigueur le 1er janvier 2023 et son articulation avec le plafond retraite CNPS (45 fois le SMIG).',
    body: [
      'Adopté en Conseil des ministres le 21 décembre 2022 et applicable depuis le 1er janvier 2023, le Décret n° 2022-988 a porté le Salaire Minimum Interprofessionnel Garanti (SMIG) de 60 000 FCFA à 75 000 FCFA par mois.',
      'Cette revalorisation s’impose à tous les employeurs du secteur privé non agricole soumis au Code du travail. Elle emporte également un effet mécanique sur les références indexées sur le SMIG, notamment le plafond mensuel des cotisations de la branche retraite CNPS fixé à 45 fois le SMIG (3 375 000 FCFA).',
      'Les entreprises doivent vérifier la conformité de leurs grilles internes et des avenants catégoriels de branche, ainsi que le paramétrage de leurs bulletins de paie et déclarations mensuelles e-CNPS.',
    ],
    relatedLinks: [
      { label: 'Décret n° 2013-791 relatif au SMIG', path: '/textes/decret-n-2013-791-smig' },
      { label: 'Code du travail, Art. 31.8', path: '/codes/code-du-travail/articles/ct-art-31-8' },
      { label: 'Dossier : Salaire minimum (SMIG)', path: '/thematiques/salaire-minimum-smig' },
    ],
  },
  {
    id: 'news-cmu-generalisation',
    slug: 'cmu-obligations-enrolement-employeurs-salaries',
    title: 'Couverture Maladie Universelle (CMU) : vérification de l’enrôlement et obligations des employeurs',
    category: 'PROTECTION_SOCIALE',
    stage: 'EN_VIGUEUR',
    publishedAt: '2026-10-08',
    source: 'IPS-CNAM / Loi n° 2014-131',
    sourceRef: 'Loi n° 2014-131 du 24 mars 2014 et textes d’application',
    summary:
      'Rappel du cadre légal de l’enrôlement obligatoire à la CMU, du partage de la cotisation mensuelle (500 FCFA employeur / 500 FCFA salarié) et de l’accès au panier de soins conventionné.',
    body: [
      'Instituée par la Loi n° 2014-131 du 24 mars 2014, la Couverture Maladie Universelle constitue un régime obligatoire pour l’ensemble des résidents en Côte d’Ivoire.',
      'Dans le secteur privé formel, les employeurs sont tenus d’assurer le précompte et le reversement des cotisations CMU de leurs salariés déclarés auprès de l’IPS-CNAM (conjointement au suivi administratif avec l’IPS-CNPS selon les guichets interconnectés).',
      'Les salariés assurés à jour de leurs cotisations bénéficient d’une prise en charge de 70 % sur les actes et médicaments inscrits au panier de soins CMU au sein des structures conventionnées.',
    ],
    relatedLinks: [
      { label: 'Code de prévoyance sociale (Texte intégral)', path: '/codes/code-de-prevoyance-sociale' },
      { label: 'Sources officielles IPS-CNAM', path: '/sources' },
    ],
  },
  {
    id: 'news-disa-cnps',
    slug: 'campagne-disa-cnps-calendrier-declarants',
    title: 'Obligations déclaratives CNPS : calendrier de la DISA et contrôle des relevés de carrière',
    category: 'PUBLICATIONS_ADMINISTRATIVES',
    stage: 'EN_VIGUEUR',
    publishedAt: '2026-09-29',
    source: 'IPS-CNPS',
    sourceRef: 'Code de prévoyance sociale, Art. 23 et circulaires IPS-CNPS',
    summary:
      'Rappel annuel aux employeurs affiliés sur les modalités de dépôt électronique de la Déclaration Individuelle des Salaires Annuels (DISA) et les conséquences sur la liquidation des retraites.',
    body: [
      'Chaque année, les employeurs affiliés à l’IPS-CNPS doivent transmettre la Déclaration Individuelle des Salaires Annuels (DISA) récapitulant les rémunérations versées à l’ensemble des travailleurs occupés au cours de l’exercice écoulé.',
      'Le défaut ou le retard de dépôt expose l’entreprise à des pénalités réglementaires et bloque la mise à jour des comptes individuels de retraite des salariés.',
      'En parallèle, l’article 18.18 du Code du travail rappelle que tout employeur doit remettre au salarié sortant un relevé nominatif de salaire CNPS en complément du certificat de travail.',
    ],
    relatedLinks: [
      { label: 'Code de prévoyance sociale, Art. 23', path: '/codes/code-de-prevoyance-sociale/articles/cps-art-23' },
      { label: 'Code du travail, Art. 18.18', path: '/codes/code-du-travail/articles/ct-art-18-18' },
      { label: 'Affiliation CNPS et obligations de l’employeur', path: '/ressources/obligation-affiliation-cnps-sanctions' },
    ],
  },
  {
    id: 'news-rsti-extension',
    slug: 'rsti-protection-sociale-travailleurs-independants',
    title: 'Régime Social des Travailleurs Indépendants (RSTI) : cadre juridique et modalités d’affiliation',
    category: 'PROTECTION_SOCIALE',
    stage: 'EN_VIGUEUR',
    publishedAt: '2026-09-18',
    source: 'IPS-CNPS / Décret n° 2019-637',
    sourceRef: 'Décret n° 2019-637 du 17 juillet 2019',
    summary:
      'Présentation structurée du régime dédié aux artisans, commerçants, agriculteurs et professions libérales pour l’ouverture des droits à la retraite et aux indemnités journalières.',
    body: [
      'Le Régime Social des Travailleurs Indépendants (RSTI), mis en œuvre par le Décret n° 2019-637 du 17 juillet 2019, étend la prévoyance sociale gérée par l’IPS-CNPS aux travailleurs exerçant pour leur propre compte.',
      'La cotisation globale de 12 % calculée sur le revenu catégoriel choisi ouvre droit à une pension de retraite ainsi qu’à des indemnités journalières en cas d’arrêt de travail pour maladie, accident ou maternité.',
    ],
    relatedLinks: [
      { label: 'Fiche pratique : pension de retraite CNPS', path: '/ressources/pension-retraite' },
      { label: 'Dossier : Cotisations CNPS & RSTI', path: '/thematiques/cotisations-sociales-cnps' },
    ],
  },
  {
    id: 'news-oit-ratifications',
    slug: 'suivi-normes-oit-ratifiees-cote-divoire',
    title: 'Conventions fondamentales de l’OIT ratifiées par la Côte d’Ivoire : état des lieux documentaire',
    category: 'NORMES_INTERNATIONALES',
    stage: 'EN_VIGUEUR',
    publishedAt: '2026-09-05',
    source: 'OIT / NORMLEX',
    sourceRef: 'Conventions C087, C098, C100, C111, C138, C182',
    summary:
      'Synthèse vérifiée de l’applicabilité en droit interne des conventions fondamentales de l’Organisation internationale du Travail ratifiées par la République de Côte d’Ivoire.',
    body: [
      'La République de Côte d’Ivoire a ratifié les conventions fondamentales majeures de l’OIT relatives à la liberté syndicale (C087), à la négociation collective (C098), à l’égalité de rémunération (C100), à la non-discrimination (C111) ainsi qu’à l’abolition du travail des enfants (C138 et C182).',
      'Dans le corpus Socialeg, chaque instrument international distingue systématiquement la date d’adoption par la Conférence internationale du Travail, la date de ratification par la Côte d’Ivoire, son entrée en vigueur et sa transposition dans le Code du travail.',
    ],
    relatedLinks: [
      { label: 'Consulter les normes internationales', path: '/normes-internationales' },
    ],
  },
];

export const DOCUMENT_MODELS: PracticalResource[] = [
  {
    id: 'mod-certificat-travail',
    slug: 'modele-certificat-de-travail-ci',
    title: 'Modèle de certificat de travail (Art. 18.18 Code du travail)',
    kind: 'MODELE_DOCUMENT',
    audience: 'EMPLOYEURS',
    updatedAt: '2026-11-15',
    isPremium: false,
    summary:
      'Modèle conforme à l’article 18.18 de la Loi n° 2015-532 portant Code du travail, obligatoirement remis au salarié à l’expiration du contrat quel que soit le motif de rupture.',
    disclaimer:
      'Modèle indicatif établi sur la base de l’article 18.18 du Code du travail ivoirien. Aucune mention défavorable au travailleur ne peut y figurer, sous peine de dommages-intérêts.',
    sections: [
      {
        heading: 'En-tête et identification de l’employeur',
        items: [
          '[RAISON SOCIALE DE L’ENTREPRISE] — [Forme juridique, capital social]',
          'Siège social : [Adresse complète, Commune, Abidjan / Ville, Côte d’Ivoire]',
          'N° RCCM : [CI-ABJ-…] · N° Compte Contribuable : […] · N° Employeur IPS-CNPS : […]',
          'Fait à [Ville], le [Date de remise]',
        ],
      },
      {
        heading: 'Corps du certificat de travail (mentions légales obligatoires)',
        items: [
          'Je soussigné(e), [Nom et Prénoms du représentant légal ou DRH], agissant en qualité de [Fonction] au sein de [Raison sociale], certifie que :',
          'Monsieur / Madame [Nom et Prénoms du salarié], né(e) le [Date] à [Lieu], immatriculé(e) à l’IPS-CNPS sous le numéro [N° CNPS],',
          'a été employé(e) au sein de notre entreprise du [Date d’entrée] au [Date de sortie effective, fin de préavis incluse], en qualité de [Intitulé exact du poste], classification catégorielle [Catégorie / Échelon selon la CCI 1977 ou accord d’entreprise].',
          'En cas d’emplois successifs : Du [Date] au [Date] : [Poste 1, Catégorie] ; Du [Date] au [Date] : [Poste 2, Catégorie].',
          'Le présent certificat est délivré à l’intéressé(e), libre de tout engagement, pour servir et valoir ce que de droit.',
          'Signature et cachet de l’employeur : [Nom, Fonction, Cachet commercial].',
        ],
      },
      {
        heading: 'Rappel des pièces à joindre obligatoirement',
        items: [
          'Relevé nominatif de salaire délivré par l’IPS-CNPS (Art. 18.18 al. 1er du Code du travail).',
          'Bulletin de paie final détaillant le solde de tout compte (salaire du dernier mois, indemnité compensatrice de congés payés, préavis et indemnité de licenciement le cas échéant).',
        ],
      },
    ],
    relatedLinks: [
      { label: 'Code du travail, Art. 18.18 (Certificat de travail & relevé CNPS)', path: '/codes/code-du-travail/articles/ct-art-18-18' },
      { label: 'Dossier : Licenciement et rupture du contrat', path: '/thematiques/licenciement-motif-economique' },
    ],
  },
  {
    id: 'mod-lettre-demission',
    slug: 'modele-lettre-de-demission-avec-preavis',
    title: 'Modèle de lettre de démission avec respect du préavis',
    kind: 'MODELE_DOCUMENT',
    audience: 'SALARIES',
    updatedAt: '2026-11-15',
    isPremium: false,
    summary:
      'Trame de notification écrite de démission d’un contrat à durée indéterminée (CDI) mentionnant le délai de préavis légal et la demande de remise des documents de fin de contrat.',
    disclaimer:
      'Modèle indicatif conforme aux articles 18.3 et 18.4 du Code du travail et à l’article 34 de la Convention collective interprofessionnelle de 1977. Remettre contre décharge ou par lettre recommandée avec AR.',
    sections: [
      {
        heading: 'Coordonnées et objet',
        items: [
          'De : [Nom et Prénoms du salarié] — [Poste occupé, Matricule, Service]',
          'À : Monsieur / Madame le Directeur Général / DRH de [Raison sociale de l’entreprise]',
          'Fait à [Ville], le [Date] — Remis en main propre contre décharge / Lettre recommandée avec AR',
          'Objet : Notification de démission de mon poste de [Intitulé du poste]',
        ],
      },
      {
        heading: 'Texte de la lettre',
        items: [
          'Monsieur / Madame le Directeur,',
          'Par la présente, je vous informe de ma décision de démissionner du poste de [Intitulé du poste] que j’occupe au sein de votre entreprise depuis le [Date d’embauche] dans le cadre d’un contrat à durée indéterminée.',
          'Conformément aux dispositions du Code du travail et de la Convention collective interprofessionnelle (catégorie [Catégorie], ancienneté [X ans]), je respecterai un préavis d’une durée de [Durée : ex. 1 mois / 2 mois / 3 mois], courant à compter de la date de réception de la présente lettre. Mon contrat prendra donc fin le [Date de fin de préavis].',
          'Je reste à votre disposition pour assurer la passation complète de mes dossiers et vous saurais gré de bien vouloir préparer, pour ma date de départ, mon certificat de travail, mon relevé nominatif CNPS ainsi que mon solde de tout compte.',
          'Je vous prie d’agréer, Monsieur / Madame le Directeur, l’expression de ma considération distinguée. [Signature du salarié]',
        ],
      },
    ],
    relatedLinks: [
      { label: 'Code du travail, Art. 18.4 (Préavis de rupture)', path: '/codes/code-du-travail/articles/ct-art-18-4' },
      { label: 'Convention collective interprofessionnelle (1977)', path: '/conventions-collectives/cci-1977' },
    ],
  },
  {
    id: 'mod-contrat-cdi',
    slug: 'modele-contrat-travail-cdi-ci',
    title: 'Modèle de contrat de travail à durée indéterminée (CDI)',
    kind: 'MODELE_DOCUMENT',
    audience: 'EMPLOYEURS',
    updatedAt: '2026-11-18',
    isPremium: true,
    summary:
      'Contrat de travail CDI complet adapté au droit social ivoirien : engagement à l’essai (Art. 14.5), classification catégorielle CCI 1977, rémunération, durée du travail, congés et protection sociale CNPS/CMU.',
    disclaimer:
      'Modèle professionnel Socialeg Pro. À adapter selon la convention collective de branche applicable à l’entreprise et le poste pourvu.',
    sections: [
      {
        heading: 'Article 1 à 3 — Parties, engagement et période d’essai',
        items: [
          'ENTRE : La société [Raison sociale], [Forme juridique], siège social à [Adresse], RCCM [N°], représentée par [Nom, Fonction], ci-après « l’Employeur » ; ET : M./Mme [Nom, Prénoms], né(e) le [Date] à [Lieu], nationalité […], domicilié(e) à [Adresse], CNI/Passeport n° […], ci-après « le Travailleur ».',
          'Article 1 — Engagement : Le Travailleur est engagé en qualité de [Poste], classé en catégorie [Catégorie CCI 1977], à compter du [Date de prise de service], pour une durée indéterminée.',
          'Article 2 — Période d’essai : Le présent contrat est soumis à une période d’essai de [1 mois employés / 2 mois maîtrise / 3 mois cadres], renouvelable une seule fois par écrit avant son terme (Art. 14.5 Code du travail & Art. 14 CCI).',
          'Article 3 — Lieu de travail et mobilité : Le lieu d’exécution habituel est fixé à [Ville / Établissement], avec possibilité de déplacements professionnels sur le territoire national.',
        ],
      },
      {
        heading: 'Article 4 à 7 — Rémunération, durée du travail, congés et protection sociale',
        items: [
          'Article 4 — Rémunération : En contrepartie de son travail, le Travailleur perçoit un salaire mensuel brut de [Montant en FCFA] décomposé comme suit : salaire catégoriel […], sursalaire […], prime de transport [Montant réglementaire].',
          'Article 5 — Durée du travail : Fixée à 40 heures par semaine (secteur non agricole) réparties selon l’horaire collectif en vigueur dans l’entreprise (Art. 21.2 Code du travail).',
          'Article 6 — Congés payés : Le Travailleur acquiert 2,2 jours ouvrables de congé par mois de service effectif après 12 mois de présence, majorés selon l’ancienneté (Art. 25.1 Code du travail).',
          'Article 7 — Prévoyance sociale et CMU : L’Employeur procède à la déclaration et au versement des cotisations IPS-CNPS et IPS-CNAM (CMU) dès la prise de service.',
        ],
      },
      {
        heading: 'Article 8 à 10 — Confidentialité, rupture et juridiction compétente',
        items: [
          'Article 8 — Obligations professionnelles : Le Travailleur s’engage à respecter le règlement intérieur, la confidentialité des données de l’entreprise et la loyauté professionnelle.',
          'Article 9 — Rupture : Le contrat peut être rompu par chacune des parties dans le respect des formes et délais de préavis prévus par le Code du travail et la Convention collective.',
          'Article 10 — Droit applicable : Le présent contrat est régi par la Loi n° 2015-532 portant Code du travail de Côte d’Ivoire. Fait en deux exemplaires originaux à [Ville], le [Date]. Signatures précédées de « Lu et approuvé ».',
        ],
      },
    ],
    relatedLinks: [
      { label: 'Code du travail, Art. 14.1 (Contrat de travail)', path: '/codes/code-du-travail/articles/ct-art-14-1' },
      { label: 'Code du travail, Art. 14.5 (Période d’essai)', path: '/codes/code-du-travail/articles/ct-art-14-5' },
      { label: 'Dossier : Contrat de travail (CDI, CDD, essai)', path: '/thematiques/contrat-de-travail-cdd-cdi' },
    ],
  },
  {
    id: 'mod-contrat-cdd',
    slug: 'modele-contrat-travail-cdd-ci',
    title: 'Modèle de contrat de travail à durée déterminée (CDD à terme précis)',
    kind: 'MODELE_DOCUMENT',
    audience: 'EMPLOYEURS',
    updatedAt: '2026-11-18',
    isPremium: true,
    summary:
      'Contrat CDD obligatoirement écrit (Art. 15.1), intégrant le plafond légal de 2 ans renouvellements compris (Art. 15.4) et la clause relative à l’indemnité de fin de contrat de 3 %.',
    disclaimer:
      'En Côte d’Ivoire, tout CDD non constaté par écrit ou excédant 24 mois (terme précis) est automatiquement requalifié en CDI. Vérifiez le quota du tiers (1/3) sur les emplois permanents.',
    sections: [
      {
        heading: 'Mentions impératives de durée et de terme',
        items: [
          'Identification complète des parties (Employeur : RCCM, N° CNPS, Représentant ; Salarié : état civil, CNI, N° CNPS).',
          'Article 1 — Objet et qualification : Engagement en CDD à terme précis en qualité de [Poste], catégorie [Catégorie CCI].',
          'Article 2 — Durée et échéance : Le contrat prend effet le [Date de début] et s’achève de plein droit le [Date de fin], soit une durée de [Nombre de mois, max 24 mois renouvellements compris] (Art. 15.4 Code du travail).',
          'Article 3 — Période d’essai : Stipulée par écrit pour une durée de [Durée conforme à l’Art. 14.5 et au Décret n° 96-195].',
        ],
      },
      {
        heading: 'Rémunération, indemnité de fin de contrat (3 %) et rupture anticipée',
        items: [
          'Article 4 — Rémunération : Salaire brut mensuel de [Montant FCFA], égal au minimum à celui d’un salarié en CDI de qualification équivalente.',
          'Article 5 — Indemnité de fin de contrat : À l’issue normale du contrat, si les relations ne se poursuivent pas en CDI, le salarié perçoit une indemnité de fin de contrat égale à 3 % de la somme des salaires bruts perçus pendant la durée du contrat (Art. 15.8).',
          'Article 6 — Rupture anticipée : Le CDD ne peut être rompu avant terme que par accord écrit des parties, force majeure ou faute lourde (Art. 15.9).',
        ],
      },
    ],
    relatedLinks: [
      { label: 'Code du travail, Art. 15.1 (Forme écrite du CDD)', path: '/codes/code-du-travail/articles/ct-art-15-1' },
      { label: 'Code du travail, Art. 15.4 (Plafond de 2 ans)', path: '/codes/code-du-travail/articles/ct-art-15-4' },
    ],
  },
  {
    id: 'mod-demande-explication',
    slug: 'modele-demande-explication-disciplinaire',
    title: 'Modèle de demande d’explication écrite (Procédure disciplinaire)',
    kind: 'MODELE_DOCUMENT',
    audience: 'EMPLOYEURS',
    updatedAt: '2026-11-18',
    isPremium: true,
    summary:
      'Formulaire officiel de demande d’explication écrite préalable à toute sanction disciplinaire, garantissant les droits de la défense et la traçabilité du dossier en cas de contentieux.',
    disclaimer:
      'Conformément à l’article 17.5 du Code du travail et à la CCI 1977 (Art. 22), aucune sanction disciplinaire ne peut être prononcée sans avoir permis au salarié de fournir des explications écrites ou verbales.',
    sections: [
      {
        heading: 'Identification et exposé précis des faits reprochés',
        items: [
          'Entreprise : [Raison sociale] — Direction des Ressources Humaines · Date : [Date]',
          'Destinataire : M./Mme [Nom et Prénoms], [Poste], [Matricule] — Remis en main propre contre décharge',
          'Objet : Demande d’explication écrite relative aux faits constatés le [Date des faits]',
          'Exposé objectif des faits : « Le [Date] à [Heure], il a été constaté les faits suivants : [Description factuelle, datée et vérifiable, sans qualification juridique définitive]. »',
        ],
      },
      {
        heading: 'Délai de réponse et droits du salarié',
        items: [
          '« Conformément aux dispositions légales et conventionnelles en vigueur, nous vous invitons à nous faire parvenir vos explications écrites dans un délai de [48 à 72 heures ouvrables] à compter de la réception de la présente. »',
          '« Vous avez la faculté de vous faire assister par un délégué du personnel de votre choix lors de la remise ou de l’entretien éventuel. »',
          'Cadre réservé à la décharge du salarié : Reçu le [Date] à [Heure] — Signature du salarié (ou mention de deux témoins en cas de refus de décharger).',
        ],
      },
    ],
    relatedLinks: [
      { label: 'Fiche pratique : les différentes fautes en droit du travail', path: '/fiches-pratiques/differentes-fautes-droit-travail' },
      { label: 'Code du travail, Art. 17.5 (Pouvoir disciplinaire)', path: '/codes/code-du-travail/articles/ct-art-17-5' },
    ],
  },
  {
    id: 'mod-lettre-licenciement',
    slug: 'modele-lettre-licenciement-motif-personnel',
    title: 'Modèle de lettre de licenciement pour motif personnel légitime',
    kind: 'MODELE_DOCUMENT',
    audience: 'EMPLOYEURS',
    updatedAt: '2026-11-18',
    isPremium: true,
    summary:
      'Notification écrite et motivée de rupture du CDI à l’initiative de l’employeur (Art. 18.3 et 18.15), distinguant faute simple avec préavis et faute lourde privative d’indemnités.',
    disclaimer:
      'Si le salarié est délégué du personnel ou délégué syndical, toute rupture sans autorisation préalable de l’Inspecteur du travail est nulle de plein droit (Art. 61.8).',
    sections: [
      {
        heading: 'En-tête, visa de la procédure et motivation circonstanciée',
        items: [
          'Lettre recommandée avec AR ou remise en main propre contre décharge — Date : [Date]',
          'Objet : Notification de licenciement pour [motif personnel / faute grave / faute lourde]',
          'Rappel de la procédure : « Suite à notre demande d’explication écrite en date du [Date] et à vos réponses recueillies le [Date], nous avons le regret de vous notifier votre licenciement pour les motifs suivants : »',
          'Énoncé précis et daté des motifs : « [Exposer de manière précise, objective et vérifiable les griefs retenus, leur date et leur impact sur le fonctionnement de l’entreprise]. »',
        ],
      },
      {
        heading: 'Effets sur le préavis, les indemnités et les documents de sortie',
        items: [
          'Option A (Motif légitime sans faute lourde) : « Votre préavis d’une durée de [X mois] débutera à compter de la réception de la présente et s’achèvera le [Date]. Votre indemnité de licenciement et votre solde de tout compte vous seront versés à cette échéance. »',
          'Option B (Faute lourde caractérisée) : « Compte tenu de la gravité des faits constitutifs d’une faute lourde rendant impossible votre maintien dans l’entreprise, la rupture prend effet immédiatement dès réception de la présente, sans préavis ni indemnité de licenciement (les droits acquis — salaire dû et congés payés — restent intégralement versés). »',
          'Mise à disposition des documents obligatoires : Certificat de travail, relevé nominatif de salaire IPS-CNPS et bulletin de solde de tout compte.',
        ],
      },
    ],
    relatedLinks: [
      { label: 'Jurisprudence : Contrôle du motif légitime de licenciement', path: '/jurisprudence/controle-motif-legitime-licenciement-ci' },
      { label: 'Décret n° 96-201 (Indemnité de licenciement)', path: '/textes/decret-96-201-indemnite-licenciement' },
    ],
  },
  {
    id: 'mod-solde-tout-compte',
    slug: 'modele-recu-solde-de-tout-compte',
    title: 'Modèle de reçu pour solde de tout compte et décompte final',
    kind: 'MODELE_DOCUMENT',
    audience: 'EMPLOYEURS',
    updatedAt: '2026-11-18',
    isPremium: true,
    summary:
      'Tableau détaillé de liquidation des droits de fin de contrat (salaire proratisé, indemnité compensatrice de congés payés, gratification au prorata, préavis et indemnité de licenciement).',
    disclaimer:
      'Attention : en droit ivoirien (Art. 32.6 du Code du travail), la mention « pour solde de tout compte » souscrite par le travailleur ne lui est pas opposable pour renoncer aux droits qu’il tient de son contrat. Ce document vaut preuve de paiement des sommes effectivement détaillées.',
    sections: [
      {
        heading: 'Détail des sommes versées (à ventiler poste par poste)',
        items: [
          '1. Salaire de base du [Date] au [Date] (prorata jours travaillés) : [Montant FCFA]',
          '2. Indemnité compensatrice de congés payés non pris ([X] jours ouvrables) : [Montant FCFA]',
          '3. Gratification / prime de fin d’année au prorata temporis (Art. 53 CCI) : [Montant FCFA]',
          '4. Indemnité compensatrice de préavis (si dispense à l’initiative de l’employeur) : [Montant FCFA]',
          '5. Indemnité de licenciement (tranches 30 % / 35 % / 40 % selon ancienneté — Décret n° 96-201) : [Montant FCFA]',
          'Total Brut : [Montant] · Retenues fiscales et sociales (ITS, CNPS, CMU) : [Montant] · NET À PAYER : [Montant FCFA]',
        ],
      },
      {
        heading: 'Attestation de versement et signatures',
        items: [
          'Mode de règlement : [Virement bancaire n° / Chèque n° / Espèces] en date du [Date].',
          'Je soussigné(e) M./Mme [Nom et Prénoms] reconnais avoir reçu la somme nette de [Montant en chiffres et en lettres FCFA] correspondant au détail ci-dessus, ainsi que mon certificat de travail et mon relevé CNPS.',
          'Fait en double exemplaire à [Ville], le [Date]. Signatures de l’Employeur et du Salarié.',
        ],
      },
    ],
    relatedLinks: [
      { label: 'Décret n° 2017-210 (Indemnités de licenciement et de retraite)', path: '/textes/decret-2017-210-indemnite-licenciement-retraite' },
      { label: 'Code du travail, Art. 32.6 (Portée du reçu pour solde)', path: '/codes/code-du-travail/articles/ct-art-32-6' },
    ],
  },
  {
    id: 'mod-reglement-interieur',
    slug: 'modele-structure-reglement-interieur-entreprise',
    title: 'Modèle-cadre de règlement intérieur d’entreprise (≥ 10 salariés)',
    kind: 'MODELE_DOCUMENT',
    audience: 'EMPLOYEURS',
    updatedAt: '2026-11-18',
    isPremium: true,
    summary:
      'Trame conforme à l’article 16.1 du Code du travail (obligatoire dès 10 travailleurs) incluant l’organisation technique du travail, la discipline, l’hygiène/sécurité et la procédure de dépôt à l’Inspection du travail.',
    disclaimer:
      'Le projet de règlement intérieur doit obligatoirement être communiqué aux délégués du personnel puis soumis au visa de l’Inspecteur du travail et déposé au greffe du Tribunal du travail avant son affichage.',
    sections: [
      {
        heading: 'Chapitres obligatoires du règlement intérieur (Art. 16.1)',
        items: [
          'Chapitre I — Objet et champ d’application : s’applique à l’ensemble du personnel de l’établissement [Nom / Site], quelle que soit la nature du contrat.',
          'Chapitre II — Organisation technique du travail : horaires collectifs, pointage, retards, absences justifiées (délai de 72 h pour certificat médical), congés et utilisation des équipements.',
          'Chapitre III — Hygiène, santé et sécurité au travail : port des EPI, prévention des accidents du travail, interdiction d’alcool/stupéfiants, lutte contre le harcèlement moral et sexuel (Art. 5 Code du travail).',
          'Chapitre IV — Discipline et échelle des sanctions : avertissement écrit, mise à pied temporaire (1 à 3 jours / 4 à 8 jours), licenciement ; rappel de la demande d’explication préalable et prohibition des amendes pécuniaires.',
        ],
      },
      {
        heading: 'Formalités obligatoires de validation et d’entrée en vigueur',
        items: [
          '1. Consultation écrite des délégués du personnel (recueil de leurs observations sous 15 jours).',
          '2. Transmission en 3 exemplaires à l’Inspecteur du travail du ressort pour contrôle de légalité et visa.',
          '3. Dépôt au greffe du Tribunal du travail et affichage permanent dans les locaux de travail au moins 15 jours avant entrée en vigueur.',
        ],
      },
    ],
    relatedLinks: [
      { label: 'Code du travail, Art. 16.1 (Règlement intérieur)', path: '/codes/code-du-travail/articles/ct-art-16-1' },
      { label: 'Code du travail, Art. 5 (Prévention du harcèlement)', path: '/codes/code-du-travail/articles/ct-art-5' },
    ],
  },
];

export const PRACTICAL_RESOURCES: PracticalResource[] = [
  ...(practicalResourcesJson as unknown as PracticalResource[]),
  ...DOCUMENT_MODELS,
];
