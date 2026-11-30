import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Columns3,
  Crown,
  Download,
  Edit3,
  ExternalLink,
  Eye,
  Filter,
  Plus,
  RefreshCw,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import {
  applyTableQuery,
  exportRowsToCsv,
  getResourceMeta,
  type AdminResourceKey,
} from '../../lib/adminEngine';
import { canTransitionWorkflow } from '../../lib/editorialWorkflow';
import { LegalStatusText, WORKFLOW_LABELS } from '../LegalBadges';
import { formatFrenchDate } from '../../lib/versionDiff';
import { RESOURCE_BLUEPRINTS, type TableColumnSchema } from './resourceSchemas';
import type { EditorialWorkflowStatus, LegalStatus, UserRole } from '../../types/legal';

interface FilamentResourceTableProps {
  resource: Exclude<AdminResourceKey, 'dashboard'>;
  rows: Array<Record<string, unknown>>;
  loading: boolean;
  userRole: UserRole;
  canWrite: boolean;
  canDelete: boolean;
  onRefresh: () => void;
  onCreate: () => void;
  onEdit: (row: Record<string, unknown>) => void;
  onDelete: (id: string) => Promise<void>;
  onBulkAction: (action: string, ids: string[], value?: string) => Promise<void>;
  onQuickWorkflow?: (docId: string, target: EditorialWorkflowStatus) => Promise<void>;
  onQuickPatch?: (id: string, patch: Record<string, unknown>) => Promise<void>;
  onToggleUserPro?: (uid: string, grant: boolean) => Promise<void>;
}

function downloadBlob(filename: string, content: string, mime: string) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function nextWorkflowStep(current: EditorialWorkflowStatus, role: UserRole): EditorialWorkflowStatus | null {
  const order: Record<EditorialWorkflowStatus, EditorialWorkflowStatus[]> = {
    BROUILLON: ['EN_VERIFICATION'],
    IMPORTE: ['EN_VERIFICATION'],
    EN_VERIFICATION: ['VALIDE'],
    VALIDE: ['PUBLIE'],
    PUBLIE: [],
    ARCHIVE: ['BROUILLON'],
  };
  for (const candidate of order[current] || []) {
    if (canTransitionWorkflow(current, candidate, role).allowed) return candidate;
  }
  return null;
}

