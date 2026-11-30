import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  Braces,
  CheckCircle2,
  Edit3,
  Eye,
  EyeOff,
  FilePlus2,
  Plus,
  Search,
  Sparkles,
  Trash2,
  Wand2,
  X,
} from 'lucide-react';
import {
  getResourceMeta,
  type AdminResourceKey,
} from '../../lib/adminEngine';
import { canTransitionWorkflow } from '../../lib/editorialWorkflow';
import {
  normalizeJsonLegalStrings,
  normalizeLegalParagraphArray,
  normalizeLegalText,
} from '../../lib/legalTextFormatter';
import { LegalStatusText, WORKFLOW_LABELS } from '../LegalBadges';
import { LegalRichText } from '../LegalRichText';
import {
  RESOURCE_BLUEPRINTS,
  type FormFieldSchema,
  type SelectOption,
} from './resourceSchemas';
import type { EditorialWorkflowStatus, LegalStatus, UserRole } from '../../types/legal';

interface FilamentResourceFormProps {
  open: boolean;
  resource: Exclude<AdminResourceKey, 'dashboard'>;
  mode: 'create' | 'edit';
  record: Record<string, unknown> | null;
  userRole: UserRole;
  canWrite: boolean;
  canDelete: boolean;
  legalCodesList: Array<Record<string, unknown>>;
  codeArticlesList?: Array<Record<string, unknown>>;
  loadingCodeArticles?: boolean;
  initialOverrides?: Record<string, unknown>;
  onClose: () => void;
  onSubmit: (payload: Record<string, unknown>) => Promise<{ duplicates?: Array<{ id: string; reference: string; title: string; reason: string }> } | void>;
  onTransitionWorkflow?: (docId: string, target: EditorialWorkflowStatus) => Promise<void>;
  onCreateChildArticle?: (codeId: string) => void;
  onEditChildArticle?: (article: Record<string, unknown>) => void;
  onDeleteChildArticle?: (articleId: string) => Promise<void>;
}

const ALL_WORKFLOW_TARGETS: EditorialWorkflowStatus[] = [
  'BROUILLON',
  'EN_VERIFICATION',
  'VALIDE',
  'PUBLIE',
  'ARCHIVE',
];

function buildInitialValues(
  resource: Exclude<AdminResourceKey, 'dashboard'>,
  mode: 'create' | 'edit',
  record: Record<string, unknown> | null,
  overrides?: Record<string, unknown>
): Record<string, unknown> {
  const blueprint = RESOURCE_BLUEPRINTS[resource];
  const values: Record<string, unknown> = {};

  for (const section of blueprint.sections) {
    for (const field of section.fields) {
      if (mode === 'edit' && record && record[field.name] !== undefined) {
        values[field.name] = record[field.name];
      } else if (overrides && overrides[field.name] !== undefined) {
        values[field.name] = overrides[field.name];
      } else if (field.defaultValue !== undefined) {
        values[field.name] =
          typeof field.defaultValue === 'object' && field.defaultValue !== null
            ? JSON.parse(JSON.stringify(field.defaultValue))
            : field.defaultValue;
      } else if (field.kind === 'checkbox') {
        values[field.name] = false;
      } else if (field.kind === 'number') {
        values[field.name] = 0;
      } else if (field.kind === 'tags' || field.kind === 'lines' || field.kind === 'links') {
        values[field.name] = [];
      } else if (field.kind === 'json') {
        values[field.name] = [];
      } else {
        values[field.name] = '';
      }
    }
  }
  return values;
}

