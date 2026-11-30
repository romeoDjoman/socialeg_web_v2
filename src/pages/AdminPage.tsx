import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  Bell,
  Bookmark,
  BookMarked,
  BookOpen,
  Briefcase,
  Calculator,
  Calendar,
  ChevronRight,
  CreditCard,
  Crown,
  ExternalLink,
  FileCode2,
  FileSpreadsheet,
  FileText,
  FolderKanban,
  Gavel,
  Globe2,
  History,
  Layers,
  LayoutDashboard,
  Library,
  LogOut,
  Mail,
  Menu,
  Newspaper,
  PanelLeftClose,
  PanelLeftOpen,
  Receipt,
  RefreshCw,
  Scale,
  Search,
  Settings,
  ShieldAlert,
  ShieldCheck,
  SlidersHorizontal,
  Tags,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  ADMIN_NAV_GROUPS,
  ADMIN_RESOURCES,
  canAccessResource,
  canDeleteResource,
  canWriteResource,
  getResourceMeta,
  type AdminResourceKey,
} from '../lib/adminEngine';
import { FilamentDashboard, type AdminOverviewPayload } from '../components/admin/FilamentDashboard';
import { FilamentResourceTable } from '../components/admin/FilamentResourceTable';
import { FilamentResourceForm } from '../components/admin/FilamentResourceForm';
import { EmailPasswordAuthForm } from '../components/EmailPasswordAuthForm';
import type { EditorialWorkflowStatus, UserRole } from '../types/legal';

const RESOURCE_ICONS: Record<AdminResourceKey, React.ComponentType<{ className?: string }>> = {
  dashboard: LayoutDashboard,
  legal_codes: BookOpen,
  code_articles: FileCode2,
  legal_documents: FileText,
  court_decisions: Gavel,
  collective_agreements: Briefcase,
  international_instruments: Globe2,
  topic_dossiers: Library,
  news_articles: Newspaper,
  analyses: FileSpreadsheet,
  magazines: BookOpen,
  categories: Tags,
  practical_resources: FolderKanban,
  glossary_entries: BookMarked,
  official_sources: Scale,
  experts: UserCheck,
  appointments: Calendar,
  subscriptions: Crown,
  payments: Receipt,
  notifications: Bell,
  error_reports: AlertTriangle,
  contact_messages: Mail,
  user_alerts: Bell,
  user_bookmarks: Bookmark,
  user_collections: FolderKanban,
  users: Users,
  audit_logs: History,
  site_settings: Settings,
  subscription_plans: CreditCard,
  hr_tool_configs: Calculator,
  cms_pages: Layers,
  newsletter_subscribers: Mail,
};

const ROLE_LABELS: Record<UserRole, string> = {
  SUPER_ADMIN: 'Super-administrateur',
  ADMIN_DOCUMENTAIRE: 'Admin documentaire',
  JURISTE_VALIDATEUR: 'Juriste validateur',
  EDITEUR_JURIDIQUE: 'Éditeur juridique',
  CONTRIBUTEUR: 'Contributeur',
  UTILISATEUR: 'Lecteur public',
};

interface ToastItem {
  id: number;
  tone: 'success' | 'error';
  message: string;
}

interface GlobalSearchResult {
  resource: Exclude<AdminResourceKey, 'dashboard'>;
  id: string;
  title: string;
  subtitle: string;
}

