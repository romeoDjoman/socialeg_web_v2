import React from 'react';
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  Calendar,
  CheckCircle2,
  Crown,
  DatabaseBackup,
  FileText,
  History,
  Mail,
  Receipt,
  Scale,
  ShieldCheck,
  Users,
} from 'lucide-react';
import type { AdminResourceKey } from '../../lib/adminEngine';
import { FEATURES } from '../../config/features';
import { WORKFLOW_LABELS } from '../LegalBadges';
import { formatFrenchDate } from '../../lib/versionDiff';
import type { EditorialWorkflowStatus, UserRole } from '../../types/legal';

export interface AdminOverviewPayload {
  counts: Record<string, number>;
  workflowBreakdown: Record<string, number>;
  domainBreakdown: Record<string, number>;
  recentAudit: Array<{
    id: string;
    timestamp: string;
    actor: string;
    role: string;
    action: string;
    resourceType: string;
    target: string;
    details: string;
  }>;
  pendingReports: Array<{
    id: string;
    documentRef: string;
    category: string;
    status: string;
    description: string;
    createdAt: string;
  }>;
  pendingDocuments: Array<{
    id: string;
    reference: string;
    title: string;
    workflowStatus: EditorialWorkflowStatus;
  }>;
  recentContacts: Array<{
    id: string;
    senderName: string;
    subject: string;
    status: string;
    createdAt: string;
  }>;
}

interface FilamentDashboardProps {
  overview: AdminOverviewPayload | null;
  loading: boolean;
  userRole: UserRole;
  onNavigateResource: (key: AdminResourceKey) => void;
  onReseedCorpus: () => Promise<void>;
  reseeding: boolean;
}