export function FilamentResourceForm({
  open,
  resource,
  mode,
  record,
  userRole,
  canWrite,
  canDelete,
  legalCodesList,
  codeArticlesList = [],
  loadingCodeArticles = false,
  initialOverrides,
  onClose,
  onSubmit,
  onTransitionWorkflow,
  onCreateChildArticle,
  onEditChildArticle,
  onDeleteChildArticle,
}: FilamentResourceFormProps) {
  const meta = getResourceMeta(resource);
  const blueprint = RESOURCE_BLUEPRINTS[resource];

  const [values, setValues] = useState<Record<string, unknown>>({});
  const [jsonBuffers, setJsonBuffers] = useState<Record<string, string>>({});
  const [jsonErrors, setJsonErrors] = useState<Record<string, string>>({});
  const [tagDrafts, setTagDrafts] = useState<Record<string, string>>({});
  const [isImportMode, setIsImportMode] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [transitioning, setTransitioning] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [duplicateWarnings, setDuplicateWarnings] = useState<
    Array<{ id: string; reference: string; title: string; reason: string }>
  >([]);
  const [drawerTab, setDrawerTab] = useState<'form' | 'relations'>('form');
  const [relationQuery, setRelationQuery] = useState('');
  const [previewFields, setPreviewFields] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (!open) return;
    const init = buildInitialValues(resource, mode, record, initialOverrides);
    setValues(init);
    const buffers: Record<string, string> = {};
    for (const section of blueprint.sections) {
      for (const field of section.fields) {
        if (field.kind === 'json') {
          const val = init[field.name];
          buffers[field.name] = val == null ? '' : JSON.stringify(val, null, 2);
        }
      }
    }
    setJsonBuffers(buffers);
    setJsonErrors({});
    setTagDrafts({});
    setIsImportMode(false);
    setFormError(null);
    setDuplicateWarnings([]);
    setDrawerTab('form');
    setRelationQuery('');
    setPreviewFields({});
  }, [open, resource, mode, record, blueprint, initialOverrides]);

  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  const codeSelectOptions: SelectOption[] = useMemo(
    () =>
      legalCodesList.map((c) => ({
        value: String(c.id || ''),
        label: `${String(c.title || c.slug || '')} (${String(c.reference || '')})`,
      })),
    [legalCodesList]
  );

  const filteredChildArticles = useMemo(() => {
    if (resource !== 'legal_codes' || !record) return [];
    const codeId = String(record.id || '');
    const q = relationQuery.trim().toLowerCase();
    return codeArticlesList
      .filter((a) => String(a.codeId || '') === codeId)
      .filter((a) => {
        if (!q) return true;
        return `${a.number || ''} ${a.title || ''} ${a.nodeId || ''}`.toLowerCase().includes(q);
      })
      .sort((a, b) => Number(a.sortOrder || 0) - Number(b.sortOrder || 0));
  }, [resource, record, codeArticlesList, relationQuery]);

  if (!open) return null;

  const isReadOnly = !canWrite || (mode === 'edit' && !meta.editable);
  const currentWorkflow =
    resource === 'legal_documents' && record
      ? (String(record.workflowStatus || 'BROUILLON') as EditorialWorkflowStatus)
      : null;

  const allowedWorkflowTargets = currentWorkflow
    ? ALL_WORKFLOW_TARGETS.filter(
        (target) => target !== currentWorkflow && canTransitionWorkflow(currentWorkflow, target, userRole).allowed
      )
    : [];

  const handleFieldChange = (name: string, nextVal: unknown) => {
    setValues((prev) => ({ ...prev, [name]: nextVal }));
  };

  const handleJsonChange = (name: string, raw: string) => {
    setJsonBuffers((prev) => ({ ...prev, [name]: raw }));
    if (!raw.trim()) {
      setJsonErrors((prev) => {
        const next = { ...prev };
        delete next[name];
        return next;
      });
      handleFieldChange(name, null);
      return;
    }
    try {
      const parsed = JSON.parse(raw);
      setJsonErrors((prev) => {
        const next = { ...prev };
        delete next[name];
        return next;
      });
      handleFieldChange(name, parsed);
    } catch (err: any) {
      setJsonErrors((prev) => ({ ...prev, [name]: err.message || 'JSON invalide' }));
    }
  };

  const formatJsonField = (name: string) => {
    const raw = jsonBuffers[name] || '';
    if (!raw.trim()) return;
    try {
      const parsed = JSON.parse(raw);
      setJsonBuffers((prev) => ({ ...prev, [name]: JSON.stringify(parsed, null, 2) }));
      setJsonErrors((prev) => {
        const next = { ...prev };
        delete next[name];
        return next;
      });
    } catch {
      // Keep existing error visible
    }
  };

  const cleanJsonLegalField = (name: string) => {
    const raw = jsonBuffers[name] || '';
    if (!raw.trim()) return;
    try {
      const parsed = JSON.parse(raw);
      const cleaned = normalizeJsonLegalStrings(parsed);
      setJsonBuffers((prev) => ({ ...prev, [name]: JSON.stringify(cleaned, null, 2) }));
      handleFieldChange(name, cleaned);
      setJsonErrors((prev) => {
        const next = { ...prev };
        delete next[name];
        return next;
      });
    } catch {
      // Keep existing error visible
    }
  };

  const togglePreview = (name: string) => {
    setPreviewFields((prev) => ({ ...prev, [name]: !prev[name] }));
  };

  const renderJsonLegalPreview = (parsed: unknown) => {
    if (!parsed) {
      return <p className="text-xs text-muted-foreground italic">Aucun contenu JSON à prévisualiser.</p>;
    }
    const items = Array.isArray(parsed) ? parsed : [parsed];
    const previewBlocks: Array<{ label: string; subtitle?: string; content: string | string[]; detectSubheadings?: boolean }> = [];

    for (let i = 0; i < items.length; i++) {
      const entry = items[i];
      if (!entry || typeof entry !== 'object') continue;
      const rec = entry as Record<string, unknown>;

      // Versions d'articles de code : { versionId, label, content: string[] }
      if (Array.isArray(rec.content) && rec.content.every((c) => typeof c === 'string')) {
        previewBlocks.push({
          label: String(rec.label || rec.versionId || `Version ${i + 1}`),
          subtitle: rec.effectiveFrom ? `En vigueur depuis ${String(rec.effectiveFrom)}` : undefined,
          content: rec.content as string[],
        });
        continue;
      }

      // Versions de lois/décrets : { versionId, label, sections: [{ heading, paragraphs }] }
      if (Array.isArray(rec.sections)) {
        for (const sec of rec.sections as Array<Record<string, unknown>>) {
          if (Array.isArray(sec.paragraphs)) {
            previewBlocks.push({
              label: String(sec.heading || rec.label || `Section`),
              subtitle: rec.label ? String(rec.label) : undefined,
              content: sec.paragraphs as string[],
            });
          } else if (Array.isArray(sec.items)) {
            previewBlocks.push({
              label: String(sec.heading || `Section`),
              content: sec.items as string[],
              detectSubheadings: true,
            });
          }
        }
        continue;
      }

      // Dispositions de conventions collectives : { article, title, content: string }
      if (typeof rec.content === 'string') {
        previewBlocks.push({
          label: [rec.article, rec.title].filter(Boolean).map(String).join(' — ') || `Disposition ${i + 1}`,
          subtitle: rec.section ? String(rec.section) : undefined,
          content: rec.content,
        });
        continue;
      }

      // Sections de fiches pratiques : { heading, items: string[] }
      if (Array.isArray(rec.items) && rec.items.every((c) => typeof c === 'string')) {
        previewBlocks.push({
          label: String(rec.heading || `Section ${i + 1}`),
          content: rec.items as string[],
          detectSubheadings: true,
        });
        continue;
      }

      // Sections CMS : { title, body }
      if (typeof rec.body === 'string') {
        previewBlocks.push({
          label: String(rec.title || rec.eyebrow || `Bloc ${i + 1}`),
          content: rec.body,
        });
      }
    }

    if (previewBlocks.length === 0) {
      return (
        <p className="text-xs text-muted-foreground italic">
          Structure JSON technique sans texte de lecture directe (sommaire, paramètres ou métadonnées).
        </p>
      );
    }

    return (
      <div className="space-y-4 max-h-96 overflow-y-auto pr-1">
        {previewBlocks.slice(0, 20).map((blk, idx) => (
          <div key={idx} className="bg-white border border-border rounded-md p-4">
            <p className="text-xs font-semibold text-primary">{blk.label}</p>
            {blk.subtitle && <p className="text-[11px] text-muted-foreground mt-0.5">{blk.subtitle}</p>}
            <LegalRichText
              content={blk.content}
              variant={blk.detectSubheadings ? 'resource' : 'compact'}
              detectSubheadings={blk.detectSubheadings}
              className="mt-2.5"
            />
          </div>
        ))}
        {previewBlocks.length > 20 && (
          <p className="text-[11px] text-muted-foreground text-center">
            … et {previewBlocks.length - 20} autres blocs (affichage limité aux 20 premiers dans l’aperçu).
          </p>
        )}
      </div>
    );
  };

  const addTag = (name: string) => {
    const raw = (tagDrafts[name] || '').trim();
    if (!raw) return;
    const current = Array.isArray(values[name]) ? (values[name] as string[]) : [];
    const tokens = raw
      .split(',')
      .map((t) => t.trim())
      .filter((t) => t && !current.includes(t));
    if (tokens.length > 0) {
      handleFieldChange(name, [...current, ...tokens]);
    }
    setTagDrafts((prev) => ({ ...prev, [name]: '' }));
  };

  const removeTag = (name: string, idx: number) => {
    const current = Array.isArray(values[name]) ? (values[name] as string[]) : [];
    handleFieldChange(
      name,
      current.filter((_, i) => i !== idx)
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isReadOnly) return;

    const jsonErrKeys = Object.keys(jsonErrors);
    if (jsonErrKeys.length > 0) {
      setFormError(`Corrigez la syntaxe JSON dans le champ : ${jsonErrKeys[0]}`);
      return;
    }

    setFormError(null);
    setSubmitting(true);
    try {
      const payload: Record<string, unknown> = { ...values };
      if (resource === 'legal_documents' && mode === 'create') {
        payload.isImport = isImportMode;
      }
      const res = await onSubmit(payload);
      if (res && res.duplicates && res.duplicates.length > 0) {
        setDuplicateWarnings(res.duplicates);
      } else {
        onClose();
      }
    } catch (err: any) {
      setFormError(err?.message || 'Impossible d’enregistrer les modifications.');
    } finally {
      setSubmitting(false);
    }
  };

  const renderField = (field: FormFieldSchema) => {
    const disabled = isReadOnly || (mode === 'edit' && Boolean(field.readOnlyOnEdit));
    const value = values[field.name];
    const baseInput =
      'w-full bg-white border border-border rounded-md px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/15 disabled:bg-surface-secondary disabled:text-muted-foreground';

    if (field.kind === 'checkbox') {
      return (
        <label className="flex items-start gap-3 p-3.5 rounded-md bg-surface-secondary cursor-pointer">
          <input
            type="checkbox"
            checked={Boolean(value)}
            disabled={disabled}
            onChange={(e) => handleFieldChange(field.name, e.target.checked)}
            className="mt-0.5 w-4 h-4 accent-primary rounded cursor-pointer"
          />
          <div>
            <span className="text-sm font-medium text-foreground">{field.label}</span>
            {field.helper && <p className="text-xs text-muted-foreground mt-0.5">{field.helper}</p>}
          </div>
        </label>
      );
    }

    if (field.kind === 'select') {
      const options = field.name === 'codeId' ? codeSelectOptions : field.options || [];
      return (
        <select
          value={String(value ?? '')}
          disabled={disabled}
          required={field.required}
          onChange={(e) => handleFieldChange(field.name, e.target.value)}
          className={baseInput}
        >
          {field.name === 'codeId' && <option value="">— Sélectionner un code juridique —</option>}
          {options.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      );
    }

    if (field.kind === 'textarea') {
      const rawText = String(value ?? '');
      const isPreview = Boolean(previewFields[field.name]);
      return (
        <div className="space-y-2">
          <div className="flex items-center justify-end gap-3">
            {!disabled && rawText.trim().length > 0 && (
              <button
                type="button"
                onClick={() => handleFieldChange(field.name, normalizeLegalText(rawText))}
                className="inline-flex items-center gap-1 text-[11px] font-medium text-primary hover:underline cursor-pointer"
              >
                <Wand2 className="w-3 h-3" />
                <span>Nettoyer la mise en forme</span>
              </button>
            )}
            {rawText.trim().length > 0 && (
              <button
                type="button"
                onClick={() => togglePreview(field.name)}
                className="inline-flex items-center gap-1 text-[11px] font-medium text-muted-foreground hover:text-primary cursor-pointer"
              >
                {isPreview ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
                <span>{isPreview ? 'Masquer l’aperçu' : 'Aperçu de lecture'}</span>
              </button>
            )}
          </div>
          {isPreview ? (
            <div className="bg-surface-secondary border border-border rounded-md p-4">
              <LegalRichText content={rawText} variant="compact" />
            </div>
          ) : (
            <textarea
              rows={5}
              value={rawText}
              disabled={disabled}
              required={field.required}
              placeholder={field.placeholder}
              onChange={(e) => handleFieldChange(field.name, e.target.value)}
              className={`${baseInput} leading-relaxed`}
            />
          )}
        </div>
      );
    }

    if (field.kind === 'lines') {
      const linesArray = Array.isArray(value) ? (value as string[]) : String(value ?? '').split('\n').filter(Boolean);
      const linesText = linesArray.join('\n');
      const isPreview = Boolean(previewFields[field.name]);
      return (
        <div className="space-y-2">
          <div className="flex items-center justify-end gap-3">
            {!disabled && linesArray.length > 0 && (
              <button
                type="button"
                onClick={() => handleFieldChange(field.name, normalizeLegalParagraphArray(linesArray))}
                className="inline-flex items-center gap-1 text-[11px] font-medium text-primary hover:underline cursor-pointer"
              >
                <Wand2 className="w-3 h-3" />
                <span>Nettoyer la mise en forme</span>
              </button>
            )}
            {linesArray.length > 0 && (
              <button
                type="button"
                onClick={() => togglePreview(field.name)}
                className="inline-flex items-center gap-1 text-[11px] font-medium text-muted-foreground hover:text-primary cursor-pointer"
              >
                {isPreview ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
                <span>{isPreview ? 'Masquer l’aperçu' : 'Aperçu de lecture'}</span>
              </button>
            )}
          </div>
          {isPreview ? (
            <div className="bg-surface-secondary border border-border rounded-md p-4">
              <LegalRichText content={linesArray} variant="compact" />
            </div>
          ) : (
            <textarea
              rows={5}
              value={linesText}
              disabled={disabled}
              placeholder={field.placeholder || 'Une entrée par ligne…'}
              onChange={(e) =>
                handleFieldChange(
                  field.name,
                  e.target.value
                    .split('\n')
                    .map((l) => l.trim())
                    .filter(Boolean)
                )
              }
              className={`${baseInput} leading-relaxed`}
            />
          )}
        </div>
      );
    }

    if (field.kind === 'tags') {
      const tags = Array.isArray(value) ? (value as string[]) : [];
      return (
        <div className="space-y-2">
          <div className="flex flex-wrap gap-1.5 min-h-[28px]">
            {tags.length === 0 ? (
              <span className="text-xs text-muted-foreground italic">Aucun élément</span>
            ) : (
              tags.map((tag, idx) => (
                <span
                  key={`${tag}-${idx}`}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium bg-primary-subtle text-primary rounded-lg"
                >
                  <span>{tag}</span>
                  {!disabled && (
                    <button
                      type="button"
                      onClick={() => removeTag(field.name, idx)}
                      className="text-primary/60 hover:text-status-danger cursor-pointer"
                      aria-label={`Retirer ${tag}`}
                    >
                      <X className="w-3 h-3" />
                    </button>
                  )}
                </span>
              ))
            )}
          </div>
          {!disabled && (
            <div className="flex gap-2">
              <input
                type="text"
                value={tagDrafts[field.name] || ''}
                onChange={(e) => setTagDrafts((prev) => ({ ...prev, [field.name]: e.target.value }))}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ',') {
                    e.preventDefault();
                    addTag(field.name);
                  }
                }}
                placeholder="Saisir puis Entrée…"
                className={baseInput}
              />
              <button
                type="button"
                onClick={() => addTag(field.name)}
                className="px-3 py-2 text-xs font-medium bg-primary-subtle text-primary rounded-md hover:bg-primary-subtle-hover hover:text-primary cursor-pointer shrink-0 transition-colors"
              >
                Ajouter
              </button>
            </div>
          )}
        </div>
      );
    }

    if (field.kind === 'links') {
      const links = Array.isArray(value)
        ? (value as Array<{ label: string; path: string }>)
        : [];
      return (
        <div className="space-y-2.5">
          {links.map((item, idx) => (
            <div key={idx} className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center bg-surface-secondary p-2.5 rounded-md">
              <input
                type="text"
                value={item.label || ''}
                disabled={disabled}
                placeholder="Libellé (ex. Article 15.1 Code du travail)"
                onChange={(e) => {
                  const next = [...links];
                  next[idx] = { ...next[idx], label: e.target.value };
                  handleFieldChange(field.name, next);
                }}
                className="sm:col-span-6 bg-white border border-border rounded-lg px-3 py-1.5 text-xs text-foreground"
              />
              <input
                type="text"
                value={item.path || ''}
                disabled={disabled}
                placeholder="/codes/code-du-travail/articles/..."
                onChange={(e) => {
                  const next = [...links];
                  next[idx] = { ...next[idx], path: e.target.value };
                  handleFieldChange(field.name, next);
                }}
                className="sm:col-span-5 bg-white border border-border rounded-lg px-3 py-1.5 text-xs font-mono text-foreground"
              />
              {!disabled && (
                <button
                  type="button"
                  onClick={() =>
                    handleFieldChange(
                      field.name,
                      links.filter((_, i) => i !== idx)
                    )
                  }
                  className="sm:col-span-1 inline-flex items-center justify-center p-1.5 text-status-danger hover:bg-primary-subtle rounded-lg cursor-pointer"
                  aria-label="Supprimer le lien"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          ))}
          {!disabled && (
            <button
              type="button"
              onClick={() => handleFieldChange(field.name, [...links, { label: '', path: '' }])}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-primary bg-primary-subtle rounded-md hover:bg-primary-subtle-hover hover:text-primary cursor-pointer transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Ajouter un renvoi juridique</span>
            </button>
          )}
        </div>
      );
    }

    if (field.kind === 'json') {
      const err = jsonErrors[field.name];
      const isPreview = Boolean(previewFields[field.name]);
      return (
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1 text-[11px] font-mono text-muted-foreground">
              <Braces className="w-3.5 h-3.5" /> Structure JSON
            </span>
            <div className="flex flex-wrap items-center gap-3">
              {!disabled && (
                <>
                  <button
                    type="button"
                    onClick={() => cleanJsonLegalField(field.name)}
                    className="inline-flex items-center gap-1 text-[11px] font-medium text-primary hover:underline cursor-pointer"
                  >
                    <Wand2 className="w-3 h-3" />
                    <span>Nettoyer les textes</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => formatJsonField(field.name)}
                    className="text-[11px] font-medium text-primary hover:underline cursor-pointer"
                  >
                    Indenter JSON
                  </button>
                </>
              )}
              <button
                type="button"
                onClick={() => togglePreview(field.name)}
                className="inline-flex items-center gap-1 text-[11px] font-medium text-muted-foreground hover:text-primary cursor-pointer"
              >
                {isPreview ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
                <span>{isPreview ? 'Éditer JSON' : 'Aperçu de lecture'}</span>
              </button>
            </div>
          </div>
          {isPreview && !err ? (
            <div className="bg-surface-secondary border border-border rounded-md p-3.5">
              {renderJsonLegalPreview(value)}
            </div>
          ) : (
            <textarea
              rows={8}
              value={jsonBuffers[field.name] ?? ''}
              disabled={disabled}
              onChange={(e) => handleJsonChange(field.name, e.target.value)}
              spellCheck={false}
              className={`w-full font-mono text-xs bg-surface-secondary border rounded-md p-3 text-foreground focus:outline-none focus:ring-2 ${
                err
                  ? 'border-status-danger focus:ring-status-danger/20'
                  : 'border-border focus:border-primary focus:ring-primary/15'
              }`}
            />
          )}
          {err && <p className="text-xs text-status-danger font-medium">Syntaxe JSON invalide : {err}</p>}
        </div>
      );
    }

    if (field.kind === 'number') {
      return (
        <input
          type="number"
          value={value === '' || value == null ? '' : Number(value)}
          disabled={disabled}
          required={field.required}
          onChange={(e) => handleFieldChange(field.name, e.target.value === '' ? 0 : Number(e.target.value))}
          className={`${baseInput} tabular-nums`}
        />
      );
    }

    if (field.kind === 'date') {
      return (
        <input
          type="date"
          value={String(value ?? '').slice(0, 10)}
          disabled={disabled}
          required={field.required}
          onChange={(e) => handleFieldChange(field.name, e.target.value)}
          className={`${baseInput} tabular-nums`}
        />
      );
    }

    return (
      <input
        type="text"
        value={String(value ?? '')}
        disabled={disabled}
        required={field.required}
        placeholder={field.placeholder}
        onChange={(e) => handleFieldChange(field.name, e.target.value)}
        className={baseInput}
      />
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-foreground/40 ">
      <div
        role="dialog"
        aria-modal="true"
        aria-label={`${mode === 'create' ? 'Créer' : 'Modifier'} ${meta.singularLabel}`}
        className="w-full max-w-3xl bg-surface-secondary h-full shadow-2xl border-l border-border flex flex-col overflow-hidden"
      >
        {/* Drawer Header */}
        <div className="bg-white border-b border-border px-6 py-4 flex items-start justify-between gap-4 shrink-0">
          <div className="min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
              {meta.label} · {mode === 'create' ? 'Nouvel enregistrement' : isReadOnly ? 'Consultation' : 'Édition'}
            </p>
            <h2 className="font-serif text-xl font-semibold text-foreground truncate mt-0.5">
              {mode === 'create'
                ? `Créer : ${meta.singularLabel}`
                : String(
                    record?.title ||
                      record?.number ||
                      record?.term ||
                      record?.name ||
                      record?.subject ||
                      record?.documentRef ||
                      record?.label ||
                      record?.key ||
                      meta.singularLabel
                  )}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fermer le panneau"
            className="w-9 h-9 rounded-md bg-primary-subtle text-primary hover:bg-primary-subtle-hover hover:text-primary flex items-center justify-center cursor-pointer shrink-0 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Relation Manager Tabs for legal_codes in Edit mode */}
        {resource === 'legal_codes' && mode === 'edit' && record && (
          <div className="bg-white border-b border-border px-6 flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setDrawerTab('form')}
              className={`px-3.5 py-2.5 text-xs font-semibold border-b-2 cursor-pointer transition-colors ${
                drawerTab === 'form'
                  ? 'border-primary text-primary'
                  : 'border-transparent text-muted-foreground hover:text-foreground'
              }`}
            >
              Métadonnées & Sommaire du code
            </button>
            <button
              type="button"
              onClick={() => setDrawerTab('relations')}
              className={`px-3.5 py-2.5 text-xs font-semibold border-b-2 cursor-pointer inline-flex items-center gap-2 transition-colors ${
                drawerTab === 'relations'
                  ? 'border-primary text-primary'
                  : 'border-transparent text-muted-foreground hover:text-foreground'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>Articles rattachés (Relation Manager)</span>
              <span className="px-1.5 py-0.5 text-[10px] font-mono rounded-md bg-primary-subtle text-primary">
                {filteredChildArticles.length}
              </span>
            </button>
          </div>
        )}

        {/* Drawer Body */}
        {drawerTab === 'relations' && resource === 'legal_codes' && record ? (
          <div className="flex-1 overflow-y-auto p-6 space-y-4">
            <div className="g-card-elevated p-4 flex flex-wrap items-center justify-between gap-3">
              <div className="relative flex-1 min-w-[200px]">
                <Search className="w-4 h-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="search"
                  value={relationQuery}
                  onChange={(e) => setRelationQuery(e.target.value)}
                  placeholder="Filtrer les articles de ce code…"
                  className="w-full pl-9 pr-3 py-2 text-xs bg-surface-secondary border border-border rounded-md text-foreground focus:outline-none focus:border-primary"
                />
              </div>
              {canWrite && onCreateChildArticle && (
                <button
                  type="button"
                  onClick={() => onCreateChildArticle(String(record.id))}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-primary text-white rounded-md hover:bg-primary-hover cursor-pointer transition-colors"
                >
                  <FilePlus2 className="w-3.5 h-3.5" />
                  <span>Ajouter un article à ce code</span>
                </button>
              )}
            </div>

            {loadingCodeArticles ? (
              <div className="g-card-elevated p-8 text-center text-xs text-muted-foreground">
                Chargement des articles du code…
              </div>
            ) : filteredChildArticles.length === 0 ? (
              <div className="g-card-elevated p-8 text-center text-sm text-muted-foreground">
                Aucun article rattaché ne correspond à ce filtre.
              </div>
            ) : (
              <div className="g-card-elevated divide-y divide-border overflow-hidden">
                {filteredChildArticles.map((art) => (
                  <div
                    key={String(art.id)}
                    className="px-4 py-3 flex items-center justify-between gap-3 hover:bg-primary-subtle/40 transition-colors"
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-xs font-semibold text-primary">{String(art.number || '')}</span>
                        <LegalStatusText status={String(art.status || 'EN_VIGUEUR') as LegalStatus} />
                        {Boolean(art.isVerbatimVerified) && (
                          <span className="text-[10px] font-semibold text-status-success bg-status-success-subtle px-1.5 py-0.5 rounded">
                            Verbatim JORCI
                          </span>
                        )}
                      </div>
                      <p className="text-sm text-foreground truncate mt-0.5">
                        {String(art.title || 'Sans intitulé éditorial')}
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      {onEditChildArticle && (
                        <button
                          type="button"
                          onClick={() => onEditChildArticle(art)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-primary bg-primary-subtle rounded-lg hover:bg-primary-subtle-hover hover:text-primary cursor-pointer transition-colors"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                          <span>Modifier</span>
                        </button>
                      )}
                      {canDelete && onDeleteChildArticle && (
                        <button
                          type="button"
                          onClick={() => onDeleteChildArticle(String(art.id))}
                          aria-label={`Supprimer ${String(art.number)}`}
                          className="p-1.5 text-status-danger hover:bg-primary-subtle rounded-lg cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="flex-1 flex flex-col overflow-hidden">
            <div className="flex-1 overflow-y-auto p-6 space-y-5">
              {/* Structured Import Toggle for legal_documents creation */}
              {resource === 'legal_documents' && mode === 'create' && (
                <div className="g-card-elevated p-4 flex items-center justify-between gap-4">
                  <div className="flex items-start gap-3">
                    <span className="w-9 h-9 rounded-md bg-status-warning-subtle text-status-warning flex items-center justify-center shrink-0">
                      <Sparkles className="w-4 h-4" />
                    </span>
                    <div>
                      <p className="text-sm font-semibold text-foreground">Mode Import structuré (quarantaine)</p>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        Place automatiquement le texte au statut <strong>Importé</strong> avec contrôle anti-doublons avant vérification juridique.
                      </p>
                    </div>
                  </div>
                  <label className="inline-flex items-center gap-2 cursor-pointer shrink-0">
                    <input
                      type="checkbox"
                      checked={isImportMode}
                      onChange={(e) => setIsImportMode(e.target.checked)}
                      className="w-4 h-4 accent-primary cursor-pointer"
                    />
                    <span className="text-xs font-semibold text-primary">
                      {isImportMode ? 'Importé' : 'Brouillon'}
                    </span>
                  </label>
                </div>
              )}

              {/* Live Editorial Workflow Transition Bar for legal_documents edit */}
              {resource === 'legal_documents' && mode === 'edit' && record && currentWorkflow && onTransitionWorkflow && (
                <div className="g-card-elevated p-4 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                        Workflow éditorial actif
                      </p>
                      <p className={`text-sm font-semibold mt-0.5 ${WORKFLOW_LABELS[currentWorkflow].colorClass}`}>
                        {WORKFLOW_LABELS[currentWorkflow].label}
                      </p>
                    </div>
                    <span className="text-xs text-muted-foreground">
                      Transitions autorisées pour votre rôle ({userRole})
                    </span>
                  </div>
                  {allowedWorkflowTargets.length > 0 && (
                    <div className="flex flex-wrap gap-2 pt-2 border-t border-border">
                      {allowedWorkflowTargets.map((target) => (
                        <button
                          key={target}
                          type="button"
                          disabled={transitioning !== null}
                          onClick={async () => {
                            setTransitioning(target);
                            try {
                              await onTransitionWorkflow(String(record.id), target);
                              onClose();
                            } catch (err: any) {
                              setFormError(err?.message || 'Transition refusée.');
                            } finally {
                              setTransitioning(null);
                            }
                          }}
                          className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md cursor-pointer transition-colors disabled:opacity-60 ${
                            target === 'PUBLIE' || target === 'VALIDE'
                              ? 'bg-primary text-white hover:bg-primary-hover'
                              : 'bg-primary-subtle text-primary hover:bg-primary-subtle-hover hover:text-primary'
                          }`}
                        >
                          <ArrowRight className="w-3.5 h-3.5" />
                          <span>
                            {transitioning === target
                              ? 'Transition…'
                              : `Passer à : ${WORKFLOW_LABELS[target].label}`}
                          </span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Duplicate Warnings Banner */}
              {duplicateWarnings.length > 0 && (
                <div className="bg-status-warning-subtle border border-status-warning/25 rounded-lg p-4 space-y-2">
                  <div className="flex items-center gap-2 text-sm font-semibold text-status-warning">
                    <AlertTriangle className="w-4 h-4 shrink-0" />
                    <span>Enregistrement créé avec alerte anti-doublon ({duplicateWarnings.length})</span>
                  </div>
                  <ul className="space-y-1 text-xs text-foreground">
                    {duplicateWarnings.map((dup) => (
                      <li key={dup.id}>
                        • <strong>{dup.reference}</strong> — {dup.title} ({dup.reason})
                      </li>
                    ))}
                  </ul>
                  <button
                    type="button"
                    onClick={onClose}
                    className="mt-2 inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-primary text-white rounded-lg hover:bg-primary-hover cursor-pointer transition-colors"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Fermer et vérifier dans la table</span>
                  </button>
                </div>
              )}

              {formError && (
                <div
                  role="alert"
                  className="bg-status-danger-subtle border border-status-danger/25 rounded-md px-4 py-3 text-xs font-medium text-status-danger"
                >
                  {formError}
                </div>
              )}

              {/* Sectioned Form Fields */}
              {blueprint.sections.length === 0 ? (
                <div className="g-card-elevated p-6 text-sm text-muted-foreground">
                  Cette ressource est consultable en lecture seule dans le tableau principal.
                </div>
              ) : (
                blueprint.sections.map((section) => (
                  <section
                    key={section.title}
                    className="g-card-elevated overflow-hidden"
                  >
                    <div className="px-5 py-3.5 bg-surface-secondary border-b border-border">
                      <h3 className="font-serif text-base font-semibold text-foreground">{section.title}</h3>
                      {section.description && (
                        <p className="text-xs text-muted-foreground mt-0.5">{section.description}</p>
                      )}
                    </div>
                    <div className="p-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {section.fields.map((field) => (
                        <div
                          key={field.name}
                          className={field.colSpan === 2 || field.kind === 'json' ? 'sm:col-span-2' : ''}
                        >
                          {field.kind !== 'checkbox' && (
                            <label className="block text-xs font-semibold text-foreground mb-1.5">
                              {field.label}
                              {field.required && <span className="text-status-danger ml-1">*</span>}
                            </label>
                          )}
                          {renderField(field)}
                          {field.helper && field.kind !== 'checkbox' && (
                            <p className="text-[11px] text-muted-foreground mt-1">{field.helper}</p>
                          )}
                        </div>
                      ))}
                    </div>
                  </section>
                ))
              )}
            </div>

            {/* Sticky Drawer Footer */}
            <div className="bg-white border-t border-border px-6 py-4 flex items-center justify-between gap-3 shrink-0">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-xs font-semibold text-primary bg-primary-subtle rounded-md hover:bg-primary-subtle-hover hover:text-primary cursor-pointer transition-colors"
              >
                {isReadOnly ? 'Fermer' : 'Annuler'}
              </button>
              {!isReadOnly && blueprint.sections.length > 0 && (
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2.5 text-xs font-semibold bg-primary text-white rounded-md hover:bg-primary-hover disabled:opacity-60 cursor-pointer transition-colors"
                >
                  {submitting
                    ? 'Enregistrement en cours…'
                    : mode === 'create'
                      ? `Créer ${meta.singularLabel}`
                      : 'Enregistrer les modifications'}
                </button>
              )}
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
