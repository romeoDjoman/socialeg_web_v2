import React, { useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  Check,
  CheckCircle2,
  Copy,
  Crown,
  Download,
  Printer,
  RotateCcw,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { EditorialMediaKey } from '../lib/editorialMedia';
import { isSafeMediaUrl } from '../data/cmsDefaults';
import type { HrRatesOverride } from '../types/legal';
import {
  AccidentRiskRate,
  AuditAnswer,
  BUSINESS_TOOLS_CATALOG,
  BusinessToolSlug,
  CI_CONSTANTS,
  COMPLIANCE_AUDIT_QUESTIONS,
  EmployeeCategoryCI,
  LegalActType,
  TerminationReasonCI,
  TrialCategoryCI,
  calculateLeaveAndSeniority,
  calculatePayrollCI,
  calculateSeverancePackage,
  calculateTrialAndNoticeDeadlines,
  downloadWordAct,
  evaluateComplianceAudit,
  formatFCFA,
  formatNumber,
  generateLegalDocumentText,
} from '../lib/hrCalculators';

const VALID_SLUGS = new Set<BusinessToolSlug>(BUSINESS_TOOLS_CATALOG.map((t) => t.slug));

const USE_CASES = [
  {
    index: '01',
    profile: 'DRH & Gestionnaires de paie',
    headline: 'Sécurisez chaque rupture et chaque bulletin de paie',
    detail:
      'Vérifiez instantanément le barème d’indemnité de licenciement, les retenues ITS 2024 et les cotisations IPS-CNPS avant édition définitive.',
    metric: 'Gain moyen : 45 min par dossier de sortie',
  },
  {
    index: '02',
    profile: 'Dirigeants PME / PMI & DAF',
    headline: 'Budgétisez vos embauches et prévenez les redressements',
    detail:
      'Calculez le coût réel employeur avant de formuler une offre et détectez vos écarts de conformité avant un contrôle de l’Inspection du travail.',
    metric: '12 points de contrôle légaux vérifiés en 3 min',
  },
  {
    index: '03',
    profile: 'Juristes d’entreprise & Cabinets',
    headline: 'Produisez des actes sourcés et prêts à signer',
    detail:
      'Générez des contrats CDI/CDD, lettres disciplinaires et certificats de travail directement appuyés sur les articles en vigueur du Code du travail 2015.',
    metric: 'Export Word (.doc) et fiche PDF structurée',
  },
];

const FAQ_ITEMS = [
  {
    q: 'Les calculs de paie intègrent-ils la réforme de l’ITS 2024 en Côte d’Ivoire ?',
    a: 'Oui. Le simulateur applique le barème progressif à 6 tranches issu de l’Ordonnance n° 2023-719 (exonération jusqu’à 75 000 FCFA, puis 16 %, 21 %, 24 %, 28 % et 32 %), la Réduction d’Impôt pour Charges de Famille (RICF de 1 à 5 parts), le plafond CNPS retraite de 3 375 000 FCFA (45 × SMIG) ainsi que la CMU et le FDFP.',
  },
  {
    q: 'Quelle est la base juridique du simulateur d’indemnité de licenciement ?',
    a: 'Le calcul repose sur l’article 18.16 du Code du travail (Loi n° 2015-532) et les articles 34, 39 et 53 de la Convention Collective Interprofessionnelle du 19 juillet 1977 : 30 % du salaire global mensuel moyen par an de 1 à 5 ans, 35 % de 6 à 10 ans, et 40 % au-delà de 10 ans, plus préavis, congés acquis et prorata de gratification.',
  },
  {
    q: 'Les résultats ont-ils une valeur officielle pour mon entreprise ?',
    a: 'Les simulateurs fournissent des chiffrages rigoureux fondés sur le droit commun ivoirien (Code du travail & CCI 1977). Si votre entreprise relève d’une convention sectorielle plus favorable (banques, pétrole, mines, BTP), vous pouvez ajuster librement le salaire de référence ou le taux de gratification.',
  },
];

export function BusinessToolsPage() {
  const { toolSlug } = useParams<{ toolSlug?: string }>();
  const navigate = useNavigate();
  const { hasProAccess, siteSettings, hrTools, hrRates, editorialMedia } = useApp();

  const liveTools = useMemo(() => {
    const active = hrTools.filter((t) => t.isActive !== false);
    if (active.length > 0) return active;
    return BUSINESS_TOOLS_CATALOG.map((t, i) => ({
      slug: t.slug,
      indexCode: t.index,
      title: t.title,
      shortTitle: t.shortTitle,
      tagline: t.tagline,
      benefit: t.benefit,
      legalRef: t.legalRef,
      ctaLabel: t.ctaLabel,
      audience: t.audience,
      mediaKey: t.mediaKey,
      imageUrl: null,
      isActive: true,
      sortOrder: i + 1,
    }));
  }, [hrTools]);

  const activeSlug: BusinessToolSlug =
    toolSlug && VALID_SLUGS.has(toolSlug as BusinessToolSlug)
      ? (toolSlug as BusinessToolSlug)
      : ((liveTools[0]?.slug as BusinessToolSlug) || 'licenciement');

  const activeMeta = liveTools.find((t) => t.slug === activeSlug) || liveTools[0];
  const activeImageSrc =
    isSafeMediaUrl(activeMeta.imageUrl) ||
    editorialMedia[(activeMeta.mediaKey as EditorialMediaKey) || 'outilsSimulateur'] ||
    editorialMedia.outilsSimulateur;

  const pageTitle =
    siteSettings.tools_page_title?.trim() ||
    'Automatisez vos calculs RH et sécurisez chaque décision sociale';
  const pageSubtitle =
    siteSettings.tools_page_subtitle?.trim() ||
    'Six outils métier conçus pour les DRH, DAF, dirigeants de PME et juristes en Côte d’Ivoire : indemnités de licenciement, paie Brut/Net ITS 2024 & CNPS, congés payés, générateur de contrats et audit de conformité.';

  const handleSelectTool = (slug: BusinessToolSlug) => {
    navigate(`/outils/${slug}`);
  };

  return (
    <div className="page-transition-enter">
      {/* Executive Product Marketing Hero — Built for Direct Campaign Landing */}
      <section className="bg-surface-secondary border-b border-border-subtle no-print">
        <div className="max-w-[1160px] mx-auto px-4 sm:px-6 py-9 sm:py-11">
          <nav aria-label="Fil d'Ariane" className="text-xs text-muted-foreground mb-4 flex items-center gap-2">
            <Link to="/" className="hover:text-brand-blue hover:underline">
              Accueil
            </Link>
            <span aria-hidden="true">/</span>
            <span className="text-foreground font-medium">Outils métier &amp; Simulateurs RH</span>
          </nav>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-center">
            <div className="lg:col-span-8">
              <p className="text-xs font-medium text-brand-blue">
                Suite opérationnelle · Droit social &amp; Paie de Côte d’Ivoire
              </p>
              <h1 className="font-serif text-3xl sm:text-[40px] leading-[1.12] font-semibold text-foreground mt-1.5 [text-wrap:balance]">
                {pageTitle}
              </h1>
              <p className="text-sm sm:text-base text-muted-foreground mt-3 max-w-2xl leading-relaxed">
                {pageSubtitle}
              </p>
              <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                <span className="text-foreground font-medium">Barèmes intégrés :</span>
                <span>Code du travail 2015</span>
                <span aria-hidden="true">·</span>
                <span>SMIG {formatFCFA(hrRates.smig)}</span>
                <span aria-hidden="true">·</span>
                <span>Réforme ITS 2024</span>
                <span aria-hidden="true">·</span>
                <span>Plafond CNPS {formatFCFA(hrRates.cnpsRetraitePlafond)}</span>
              </div>
            </div>

            <div className="lg:col-span-4">
              <div className="bg-surface border border-border-subtle rounded-xl p-4 flex items-center gap-4">
                <img
                  src={activeImageSrc}
                  alt={activeMeta.title}
                  referrerPolicy="no-referrer"
                  className="w-20 h-20 rounded-lg object-cover shrink-0 border border-border-subtle"
                />
                <div className="min-w-0">
                  <p className="text-[11px] font-mono text-brand-blue font-semibold">
                    Outil actif · {activeMeta.indexCode}/{String(liveTools.length).padStart(2, '0')}
                  </p>
                  <p className="font-serif text-sm font-semibold text-foreground leading-snug mt-0.5">
                    {activeMeta.shortTitle}
                  </p>
                  <p className="text-xs text-muted-foreground mt-1 line-clamp-2">
                    {activeMeta.legalRef}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Segmented Tool Selector Bar (Single-Line Tabs with Horizontal Scroll on Small Screens) */}
          <div
            role="tablist"
            aria-label="Sélectionner un outil métier"
            className="mt-7 flex items-center gap-1.5 overflow-x-auto pb-1"
          >
            {liveTools.map((tool) => {
              const isSelected = tool.slug === activeSlug;
              return (
                <button
                  key={tool.slug}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => handleSelectTool(tool.slug as BusinessToolSlug)}
                  className={`px-3.5 py-2 text-xs sm:text-sm rounded-lg whitespace-nowrap shrink-0 cursor-pointer transition-colors border ${
                    isSelected
                      ? 'bg-primary text-white border-primary font-semibold'
                      : 'bg-surface text-foreground border-border-subtle hover:bg-surface-hover font-medium'
                  }`}
                >
                  <span className={`font-mono mr-1.5 text-[11px] ${isSelected ? 'text-[#E9A23B]' : 'text-muted-foreground'}`}>
                    {tool.indexCode}
                  </span>
                  {tool.shortTitle}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Active Business Tool Workspace */}
      <section className="max-w-[1160px] mx-auto px-4 sm:px-6 py-8 sm:py-10">
        <div className="pb-5 mb-6 border-b border-border-subtle flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <p className="text-xs font-mono text-brand-blue">
              Outil {activeMeta.indexCode} · {activeMeta.legalRef}
            </p>
            <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-foreground mt-1">
              {activeMeta.title}
            </h2>
            <p className="text-sm text-muted-foreground mt-1 max-w-2xl">
              {activeMeta.tagline}
            </p>
          </div>
          <div className="text-xs text-muted-foreground shrink-0">
            Public : <span className="text-foreground font-medium">{activeMeta.audience}</span>
          </div>
        </div>

        {activeSlug === 'licenciement' && (
          <SeveranceSimulatorWorkspace hasProAccess={hasProAccess} hrRates={hrRates} />
        )}
        {activeSlug === 'paie-cnps' && (
          <PayrollSimulatorWorkspace hasProAccess={hasProAccess} hrRates={hrRates} />
        )}
        {activeSlug === 'conges-anciennete' && (
          <LeaveSeniorityWorkspace hasProAccess={hasProAccess} hrRates={hrRates} />
        )}
        {activeSlug === 'generateur-actes' && (
          <LegalActGeneratorWorkspace hasProAccess={hasProAccess} hrRates={hrRates} />
        )}
        {activeSlug === 'audit-conformite' && <ComplianceAuditWorkspace hasProAccess={hasProAccess} />}
        {activeSlug === 'delais-procedures' && <DeadlinesCalculatorWorkspace />}
      </section>

      {/* B2B Use Cases & Proof Section (Campaign Conversion Layer) */}
      <section className="bg-surface-secondary/50 border-y border-border-subtle no-print">
        <div className="max-w-[1160px] mx-auto px-4 sm:px-6 py-12">
          <div className="pb-5 border-b border-border-subtle flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div>
              <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-foreground">
                Conçu pour la pratique réelle en entreprise
              </h2>
              <p className="text-sm text-muted-foreground mt-1 max-w-2xl">
                Chaque outil traduit directement le Code du travail ivoirien et la CCI 1977 en résultats chiffrés exploitables par votre direction.
              </p>
            </div>
            <Link
              to="/abonnements"
              className="g-btn-primary inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-medium hover:no-underline whitespace-nowrap shrink-0"
            >
              <Crown className="w-4 h-4 text-[#E9A23B]" aria-hidden="true" />
              <span>Passer à Socialeg Pro</span>
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-px bg-border-subtle border-b border-border-subtle">
            {USE_CASES.map((item) => (
              <div key={item.index} className="bg-surface p-6 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between text-xs text-muted-foreground">
                    <span className="font-mono font-semibold text-brand-blue">{item.index}</span>
                    <span>{item.profile}</span>
                  </div>
                  <h3 className="font-serif text-lg font-semibold text-foreground mt-2.5 leading-snug">
                    {item.headline}
                  </h3>
                  <p className="text-sm text-muted-foreground mt-2 leading-relaxed">
                    {item.detail}
                  </p>
                </div>
                <p className="mt-4 pt-3 border-t border-border-subtle text-xs font-medium text-status-success">
                  {item.metric}
                </p>
              </div>
            ))}
          </div>

          {/* FAQ Conformity Block */}
          <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-4">
              <h3 className="font-serif text-xl font-semibold text-foreground">
                Questions fréquentes sur les barèmes
              </h3>
              <p className="text-sm text-muted-foreground mt-2 leading-relaxed">
                Transparence méthodologique sur les textes législatifs et réglementaires de Côte d’Ivoire appliqués dans nos calculs.
              </p>
              <div className="mt-4">
                <Link
                  to="/corpus"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-blue hover:underline"
                >
                  <span>Consulter le corpus juridique officiel</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </Link>
              </div>
            </div>
            <div className="lg:col-span-8 divide-y divide-border-subtle border-t border-b border-border-subtle bg-surface px-5 sm:px-6">
              {FAQ_ITEMS.map((item) => (
                <div key={item.q} className="py-4">
                  <h4 className="text-sm font-semibold text-foreground">{item.q}</h4>
                  <p className="text-xs sm:text-sm text-muted-foreground mt-1.5 leading-relaxed">
                    {item.a}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

// ============================================================================
// SHARED ACTION TOOLBAR (Copy / Print / Pro CTA)
// ============================================================================

function ToolResultActions({
  summaryText,
  hasProAccess,
  proHint,
}: {
  summaryText: string;
  hasProAccess: boolean;
  proHint: string;
}) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(summaryText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="mt-5 pt-4 border-t border-border-subtle space-y-3 no-print">
      <div className="flex flex-wrap items-center gap-2.5">
        <button
          type="button"
          onClick={handleCopy}
          className="g-btn-tonal inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold cursor-pointer whitespace-nowrap"
        >
          {copied ? <Check className="w-3.5 h-3.5 text-status-success" /> : <Copy className="w-3.5 h-3.5" />}
          <span>{copied ? 'Récapitulatif copié' : 'Copier le récapitulatif'}</span>
        </button>

        <button
          type="button"
          onClick={() => window.print()}
          className="g-btn-primary inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold cursor-pointer whitespace-nowrap"
        >
          <Printer className="w-3.5 h-3.5" />
          <span>Imprimer / PDF</span>
        </button>
      </div>

      {!hasProAccess && (
        <div className="p-3.5 rounded-xl bg-surface-secondary border border-border-subtle flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="text-xs text-muted-foreground leading-relaxed">
            <strong className="text-foreground font-semibold">Socialeg Pro : </strong>
            {proHint}
          </div>
          <Link
            to="/abonnements"
            className="text-xs font-semibold text-brand-blue hover:underline whitespace-nowrap shrink-0"
          >
            Voir les offres →
          </Link>
        </div>
      )}
    </div>
  );
}

// ============================================================================
// 1. WORKSPACE LICENCIEMENT & SOLDE DE TOUT COMPTE
// ============================================================================

function SeveranceSimulatorWorkspace({
  hasProAccess,
  hrRates,
}: {
  hasProAccess: boolean;
  hrRates: Required<HrRatesOverride>;
}) {
  const [monthlyGrossSalary, setMonthlyGrossSalary] = useState(550000);
  const [categoryMinimumSalary, setCategoryMinimumSalary] = useState(320000);
  const [yearsOfService, setYearsOfService] = useState(7);
  const [monthsOfService, setMonthsOfService] = useState(4);
  const [category, setCategory] = useState<EmployeeCategoryCI>('CADRE');
  const [reason, setReason] = useState<TerminationReasonCI>('INDIVIDUEL');
  const [noticeWorked, setNoticeWorked] = useState(false);
  const [unusedLeaveDays, setUnusedLeaveDays] = useState(18);
  const [monthsWorkedInYear, setMonthsWorkedInYear] = useState(8);
  const [gratificationRatePercent, setGratificationRatePercent] = useState(75);

  const result = useMemo(
    () =>
      calculateSeverancePackage(
        {
          monthlyGrossSalary,
          categoryMinimumSalary,
          yearsOfService,
          monthsOfService,
          category,
          reason,
          noticeWorked,
          unusedLeaveDays,
          monthsWorkedInYear,
          gratificationRatePercent,
        },
        hrRates
      ),
    [
      monthlyGrossSalary,
      categoryMinimumSalary,
      yearsOfService,
      monthsOfService,
      category,
      reason,
      noticeWorked,
      unusedLeaveDays,
      monthsWorkedInYear,
      gratificationRatePercent,
      hrRates,
    ]
  );

  const handleReset = () => {
    setMonthlyGrossSalary(550000);
    setCategoryMinimumSalary(320000);
    setYearsOfService(7);
    setMonthsOfService(4);
    setCategory('CADRE');
    setReason('INDIVIDUEL');
    setNoticeWorked(false);
    setUnusedLeaveDays(18);
    setMonthsWorkedInYear(8);
    setGratificationRatePercent(75);
  };

  const summaryText = `SIMULATION SOLDE DE TOUT COMPTE (DROIT IVOIRIEN - SOCIALEG)
Salaire global mensuel moyen (SGMM) : ${formatFCFA(monthlyGrossSalary)}
Ancienneté : ${yearsOfService} ans et ${monthsOfService} mois
- Indemnité de licenciement (Art. 39 CCI 1977) : ${formatFCFA(result.severanceIndemnity)}
- Indemnité compensatrice de préavis (${result.noticeMonths} mois) : ${formatFCFA(result.noticeIndemnity)}
- Indemnité compensatrice de congés (${unusedLeaveDays} j) : ${formatFCFA(result.leaveIndemnity)}
- Prorata gratification (${gratificationRatePercent}%) : ${formatFCFA(result.gratificationProrata)}
TOTAL SOLDE DE TOUT COMPTE ESTIMÉ : ${formatFCFA(result.totalSettlement)}
Exposition dommages-intérêts rupture abusive (Art. 18.15 CT) : ${formatFCFA(result.abusiveDamagesMin)} à ${formatFCFA(result.abusiveDamagesMax)}`;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Left: Form Inputs */}
      <div className="lg:col-span-5 bg-surface border border-border-subtle rounded-xl p-5 sm:p-6 space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-border-subtle">
          <h3 className="font-serif text-lg font-semibold text-foreground">Paramètres du salarié</h3>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-brand-blue cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Réinitialiser</span>
          </button>
        </div>

        <div>
          <label htmlFor="sev-sgmm" className="block text-xs font-medium text-foreground mb-1">
            Salaire global mensuel moyen des 12 derniers mois (FCFA)
          </label>
          <input
            id="sev-sgmm"
            type="number"
            min={0}
            step={10000}
            value={monthlyGrossSalary}
            onChange={(e) => setMonthlyGrossSalary(Math.max(0, Number(e.target.value)))}
            className="w-full px-3 py-2 text-sm bg-surface border border-border rounded-lg tabular-nums"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="sev-years" className="block text-xs font-medium text-foreground mb-1">
              Ancienneté (années)
            </label>
            <input
              id="sev-years"
              type="number"
              min={0}
              max={45}
              value={yearsOfService}
              onChange={(e) => setYearsOfService(Math.max(0, Number(e.target.value)))}
              className="w-full px-3 py-2 text-sm bg-surface border border-border rounded-lg tabular-nums"
            />
          </div>
          <div>
            <label htmlFor="sev-months" className="block text-xs font-medium text-foreground mb-1">
              Mois complémentaires
            </label>
            <input
              id="sev-months"
              type="number"
              min={0}
              max={11}
              value={monthsOfService}
              onChange={(e) => setMonthsOfService(Math.max(0, Math.min(11, Number(e.target.value))))}
              className="w-full px-3 py-2 text-sm bg-surface border border-border rounded-lg tabular-nums"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label htmlFor="sev-cat" className="block text-xs font-medium text-foreground mb-1">
              Catégorie professionnelle
            </label>
            <select
              id="sev-cat"
              value={category}
              onChange={(e) => setCategory(e.target.value as EmployeeCategoryCI)}
              className="w-full px-3 py-2 text-sm bg-surface border border-border rounded-lg"
            >
              <option value="OUVRIER_EMPLOYE">Ouvrier / Employé</option>
              <option value="AGENT_MAITRISE">Agent de maîtrise / Tech.</option>
              <option value="CADRE">Cadre / Ingénieur</option>
            </select>
          </div>
          <div>
            <label htmlFor="sev-reason" className="block text-xs font-medium text-foreground mb-1">
              Motif de la rupture
            </label>
            <select
              id="sev-reason"
              value={reason}
              onChange={(e) => setReason(e.target.value as TerminationReasonCI)}
              className="w-full px-3 py-2 text-sm bg-surface border border-border rounded-lg"
            >
              <option value="INDIVIDUEL">Licenciement motif personnel</option>
              <option value="ECONOMIQUE">Licenciement économique</option>
              <option value="FAUTE_LOURDE">Licenciement faute lourde</option>
              <option value="RETRAITE">Départ à la retraite</option>
            </select>
          </div>
        </div>

        <label className="flex items-center gap-2.5 text-xs text-foreground cursor-pointer pt-1">
          <input
            type="checkbox"
            checked={noticeWorked}
            onChange={(e) => setNoticeWorked(e.target.checked)}
            className="w-4 h-4 accent-[#2A4DD0] rounded"
          />
          <span>Préavis effectué par le salarié (pas d’indemnité compensatrice)</span>
        </label>

        <div className="pt-3 border-t border-border-subtle grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="sev-leave" className="block text-xs font-medium text-foreground mb-1">
              Congés non pris (jours)
            </label>
            <input
              id="sev-leave"
              type="number"
              min={0}
              max={90}
              value={unusedLeaveDays}
              onChange={(e) => setUnusedLeaveDays(Math.max(0, Number(e.target.value)))}
              className="w-full px-3 py-2 text-sm bg-surface border border-border rounded-lg tabular-nums"
            />
          </div>
          <div>
            <label htmlFor="sev-months-year" className="block text-xs font-medium text-foreground mb-1">
              Mois travaillés dans l’année
            </label>
            <input
              id="sev-months-year"
              type="number"
              min={0}
              max={12}
              value={monthsWorkedInYear}
              onChange={(e) => setMonthsWorkedInYear(Math.max(0, Math.min(12, Number(e.target.value))))}
              className="w-full px-3 py-2 text-sm bg-surface border border-border rounded-lg tabular-nums"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="sev-cat-min" className="block text-xs font-medium text-foreground mb-1">
              Salaire min. catégorie (FCFA)
            </label>
            <input
              id="sev-cat-min"
              type="number"
              min={0}
              step={10000}
              value={categoryMinimumSalary}
              onChange={(e) => setCategoryMinimumSalary(Math.max(0, Number(e.target.value)))}
              className="w-full px-3 py-2 text-sm bg-surface border border-border rounded-lg tabular-nums"
            />
          </div>
          <div>
            <label htmlFor="sev-grat-rate" className="block text-xs font-medium text-foreground mb-1">
              Taux gratification (%)
            </label>
            <input
              id="sev-grat-rate"
              type="number"
              min={75}
              max={200}
              value={gratificationRatePercent}
              onChange={(e) => setGratificationRatePercent(Math.max(0, Number(e.target.value)))}
              className="w-full px-3 py-2 text-sm bg-surface border border-border rounded-lg tabular-nums"
            />
          </div>
        </div>
      </div>

      {/* Right: Detailed Breakdown */}
      <div className="lg:col-span-7 bg-surface border border-border-subtle rounded-xl p-5 sm:p-6">
        <div className="bg-primary text-white rounded-xl p-5 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="text-xs text-white/75">Total Solde de Tout Compte estimé</p>
            <p className="font-mono text-3xl sm:text-4xl font-bold text-white mt-1 tabular-nums">
              {formatFCFA(result.totalSettlement)}
            </p>
          </div>
          <div className="text-xs text-white/80 tabular-nums sm:text-right">
            <div>Ancienneté : {formatNumber(result.totalSeniorityYears, 2)} ans</div>
            <div className="text-[#E9A23B] mt-0.5">
              Préavis légal : {result.noticeMonths} {result.noticeMonths > 1 ? 'mois' : 'mois'}
            </div>
          </div>
        </div>

        {/* Breakdown Table */}
        <div className="mt-5 divide-y divide-border-subtle border-y border-border-subtle text-sm">
          <div className="py-3 flex items-center justify-between gap-4">
            <div>
              <p className="font-semibold text-foreground">Indemnité légale de licenciement</p>
              <p className="text-xs text-muted-foreground mt-0.5">
                Tranche 1–5 ans (30 %) : {formatFCFA(result.tranche1Amount)} · 6–10 ans (35 %) :{' '}
                {formatFCFA(result.tranche2Amount)} · &gt;10 ans (40 %) : {formatFCFA(result.tranche3Amount)}
              </p>
            </div>
            <span className="font-mono font-semibold text-foreground tabular-nums shrink-0">
              {formatFCFA(result.severanceIndemnity)}
            </span>
          </div>

          <div className="py-3 flex items-center justify-between gap-4">
            <div>
              <p className="font-semibold text-foreground">Indemnité compensatrice de préavis</p>
              <p className="text-xs text-muted-foreground mt-0.5">
                {reason === 'FAUTE_LOURDE'
                  ? 'Non due en cas de faute lourde (Art. 18.8 CT)'
                  : noticeWorked
                    ? 'Préavis travaillé et rémunéré en paie courante'
                    : `${result.noticeMonths} mois × ${formatFCFA(monthlyGrossSalary)} (Art. 34 CCI 1977)`}
              </p>
            </div>
            <span className="font-mono font-semibold text-foreground tabular-nums shrink-0">
              {formatFCFA(result.noticeIndemnity)}
            </span>
          </div>

          <div className="py-3 flex items-center justify-between gap-4">
            <div>
              <p className="font-semibold text-foreground">Indemnité compensatrice de congés payés</p>
              <p className="text-xs text-muted-foreground mt-0.5">
                {unusedLeaveDays} jours ouvrables non pris (base 26 jours ouvrables/mois)
              </p>
            </div>
            <span className="font-mono font-semibold text-foreground tabular-nums shrink-0">
              {formatFCFA(result.leaveIndemnity)}
            </span>
          </div>

          <div className="py-3 flex items-center justify-between gap-4">
            <div>
              <p className="font-semibold text-foreground">Prorata de gratification / 13e mois</p>
              <p className="text-xs text-muted-foreground mt-0.5">
                {gratificationRatePercent} % du salaire min. catégorie × {monthsWorkedInYear}/12 mois (Art. 53 CCI)
              </p>
            </div>
            <span className="font-mono font-semibold text-foreground tabular-nums shrink-0">
              {formatFCFA(result.gratificationProrata)}
            </span>
          </div>
        </div>

        {/* Litigation Risk Estimation (Art. 18.15 CT) */}
        <div className="mt-5 p-4 rounded-xl bg-status-warning-subtle/70 border border-border-subtle">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs font-semibold text-status-warning">
                Risque contentieux — Dommages-intérêts si licenciement jugé abusif (Art. 18.15 CT)
              </p>
              <p className="text-xs text-muted-foreground mt-1 leading-relaxed">
                En cas de vice de procédure ou d’absence de motif légitime, le tribunal du travail alloue entre 3 et 20 mois de salaire brut :
              </p>
            </div>
            <span className="font-mono text-xs sm:text-sm font-semibold text-status-warning tabular-nums whitespace-nowrap shrink-0">
              {formatFCFA(result.abusiveDamagesMin)} – {formatFCFA(result.abusiveDamagesMax)}
            </span>
          </div>
        </div>

        {/* Legal Notes & Direct Links to Corpus */}
        <div className="mt-4 space-y-2 text-xs text-muted-foreground">
          {result.legalNotes.map((note, idx) => (
            <p key={idx} className="leading-relaxed">
              {note}
            </p>
          ))}
          <div className="pt-2 flex flex-wrap items-center gap-x-3 gap-y-1">
            <span className="font-medium text-foreground">Vérifier dans les textes :</span>
            <Link to="/codes/code-du-travail/articles/ct-art-18-3" className="text-brand-blue hover:underline">
              Art. 18.3 CT (Rupture)
            </Link>
            <span aria-hidden="true">·</span>
            <Link to="/thematiques/licenciement-motif-economique" className="text-brand-blue hover:underline">
              Dossier Licenciement
            </Link>
            <span aria-hidden="true">·</span>
            <Link to="/conventions-collectives" className="text-brand-blue hover:underline">
              CCI 1977 (Art. 34 &amp; 39)
            </Link>
          </div>
        </div>

        <ToolResultActions
          summaryText={summaryText}
          hasProAccess={hasProAccess}
          proHint="accédez aux modèles de lettres de licenciement, reçus pour solde de tout compte et à l’intégralité des 106 articles de la CCI 1977."
        />
      </div>
    </div>
  );
}

// ============================================================================
// 2. WORKSPACE PAIE BRUT / NET, CNPS & RÉFORME ITS 2024
// ============================================================================

function PayrollSimulatorWorkspace({
  hasProAccess,
  hrRates,
}: {
  hasProAccess: boolean;
  hrRates: Required<HrRatesOverride>;
}) {
  const [baseSalary, setBaseSalary] = useState(320000);
  const [sursalaire, setSursalaire] = useState(180000);
  const [transportAllowance, setTransportAllowance] = useState(hrRates.primeTransportExoneree);
  const [fiscalParts, setFiscalParts] = useState(2);
  const [cmuBeneficiaries, setCmuBeneficiaries] = useState(2);
  const [accidentRiskRate, setAccidentRiskRate] = useState<AccidentRiskRate>(0.02);

  const result = useMemo(
    () =>
      calculatePayrollCI(
        {
          baseSalary,
          sursalaire,
          transportAllowance,
          fiscalParts,
          cmuBeneficiaries,
          accidentRiskRate,
        },
        hrRates
      ),
    [baseSalary, sursalaire, transportAllowance, fiscalParts, cmuBeneficiaries, accidentRiskRate, hrRates]
  );

  const summaryText = `SIMULATION PAIE CÔTE D'IVOIRE (RÉFORME ITS 2024 & IPS-CNPS - SOCIALEG)
Brut imposable : ${formatFCFA(result.grossTaxableSalary)}
Prime transport exonérée : ${formatFCFA(result.transportExemptPart)}
Retenues salariales :
- CNPS Retraite (${(hrRates.cnpsRetraiteSalarie * 100).toFixed(1)}%) : ${formatFCFA(result.cnpsRetirementEmployee)}
- ITS Net (${fiscalParts} parts, RICF -${formatFCFA(result.ricfReduction)}) : ${formatFCFA(result.itsNet)}
- CMU part salarié : ${formatFCFA(result.cmuEmployee)}
SALAIRE NET À PAYER : ${formatFCFA(result.netSalaryToPay)}
Charges patronales totales (CNPS + PF + AT + FDFP + CMU) : ${formatFCFA(result.totalEmployerCharges)}
COÛT TOTAL EMPLOYEUR : ${formatFCFA(result.totalEmployerCost)}`;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Left: Inputs */}
      <div className="lg:col-span-5 bg-surface border border-border-subtle rounded-xl p-5 sm:p-6 space-y-4">
        <div className="pb-3 border-b border-border-subtle">
          <h3 className="font-serif text-lg font-semibold text-foreground">
            Éléments de rémunération mensuelle
          </h3>
          <p className="text-xs text-muted-foreground mt-0.5">
            SMIG ivoirien : {formatFCFA(hrRates.smig)} · Plafond CNPS retraite : {formatFCFA(hrRates.cnpsRetraitePlafond)}
          </p>
        </div>

        <div>
          <label htmlFor="pay-base" className="block text-xs font-medium text-foreground mb-1">
            Salaire de base catégoriel (FCFA)
          </label>
          <input
            id="pay-base"
            type="number"
            min={0}
            step={10000}
            value={baseSalary}
            onChange={(e) => setBaseSalary(Math.max(0, Number(e.target.value)))}
            className="w-full px-3 py-2 text-sm bg-surface border border-border rounded-lg tabular-nums"
          />
        </div>

        <div>
          <label htmlFor="pay-sur" className="block text-xs font-medium text-foreground mb-1">
            Sursalaire &amp; primes imposables (FCFA)
          </label>
          <input
            id="pay-sur"
            type="number"
            min={0}
            step={10000}
            value={sursalaire}
            onChange={(e) => setSursalaire(Math.max(0, Number(e.target.value)))}
            className="w-full px-3 py-2 text-sm bg-surface border border-border rounded-lg tabular-nums"
          />
        </div>

        <div>
          <label htmlFor="pay-trans" className="block text-xs font-medium text-foreground mb-1">
            Indemnité de transport (exonérée jusqu’à 30 000 FCFA)
          </label>
          <input
            id="pay-trans"
            type="number"
            min={0}
            step={5000}
            value={transportAllowance}
            onChange={(e) => setTransportAllowance(Math.max(0, Number(e.target.value)))}
            className="w-full px-3 py-2 text-sm bg-surface border border-border rounded-lg tabular-nums"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="pay-parts" className="block text-xs font-medium text-foreground mb-1">
              Nombre de parts (RICF)
            </label>
            <select
              id="pay-parts"
              value={fiscalParts}
              onChange={(e) => setFiscalParts(Number(e.target.value))}
              className="w-full px-3 py-2 text-sm bg-surface border border-border rounded-lg tabular-nums"
            >
              {[1, 1.5, 2, 2.5, 3, 3.5, 4, 4.5, 5].map((p) => (
                <option key={p} value={p}>
                  {p.toLocaleString('fr-FR')} {p > 1 ? 'parts' : 'part'}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="pay-cmu" className="block text-xs font-medium text-foreground mb-1">
              Bénéficiaires CMU
            </label>
            <input
              id="pay-cmu"
              type="number"
              min={0}
              max={15}
              value={cmuBeneficiaries}
              onChange={(e) => setCmuBeneficiaries(Math.max(0, Number(e.target.value)))}
              className="w-full px-3 py-2 text-sm bg-surface border border-border rounded-lg tabular-nums"
            />
          </div>
        </div>

        <div>
          <label htmlFor="pay-at" className="block text-xs font-medium text-foreground mb-1">
            Taux CNPS Accidents du travail (secteur d’activité)
          </label>
          <select
            id="pay-at"
            value={accidentRiskRate}
            onChange={(e) => setAccidentRiskRate(Number(e.target.value) as AccidentRiskRate)}
            className="w-full px-3 py-2 text-sm bg-surface border border-border rounded-lg"
          >
            <option value={0.02}>2 % — Tertiaire, Bureaux, Services</option>
            <option value={0.03}>3 % — Commerce, Hôtellerie, Logistique</option>
            <option value={0.04}>4 % — Industrie manufacturière, Transport</option>
            <option value={0.05}>5 % — BTP, Mines, Chantiers à risque élevé</option>
          </select>
        </div>

        {result.belowSmigWarning && (
          <div className="p-3 rounded-lg bg-status-danger-subtle text-status-danger text-xs flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>
              Alerte SMIG : le salaire brut hors transport est inférieur au SMIG légal de{' '}
              {formatFCFA(CI_CONSTANTS.SMIG)}.
            </span>
          </div>
        )}
      </div>

      {/* Right: Payslip & Employer Cost */}
      <div className="lg:col-span-7 bg-surface border border-border-subtle rounded-xl p-5 sm:p-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-px bg-border-subtle border border-border-subtle rounded-xl overflow-hidden">
          <div className="bg-primary text-white p-5">
            <p className="text-xs text-white/75">Salaire Net à Payer au salarié</p>
            <p className="font-mono text-2xl sm:text-3xl font-bold text-white mt-1 tabular-nums">
              {formatFCFA(result.netSalaryToPay)}
            </p>
            <p className="text-xs text-[#E9A23B] mt-1 tabular-nums">
              Soit {result.netToGrossPercent.toFixed(1)} % du brut versé ({formatFCFA(result.grossTotalWithTransport)})
            </p>
          </div>

          <div className="bg-surface-secondary p-5">
            <p className="text-xs text-muted-foreground">Coût Total Mensuel Employeur</p>
            <p className="font-mono text-2xl sm:text-3xl font-bold text-foreground mt-1 tabular-nums">
              {formatFCFA(result.totalEmployerCost)}
            </p>
            <p className="text-xs text-muted-foreground mt-1 tabular-nums">
              Dont {formatFCFA(result.totalEmployerCharges)} de charges patronales
            </p>
          </div>
        </div>

        {/* Two Columns: Employee Deductions vs Employer Charges */}
        <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground pb-2 border-b border-border-subtle">
              Retenues salariales
            </h4>
            <dl className="divide-y divide-border-subtle text-xs sm:text-sm">
              <div className="py-2.5 flex justify-between gap-2">
                <dt className="text-muted-foreground">CNPS Retraite (6,3 %)</dt>
                <dd className="font-mono font-medium text-foreground tabular-nums">
                  - {formatFCFA(result.cnpsRetirementEmployee)}
                </dd>
              </div>
              <div className="py-2.5 flex justify-between gap-2">
                <dt className="text-muted-foreground">ITS brut (Barème 2024)</dt>
                <dd className="font-mono text-muted-foreground tabular-nums">
                  {formatFCFA(result.itsGross)}
                </dd>
              </div>
              <div className="py-2.5 flex justify-between gap-2">
                <dt className="text-status-success">Réduction RICF ({fiscalParts} parts)</dt>
                <dd className="font-mono text-status-success tabular-nums">
                  - {formatFCFA(result.ricfReduction)}
                </dd>
              </div>
              <div className="py-2.5 flex justify-between gap-2">
                <dt className="font-medium text-foreground">ITS Net retenu</dt>
                <dd className="font-mono font-semibold text-foreground tabular-nums">
                  - {formatFCFA(result.itsNet)}
                </dd>
              </div>
              <div className="py-2.5 flex justify-between gap-2">
                <dt className="text-muted-foreground">CMU ({cmuBeneficiaries} bénéficiaire{cmuBeneficiaries > 1 ? 's' : ''})</dt>
                <dd className="font-mono font-medium text-foreground tabular-nums">
                  - {formatFCFA(result.cmuEmployee)}
                </dd>
              </div>
              <div className="py-2.5 flex justify-between gap-2 font-semibold">
                <dt className="text-foreground">Total retenues salarié</dt>
                <dd className="font-mono text-status-danger tabular-nums">
                  - {formatFCFA(result.totalEmployeeDeductions)}
                </dd>
              </div>
            </dl>
          </div>

          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground pb-2 border-b border-border-subtle">
              Charges patronales
            </h4>
            <dl className="divide-y divide-border-subtle text-xs sm:text-sm">
              <div className="py-2.5 flex justify-between gap-2">
                <dt className="text-muted-foreground">CNPS Retraite (7,7 %)</dt>
                <dd className="font-mono font-medium text-foreground tabular-nums">
                  {formatFCFA(result.cnpsRetirementEmployer)}
                </dd>
              </div>
              <div className="py-2.5 flex justify-between gap-2">
                <dt className="text-muted-foreground">Prestations familiales (5,75 %)</dt>
                <dd className="font-mono font-medium text-foreground tabular-nums">
                  {formatFCFA(result.cnpsFamilyEmployer)}
                </dd>
              </div>
              <div className="py-2.5 flex justify-between gap-2">
                <dt className="text-muted-foreground">
                  Accidents du travail ({(accidentRiskRate * 100).toFixed(0)} %)
                </dt>
                <dd className="font-mono font-medium text-foreground tabular-nums">
                  {formatFCFA(result.cnpsAccidentEmployer)}
                </dd>
              </div>
              <div className="py-2.5 flex justify-between gap-2">
                <dt className="text-muted-foreground">FDFP (1,6 % formation &amp; appr.)</dt>
                <dd className="font-mono font-medium text-foreground tabular-nums">
                  {formatFCFA(result.fdfpEmployer)}
                </dd>
              </div>
              <div className="py-2.5 flex justify-between gap-2">
                <dt className="text-muted-foreground">CMU part patronale</dt>
                <dd className="font-mono font-medium text-foreground tabular-nums">
                  {formatFCFA(result.cmuEmployer)}
                </dd>
              </div>
              <div className="py-2.5 flex justify-between gap-2 font-semibold">
                <dt className="text-foreground">Total charges employeur</dt>
                <dd className="font-mono text-brand-blue tabular-nums">
                  {formatFCFA(result.totalEmployerCharges)}
                </dd>
              </div>
            </dl>
          </div>
        </div>

        {/* ITS 2024 Progressive Brackets Transparency */}
        {result.itsBrackets.length > 0 && (
          <div className="mt-5 pt-4 border-t border-border-subtle">
            <h4 className="text-xs font-semibold text-foreground mb-2">
              Détail du calcul progressif ITS 2024 (Brut imposable : {formatFCFA(result.grossTaxableSalary)})
            </h4>
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead>
                  <tr className="border-b border-border-subtle text-muted-foreground">
                    <th className="py-1.5 pr-3">Tranche mensuelle</th>
                    <th className="py-1.5 px-3 text-right">Taux</th>
                    <th className="py-1.5 px-3 text-right">Base soumise</th>
                    <th className="py-1.5 pl-3 text-right">Impôt tranche</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-subtle tabular-nums">
                  {result.itsBrackets.map((b) => (
                    <tr key={b.label}>
                      <td className="py-1.5 pr-3 text-foreground">{b.label}</td>
                      <td className="py-1.5 px-3 text-right font-mono">{b.ratePercent} %</td>
                      <td className="py-1.5 px-3 text-right font-mono">{formatFCFA(b.taxableSlice)}</td>
                      <td className="py-1.5 pl-3 text-right font-mono font-medium">{formatFCFA(b.taxAmount)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        <div className="mt-4 text-xs text-muted-foreground flex flex-wrap items-center gap-x-3 gap-y-1">
          <span className="font-medium text-foreground">Références :</span>
          <Link to="/thematiques/cotisations-sociales-cnps" className="text-brand-blue hover:underline">
            Dossier Cotisations CNPS
          </Link>
          <span aria-hidden="true">·</span>
          <Link to="/codes/code-de-prevoyance-sociale/articles/cps-art-23" className="text-brand-blue hover:underline">
            Art. 23 Code prévoyance sociale
          </Link>
          <span aria-hidden="true">·</span>
          <Link to="/thematiques/salaire-minimum-smig" className="text-brand-blue hover:underline">
            SMIG &amp; Bulletin de paie
          </Link>
        </div>

        <ToolResultActions
          summaryText={summaryText}
          hasProAccess={hasProAccess}
          proHint="accédez aux analyses fiscales ITS 2024, fiches pratiques CNPS complètes et exports officiels illimités."
        />
      </div>
    </div>
  );
}

// ============================================================================
// 3. WORKSPACE CONGÉS PAYÉS & PRIME D'ANCIENNETÉ
// ============================================================================

function LeaveSeniorityWorkspace({
  hasProAccess,
  hrRates,
}: {
  hasProAccess: boolean;
  hrRates: Required<HrRatesOverride>;
}) {
  const [monthlyGrossSalary, setMonthlyGrossSalary] = useState(400000);
  const [categoryMinimumSalary, setCategoryMinimumSalary] = useState(260000);
  const [monthsWorkedSinceLastLeave, setMonthsWorkedSinceLastLeave] = useState(12);
  const [yearsOfService, setYearsOfService] = useState(11);
  const [isMotherEmployee, setIsMotherEmployee] = useState(false);
  const [dependentChildren, setDependentChildren] = useState(2);

  const result = useMemo(
    () =>
      calculateLeaveAndSeniority(
        {
          monthlyGrossSalary,
          categoryMinimumSalary,
          monthsWorkedSinceLastLeave,
          yearsOfService,
          isMotherEmployee,
          dependentChildren,
        },
        hrRates
      ),
    [
      monthlyGrossSalary,
      categoryMinimumSalary,
      monthsWorkedSinceLastLeave,
      yearsOfService,
      isMotherEmployee,
      dependentChildren,
      hrRates,
    ]
  );

  const summaryText = `CALCUL CONGÉS PAYÉS & PRIME D'ANCIENNETÉ (SOCIALEG)
Droits à congés acquis : ${formatNumber(result.totalWorkingDays, 1)} jours ouvrables (~${result.calendarDaysEquivalent} jours calendaires)
- Base légale (${hrRates.congesJoursParMois.toLocaleString('fr-FR')} j/mois × ${monthsWorkedSinceLastLeave} mois) : ${formatNumber(result.baseLeaveDays, 1)} j
- Majoration ancienneté (Art. 69 CCI) : +${result.seniorityBonusDays} j
- Majoration mère de famille (Art. 25.2 CT) : +${result.motherhoodBonusDays} j
Allocation de congés payés (1/12e) : ${formatFCFA(result.leaveAllowanceTwelfth)}
Prime d'ancienneté (Art. 55 CCI - ${result.seniorityRatePercent}%) : ${formatFCFA(result.monthlySeniorityPrime)} / mois (${formatFCFA(result.annualSeniorityPrime)} / an)`;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-5 bg-surface border border-border-subtle rounded-xl p-5 sm:p-6 space-y-4">
        <h3 className="font-serif text-lg font-semibold text-foreground pb-3 border-b border-border-subtle">
          Situation du salarié
        </h3>

        <div>
          <label htmlFor="lv-gross" className="block text-xs font-medium text-foreground mb-1">
            Salaire brut mensuel moyen (FCFA)
          </label>
          <input
            id="lv-gross"
            type="number"
            min={0}
            step={10000}
            value={monthlyGrossSalary}
            onChange={(e) => setMonthlyGrossSalary(Math.max(0, Number(e.target.value)))}
            className="w-full px-3 py-2 text-sm bg-surface border border-border rounded-lg tabular-nums"
          />
        </div>

        <div>
          <label htmlFor="lv-catmin" className="block text-xs font-medium text-foreground mb-1">
            Salaire minimum conventionnel de catégorie (base prime ancienneté)
          </label>
          <input
            id="lv-catmin"
            type="number"
            min={0}
            step={10000}
            value={categoryMinimumSalary}
            onChange={(e) => setCategoryMinimumSalary(Math.max(0, Number(e.target.value)))}
            className="w-full px-3 py-2 text-sm bg-surface border border-border rounded-lg tabular-nums"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="lv-months" className="block text-xs font-medium text-foreground mb-1">
              Mois depuis dernier congé
            </label>
            <input
              id="lv-months"
              type="number"
              min={1}
              max={24}
              value={monthsWorkedSinceLastLeave}
              onChange={(e) => setMonthsWorkedSinceLastLeave(Math.max(1, Math.min(24, Number(e.target.value))))}
              className="w-full px-3 py-2 text-sm bg-surface border border-border rounded-lg tabular-nums"
            />
          </div>
          <div>
            <label htmlFor="lv-years" className="block text-xs font-medium text-foreground mb-1">
              Ancienneté totale (ans)
            </label>
            <input
              id="lv-years"
              type="number"
              min={0}
              max={40}
              value={yearsOfService}
              onChange={(e) => setYearsOfService(Math.max(0, Number(e.target.value)))}
              className="w-full px-3 py-2 text-sm bg-surface border border-border rounded-lg tabular-nums"
            />
          </div>
        </div>

        <label className="flex items-center gap-2.5 text-xs text-foreground cursor-pointer pt-1">
          <input
            type="checkbox"
            checked={isMotherEmployee}
            onChange={(e) => setIsMotherEmployee(e.target.checked)}
            className="w-4 h-4 accent-[#2A4DD0] rounded"
          />
          <span>Femme salariée mère de famille (+2 j ouvrables par enfant à charge — Art. 25.2 CT)</span>
        </label>

        {isMotherEmployee && (
          <div>
            <label htmlFor="lv-kids" className="block text-xs font-medium text-foreground mb-1">
              Nombre d’enfants à charge
            </label>
            <input
              id="lv-kids"
              type="number"
              min={0}
              max={12}
              value={dependentChildren}
              onChange={(e) => setDependentChildren(Math.max(0, Number(e.target.value)))}
              className="w-full px-3 py-2 text-sm bg-surface border border-border rounded-lg tabular-nums"
            />
          </div>
        )}
      </div>

      <div className="lg:col-span-7 bg-surface border border-border-subtle rounded-xl p-5 sm:p-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-px bg-border-subtle border border-border-subtle rounded-xl overflow-hidden">
          <div className="bg-primary text-white p-5">
            <p className="text-xs text-white/75">Total congés payés acquis</p>
            <p className="font-mono text-3xl font-bold text-white mt-1 tabular-nums">
              {formatNumber(result.totalWorkingDays, 1)} j ouvrables
            </p>
            <p className="text-xs text-[#E9A23B] mt-1 tabular-nums">
              ≈ {result.calendarDaysEquivalent} jours calendaires · Allocation : {formatFCFA(result.leaveAllowanceTwelfth)}
            </p>
          </div>

          <div className="bg-surface-secondary p-5">
            <p className="text-xs text-muted-foreground">Prime d’ancienneté mensuelle (Art. 55 CCI)</p>
            <p className="font-mono text-3xl font-bold text-foreground mt-1 tabular-nums">
              {formatFCFA(result.monthlySeniorityPrime)}
            </p>
            <p className="text-xs text-muted-foreground mt-1 tabular-nums">
              Taux applicable : {result.seniorityRatePercent} % · Soit {formatFCFA(result.annualSeniorityPrime)} / an
            </p>
          </div>
        </div>

        <div className="mt-5 divide-y divide-border-subtle border-y border-border-subtle text-sm">
          <div className="py-3 flex justify-between gap-3">
            <span className="text-muted-foreground">Acquisition de base (2,2 j × {monthsWorkedSinceLastLeave} mois — Art. 25.1 CT)</span>
            <span className="font-mono font-semibold text-foreground tabular-nums">{formatNumber(result.baseLeaveDays, 1)} j</span>
          </div>
          <div className="py-3 flex justify-between gap-3">
            <span className="text-muted-foreground">Majoration d’ancienneté ({yearsOfService} ans — Art. 69 CCI 1977)</span>
            <span className="font-mono font-semibold text-foreground tabular-nums">+{result.seniorityBonusDays} j</span>
          </div>
          <div className="py-3 flex justify-between gap-3">
            <span className="text-muted-foreground">Majoration femme salariée mère de famille (Art. 25.2 CT)</span>
            <span className="font-mono font-semibold text-foreground tabular-nums">+{result.motherhoodBonusDays} j</span>
          </div>
          <div className="py-3 flex justify-between gap-3">
            <span className="text-muted-foreground">Allocation de congés (Méthode du 1/12e — Art. 25.8 CT)</span>
            <span className="font-mono font-semibold text-brand-blue tabular-nums">{formatFCFA(result.leaveAllowanceTwelfth)}</span>
          </div>
        </div>

        <div className="mt-4 text-xs text-muted-foreground flex flex-wrap items-center gap-x-3 gap-y-1">
          <span className="font-medium text-foreground">Textes applicables :</span>
          <Link to="/thematiques/duree-travail-conges-payes" className="text-brand-blue hover:underline">
            Dossier Congés payés
          </Link>
          <span aria-hidden="true">·</span>
          <Link to="/conventions-collectives" className="text-brand-blue hover:underline">
            CCI 1977 (Art. 55 &amp; 69)
          </Link>
        </div>

        <ToolResultActions
          summaryText={summaryText}
          hasProAccess={hasProAccess}
          proHint="téléchargez les fiches pratiques complètes sur le calcul des congés, absences exceptionnelles et grilles salariales."
        />
      </div>
    </div>
  );
}

// ============================================================================
// 4. WORKSPACE GÉNÉRATEUR D'ACTES & CONTRATS RH CONFORMES
// ============================================================================

function LegalActGeneratorWorkspace({
  hasProAccess,
  hrRates,
}: {
  hasProAccess: boolean;
  hrRates: Required<HrRatesOverride>;
}) {
  const [actType, setActType] = useState<LegalActType>('CDI');
  const [companyName, setCompanyName] = useState('IVOIRE LOGISTIQUE SARL');
  const [companyAddress, setCompanyAddress] = useState('Abidjan Plateau, Avenue Delafosse, 01 BP 4582 Abidjan 01');
  const [companyCnpsNumber, setCompanyCnpsNumber] = useState('248910-CI');
  const [employerRep, setEmployerRep] = useState('M. Kouadio Jean-Marc, Gérant');
  const [employeeFullName, setEmployeeFullName] = useState('Mme Koné Aminata');
  const [employeeJobTitle, setEmployeeJobTitle] = useState('Responsable Administrative et Financière');
  const [employeeCategory, setEmployeeCategory] = useState('Cadre — Catégorie 2B');
  const [monthlyGrossSalary, setMonthlyGrossSalary] = useState(650000);
  const [startDate, setStartDate] = useState('2026-12-01');
  const [endDate, setEndDate] = useState('2027-11-30');
  const [trialPeriodLabel, setTrialPeriodLabel] = useState('3 mois');
  const [disciplinaryReason, setDisciplinaryReason] = useState(
    'Retards répétés non justifiés les 12, 16 et 21 novembre malgré un rappel verbal préalable'
  );
  const [copied, setCopied] = useState(false);

  const generated = useMemo(
    () =>
      generateLegalDocumentText(
        {
          actType,
          companyName,
          companyAddress,
          companyCnpsNumber,
          employerRep,
          employeeFullName,
          employeeJobTitle,
          employeeCategory,
          monthlyGrossSalary,
          startDate,
          endDate,
          trialPeriodLabel,
          disciplinaryReason,
        },
        hrRates
      ),
    [
      actType,
      companyName,
      companyAddress,
      companyCnpsNumber,
      employerRep,
      employeeFullName,
      employeeJobTitle,
      employeeCategory,
      monthlyGrossSalary,
      startDate,
      endDate,
      trialPeriodLabel,
      disciplinaryReason,
      hrRates,
    ]
  );

  const handleCopyAct = async () => {
    try {
      await navigator.clipboard.writeText(generated.content);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-5 bg-surface border border-border-subtle rounded-xl p-5 sm:p-6 space-y-4 no-print">
        <div>
          <label className="block text-xs font-medium text-foreground mb-2">Type d’acte à générer</label>
          <div className="grid grid-cols-2 gap-1.5">
            {(
              [
                { id: 'CDI', label: 'Contrat CDI' },
                { id: 'CDD', label: 'Contrat CDD' },
                { id: 'AVERTISSEMENT', label: 'Avertissement écrit' },
                { id: 'CERTIFICAT_TRAVAIL', label: 'Certificat de travail' },
              ] as { id: LegalActType; label: string }[]
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setActType(opt.id)}
                className={`px-3 py-2 text-xs font-medium rounded-lg border cursor-pointer transition-colors ${
                  actType === opt.id
                    ? 'bg-primary text-white border-primary font-semibold'
                    : 'bg-surface-secondary/70 text-foreground border-border-subtle hover:bg-surface-hover'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-border-subtle">
          <div>
            <label htmlFor="act-company" className="block text-xs font-medium text-foreground mb-1">
              Raison sociale
            </label>
            <input
              id="act-company"
              type="text"
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value)}
              className="w-full px-3 py-2 text-xs sm:text-sm bg-surface border border-border rounded-lg"
            />
          </div>
          <div>
            <label htmlFor="act-cnps" className="block text-xs font-medium text-foreground mb-1">
              N° Employeur CNPS
            </label>
            <input
              id="act-cnps"
              type="text"
              value={companyCnpsNumber}
              onChange={(e) => setCompanyCnpsNumber(e.target.value)}
              className="w-full px-3 py-2 text-xs sm:text-sm bg-surface border border-border rounded-lg"
            />
          </div>
        </div>

        <div>
          <label htmlFor="act-rep" className="block text-xs font-medium text-foreground mb-1">
            Représentant de l’employeur
          </label>
          <input
            id="act-rep"
            type="text"
            value={employerRep}
            onChange={(e) => setEmployerRep(e.target.value)}
            className="w-full px-3 py-2 text-xs sm:text-sm bg-surface border border-border rounded-lg"
          />
        </div>

        <div>
          <label htmlFor="act-addr" className="block text-xs font-medium text-foreground mb-1">
            Adresse / Siège social
          </label>
          <input
            id="act-addr"
            type="text"
            value={companyAddress}
            onChange={(e) => setCompanyAddress(e.target.value)}
            className="w-full px-3 py-2 text-xs sm:text-sm bg-surface border border-border rounded-lg"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-border-subtle">
          <div>
            <label htmlFor="act-emp" className="block text-xs font-medium text-foreground mb-1">
              Nom complet du salarié
            </label>
            <input
              id="act-emp"
              type="text"
              value={employeeFullName}
              onChange={(e) => setEmployeeFullName(e.target.value)}
              className="w-full px-3 py-2 text-xs sm:text-sm bg-surface border border-border rounded-lg"
            />
          </div>
          <div>
            <label htmlFor="act-job" className="block text-xs font-medium text-foreground mb-1">
              Intitulé du poste
            </label>
            <input
              id="act-job"
              type="text"
              value={employeeJobTitle}
              onChange={(e) => setEmployeeJobTitle(e.target.value)}
              className="w-full px-3 py-2 text-xs sm:text-sm bg-surface border border-border rounded-lg"
            />
          </div>
        </div>

        {(actType === 'CDI' || actType === 'CDD' || actType === 'CERTIFICAT_TRAVAIL') && (
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="act-cat" className="block text-xs font-medium text-foreground mb-1">
                Catégorie
              </label>
              <input
                id="act-cat"
                type="text"
                value={employeeCategory}
                onChange={(e) => setEmployeeCategory(e.target.value)}
                className="w-full px-3 py-2 text-xs sm:text-sm bg-surface border border-border rounded-lg"
              />
            </div>
            {(actType === 'CDI' || actType === 'CDD') && (
              <div>
                <label htmlFor="act-sal" className="block text-xs font-medium text-foreground mb-1">
                  Salaire brut (FCFA)
                </label>
                <input
                  id="act-sal"
                  type="number"
                  min={0}
                  step={10000}
                  value={monthlyGrossSalary}
                  onChange={(e) => setMonthlyGrossSalary(Math.max(0, Number(e.target.value)))}
                  className="w-full px-3 py-2 text-xs sm:text-sm bg-surface border border-border rounded-lg tabular-nums"
                />
              </div>
            )}
          </div>
        )}

        {(actType === 'CDI' || actType === 'CDD' || actType === 'CERTIFICAT_TRAVAIL') && (
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="act-start" className="block text-xs font-medium text-foreground mb-1">
                Date d’entrée / effet
              </label>
              <input
                id="act-start"
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full px-3 py-2 text-xs sm:text-sm bg-surface border border-border rounded-lg"
              />
            </div>
            {(actType === 'CDD' || actType === 'CERTIFICAT_TRAVAIL') ? (
              <div>
                <label htmlFor="act-end" className="block text-xs font-medium text-foreground mb-1">
                  Date de fin
                </label>
                <input
                  id="act-end"
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="w-full px-3 py-2 text-xs sm:text-sm bg-surface border border-border rounded-lg"
                />
              </div>
            ) : (
              <div>
                <label htmlFor="act-trial" className="block text-xs font-medium text-foreground mb-1">
                  Période d’essai
                </label>
                <select
                  id="act-trial"
                  value={trialPeriodLabel}
                  onChange={(e) => setTrialPeriodLabel(e.target.value)}
                  className="w-full px-3 py-2 text-xs sm:text-sm bg-surface border border-border rounded-lg"
                >
                  <option value="8 jours">8 jours (Journalier)</option>
                  <option value="1 mois">1 mois (Employé/Ouvrier)</option>
                  <option value="2 mois">2 mois (Agent maîtrise)</option>
                  <option value="3 mois">3 mois (Cadre)</option>
                  <option value="6 mois">6 mois (Cadre supérieur)</option>
                </select>
              </div>
            )}
          </div>
        )}

        {actType === 'AVERTISSEMENT' && (
          <div>
            <label htmlFor="act-disc" className="block text-xs font-medium text-foreground mb-1">
              Exposé précis des faits reprochés
            </label>
            <textarea
              id="act-disc"
              rows={3}
              value={disciplinaryReason}
              onChange={(e) => setDisciplinaryReason(e.target.value)}
              className="w-full px-3 py-2 text-xs sm:text-sm bg-surface border border-border rounded-lg"
            />
          </div>
        )}
      </div>

      {/* Right: Live Legal Document Preview & Word Download */}
      <div className="lg:col-span-7 bg-surface border border-border-subtle rounded-xl p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-border-subtle no-print">
          <div>
            <h3 className="font-serif text-lg font-semibold text-foreground">{generated.title}</h3>
            <p className="text-xs text-muted-foreground mt-0.5">{generated.legalBasis}</p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleCopyAct}
              className="g-btn-tonal inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold cursor-pointer whitespace-nowrap"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-status-success" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Copié' : 'Copier'}</span>
            </button>
            <button
              type="button"
              onClick={() =>
                downloadWordAct(
                  `socialeg-${actType.toLowerCase()}`,
                  generated.title,
                  generated.content
                )
              }
              className="g-btn-primary inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold cursor-pointer whitespace-nowrap"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Télécharger Word (.doc)</span>
            </button>
          </div>
        </div>

        {generated.warnings.length > 0 && (
          <div className="mt-4 space-y-2 no-print">
            {generated.warnings.map((w, i) => (
              <div
                key={i}
                className="p-3 rounded-lg bg-status-danger-subtle text-status-danger text-xs flex items-start gap-2"
              >
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{w}</span>
              </div>
            ))}
          </div>
        )}

        <div className="mt-4 p-5 sm:p-7 rounded-xl bg-surface-secondary/50 border border-border-subtle">
          <pre className="whitespace-pre-wrap font-sans text-xs sm:text-[13.5px] leading-relaxed text-foreground">
            {generated.content}
          </pre>
        </div>

        {!hasProAccess && (
          <div className="mt-4 p-3.5 rounded-xl bg-surface-secondary border border-border-subtle flex flex-col sm:flex-row sm:items-center justify-between gap-3 no-print">
            <p className="text-xs text-muted-foreground">
              <strong className="text-foreground">Besoin d’autres modèles ? </strong>
              La bibliothèque <Link to="/modeles" className="text-brand-blue hover:underline font-medium">Modèles &amp; Actes RH</Link> inclut les contrats spécifiques, protocoles transactionnels et dossiers de licenciement économique.
            </p>
            <Link
              to="/abonnements"
              className="text-xs font-semibold text-brand-blue hover:underline whitespace-nowrap shrink-0"
            >
              Débloquer Socialeg Pro →
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}

// ============================================================================
// 5. WORKSPACE DIAGNOSTIC CONFORMITÉ RH & AUDIT SOCIAL EXPRESS
// ============================================================================

function ComplianceAuditWorkspace({ hasProAccess }: { hasProAccess: boolean }) {
  const [answers, setAnswers] = useState<Record<string, AuditAnswer>>(() => {
    const initial: Record<string, AuditAnswer> = {};
    COMPLIANCE_AUDIT_QUESTIONS.forEach((q, idx) => {
      initial[q.id] = idx % 3 === 0 ? 'OUI' : idx % 3 === 1 ? 'PARTIEL' : 'NON';
    });
    return initial;
  });

  const audit = useMemo(() => evaluateComplianceAudit(answers), [answers]);

  const setAnswer = (id: string, val: AuditAnswer) => {
    setAnswers((prev) => ({ ...prev, [id]: val }));
  };

  const summaryText = `DIAGNOSTIC CONFORMITÉ RH CÔTE D'IVOIRE (SOCIALEG)
Score global de conformité : ${audit.score} / 100 (${audit.levelLabel})
Actions prioritaires identifiées (${audit.priorityActions.length}) :
${audit.priorityActions
  .slice(0, 6)
  .map((a, i) => `${i + 1}. [${a.legalRef}] ${a.question} — Risque : ${a.riskSummary}`)
  .join('\n')}`;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Left: 12 Questions Checklist */}
      <div className="lg:col-span-7 bg-surface border border-border-subtle rounded-xl divide-y divide-border-subtle">
        {COMPLIANCE_AUDIT_QUESTIONS.map((q, idx) => {
          const val = answers[q.id] || 'PARTIEL';
          return (
            <div key={q.id} className="p-4 sm:p-5">
              <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-muted-foreground">
                <span>
                  <span className="font-mono font-semibold text-brand-blue mr-1.5">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  {q.pillar}
                </span>
                <span className="font-mono">{q.legalRef}</span>
              </div>
              <p className="text-sm font-medium text-foreground mt-1.5 leading-snug">{q.question}</p>
              <div className="mt-3 flex flex-wrap items-center gap-2">
                {(
                  [
                    { id: 'OUI', label: 'Conforme' },
                    { id: 'PARTIEL', label: 'En cours / Partiel' },
                    { id: 'NON', label: 'Non conforme' },
                  ] as { id: AuditAnswer; label: string }[]
                ).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setAnswer(q.id, opt.id)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md border cursor-pointer transition-colors ${
                      val === opt.id
                        ? opt.id === 'OUI'
                          ? 'bg-status-success text-white border-status-success'
                          : opt.id === 'NON'
                            ? 'bg-status-danger text-white border-status-danger'
                            : 'bg-primary text-white border-primary'
                        : 'bg-surface-secondary/70 text-foreground border-border-subtle hover:bg-surface-hover'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      {/* Right: Sticky Score & Priority Action Plan */}
      <div className="lg:col-span-5 lg:sticky lg:top-24 bg-surface border border-border-subtle rounded-xl p-5 sm:p-6">
        <div className="bg-primary text-white rounded-xl p-5">
          <div className="flex items-end justify-between gap-3">
            <div>
              <p className="text-xs text-white/75">Score de conformité sociale</p>
              <p className="font-mono text-4xl font-bold text-white mt-1 tabular-nums">
                {audit.score}
                <span className="text-lg text-white/60 font-normal"> / 100</span>
              </p>
            </div>
            <span
              className={`text-xs font-semibold ${
                audit.level === 'CONFORME'
                  ? 'text-[#6EE7B7]'
                  : audit.level === 'CRITIQUE'
                    ? 'text-[#FCA5A5]'
                    : 'text-[#E9A23B]'
              }`}
            >
              {audit.level === 'CONFORME'
                ? 'Risque maîtrisé'
                : audit.level === 'CRITIQUE'
                  ? 'Risque critique'
                  : 'Risque modéré'}
            </span>
          </div>
          <p className="text-xs text-white/80 mt-2 leading-relaxed">{audit.levelLabel}</p>
        </div>

        {/* Pillar Breakdown */}
        <div className="mt-5 space-y-3">
          <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Conformité par pilier
          </h4>
          {Object.entries(audit.pillarScores).map(([pillar, stat]) => {
            const pct = stat.max > 0 ? Math.round((stat.score / stat.max) * 100) : 0;
            return (
              <div key={pillar}>
                <div className="flex justify-between text-xs mb-1">
                  <span className="font-medium text-foreground">{pillar}</span>
                  <span className="font-mono text-muted-foreground tabular-nums">{pct} %</span>
                </div>
                <div className="h-2 bg-surface-secondary rounded-full overflow-hidden">
                  <div
                    className={`h-full transition-all duration-300 ${
                      pct >= 80
                        ? 'bg-status-success'
                        : pct >= 50
                          ? 'bg-brand-blue'
                          : 'bg-status-danger'
                    }`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>

        {/* Priority Action Plan */}
        <div className="mt-6 pt-4 border-t border-border-subtle">
          <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3">
            Plan d’action prioritaire ({audit.priorityActions.length} point{audit.priorityActions.length > 1 ? 's' : ''})
          </h4>
          {audit.priorityActions.length === 0 ? (
            <div className="p-3.5 rounded-xl bg-status-success-subtle text-status-success text-xs flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>Toutes les obligations vérifiées sont déclarées conformes.</span>
            </div>
          ) : (
            <ul className="space-y-2.5 max-h-72 overflow-y-auto pr-1">
              {audit.priorityActions.slice(0, 5).map((item) => (
                <li
                  key={item.id}
                  className="p-3 rounded-lg bg-surface-secondary/70 border border-border-subtle text-xs"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono font-semibold text-foreground">{item.legalRef}</span>
                    <span
                      className={`font-semibold ${
                        answers[item.id] === 'NON' ? 'text-status-danger' : 'text-status-warning'
                      }`}
                    >
                      {answers[item.id] === 'NON' ? 'Priorité haute' : 'À finaliser'}
                    </span>
                  </div>
                  <p className="text-muted-foreground mt-1 leading-relaxed">{item.riskSummary}</p>
                  <Link
                    to={item.articleRoute}
                    className="inline-block mt-1.5 text-brand-blue font-medium hover:underline"
                  >
                    Consulter la référence légale →
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>

        <ToolResultActions
          summaryText={summaryText}
          hasProAccess={hasProAccess}
          proHint="accédez aux 98 fiches pratiques de mise en conformité Inspection du travail et CNPS."
        />
      </div>
    </div>
  );
}

// ============================================================================
// 6. WORKSPACE PÉRIODE D'ESSAI, PRÉAVIS & ÉCHÉANCIER PROCÉDURAL
// ============================================================================

function DeadlinesCalculatorWorkspace() {
  const today = new Date().toISOString().slice(0, 10);
  const [startDate, setStartDate] = useState(today);
  const [trialCategory, setTrialCategory] = useState<TrialCategoryCI>('CADRE');
  const [noticeStartDate, setNoticeStartDate] = useState(today);
  const [noticeCategory, setNoticeCategory] = useState<EmployeeCategoryCI>('CADRE');
  const [seniorityYears, setSeniorityYears] = useState(4);

  const result = useMemo(
    () =>
      calculateTrialAndNoticeDeadlines({
        startDate,
        trialCategory,
        noticeStartDate,
        noticeCategory,
        seniorityYears,
      }),
    [startDate, trialCategory, noticeStartDate, noticeCategory, seniorityYears]
  );

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Module A: Période d'essai */}
      <div className="bg-surface border border-border-subtle rounded-xl p-5 sm:p-6 flex flex-col justify-between">
        <div>
          <p className="text-xs font-mono text-brand-blue">Art. 14.5 CT · Décret n° 96-195</p>
          <h3 className="font-serif text-xl font-semibold text-foreground mt-1">
            Échéancier de période d’essai
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-4">
            <div>
              <label htmlFor="dl-start" className="block text-xs font-medium text-foreground mb-1">
                Date de prise de poste
              </label>
              <input
                id="dl-start"
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-surface border border-border rounded-lg"
              />
            </div>
            <div>
              <label htmlFor="dl-tcat" className="block text-xs font-medium text-foreground mb-1">
                Catégorie du poste
              </label>
              <select
                id="dl-tcat"
                value={trialCategory}
                onChange={(e) => setTrialCategory(e.target.value as TrialCategoryCI)}
                className="w-full px-3 py-2 text-sm bg-surface border border-border rounded-lg"
              >
                <option value="JOURNALIER">Journalier / Horaire (8 jours)</option>
                <option value="MENSUEL_OUVRIER">Ouvrier / Employé mensuel (1 mois)</option>
                <option value="AGENT_MAITRISE">Agent de maîtrise / Tech. (2 mois)</option>
                <option value="CADRE">Cadre / Ingénieur (3 mois)</option>
                <option value="CADRE_SUPERIEUR">Cadre supérieur (6 mois)</option>
              </select>
            </div>
          </div>

          <dl className="mt-5 divide-y divide-border-subtle border-y border-border-subtle text-sm">
            <div className="py-3 flex justify-between gap-3">
              <dt className="text-muted-foreground">Durée initiale maximale</dt>
              <dd className="font-mono font-semibold text-foreground">{result.trialDurationLabel}</dd>
            </div>
            <div className="py-3 flex justify-between gap-3">
              <dt className="text-muted-foreground">Fin de la période initiale</dt>
              <dd className="font-mono font-semibold text-brand-blue">{result.trialEndDate}</dd>
            </div>
            <div className="py-3 flex justify-between gap-3">
              <dt className="text-muted-foreground">Date limite notification renouvellement</dt>
              <dd className="font-mono font-medium text-status-warning text-right">
                {result.renewalNoticeDeadline}
              </dd>
            </div>
            <div className="py-3 flex justify-between gap-3">
              <dt className="text-muted-foreground">Plafond absolu (après 1 renouvellement écrit)</dt>
              <dd className="font-mono font-semibold text-foreground">{result.trialMaxWithRenewalEndDate}</dd>
            </div>
          </dl>
        </div>

        <p className="mt-4 text-xs text-muted-foreground leading-relaxed">
          Rappel légal : le renouvellement de la période d’essai n’est jamais tacite ; il doit être notifié par écrit avant l’expiration de la première période.
        </p>
      </div>

      {/* Module B: Préavis & Sortie */}
      <div className="bg-surface border border-border-subtle rounded-xl p-5 sm:p-6 flex flex-col justify-between">
        <div>
          <p className="text-xs font-mono text-brand-blue">Art. 18.4 CT · Art. 34 &amp; 35 CCI 1977</p>
          <h3 className="font-serif text-xl font-semibold text-foreground mt-1">
            Calculateur de préavis &amp; date de sortie
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-4">
            <div>
              <label htmlFor="dl-nstart" className="block text-xs font-medium text-foreground mb-1">
                Notification écrite
              </label>
              <input
                id="dl-nstart"
                type="date"
                value={noticeStartDate}
                onChange={(e) => setNoticeStartDate(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-surface border border-border rounded-lg"
              />
            </div>
            <div>
              <label htmlFor="dl-ncat" className="block text-xs font-medium text-foreground mb-1">
                Catégorie
              </label>
              <select
                id="dl-ncat"
                value={noticeCategory}
                onChange={(e) => setNoticeCategory(e.target.value as EmployeeCategoryCI)}
                className="w-full px-3 py-2 text-sm bg-surface border border-border rounded-lg"
              >
                <option value="OUVRIER_EMPLOYE">Ouvrier / Employé</option>
                <option value="AGENT_MAITRISE">Agent maîtrise</option>
                <option value="CADRE">Cadre / Ingénieur</option>
              </select>
            </div>
            <div>
              <label htmlFor="dl-sen" className="block text-xs font-medium text-foreground mb-1">
                Ancienneté (ans)
              </label>
              <input
                id="dl-sen"
                type="number"
                min={0}
                max={40}
                value={seniorityYears}
                onChange={(e) => setSeniorityYears(Math.max(0, Number(e.target.value)))}
                className="w-full px-3 py-2 text-sm bg-surface border border-border rounded-lg tabular-nums"
              />
            </div>
          </div>

          <dl className="mt-5 divide-y divide-border-subtle border-y border-border-subtle text-sm">
            <div className="py-3 flex justify-between gap-3">
              <dt className="text-muted-foreground">Durée légale du préavis</dt>
              <dd className="font-mono font-semibold text-foreground tabular-nums">
                {result.noticeDurationMonths} mois
              </dd>
            </div>
            <div className="py-3 flex justify-between gap-3">
              <dt className="text-muted-foreground">Date effective de fin de contrat</dt>
              <dd className="font-mono font-semibold text-brand-blue">{result.noticeEndDate}</dd>
            </div>
            <div className="py-3 flex justify-between gap-3">
              <dt className="text-muted-foreground">Jours payés recherche d’emploi (Art. 35 CCI)</dt>
              <dd className="font-mono font-semibold text-status-success tabular-nums">
                {result.jobSearchDaysPerWeek} jours / semaine
              </dd>
            </div>
            <div className="py-3 flex justify-between gap-3">
              <dt className="text-muted-foreground">Prescription action en paiement de salaire</dt>
              <dd className="font-mono font-medium text-foreground">2 ans (Art. 33.5 CT)</dd>
            </div>
          </dl>
        </div>

        <div className="mt-4 flex items-center justify-between text-xs">
          <span className="text-muted-foreground">Préavis non respecté = indemnité compensatrice égale.</span>
          <Link to="/outils/licenciement" className="text-brand-blue font-semibold hover:underline whitespace-nowrap">
            Chiffrer le STC →
          </Link>
        </div>
      </div>
    </div>
  );
}
