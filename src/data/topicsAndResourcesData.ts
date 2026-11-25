import type { NewsArticle, PracticalResource, TopicDossier } from '../types/legal';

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
      { label: 'Ordonnance n° 2012-03 (Réforme retraite)', path: '/textes/ordonnance-2012-03-prevoyance-sociale' },
      { label: 'Décret n° 2019-637 (RSTI)', path: '/textes/decret-2019-637-rsti' },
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
      { label: 'Décret n° 2022-988 (SMIG 75 000 FCFA)', path: '/textes/decret-2022-988-smig' },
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
      { label: 'Ordonnance n° 2012-03 (Réforme 2012)', path: '/textes/ordonnance-2012-03-prevoyance-sociale' },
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
      { label: 'Décret n° 2022-988 (Fiche du texte)', path: '/textes/decret-2022-988-smig' },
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
      { label: 'Loi n° 2014-131 instituant la CMU', path: '/textes/loi-2014-131-cmu' },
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
      { label: 'Calendrier des obligations sociales', path: '/ressources/calendrier-obligations-sociales-employeur' },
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
      { label: 'Décret n° 2019-637 (Fiche du texte)', path: '/textes/decret-2019-637-rsti' },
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

export const PRACTICAL_RESOURCES: PracticalResource[] = [
  {
    id: 'res-calendrier-employeur',
    slug: 'calendrier-obligations-sociales-employeur',
    title: 'Calendrier annuel des obligations sociales de l’employeur en Côte d’Ivoire',
    kind: 'CALENDRIER_OBLIGATIONS',
    audience: 'EMPLOYEURS',
    updatedAt: '2026-10-18',
    summary: 'Synthèse chronologique des déclarations CNPS, CMU, DISA, congés payés et représentation du personnel pour les entreprises implantées en Côte d’Ivoire.',
    disclaimer: 'Repère documentaire indicatif établi à partir des textes en vigueur. Vérifier toute circulaire annuelle de l’IPS-CNPS ou du MEPS.',
    sections: [
      {
        heading: 'Obligations mensuelles (entreprises de 20 salariés et plus)',
        items: [
          'Paiement des salaires et délivrance des bulletins de paie (au plus tard 8 jours après la fin du mois).',
          'Déclaration et versement des cotisations CNPS (Prestations familiales, AT/MP, Retraite) au plus tard le 15 du mois suivant.',
          'Reversement des cotisations mensuelles CMU auprès de l’IPS-CNAM.',
        ],
      },
      {
        heading: 'Obligations trimestrielles (entreprises de moins de 20 salariés)',
        items: [
          'Déclaration et versement trimestriel des cotisations CNPS au plus tard le 15 du mois suivant la fin du trimestre civil (15 avril, 15 juillet, 15 octobre, 15 janvier).',
        ],
      },
      {
        heading: 'Obligations annuelles et événementielles',
        items: [
          'Dépôt de la Déclaration Individuelle des Salaires Annuels (DISA) auprès de l’IPS-CNPS avant le 31 mars.',
          'Déclaration d’embauche CNPS dès la prise de service de tout nouveau salarié.',
          'Déclaration d’accident du travail sous 48 heures (Art. 72 CPS).',
          'Élection des délégués du personnel tous les 2 ans au-delà de 10 salariés (Art. 61.1 Code du travail).',
        ],
      },
    ],
    relatedLinks: [
      { label: 'Dossier : Cotisations sociales CNPS', path: '/thematiques/cotisations-sociales-cnps' },
      { label: 'Code de prévoyance sociale, Art. 23', path: '/codes/code-de-prevoyance-sociale/articles/cps-art-23' },
    ],
  },
  {
    id: 'res-guide-embauche',
    slug: 'guide-pratique-embauche-salarie-cote-divoire',
    title: 'Guide pratique : étapes juridiques de l’embauche d’un salarié',
    kind: 'GUIDE_PRATIQUE',
    audience: 'EMPLOYEURS',
    updatedAt: '2026-10-18',
    summary: 'Liste de contrôle documentaire pour recruter en conformité avec le Code du travail ivoirien et le Code de prévoyance sociale.',
    disclaimer: 'Guide d’information juridique générale ne se substituant pas à un conseil juridique individualisé.',
    sections: [
      {
        heading: '1. Avant l’entrée en fonction',
        items: [
          'Déterminer la nature du contrat adapté (CDI de droit commun ou CDD écrit dans les limites légales).',
          'Vérifier la catégorie professionnelle et le salaire minimum applicable (SMIG 75 000 FCFA ou grille conventionnelle supérieure).',
          'Organiser la visite médicale d’embauche.',
        ],
      },
      {
        heading: '2. Rédaction du contrat et formalités obligatoires',
        items: [
          'Stipuler expressément par écrit la période d’essai (Art. 14.5 Code du travail et Art. 14 CCI).',
          'Immatriculer le travailleur à l’IPS-CNPS et vérifier son enrôlement CMU.',
          'Inscrire le travailleur au registre d’employeur tenu à disposition de l’Inspection du travail.',
        ],
      },
    ],
    relatedLinks: [
      { label: 'Dossier : Contrat de travail (CDD/CDI)', path: '/thematiques/contrat-de-travail-cdd-cdi' },
      { label: 'Code du travail, Art. 14.1', path: '/codes/code-du-travail/articles/ct-art-14-1' },
    ],
  },
  {
    id: 'res-guide-licenciement-salarie',
    slug: 'guide-salarie-verifier-droits-licenciement',
    title: 'Fiche pratique salarié : vérifier ses droits et recours en cas de licenciement',
    kind: 'FICHE_JURIDIQUE',
    audience: 'SALARIES',
    updatedAt: '2026-10-18',
    summary: 'Points de contrôle essentiels pour un salarié confronté à une rupture de contrat : notification écrite, préavis, indemnités, certificat de travail, relevé CNPS et saisine de l’Inspection du travail.',
    disclaimer: 'Information juridique générale à visée pédagogique. En cas de litige, rapprochez-vous de l’Inspection du travail ou d’un avocat inscrit au Barreau de Côte d’Ivoire.',
    sections: [
      {
        heading: '1. Vérifications immédiates à la réception de la lettre',
        items: [
          'Exiger une notification écrite indiquant clairement le motif du licenciement (Art. 18.4).',
          'Vérifier la durée du préavis due selon votre catégorie et votre ancienneté (Art. 34 CCI).',
          'S’assurer de votre droit aux heures de recherche d’emploi payées pendant le préavis (2 jours/semaine ou 3 h/jour).',
        ],
      },
      {
        heading: '2. Sommes et documents obligatoires à la sortie',
        items: [
          'Salaire des jours travaillés, indemnité compensatrice de congés payés non pris, indemnité de licenciement (si ≥ 1 an d’ancienneté hors faute lourde).',
          'Certificat de travail conforme sans mention défavorable (Art. 18.18).',
          'Relevé nominatif de salaire CNPS (Art. 18.18 al. 2).',
        ],
      },
      {
        heading: '3. Voies de recours en cas de contestation',
        items: [
          'Saisine de l’Inspecteur du travail du ressort pour tentative de règlement amiable préalable (Art. 81.2).',
          'En cas de non-conciliation, saisine gratuite du Tribunal du travail compétent.',
        ],
      },
    ],
    relatedLinks: [
      { label: 'Code du travail, Art. 18.3 (Motif légitime)', path: '/codes/code-du-travail/articles/ct-art-18-3' },
      { label: 'Code du travail, Art. 81.2 (Conciliation et Tribunal)', path: '/codes/code-du-travail/articles/ct-art-81-2' },
    ],
  },
  {
    id: 'res-repertoire-institutions',
    slug: 'repertoire-institutions-sociales-cote-divoire',
    title: 'Répertoire des institutions du droit social en République de Côte d’Ivoire',
    kind: 'REPERTOIRE_INSTITUTIONNEL',
    audience: 'TOUS',
    updatedAt: '2026-10-18',
    summary: 'Présentation des principales autorités administratives, organismes de prévoyance et juridictions sociales compétents en Côte d’Ivoire.',
    disclaimer: 'Socialeg est une plateforme indépendante sans affiliation officielle avec les institutions répertoriées ci-dessous.',
    sections: [
      {
        heading: 'Administration du travail',
        items: [
          'Ministère de l’Emploi et de la Protection sociale (MEPS) — Abidjan Plateau.',
          'Direction Générale du Travail et Inspections du travail et des lois sociales (directions régionales et départementales).',
        ],
      },
      {
        heading: 'Institutions de prévoyance sociale et santé',
        items: [
          'IPS-CNPS (Caisse Nationale de Prévoyance Sociale) — Affiliation, cotisations, prestations familiales, AT/MP, retraite et RSTI (cnps.ci).',
          'IPS-CNAM (Caisse Nationale d’Assurance Maladie) — Couverture Maladie Universelle (ipscnam.ci).',
        ],
      },
      {
        heading: 'Juridictions compétentes',
        items: [
          'Tribunaux du travail (Abidjan-Plateau, Yopougon, Bouaké, Daloa, Korhogo, San-Pédro et sections détachées).',
          'Chambres sociales des Cours d’appel et Chambre sociale de la Cour de cassation de Côte d’Ivoire.',
        ],
      },
    ],
    relatedLinks: [
      { label: 'Inventaire des sources officielles', path: '/sources' },
    ],
  },
  {
    id: 'res-modele-certificat-travail',
    slug: 'modele-indicatif-certificat-de-travail',
    title: 'Modèle indicatif : mentions obligatoires du certificat de travail (Art. 18.18)',
    kind: 'MODELE_DOCUMENT',
    audience: 'EMPLOYEURS',
    updatedAt: '2026-10-18',
    summary: 'Structure conforme aux prescriptions strictes de l’article 18.18 du Code du travail ivoirien.',
    disclaimer: 'Modèle documentaire indicatif à adapter à chaque situation réelle. Ne doit jamais comporter le motif de la rupture ni aucune appréciation défavorable.',
    sections: [
      {
        heading: 'Mentions obligatoires exclusives',
        items: [
          'Identification de l’employeur (raison sociale, adresse, n° employeur CNPS).',
          'Identification du salarié (nom, prénoms, n° immatriculation CNPS).',
          'Date exacte d’entrée dans l’entreprise et date exacte de sortie.',
          'Nature et dates successives des emplois occupés et catégorie professionnelle.',
          'Mention : « Libre de tout engagement », date, lieu, signature et cachet de l’employeur.',
        ],
      },
    ],
    relatedLinks: [
      { label: 'Code du travail, Art. 18.18', path: '/codes/code-du-travail/articles/ct-art-18-18' },
    ],
  },
];