export function AdminPage() {
  const {
    user,
    authLoading,
    signInWithGoogle,
    signOut,
    refreshSession,
    authFetch,
    refreshPublicCorpus,
    expertsEnabled,
  } = useApp();

  const [activeResource, setActiveResource] = useState<AdminResourceKey>('dashboard');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const [overview, setOverview] = useState<AdminOverviewPayload | null>(null);
  const [overviewLoading, setOverviewLoading] = useState(false);
  const [rows, setRows] = useState<Array<Record<string, unknown>>>([]);
  const [rowsLoading, setRowsLoading] = useState(false);
  const [legalCodesCache, setLegalCodesCache] = useState<Array<Record<string, unknown>>>([]);
  const [codeArticlesCache, setCodeArticlesCache] = useState<Array<Record<string, unknown>>>([]);
  const [loadingCodeArticles, setLoadingCodeArticles] = useState(false);
  const [reseeding, setReseeding] = useState(false);
  const [authSubmitting, setAuthSubmitting] = useState(false);
  const [refreshingRights, setRefreshingRights] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  // Slide-over form drawer state
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [drawerResource, setDrawerResource] = useState<Exclude<AdminResourceKey, 'dashboard'>>('legal_documents');
  const [drawerMode, setDrawerMode] = useState<'create' | 'edit'>('create');
  const [drawerRecord, setDrawerRecord] = useState<Record<string, unknown> | null>(null);
  const [drawerOverrides, setDrawerOverrides] = useState<Record<string, unknown> | undefined>(undefined);

  // Spotlight Global Search (Cmd+K)
  const [spotlightOpen, setSpotlightOpen] = useState(false);
  const [spotlightQuery, setSpotlightQuery] = useState('');
  const [spotlightResults, setSpotlightResults] = useState<GlobalSearchResult[]>([]);
  const [spotlightLoading, setSpotlightLoading] = useState(false);

  // Toast notifications
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const pushToast = useCallback((tone: 'success' | 'error', message: string) => {
    const id = Date.now() + Math.floor(Math.random() * 1000);
    setToasts((prev) => [...prev, { id, tone, message }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4200);
  }, []);

  const isStaff = Boolean(user && user.role !== 'UTILISATEUR');

  const fetchOverview = useCallback(async () => {
    if (!isStaff) return;
    setOverviewLoading(true);
    try {
      const res = await authFetch('/api/v1/admin/overview');
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Erreur lors du chargement du tableau de bord.');
      setOverview(data);
    } catch (err: any) {
      pushToast('error', err?.message || 'Impossible de charger les indicateurs.');
    } finally {
      setOverviewLoading(false);
    }
  }, [isStaff, authFetch, pushToast]);

  const fetchResourceRows = useCallback(
    async (resourceKey: Exclude<AdminResourceKey, 'dashboard'>) => {
      if (!isStaff) return;
      setRowsLoading(true);
      try {
        const res = await authFetch(`/api/v1/admin/resources/${resourceKey}`);
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Impossible de charger la ressource.');
        const list = Array.isArray(data.items) ? data.items : [];
        setRows(list);
        if (resourceKey === 'legal_codes') setLegalCodesCache(list);
        if (resourceKey === 'code_articles') setCodeArticlesCache(list);
      } catch (err: any) {
        pushToast('error', err?.message || 'Erreur de chargement des données.');
        setRows([]);
      } finally {
        setRowsLoading(false);
      }
    },
    [isStaff, authFetch, pushToast]
  );

  const ensureLegalCodesCache = useCallback(async () => {
    if (!isStaff) return;
    try {
      const res = await authFetch('/api/v1/admin/resources/legal_codes');
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data.items)) setLegalCodesCache(data.items);
      }
    } catch {
      // ignore background cache error
    }
  }, [isStaff, authFetch]);

  const loadCodeArticlesForRelationManager = useCallback(async () => {
    if (!isStaff) return;
    setLoadingCodeArticles(true);
    try {
      const res = await authFetch('/api/v1/admin/resources/code_articles');
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data.items)) setCodeArticlesCache(data.items);
      }
    } finally {
      setLoadingCodeArticles(false);
    }
  }, [isStaff, authFetch]);

  // Initial overview + active resource fetch
  useEffect(() => {
    if (!isStaff) return;
    fetchOverview();
    ensureLegalCodesCache();
  }, [isStaff, fetchOverview, ensureLegalCodesCache]);

  useEffect(() => {
    if (!isStaff) return;
    if (activeResource !== 'dashboard') {
      fetchResourceRows(activeResource);
    }
  }, [isStaff, activeResource, fetchResourceRows]);

  // Global Cmd+K / Ctrl+K shortcut for Spotlight Search
  useEffect(() => {
    if (!isStaff) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSpotlightOpen((v) => !v);
      } else if (e.key === 'Escape' && spotlightOpen) {
        setSpotlightOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isStaff, spotlightOpen]);

  // Debounced Spotlight Global Search
  useEffect(() => {
    if (!spotlightOpen || !isStaff) return;
    const q = spotlightQuery.trim();
    if (!q) {
      setSpotlightResults([]);
      return;
    }
    const timer = window.setTimeout(async () => {
      setSpotlightLoading(true);
      try {
        const res = await authFetch(`/api/v1/admin/global-search?q=${encodeURIComponent(q)}`);
        if (res.ok) {
          const data = await res.json();
          setSpotlightResults(Array.isArray(data.items) ? data.items : []);
        }
      } finally {
        setSpotlightLoading(false);
      }
    }, 180);
    return () => window.clearTimeout(timer);
  }, [spotlightOpen, spotlightQuery, isStaff, authFetch]);

  const syncAfterMutation = useCallback(
    async (targetResource?: Exclude<AdminResourceKey, 'dashboard'>) => {
      await Promise.all([
        fetchOverview(),
        targetResource && targetResource === activeResource ? fetchResourceRows(targetResource) : Promise.resolve(),
        targetResource === 'code_articles' ? loadCodeArticlesForRelationManager() : Promise.resolve(),
        refreshPublicCorpus(),
      ]);
    },
    [fetchOverview, activeResource, fetchResourceRows, loadCodeArticlesForRelationManager, refreshPublicCorpus]
  );

  const openCreateDrawer = (
    targetResource: Exclude<AdminResourceKey, 'dashboard'>,
    overrides?: Record<string, unknown>
  ) => {
    if (targetResource === 'code_articles' && legalCodesCache.length === 0) {
      ensureLegalCodesCache();
    }
    setDrawerResource(targetResource);
    setDrawerMode('create');
    setDrawerRecord(null);
    setDrawerOverrides(overrides);
    setDrawerOpen(true);
  };

  const openEditDrawer = (
    targetResource: Exclude<AdminResourceKey, 'dashboard'>,
    record: Record<string, unknown>
  ) => {
    if (targetResource === 'legal_codes') {
      loadCodeArticlesForRelationManager();
    } else if (targetResource === 'code_articles' && legalCodesCache.length === 0) {
      ensureLegalCodesCache();
    }
    setDrawerResource(targetResource);
    setDrawerMode('edit');
    setDrawerRecord(record);
    setDrawerOverrides(undefined);
    setDrawerOpen(true);
  };

  const handleDrawerSubmit = async (payload: Record<string, unknown>) => {
    const meta = getResourceMeta(drawerResource);
    if (drawerMode === 'create') {
      const res = await authFetch(`/api/v1/admin/resources/${drawerResource}`, {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Création impossible.');
      pushToast('success', `${meta.singularLabel} créé et enregistré dans PostgreSQL.`);
      await syncAfterMutation(drawerResource);
      return { duplicates: data.duplicates };
    } else {
      const id = String(drawerRecord?.[meta.idField] ?? drawerRecord?.id ?? '');
      const res = await authFetch(`/api/v1/admin/resources/${drawerResource}/${encodeURIComponent(id)}`, {
        method: 'PATCH',
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Mise à jour impossible.');
      pushToast('success', `${meta.singularLabel} mis à jour avec succès.`);
      await syncAfterMutation(drawerResource);
    }
  };

  const handleDeleteRecord = async (resourceKey: Exclude<AdminResourceKey, 'dashboard'>, id: string) => {
    const res = await authFetch(`/api/v1/admin/resources/${resourceKey}/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
    const data = await res.json();
    if (!res.ok) {
      pushToast('error', data.error || 'Suppression refusée.');
      return;
    }
    pushToast('success', 'Enregistrement supprimé définitivement.');
    await syncAfterMutation(resourceKey);
  };

  const handleBulkAction = async (
    resourceKey: Exclude<AdminResourceKey, 'dashboard'>,
    action: string,
    ids: string[],
    value?: string
  ) => {
    const res = await authFetch(`/api/v1/admin/resources/${resourceKey}/bulk`, {
      method: 'POST',
      body: JSON.stringify({ action, ids, value }),
    });
    const data = await res.json();
    if (!res.ok) {
      pushToast('error', data.error || 'Échec de l’action groupée.');
      return;
    }
    const suffix = Array.isArray(data.errors) && data.errors.length > 0 ? ` (${data.errors.length} ignoré(s))` : '';
    pushToast('success', `Action groupée appliquée sur ${data.affected ?? ids.length} élément(s)${suffix}.`);
    await syncAfterMutation(resourceKey);
  };

  const handleWorkflowTransition = async (docId: string, targetStatus: EditorialWorkflowStatus) => {
    const res = await authFetch('/api/v1/admin/workflow/transition', {
      method: 'POST',
      body: JSON.stringify({ documentId: docId, targetStatus }),
    });
    const data = await res.json();
    if (!res.ok) {
      pushToast('error', data.error || 'Transition éditoriale refusée.');
      throw new Error(data.error || 'Transition éditoriale refusée.');
    }
    pushToast('success', `Statut éditorial passé à ${targetStatus}.`);
    await syncAfterMutation('legal_documents');
  };

  const handleQuickPatch = async (
    resourceKey: Exclude<AdminResourceKey, 'dashboard'>,
    id: string,
    patch: Record<string, unknown>
  ) => {
    const res = await authFetch(`/api/v1/admin/resources/${resourceKey}/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: JSON.stringify(patch),
    });
    const data = await res.json();
    if (!res.ok) {
      pushToast('error', data.error || 'Mise à jour rapide impossible.');
      return;
    }
    pushToast('success', 'Statut mis à jour.');
    await syncAfterMutation(resourceKey);
  };

  const handleToggleUserPro = async (uid: string, grant: boolean) => {
    const res = await authFetch(`/api/v1/admin/users/${encodeURIComponent(uid)}/subscription`, {
      method: 'POST',
      body: JSON.stringify(
        grant
          ? { action: 'grant', plan: 'PRO_ANNUAL', durationDays: 365 }
          : { action: 'revoke' }
      ),
    });
    const data = await res.json();
    if (!res.ok) {
      pushToast('error', data.error || 'Modification de l’abonnement refusée.');
      return;
    }
    pushToast('success', grant ? 'Accès Socialeg Pro activé pour cet utilisateur.' : 'Accès Pro révoqué.');
    await syncAfterMutation('users');
  };

  const handleReseedCorpus = async () => {
    setReseeding(true);
    try {
      const res = await authFetch('/api/v1/admin/reseed', { method: 'POST' });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Échec de la synchronisation du corpus.');
      pushToast('success', 'Textes de référence vérifiés et complétés dans PostgreSQL.');
      await syncAfterMutation();
    } catch (err: any) {
      pushToast('error', err?.message || 'Erreur lors de la synchronisation.');
    } finally {
      setReseeding(false);
    }
  };

  const handleSpotlightSelect = async (item: GlobalSearchResult) => {
    setSpotlightOpen(false);
    setSpotlightQuery('');
    setActiveResource(item.resource);
    try {
      const res = await authFetch(`/api/v1/admin/resources/${item.resource}`);
      if (res.ok) {
        const data = await res.json();
        const list: Array<Record<string, unknown>> = Array.isArray(data.items) ? data.items : [];
        setRows(list);
        const meta = getResourceMeta(item.resource);
        const match = list.find((r) => String(r[meta.idField] ?? r.id) === item.id);
        if (match) {
          openEditDrawer(item.resource, match);
        }
      }
    } catch {
      // Fallback: user is still navigated to the resource table
    }
  };

  const accessibleNavGroups = useMemo(() => {
    if (!user) return [];
    const disabledKeys: AdminResourceKey[] = expertsEnabled ? [] : ['experts', 'appointments'];
    return ADMIN_NAV_GROUPS.map((group) => ({
      ...group,
      items: ADMIN_RESOURCES.filter(
        (r) =>
          r.group === group.id &&
          !disabledKeys.includes(r.key) &&
          canAccessResource(user.role, r.key)
      ),
    })).filter((g) => g.items.length > 0);
  }, [user, expertsEnabled]);

  const getBadgeForResource = (key: AdminResourceKey): { count: number; alert?: boolean } | null => {
    if (!overview) return null;
    if (key === 'error_reports') {
      const openCount = overview.counts.open_error_reports || 0;
      return openCount > 0 ? { count: openCount, alert: true } : { count: overview.counts.error_reports || 0 };
    }
    if (key === 'contact_messages') {
      const newCount = overview.counts.new_contact_messages || 0;
      return newCount > 0 ? { count: newCount, alert: true } : { count: overview.counts.contact_messages || 0 };
    }
    if (key === 'appointments') {
      const pending = overview.counts.pending_appointments || 0;
      return pending > 0 ? { count: pending, alert: true } : { count: overview.counts.appointments || 0 };
    }
    if (key === 'dashboard') return null;
    const count = overview.counts[key];
    return typeof count === 'number' ? { count } : null;
  };

  // ─── 1. Loading State ───
  if (authLoading) {
    return (
      <div className="min-h-screen bg-surface-secondary flex items-center justify-center p-6">
        <div className="g-card-elevated p-8 max-w-sm w-full text-center space-y-3">
          <div className="w-10 h-10 rounded-md bg-primary-subtle text-primary flex items-center justify-center mx-auto animate-pulse">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <p className="font-serif text-lg font-semibold text-foreground">Socialeg Studio</p>
          <p className="text-xs text-muted-foreground">Vérification de votre session d’administration…</p>
        </div>
      </div>
    );
  }

  // ─── 2. Auth Gate (Unauthenticated) ───
  if (!user) {
    return (
      <div className="min-h-screen bg-surface-secondary flex flex-col items-center justify-center p-6">
        <div className="max-w-md w-full g-menu p-8 space-y-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md bg-primary-subtle text-primary text-xs font-semibold">
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>Back-office éditorial & gouvernance</span>
            </div>
            <h1 className="text-3xl font-bold tracking-tight text-foreground">
              <span className="text-primary">socialeg</span><span className="text-accent">.</span>{' '}
              <span className="font-serif font-normal text-xl text-foreground">Studio</span>
            </h1>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Console d’administration intégrale du corpus juridique, du workflow de validation éditoriale, de la modération et des paramètres globaux.
            </p>
          </div>

          {authError && (
            <div role="alert" className="bg-status-danger-subtle border border-status-danger/25 rounded-md px-4 py-3 text-xs text-status-danger">
              {authError}
            </div>
          )}

          <EmailPasswordAuthForm
            initialMode="connexion"
            allowRegistration={false}
            contextLabel="admin"
          />

          <div className="g-card p-4 space-y-2 text-xs text-muted-foreground">
            <p className="font-semibold text-foreground">Première connexion équipe autorisée</p>
            <p className="leading-relaxed">
              Saisissez votre adresse courriel pré-autorisée : lors de votre première connexion, Socialeg vous invitera automatiquement à créer votre mot de passe personnel.
            </p>
          </div>

          <div className="pt-2 border-t border-border flex items-center justify-between text-xs">
            <Link to="/" className="text-primary font-medium hover:underline">
              ← Retour au site public
            </Link>
            <Link to="/espace-personnel" className="text-primary hover:text-foreground">
              Espace lecteur
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // ─── 3. RBAC Gate (Authenticated but non-staff UTILISATEUR) ───
  if (!isStaff) {
    return (
      <div className="min-h-screen bg-surface-secondary flex items-center justify-center p-6">
        <div className="max-w-md w-full g-menu p-8 space-y-5 text-center">
          <div className="w-12 h-12 rounded-lg bg-status-warning-subtle text-status-warning flex items-center justify-center mx-auto">
            <ShieldAlert className="w-6 h-6" />
          </div>
          <div>
            <h1 className="font-serif text-2xl font-semibold text-foreground">Accès réservé à l’équipe éditoriale</h1>
            <p className="text-sm text-muted-foreground mt-2 leading-relaxed">
              Vous êtes connecté en tant que <strong className="text-foreground">{user.email}</strong> avec le rôle{' '}
              <span className="font-mono text-xs bg-surface-secondary px-1.5 py-0.5 rounded">{ROLE_LABELS[user.role]}</span>.
              Demandez à un Super-administrateur de vous attribuer un rôle éditorial pour accéder au back-office.
            </p>
          </div>
          <div className="space-y-2.5 pt-2">
            <button
              type="button"
              disabled={refreshingRights}
              onClick={async () => {
                setRefreshingRights(true);
                try {
                  await refreshSession();
                } finally {
                  setRefreshingRights(false);
                }
              }}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold bg-primary text-white rounded-md hover:bg-primary-hover disabled:opacity-60 cursor-pointer transition-colors"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${refreshingRights ? 'animate-spin' : ''}`} />
              <span>{refreshingRights ? 'Vérification des droits…' : 'Actualiser mes droits d’accès'}</span>
            </button>
            <div className="flex flex-col sm:flex-row gap-2.5">
              <Link
                to="/"
                className="flex-1 px-4 py-2.5 text-xs font-semibold bg-primary-subtle text-primary rounded-md hover:bg-primary-subtle-hover transition-colors"
              >
                Retour à la bibliothèque
              </Link>
              <button
                type="button"
                onClick={() => signOut()}
                className="flex-1 px-4 py-2.5 text-xs font-semibold border border-border text-foreground rounded-md hover:bg-surface-secondary cursor-pointer transition-colors"
              >
                Se déconnecter
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ─── 4. Full-Viewport Filament Studio Shell ───
  const activeMeta = getResourceMeta(activeResource);
  const activeGroup = ADMIN_NAV_GROUPS.find((g) => g.id === activeMeta.group);

  const renderSidebarNav = (mobile = false) => (
    <div className="flex flex-col h-full">
      {/* Brand Header */}
      <div className="h-16 px-4 border-b border-border flex items-center justify-between gap-2 shrink-0">
        {(!sidebarCollapsed || mobile) ? (
          <Link to="/" className="min-w-0 inline-flex items-center gap-2.5 hover:no-underline">
            <span className="w-9 h-9 rounded-lg overflow-hidden bg-primary border border-border-subtle shrink-0 inline-flex items-center justify-center">
              <img
                src="/images/socialeg-logo-scl.jpg"
                alt="Logo Socialeg"
                className="w-full h-full object-cover scale-[1.34]"
              />
            </span>
            <span className="min-w-0">
              <span className="block text-lg font-bold tracking-tight text-primary leading-none">
                socialeg<span className="text-brand-blue">.</span>
              </span>
              <span className="block text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground mt-1">
                Studio Back-Office
              </span>
            </span>
          </Link>
        ) : (
          <Link to="/" title="Socialeg Studio" className="shrink-0">
            <span className="w-9 h-9 rounded-lg overflow-hidden bg-primary border border-border-subtle inline-flex items-center justify-center">
              <img
                src="/images/socialeg-logo-scl.jpg"
                alt="Logo Socialeg"
                className="w-full h-full object-cover scale-[1.34]"
              />
            </span>
          </Link>
        )}
        {mobile ? (
          <button
            type="button"
            onClick={() => setMobileNavOpen(false)}
            className="p-2 text-primary hover:text-foreground hover:bg-primary-subtle/40 rounded-md cursor-pointer transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        ) : (
          <button
            type="button"
            onClick={() => setSidebarCollapsed((v) => !v)}
            aria-label={sidebarCollapsed ? 'Déplier la barre latérale' : 'Réduire la barre latérale'}
            className="p-2 text-primary hover:text-foreground hover:bg-primary-subtle/40 rounded-md cursor-pointer mx-auto transition-colors"
          >
            {sidebarCollapsed ? <PanelLeftOpen className="w-4 h-4" /> : <PanelLeftClose className="w-4 h-4" />}
          </button>
        )}
      </div>

      {/* Grouped Navigation */}
      <nav aria-label="Navigation du back-office" className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
        {accessibleNavGroups.map((group) => (
          <div key={group.id}>
            {(!sidebarCollapsed || mobile) && (
              <p className="px-2.5 mb-1.5 text-[10px] font-bold uppercase tracking-[0.12em] text-muted-foreground">
                {group.label}
              </p>
            )}
            <ul className="space-y-0.5">
              {group.items.map((item) => {
                const Icon = RESOURCE_ICONS[item.key];
                const active = activeResource === item.key;
                const badge = getBadgeForResource(item.key);
                return (
                  <li key={item.key}>
                    <button
                      type="button"
                      title={sidebarCollapsed && !mobile ? item.label : undefined}
                      onClick={() => {
                        setActiveResource(item.key);
                        setMobileNavOpen(false);
                      }}
                      className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-xs font-medium transition-all duration-200 cursor-pointer ${
                        active
                          ? 'bg-primary-subtle text-primary font-semibold'
                          : 'text-foreground hover:bg-primary-subtle/55 hover:text-primary active:scale-[0.985]'
                      }`}
                    >
                      <span className="flex items-center gap-2.5 min-w-0">
                        <Icon className={`w-4 h-4 shrink-0 ${active ? 'text-primary' : 'text-muted-foreground'}`} />
                        {(!sidebarCollapsed || mobile) && <span className="truncate">{item.label}</span>}
                      </span>
                      {(!sidebarCollapsed || mobile) && badge !== null && (
                        <span
                          className={`px-1.5 py-0.5 text-[10px] font-mono rounded-md tabular-nums shrink-0 ${
                            active
                              ? 'bg-white/70 text-primary'
                              : badge.alert
                                ? 'bg-status-danger text-white font-semibold'
                                : 'bg-surface-secondary text-muted-foreground'
                          }`}
                        >
                          {badge.count}
                        </span>
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      {/* Sidebar User Footer */}
      <div className="p-3 border-t border-border bg-surface-secondary shrink-0">
        {!sidebarCollapsed || mobile ? (
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0">
              <p className="text-xs font-semibold text-foreground truncate">{user.name}</p>
              <p className="text-[10px] font-semibold text-primary truncate">{ROLE_LABELS[user.role]}</p>
            </div>
            <button
              type="button"
              onClick={() => signOut()}
              title="Se déconnecter"
              className="p-2 text-muted-foreground hover:text-status-danger hover:bg-primary-subtle rounded-md cursor-pointer shrink-0"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => signOut()}
            title="Se déconnecter"
            className="w-full flex items-center justify-center p-2 text-muted-foreground hover:text-status-danger hover:bg-primary-subtle rounded-md cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-surface-secondary text-foreground flex">
      {/* Desktop Collapsible Sidebar — Borderless Google Drive / Cloud elevated rail */}
      <aside
        className={`hidden lg:flex flex-col bg-surface shadow-[1px_0_12px_rgba(25,36,33,0.04)] sticky top-0 h-screen shrink-0 transition-all duration-200 ${
          sidebarCollapsed ? 'w-[72px]' : 'w-72'
        }`}
      >
        {renderSidebarNav(false)}
      </aside>

      {/* Mobile Sidebar Drawer */}
      {mobileNavOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex bg-foreground/35 backdrop-blur-[2px] modal-backdrop-enter">
          <div className="w-72 bg-surface h-full shadow-2xl">{renderSidebarNav(true)}</div>
          <div className="flex-1" onClick={() => setMobileNavOpen(false)} />
        </div>
      )}

      {/* Main Studio Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Sticky Top Bar — Translucent Google Workspace header */}
        <header className="sticky top-0 z-30 h-16 bg-surface/90 backdrop-blur-md shadow-[0_1px_4px_rgba(25,36,33,0.04)] px-4 sm:px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              aria-label="Ouvrir le menu d’administration"
              className="g-btn-tonal lg:hidden p-2 cursor-pointer"
            >
              <Menu className="w-4 h-4" />
            </button>
            <nav aria-label="Fil d’Ariane" className="hidden sm:flex items-center gap-1.5 text-xs text-muted-foreground truncate">
              <button
                type="button"
                onClick={() => setActiveResource('dashboard')}
                className="hover:text-foreground cursor-pointer"
              >
                Studio
              </button>
              {activeGroup && (
                <>
                  <ChevronRight className="w-3.5 h-3.5 opacity-50 shrink-0" />
                  <span className="truncate">{activeGroup.label}</span>
                </>
              )}
              <ChevronRight className="w-3.5 h-3.5 opacity-50 shrink-0" />
              <span className="font-semibold text-foreground truncate">{activeMeta.label}</span>
            </nav>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            {/* Global Spotlight Search Trigger */}
            <button
              type="button"
              onClick={() => setSpotlightOpen(true)}
              className="inline-flex items-center gap-2.5 px-3.5 py-2 text-xs text-primary bg-surface-secondary rounded-xl hover:bg-surface-hover hover:shadow-[0_1px_4px_rgba(25,36,33,0.06)] cursor-pointer transition-all"
            >
              <Search className="w-3.5 h-3.5" />
              <span className="hidden md:inline">Recherche globale…</span>
              <kbd className="hidden md:inline px-1.5 py-0.5 text-[10px] font-mono bg-white text-primary rounded-md shadow-[0_1px_2px_rgba(25,36,33,0.05)]">
                ⌘K
              </kbd>
            </button>

            <button
              type="button"
              onClick={() => {
                fetchOverview();
                if (activeResource !== 'dashboard') fetchResourceRows(activeResource);
              }}
              title="Actualiser"
              className="p-2 text-primary hover:bg-primary-subtle bg-surface-secondary rounded-xl cursor-pointer transition-all active:scale-[0.96]"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${overviewLoading || rowsLoading ? 'animate-spin' : ''}`} />
            </button>

            <Link
              to="/"
              className="g-btn-tonal inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold hover:text-primary hover:no-underline"
            >
              <span className="hidden sm:inline">Site public</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </Link>
          </div>
        </header>

        {/* Studio Main Canvas */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1440px] w-full mx-auto">
          {activeResource === 'dashboard' ? (
            <div className="space-y-6">
              <div>
                <h1 className="font-serif text-2xl sm:text-3xl font-semibold text-foreground">
                  Tableau de bord — Pilotage Socialeg
                </h1>
                <p className="text-xs sm:text-sm text-muted-foreground mt-1">
                  Supervision en temps réel de l’ensemble des ressources juridiques, éditoriales et communautaires.
                </p>
              </div>
              <FilamentDashboard
                overview={overview}
                loading={overviewLoading}
                userRole={user.role}
                onNavigateResource={(key) => setActiveResource(key)}
                onReseedCorpus={handleReseedCorpus}
                reseeding={reseeding}
              />
            </div>
          ) : (
            <FilamentResourceTable
              resource={activeResource}
              rows={rows}
              loading={rowsLoading}
              userRole={user.role}
              canWrite={canWriteResource(user.role, activeResource)}
              canDelete={canDeleteResource(user.role, activeResource)}
              onRefresh={() => {
                fetchOverview();
                fetchResourceRows(activeResource);
              }}
              onCreate={() => openCreateDrawer(activeResource)}
              onEdit={(row) => openEditDrawer(activeResource, row)}
              onDelete={(id) => handleDeleteRecord(activeResource, id)}
              onBulkAction={(action, ids, val) => handleBulkAction(activeResource, action, ids, val)}
              onQuickWorkflow={activeResource === 'legal_documents' ? handleWorkflowTransition : undefined}
              onQuickPatch={(id, patch) => handleQuickPatch(activeResource, id, patch)}
              onToggleUserPro={
                activeResource === 'users' && user.role === 'SUPER_ADMIN' ? handleToggleUserPro : undefined
              }
            />
          )}
        </main>
      </div>

      {/* Filament Slide-Over Form & Relation Manager Drawer */}
      <FilamentResourceForm
        open={drawerOpen}
        resource={drawerResource}
        mode={drawerMode}
        record={drawerRecord}
        userRole={user.role}
        canWrite={canWriteResource(user.role, drawerResource)}
        canDelete={canDeleteResource(user.role, drawerResource)}
        legalCodesList={legalCodesCache}
        codeArticlesList={codeArticlesCache}
        loadingCodeArticles={loadingCodeArticles}
        initialOverrides={drawerOverrides}
        onClose={() => setDrawerOpen(false)}
        onSubmit={handleDrawerSubmit}
        onTransitionWorkflow={drawerResource === 'legal_documents' ? handleWorkflowTransition : undefined}
        onCreateChildArticle={(codeId) => openCreateDrawer('code_articles', { codeId })}
        onEditChildArticle={(article) => openEditDrawer('code_articles', article)}
        onDeleteChildArticle={(articleId) => handleDeleteRecord('code_articles', articleId)}
      />

      {/* Global Spotlight Search Modal (Cmd+K) */}
      {spotlightOpen && (
        <div
          className="fixed inset-0 z-50 bg-foreground/35 backdrop-blur-[2px] flex items-start justify-center pt-[12vh] p-4 modal-backdrop-enter"
          onClick={() => setSpotlightOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Recherche globale back-office"
            onClick={(e) => e.stopPropagation()}
            className="g-menu max-w-xl w-full overflow-hidden modal-sheet-enter"
          >
            <div className="px-4 py-3.5 border-b border-border-subtle flex items-center gap-3">
              <Search className="w-4 h-4 text-primary" />
              <input
                type="search"
                autoFocus
                value={spotlightQuery}
                onChange={(e) => setSpotlightQuery(e.target.value)}
                placeholder="Rechercher un code, article, décret, décision, utilisateur, paramètre…"
                className="flex-1 text-sm text-foreground border-0 focus:shadow-none focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setSpotlightOpen(false)}
                className="g-btn-tonal text-xs px-2.5 py-1 cursor-pointer"
              >
                ESC
              </button>
            </div>
            <div className="max-h-80 overflow-y-auto p-2 space-y-1">
              {!spotlightQuery.trim() ? (
                <div className="p-6 text-center text-xs text-muted-foreground">
                  Tapez un mot-clé, un numéro d’article, une référence de loi ou un courriel pour naviguer instantanément.
                </div>
              ) : spotlightLoading ? (
                <div className="p-6 text-center text-xs text-muted-foreground">Recherche transversale…</div>
              ) : spotlightResults.length === 0 ? (
                <div className="p-6 text-center text-xs text-muted-foreground">
                  Aucun résultat pour « {spotlightQuery} ».
                </div>
              ) : (
                spotlightResults.map((res) => {
                  const meta = getResourceMeta(res.resource);
                  return (
                    <button
                      key={`${res.resource}-${res.id}`}
                      type="button"
                      onClick={() => handleSpotlightSelect(res)}
                      className="g-row w-full text-left px-3.5 py-2.5 flex items-center justify-between gap-3 cursor-pointer"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-foreground truncate">{res.title}</p>
                        {res.subtitle && <p className="text-xs text-muted-foreground truncate">{res.subtitle}</p>}
                      </div>
                      <span className="px-2 py-0.5 text-[10px] font-semibold bg-primary-subtle text-primary rounded-md shrink-0">
                        {meta.label}
                      </span>
                    </button>
                  );
                })
              )}
            </div>
          </div>
        </div>
      )}

      {/* Toast Stack */}
      {toasts.length > 0 && (
        <div className="fixed bottom-5 right-5 z-50 space-y-2 max-w-sm w-full pointer-events-none">
          {toasts.map((t) => (
            <div
              key={t.id}
              className={`pointer-events-auto px-4 py-3 rounded-lg shadow-xl text-xs font-medium flex items-center justify-between gap-3 ${
                t.tone === 'success'
                  ? 'bg-primary text-white'
                  : 'bg-status-danger text-white'
              }`}
            >
              <span>{t.message}</span>
              <button
                type="button"
                onClick={() => setToasts((prev) => prev.filter((x) => x.id !== t.id))}
                className="opacity-75 hover:opacity-100 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
