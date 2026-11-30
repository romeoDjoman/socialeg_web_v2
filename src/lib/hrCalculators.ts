/**
 * Moteur de calcul métier — Droit social & Paie en République de Côte d'Ivoire
 * Références légales intégrées :
 * - Code du travail (Loi n° 2015-532 du 20 juillet 2015)
 * - Convention Collective Interprofessionnelle du 19 juillet 1977 (CCI 1977)
 * - Code de prévoyance sociale (Loi n° 99-477 modifiée) & Décret plafond CNPS (45 × SMIG = 3 375 000 FCFA)
 * - Réforme de l'ITS (Ordonnance n° 2023-719 / Loi de finances 2024 Côte d'Ivoire)
 * - Décret SMIG 75 000 FCFA (en vigueur depuis le 1er janvier 2023)
 */

import type { HrRatesOverride } from '../types/legal';

export const CI_CONSTANTS = {
  SMIG: 75000,
  PRIME_TRANSPORT_EXONEREE: 30000,
  CNPS_RETRAITE_PLAFOND: 3375000, // 45 × SMIG (75 000 FCFA)
  CNPS_PF_AT_PLAFOND: 70000,
  CNPS_RETRAITE_SALARIE: 0.063,
  CNPS_RETRAITE_EMPLOYEUR: 0.077,
  CNPS_PF_EMPLOYEUR: 0.0575,
  FDFP_EMPLOYEUR: 0.016, // 0,4% Taxe apprentissage + 1,2% Formation continue
  CMU_PART_UNITAIRE: 500, // 500 FCFA salarié + 500 FCFA employeur par bénéficiaire
} as const;

export function formatFCFA(value: number): string {
  const rounded = Math.round(Number.isFinite(value) ? value : 0);
  return `${rounded.toLocaleString('fr-FR')} FCFA`;
}

