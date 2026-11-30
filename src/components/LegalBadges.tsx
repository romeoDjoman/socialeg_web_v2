import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router-dom';
import { Check, Copy, Flag, X } from 'lucide-react';
import type { ConsolidationType, DocumentCategory, EditorialWorkflowStatus, LegalStatus } from '../types/legal';
import { useApp } from '../context/AppContext';

export const STATUS_LABELS: Record<LegalStatus, { label: string; colorClass: string }> = {
  EN_VIGUEUR: { label: 'En vigueur', colorClass: 'text-status-success font-semibold' },
  MODIFIE: { label: 'En vigueur (modifié)', colorClass: 'text-status-warning font-semibold' },
  ABROGE: { label: 'Abrogé', colorClass: 'text-status-danger font-semibold' },
  PARTIELLEMENT_ABROGE: { label: 'Partiellement abrogé', colorClass: 'text-status-danger font-semibold' },
  ENTREE_EN_VIGUEUR_DIFFEREE: { label: 'Entrée en vigueur différée', colorClass: 'text-status-info font-semibold' },
  STATUT_A_VERIFIER: { label: 'Statut à vérifier', colorClass: 'text-muted-foreground font-semibold' },
};

export const CATEGORY_LABELS: Record<DocumentCategory, string> = {
  CODE: 'Code',
  LOI: 'Loi',
  ORDONNANCE: 'Ordonnance',
  DECRET: 'Décret',
  ARRETE: 'Arrêté',
  JURISPRUDENCE: 'Jurisprudence',
  CONVENTION_COLLECTIVE: 'Convention collective',
  NORME_INTERNATIONALE: 'Norme internationale',
  THEMATIQUE: 'Dossier thématique',
  ACTUALITE: 'Actualité juridique',
  RESSOURCE: 'Ressource pratique',
  ANALYSE: 'Analyse doctrinale',
  REVUE: 'Revue PDF',
};

export const WORKFLOW_LABELS: Record<EditorialWorkflowStatus, { label: string; colorClass: string }> = {
  BROUILLON: { label: 'Brouillon', colorClass: 'text-muted-foreground' },
  IMPORTE: { label: 'Importé (non vérifié)', colorClass: 'text-status-warning' },
  EN_VERIFICATION: { label: 'En vérification', colorClass: 'text-status-info' },
  VALIDE: { label: 'Validé juridiquement', colorClass: 'text-status-success' },
  PUBLIE: { label: 'Publié', colorClass: 'text-primary font-semibold' },
  ARCHIVE: { label: 'Archivé', colorClass: 'text-status-danger' },
};

export function LegalStatusText({ status }: { status: LegalStatus }) {
  const meta = STATUS_LABELS[status] || STATUS_LABELS.STATUT_A_VERIFIER;
  return <span className={`text-xs tracking-wide ${meta.colorClass}`}>{meta.label}</span>;
}

export function ConsolidationNotice({ type }: { type: ConsolidationType }) {
  const label =
    type === 'OFFICIELLE'
      ? 'Version officielle publiée'
      : type === 'CONSOLIDATION_SOCIALEG'
        ? 'Consolidation éditoriale Socialeg (distincte de la publication officielle JORCI)'
        : 'Synthèse documentaire vérifiée';
  return <span className="text-xs text-muted-foreground">{label}</span>;
}

