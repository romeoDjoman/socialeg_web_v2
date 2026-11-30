import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Check } from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  calculatePayrollCI,
  calculateSeverancePackage,
  formatFCFA,
} from '../lib/hrCalculators';

export function BusinessToolsShowcase() {
  const { siteSettings, hrTools, hrRates, editorialMedia, subscriptionsEnabled } = useApp();
  const [demoTab, setDemoTab] = useState<'licenciement' | 'paie'>('licenciement');
  const [salary, setSalary] = useState<number>(450000);
  const [years, setYears] = useState<number>(6);
  const [fiscalParts, setFiscalParts] = useState<number>(2);
  const [imgFailed, setImgFailed] = useState(false);

  const activeTools = useMemo(() => hrTools.filter((t) => t.isActive !== false), [hrTools]);

  const eyebrow = siteSettings.tools_section_eyebrow?.trim() || 'Suite métier RH & Juridique · Côte d’Ivoire';
  const sectionTitle = siteSettings.tools_section_title?.trim() || 'Simulateurs RH et outils opérationnels';
  const sectionSubtitle =
    siteSettings.tools_section_subtitle?.trim() ||
    'Passez de la consultation des textes à l’exécution sécurisée : calculez une paie ITS 2024, chiffrez un solde de tout compte, générez un contrat conforme ou auditez vos obligations CNPS en quelques secondes.';

  const severanceDemo = useMemo(
    () =>
      calculateSeverancePackage(
        {
          monthlyGrossSalary: salary,
          categoryMinimumSalary: Math.round(salary * 0.7),
          yearsOfService: years,
          monthsOfService: 0,
          category: salary >= 400000 ? 'CADRE' : 'AGENT_MAITRISE',
          reason: 'INDIVIDUEL',
          noticeWorked: false,
          unusedLeaveDays: 15,
          monthsWorkedInYear: 6,
          gratificationRatePercent: 75,
        },
        hrRates
      ),
    [salary, years, hrRates]
  );

  const payrollDemo = useMemo(
    () =>
      calculatePayrollCI(
        {
          baseSalary: Math.round(salary * 0.65),
          sursalaire: Math.round(salary * 0.35),
          transportAllowance: hrRates.primeTransportExoneree,
          fiscalParts,
          cmuBeneficiaries: 1,
          accidentRiskRate: 0.02,
        },
        hrRates
      ),
    [salary, fiscalParts, hrRates]
  );

  return (
    <section
      className="max-w-[1160px] mx-auto px-4 sm:px-6 pt-12 pb-6"
      aria-labelledby="heading-outils-metier"
    >
      {/* Section Header — Flat Google-style Hairline */}
      <div className="pb-5 border-b border-border-subtle flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-brand-blue">{eyebrow}</p>
          <h2
            id="heading-outils-metier"
            className="font-serif text-3xl sm:text-4xl font-semibold text-foreground mt-1 [text-wrap:balance]"
          >
            {sectionTitle}
          </h2>
          <p className="text-sm text-muted-foreground mt-1.5 max-w-2xl leading-relaxed">
            {sectionSubtitle}
          </p>
        </div>

        <div className="flex items-center gap-4 text-xs text-muted-foreground shrink-0">
          <span className="tabular-nums">{activeTools.length} outils conformes</span>
          <span aria-hidden="true" className="text-border">·</span>
          <Link
            to="/outils"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-brand-blue hover:underline whitespace-nowrap"
          >
            <span>Ouvrir tous les outils</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>
        </div>
      </div>

      {/* Asymmetric Product-Led Interactive Demo + Value Proof (12-Col Flat Hairline Split) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-px bg-border-subtle border-b border-border-subtle">
        {/* Left 7 Cols: Interactive Live Calculator Preview */}
        <div className="lg:col-span-7 bg-surface p-6 sm:p-7 flex flex-col justify-between">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-border-subtle">
              <div>
                <h3 className="font-serif text-lg sm:text-xl font-semibold text-foreground">
                  Testez un calcul en direct
                </h3>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Barèmes officiels ivoiriens appliqués instantanément — aucun compte requis.
                </p>
              </div>

              {/* Interactive Segmented Switcher */}
              <div
                role="tablist"
                aria-label="Choisir une simulation rapide"
                className="inline-flex items-center gap-1 p-1 bg-surface-secondary rounded-lg shrink-0"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={demoTab === 'licenciement'}
                  onClick={() => setDemoTab('licenciement')}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap cursor-pointer transition-colors ${
                    demoTab === 'licenciement'
                      ? 'bg-surface text-foreground font-semibold'
                      : 'text-muted-foreground hover:text-foreground'
                  }`}
                >
                  Licenciement &amp; STC
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={demoTab === 'paie'}
                  onClick={() => setDemoTab('paie')}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap cursor-pointer transition-colors ${
                    demoTab === 'paie'
                      ? 'bg-surface text-foreground font-semibold'
                      : 'text-muted-foreground hover:text-foreground'
                  }`}
                >
                  Paie Net &amp; ITS 2024
                </button>
              </div>
            </div>

            {/* Interactive Controls */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 mt-5">
              <div>
                <div className="flex items-center justify-between text-xs mb-2">
                  <label htmlFor="home-demo-salary" className="font-medium text-foreground">
                    Salaire mensuel brut
                  </label>
                  <span className="font-mono font-semibold text-brand-blue tabular-nums">
                    {formatFCFA(salary)}
                  </span>
                </div>
                <input
                  id="home-demo-salary"
                  type="range"
                  min={75000}
                  max={2500000}
                  step={25000}
                  value={salary}
                  onChange={(e) => setSalary(Number(e.target.value))}
                  className="w-full accent-[#2A4DD0] cursor-pointer"
                />
                <div className="flex justify-between text-[11px] text-muted-foreground mt-1 tabular-nums">
                  <span>{hrRates.smig.toLocaleString('fr-FR')} (SMIG)</span>
                  <span>2 500 000 FCFA</span>
                </div>
              </div>

              {demoTab === 'licenciement' ? (
                <div>
                  <div className="flex items-center justify-between text-xs mb-2">
                    <label htmlFor="home-demo-years" className="font-medium text-foreground">
                      Ancienneté dans l’entreprise
                    </label>
                    <span className="font-mono font-semibold text-brand-blue tabular-nums">
                      {years} {years > 1 ? 'ans' : 'an'}
                    </span>
                  </div>
                  <input
                    id="home-demo-years"
                    type="range"
                    min={1}
                    max={25}
                    step={1}
                    value={years}
                    onChange={(e) => setYears(Number(e.target.value))}
                    className="w-full accent-[#2A4DD0] cursor-pointer"
                  />
                  <div className="flex justify-between text-[11px] text-muted-foreground mt-1 tabular-nums">
                    <span>1 an (30 %)</span>
                    <span>10 ans (35 %)</span>
                    <span>25 ans (40 %)</span>
                  </div>
                </div>
              ) : (
                <div>
                  <div className="flex items-center justify-between text-xs mb-2">
                    <label htmlFor="home-demo-parts" className="font-medium text-foreground">
                      Parts fiscales (RICF)
                    </label>
                    <span className="font-mono font-semibold text-brand-blue tabular-nums">
                      {fiscalParts.toLocaleString('fr-FR')} {fiscalParts > 1 ? 'parts' : 'part'}
                    </span>
                  </div>
                  <input
                    id="home-demo-parts"
                    type="range"
                    min={1}
                    max={5}
                    step={0.5}
                    value={fiscalParts}
                    onChange={(e) => setFiscalParts(Number(e.target.value))}
                    className="w-full accent-[#2A4DD0] cursor-pointer"
                  />
                  <div className="flex justify-between text-[11px] text-muted-foreground mt-1 tabular-nums">
                    <span>1 part (Célibataire)</span>
                    <span>5 parts (Famille)</span>
                  </div>
                </div>
              )}
            </div>

            {/* Instant Calculated Results Strip */}
            {demoTab === 'licenciement' ? (
              <div className="mt-5 grid grid-cols-1 sm:grid-cols-3 gap-px bg-border-subtle border border-border-subtle rounded-xl overflow-hidden">
                <div className="bg-surface-secondary/70 p-4">
                  <p className="text-[11px] text-muted-foreground">Indemnité licenciement</p>
                  <p className="font-mono text-base sm:text-lg font-semibold text-foreground mt-1 tabular-nums">
                    {formatFCFA(severanceDemo.severanceIndemnity)}
                  </p>
                  <p className="text-[11px] text-muted-foreground mt-0.5">Art. 39 CCI 1977</p>
                </div>
                <div className="bg-surface-secondary/70 p-4">
                  <p className="text-[11px] text-muted-foreground">
                    Préavis ({severanceDemo.noticeMonths} mois)
                  </p>
                  <p className="font-mono text-base sm:text-lg font-semibold text-foreground mt-1 tabular-nums">
                    {formatFCFA(severanceDemo.noticeIndemnity)}
                  </p>
                  <p className="text-[11px] text-muted-foreground mt-0.5">Art. 34 CCI 1977</p>
                </div>
                <div className="bg-primary text-white p-4">
                  <p className="text-[11px] text-white/75">Solde estimé (avec congés)</p>
                  <p className="font-mono text-base sm:text-lg font-semibold text-white mt-1 tabular-nums">
                    {formatFCFA(severanceDemo.totalSettlement)}
                  </p>
                  <p className="text-[11px] text-[#E9A23B] mt-0.5">Hors dommages-intérêts</p>
                </div>
              </div>
            ) : (
              <div className="mt-5 grid grid-cols-1 sm:grid-cols-3 gap-px bg-border-subtle border border-border-subtle rounded-xl overflow-hidden">
                <div className="bg-primary text-white p-4">
                  <p className="text-[11px] text-white/75">Net à payer (+ transport)</p>
                  <p className="font-mono text-base sm:text-lg font-semibold text-white mt-1 tabular-nums">
                    {formatFCFA(payrollDemo.netSalaryToPay)}
                  </p>
                  <p className="text-[11px] text-[#E9A23B] mt-0.5 tabular-nums">
                    {payrollDemo.netToGrossPercent.toFixed(1)} % du brut versé
                  </p>
                </div>
                <div className="bg-surface-secondary/70 p-4">
                  <p className="text-[11px] text-muted-foreground">ITS 2024 + CNPS salarié</p>
                  <p className="font-mono text-base sm:text-lg font-semibold text-foreground mt-1 tabular-nums">
                    {formatFCFA(payrollDemo.itsNet + payrollDemo.cnpsRetirementEmployee)}
                  </p>
                  <p className="text-[11px] text-muted-foreground mt-0.5">
                    ITS net {formatFCFA(payrollDemo.itsNet)}
                  </p>
                </div>
                <div className="bg-surface-secondary/70 p-4">
                  <p className="text-[11px] text-muted-foreground">Coût total employeur</p>
                  <p className="font-mono text-base sm:text-lg font-semibold text-foreground mt-1 tabular-nums">
                    {formatFCFA(payrollDemo.totalEmployerCost)}
                  </p>
                  <p className="text-[11px] text-muted-foreground mt-0.5">
                    CNPS, PF, AT, FDFP &amp; CMU
                  </p>
                </div>
              </div>
            )}
          </div>

          <div className="mt-5 pt-4 border-t border-border-subtle flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs text-muted-foreground">
              {demoTab === 'licenciement'
                ? 'Base légale : Loi n° 2015-532 (Art. 18.16) · CCI 1977 (Art. 34, 39 & 53)'
                : `Base légale : Réforme ITS 2024 (Ord. 2023-719) · Plafond CNPS ${formatFCFA(hrRates.cnpsRetraitePlafond)}`}
            </span>
            <Link
              to={demoTab === 'licenciement' ? '/outils/licenciement' : '/outils/paie-cnps'}
              className="g-btn-primary inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-medium hover:no-underline whitespace-nowrap shrink-0"
            >
              <span>
                {demoTab === 'licenciement'
                  ? 'Affiner dans le simulateur complet'
                  : 'Ouvrir le bulletin détaillé'}
              </span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>
        </div>

        {/* Right 5 Cols: Executive Editorial Value Card */}
        <div className="lg:col-span-5 bg-surface-secondary/60 p-6 sm:p-7 flex flex-col justify-between">
          <div>
            <div className="relative h-40 w-full rounded-xl overflow-hidden bg-primary border border-border-subtle">
              {!imgFailed ? (
                <img
                  src={editorialMedia.outilsSimulateur}
                  alt="Direction des ressources humaines et pilotage paie en Côte d'Ivoire"
                  referrerPolicy="no-referrer"
                  onError={() => setImgFailed(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full bg-gradient-to-br from-[#0B0D12] to-[#1D222C]" />
              )}
              <div
                className="absolute inset-0 bg-gradient-to-t from-[#0B0D12]/85 via-[#0B0D12]/25 to-transparent"
                aria-hidden="true"
              />
              <div className="absolute bottom-3 left-3.5 right-3.5 text-white">
                <p className="text-[11px] text-white/80">
                  Pensé pour les équipes RH, DAF &amp; Juristes
                </p>
                <p className="font-serif text-base font-semibold leading-snug mt-0.5">
                  Zéro erreur de barème, zéro contentieux évitable
                </p>
              </div>
            </div>

            <ul className="mt-5 space-y-2.5 text-sm text-foreground">
              <li className="flex items-start gap-2.5">
                <Check className="w-4 h-4 text-status-success shrink-0 mt-0.5" aria-hidden="true" />
                <span>
                  <strong className="font-semibold">100 % aligné sur le droit ivoirien</strong> — Code du travail 2015, CCI 1977, ITS 2024 et taux IPS-CNPS.
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <Check className="w-4 h-4 text-status-success shrink-0 mt-0.5" aria-hidden="true" />
                <span>
                  <strong className="font-semibold">Chaque chiffre relié à son article</strong> — vérifiez la source officielle en 1 clic avant validation.
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <Check className="w-4 h-4 text-status-success shrink-0 mt-0.5" aria-hidden="true" />
                <span>
                  <strong className="font-semibold">Livrables prêts pour votre direction</strong> — impression PDF propre, récapitulatif copiable et contrats Word (.doc).
                </span>
              </li>
            </ul>
          </div>

          <div className="mt-6 pt-4 border-t border-border-subtle flex items-center justify-between gap-3">
            <span className="text-xs text-muted-foreground">
              Essai immédiat · Exports illimités Pro
            </span>
            {subscriptionsEnabled && (
              <Link
                to="/abonnements"
                className="text-xs font-semibold text-brand-blue hover:underline whitespace-nowrap"
              >
                Découvrir Socialeg Pro →
              </Link>
            )}
          </div>
        </div>
      </div>

      {/* 6-Tool Business Suite Flat Grid (3x2 Hairline Architecture — Zero Heavy Shadows) */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-px bg-border-subtle border-b border-border-subtle">
        {activeTools.map((tool) => (
          <Link
            key={tool.slug}
            to={`/outils/${tool.slug}`}
            className="group bg-surface hover:bg-surface-secondary/70 transition-colors p-5 sm:p-6 flex flex-col justify-between hover:no-underline"
          >
            <div>
              <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground tabular-nums">
                <span className="font-mono font-semibold text-brand-blue">{tool.indexCode}</span>
                <span className="truncate">{tool.audience}</span>
              </div>

              <h3 className="font-serif text-lg font-semibold text-foreground group-hover:text-brand-blue transition-colors mt-2 leading-snug">
                {tool.title}
              </h3>

              <p className="text-xs sm:text-sm text-muted-foreground mt-1.5 leading-relaxed">
                {tool.benefit}
              </p>
            </div>

            <div className="mt-4 pt-3 border-t border-border-subtle flex items-center justify-between gap-2">
              <span className="text-[11px] font-mono text-muted-foreground truncate">
                {tool.legalRef}
              </span>
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-brand-blue whitespace-nowrap shrink-0">
                <span>{tool.ctaLabel}</span>
                <ArrowRight
                  className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform"
                  aria-hidden="true"
                />
              </span>
            </div>
          </Link>
        ))}
      </div>

      {/* Claim-to-Proof Adjacency Strip (B2B Campaign Value Summary) */}
      <div className="bg-surface-secondary/50 border-b border-border-subtle px-5 sm:px-7 py-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs text-muted-foreground">
          <span className="font-semibold text-foreground">
            Utilisé au quotidien par :
          </span>
          <span>DRH &amp; Responsables paie</span>
          <span aria-hidden="true" className="text-border">·</span>
          <span>Dirigeants PME / PMI &amp; DAF</span>
          <span aria-hidden="true" className="text-border">·</span>
          <span>Juristes, Avocats &amp; Cabinets comptables</span>
        </div>
        <Link
          to="/outils/audit-conformite"
          className="text-xs font-semibold text-brand-blue hover:underline whitespace-nowrap shrink-0"
        >
          Faire mon diagnostic conformité RH gratuit →
        </Link>
      </div>
    </section>
  );
}
