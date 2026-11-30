import React, { useState } from 'react';
import {
  Check,
  CloudDownload,
  CloudOff,
  Copy,
  FileDown,
  FileText,
  Link2,
  Minus,
  Plus,
  Share2,
  Sun,
  Moon,
  BookOpen,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { ReadingTheme } from '../types/legal';

export function ReaderSettingsControl({ className = '' }: { className?: string }) {
  const { readingTheme, setReadingTheme, readingFontSize, setReadingFontSize } = useApp();

  const themes: Array<{ id: ReadingTheme; label: string; icon: React.ReactNode }> = [
    { id: 'light', label: 'Papier', icon: <Sun className="w-3.5 h-3.5" /> },
    { id: 'sepia', label: 'Sépia', icon: <BookOpen className="w-3.5 h-3.5" /> },
    { id: 'dark', label: 'Sombre', icon: <Moon className="w-3.5 h-3.5" /> },
  ];

  return (
    <div
      className={`inline-flex flex-wrap items-center gap-2 rounded-xl border border-[#E2E7F0] bg-white px-2.5 py-1.5 text-xs ${className}`}
      aria-label="Confort de lecture"
    >
      <div className="inline-flex items-center gap-1 pr-2 border-r border-[#E2E7F0]">
        <button
          type="button"
          onClick={() => setReadingFontSize(readingFontSize - 1)}
          disabled={readingFontSize <= 14}
          className="p-1 rounded hover:bg-[#F1F4F9] disabled:opacity-40"
          title="Réduire la taille du texte"
          aria-label="Réduire la taille du texte"
        >
          <Minus className="w-3.5 h-3.5" />
        </button>
        <span className="font-mono text-[11px] font-semibold px-1 tabular-nums">{readingFontSize}px</span>
        <button
          type="button"
          onClick={() => setReadingFontSize(readingFontSize + 1)}
          disabled={readingFontSize >= 22}
          className="p-1 rounded hover:bg-[#F1F4F9] disabled:opacity-40"
          title="Agrandir la taille du texte"
          aria-label="Agrandir la taille du texte"
        >
          <Plus className="w-3.5 h-3.5" />
        </button>
      </div>

      <div className="inline-flex items-center gap-1" role="group" aria-label="Contraste de lecture">
        {themes.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setReadingTheme(t.id)}
            className={`inline-flex items-center gap-1 px-2 py-1 rounded-md font-medium transition ${
              readingTheme === t.id
                ? 'bg-primary text-white'
                : 'text-[#474C5B] hover:bg-[#F1F4F9]'
            }`}
          >
            {t.icon}
            <span>{t.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

export function QuickArticleActions({
  title,
  reference,
  bodyText,
  sharePath,
}: {
  title: string;
  reference: string;
  bodyText?: string;
  sharePath?: string;
}) {
  const [copiedState, setCopiedState] = useState<'none' | 'citation' | 'link' | 'shared'>('none');

  const fullUrl =
    typeof window !== 'undefined'
      ? `${window.location.origin}${sharePath || window.location.pathname}`
      : sharePath || '';

  const handleCopyWithCitation = async () => {
    const snippet = bodyText ? `${bodyText.slice(0, 1200)}\n\n` : '';
    const text = `${title}\n${snippet}Source officielle : ${reference} — Consulté sur Socialeg (${fullUrl})`;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedState('citation');
      setTimeout(() => setCopiedState('none'), 2200);
    } catch {
      // ignore clipboard errors
    }
  };

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(fullUrl);
      setCopiedState('link');
      setTimeout(() => setCopiedState('none'), 2200);
    } catch {
      // ignore
    }
  };

  const handleShare = async () => {
    if (typeof navigator !== 'undefined' && navigator.share) {
      try {
        await navigator.share({ title, text: `${title} — ${reference}`, url: fullUrl });
        setCopiedState('shared');
        setTimeout(() => setCopiedState('none'), 2000);
        return;
      } catch {
        // user canceled or unsupported
      }
    }
    await handleCopyLink();
  };

  return (
    <div className="inline-flex flex-wrap items-center gap-1.5">
      <button
        type="button"
        onClick={handleCopyWithCitation}
        className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-[#E2E7F0] bg-white hover:bg-[#F1F4F9] text-xs font-medium text-[#111729]"
      >
        {copiedState === 'citation' ? (
          <>
            <Check className="w-3.5 h-3.5 text-[#43946C]" />
            <span>Référence copiée</span>
          </>
        ) : (
          <>
            <Copy className="w-3.5 h-3.5 text-[#2A4DD0]" />
            <span>Copier avec référence</span>
          </>
        )}
      </button>

      <button
        type="button"
        onClick={handleCopyLink}
        className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-[#E2E7F0] bg-white hover:bg-[#F1F4F9] text-xs font-medium text-[#111729]"
      >
        {copiedState === 'link' ? (
          <>
            <Check className="w-3.5 h-3.5 text-[#43946C]" />
            <span>Lien copié</span>
          </>
        ) : (
          <>
            <Link2 className="w-3.5 h-3.5 text-[#474C5B]" />
            <span>Copier le lien</span>
          </>
        )}
      </button>

      <button
        type="button"
        onClick={handleShare}
        className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-[#E2E7F0] bg-white hover:bg-[#F1F4F9] text-xs font-medium text-[#111729]"
      >
        <Share2 className="w-3.5 h-3.5 text-[#474C5B]" />
        <span>{copiedState === 'shared' ? 'Partagé' : 'Partager'}</span>
      </button>
    </div>
  );
}

export function OfflineSaveButton({
  itemId,
  payload,
  label = 'Hors-ligne',
}: {
  itemId: string;
  payload: unknown;
  label?: string;
}) {
  const { isSavedOffline, saveForOffline, removeOfflineItem } = useApp();
  const saved = isSavedOffline(itemId);

  const toggle = () => {
    if (saved) {
      removeOfflineItem(itemId);
    } else {
      saveForOffline(itemId, payload);
    }
  };

  return (
    <button
      type="button"
      onClick={toggle}
      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition ${
        saved
          ? 'bg-[#E9F5EE] border-[#43946C]/30 text-[#2B6E4F]'
          : 'bg-white border-[#E2E7F0] text-[#111729] hover:bg-[#F1F4F9]'
      }`}
      title={saved ? 'Retirer du cache hors-ligne' : 'Enregistrer pour lecture sans connexion'}
    >
      {saved ? <CloudOff className="w-3.5 h-3.5" /> : <CloudDownload className="w-3.5 h-3.5 text-[#2A4DD0]" />}
      <span>{saved ? 'Disponible hors-ligne' : `Sauver (${label})`}</span>
    </button>
  );
}

export function OfficialExportButtons({
  pdfUrl,
  docxUrl,
  slug,
  onRequireSubscription,
}: {
  pdfUrl: string;
  docxUrl?: string;
  slug: string;
  onRequireSubscription?: (message: string) => void;
}) {
  const { downloadOfficialExport, hasProAccess } = useApp();
  const [busy, setBusy] = useState<'pdf' | 'docx' | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const runExport = async (format: 'pdf' | 'docx', url: string) => {
    setBusy(format);
    setFeedback(null);
    const result = await downloadOfficialExport(url, `socialeg-${slug}.${format}`);
    setBusy(null);
    if (!result.ok) {
      if (result.subscriptionRequired && onRequireSubscription) {
        onRequireSubscription(result.error || 'Abonnement Socialeg Pro requis.');
      } else {
        setFeedback(result.error || 'Export indisponible.');
      }
    }
  };

  return (
    <div className="inline-flex flex-wrap items-center gap-2">
      <button
        type="button"
        disabled={busy !== null}
        onClick={() => runExport('pdf', pdfUrl)}
        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-primary text-white hover:bg-primary-hover text-xs font-semibold disabled:opacity-60"
      >
        <FileDown className="w-3.5 h-3.5 text-[#E9A23B]" />
        <span>{busy === 'pdf' ? 'Génération PDF…' : hasProAccess ? 'Export PDF officiel' : 'Export PDF (Pro)'}</span>
      </button>

      {docxUrl && (
        <button
          type="button"
          disabled={busy !== null}
          onClick={() => runExport('docx', docxUrl)}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#E2E7F0] bg-white hover:bg-[#F1F4F9] text-xs font-semibold text-[#0D1627] disabled:opacity-60"
        >
          <FileText className="w-3.5 h-3.5 text-[#2A4DD0]" />
          <span>{busy === 'docx' ? 'Génération Word…' : hasProAccess ? 'Export Word (.docx)' : 'Export Word (Pro)'}</span>
        </button>
      )}

      {feedback && <span className="text-xs text-[#B42318] font-medium">{feedback}</span>}
    </div>
  );
}