export function Breadcrumbs({ items }: { items: Array<{ label: string; to?: string }> }) {
  return (
    <nav aria-label="Fil d’Ariane" className="text-xs text-muted-foreground mb-4">
      <ol className="flex flex-wrap items-center gap-1.5">
        {items.map((item, idx) => (
          <li key={`${item.label}-${idx}`} className="flex items-center gap-1.5">
            {idx > 0 && <span aria-hidden="true">/</span>}
            {item.to && idx < items.length - 1 ? (
              <Link to={item.to} className="hover:text-primary hover:underline">
                {item.label}
              </Link>
            ) : (
              <span className="text-foreground font-medium" aria-current={idx === items.length - 1 ? 'page' : undefined}>
                {item.label}
              </span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}

export function CopyCitationButton({ citation, label = 'Copier la référence' }: { citation: string; label?: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(citation);
      }
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    }
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      className="inline-flex items-center gap-2 px-2.5 py-1.5 -mx-2.5 rounded-md text-sm text-primary hover:bg-primary-subtle hover:no-underline cursor-pointer whitespace-nowrap"
    >
      {copied ? <Check className="w-4 h-4 shrink-0" aria-hidden="true" /> : <Copy className="w-4 h-4 shrink-0" aria-hidden="true" />}
      <span>{copied ? 'Référence copiée' : label}</span>
    </button>
  );
}

export function ErrorReportModal({
  isOpen,
  onClose,
  documentRef,
  documentPath,
}: {
  isOpen: boolean;
  onClose: () => void;
  documentRef: string;
  documentPath: string;
}) {
  const { submitErrorReport, user } = useApp();
  const [category, setCategory] = useState<
    'TEXTE_INEXACT' | 'STATUT_OBSOLETE' | 'REFERENCE_BRISEE' | 'SOURCE_MANQUANTE' | 'AUTRE'
  >('TEXTE_INEXACT');
  const [description, setDescription] = useState('');
  const [reporterEmail, setReporterEmail] = useState(user?.email || '');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    if (description.trim().length < 10) {
      setErrorMsg('Veuillez décrire précisément l’anomalie constatée (10 caractères minimum).');
      return;
    }
    setSubmitting(true);
    const res = await submitErrorReport({
      documentRef,
      documentPath,
      category,
      description: description.trim(),
      reporterEmail: reporterEmail.trim() || undefined,
    });
    setSubmitting(false);
    if (!res.ok) {
      setErrorMsg(res.error || 'Une erreur est survenue.');
      return;
    }
    setSubmitted(true);
  };

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/40 p-4 modal-backdrop-enter"
      role="dialog"
      aria-modal="true"
      aria-labelledby="error-report-title"
    >
      <div className="g-menu w-full max-w-lg max-h-[90vh] overflow-y-auto p-6 modal-sheet-enter">
        <div className="flex items-start justify-between gap-4 pb-4 border-b border-border">
          <div>
            <h2 id="error-report-title" className="text-xl font-semibold text-foreground">
              Signaler une erreur documentaire
            </h2>
            <p className="text-xs text-muted-foreground mt-1">Document concerné : {documentRef}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fermer la fenêtre de signalement"
            className="p-1.5 rounded-md text-muted-foreground hover:text-primary hover:bg-primary-subtle cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {submitted ? (
          <div className="py-6 space-y-4 panel-fade-enter">
            <p className="text-sm text-foreground">
              Votre signalement a été enregistré dans la file de vérification éditoriale de Socialeg. Notre équipe procédera au contrôle sur source officielle.
            </p>
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => {
                  setSubmitted(false);
                  setDescription('');
                  onClose();
                }}
                className="px-4 py-2 text-sm font-medium bg-primary text-white rounded-md hover:bg-primary-hover cursor-pointer"
              >
                Fermer
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-4 space-y-4">
            <div>
              <label htmlFor="err-cat" className="block text-sm font-medium text-foreground mb-1">
                Nature de l’anomalie
              </label>
              <select
                id="err-cat"
                value={category}
                onChange={(e) => setCategory(e.target.value as typeof category)}
                className="w-full border border-border rounded-md px-3 py-2 text-sm bg-surface text-foreground"
              >
                <option value="TEXTE_INEXACT">Inexactitude dans le texte ou un alinéa</option>
                <option value="STATUT_OBSOLETE">Statut juridique obsolète (modifié / abrogé)</option>
                <option value="REFERENCE_BRISEE">Référence croisée ou lien erroné</option>
                <option value="SOURCE_MANQUANTE">Source officielle ou date manquante</option>
                <option value="AUTRE">Autre observation documentaire</option>
              </select>
            </div>

            <div>
              <label htmlFor="err-desc" className="block text-sm font-medium text-foreground mb-1">
                Précisions et référence officielle éventuelle *
              </label>
              <textarea
                id="err-desc"
                rows={4}
                required
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Indiquez le passage concerné, la référence du JORCI ou du texte modificatif..."
                className="w-full border border-border rounded-md px-3 py-2 text-sm bg-surface text-foreground"
              />
            </div>

            <div>
              <label htmlFor="err-email" className="block text-sm font-medium text-foreground mb-1">
                Adresse électronique (facultative, pour suivi)
              </label>
              <input
                id="err-email"
                type="email"
                value={reporterEmail}
                onChange={(e) => setReporterEmail(e.target.value)}
                placeholder="nom@organisation.ci"
                className="w-full border border-border rounded-md px-3 py-2 text-sm bg-surface text-foreground"
              />
            </div>

            {errorMsg && (
              <p role="alert" className="text-xs text-status-danger bg-status-danger-subtle border border-status-danger/25 px-3 py-2 rounded-md">
                {errorMsg}
              </p>
            )}

            <div className="flex items-center justify-end gap-3 pt-3 border-t border-border">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-md text-sm text-primary bg-primary-subtle hover:bg-primary-subtle-hover cursor-pointer"
              >
                Annuler
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium bg-primary text-white rounded-md hover:bg-primary-hover disabled:opacity-60 cursor-pointer"
              >
                <Flag className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{submitting ? 'Envoi…' : 'Transmettre le signalement'}</span>
              </button>
            </div>
          </form>
        )}
      </div>
    </div>,
    document.body
  );
}