export function FilamentDashboard({
  overview,
  loading,
  userRole,
  onNavigateResource,
  onReseedCorpus,
  reseeding,
}: FilamentDashboardProps) {
  if (loading || !overview) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="h-28 g-card-elevated" />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 h-72 g-card-elevated" />
          <div className="lg:col-span-5 h-72 g-card-elevated" />
        </div>
      </div>
    );
  }

  const c = overview.counts;
  const totalCorpusRecords =
    (c.legal_codes || 0) +
    (c.code_articles || 0) +
    (c.legal_documents || 0) +
    (c.court_decisions || 0) +
    (c.collective_agreements || 0) +
    (c.international_instruments || 0) +
    (c.topic_dossiers || 0) +
    (c.news_articles || 0) +
    (c.analyses || 0) +
    (c.magazines || 0) +
    (c.practical_resources || 0) +
    (c.glossary_entries || 0);

  const pendingWorkflowCount =
    (overview.workflowBreakdown.BROUILLON || 0) +
    (overview.workflowBreakdown.IMPORTE || 0) +
    (overview.workflowBreakdown.EN_VERIFICATION || 0) +
    (overview.workflowBreakdown.VALIDE || 0);

  const statsCards = [
    {
      label: 'Entrées du corpus juridique',
      value: totalCorpusRecords,
      sub: `${c.legal_codes || 0} codes · ${c.code_articles || 0} articles · ${c.legal_documents || 0} textes`,
      icon: BookOpen,
      target: 'code_articles' as AdminResourceKey,
      accent: 'text-primary bg-primary-subtle',
    },
    {
      label: 'Abonnements Pro actifs',
      value: c.active_subscriptions || 0,
      sub: `${(c.total_revenue_xof || 0).toLocaleString('fr-FR')} FCFA encaissés · ${c.payments || 0} paiement(s)`,
      icon: Crown,
      target: 'subscriptions' as AdminResourceKey,
      accent: 'text-status-success bg-status-success-subtle',
    },
    {
      label: FEATURES.EXPERTS_ENABLED ? 'Doctrine, Revues & Experts' : 'Doctrine & Revues PDF',
      value: (c.analyses || 0) + (c.magazines || 0),
      sub: FEATURES.EXPERTS_ENABLED
        ? `${c.analyses || 0} analyses · ${c.magazines || 0} revues · ${c.experts || 0} experts`
        : `${c.analyses || 0} analyses · ${c.magazines || 0} revues PDF`,
      icon: Receipt,
      target: 'analyses' as AdminResourceKey,
      accent: 'text-primary bg-primary-subtle',
    },
    {
      label: FEATURES.EXPERTS_ENABLED ? 'RDV & Modération ouverts' : 'Modération & Signalements',
      value:
        (FEATURES.EXPERTS_ENABLED ? c.pending_appointments || 0 : 0) +
        (c.open_error_reports || 0) +
        (c.new_contact_messages || 0),
      sub: FEATURES.EXPERTS_ENABLED
        ? `${c.pending_appointments || 0} RDV · ${c.open_error_reports || 0} signalement(s) · ${c.new_contact_messages || 0} msg`
        : `${c.open_error_reports || 0} signalement(s) · ${c.new_contact_messages || 0} message(s)`,
      icon: FEATURES.EXPERTS_ENABLED ? Calendar : AlertTriangle,
      target: (FEATURES.EXPERTS_ENABLED ? 'appointments' : 'error_reports') as AdminResourceKey,
      accent: 'text-status-warning bg-status-warning-subtle',
    },
  ];

  const corpusBars: Array<{ key: AdminResourceKey; label: string; count: number }> = [
    { key: 'code_articles', label: 'Articles de codes', count: c.code_articles || 0 },
    { key: 'practical_resources', label: 'Modèles & Fiches pratiques', count: c.practical_resources || 0 },
    { key: 'legal_documents', label: 'Lois, ordonnances, décrets & arrêtés', count: c.legal_documents || 0 },
    { key: 'glossary_entries', label: 'Glossaire juridique A–Z', count: c.glossary_entries || 0 },
    { key: 'topic_dossiers', label: 'Dossiers thématiques', count: c.topic_dossiers || 0 },
    { key: 'analyses', label: 'Analyses & Doctrine', count: c.analyses || 0 },
    { key: 'news_articles', label: 'Actualités juridiques', count: c.news_articles || 0 },
    { key: 'magazines', label: 'Revues & Magazines PDF', count: c.magazines || 0 },
    ...(FEATURES.EXPERTS_ENABLED
      ? [{ key: 'experts' as AdminResourceKey, label: 'Annuaire d’experts', count: c.experts || 0 }]
      : []),
    { key: 'official_sources', label: 'Sources officielles', count: c.official_sources || 0 },
    { key: 'international_instruments', label: 'Normes internationales (OIT)', count: c.international_instruments || 0 },
    { key: 'court_decisions', label: 'Jurisprudence sociale', count: c.court_decisions || 0 },
    { key: 'collective_agreements', label: 'Conventions collectives', count: c.collective_agreements || 0 },
    { key: 'legal_codes', label: 'Codes officiels', count: c.legal_codes || 0 },
  ];
  const maxCorpus = Math.max(1, ...corpusBars.map((b) => b.count));

  const workflowStages: EditorialWorkflowStatus[] = [
    'BROUILLON',
    'IMPORTE',
    'EN_VERIFICATION',
    'VALIDE',
    'PUBLIE',
    'ARCHIVE',
  ];

  return (
    <div className="space-y-6">
      {/* Filament KPI Stats Overview */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {statsCards.map((card) => {
          const Icon = card.icon;
          return (
            <button
              key={card.label}
              type="button"
              onClick={() => onNavigateResource(card.target)}
              className="g-card-elevated-interactive group text-left p-5 cursor-pointer"
            >
              <div className="flex items-start justify-between gap-3">
                <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{card.label}</p>
                <span className={`w-9 h-9 rounded-md flex items-center justify-center shrink-0 ${card.accent}`}>
                  <Icon className="w-4 h-4" aria-hidden="true" />
                </span>
              </div>
              <p className="font-serif text-3xl font-semibold text-foreground mt-2 tabular-nums">
                {card.value}
              </p>
              <div className="mt-2 flex items-center justify-between gap-2 text-xs text-muted-foreground">
                <span className="truncate">{card.sub}</span>
                <ArrowRight className="w-3.5 h-3.5 shrink-0 text-primary group-hover:text-foreground group-hover:translate-x-0.5 transition-all" />
              </div>
            </button>
          );
        })}
      </div>

      {/* Main Widgets Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Corpus Distribution Widget */}
        <section className="lg:col-span-7 g-card-elevated p-6">
          <div className="flex items-center justify-between gap-4 pb-4 border-b border-border">
            <div>
              <h2 className="font-serif text-xl font-semibold text-foreground">
                Couverture complète du corpus PostgreSQL
              </h2>
              <p className="text-xs text-muted-foreground mt-0.5">
                Cliquez sur une ressource pour ouvrir son gestionnaire CRUD complet.
              </p>
            </div>
            <Scale className="w-5 h-5 text-primary/60 shrink-0" aria-hidden="true" />
          </div>

          <div className="mt-4 space-y-2.5">
            {corpusBars.map((bar) => (
              <button
                key={bar.key}
                type="button"
                onClick={() => onNavigateResource(bar.key)}
                className="w-full text-left group px-2.5 py-1.5 -mx-2.5 rounded-md hover:bg-primary-subtle/40 transition-colors cursor-pointer"
              >
                <div className="flex items-center justify-between text-xs mb-1">
                  <span className="font-medium text-foreground group-hover:text-foreground">{bar.label}</span>
                  <span className="font-mono font-semibold text-primary group-hover:text-foreground tabular-nums">{bar.count}</span>
                </div>
                <div className="h-2 rounded-full bg-surface-secondary overflow-hidden">
                  <div
                    className="h-full rounded-full bg-primary group-hover:bg-primary-hover transition-all"
                    style={{ width: `${Math.max(4, Math.round((bar.count / maxCorpus) * 100))}%` }}
                  />
                </div>
              </button>
            ))}
          </div>
        </section>

        {/* Editorial Pipeline & Action Queues */}
        <div className="lg:col-span-5 space-y-6">
          <section className="g-card-elevated p-6">
            <div className="flex items-center justify-between gap-2 pb-4 border-b border-border">
              <div>
                <h2 className="font-serif text-xl font-semibold text-foreground">Pipeline éditorial</h2>
                <p className="text-xs text-muted-foreground mt-0.5">Cycle de validation des lois et règlements</p>
              </div>
              <ShieldCheck className="w-5 h-5 text-primary/60 shrink-0" aria-hidden="true" />
            </div>

            <div className="grid grid-cols-2 gap-2.5 mt-4">
              {workflowStages.map((st) => {
                const meta = WORKFLOW_LABELS[st];
                const total = overview.workflowBreakdown[st] || 0;
                return (
                  <button
                    key={st}
                    type="button"
                    onClick={() => onNavigateResource('legal_documents')}
                    className="text-left p-3 rounded-md bg-surface-secondary hover:bg-primary-subtle transition-all cursor-pointer"
                  >
                    <p className={`text-xs font-semibold ${meta.colorClass}`}>{meta.label}</p>
                    <p className="font-serif text-2xl font-semibold text-foreground mt-1 tabular-nums">{total}</p>
                  </button>
                );
              })}
            </div>
          </section>

          <section className="g-card-elevated p-6">
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-border">
              <h2 className="font-serif text-lg font-semibold text-foreground">Files à traiter</h2>
              <button
                type="button"
                onClick={() => onNavigateResource('error_reports')}
                className="text-xs font-medium text-primary hover:underline cursor-pointer"
              >
                Tout voir →
              </button>
            </div>

            <div className="mt-3 space-y-2.5">
              {overview.pendingReports.length === 0 && overview.recentContacts.length === 0 ? (
                <div className="flex items-center gap-2 text-xs text-status-success bg-surface-secondary rounded-md p-3">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>Tous les signalements et messages sont à jour.</span>
                </div>
              ) : (
                <>
                  {overview.pendingReports.slice(0, 3).map((rep) => (
                    <button
                      key={rep.id}
                      type="button"
                      onClick={() => onNavigateResource('error_reports')}
                      className="w-full text-left p-3 rounded-md bg-surface-secondary hover:bg-primary-subtle/40 transition-colors cursor-pointer"
                    >
                      <div className="flex items-center justify-between gap-2 text-[11px] text-muted-foreground">
                        <span className="font-mono font-semibold text-status-warning">{rep.category}</span>
                        <span className="tabular-nums">{formatFrenchDate(rep.createdAt.slice(0, 10))}</span>
                      </div>
                      <p className="text-sm font-medium text-foreground mt-0.5 truncate">{rep.documentRef}</p>
                    </button>
                  ))}
                  {overview.recentContacts.slice(0, 2).map((msg) => (
                    <button
                      key={msg.id}
                      type="button"
                      onClick={() => onNavigateResource('contact_messages')}
                      className="w-full text-left p-3 rounded-md bg-surface-secondary hover:bg-primary-subtle/40 transition-colors cursor-pointer"
                    >
                      <div className="flex items-center justify-between gap-2 text-[11px] text-muted-foreground">
                        <span className="inline-flex items-center gap-1 font-semibold text-primary">
                          <Mail className="w-3 h-3" /> {msg.senderName}
                        </span>
                        <span className="font-mono">{msg.status}</span>
                      </div>
                      <p className="text-sm font-medium text-foreground mt-0.5 truncate">{msg.subject}</p>
                    </button>
                  ))}
                </>
              )}
            </div>
          </section>
        </div>
      </div>

      {/* Bottom Row: Immutable Audit Trail + Maintenance */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <section className="lg:col-span-8 g-card-elevated overflow-hidden">
          <div className="px-6 py-4 bg-surface-secondary border-b border-border flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-primary">
              <History className="w-4 h-4" aria-hidden="true" />
              <h2 className="font-serif text-lg font-semibold text-foreground">Activité récente (Journal d’audit immuable)</h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigateResource('audit_logs')}
              className="text-xs font-medium text-primary hover:underline cursor-pointer"
            >
              Ouvrir le journal complet →
            </button>
          </div>
          <div className="divide-y divide-border">
            {overview.recentAudit.slice(0, 8).map((log) => (
              <div key={log.id} className="px-6 py-3 flex flex-wrap items-center justify-between gap-3 text-xs">
                <div className="min-w-0">
                  <span className="font-mono font-semibold text-primary">{log.action}</span>
                  <span className="text-muted-foreground mx-1.5">·</span>
                  <span className="font-medium text-foreground">{log.target}</span>
                  <p className="text-muted-foreground mt-0.5 truncate">{log.details}</p>
                </div>
                <div className="text-right text-[11px] text-muted-foreground shrink-0 tabular-nums">
                  <p className="font-medium text-foreground">{log.actor}</p>
                  <p>{log.timestamp.replace('T', ' ').slice(0, 16)}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="lg:col-span-4 g-card-elevated p-6 flex flex-col justify-between gap-4">
          <div>
            <h2 className="font-serif text-lg font-semibold text-foreground">Actions rapides & Maintenance</h2>
            <p className="text-xs text-muted-foreground mt-1 leading-relaxed">
              Accès direct aux modules transverses de gouvernance, de configuration globale et de synchronisation du corpus de référence.
            </p>
            <div className="mt-4 space-y-2">
              <button
                type="button"
                onClick={() => onNavigateResource('site_settings')}
                className="w-full text-left px-3.5 py-2.5 text-xs font-medium bg-primary-subtle rounded-md text-primary hover:bg-primary-subtle-hover hover:text-primary cursor-pointer flex items-center justify-between transition-colors"
              >
                <span>Paramètres plateforme & mentions JORCI</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => onNavigateResource('official_sources')}
                className="w-full text-left px-3.5 py-2.5 text-xs font-medium bg-primary-subtle rounded-md text-primary hover:bg-primary-subtle-hover hover:text-primary cursor-pointer flex items-center justify-between transition-colors"
              >
                <span>Registre des sources officielles</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => onNavigateResource('users')}
                className="w-full text-left px-3.5 py-2.5 text-xs font-medium bg-primary-subtle rounded-md text-primary hover:bg-primary-subtle-hover hover:text-primary cursor-pointer flex items-center justify-between transition-colors"
              >
                <span>Gestion des comptes & rôles RBAC</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {userRole === 'SUPER_ADMIN' && (
            <div className="pt-4 border-t border-border">
              <button
                type="button"
                disabled={reseeding}
                onClick={onReseedCorpus}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-medium bg-primary text-white rounded-md hover:bg-primary-hover disabled:opacity-60 cursor-pointer transition-colors"
              >
                <DatabaseBackup className="w-4 h-4" aria-hidden="true" />
                <span>{reseeding ? 'Vérification du corpus…' : 'Compléter les textes de référence manquants'}</span>
              </button>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
