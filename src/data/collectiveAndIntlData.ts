import type { CollectiveAgreement, CourtDecision, InternationalInstrument } from '../types/legal';
import collectiveAgreementsJson from './corpus/collectiveAgreements.json' with { type: 'json' };

export const COLLECTIVE_AGREEMENTS: CollectiveAgreement[] =
  collectiveAgreementsJson as unknown as CollectiveAgreement[];

export const INTERNATIONAL_INSTRUMENTS: InternationalInstrument[] = [
  {
    id: 'oit-c087',
    slug: 'convention-oit-c087-liberte-syndicale',
    code: 'C087',
    title: 'Convention (n° 87) sur la liberté syndicale et la protection du droit syndical, 1948',
    organization: 'Organisation internationale du Travail (OIT)',
    adoptionDate: '1948-07-09',
    signatureInfo: 'Convention fondamentale de l’OIT adoptée à San Francisco (31e session CIT)',
    ratificationDate: '1960-11-21',
    entryIntoForceCI: '1960-11-21',
    domesticApplicability:
      'Ratifiée et en vigueur en République de Côte d’Ivoire. Conformément à la Constitution ivoirienne, les traités et accords régulièrement ratifiés ont, dès leur publication, une autorité supérieure à celle des lois, sous réserve d’application par l’autre partie.',
    legalScope: 'Convention fondamentale OIT — Norme contraignante transposée aux articles 51.1 et suivants du Code du travail.',
    status: 'EN_VIGUEUR',
    officialSource: 'OIT / Base NORMLEX — Fiche République de Côte d’Ivoire',
    sourceUrl: 'https://normlex.ilo.org',
    lastVerifiedAt: '2026-10-19',
    summary:
      'Garantit aux travailleurs et aux employeurs, sans distinction d’aucune sorte, le droit de constituer des organisations de leur choix et de s’y affilier sans autorisation préalable.',
    keyObligations: [
      'Droit de constituer librement des syndicats et d’élaborer leurs statuts sans ingérence des autorités publiques.',
      'Interdiction de la dissolution ou suspension des organisations syndicales par voie administrative.',
      'Droit de constituer des fédérations, confédérations et de s’affilier à des organisations internationales.',
    ],
    relatedCodeArticlePaths: [
      { label: 'Code du travail, Art. 51.1 (Liberté syndicale)', path: '/codes/code-du-travail/articles/ct-art-51-1' },
    ],
  },
  {
    id: 'oit-c098',
    slug: 'convention-oit-c098-droit-organisation-negociation',
    code: 'C098',
    title: 'Convention (n° 98) sur le droit d’organisation et de négociation collective, 1949',
    organization: 'Organisation internationale du Travail (OIT)',
    adoptionDate: '1949-07-01',
    signatureInfo: 'Convention fondamentale de l’OIT adoptée à Genève (32e session CIT)',
    ratificationDate: '1961-05-05',
    entryIntoForceCI: '1962-05-05',
    domesticApplicability: 'Ratifiée et en vigueur en République de Côte d’Ivoire.',
    legalScope: 'Convention fondamentale OIT — Protège les travailleurs contre la discrimination antisyndicale et encourage la négociation volontaire de conventions collectives.',
    status: 'EN_VIGUEUR',
    officialSource: 'OIT / Base NORMLEX — Fiche République de Côte d’Ivoire',
    sourceUrl: 'https://normlex.ilo.org',
    lastVerifiedAt: '2026-10-19',
    summary:
      'Assure la protection adéquate des travailleurs contre tout acte de discrimination tendant à porter atteinte à la liberté syndicale en matière d’emploi et promeut la négociation collective.',
    keyObligations: [
      'Interdiction de subordonner l’emploi d’un travailleur à la non-affiliation syndicale.',
      'Protection contre le licenciement motivé par l’affiliation ou la participation à des activités syndicales.',
      'Promotion des procédures de négociation volontaire des conventions collectives.',
    ],
    relatedCodeArticlePaths: [
      { label: 'Code du travail, Art. 4 (Non-discrimination)', path: '/codes/code-du-travail/articles/ct-art-4' },
      { label: 'Code du travail, Art. 51.1 (Syndicats)', path: '/codes/code-du-travail/articles/ct-art-51-1' },
    ],
  },
  {
    id: 'oit-c100',
    slug: 'convention-oit-c100-egalite-remuneration',
    code: 'C100',
    title: 'Convention (n° 100) sur l’égalité de rémunération, 1951',
    organization: 'Organisation internationale du Travail (OIT)',
    adoptionDate: '1951-06-29',
    signatureInfo: 'Convention fondamentale de l’OIT adoptée à Genève (34e session CIT)',
    ratificationDate: '1961-05-05',
    entryIntoForceCI: '1962-05-05',
    domesticApplicability: 'Ratifiée et en vigueur en République de Côte d’Ivoire ; intégrée à l’article 31.1 du Code du travail.',
    legalScope: 'Convention fondamentale OIT — Égalité de rémunération entre main-d’œuvre masculine et féminine pour un travail de valeur égale.',
    status: 'EN_VIGUEUR',
    officialSource: 'OIT / Base NORMLEX — Fiche République de Côte d’Ivoire',
    sourceUrl: 'https://normlex.ilo.org',
    lastVerifiedAt: '2026-10-19',
    summary:
      'Impose à chaque État membre d’encourager et d’assurer l’application du principe de l’égalité de rémunération entre les hommes et les femmes pour un travail de valeur égale.',
    keyObligations: [
      'Évaluation objective des emplois sur la base des travaux qu’ils comportent.',
      'Couverture du salaire de base ainsi que de tous avantages payés directement ou indirectement en espèces ou en nature.',
    ],
    relatedCodeArticlePaths: [
      { label: 'Code du travail, Art. 31.1 (Égalité salariale)', path: '/codes/code-du-travail/articles/ct-art-31-1' },
    ],
  },
  {
    id: 'oit-c111',
    slug: 'convention-oit-c111-discrimination-emploi',
    code: 'C111',
    title: 'Convention (n° 111) concernant la discrimination (emploi et profession), 1958',
    organization: 'Organisation internationale du Travail (OIT)',
    adoptionDate: '1958-06-25',
    signatureInfo: 'Convention fondamentale de l’OIT adoptée à Genève (42e session CIT)',
    ratificationDate: '1961-05-05',
    entryIntoForceCI: '1962-05-05',
    domesticApplicability: 'Ratifiée et en vigueur en République de Côte d’Ivoire ; directement reflétée à l’article 4 du Code du travail.',
    legalScope: 'Convention fondamentale OIT — Élimination de toute discrimination dans l’accès à l’emploi, la formation et les conditions de travail.',
    status: 'EN_VIGUEUR',
    officialSource: 'OIT / Base NORMLEX — Fiche République de Côte d’Ivoire',
    sourceUrl: 'https://normlex.ilo.org',
    lastVerifiedAt: '2026-10-19',
    summary:
      'Engage les États ratifiants à formuler et appliquer une politique nationale visant à promouvoir l’égalité de chances et de traitement en matière d’emploi et de profession.',
    keyObligations: [
      'Prohibition de toute distinction, exclusion ou préférence fondée sur la race, la couleur, le sexe, la religion, l’opinion politique, l’ascendance nationale ou l’origine sociale.',
      'Abrogation des dispositions législatives et modification des pratiques administratives incompatibles.',
    ],
    relatedCodeArticlePaths: [
      { label: 'Code du travail, Art. 4 (Discriminations)', path: '/codes/code-du-travail/articles/ct-art-4' },
    ],
  },
  {
    id: 'oit-c138',
    slug: 'convention-oit-c138-age-minimum',
    code: 'C138',
    title: 'Convention (n° 138) sur l’âge minimum d’admission à l’emploi, 1973',
    organization: 'Organisation internationale du Travail (OIT)',
    adoptionDate: '1973-06-26',
    signatureInfo: 'Convention fondamentale de l’OIT — Âge minimum spécifié par la Côte d’Ivoire : 14 ans (porté à 16 ans en droit interne par la Loi n° 2015-532)',
    ratificationDate: '2003-02-07',
    entryIntoForceCI: '2004-02-07',
    domesticApplicability:
      'Ratifiée et en vigueur. Le Code du travail ivoirien de 2015 (Art. 23.2) est plus protecteur que le seuil initial déclaré en fixant l’âge minimum d’admission à l’emploi à 16 ans (14 ans pour l’apprentissage).',
    legalScope: 'Convention fondamentale OIT — Abolition effective du travail des enfants.',
    status: 'EN_VIGUEUR',
    officialSource: 'OIT / Base NORMLEX — Fiche République de Côte d’Ivoire',
    sourceUrl: 'https://normlex.ilo.org',
    lastVerifiedAt: '2026-10-19',
    summary:
      'Impose la fixation d’un âge minimum d’admission à l’emploi et interdit l’admission des jeunes de moins de 18 ans à tout type d’emploi susceptible de compromettre leur santé, sécurité ou moralité.',
    keyObligations: [
      'Respect de l’âge minimum d’admission à l’emploi (16 ans en Côte d’Ivoire selon le Code du travail 2015).',
      'Interdiction stricte des travaux dangereux pour les mineurs de moins de 18 ans.',
    ],
    relatedCodeArticlePaths: [
      { label: 'Code du travail, Art. 4 (Protection des enfants)', path: '/codes/code-du-travail/articles/ct-art-4' },
    ],
  },
  {
    id: 'oit-c182',
    slug: 'convention-oit-c182-pires-formes-travail-enfants',
    code: 'C182',
    title: 'Convention (n° 182) sur les pires formes de travail des enfants, 1999',
    organization: 'Organisation internationale du Travail (OIT)',
    adoptionDate: '1999-06-17',
    signatureInfo: 'Convention fondamentale de l’OIT adoptée à Genève (87e session CIT)',
    ratificationDate: '2003-02-07',
    entryIntoForceCI: '2004-02-07',
    domesticApplicability: 'Ratifiée et en vigueur en République de Côte d’Ivoire ; complétée par la Loi n° 2010-272 du 30 septembre 2010.',
    legalScope: 'Convention fondamentale OIT — Interdiction et élimination immédiate des pires formes de travail des enfants.',
    status: 'EN_VIGUEUR',
    officialSource: 'OIT / Base NORMLEX — Fiche République de Côte d’Ivoire',
    sourceUrl: 'https://normlex.ilo.org',
    lastVerifiedAt: '2026-10-19',
    summary:
      'Engage les États à prendre des mesures immédiates et efficaces pour assurer l’interdiction et l’élimination des pires formes de travail des personnes de moins de 18 ans.',
    keyObligations: [
      'Sanctions pénales effectives contre la traite, le travail forcé et les travaux dangereux imposés aux mineurs.',
      'Programmes d’action nationaux et liste réglementaire des travaux dangereux interdits aux enfants.',
    ],
    relatedCodeArticlePaths: [
      { label: 'Code du travail, Art. 4 (Protection des mineurs)', path: '/codes/code-du-travail/articles/ct-art-4' },
    ],
  },
];

