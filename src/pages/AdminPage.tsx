import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, CheckCircle2, FilePlus2, History, ShieldCheck, Upload } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Breadcrumbs, CATEGORY_LABELS, LegalStatusText, WORKFLOW_LABELS } from '../components/LegalBadges';
import { ALLOWED_WORKFLOW_TRANSITIONS, canTransitionWorkflow } from '../lib/editorialWorkflow';
import { formatFrenchDate } from '../lib/versionDiff';
import type { EditorialWorkflowStatus, ErrorReportItem, LegalDomain, UserRole } from '../types/legal';

const ROLE_LABELS: Record<UserRole, string> = {
  SUPER_ADMIN: 'Super-administrateur',
  ADMIN_DOCUMENTAIRE: 'Administrateur documentaire',
  JURISTE_VALIDATEUR: 'Juriste validateur',
  EDITEUR_JURIDIQUE: 'Éditeur juridique',
  CONTRIBUTEUR: 'Contributeur',
  UTILISATEUR: 'Utilisateur public',
};

export function AdminPage() {
  const {
    documents,
    errorReports,
    auditLogs,
    createAdminDocument,
    transitionDocumentStatus,
    updateErrorReportStatus,
  } = useApp();

  const [activeTab, setActiveTab] = useState<'corpus' | 'creation' | 'signalements' | 'audit'>('corpus');
  const [activeRole, setActiveRole] = useState<UserRole>('ADMIN_DOCUMENTAIRE');
  const [actorName, setActorName] = useState('Koné Mamadou (Comité éditorial)');
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [duplicateWarnings, setDuplicateWarnings] = useState<
    Array<{ id: string; title: string; reference: string; reason: string }>
  >([]);

  // Document / Import creation form
  const [isImportMode, setIsImportMode] = useState(false);
  const [title, setTitle] = useState('');
  const [reference, setReference] = useState('');
  const [category, setCategory] = useState<'LOI' | 'ORDONNANCE' | 'DECRET' | 'ARRETE'>('DECRET');
  const [domain, setDomain] = useState<LegalDomain>('DROIT_DU_TRAVAIL');
  const [adoptionDate, setAdoptionDate] = useState('2026-10-01');
  const [publicationDate, setPublicationDate] = useState('2026-10-10');
  const [effectiveDate, setEffectiveDate] = useState('2026-10-15');
  const [issuingAuthority, setIssuingAuthority] = useState('Président de la République en Conseil des ministres');
  const [officialSource, setOfficialSource] = useState('JORCI / Secrétariat général du Gouvernement');
  const [summary, setSummary] = useState('');
  const [contentText, setContentText] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Error report resolution notes
  const [resolutionNotes, setResolutionNotes] = useState<Record<string, string>>({});

  const handleTransition = async (docId: string, target: EditorialWorkflowStatus) => {
    setFeedback(null);
    const check = canTransitionWorkflow(
      documents.find((d) => d.id === docId)?.workflowStatus || 'BROUILLON',
      target,
      activeRole
    );
    if (!check.allowed) {
      setFeedback({ type: 'err', text: check.reason || 'Transition non autorisée.' });
      return;
    }

    const res = await transitionDocumentStatus(docId, target, actorName.trim() || 'Équipe éditoriale', activeRole);
    if (!res.ok) {
      setFeedback({ type: 'err', text: res.error || 'Échec de la transition.' });
    } else {
      setFeedback({
        type: 'ok',
        text: `Statut éditorial mis à jour vers « ${WORKFLOW_LABELS[target].label} » et consigné dans le journal d’audit.`,
      });
    }
  };

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    setDuplicateWarnings([]);
    if (title.trim().length < 5 || reference.trim().length < 3 || summary.trim().length < 10 || contentText.trim().length < 10) {
      setFeedback({
        type: 'err',
        text: 'Veuillez renseigner un titre, une référence officielle, une synthèse (10 car. min) et un contenu structuré (10 car. min).',
      });
      return;
    }

    setSubmitting(true);
    const res = await createAdminDocument(
      {
        title: title.trim(),
        officialTitle: title.trim(),
        category,
        domain,
        reference: reference.trim(),
        adoptionDate,
        publicationDate,
        effectiveDate,
        issuingAuthority: issuingAuthority.trim(),
        officialSource: officialSource.trim(),
        summary: summary.trim(),
        contentText: contentText.trim(),
        actor: actorName.trim() || 'Équipe éditoriale',
        role: activeRole,
        isImport: isImportMode,
      },
      isImportMode
    );
    setSubmitting(false);

    if (!res.ok) {
      setFeedback({ type: 'err', text: res.error || 'Impossible de créer le document.' });
      return;
    }

    if (res.duplicates && res.duplicates.length > 0) {
      setDuplicateWarnings(res.duplicates);
    }

    setTitle('');
    setReference('');
    setSummary('');
    setContentText('');
    setFeedback({
      type: 'ok',
      text: isImportMode
        ? 'Texte importé en statut « Importé (non vérifié) » avec statut juridique « Statut à vérifier ». Une validation humaine est requise avant publication.'
        : 'Brouillon créé dans la file éditoriale. Soumettez-le en vérification puis en validation juridique avant publication.',
    });
    setActiveTab('corpus');
  };

  const handleReportUpdate = async (report: ErrorReportItem, nextStatus: ErrorReportItem['status']) => {
    setFeedback(null);
    await updateErrorReportStatus(
      report.id,
      nextStatus,
      resolutionNotes[report.id] || `Statut passé à ${nextStatus}`,
      actorName.trim() || 'Équipe éditoriale',
      activeRole
    );
    setFeedback({ type: 'ok', text: `Signalement ${report.id} passé à l’état « ${nextStatus} ».` });
  };

  const openReportsCount = errorReports.filter((r) => r.status === 'OUVERT' || r.status === 'EN_COURS').length;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <Breadcrumbs items={[{ label: 'Accueil', to: '/' }, { label: 'Back-office éditorial & gouvernance' }]} />

      <header className="pb-6 border-b border-[#DDE1DC] flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.12em] font-semibold text-[#173F35] mb-1">
            <ShieldCheck className="w-4 h-4" aria-hidden="true" />
            <span>Administration documentaire Socialeg — Accès éditorial</span>
          </div>
          <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#173F35]">
            Chaîne de validation juridique & audit
          </h1>
          <p className="text-sm text-[#66706A] mt-1 max-w-3xl">
            Circuit strict : Brouillon / Importé → En vérification → Validé juridiquement → Publié. Aucun texte importé ne peut être publié directement sans contrôle humain.
          </p>
        </div>

        {/* RBAC Role Switcher */}
        <div className="bg-[#F8F7F2] border border-[#DDE1DC] rounded-sm p-3 flex flex-wrap items-center gap-3 text-xs">
          <div>
            <label htmlFor="admin-role" className="block text-[#66706A] font-medium mb-1">
              Rôle RBAC actif
            </label>
            <select
              id="admin-role"
              value={activeRole}
              onChange={(e) => setActiveRole(e.target.value as UserRole)}
              className="border border-[#DDE1DC] bg-white rounded-sm px-2.5 py-1.5 text-xs font-medium text-[#173F35]"
            >
              {(['ADMIN_DOCUMENTAIRE', 'JURISTE_VALIDATEUR', 'EDITEUR_JURIDIQUE', 'CONTRIBUTEUR', 'SUPER_ADMIN'] as const).map((r) => (
                <option key={r} value={r}>
                  {ROLE_LABELS[r]}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="admin-actor" className="block text-[#66706A] font-medium mb-1">
              Opérateur consigné
            </label>
            <input
              id="admin-actor"
              type="text"
              value={actorName}
              onChange={(e) => setActorName(e.target.value)}
              className="border border-[#DDE1DC] bg-white rounded-sm px-2.5 py-1.5 text-xs text-[#202522] w-52"
            />
          </div>
        </div>
      </header>

      {feedback && (
        <div
          role="status"
          className={`mt-5 px-4 py-3 text-sm rounded-sm border flex items-center gap-2 ${
            feedback.type === 'ok'
              ? 'bg-[#173F35]/5 border-[#173F35]/30 text-[#173F35]'
              : 'bg-[#8B2E2E]/5 border-[#8B2E2E]/30 text-[#8B2E2E]'
          }`}
        >
          {feedback.type === 'ok' ? <CheckCircle2 className="w-4 h-4 shrink-0" /> : <AlertTriangle className="w-4 h-4 shrink-0" />}
          <span>{feedback.text}</span>
        </div>
      )}

      {duplicateWarnings.length > 0 && (
        <div className="mt-4 border-l-2 border-[#B67D42] bg-[#F8F7F2] px-4 py-3 text-xs text-[#202522]">
          <p className="font-semibold text-[#8C5A2B]">Détection de doublon potentiel lors de l’enregistrement :</p>
          <ul className="list-disc pl-5 mt-1 space-y-0.5">
            {duplicateWarnings.map((d) => (
              <li key={d.id}>
                {d.reference} — {d.title} ({d.reason})
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Admin Tabs */}
      <nav aria-label="Modules du back-office" className="mt-6 flex flex-wrap gap-1 border-b border-[#DDE1DC]">
        {[
          { id: 'corpus', label: `Gestion du corpus (${documents.length})` },
          { id: 'creation', label: 'Créer / Importer un texte' },
          { id: 'signalements', label: `Signalements utilisateurs (${openReportsCount} ouverts)` },
          { id: 'audit', label: `Journal d’audit (${auditLogs.length})` },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id as typeof activeTab)}
            className={`px-4 py-2.5 text-sm border-b-2 -mb-px cursor-pointer ${
              activeTab === tab.id
                ? 'border-[#173F35] text-[#173F35] font-semibold'
                : 'border-transparent text-[#66706A] hover:text-[#202522]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </nav>

      {/* Tab 1: Corpus & Workflow */}
      {activeTab === 'corpus' && (
        <section className="mt-6 overflow-x-auto border border-[#DDE1DC] rounded-sm bg-white">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-[#F8F7F2] border-b border-[#DDE1DC] text-xs uppercase tracking-wider text-[#66706A]">
                <th className="py-3 px-4 font-semibold">Référence & Titre</th>
                <th className="py-3 px-4 font-semibold">Statut juridique</th>
                <th className="py-3 px-4 font-semibold">Workflow éditorial</th>
                <th className="py-3 px-4 font-semibold">Transitions autorisées ({ROLE_LABELS[activeRole]})</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#DDE1DC]">
              {documents.map((doc) => {
                const wfMeta = WORKFLOW_LABELS[doc.workflowStatus];
                const nextStates = ALLOWED_WORKFLOW_TRANSITIONS[doc.workflowStatus] || [];
                return (
                  <tr key={doc.id} className="align-top">
                    <td className="py-3.5 px-4">
                      <p className="text-xs font-semibold text-[#173F35] uppercase tracking-wider">
                        {CATEGORY_LABELS[doc.category]} · {doc.reference}
                      </p>
                      <Link to={`/textes/${doc.slug}`} className="font-serif text-base font-semibold text-[#202522] hover:text-[#173F35] hover:underline">
                        {doc.title}
                      </Link>
                      <p className="text-xs text-[#66706A] mt-0.5 tabular-nums">
                        Source : {doc.officialSource} · Vérifié le {formatFrenchDate(doc.lastVerifiedAt)}
                      </p>
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <LegalStatusText status={doc.status} />
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <span className={`text-xs font-medium ${wfMeta.colorClass}`}>{wfMeta.label}</span>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="flex flex-wrap gap-2">
                        {nextStates.map((target) => {
                          const check = canTransitionWorkflow(doc.workflowStatus, target, activeRole);
                          return (
                            <button
                              key={target}
                              type="button"
                              onClick={() => handleTransition(doc.id, target)}
                              title={check.allowed ? `Passer à ${WORKFLOW_LABELS[target].label}` : check.reason}
                              className={`px-2.5 py-1 text-xs rounded-sm border cursor-pointer ${
                                check.allowed
                                  ? 'border-[#173F35] text-[#173F35] hover:bg-[#173F35] hover:text-white'
                                  : 'border-[#DDE1DC] text-[#66706A] opacity-60 hover:opacity-100'
                              }`}
                            >
                              → {WORKFLOW_LABELS[target].label}
                            </button>
                          );
                        })}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </section>
      )}

      {/* Tab 2: Create / Import Document */}
      {activeTab === 'creation' && (
        <section className="mt-6 max-w-4xl bg-white border border-[#DDE1DC] rounded-sm p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-[#DDE1DC]">
            <div>
              <h2 className="font-serif text-2xl font-semibold text-[#173F35]">
                {isImportMode ? 'Importer un texte officiel (mise en quarantaine)' : 'Créer un nouveau brouillon juridique'}
              </h2>
              <p className="text-xs text-[#66706A] mt-1">
                Tout texte créé ou importé reçoit initialement le statut juridique « Statut à vérifier » jusqu’à validation humaine.
              </p>
            </div>
            <div className="flex border border-[#DDE1DC] rounded-sm overflow-hidden text-xs">
              <button
                type="button"
                onClick={() => setIsImportMode(false)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 cursor-pointer ${
                  !isImportMode ? 'bg-[#173F35] text-white font-medium' : 'bg-[#F8F7F2] text-[#202522]'
                }`}
              >
                <FilePlus2 className="w-3.5 h-3.5" />
                <span>Brouillon</span>
              </button>
              <button
                type="button"
                onClick={() => setIsImportMode(true)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 cursor-pointer ${
                  isImportMode ? 'bg-[#173F35] text-white font-medium' : 'bg-[#F8F7F2] text-[#202522]'
                }`}
              >
                <Upload className="w-3.5 h-3.5" />
                <span>Import structuré</span>
              </button>
            </div>
          </div>

          <form onSubmit={handleCreateSubmit} className="mt-6 space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label htmlFor="adm-ref" className="block text-xs font-medium text-[#202522] mb-1">
                  Référence officielle *
                </label>
                <input
                  id="adm-ref"
                  type="text"
                  required
                  value={reference}
                  onChange={(e) => setReference(e.target.value)}
                  placeholder="Ex. Décret n° 2026-142"
                  className="w-full border border-[#DDE1DC] rounded-sm px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label htmlFor="adm-cat" className="block text-xs font-medium text-[#202522] mb-1">
                  Nature juridique
                </label>
                <select
                  id="adm-cat"
                  value={category}
                  onChange={(e) => setCategory(e.target.value as typeof category)}
                  className="w-full border border-[#DDE1DC] rounded-sm px-3 py-2 text-sm bg-white"
                >
                  <option value="LOI">Loi</option>
                  <option value="ORDONNANCE">Ordonnance</option>
                  <option value="DECRET">Décret</option>
                  <option value="ARRETE">Arrêté</option>
                </select>
              </div>
            </div>

            <div>
              <label htmlFor="adm-title" className="block text-xs font-medium text-[#202522] mb-1">
                Intitulé complet du texte *
              </label>
              <input
                id="adm-title"
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Ex. Décret fixant les modalités d’application…"
                className="w-full border border-[#DDE1DC] rounded-sm px-3 py-2 text-sm"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
              <div>
                <label htmlFor="adm-dom" className="block text-xs font-medium text-[#202522] mb-1">
                  Domaine
                </label>
                <select
                  id="adm-dom"
                  value={domain}
                  onChange={(e) => setDomain(e.target.value as LegalDomain)}
                  className="w-full border border-[#DDE1DC] rounded-sm px-2.5 py-2 text-xs bg-white"
                >
                  <option value="DROIT_DU_TRAVAIL">Droit du travail</option>
                  <option value="PREVOYANCE_SOCIALE">Prévoyance sociale</option>
                  <option value="PROTECTION_MALADIE">Protection maladie</option>
                  <option value="RELATIONS_COLLECTIVES">Relations collectives</option>
                </select>
              </div>
              <div>
                <label htmlFor="adm-adopt" className="block text-xs font-medium text-[#202522] mb-1">
                  Adoption
                </label>
                <input
                  id="adm-adopt"
                  type="date"
                  value={adoptionDate}
                  onChange={(e) => setAdoptionDate(e.target.value)}
                  className="w-full border border-[#DDE1DC] rounded-sm px-2.5 py-2 text-xs tabular-nums"
                />
              </div>
              <div>
                <label htmlFor="adm-pub" className="block text-xs font-medium text-[#202522] mb-1">
                  Publication JORCI
                </label>
                <input
                  id="adm-pub"
                  type="date"
                  value={publicationDate}
                  onChange={(e) => setPublicationDate(e.target.value)}
                  className="w-full border border-[#DDE1DC] rounded-sm px-2.5 py-2 text-xs tabular-nums"
                />
              </div>
              <div>
                <label htmlFor="adm-eff" className="block text-xs font-medium text-[#202522] mb-1">
                  Entrée en vigueur
                </label>
                <input
                  id="adm-eff"
                  type="date"
                  value={effectiveDate}
                  onChange={(e) => setEffectiveDate(e.target.value)}
                  className="w-full border border-[#DDE1DC] rounded-sm px-2.5 py-2 text-xs tabular-nums"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label htmlFor="adm-auth" className="block text-xs font-medium text-[#202522] mb-1">
                  Autorité émettrice *
                </label>
                <input
                  id="adm-auth"
                  type="text"
                  required
                  value={issuingAuthority}
                  onChange={(e) => setIssuingAuthority(e.target.value)}
                  className="w-full border border-[#DDE1DC] rounded-sm px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label htmlFor="adm-src" className="block text-xs font-medium text-[#202522] mb-1">
                  Source officielle primaire *
                </label>
                <input
                  id="adm-src"
                  type="text"
                  required
                  value={officialSource}
                  onChange={(e) => setOfficialSource(e.target.value)}
                  className="w-full border border-[#DDE1DC] rounded-sm px-3 py-2 text-sm"
                />
              </div>
            </div>

            <div>
              <label htmlFor="adm-sum" className="block text-xs font-medium text-[#202522] mb-1">
                Synthèse éditoriale (10 caractères min.) *
              </label>
              <textarea
                id="adm-sum"
                rows={2}
                required
                value={summary}
                onChange={(e) => setSummary(e.target.value)}
                className="w-full border border-[#DDE1DC] rounded-sm px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label htmlFor="adm-body" className="block text-xs font-medium text-[#202522] mb-1">
                Texte des dispositions (séparez les paragraphes par une ligne vide) *
              </label>
              <textarea
                id="adm-body"
                rows={5}
                required
                value={contentText}
                onChange={(e) => setContentText(e.target.value)}
                placeholder="Article premier : …"
                className="w-full border border-[#DDE1DC] rounded-sm px-3 py-2 text-sm font-serif"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="px-5 py-2.5 text-sm font-medium bg-[#173F35] text-white rounded-sm hover:bg-[#315B4C] disabled:opacity-60 cursor-pointer"
            >
              {submitting
                ? 'Enregistrement…'
                : isImportMode
                  ? 'Importer dans la file de vérification'
                  : 'Enregistrer le brouillon'}
            </button>
          </form>
        </section>
      )}

      {/* Tab 3: Error Reports */}
      {activeTab === 'signalements' && (
        <section className="mt-6 space-y-4">
          {errorReports.length === 0 ? (
            <div className="bg-[#F8F7F2] border border-[#DDE1DC] rounded-sm p-8 text-center text-sm text-[#66706A]">
              Aucun signalement documentaire en attente.
            </div>
          ) : (
            errorReports.map((rep) => (
              <article key={rep.id} className="bg-white border border-[#DDE1DC] rounded-sm p-5">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#66706A]">
                  <span className="font-mono font-semibold text-[#173F35]">{rep.id} · {rep.category}</span>
                  <span className="tabular-nums">
                    Statut : <strong className="text-[#202522]">{rep.status}</strong> · {formatFrenchDate(rep.createdAt.slice(0, 10))}
                  </span>
                </div>
                <h2 className="font-serif text-lg font-semibold text-[#173F35] mt-1">{rep.documentRef}</h2>
                <p className="text-sm text-[#202522] mt-2 leading-relaxed">{rep.description}</p>
                {rep.reporterEmail && <p className="text-xs text-[#66706A] mt-1">Contact : {rep.reporterEmail}</p>}
                {rep.resolutionNote && (
                  <p className="text-xs text-[#315B4C] mt-2 bg-[#F8F7F2] px-3 py-1.5 border border-[#DDE1DC] rounded-sm">
                    Note de traitement : {rep.resolutionNote}
                  </p>
                )}

                <div className="mt-4 pt-3 border-t border-[#DDE1DC] flex flex-wrap items-center gap-3">
                  <input
                    type="text"
                    aria-label={`Note de résolution pour ${rep.id}`}
                    value={resolutionNotes[rep.id] || ''}
                    onChange={(e) => setResolutionNotes((prev) => ({ ...prev, [rep.id]: e.target.value }))}
                    placeholder="Note de vérification sur source officielle…"
                    className="flex-1 min-w-[220px] border border-[#DDE1DC] rounded-sm px-3 py-1.5 text-xs"
                  />
                  {(['EN_COURS', 'RESOLU', 'REJETE'] as const).map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => handleReportUpdate(rep, st)}
                      className="px-3 py-1.5 text-xs font-medium border border-[#173F35] text-[#173F35] rounded-sm hover:bg-[#173F35] hover:text-white cursor-pointer"
                    >
                      Marquer {st}
                    </button>
                  ))}
                </div>
              </article>
            ))
          )}
        </section>
      )}

      {/* Tab 4: Audit Logs */}
      {activeTab === 'audit' && (
        <section className="mt-6 bg-white border border-[#DDE1DC] rounded-sm overflow-x-auto">
          <div className="px-4 py-3 bg-[#F8F7F2] border-b border-[#DDE1DC] flex items-center gap-2 text-xs font-semibold text-[#173F35] uppercase tracking-wider">
            <History className="w-4 h-4" aria-hidden="true" />
            <span>Journal d’audit éditorial immuable</span>
          </div>
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-[#DDE1DC] text-[#66706A] uppercase tracking-wider">
                <th className="py-2.5 px-4 font-semibold">Horodatage</th>
                <th className="py-2.5 px-4 font-semibold">Acteur & rôle</th>
                <th className="py-2.5 px-4 font-semibold">Action</th>
                <th className="py-2.5 px-4 font-semibold">Cible</th>
                <th className="py-2.5 px-4 font-semibold">Détails</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#DDE1DC]">
              {auditLogs.map((log) => (
                <tr key={log.id}>
                  <td className="py-2.5 px-4 font-mono text-[#66706A] whitespace-nowrap tabular-nums">
                    {log.timestamp.replace('T', ' ').slice(0, 19)}
                  </td>
                  <td className="py-2.5 px-4 text-[#202522]">
                    <span className="font-medium">{log.actor}</span>{' '}
                    <span className="text-[#66706A]">({log.role})</span>
                  </td>
                  <td className="py-2.5 px-4 font-mono font-semibold text-[#173F35] whitespace-nowrap">{log.action}</td>
                  <td className="py-2.5 px-4 text-[#202522]">{log.target}</td>
                  <td className="py-2.5 px-4 text-[#66706A]">{log.details}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}
    </div>
  );
}