export function formatNumber(value: number, decimals = 0): string {
  if (!Number.isFinite(value)) return '0';
  return value.toLocaleString('fr-FR', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

// ============================================================================
// CATALOGUE DES 6 OUTILS MÉTIER PHARES
// ============================================================================

export type BusinessToolSlug =
  | 'licenciement'
  | 'paie-cnps'
  | 'conges-anciennete'
  | 'generateur-actes'
  | 'audit-conformite'
  | 'delais-procedures';

export interface BusinessToolMeta {
  index: string;
  slug: BusinessToolSlug;
  title: string;
  shortTitle: string;
  tagline: string;
  benefit: string;
  legalRef: string;
  ctaLabel: string;
  audience: string;
  mediaKey:
    | 'outilLicenciement'
    | 'outilPaieCnps'
    | 'outilCongesAnciennete'
    | 'outilContrats'
    | 'outilConformite'
    | 'outilPreavisDelais'
    | 'outilsSimulateur'
    | 'outilsAudit';
}

export const BUSINESS_TOOLS_CATALOG: BusinessToolMeta[] = [
  {
    index: '01',
    slug: 'licenciement',
    title: 'Simulateur Licenciement & Solde de tout compte',
    shortTitle: 'Licenciement & STC',
    tagline: 'Chiffrez instantanément indemnités légales, préavis, congés et risques prud’homaux.',
    benefit: 'Barème 30 % / 35 % / 40 % exact, préavis CCI 1977, prorata gratification et barème dommages-intérêts.',
    legalRef: 'Art. 18.15 & 18.16 CT · Art. 34 & 39 CCI 1977',
    ctaLabel: 'Simuler une rupture',
    audience: 'DRH, DAF, Juristes & Salariés',
    mediaKey: 'outilLicenciement',
  },
  {
    index: '02',
    slug: 'paie-cnps',
    title: 'Simulateur Paie Brut / Net, CNPS & ITS 2024',
    shortTitle: 'Paie, CNPS & ITS',
    tagline: 'Calculez le salaire net à payer et le coût total employeur selon la réforme ITS 2024.',
    benefit: 'Tranches progressives ITS 2024, réduction RICF par parts fiscales, plafonds CNPS, CMU et FDFP.',
    legalRef: 'Ord. 2023-719 (ITS 2024) · Code prévoyance sociale',
    ctaLabel: 'Calculer une paie',
    audience: 'Gestionnaires paie, DAF & Candidats',
    mediaKey: 'outilPaieCnps',
  },
  {
    index: '03',
    slug: 'conges-anciennete',
    title: 'Calculateur Congés payés & Prime d’ancienneté',
    shortTitle: 'Congés & Ancienneté',
    tagline: 'Déterminez les jours acquis, l’allocation de congés et la prime d’ancienneté obligatoire.',
    benefit: 'Base 2,2 j/mois, majorations d’ancienneté CCI 1977, majoration mères de famille et barème 2 % à 25 %.',
    legalRef: 'Art. 25.1 & 25.2 CT · Art. 55 & 69 CCI 1977',
    ctaLabel: 'Calculer les droits',
    audience: 'Services RH & Salariés',
    mediaKey: 'outilCongesAnciennete',
  },
  {
    index: '04',
    slug: 'generateur-actes',
    title: 'Générateur d’Actes & Contrats RH conformes',
    shortTitle: 'Générateur d’actes',
    tagline: 'Produisez en 2 minutes des contrats CDI, CDD, avertissements et certificats prêts à signer.',
    benefit: 'Clauses vérifiées selon la Loi n° 2015-532 avec contrôle automatique des durées maximales et export Word.',
    legalRef: 'Art. 14.1, 15.4, 17.2 & 18.18 CT',
    ctaLabel: 'Générer un acte',
    audience: 'Employeurs, PME & Juristes',
    mediaKey: 'outilContrats',
  },
  {
    index: '05',
    slug: 'audit-conformite',
    title: 'Diagnostic Conformité RH & Risques Inspection',
    shortTitle: 'Audit conformité RH',
    tagline: 'Évaluez votre exposition aux contrôles de l’Inspection du travail et de la CNPS en 3 minutes.',
    benefit: '12 points de contrôle obligatoires, score sur 100, cartographie des sanctions et plan d’action prioritaire.',
    legalRef: 'Code du travail 2015 · Obligations CNPS',
    ctaLabel: 'Lancer l’audit express',
    audience: 'Dirigeants PME/PMI & DRH',
    mediaKey: 'outilConformite',
  },
  {
    index: '06',
    slug: 'delais-procedures',
    title: 'Calculateur Période d’essai, Préavis & Délais',
    shortTitle: 'Essai, Préavis & Délais',
    tagline: 'Sécurisez les dates limites d’essai, de renouvellement, de préavis et de procédure disciplinaire.',
    benefit: 'Calcul calendaire automatique par catégorie professionnelle et rappel des délais impératifs de notification.',
    legalRef: 'Art. 14.5 CT · Décret 96-195 · Art. 34 CCI',
    ctaLabel: 'Vérifier mes délais',
    audience: 'DRH, Managers & Juristes',
    mediaKey: 'outilPreavisDelais',
  },
];

// ============================================================================
// 1. SIMULATEUR INDEMNITÉ DE LICENCIEMENT & SOLDE DE TOUT COMPTE
// ============================================================================

export type EmployeeCategoryCI = 'OUVRIER_EMPLOYE' | 'AGENT_MAITRISE' | 'CADRE';
export type TerminationReasonCI = 'INDIVIDUEL' | 'ECONOMIQUE' | 'FAUTE_LOURDE' | 'RETRAITE';

export interface SeveranceInput {
  monthlyGrossSalary: number; // SGMM des 12 derniers mois
  categoryMinimumSalary: number; // Salaire minimum conventionnel (pour gratification)
  yearsOfService: number;
  monthsOfService: number; // 0..11
  category: EmployeeCategoryCI;
  reason: TerminationReasonCI;
  noticeWorked: boolean;
  unusedLeaveDays: number;
  monthsWorkedInYear: number; // 0..12 pour prorata gratification
  gratificationRatePercent: number; // 75% légal CCI ou 100% entreprise
}

export interface SeveranceResult {
  totalSeniorityYears: number;
  eligibleForSeverance: boolean;
  tranche1Amount: number; // 1 à 5 ans (30%)
  tranche2Amount: number; // 6 à 10 ans (35%)
  tranche3Amount: number; // > 10 ans (40%)
  severanceIndemnity: number;
  noticeMonths: number;
  noticeIndemnity: number;
  leaveIndemnity: number;
  gratificationProrata: number;
  totalSettlement: number;
  abusiveDamagesMin: number; // Art. 18.15 CT (3 mois min)
  abusiveDamagesMax: number; // Art. 18.15 CT (plafond 20 mois)
  legalNotes: string[];
}

export function getLegalNoticeMonthsCI(category: EmployeeCategoryCI, totalYears: number): number {
  if (category === 'CADRE') {
    if (totalYears >= 16) return 4;
    return 3;
  }
  if (category === 'AGENT_MAITRISE') {
    if (totalYears >= 16) return 4;
    if (totalYears >= 11) return 3;
    if (totalYears >= 6) return 2;
    return 1;
  }
  // Ouvriers & employés payés au mois (Art. 34 CCI 1977)
  if (totalYears >= 16) return 4;
  if (totalYears >= 11) return 3;
  if (totalYears >= 6) return 2;
  return 1;
}

export function calculateSeverancePackage(
  input: SeveranceInput,
  rates?: HrRatesOverride
): SeveranceResult {
  const sgmm = Math.max(0, input.monthlyGrossSalary);
  const totalYears = Math.max(0, input.yearsOfService) + Math.max(0, Math.min(11, input.monthsOfService)) / 12;

  const eligibleForSeverance = input.reason !== 'FAUTE_LOURDE' && totalYears >= 1;

  let tranche1Years = 0;
  let tranche2Years = 0;
  let tranche3Years = 0;

  if (eligibleForSeverance) {
    tranche1Years = Math.min(totalYears, 5);
    tranche2Years = Math.max(0, Math.min(totalYears - 5, 5));
    tranche3Years = Math.max(0, totalYears - 10);
  }

  const t1 = rates?.indemniteTaux1 ?? 0.3;
  const t2 = rates?.indemniteTaux2 ?? 0.35;
  const t3 = rates?.indemniteTaux3 ?? 0.4;

  const tranche1Amount = sgmm * t1 * tranche1Years;
  const tranche2Amount = sgmm * t2 * tranche2Years;
  const tranche3Amount = sgmm * t3 * tranche3Years;
  const severanceIndemnity = tranche1Amount + tranche2Amount + tranche3Amount;

  const noticeMonths = input.reason === 'FAUTE_LOURDE' ? 0 : getLegalNoticeMonthsCI(input.category, totalYears);
  const noticeIndemnity = input.reason === 'FAUTE_LOURDE' || input.noticeWorked ? 0 : sgmm * noticeMonths;

  // Indemnité compensatrice de congés payés : base 30 jours calendaires ou 26 jours ouvrables (usage paie CI: SGMM / 30 × jours calendaires ou / 26 × jours ouvrables ; ici jours ouvrables -> / 26)
  const leaveIndemnity = Math.max(0, input.unusedLeaveDays) * (sgmm / 26);

  // Prorata gratification (Art. 53 CCI 1977 : min 75% du salaire minimum conventionnel proratisé)
  const baseGratification = Math.max(input.categoryMinimumSalary || sgmm, 0);
  const gratificationProrata =
    (baseGratification * (Math.max(0, input.gratificationRatePercent) / 100) * Math.max(0, Math.min(12, input.monthsWorkedInYear))) /
    12;

  const totalSettlement = severanceIndemnity + noticeIndemnity + leaveIndemnity + gratificationProrata;

  // Art. 18.15 Code du travail ivoirien : dommages-intérêts entre 3 mois et 20 mois de salaire brut (1 mois/an d'ancienneté, plancher 3 mois, plafond 20 mois)
  const abusiveDamagesMin = sgmm * 3;
  const estimatedAbusiveMonths = Math.min(20, Math.max(3, Math.ceil(totalYears)));
  const abusiveDamagesMax = sgmm * Math.max(estimatedAbusiveMonths, Math.min(20, Math.max(6, Math.ceil(totalYears * 1.2))));

  const legalNotes: string[] = [];
  if (input.reason === 'FAUTE_LOURDE') {
    legalNotes.push(
      'Faute lourde (Art. 18.8 & 18.16 CT) : privative de l’indemnité de licenciement et du préavis. Les congés payés acquis et la gratification proratisée restent dus.'
    );
  } else if (totalYears < 1) {
    legalNotes.push(
      'Ancienneté inférieure à 1 an (Art. 18.16 CT) : l’indemnité de licenciement n’est pas due, mais le préavis (si non effectué) et les congés acquis demeurent exigibles.'
    );
  } else if (input.reason === 'RETRAITE') {
    legalNotes.push(
      'Indemnité de départ à la retraite (Art. 40 CCI 1977) : calculée selon les mêmes tranches de pourcentage que l’indemnité de licenciement (30 %, 35 %, 40 %).'
    );
  } else {
    legalNotes.push(
      'Barème légal appliqué (Art. 39 CCI 1977) : 30 % par an de 1 à 5 ans, 35 % de 6 à 10 ans, 40 % au-delà de 10 ans sur le Salaire Global Mensuel Moyen (SGMM) des 12 derniers mois.'
    );
  }

  if (input.reason === 'ECONOMIQUE') {
    legalNotes.push(
      'Licenciement pour motif économique (Art. 18.9 à 18.13 CT) : réunion d’information avec les délégués du personnel et transmission obligatoire du dossier à l’Inspecteur du travail au moins 15 jours ouvrables avant.'
    );
  }

  return {
    totalSeniorityYears: totalYears,
    eligibleForSeverance,
    tranche1Amount,
    tranche2Amount,
    tranche3Amount,
    severanceIndemnity,
    noticeMonths,
    noticeIndemnity,
    leaveIndemnity,
    gratificationProrata,
    totalSettlement,
    abusiveDamagesMin,
    abusiveDamagesMax,
    legalNotes,
  };
}

// ============================================================================
// 2. SIMULATEUR PAIE BRUT ↔ NET, CNPS & RÉFORME ITS 2024 (CÔTE D'IVOIRE)
// ============================================================================

export type AccidentRiskRate = 0.02 | 0.03 | 0.04 | 0.05;

export interface PayrollInput {
  baseSalary: number; // Salaire de base
  sursalaire: number; // Sursalaire & primes imposables
  transportAllowance: number; // Prime de transport (exonérée jusqu'à 30 000 FCFA)
  fiscalParts: number; // 1 à 5 par pas de 0.5
  cmuBeneficiaries: number; // 1 (salarié) + ayants droit
  accidentRiskRate: AccidentRiskRate; // 2%, 3%, 4% ou 5%
}

export interface PayrollBracketDetail {
  label: string;
  ratePercent: number;
  taxableSlice: number;
  taxAmount: number;
}

export interface PayrollResult {
  grossTaxableSalary: number; // Brut imposable (hors part exonérée transport)
  grossTotalWithTransport: number; // Total brut versé (incluant transport)
  transportExemptPart: number;
  transportTaxablePart: number;
  // Retenues salariales
  cnpsRetirementEmployee: number;
  cmuEmployee: number;
  itsGross: number;
  ricfReduction: number;
  itsNet: number;
  itsBrackets: PayrollBracketDetail[];
  totalEmployeeDeductions: number;
  netSalaryToPay: number;
  // Charges patronales
  cnpsRetirementEmployer: number;
  cnpsFamilyEmployer: number;
  cnpsAccidentEmployer: number;
  fdfpEmployer: number;
  cmuEmployer: number;
  totalEmployerCharges: number;
  totalEmployerCost: number;
  netToGrossPercent: number;
  belowSmigWarning: boolean;
}

// Barème mensuel officiel Réforme ITS 2024 Côte d'Ivoire (Ordonnance n° 2023-719)
const ITS_2024_BRACKETS = [
  { min: 0, max: 75000, rate: 0, label: '0 à 75 000 FCFA' },
  { min: 75000, max: 240000, rate: 0.16, label: '75 001 à 240 000 FCFA' },
  { min: 240000, max: 800000, rate: 0.21, label: '240 001 à 800 000 FCFA' },
  { min: 800000, max: 2400000, rate: 0.24, label: '800 001 à 2 400 000 FCFA' },
  { min: 2400000, max: 8000000, rate: 0.28, label: '2 400 001 à 8 000 000 FCFA' },
  { min: 8000000, max: Infinity, rate: 0.32, label: 'Au-delà de 8 000 000 FCFA' },
];

// Réduction d'Impôt mensuelle pour Charges de Famille (RICF — Réforme ITS 2024)
const RICF_MONTHLY_BY_PARTS: Record<string, number> = {
  '1': 0,
  '1.5': 5500,
  '2': 11000,
  '2.5': 16500,
  '3': 22000,
  '3.5': 27500,
  '4': 33000,
  '4.5': 38500,
  '5': 44000,
};

export function calculatePayrollCI(input: PayrollInput, rates?: HrRatesOverride): PayrollResult {
  const smig = rates?.smig ?? CI_CONSTANTS.SMIG;
  const primeTransportExoneree = rates?.primeTransportExoneree ?? CI_CONSTANTS.PRIME_TRANSPORT_EXONEREE;
  const cnpsRetraitePlafond = rates?.cnpsRetraitePlafond ?? CI_CONSTANTS.CNPS_RETRAITE_PLAFOND;
  const cnpsPfAtPlafond = rates?.cnpsPfAtPlafond ?? CI_CONSTANTS.CNPS_PF_AT_PLAFOND;
  const cnpsRetraiteSalarie = rates?.cnpsRetraiteSalarie ?? CI_CONSTANTS.CNPS_RETRAITE_SALARIE;
  const cnpsRetraiteEmployeur = rates?.cnpsRetraiteEmployeur ?? CI_CONSTANTS.CNPS_RETRAITE_EMPLOYEUR;
  const cnpsPfEmployeur = rates?.cnpsPfEmployeur ?? CI_CONSTANTS.CNPS_PF_EMPLOYEUR;
  const fdfpRate = rates?.fdfpEmployeur ?? CI_CONSTANTS.FDFP_EMPLOYEUR;
  const cmuPart = rates?.cmuPartUnitaire ?? CI_CONSTANTS.CMU_PART_UNITAIRE;

  const base = Math.max(0, input.baseSalary);
  const sursalaire = Math.max(0, input.sursalaire);
  const transport = Math.max(0, input.transportAllowance);

  const transportExemptPart = Math.min(transport, primeTransportExoneree);
  const transportTaxablePart = Math.max(0, transport - primeTransportExoneree);

  const grossTaxableSalary = base + sursalaire + transportTaxablePart;
  const grossTotalWithTransport = base + sursalaire + transport;

  // Assiettes CNPS
  const cnpsRetirementBase = Math.min(grossTaxableSalary, cnpsRetraitePlafond);
  const cnpsPfAtBase = Math.min(grossTaxableSalary, cnpsPfAtPlafond);

  const cnpsRetirementEmployee = cnpsRetirementBase * cnpsRetraiteSalarie;
  const cmuEmployee = Math.max(0, input.cmuBeneficiaries) * cmuPart;

  // ITS 2024 progressif sur salaire brut imposable
  const itsBrackets: PayrollBracketDetail[] = [];
  let itsGross = 0;
  for (const b of ITS_2024_BRACKETS) {
    if (grossTaxableSalary > b.min) {
      const slice = Math.min(grossTaxableSalary, b.max) - b.min;
      const taxAmount = slice * b.rate;
      itsGross += taxAmount;
      itsBrackets.push({
        label: b.label,
        ratePercent: b.rate * 100,
        taxableSlice: slice,
        taxAmount,
      });
    }
  }

  const clampedParts = Math.min(5, Math.max(1, Math.round(input.fiscalParts * 2) / 2));
  const ricfReduction = RICF_MONTHLY_BY_PARTS[String(clampedParts)] ?? 0;
  const itsNet = Math.max(0, itsGross - ricfReduction);

  const totalEmployeeDeductions = cnpsRetirementEmployee + itsNet + cmuEmployee;
  const netSalaryToPay = Math.max(0, grossTotalWithTransport - totalEmployeeDeductions);

  // Charges patronales
  const cnpsRetirementEmployer = cnpsRetirementBase * cnpsRetraiteEmployeur;
  const cnpsFamilyEmployer = cnpsPfAtBase * cnpsPfEmployeur;
  const cnpsAccidentEmployer = cnpsPfAtBase * input.accidentRiskRate;
  const fdfpEmployer = grossTaxableSalary * fdfpRate;
  const cmuEmployer = Math.max(0, input.cmuBeneficiaries) * cmuPart;

  const totalEmployerCharges =
    cnpsRetirementEmployer + cnpsFamilyEmployer + cnpsAccidentEmployer + fdfpEmployer + cmuEmployer;
  const totalEmployerCost = grossTotalWithTransport + totalEmployerCharges;

  const netToGrossPercent = grossTotalWithTransport > 0 ? (netSalaryToPay / grossTotalWithTransport) * 100 : 0;

  return {
    grossTaxableSalary,
    grossTotalWithTransport,
    transportExemptPart,
    transportTaxablePart,
    cnpsRetirementEmployee,
    cmuEmployee,
    itsGross,
    ricfReduction,
    itsNet,
    itsBrackets,
    totalEmployeeDeductions,
    netSalaryToPay,
    cnpsRetirementEmployer,
    cnpsFamilyEmployer,
    cnpsAccidentEmployer,
    fdfpEmployer,
    cmuEmployer,
    totalEmployerCharges,
    totalEmployerCost,
    netToGrossPercent,
    belowSmigWarning: base + sursalaire > 0 && base + sursalaire < smig,
  };
}

// ============================================================================
// 3. CALCULATEUR CONGÉS PAYÉS, ALLOCATION & PRIME D'ANCIENNETÉ
// ============================================================================

export interface LeaveAndSeniorityInput {
  monthlyGrossSalary: number;
  categoryMinimumSalary: number;
  monthsWorkedSinceLastLeave: number; // 1..24
  yearsOfService: number;
  isMotherEmployee: boolean;
  dependentChildren: number;
}

export interface LeaveAndSeniorityResult {
  baseLeaveDays: number; // 2.2 j/mois
  seniorityBonusDays: number; // Art. 69 CCI 1977
  motherhoodBonusDays: number; // Art. 25.2 CT (+2 j / enfant à charge)
  totalWorkingDays: number;
  calendarDaysEquivalent: number;
  leaveAllowanceTwelfth: number; // Méthode 1/12e
  seniorityRatePercent: number; // Art. 55 CCI 1977 (2% à 25%)
  monthlySeniorityPrime: number;
  annualSeniorityPrime: number;
}

export function calculateLeaveAndSeniority(
  input: LeaveAndSeniorityInput,
  rates?: HrRatesOverride
): LeaveAndSeniorityResult {
  const months = Math.max(0, Math.min(24, input.monthsWorkedSinceLastLeave));
  const years = Math.max(0, input.yearsOfService);
  const leaveDaysPerMonth = rates?.congesJoursParMois ?? 2.2;

  const baseLeaveDays = Math.round(months * leaveDaysPerMonth * 10) / 10;

  // Majoration ancienneté (Art. 69 CCI 1977)
  let seniorityBonusDays = 0;
  if (years >= 30) seniorityBonusDays = 8;
  else if (years >= 25) seniorityBonusDays = 7;
  else if (years >= 20) seniorityBonusDays = 5;
  else if (years >= 15) seniorityBonusDays = 3;
  else if (years >= 10) seniorityBonusDays = 2;
  else if (years >= 5) seniorityBonusDays = 1;

  // Majoration femme salariée mère de famille (Art. 25.2 CT)
  const motherhoodBonusDays = input.isMotherEmployee ? Math.max(0, input.dependentChildren) * 2 : 0;

  const totalWorkingDays = Math.round((baseLeaveDays + seniorityBonusDays + motherhoodBonusDays) * 10) / 10;
  const calendarDaysEquivalent = Math.round(totalWorkingDays * 1.25);

  // Allocation congés payés (Art. 25.8 CT : 1/12e de la rémunération totale perçue sur la période de référence)
  const leaveAllowanceTwelfth = (Math.max(0, input.monthlyGrossSalary) * months) / 12;

  // Prime d'ancienneté (Art. 55 CCI 1977 : 2% après 2 ans, +1% par an jusqu'à 25%)
  let seniorityRatePercent = 0;
  if (years >= 2) {
    seniorityRatePercent = Math.min(25, Math.floor(years));
  }
  const baseForPrime = Math.max(0, input.categoryMinimumSalary || input.monthlyGrossSalary);
  const monthlySeniorityPrime = (baseForPrime * seniorityRatePercent) / 100;

  return {
    baseLeaveDays,
    seniorityBonusDays,
    motherhoodBonusDays,
    totalWorkingDays,
    calendarDaysEquivalent,
    leaveAllowanceTwelfth,
    seniorityRatePercent,
    monthlySeniorityPrime,
    annualSeniorityPrime: monthlySeniorityPrime * 12,
  };
}

// ============================================================================
// 4. CALCULATEUR PÉRIODE D'ESSAI, PRÉAVIS & ÉCHÉANCIER PROCÉDURAL
// ============================================================================

export type TrialCategoryCI =
  | 'JOURNALIER'
  | 'MENSUEL_OUVRIER'
  | 'AGENT_MAITRISE'
  | 'CADRE'
  | 'CADRE_SUPERIEUR';

export interface DeadlinesInput {
  startDate: string; // YYYY-MM-DD
  trialCategory: TrialCategoryCI;
  noticeStartDate: string; // YYYY-MM-DD
  noticeCategory: EmployeeCategoryCI;
  seniorityYears: number;
}

export interface DeadlinesResult {
  trialDurationLabel: string;
  trialEndDate: string;
  trialMaxWithRenewalEndDate: string;
  renewalNoticeDeadline: string;
  noticeDurationMonths: number;
  noticeEndDate: string;
  jobSearchDaysPerWeek: number; // Art. 35 CCI 1977 : 2 jours/semaine payés pour recherche d'emploi
}

function addDays(isoDate: string, days: number): Date {
  const d = new Date(`${isoDate}T12:00:00`);
  if (Number.isNaN(d.getTime())) return new Date();
  d.setDate(d.getDate() + days);
  return d;
}

function addMonths(isoDate: string, months: number): Date {
  const d = new Date(`${isoDate}T12:00:00`);
  if (Number.isNaN(d.getTime())) return new Date();
  d.setMonth(d.getMonth() + months);
  return d;
}

function formatDateFr(date: Date): string {
  return date.toLocaleDateString('fr-FR', { day: '2-digit', month: 'long', year: 'numeric' });
}

export function calculateTrialAndNoticeDeadlines(input: DeadlinesInput): DeadlinesResult {
  const start = input.startDate || new Date().toISOString().slice(0, 10);
  const noticeStart = input.noticeStartDate || new Date().toISOString().slice(0, 10);

  let trialDurationLabel = '1 mois';
  let trialEnd: Date;
  let trialMaxRenewal: Date;
  let renewalNoticeDays = 8;

  switch (input.trialCategory) {
    case 'JOURNALIER':
      trialDurationLabel = '8 jours';
      trialEnd = addDays(start, 8);
      trialMaxRenewal = addDays(start, 16);
      renewalNoticeDays = 2;
      break;
    case 'MENSUEL_OUVRIER':
      trialDurationLabel = '1 mois';
      trialEnd = addMonths(start, 1);
      trialMaxRenewal = addMonths(start, 2);
      renewalNoticeDays = 8;
      break;
    case 'AGENT_MAITRISE':
      trialDurationLabel = '2 mois';
      trialEnd = addMonths(start, 2);
      trialMaxRenewal = addMonths(start, 4);
      renewalNoticeDays = 15;
      break;
    case 'CADRE':
      trialDurationLabel = '3 mois';
      trialEnd = addMonths(start, 3);
      trialMaxRenewal = addMonths(start, 6);
      renewalNoticeDays = 15;
      break;
    case 'CADRE_SUPERIEUR':
      trialDurationLabel = '6 mois';
      trialEnd = addMonths(start, 6);
      trialMaxRenewal = addMonths(start, 12);
      renewalNoticeDays = 15;
      break;
  }

  const renewalDeadline = new Date(trialEnd.getTime());
  renewalDeadline.setDate(renewalDeadline.getDate() - renewalNoticeDays);

  const noticeDurationMonths = getLegalNoticeMonthsCI(input.noticeCategory, Math.max(0, input.seniorityYears));
  const noticeEnd = addMonths(noticeStart, noticeDurationMonths);

  return {
    trialDurationLabel,
    trialEndDate: formatDateFr(trialEnd),
    trialMaxWithRenewalEndDate: formatDateFr(trialMaxRenewal),
    renewalNoticeDeadline: `${formatDateFr(renewalDeadline)} (${renewalNoticeDays} j avant terme)`,
    noticeDurationMonths,
    noticeEndDate: formatDateFr(noticeEnd),
    jobSearchDaysPerWeek: 2,
  };
}

// ============================================================================
// 5. DIAGNOSTIC CONFORMITÉ RH & AUDIT SOCIAL EXPRESS
// ============================================================================

export interface ComplianceQuestion {
  id: string;
  pillar: 'Contrats & Embauche' | 'Paie & CNPS' | 'Représentation & Discipline' | 'Santé & Ruptures';
  question: string;
  legalRef: string;
  articleRoute: string;
  riskSummary: string;
  weight: number;
}

export const COMPLIANCE_AUDIT_QUESTIONS: ComplianceQuestion[] = [
  {
    id: 'q1',
    pillar: 'Contrats & Embauche',
    question: 'Tous les CDD et contrats comportant une période d’essai sont-ils formalisés par écrit avant prise de poste ?',
    legalRef: 'Art. 14.5 & 15.2 Code du travail',
    articleRoute: '/codes/code-du-travail/articles/ct-art-14-1',
    riskSummary: 'Requalification automatique en CDI sans période d’essai en cas de litige.',
    weight: 10,
  },
  {
    id: 'q2',
    pillar: 'Contrats & Embauche',
    question: 'La durée cumulée de vos CDD à terme précis (renouvellements compris) respecte-t-elle strictement le plafond de 2 ans ?',
    legalRef: 'Art. 15.4 Code du travail',
    articleRoute: '/codes/code-du-travail/articles/ct-art-15-4',
    riskSummary: 'Requalification de plein droit en CDI avec rappel d’indemnités de rupture.',
    weight: 10,
  },
  {
    id: 'q3',
    pillar: 'Contrats & Embauche',
    question: 'Tenez-vous à jour un Registre d’employeur (3 fascicules) tenu à la disposition de l’Inspecteur du travail ?',
    legalRef: 'Art. 93.2 Code du travail',
    articleRoute: '/codes/code-du-travail',
    riskSummary: 'Contravention et mise en demeure lors d’un contrôle de l’Inspection du travail.',
    weight: 7,
  },
  {
    id: 'q4',
    pillar: 'Paie & CNPS',
    question: 'Chaque salarié est-il immatriculé et déclaré à l’IPS-CNPS dès le premier jour d’embauche (y compris en période d’essai) ?',
    legalRef: 'Art. 5 & 23 Code de prévoyance sociale',
    articleRoute: '/codes/code-de-prevoyance-sociale/articles/cps-art-23',
    riskSummary: 'Majorations de retard CNPS, redressement rétroactif et prise en charge intégrale en cas d’accident du travail.',
    weight: 12,
  },
  {
    id: 'q5',
    pillar: 'Paie & CNPS',
    question: 'Le salaire de base respecte-t-il le SMIG (75 000 FCFA) et les minima catégoriels de votre branche / CCI 1977 ?',
    legalRef: 'Art. 31.6 CT · Décret SMIG 2023',
    articleRoute: '/thematiques/salaire-minimum-smig',
    riskSummary: 'Rappel de salaires sur 2 ans, redressement CNPS/ITS et dommages-intérêts.',
    weight: 10,
  },
  {
    id: 'q6',
    pillar: 'Paie & CNPS',
    question: 'Vos bulletins de paie appliquent-ils le nouveau barème ITS 2024 (Ordonnance 2023-719) et le plafond CNPS de 3 375 000 FCFA ?',
    legalRef: 'Ordonnance n° 2023-719 · CNPS',
    articleRoute: '/thematiques/cotisations-sociales-cnps',
    riskSummary: 'Écarts de retenues fiscales/sociales et pénalités lors des contrôles DGI / CNPS.',
    weight: 9,
  },
  {
    id: 'q7',
    pillar: 'Représentation & Discipline',
    question: 'Si vous employez plus de 10 salariés, disposez-vous d’un Règlement intérieur visé par l’Inspecteur du travail et affiché ?',
    legalRef: 'Art. 16.1 Code du travail',
    articleRoute: '/codes/code-du-travail',
    riskSummary: 'Inopposabilité des sanctions disciplinaires devant le tribunal du travail.',
    weight: 8,
  },
  {
    id: 'q8',
    pillar: 'Représentation & Discipline',
    question: 'Avez-vous organisé l’élection des Délégués du personnel (à partir de 11 salariés) et du CSST (à partir de 50 salariés) ?',
    legalRef: 'Art. 61.1 & 42.1 Code du travail',
    articleRoute: '/thematiques/representation-personnel-syndicats',
    riskSummary: 'Délit d’entrave et nullité des procédures de licenciement collectif.',
    weight: 8,
  },
  {
    id: 'q9',
    pillar: 'Représentation & Discipline',
    question: 'Toute sanction disciplinaire est-elle précédée d’une demande d’explications écrite et notifiée dans les délais légaux ?',
    legalRef: 'Art. 17.2 à 17.5 Code du travail',
    articleRoute: '/ressources/differentes-fautes-droit-travail',
    riskSummary: 'Annulation de la sanction et qualification en licenciement abusif (3 à 20 mois de salaire).',
    weight: 8,
  },
  {
    id: 'q10',
    pillar: 'Santé & Ruptures',
    question: 'Les visites médicales d’embauche et annuelles sont-elles assurées via un service médical du travail agréé ?',
    legalRef: 'Art. 43.1 Code du travail',
    articleRoute: '/codes/code-du-travail',
    riskSummary: 'Engagement de la responsabilité civile de l’employeur en cas d’inaptitude ou maladie professionnelle.',
    weight: 6,
  },
  {
    id: 'q11',
    pillar: 'Santé & Ruptures',
    question: 'En cas de licenciement économique, consultez-vous les délégués et informez-vous l’Inspection du travail 15 jours ouvrables avant ?',
    legalRef: 'Art. 18.9 à 18.13 Code du travail',
    articleRoute: '/thematiques/licenciement-motif-economique',
    riskSummary: 'Licenciement jugé abusif de plein droit pour vice de procédure substantiel.',
    weight: 6,
  },
  {
    id: 'q12',
    pillar: 'Santé & Ruptures',
    question: 'Remettez-vous systématiquement le certificat de travail et le relevé nominatif de salaire à la fin de chaque contrat ?',
    legalRef: 'Art. 18.18 Code du travail',
    articleRoute: '/codes/code-du-travail',
    riskSummary: 'Condamnation quasi-systématique à des dommages-intérêts pour remise tardive.',
    weight: 6,
  },
];

export type AuditAnswer = 'OUI' | 'PARTIEL' | 'NON';

export interface ComplianceAuditResult {
  score: number;
  level: 'CONFORME' | 'VIGILANCE' | 'CRITIQUE';
  levelLabel: string;
  pillarScores: Record<string, { score: number; max: number }>;
  priorityActions: ComplianceQuestion[];
}

export function evaluateComplianceAudit(answers: Record<string, AuditAnswer>): ComplianceAuditResult {
  let earned = 0;
  let max = 0;
  const pillarScores: Record<string, { score: number; max: number }> = {};
  const priorityActions: ComplianceQuestion[] = [];

  for (const q of COMPLIANCE_AUDIT_QUESTIONS) {
    max += q.weight;
    if (!pillarScores[q.pillar]) {
      pillarScores[q.pillar] = { score: 0, max: 0 };
    }
    pillarScores[q.pillar].max += q.weight;

    const ans = answers[q.id] || 'PARTIEL';
    if (ans === 'OUI') {
      earned += q.weight;
      pillarScores[q.pillar].score += q.weight;
    } else if (ans === 'PARTIEL') {
      earned += q.weight * 0.45;
      pillarScores[q.pillar].score += q.weight * 0.45;
      priorityActions.push(q);
    } else {
      priorityActions.push(q);
    }
  }

  const score = max > 0 ? Math.round((earned / max) * 100) : 0;
  let level: ComplianceAuditResult['level'] = 'VIGILANCE';
  let levelLabel = 'Vigilance requise — corrections ciblées recommandées';
  if (score >= 82) {
    level = 'CONFORME';
    levelLabel = 'Maîtrise solide des obligations sociales';
  } else if (score < 55) {
    level = 'CRITIQUE';
    levelLabel = 'Exposition élevée aux redressements CNPS & contentieux';
  }

  priorityActions.sort((a, b) => {
    const aIsNo = answers[a.id] === 'NON' ? 1 : 0;
    const bIsNo = answers[b.id] === 'NON' ? 1 : 0;
    if (aIsNo !== bIsNo) return bIsNo - aIsNo;
    return b.weight - a.weight;
  });

  return { score, level, levelLabel, pillarScores, priorityActions };
}

// ============================================================================
// 6. GÉNÉRATEUR D'ACTES & CONTRATS RH CONFORMES AU DROIT IVOIRIEN
// ============================================================================

export type LegalActType = 'CDI' | 'CDD' | 'AVERTISSEMENT' | 'CERTIFICAT_TRAVAIL';

export interface LegalActInput {
  actType: LegalActType;
  companyName: string;
  companyAddress: string;
  companyCnpsNumber: string;
  employerRep: string;
  employeeFullName: string;
  employeeJobTitle: string;
  employeeCategory: string;
  monthlyGrossSalary: number;
  startDate: string;
  endDate: string; // Pour CDD ou Certificat
  trialPeriodLabel: string;
  disciplinaryReason: string;
}

export function generateLegalDocumentText(
  input: LegalActInput,
  rates?: HrRatesOverride
): {
  title: string;
  legalBasis: string;
  warnings: string[];
  content: string;
} {
  const smig = rates?.smig ?? CI_CONSTANTS.SMIG;
  const company = input.companyName.trim() || '[RAISON SOCIALE DE L’EMPLOYEUR]';
  const address = input.companyAddress.trim() || 'Abidjan, République de Côte d’Ivoire';
  const cnps = input.companyCnpsNumber.trim() || '[N° EMPLOYEUR IPS-CNPS]';
  const rep = input.employerRep.trim() || '[NOM DU REPRÉSENTANT LÉGAL]';
  const employee = input.employeeFullName.trim() || '[NOM ET PRÉNOMS DU SALARIÉ]';
  const job = input.employeeJobTitle.trim() || '[INTITULÉ DU POSTE]';
  const cat = input.employeeCategory.trim() || 'Cadre — Catégorie 2A';
  const salary = formatFCFA(input.monthlyGrossSalary || 350000);
  const startFr = input.startDate
    ? formatDateFr(new Date(`${input.startDate}T12:00:00`))
    : formatDateFr(new Date());
  const endFr = input.endDate
    ? formatDateFr(new Date(`${input.endDate}T12:00:00`))
    : '[DATE DE FIN]';
  const todayFr = formatDateFr(new Date());
  const warnings: string[] = [];

  if (input.monthlyGrossSalary > 0 && input.monthlyGrossSalary < smig) {
    warnings.push(`Alerte SMIG : la rémunération saisie est inférieure au SMIG légal de ${formatFCFA(smig)}.`);
  }

  if (input.actType === 'CDI') {
    return {
      title: `Contrat de travail à durée indéterminée — ${employee}`,
      legalBasis: 'Loi n° 2015-532 du 20 juillet 2015 portant Code du travail · CCI 1977',
      warnings,
      content: `CONTRAT DE TRAVAIL À DURÉE INDÉTERMINÉE (CDI)
(Soumis à la Loi n° 2015-532 portant Code du travail de Côte d'Ivoire et à la Convention Collective Interprofessionnelle du 19 juillet 1977)

ENTRE LES SOUSSIGNÉS :

1. La société ${company}, domiciliée à ${address}, immatriculée à l'IPS-CNPS sous le numéro ${cnps}, représentée par ${rep}, dûment habilité(e) aux fins des présentes,
Ci-après dénommée « L'EMPLOYEUR », d'une part,

ET :

2. M./Mme ${employee}, demeurant à Abidjan,
Ci-après dénommé(e) « LE SALARIÉ », d'autre part.

IL A ÉTÉ CONVENU ET ARRÊTÉ CE QUI SUIT :

ARTICLE 1 — ENGAGEMENT ET QUALIFICATION
L'Employeur engage le Salarié, qui accepte, en qualité de ${job}, classé(e) dans la catégorie professionnelle : ${cat}.

ARTICLE 2 — NATURE ET PRISE D'EFFET DU CONTRAT
Le présent contrat est conclu pour une durée indéterminée à compter du ${startFr}.

ARTICLE 3 — PÉRIODE D'ESSAI (Art. 14.5 du Code du travail)
L'engagement est soumis à une période d'essai de ${input.trialPeriodLabel || '3 mois'}, renouvelable une seule fois par écrit dans les conditions fixées par le Décret n° 96-195. Durant cette période, chacune des parties peut rompre le contrat sans préavis ni indemnité.

ARTICLE 4 — DURÉE DU TRAVAIL ET LIEU D'EXÉCUTION
La durée hebdomadaire de travail est fixée à quarante (40) heures conformément à l'article 21.2 du Code du travail. Le lieu d'exécution principal est fixé à ${address}.

ARTICLE 5 — RÉMUNÉRATION ET PRÉVOYANCE SOCIALE
En contrepartie de ses services, le Salarié percevra une rémunération brute mensuelle de ${salary}, payable au plus tard huit (8) jours après la fin du mois travaillé (Art. 32.3 CT), complétée de l'indemnité légale de transport. L'Employeur procédera à l'affiliation du Salarié auprès de l'IPS-CNPS et de la CMU dès sa prise de fonction.

ARTICLE 6 — CONGÉS PAYÉS
Le Salarié bénéficie d'un droit aux congés payés acquis à raison de 2,2 jours ouvrables par mois de service effectif conformément à l'article 25.1 du Code du travail.

ARTICLE 7 — RUPTURE ET RÈGLEMENT DES DIFFÉRENDS
Toute rupture du présent contrat est régie par les dispositions des articles 18.1 et suivants du Code du travail ainsi que par les délais de préavis prévus par la CCI 1977. En cas de différend, les parties s'efforceront de trouver une solution amiable préalablement à la saisine de l'Inspecteur du travail ou du Tribunal du travail territorialement compétent.

Fait en deux (2) exemplaires originaux à Abidjan, le ${todayFr}.

Pour l'Employeur (${rep})                          Le Salarié (${employee})
(Signature précédée de « Lu et approuvé »)          (Signature précédée de « Lu et approuvé »)`,
    };
  }

  if (input.actType === 'CDD') {
    if (input.startDate && input.endDate) {
      const startMs = new Date(`${input.startDate}T12:00:00`).getTime();
      const endMs = new Date(`${input.endDate}T12:00:00`).getTime();
      const diffMonths = (endMs - startMs) / (1000 * 60 * 60 * 24 * 30.44);
      if (diffMonths > 24) {
        warnings.push(
          'Alerte Art. 15.4 Code du travail : la durée saisie dépasse le plafond légal de 24 mois pour un CDD à terme précis (risque de requalification automatique en CDI).'
        );
      } else if (diffMonths <= 0) {
        warnings.push('La date de fin du CDD doit être postérieure à la date de prise d’effet.');
      }
    }

    return {
      title: `Contrat de travail à durée déterminée (CDD) — ${employee}`,
      legalBasis: 'Art. 15.1 à 15.9 Loi n° 2015-532 portant Code du travail',
      warnings,
      content: `CONTRAT DE TRAVAIL À DURÉE DÉTERMINÉE À TERME PRÉCIS (CDD)
(Conformément aux articles 15.1 à 15.9 de la Loi n° 2015-532 portant Code du travail de Côte d'Ivoire)

ENTRE LES SOUSSIGNÉS :

1. La société ${company}, sise à ${address}, n° employeur IPS-CNPS ${cnps}, représentée par ${rep},
Ci-après dénommée « L'EMPLOYEUR »,

ET :

2. M./Mme ${employee},
Ci-après dénommé(e) « LE SALARIÉ ».

IL A ÉTÉ CONVENU CE QUI SUIT :

ARTICLE 1 — OBJET ET QUALIFICATION
Le Salarié est engagé en qualité de ${job} (Catégorie : ${cat}) dans le cadre d'un contrat à durée déterminée à terme précis.

ARTICLE 2 — DURÉE DU CONTRAT (Art. 15.4 du Code du travail)
Le présent contrat prend effet le ${startFr} et prendra fin de plein droit le ${endFr}. Conformément à l'article 15.4 du Code du travail, sa durée totale, renouvellements compris, ne peut excéder deux (2) ans.

ARTICLE 3 — PÉRIODE D'ESSAI
Le contrat comporte une période d'essai de ${input.trialPeriodLabel || '1 mois'}, conformément aux plafonds légaux en vigueur.

ARTICLE 4 — RÉMUNÉRATION ET PROTECTION SOCIALE
Le Salarié percevra un salaire mensuel brut de ${salary}, soumis aux cotisations IPS-CNPS, CMU et retenues fiscales ITS conformément à la législation ivoirienne.

ARTICLE 5 — FIN DE CONTRAT ET INDEMNITÉ DE FIN DE CONTRAT (Art. 15.8 CT)
Le contrat cesse de plein droit à l'échéance du terme fixé à l'article 2. Lorsque les relations contractuelles ne se poursuivent pas en CDI, le Salarié perçoit une indemnité de fin de contrat égale à 3 % de la somme des salaires bruts perçus pendant la durée du contrat (hors cas d'exclusion légaux).

Fait en deux (2) exemplaires originaux à Abidjan, le ${todayFr}.

Pour l'Employeur (${rep})                          Le Salarié (${employee})`,
    };
  }

  if (input.actType === 'AVERTISSEMENT') {
    const motif =
      input.disciplinaryReason.trim() ||
      'absences injustifiées répétées et non-respect des consignes de service constatés durant le mois en cours';
    return {
      title: `Lettre d’avertissement disciplinaire — ${employee}`,
      legalBasis: 'Art. 17.2 à 17.5 Code du travail · Règlement intérieur',
      warnings,
      content: `${company}
${address}
N° IPS-CNPS : ${cnps}

Abidjan, le ${todayFr}

À l'attention de M./Mme ${employee}
Poste : ${job}

Objet : Notification d'avertissement écrit (Art. 17.2 du Code du travail)
Mode de remise : Lettre remise en main propre contre décharge

Madame / Monsieur,

Suite à notre demande d'explications écrites et après examen attentif des éléments que vous nous avez fournis, nous avons le regret de constater la persistance des faits suivants :
${motif}.

Ces manquements portent atteinte au bon fonctionnement du service et contreviennent aux obligations découlant de votre contrat de travail et du règlement intérieur de l'entreprise.

En conséquence, et conformément aux dispositions des articles 17.2 et suivants du Code du travail de Côte d'Ivoire, nous nous voyons contraints de vous notifier par la présente un AVERTISSEMENT ÉCRIT qui sera versé à votre dossier personnel.

Nous vous invitons fermement à redresser votre comportement sans délai. À défaut, tout nouveau manquement de nature similaire nous conduirait à envisager une sanction disciplinaire plus sévère, pouvant aller jusqu'au licenciement.

Veuillez agréer, Madame / Monsieur, l'expression de nos salutations distinguées.

Pour ${company}                                     Reçu en main propre le : ____ / ____ / 202__
${rep}                                              Signature du salarié (${employee})`,
    };
  }

  // CERTIFICAT_TRAVAIL
  return {
    title: `Certificat de travail — ${employee}`,
    legalBasis: 'Art. 18.18 Loi n° 2015-532 portant Code du travail',
    warnings,
    content: `${company}
${address}
N° Employeur IPS-CNPS : ${cnps}

CERTIFICAT DE TRAVAIL
(Délivré en application de l'article 18.18 du Code du travail de Côte d'Ivoire)

Je soussigné(e), ${rep}, agissant en qualité de représentant légal de la société ${company}, sise à ${address}, certifie par la présente que :

M./Mme ${employee}

a été employé(e) au sein de notre entreprise du ${startFr} au ${endFr}, en qualité de ${job}, classé(e) à la catégorie professionnelle : ${cat}.

M./Mme ${employee} nous quitte ce jour libre de tout engagement envers notre société.

En foi de quoi, le présent certificat de travail est délivré à l'intéressé(e) pour servir et valoir ce que de droit.

Fait à Abidjan, le ${todayFr}.

Pour la société ${company}
${rep}
(Cachet et signature de l'Employeur)`,
  };
}

export function downloadWordAct(filename: string, title: string, content: string): void {
  const escaped = content
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/\n/g, '<br/>');

  const html = `<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="utf-8" />
<title>${title}</title>
<style>
  body { font-family: "Calibri", "Arial", sans-serif; font-size: 11pt; line-height: 1.55; color: #111729; margin: 2.2cm; }
  .footer-note { margin-top: 32px; padding-top: 10px; border-top: 1px solid #d1d5db; font-size: 8.5pt; color: #64748b; }
</style>
</head>
<body>
  <div>${escaped}</div>
  <div class="footer-note">Document généré via Socialeg — Droit social de Côte d'Ivoire (Loi n° 2015-532 &amp; CCI 1977). Vérifiez l'adéquation avec votre convention de branche avant signature.</div>
</body>
</html>`;

  const blob = new Blob(['\ufeff', html], { type: 'application/msword;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${filename}.doc`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