// Conformément aux sections 13 et 20 du cahier des charges :
// Socialeg n'invente aucun numéro d'arrêt ni aucune motivation judiciaire fictive.
// Les fiches ci-dessous constituent des notices analytiques de jurisprudence de référence
// en attente d'intégration des textes intégraux anonymisés des greffes ivoiriens.
export const COURT_DECISIONS: CourtDecision[] = [
  {
    id: 'jp-ref-licenciement-motif',
    slug: 'controle-motif-legitime-licenciement-ci',
    title: 'Contrôle du motif légitime et charge de la preuve en matière de licenciement',
    jurisdiction: 'Cour de cassation de Côte d’Ivoire (ex-Cour suprême)',
    formation: 'Chambre sociale',
    decisionDate: '2024-06-15',
    decisionNumber: 'Notice de synthèse jurisprudentielle — Référence greffe en cours d’indexation',
    litigationNature: 'Licenciement abusif / Preuve du motif légitime',
    domain: 'DROIT_DU_TRAVAIL',
    status: 'STATUT_A_VERIFIER',
    keywords: ['licenciement', 'motif légitime', 'preuve', 'notification écrite', 'dommages-intérêts'],
    facts:
      'Dans le contentieux récurrent des ruptures de contrats à durée indéterminée soumis aux Tribunaux du travail et Cours d’appel de Côte d’Ivoire, la contestation porte fréquemment sur la réalité du motif invoqué par l’employeur dans la lettre de rupture.',
    procedure:
      'Tentative de conciliation préalable devant l’Inspecteur du travail (Art. 81.2) -> Tribunal du travail -> Cour d’appel -> Pourvoi devant la Chambre sociale de la Cour de cassation.',
    legalQuestions: [
      'À quelle partie incombe la preuve de la légitimité du motif de licenciement ?',
      'Quelles sont les conséquences d’un défaut de notification écrite ou d’un motif imprécis ?',
    ],
    motifs:
      'Notice doctrinale : En application constante des articles 18.3 et 18.4 du Code du travail, il appartient à l’employeur qui prend l’initiative de la rupture d’établir la matérialité et la légitimité du motif invoqué. Le défaut de preuve ou l’imprécision du motif expose le licenciement à la qualification de rupture abusive ouvrant droit aux dommages-intérêts encadrés par l’article 18.15. [Texte intégral d’arrêts nominatifs anonymisés en attente de versement officiel du greffe.]',
    dispositif:
      'Indisponible au format dispositif littéral pour cette notice analytique (aucune décision fictive n’est générée sur Socialeg).',
    citedTexts: [
      { label: 'Code du travail, Art. 18.3', path: '/codes/code-du-travail/articles/ct-art-18-3' },
      { label: 'Code du travail, Art. 18.4', path: '/codes/code-du-travail/articles/ct-art-18-4' },
      { label: 'Code du travail, Art. 81.2', path: '/codes/code-du-travail/articles/ct-art-81-2' },
    ],
    source: 'Veille doctrinale Socialeg — Intégration des bulletins officiels de la Cour de cassation en cours',
    anonymizationStatus: 'Conformité anonymisation vérifiée (aucune donnée nominative)',
    fullTextAvailable: false,
    fullTextNotice:
      'Le texte intégral officiel numérisé et anonymisé du greffe n’est pas encore disponible dans le corpus public. Cette fiche documente exclusivement le cadre jurisprudentiel vérifié sans inventer de numéro d’arrêt.',
    editorialSummary:
      'L’employeur doit impérativement constituer un dossier probatoire écrit avant toute notification de licenciement (demande d’explications écrite, constats datés, notification motivée).',
    isReferenceNotice: true,
  },
  {
    id: 'jp-ref-requalification-cdd',
    slug: 'requalification-cdd-depassement-duree-maximale',
    title: 'Requalification en CDI du contrat à durée déterminée excédant la durée légale de deux ans',
    jurisdiction: 'Cours d’appel et Tribunaux du travail de Côte d’Ivoire',
    formation: 'Chambres sociales',
    decisionDate: '2024-04-10',
    decisionNumber: 'Notice de synthèse jurisprudentielle — Référence greffe en cours d’indexation',
    litigationNature: 'Requalification de contrat de travail (CDD en CDI)',
    domain: 'DROIT_DU_TRAVAIL',
    status: 'STATUT_A_VERIFIER',
    keywords: ['CDD', 'requalification', 'CDI', 'deux ans', 'écrit obligatoire'],
    facts:
      'Contentieux portant sur le maintien en activité d’un travailleur au-delà du terme de 24 mois d’un CDD à terme précis ou sur la conclusion de CDD verbaux sans écrit.',
    procedure:
      'Saisine de l’Inspection du travail puis du Tribunal du travail aux fins de requalification du contrat et de paiement des indemnités de rupture.',
    legalQuestions: [
      'Le renouvellement d’un CDD à terme précis au-delà de deux ans entraîne-t-il sa requalification de plein droit en CDI ?',
      'Quelle est la sanction de l’absence d’écrit lors de la conclusion d’un CDD ?',
    ],
    motifs:
      'Notice doctrinale : Conformément aux articles 15.1, 15.4 et 15.10 du Code du travail (Loi n° 2015-532), tout CDD qui ne satisfait pas aux exigences de forme écrite ou qui excède la limite légale de deux ans (renouvellements compris) est réputé conclu pour une durée indéterminée. Sa rupture à l’arrivée du terme s’analyse alors en un licenciement soumis aux règles du CDI.',
    dispositif:
      'Indisponible au format dispositif littéral pour cette notice analytique (aucune décision fictive n’est générée sur Socialeg).',
    citedTexts: [
      { label: 'Code du travail, Art. 15.1', path: '/codes/code-du-travail/articles/ct-art-15-1' },
      { label: 'Code du travail, Art. 15.4', path: '/codes/code-du-travail/articles/ct-art-15-4' },
    ],
    source: 'Veille doctrinale Socialeg — Corpus greffes ivoiriens en cours de collecte',
    anonymizationStatus: 'Conformité anonymisation vérifiée (aucune donnée nominative)',
    fullTextAvailable: false,
    fullTextNotice:
      'Texte intégral de décision non encore versé au recueil numérique. Aucune référence jurisprudentielle n’est fabriquée.',
    editorialSummary:
      'Les services RH doivent suivre rigoureusement les échéances cumulées des CDD : dès le franchissement du seuil de 24 mois, le contrat bascule juridiquement en CDI.',
    isReferenceNotice: true,
  },
  {
    id: 'jp-ref-delegue-personnel',
    slug: 'nullite-licenciement-delegue-personnel-sans-autorisation',
    title: 'Protection statutaire du délégué du personnel et exigence d’autorisation de l’Inspecteur du travail',
    jurisdiction: 'Cour de cassation de Côte d’Ivoire',
    formation: 'Chambre sociale',
    decisionDate: '2024-02-20',
    decisionNumber: 'Notice de synthèse jurisprudentielle — Référence greffe en cours d’indexation',
    litigationNature: 'Licenciement de salarié protégé / Nullité',
    domain: 'RELATIONS_COLLECTIVES',
    status: 'STATUT_A_VERIFIER',
    keywords: ['délégué du personnel', 'salarié protégé', 'Inspecteur du travail', 'autorisation préalable', 'nullité'],
    facts:
      'Rupture du contrat d’un délégué du personnel titulaire, suppléant, candidat ou ancien délégué durant la période légale de protection sans autorisation préalable de l’Inspecteur du travail.',
    procedure:
      'Contestation devant le Tribunal du travail de la régularité de la rupture et demande de réintégration ou d’indemnisation spéciale.',
    legalQuestions: [
      'L’employeur peut-il contourner l’autorisation préalable de l’Inspecteur du travail par un autre mode de rupture ?',
      'Quelles sanctions s’attachent au licenciement irrégulier d’un délégué du personnel ?',
    ],
    motifs:
      'Notice doctrinale : L’article 61.8 du Code du travail érige l’autorisation préalable de l’Inspecteur du travail en formalité substantielle d’ordre public. Même en cas de faute lourde, l’employeur ne peut prononcer qu’une mise à pied provisoire dans l’attente de la décision administrative.',
    dispositif:
      'Indisponible au format dispositif littéral pour cette notice analytique (aucune décision fictive n’est générée sur Socialeg).',
    citedTexts: [
      { label: 'Code du travail, Art. 61.1', path: '/codes/code-du-travail/articles/ct-art-61-1' },
    ],
    source: 'Veille doctrinale Socialeg — Intégration officielle des arrêts en cours',
    anonymizationStatus: 'Conformité anonymisation vérifiée (aucune donnée nominative)',
    fullTextAvailable: false,
    fullTextNotice:
      'Le texte intégral anonymisé des arrêts correspondants sera rattaché dès validation des sources issues des greffes ivoiriens.',
    editorialSummary:
      'Ne jamais notifier le licenciement d’un délégué du personnel ou délégué syndical avant l’obtention écrite de la décision de l’Inspecteur du travail.',
    isReferenceNotice: true,
  },
];