export function FilamentResourceTable({
  resource,
  rows,
  loading,
  userRole,
  canWrite,
  canDelete,
  onRefresh,
  onCreate,
  onEdit,
  onDelete,
  onBulkAction,
  onQuickWorkflow,
  onQuickPatch,
  onToggleUserPro,
}: FilamentResourceTableProps) {
  const meta = getResourceMeta(resource);
  const blueprint = RESOURCE_BLUEPRINTS[resource];

  const [activeTabId, setActiveTabId] = useState<string>('all');
  const [search, setSearch] = useState('');
  const [filters, setFilters] = useState<Record<string, string>>({});
  const [sortField, setSortField] = useState<string>(meta.defaultSortField);
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>(meta.defaultSortDir);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(15);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [hiddenCols, setHiddenCols] = useState<Set<string>>(new Set());
  const [filtersMenuOpen, setFiltersMenuOpen] = useState(false);
  const [columnsMenuOpen, setColumnsMenuOpen] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState<{ mode: 'single' | 'bulk'; ids: string[]; label: string } | null>(null);
  const [busyAction, setBusyAction] = useState(false);

  // Reset table state when switching resource
  useEffect(() => {
    setActiveTabId('all');
    setSearch('');
    setFilters({});
    setSortField(meta.defaultSortField);
    setSortDir(meta.defaultSortDir);
    setPage(1);
    setSelectedIds(new Set());
    setFiltersMenuOpen(false);
    setColumnsMenuOpen(false);
    setConfirmDelete(null);
    const defaultHidden = new Set<string>(
      blueprint.columns.filter((c) => c.hiddenByDefault).map((c) => c.key)
    );
    setHiddenCols(defaultHidden);
  }, [resource, meta.defaultSortField, meta.defaultSortDir, blueprint.columns]);

  const activeTab = useMemo(
    () => blueprint.tabs?.find((t) => t.id === activeTabId) || null,
    [blueprint.tabs, activeTabId]
  );

  const mergedFilters = useMemo(() => {
    const out: Record<string, string> = { ...filters };
    if (activeTab?.filterField && activeTab.filterValue) {
      out[activeTab.filterField] = activeTab.filterValue;
    }
    return out;
  }, [filters, activeTab]);

  const queryResult = useMemo(
    () =>
      applyTableQuery(rows, {
        search,
        searchableFields: meta.searchableFields,
        filters: mergedFilters,
        sortField,
        sortDir,
        page,
        pageSize,
      }),
    [rows, search, meta.searchableFields, mergedFilters, sortField, sortDir, page, pageSize]
  );

  const visibleColumns = useMemo(
    () => blueprint.columns.filter((c) => !hiddenCols.has(c.key)),
    [blueprint.columns, hiddenCols]
  );

  const tabCounts = useMemo(() => {
    const map: Record<string, number> = {};
    for (const tab of blueprint.tabs || []) {
      if (!tab.filterField || !tab.filterValue) {
        map[tab.id] = rows.length;
      } else {
        map[tab.id] = rows.filter((r) => String(r[tab.filterField!] ?? '') === tab.filterValue).length;
      }
    }
    return map;
  }, [blueprint.tabs, rows]);

  const activeFacetCount = Object.values(filters).filter((v) => v && v !== 'ALL').length;

  const getRowId = (row: Record<string, unknown>) => String(row[meta.idField] ?? row.id ?? '');

  const pageIds = queryResult.items.map(getRowId);
  const allOnPageSelected = pageIds.length > 0 && pageIds.every((id) => selectedIds.has(id));

  const toggleSelectAllOnPage = () => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (allOnPageSelected) {
        pageIds.forEach((id) => next.delete(id));
      } else {
        pageIds.forEach((id) => next.add(id));
      }
      return next;
    });
  };

  const toggleSelectRow = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleSort = (col: TableColumnSchema) => {
    if (!col.sortable) return;
    if (sortField === col.key) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(col.key);
      setSortDir('asc');
    }
    setPage(1);
  };

  const handleExportCsv = () => {
    const filteredAll = applyTableQuery(rows, {
      search,
      searchableFields: meta.searchableFields,
      filters: mergedFilters,
      sortField,
      sortDir,
      page: 1,
      pageSize: Math.max(1, rows.length),
    }).items;
    const csv = exportRowsToCsv(
      filteredAll,
      visibleColumns.map((c) => ({ key: c.key, label: c.label }))
    );
    downloadBlob(`socialeg-${resource}-${new Date().toISOString().slice(0, 10)}.csv`, `\uFEFF${csv}`, 'text/csv;charset=utf-8');
  };

  const handleExportJson = () => {
    const filteredAll = applyTableQuery(rows, {
      search,
      searchableFields: meta.searchableFields,
      filters: mergedFilters,
      sortField,
      sortDir,
      page: 1,
      pageSize: Math.max(1, rows.length),
    }).items;
    downloadBlob(
      `socialeg-${resource}-${new Date().toISOString().slice(0, 10)}.json`,
      JSON.stringify(filteredAll, null, 2),
      'application/json;charset=utf-8'
    );
  };

  const renderCell = (row: Record<string, unknown>, col: TableColumnSchema) => {
    const val = row[col.key];
    if (col.kind === 'status' && val) {
      return <LegalStatusText status={String(val) as LegalStatus} />;
    }
    if (col.kind === 'workflow' && val) {
      const wf = WORKFLOW_LABELS[String(val) as EditorialWorkflowStatus];
      return wf ? (
        <span className={`inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-semibold bg-surface-secondary ${wf.colorClass}`}>
          {wf.label}
        </span>
      ) : (
        <span className="text-xs">{String(val)}</span>
      );
    }
    if (col.kind === 'boolean') {
      const yes = Boolean(val);
      return (
        <span
          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-semibold ${
            yes ? 'bg-primary-subtle text-primary' : 'bg-surface-secondary text-muted-foreground'
          }`}
        >
          {yes ? <Check className="w-3 h-3" /> : null}
          <span>{yes ? 'Oui' : 'Non'}</span>
        </span>
      );
    }
    if (col.kind === 'date') {
      const str = String(val ?? '');
      if (!str) return <span className="text-xs text-muted-foreground">—</span>;
      const isoDate = str.slice(0, 10);
      return (
        <span className="text-xs text-muted-foreground tabular-nums whitespace-nowrap">
          {isoDate.length === 10 && isoDate.includes('-') ? formatFrenchDate(isoDate) : str}
        </span>
      );
    }
    if (col.kind === 'mono') {
      return (
        <span className="font-mono text-xs font-medium text-primary bg-surface-secondary px-2 py-0.5 rounded-md whitespace-nowrap">
          {String(val ?? '—')}
        </span>
      );
    }
    if (col.kind === 'badge') {
      const raw = String(val ?? '—');
      const tone =
        raw === 'OUVERT' || raw === 'NOUVEAU'
          ? 'bg-status-danger-subtle text-status-danger'
          : raw === 'EN_COURS'
            ? 'bg-status-warning-subtle text-status-warning'
            : raw === 'RESOLU' || raw === 'TRAITE' || raw === 'SUPER_ADMIN'
              ? 'bg-primary-subtle text-primary'
              : 'bg-surface-secondary text-status-success';
      return (
        <span className={`inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-semibold whitespace-nowrap ${tone}`}>
          {raw.replace(/_/g, ' ')}
        </span>
      );
    }
    if (col.kind === 'title') {
      return (
        <span className="font-medium text-foreground line-clamp-2 max-w-md block">
          {String(val ?? '—')}
        </span>
      );
    }
    return (
      <span className="text-xs text-muted-foreground line-clamp-2 max-w-xs block">
        {String(val ?? '—')}
      </span>
    );
  };

  const availableBulkActions = (blueprint.bulkActions || []).filter((ba) =>
    ba.action === 'delete' ? canDelete : canWrite
  );

  return (
    <div className="space-y-4">
      {/* Filament Resource Header */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="font-serif text-2xl sm:text-3xl font-semibold text-foreground">{meta.label}</h1>
            <span className="px-2.5 py-0.5 text-xs font-mono font-semibold bg-primary-subtle text-primary rounded-md tabular-nums">
              {rows.length}
            </span>
          </div>
          <p className="text-xs sm:text-sm text-muted-foreground mt-1">{meta.description}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleExportCsv}
            className="g-btn-tonal inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-xl cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>CSV</span>
          </button>
          <button
            type="button"
            onClick={handleExportJson}
            className="g-btn-tonal inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-xl cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>JSON</span>
          </button>
          <button
            type="button"
            onClick={onRefresh}
            aria-label="Actualiser la table"
            className="g-btn-tonal inline-flex items-center justify-center w-9 h-9 rounded-xl cursor-pointer"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
          {meta.creatable && canWrite && (
            <button
              type="button"
              onClick={onCreate}
              className="g-btn-primary inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-xl cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Créer {meta.singularLabel}</span>
            </button>
          )}
        </div>
      </div>

      {/* Filament Filter Tabs */}
      {blueprint.tabs && blueprint.tabs.length > 0 && (
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          {blueprint.tabs.map((tab) => {
            const active = tab.id === activeTabId;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setActiveTabId(tab.id);
                  setPage(1);
                }}
                className={`inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold rounded-xl whitespace-nowrap cursor-pointer transition-all duration-200 ease-[var(--ease-m3-standard)] ${
                  active
                    ? 'g-btn-primary'
                    : 'bg-surface-secondary text-muted-foreground hover:bg-surface-hover hover:text-foreground'
                }`}
              >
                <span>{tab.label}</span>
                <span
                  className={`px-1.5 py-0.5 text-[10px] font-mono rounded-md tabular-nums ${
                    active ? 'bg-white/20 text-white' : 'bg-white/80 text-primary'
                  }`}
                >
                  {tabCounts[tab.id] ?? 0}
                </span>
              </button>
            );
          })}
        </div>
      )}

      {/* Bulk Selection Action Bar */}
      {selectedIds.size > 0 && (
        <div className="bg-primary text-white rounded-2xl px-4 py-3 flex flex-wrap items-center justify-between gap-3 shadow-[var(--shadow-m3-2)]">
          <div className="flex items-center gap-3 text-xs">
            <span className="font-semibold tabular-nums">
              {selectedIds.size} {selectedIds.size > 1 ? 'éléments sélectionnés' : 'élément sélectionné'}
            </span>
            <button
              type="button"
              onClick={() => setSelectedIds(new Set())}
              className="text-white/80 hover:text-white underline cursor-pointer"
            >
              Tout désélectionner
            </button>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {availableBulkActions.map((ba) => (
              <button
                key={ba.id}
                type="button"
                disabled={busyAction}
                onClick={async () => {
                  const ids = Array.from(selectedIds);
                  if (ba.action === 'delete') {
                    setConfirmDelete({
                      mode: 'bulk',
                      ids,
                      label: `${ids.length} élément(s) de « ${meta.label} »`,
                    });
                    return;
                  }
                  setBusyAction(true);
                  try {
                    await onBulkAction(ba.action, ids, ba.value);
                    setSelectedIds(new Set());
                  } finally {
                    setBusyAction(false);
                  }
                }}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg cursor-pointer transition-colors disabled:opacity-60 ${
                  ba.tone === 'danger'
                    ? 'bg-status-danger text-white hover:bg-status-danger/90'
                    : ba.tone === 'primary'
                      ? 'bg-white text-primary hover:bg-primary-subtle/40'
                      : 'bg-white/15 text-white hover:bg-white/25'
                }`}
              >
                {ba.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Main Filament Table Card */}
      <div className="g-card-elevated overflow-hidden">
        {/* Table Toolbar */}
        <div className="px-4 py-3.5 border-b border-border-subtle flex flex-wrap items-center justify-between gap-3 bg-surface-secondary/75">
          <div className="relative flex-1 min-w-[220px] max-w-md">
            <Search className="w-4 h-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder={`Rechercher dans ${meta.label.toLowerCase()}…`}
              className="w-full pl-9 pr-3 py-2 text-xs bg-white border border-transparent rounded-xl text-foreground shadow-[var(--shadow-m3-1)] focus:outline-none focus:border-primary/40 transition-all duration-200 ease-[var(--ease-m3-standard)]"
            />
          </div>

          <div className="flex items-center gap-2 relative">
            {/* Faceted Filters Popover */}
            {blueprint.filterFields && blueprint.filterFields.length > 0 && (
              <div className="relative">
                <button
                  type="button"
                  onClick={() => {
                    setFiltersMenuOpen((v) => !v);
                    setColumnsMenuOpen(false);
                  }}
                  className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-xl cursor-pointer transition-colors duration-150 ${
                    activeFacetCount > 0
                      ? 'g-btn-tonal font-semibold'
                      : 'bg-white/80 text-primary hover:bg-primary-subtle/70'
                  }`}
                >
                  <Filter className="w-3.5 h-3.5" />
                  <span>Filtres</span>
                  {activeFacetCount > 0 && (
                    <span className="px-1.5 py-0.5 text-[10px] font-mono bg-primary text-white rounded-md">
                      {activeFacetCount}
                    </span>
                  )}
                </button>
                {filtersMenuOpen && (
                  <div className="g-menu absolute right-0 mt-2 w-72 p-4 z-30 space-y-3 drawer-slide-enter">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-foreground">Filtres avancés</span>
                      <button
                        type="button"
                        onClick={() => {
                          setFilters({});
                          setPage(1);
                        }}
                        className="text-[11px] text-primary hover:underline cursor-pointer"
                      >
                        Réinitialiser
                      </button>
                    </div>
                    {blueprint.filterFields.map((ff) => (
                      <div key={ff.field}>
                        <label className="block text-[11px] font-medium text-muted-foreground mb-1">
                          {ff.label}
                        </label>
                        <select
                          value={filters[ff.field] || 'ALL'}
                          onChange={(e) => {
                            setFilters((prev) => ({ ...prev, [ff.field]: e.target.value }));
                            setPage(1);
                          }}
                          className="w-full bg-surface-secondary border border-transparent rounded-xl px-2.5 py-1.5 text-xs text-foreground"
                        >
                          <option value="ALL">Tous</option>
                          {ff.options.map((opt) => (
                            <option key={opt.value} value={opt.value}>
                              {opt.label}
                            </option>
                          ))}
                        </select>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Column Visibility Popover */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setColumnsMenuOpen((v) => !v);
                  setFiltersMenuOpen(false);
                }}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium bg-white/80 text-primary rounded-xl hover:bg-primary-subtle/70 cursor-pointer transition-colors duration-150"
              >
                <Columns3 className="w-3.5 h-3.5" />
                <span>Colonnes</span>
              </button>
              {columnsMenuOpen && (
                <div className="g-menu absolute right-0 mt-2 w-56 p-3 z-30 space-y-1.5 drawer-slide-enter">
                  <p className="text-[11px] font-semibold text-foreground px-1 pb-1 border-b border-border">
                    Colonnes affichées
                  </p>
                  {blueprint.columns.map((col) => {
                    const checked = !hiddenCols.has(col.key);
                    return (
                      <label
                        key={col.key}
                        className="flex items-center gap-2 px-1.5 py-1 rounded-lg hover:bg-primary-subtle/40 text-xs text-foreground cursor-pointer"
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => {
                            setHiddenCols((prev) => {
                              const next = new Set(prev);
                              if (next.has(col.key)) next.delete(col.key);
                              else if (visibleColumns.length > 1) next.add(col.key);
                              return next;
                            });
                          }}
                          className="accent-primary cursor-pointer"
                        />
                        <span>{col.label}</span>
                      </label>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Table Content */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-border-subtle bg-surface-secondary/50 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                {availableBulkActions.length > 0 && (
                  <th className="w-10 px-4 py-3">
                    <input
                      type="checkbox"
                      checked={allOnPageSelected}
                      onChange={toggleSelectAllOnPage}
                      aria-label="Sélectionner toute la page"
                      className="accent-primary cursor-pointer"
                    />
                  </th>
                )}
                {visibleColumns.map((col) => (
                  <th key={col.key} className="px-4 py-3 whitespace-nowrap">
                    {col.sortable ? (
                      <button
                        type="button"
                        onClick={() => handleSort(col)}
                        className="inline-flex items-center gap-1 hover:text-foreground cursor-pointer uppercase tracking-wider"
                      >
                        <span>{col.label}</span>
                        {sortField === col.key ? (
                          sortDir === 'asc' ? (
                            <ArrowUp className="w-3 h-3 text-primary" />
                          ) : (
                            <ArrowDown className="w-3 h-3 text-primary" />
                          )
                        ) : (
                          <ArrowUpDown className="w-3 h-3 opacity-40" />
                        )}
                      </button>
                    ) : (
                      col.label
                    )}
                  </th>
                ))}
                <th className="px-4 py-3 text-right whitespace-nowrap">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-subtle text-sm">
              {loading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <tr key={i} className="animate-pulse">
                    <td colSpan={visibleColumns.length + 2} className="px-4 py-4">
                      <div className="h-4 bg-surface-secondary rounded w-3/4" />
                    </td>
                  </tr>
                ))
              ) : queryResult.items.length === 0 ? (
                <tr>
                  <td colSpan={visibleColumns.length + 2} className="px-6 py-12 text-center">
                    <p className="font-serif text-lg text-foreground">Aucun enregistrement trouvé</p>
                    <p className="text-xs text-muted-foreground mt-1">
                      Ajustez vos filtres ou créez une nouvelle entrée dans « {meta.label} ».
                    </p>
                  </td>
                </tr>
              ) : (
                queryResult.items.map((row) => {
                  const id = getRowId(row);
                  const selected = selectedIds.has(id);
                  const publicHref = blueprint.publicUrl ? blueprint.publicUrl(row) : null;
                  const wfNext =
                    resource === 'legal_documents' && onQuickWorkflow
                      ? nextWorkflowStep(String(row.workflowStatus || 'BROUILLON') as EditorialWorkflowStatus, userRole)
                      : null;

                  return (
                    <tr
                      key={id}
                      className={`transition-[background-color] duration-150 ease-[var(--ease-m3-standard)] ${
                        selected ? 'bg-primary-subtle/65' : 'hover:bg-primary-subtle/45'
                      }`}
                    >
                      {availableBulkActions.length > 0 && (
                        <td className="px-4 py-3.5 align-middle">
                          <input
                            type="checkbox"
                            checked={selected}
                            onChange={() => toggleSelectRow(id)}
                            aria-label={`Sélectionner ${id}`}
                            className="accent-primary cursor-pointer"
                          />
                        </td>
                      )}
                      {visibleColumns.map((col) => (
                        <td key={col.key} className="px-4 py-3.5 align-middle">
                          {renderCell(row, col)}
                        </td>
                      ))}
                      <td className="px-4 py-3.5 align-middle text-right whitespace-nowrap">
                        <div className="inline-flex items-center justify-end gap-1.5">
                          {/* Quick workflow transition for legal_documents */}
                          {wfNext && onQuickWorkflow && (
                            <button
                              type="button"
                              onClick={() => onQuickWorkflow(id, wfNext)}
                              className="g-btn-tonal px-2.5 py-1 text-[11px] font-semibold rounded-xl cursor-pointer"
                            >
                              → {WORKFLOW_LABELS[wfNext].label}
                            </button>
                          )}

                          {/* Quick triage for error_reports */}
                          {resource === 'error_reports' &&
                            canWrite &&
                            onQuickPatch &&
                            String(row.status) !== 'RESOLU' && (
                              <button
                                type="button"
                                onClick={() => onQuickPatch(id, { status: 'RESOLU' })}
                                className="g-btn-tonal inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold rounded-xl cursor-pointer"
                              >
                                <CheckCircle2 className="w-3 h-3" />
                                <span>Résoudre</span>
                              </button>
                            )}

                          {/* Quick triage for contact_messages */}
                          {resource === 'contact_messages' &&
                            canWrite &&
                            onQuickPatch &&
                            String(row.status) !== 'TRAITE' && (
                              <button
                                type="button"
                                onClick={() => onQuickPatch(id, { status: 'TRAITE' })}
                                className="g-btn-tonal inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold rounded-xl cursor-pointer"
                              >
                                <CheckCircle2 className="w-3 h-3" />
                                <span>Traiter</span>
                              </button>
                            )}

                          {/* Quick confirm for appointments */}
                          {resource === 'appointments' &&
                            canWrite &&
                            onQuickPatch &&
                            String(row.status) === 'EN_ATTENTE' && (
                              <button
                                type="button"
                                onClick={() => onQuickPatch(id, { status: 'CONFIRME' })}
                                className="g-btn-tonal inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold rounded-xl cursor-pointer"
                              >
                                <CheckCircle2 className="w-3 h-3" />
                                <span>Confirmer</span>
                              </button>
                            )}

                          {/* SUPER_ADMIN grant/revoke Pro on users */}
                          {resource === 'users' &&
                            userRole === 'SUPER_ADMIN' &&
                            onToggleUserPro && (
                              <button
                                type="button"
                                onClick={() =>
                                  onToggleUserPro(id, String(row.subscriptionStatus || 'FREE') !== 'ACTIVE')
                                }
                                className={`inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold rounded-xl cursor-pointer ${
                                  String(row.subscriptionStatus || 'FREE') === 'ACTIVE'
                                    ? 'bg-status-danger-subtle text-status-danger'
                                    : 'bg-primary-subtle text-primary'
                                }`}
                              >
                                <Crown className="w-3 h-3" />
                                <span>
                                  {String(row.subscriptionStatus || 'FREE') === 'ACTIVE'
                                    ? 'Révoquer Pro'
                                    : 'Activer Pro'}
                                </span>
                              </button>
                            )}

                          {/* Public Preview */}
                          {publicHref && (
                            <Link
                              to={publicHref}
                              target="_blank"
                              rel="noreferrer"
                              title="Voir sur le site public"
                              className="p-1.5 text-primary hover:text-foreground hover:bg-primary-subtle rounded-xl transition-colors duration-150"
                            >
                              <ExternalLink className="w-3.5 h-3.5" />
                            </Link>
                          )}

                          {/* Edit / View */}
                          {blueprint.sections.length > 0 && (
                            <button
                              type="button"
                              onClick={() => onEdit(row)}
                              className="g-btn-tonal inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-xl cursor-pointer"
                            >
                              {meta.editable && canWrite ? (
                                <>
                                  <Edit3 className="w-3.5 h-3.5" />
                                  <span>Modifier</span>
                                </>
                              ) : (
                                <>
                                  <Eye className="w-3.5 h-3.5" />
                                  <span>Voir</span>
                                </>
                              )}
                            </button>
                          )}

                          {/* Delete */}
                          {meta.deletable && canDelete && (
                            <button
                              type="button"
                              onClick={() =>
                                setConfirmDelete({
                                  mode: 'single',
                                  ids: [id],
                                  label: String(
                                    row.title || row.number || row.term || row.name || row.subject || row.key || id
                                  ),
                                })
                              }
                              title="Supprimer"
                              className="p-1.5 text-status-danger hover:bg-status-danger-subtle rounded-xl cursor-pointer transition-colors duration-150"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Footer */}
        <div className="px-4 py-3 border-t border-border-subtle bg-surface-secondary/75 flex flex-wrap items-center justify-between gap-3 text-xs text-muted-foreground">
          <div className="flex items-center gap-3">
            <span className="tabular-nums">
              Affichage{' '}
              <strong className="text-foreground">
                {queryResult.total === 0 ? 0 : (queryResult.page - 1) * queryResult.pageSize + 1}
              </strong>
              –
              <strong className="text-foreground">
                {Math.min(queryResult.page * queryResult.pageSize, queryResult.total)}
              </strong>{' '}
              sur <strong className="text-foreground">{queryResult.total}</strong>
            </span>
            <select
              aria-label="Lignes par page"
              value={pageSize}
              onChange={(e) => {
                setPageSize(Number(e.target.value));
                setPage(1);
              }}
              className="bg-white border border-transparent shadow-[var(--shadow-m3-1)] rounded-xl px-2.5 py-1 text-xs text-foreground"
            >
              {[10, 15, 25, 50, 100].map((n) => (
                <option key={n} value={n}>
                  {n} / page
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={queryResult.page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="g-btn-tonal inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl disabled:opacity-40 cursor-pointer"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
              <span>Précédent</span>
            </button>
            <span className="px-2 tabular-nums font-medium text-foreground">
              {queryResult.page} / {queryResult.totalPages}
            </span>
            <button
              type="button"
              disabled={queryResult.page >= queryResult.totalPages}
              onClick={() => setPage((p) => Math.min(queryResult.totalPages, p + 1))}
              className="g-btn-tonal inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl disabled:opacity-40 cursor-pointer"
            >
              <span>Suivant</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Accessible Delete Confirmation Modal */}
      {confirmDelete && (
        <div className="fixed inset-0 z-50 bg-foreground/35 backdrop-blur-[2px] flex items-center justify-center p-4">
          <div
            role="alertdialog"
            aria-modal="true"
            className="g-menu max-w-md w-full p-6 space-y-4 drawer-slide-enter"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="font-serif text-xl font-semibold text-foreground">Confirmer la suppression</h3>
                <p className="text-xs text-muted-foreground mt-1">
                  Cette action est définitive dans PostgreSQL et sera consignée dans le journal d’audit.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setConfirmDelete(null)}
                className="p-1.5 text-primary hover:bg-surface-secondary rounded-xl cursor-pointer transition-colors duration-150"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-sm text-foreground bg-surface-secondary rounded-xl p-3.5">
              Supprimer : <strong>{confirmDelete.label}</strong> ?
            </p>
            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                disabled={busyAction}
                onClick={() => setConfirmDelete(null)}
                className="g-btn-tonal px-4 py-2 text-xs font-semibold rounded-xl cursor-pointer"
              >
                Annuler
              </button>
              <button
                type="button"
                disabled={busyAction}
                onClick={async () => {
                  setBusyAction(true);
                  try {
                    if (confirmDelete.mode === 'single') {
                      await onDelete(confirmDelete.ids[0]);
                    } else {
                      await onBulkAction('delete', confirmDelete.ids);
                      setSelectedIds(new Set());
                    }
                    setConfirmDelete(null);
                  } finally {
                    setBusyAction(false);
                  }
                }}
                className="px-4 py-2 text-xs font-semibold bg-status-danger text-white rounded-xl hover:bg-status-danger/90 disabled:opacity-60 cursor-pointer transition-colors duration-150"
              >
                {busyAction ? 'Suppression…' : 'Supprimer définitivement'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
