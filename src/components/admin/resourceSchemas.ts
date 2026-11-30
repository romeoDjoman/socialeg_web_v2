import type { AdminResourceKey } from '../../lib/adminEngine';

export type FieldKind =
  | 'text'
  | 'textarea'
  | 'select'
  | 'date'
  | 'number'
  | 'checkbox'
  | 'tags'
  | 'lines'
  | 'links'
  | 'json';

export interface SelectOption {
  value: string;
  label: string;
}

export interface FormFieldSchema {
  name: string;
  label: string;
  kind: FieldKind;
  required?: boolean;
  placeholder?: string;
  helper?: string;
  options?: SelectOption[];
  colSpan?: 1 | 2;
  readOnlyOnEdit?: boolean;
  defaultValue?: unknown;
}

export interface FormSectionSchema {
  title: string;
  description?: string;
  fields: FormFieldSchema[];
}

export interface TableColumnSchema {
  key: string;
  label: string;
  kind?: 'text' | 'title' | 'badge' | 'status' | 'workflow' | 'date' | 'boolean' | 'mono' | 'count';
  sortable?: boolean;
  hiddenByDefault?: boolean;
  publicLinkPrefix?: string;
  publicLinkField?: string;
}

export interface TableTabSchema {
  id: string;
  label: string;
  filterField?: string;
  filterValue?: string;
}

export interface ResourceBlueprint {
  columns: TableColumnSchema[];
  tabs?: TableTabSchema[];
  filterFields?: Array<{ field: string; label: string; options: SelectOption[] }>;
  bulkActions?: Array<{
    id: string;
    label: string;
    action: 'delete' | 'set_status' | 'transition_workflow' | 'toggle_active' | 'resolve_reports' | 'mark_handled';
    value?: string;
    tone?: 'default' | 'primary' | 'danger';
  }>;
  sections: FormSectionSchema[];
  publicUrl?: (row: Record<string, unknown>) => string | null;
}

export const DOMAIN_OPTIONS: SelectOption[] = [
  { value: 'DROIT_DU_TRAVAIL', label: 'Droit du travail' },
  { value: 'PREVOYANCE_SOCIALE', label: 'Prévoyance sociale (CNPS)' },
  { value: 'PROTECTION_MALADIE', label: 'Protection maladie (CMU)' },
  { value: 'RELATIONS_COLLECTIVES', label: 'Relations collectives' },
  { value: 'NORMES_INTERNATIONALES', label: 'Normes internationales' },
];

export const LEGAL_STATUS_OPTIONS: SelectOption[] = [
  { value: 'EN_VIGUEUR', label: 'En vigueur' },
  { value: 'MODIFIE', label: 'Modifié' },
  { value: 'PARTIELLEMENT_ABROGE', label: 'Partiellement abrogé' },
  { value: 'ABROGE', label: 'Abrogé' },
  { value: 'ENTREE_EN_VIGUEUR_DIFFEREE', label: 'Entrée en vigueur différée' },
  { value: 'STATUT_A_VERIFIER', label: 'Statut à vérifier' },
];

export const CONSOLIDATION_OPTIONS: SelectOption[] = [
  { value: 'OFFICIELLE', label: 'Version officielle (JORCI)' },
  { value: 'CONSOLIDATION_SOCIALEG', label: 'Consolidation éditoriale Socialeg' },
  { value: 'SYNTHESE_DOCUMENTAIRE', label: 'Synthèse documentaire' },
];

export const WORKFLOW_OPTIONS: SelectOption[] = [
  { value: 'BROUILLON', label: 'Brouillon' },
  { value: 'IMPORTE', label: 'Importé (quarantaine)' },
  { value: 'EN_VERIFICATION', label: 'En vérification' },
  { value: 'VALIDE', label: 'Validé juridiquement' },
  { value: 'PUBLIE', label: 'Publié' },
  { value: 'ARCHIVE', label: 'Archivé' },
];

export const ROLE_OPTIONS: SelectOption[] = [
  { value: 'SUPER_ADMIN', label: 'Super-administrateur' },
  { value: 'ADMIN_DOCUMENTAIRE', label: 'Administrateur documentaire' },
  { value: 'JURISTE_VALIDATEUR', label: 'Juriste validateur' },
  { value: 'EDITEUR_JURIDIQUE', label: 'Éditeur juridique' },
  { value: 'CONTRIBUTEUR', label: 'Contributeur' },
  { value: 'UTILISATEUR', label: 'Utilisateur public' },
];

const today = () => new Date().toISOString().slice(0, 10);

export const RESOURCE_BLUEPRINTS: Record<Exclude<AdminResourceKey, 'dashboard'>, ResourceBlueprint> = {
  legal_codes: {
    publicUrl: (r) => (r.slug ? `/codes/${r.slug}` : null),
    columns: [
      { key: 'title', label: 'Intitulé du code', kind: 'title', sortable: true },
      { key: 'reference', label: 'Référence', kind: 'mono', sortable: true },
      { key: 'domain', label: 'Domaine', kind: 'badge', sortable: true },
      { key: 'status', label: 'Statut', kind: 'status', sortable: true },
      { key: 'lastVerifiedAt', label: 'Vérifié le', kind: 'date', sortable: true },
      { key: 'pdfAvailable', label: 'PDF', kind: 'boolean', hiddenByDefault: true },
    ],
    tabs: [
      { id: 'all', label: 'Tous' },
      { id: 'en_vigueur', label: 'En vigueur', filterField: 'status', filterValue: 'EN_VIGUEUR' },
      { id: 'travail', label: 'Droit du travail', filterField: 'domain', filterValue: 'DROIT_DU_TRAVAIL' },
      { id: 'prevoyance', label: 'Prévoyance sociale', filterField: 'domain', filterValue: 'PREVOYANCE_SOCIALE' },
    ],
    filterFields: [
      { field: 'domain', label: 'Domaine', options: DOMAIN_OPTIONS },
      { field: 'status', label: 'Statut juridique', options: LEGAL_STATUS_OPTIONS },
    ],
    bulkActions: [
      { id: 'status_vigueur', label: 'Marquer En vigueur', action: 'set_status', value: 'EN_VIGUEUR', tone: 'primary' },
      { id: 'delete', label: 'Supprimer la sélection', action: 'delete', tone: 'danger' },
    ],
    sections: [
      {
        title: 'Identification officielle',
        description: 'Métadonnées institutionnelles et références du Journal officiel.',
        fields: [
          { name: 'title', label: 'Intitulé usuel', kind: 'text', required: true, colSpan: 2, placeholder: 'Code du travail' },
          { name: 'officialTitle', label: 'Intitulé officiel complet', kind: 'text', required: true, colSpan: 2 },
          { name: 'reference', label: 'Référence législative', kind: 'text', required: true, placeholder: 'Loi n° 2015-532 du 20 juillet 2015' },
          { name: 'slug', label: 'Slug URL', kind: 'text', placeholder: 'code-du-travail', readOnlyOnEdit: true },
          { name: 'domain', label: 'Domaine juridique', kind: 'select', options: DOMAIN_OPTIONS, defaultValue: 'DROIT_DU_TRAVAIL' },
          { name: 'status', label: 'Statut juridique', kind: 'select', options: LEGAL_STATUS_OPTIONS, defaultValue: 'EN_VIGUEUR' },
          { name: 'description', label: 'Présentation éditoriale', kind: 'textarea', required: true, colSpan: 2 },
        ],
      },
      {
        title: 'Chronologie & Traçabilité',
        fields: [
          { name: 'adoptionDate', label: 'Date d’adoption', kind: 'date', defaultValue: today() },
          { name: 'promulgationDate', label: 'Date de promulgation', kind: 'date', defaultValue: today() },
          { name: 'publicationDate', label: 'Publication JORCI', kind: 'date', defaultValue: today() },
          { name: 'effectiveDate', label: 'Entrée en vigueur', kind: 'date', defaultValue: today() },
          { name: 'issuingAuthority', label: 'Autorité émettrice', kind: 'text', required: true, defaultValue: 'Assemblée nationale — République de Côte d’Ivoire' },
          { name: 'officialSource', label: 'Source officielle', kind: 'text', required: true, defaultValue: 'JORCI / Secrétariat général du Gouvernement' },
          { name: 'sourceReference', label: 'Référence de source', kind: 'text', required: true, colSpan: 2 },
          { name: 'sourceUrl', label: 'URL officielle (https://)', kind: 'text', colSpan: 2 },
          { name: 'consolidationType', label: 'Type de consolidation', kind: 'select', options: CONSOLIDATION_OPTIONS, defaultValue: 'CONSOLIDATION_SOCIALEG' },
          { name: 'lastVerifiedAt', label: 'Dernière vérification', kind: 'date', defaultValue: today() },
          { name: 'pdfAvailable', label: 'Fac-similé PDF officiel disponible', kind: 'checkbox', defaultValue: false },
          { name: 'pdfNotice', label: 'Notice PDF / disponibilité', kind: 'text' },
        ],
      },
      {
        title: 'Structure hiérarchique, textes modificatifs et chronologie (JSON)',
        description: 'Édition directe du sommaire hiérarchique, de la liste des textes modificatifs et des dates clés.',
        fields: [
          { name: 'hierarchy', label: 'Arborescence du sommaire (DocumentNode[])', kind: 'json', colSpan: 2, defaultValue: [] },
          { name: 'modifyingTexts', label: 'Textes modificatifs', kind: 'json', colSpan: 2, defaultValue: [] },
          { name: 'timelineDates', label: 'Jalons chronologiques', kind: 'json', colSpan: 2, defaultValue: [] },
        ],
      },
    ],
  },

  code_articles: {
    publicUrl: (r) => (r.codeSlug && r.id ? `/codes/${r.codeSlug}/articles/${r.id}` : null),
    columns: [
      { key: 'number', label: 'Article', kind: 'mono', sortable: true },
      { key: 'title', label: 'Intitulé', kind: 'title', sortable: true },
      { key: 'codeSlug', label: 'Code', kind: 'badge', sortable: true },
      { key: 'status', label: 'Statut', kind: 'status', sortable: true },
      { key: 'isVerbatimVerified', label: 'Verbatim', kind: 'boolean', sortable: true },
      { key: 'effectiveDate', label: 'En vigueur', kind: 'date', sortable: true },
      { key: 'sortOrder', label: 'Ordre', kind: 'mono', sortable: true, hiddenByDefault: true },
    ],
    tabs: [
      { id: 'all', label: 'Tous' },
      { id: 'ct', label: 'Code du travail', filterField: 'codeSlug', filterValue: 'code-du-travail' },
      { id: 'cps', label: 'Code prévoyance', filterField: 'codeSlug', filterValue: 'code-de-prevoyance-sociale' },
      { id: 'verbatim', label: 'Verbatim vérifiés', filterField: 'isVerbatimVerified', filterValue: 'true' },
    ],
    filterFields: [
      { field: 'status', label: 'Statut juridique', options: LEGAL_STATUS_OPTIONS },
      {
        field: 'isVerbatimVerified',
        label: 'Contrôle verbatim',
        options: [
          { value: 'true', label: 'Vérifié verbatim' },
          { value: 'false', label: 'À collationner' },
        ],
      },
    ],
    bulkActions: [
      { id: 'status_vigueur', label: 'Passer En vigueur', action: 'set_status', value: 'EN_VIGUEUR', tone: 'primary' },
      { id: 'status_modifie', label: 'Marquer Modifié', action: 'set_status', value: 'MODIFIE' },
      { id: 'delete', label: 'Supprimer', action: 'delete', tone: 'danger' },
    ],
    sections: [
      {
        title: 'Rattachement & Identification',
        fields: [
          { name: 'codeId', label: 'Code juridique parent', kind: 'select', required: true, options: [] },
          { name: 'number', label: 'Numéro d’article', kind: 'text', required: true, placeholder: 'Article 15.1' },
          { name: 'title', label: 'Intitulé / Objet de l’article', kind: 'text', colSpan: 2, placeholder: 'Durée maximale du contrat à durée déterminée' },
          { name: 'nodeId', label: 'Identifiant du nœud de sommaire', kind: 'text', placeholder: 'ct-t1-c5' },
          { name: 'sortOrder', label: 'Ordre d’affichage', kind: 'number', defaultValue: 0 },
          { name: 'hierarchyPath', label: 'Chemin hiérarchique (une ligne par niveau)', kind: 'lines', colSpan: 2, defaultValue: [] },
        ],
      },
      {
        title: 'Statut & Traçabilité officielle',
        fields: [
          { name: 'status', label: 'Statut juridique', kind: 'select', options: LEGAL_STATUS_OPTIONS, defaultValue: 'EN_VIGUEUR' },
          { name: 'effectiveDate', label: 'Date d’entrée en vigueur', kind: 'date', defaultValue: today() },
          { name: 'officialSource', label: 'Source officielle', kind: 'text', required: true, defaultValue: 'JORCI' },
          { name: 'sourceReference', label: 'Référence de source', kind: 'text', required: true },
          { name: 'lastVerifiedAt', label: 'Dernière vérification', kind: 'date', defaultValue: today() },
          { name: 'isVerbatimVerified', label: 'Texte vérifié mot à mot sur JORCI', kind: 'checkbox', defaultValue: false },
          { name: 'availabilityNote', label: 'Note de disponibilité / vigilance', kind: 'textarea', colSpan: 2 },
        ],
      },
      {
        title: 'Versions historiques, Renvois & Commentaire éditorial',
        description: 'Gérez l’historique complet des versions (ArticleVersion[]) pour la consultation à date et le comparateur.',
        fields: [
          { name: 'versions', label: 'Versions de l’article (ArticleVersion[])', kind: 'json', colSpan: 2, defaultValue: [] },
          { name: 'relatedArticleIds', label: 'IDs d’articles associés', kind: 'tags', defaultValue: [] },
          { name: 'relatedTopicSlugs', label: 'Slugs de dossiers thématiques', kind: 'tags', defaultValue: [] },
          { name: 'editorialCommentary', label: 'Commentaire éditorial structuré (JSON)', kind: 'json', colSpan: 2, defaultValue: null },
        ],
      },
    ],
  },

  legal_documents: {
    publicUrl: (r) => (r.slug && r.workflowStatus === 'PUBLIE' ? `/textes/${r.slug}` : null),
    columns: [
      { key: 'reference', label: 'Référence', kind: 'mono', sortable: true },
      { key: 'title', label: 'Intitulé', kind: 'title', sortable: true },
      { key: 'category', label: 'Nature', kind: 'badge', sortable: true },
      { key: 'workflowStatus', label: 'Workflow', kind: 'workflow', sortable: true },
      { key: 'status', label: 'Statut légal', kind: 'status', sortable: true },
      { key: 'isPremium', label: 'Pro', kind: 'boolean', sortable: true },
      { key: 'publicationDate', label: 'Publié le', kind: 'date', sortable: true },
    ],
    tabs: [
      { id: 'all', label: 'Tous' },
      { id: 'publie', label: 'Publiés', filterField: 'workflowStatus', filterValue: 'PUBLIE' },
      { id: 'verif', label: 'En vérification', filterField: 'workflowStatus', filterValue: 'EN_VERIFICATION' },
      { id: 'valide', label: 'Validés', filterField: 'workflowStatus', filterValue: 'VALIDE' },
      { id: 'brouillon', label: 'Brouillons', filterField: 'workflowStatus', filterValue: 'BROUILLON' },
      { id: 'importe', label: 'Importés', filterField: 'workflowStatus', filterValue: 'IMPORTE' },
      { id: 'archive', label: 'Archivés', filterField: 'workflowStatus', filterValue: 'ARCHIVE' },
    ],
    filterFields: [
      {
        field: 'category',
        label: 'Nature',
        options: [
          { value: 'LOI', label: 'Loi' },
          { value: 'ORDONNANCE', label: 'Ordonnance' },
          { value: 'DECRET', label: 'Décret' },
          { value: 'ARRETE', label: 'Arrêté' },
        ],
      },
      { field: 'domain', label: 'Domaine', options: DOMAIN_OPTIONS },
      { field: 'status', label: 'Statut légal', options: LEGAL_STATUS_OPTIONS },
    ],
    bulkActions: [
      { id: 'wf_verif', label: '→ En vérification', action: 'transition_workflow', value: 'EN_VERIFICATION' },
      { id: 'wf_valide', label: '→ Valider juridiquement', action: 'transition_workflow', value: 'VALIDE', tone: 'primary' },
      { id: 'wf_publie', label: '→ Publier', action: 'transition_workflow', value: 'PUBLIE', tone: 'primary' },
      { id: 'wf_archive', label: '→ Archiver', action: 'transition_workflow', value: 'ARCHIVE' },
      { id: 'delete', label: 'Supprimer', action: 'delete', tone: 'danger' },
    ],
    sections: [
      {
        title: 'Qualification du texte',
        description: 'Tout texte créé ou importé est placé en statut à vérifier jusqu’à validation humaine.',
        fields: [
          { name: 'reference', label: 'Référence officielle', kind: 'text', required: true, placeholder: 'Décret n° 2022-988' },
          {
            name: 'category',
            label: 'Nature juridique',
            kind: 'select',
            required: true,
            defaultValue: 'DECRET',
            options: [
              { value: 'LOI', label: 'Loi' },
              { value: 'ORDONNANCE', label: 'Ordonnance' },
              { value: 'DECRET', label: 'Décret' },
              { value: 'ARRETE', label: 'Arrêté' },
            ],
          },
          { name: 'title', label: 'Intitulé éditorial', kind: 'text', required: true, colSpan: 2 },
          { name: 'officialTitle', label: 'Intitulé officiel JORCI', kind: 'text', colSpan: 2 },
          { name: 'domain', label: 'Domaine', kind: 'select', options: DOMAIN_OPTIONS, defaultValue: 'DROIT_DU_TRAVAIL' },
          { name: 'status', label: 'Statut juridique', kind: 'select', options: LEGAL_STATUS_OPTIONS, defaultValue: 'STATUT_A_VERIFIER' },
          { name: 'summary', label: 'Synthèse éditoriale', kind: 'textarea', required: true, colSpan: 2 },
          { name: 'contentText', label: 'Texte des dispositions (création rapide)', kind: 'textarea', colSpan: 2, helper: 'Utilisé lors de la création initiale ; ensuite modifiable dans les versions ci-dessous.' },
        ],
      },
      {
        title: 'Dates, Autorité & Traçabilité',
        fields: [
          { name: 'adoptionDate', label: 'Date d’adoption', kind: 'date', defaultValue: today() },
          { name: 'publicationDate', label: 'Publication JORCI', kind: 'date', defaultValue: today() },
          { name: 'effectiveDate', label: 'Entrée en vigueur', kind: 'date', defaultValue: today() },
          { name: 'lastVerifiedAt', label: 'Vérifié le', kind: 'date', defaultValue: today() },
          { name: 'issuingAuthority', label: 'Autorité émettrice', kind: 'text', required: true, defaultValue: 'Président de la République en Conseil des ministres' },
          { name: 'officialSource', label: 'Source officielle', kind: 'text', required: true, defaultValue: 'JORCI / Secrétariat général du Gouvernement' },
          { name: 'sourceReference', label: 'Référence de source', kind: 'text', colSpan: 2 },
          { name: 'sourceUrl', label: 'URL source officielle', kind: 'text', colSpan: 2 },
          { name: 'consolidationType', label: 'Type de consolidation', kind: 'select', options: CONSOLIDATION_OPTIONS, defaultValue: 'CONSOLIDATION_SOCIALEG' },
          { name: 'isPremium', label: 'Contenu réservé aux abonnés Socialeg Pro (aperçu limité en gratuit)', kind: 'checkbox', defaultValue: false },
          { name: 'pdfAvailable', label: 'PDF officiel disponible', kind: 'checkbox', defaultValue: false },
          { name: 'pdfNotice', label: 'Note sur le fac-similé PDF', kind: 'text', colSpan: 2 },
        ],
      },
      {
        title: 'Indexation & Versions consolidées',
        fields: [
          { name: 'keywords', label: 'Mots-clés', kind: 'tags', defaultValue: [] },
          { name: 'relatedSlugs', label: 'Slugs de textes liés', kind: 'tags', defaultValue: [] },
          { name: 'versions', label: 'Versions structurées (LegalTextVersion[])', kind: 'json', colSpan: 2, defaultValue: [] },
        ],
      },
    ],
  },

  court_decisions: {
    publicUrl: (r) => (r.slug ? `/jurisprudence/${r.slug}` : null),
    columns: [
      { key: 'decisionNumber', label: 'N° Décision', kind: 'mono', sortable: true },
      { key: 'title', label: 'Intitulé', kind: 'title', sortable: true },
      { key: 'jurisdiction', label: 'Juridiction', kind: 'badge', sortable: true },
      { key: 'decisionDate', label: 'Date', kind: 'date', sortable: true },
      { key: 'status', label: 'Statut', kind: 'status', sortable: true },
    ],
    tabs: [
      { id: 'all', label: 'Toutes' },
      { id: 'travail', label: 'Droit du travail', filterField: 'domain', filterValue: 'DROIT_DU_TRAVAIL' },
      { id: 'prevoyance', label: 'Prévoyance sociale', filterField: 'domain', filterValue: 'PREVOYANCE_SOCIALE' },
    ],
    filterFields: [
      { field: 'domain', label: 'Domaine', options: DOMAIN_OPTIONS },
      { field: 'status', label: 'Statut', options: LEGAL_STATUS_OPTIONS },
    ],
    bulkActions: [
      { id: 'status_vigueur', label: 'Marquer En vigueur', action: 'set_status', value: 'EN_VIGUEUR', tone: 'primary' },
      { id: 'delete', label: 'Supprimer', action: 'delete', tone: 'danger' },
    ],
    sections: [
      {
        title: 'Identification juridictionnelle',
        fields: [
          { name: 'title', label: 'Intitulé de la décision', kind: 'text', required: true, colSpan: 2 },
          { name: 'decisionNumber', label: 'Numéro de décision / arrêt', kind: 'text', required: true },
          { name: 'decisionDate', label: 'Date de la décision', kind: 'date', defaultValue: today() },
          { name: 'jurisdiction', label: 'Juridiction', kind: 'text', required: true, placeholder: 'Cour de cassation de Côte d’Ivoire' },
          { name: 'formation', label: 'Formation', kind: 'text', required: true, placeholder: 'Chambre sociale' },
          { name: 'litigationNature', label: 'Nature du contentieux', kind: 'text', required: true },
          { name: 'domain', label: 'Domaine', kind: 'select', options: DOMAIN_OPTIONS, defaultValue: 'DROIT_DU_TRAVAIL' },
          { name: 'status', label: 'Statut', kind: 'select', options: LEGAL_STATUS_OPTIONS, defaultValue: 'EN_VIGUEUR' },
          { name: 'source', label: 'Source / Bulletin', kind: 'text', required: true },
          { name: 'anonymizationStatus', label: 'Statut d’anonymisation', kind: 'text', defaultValue: 'Anonymisée (noms des parties masqués)', colSpan: 2 },
          { name: 'fullTextAvailable', label: 'Texte intégral disponible', kind: 'checkbox', defaultValue: false },
          { name: 'isReferenceNotice', label: 'Notice jurisprudentielle de référence', kind: 'checkbox', defaultValue: true },
          { name: 'fullTextNotice', label: 'Notice de disponibilité', kind: 'text', colSpan: 2 },
        ],
      },
      {
        title: 'Analyse juridique complète',
        fields: [
          { name: 'editorialSummary', label: 'Synthèse éditoriale', kind: 'textarea', required: true, colSpan: 2 },
          { name: 'facts', label: 'Exposé des faits', kind: 'textarea', required: true, colSpan: 2 },
          { name: 'procedure', label: 'Procédure antérieure', kind: 'textarea', required: true, colSpan: 2 },
          { name: 'legalQuestions', label: 'Questions de droit (une par ligne)', kind: 'lines', colSpan: 2, defaultValue: [] },
          { name: 'motifs', label: 'Motifs principaux', kind: 'textarea', required: true, colSpan: 2 },
          { name: 'dispositif', label: 'Dispositif', kind: 'textarea', required: true, colSpan: 2 },
          { name: 'keywords', label: 'Mots-clés', kind: 'tags', colSpan: 2, defaultValue: [] },
          { name: 'citedTexts', label: 'Textes cités', kind: 'links', colSpan: 2, defaultValue: [] },
        ],
      },
    ],
  },

  collective_agreements: {
    publicUrl: (r) => (r.slug ? `/conventions-collectives/${r.slug}` : null),
    columns: [
      { key: 'title', label: 'Convention', kind: 'title', sortable: true },
      { key: 'sector', label: 'Secteur', kind: 'badge', sortable: true },
      { key: 'branch', label: 'Branche', kind: 'text', sortable: true },
      { key: 'signatureDate', label: 'Signature', kind: 'date', sortable: true },
      { key: 'status', label: 'Statut', kind: 'status', sortable: true },
    ],
    bulkActions: [
      { id: 'status_vigueur', label: 'Marquer En vigueur', action: 'set_status', value: 'EN_VIGUEUR', tone: 'primary' },
      { id: 'delete', label: 'Supprimer', action: 'delete', tone: 'danger' },
    ],
    sections: [
      {
        title: 'Identification de la convention',
        fields: [
          { name: 'title', label: 'Intitulé complet', kind: 'text', required: true, colSpan: 2 },
          { name: 'sector', label: 'Secteur d’activité', kind: 'text', required: true },
          { name: 'branch', label: 'Branche professionnelle', kind: 'text', required: true },
          { name: 'signatureDate', label: 'Date de signature', kind: 'date', defaultValue: today() },
          { name: 'effectiveDate', label: 'Entrée en vigueur', kind: 'date', defaultValue: today() },
          { name: 'status', label: 'Statut', kind: 'select', options: LEGAL_STATUS_OPTIONS, defaultValue: 'EN_VIGUEUR' },
          { name: 'lastVerifiedAt', label: 'Vérifiée le', kind: 'date', defaultValue: today() },
          { name: 'scope', label: 'Champ d’application territorial & professionnel', kind: 'textarea', required: true, colSpan: 2 },
          { name: 'extensionInfo', label: 'Arrêté d’extension', kind: 'text', colSpan: 2 },
          { name: 'officialSource', label: 'Source officielle', kind: 'text', required: true, colSpan: 2 },
          { name: 'summary', label: 'Résumé éditorial', kind: 'textarea', required: true, colSpan: 2 },
        ],
      },
      {
        title: 'Signataires, Dispositions clés & Avenants',
        fields: [
          { name: 'signatories', label: 'Organisations signataires ({employers, unions})', kind: 'json', colSpan: 2, defaultValue: { employers: [], unions: [] } },
          { name: 'keyProvisions', label: 'Dispositions clés (articleRef, title, content)', kind: 'json', colSpan: 2, defaultValue: [] },
          { name: 'amendments', label: 'Avenants & révisions', kind: 'json', colSpan: 2, defaultValue: [] },
          { name: 'relatedCodeArticlePaths', label: 'Renvois vers les codes', kind: 'links', colSpan: 2, defaultValue: [] },
        ],
      },
    ],
  },

  international_instruments: {
    publicUrl: (r) => (r.slug ? `/normes-internationales/${r.slug}` : null),
    columns: [
      { key: 'code', label: 'Code', kind: 'mono', sortable: true },
      { key: 'title', label: 'Instrument', kind: 'title', sortable: true },
      { key: 'organization', label: 'Organisation', kind: 'badge', sortable: true },
      { key: 'ratificationDate', label: 'Ratification CI', kind: 'date', sortable: true },
      { key: 'status', label: 'Statut', kind: 'status', sortable: true },
    ],
    bulkActions: [
      { id: 'status_vigueur', label: 'Marquer En vigueur', action: 'set_status', value: 'EN_VIGUEUR', tone: 'primary' },
      { id: 'delete', label: 'Supprimer', action: 'delete', tone: 'danger' },
    ],
    sections: [
      {
        title: 'Fiche internationale',
        fields: [
          { name: 'code', label: 'Cote / Numéro', kind: 'text', required: true, placeholder: 'OIT C087' },
          { name: 'organization', label: 'Organisation', kind: 'text', required: true, defaultValue: 'Organisation internationale du Travail (OIT)' },
          { name: 'title', label: 'Intitulé officiel', kind: 'text', required: true, colSpan: 2 },
          { name: 'adoptionDate', label: 'Date d’adoption', kind: 'date', defaultValue: today() },
          { name: 'ratificationDate', label: 'Date de ratification CI', kind: 'date' },
          { name: 'entryIntoForceCI', label: 'Entrée en vigueur CI', kind: 'date' },
          { name: 'status', label: 'Statut', kind: 'select', options: LEGAL_STATUS_OPTIONS, defaultValue: 'EN_VIGUEUR' },
          { name: 'signatureInfo', label: 'Informations de signature', kind: 'text', colSpan: 2 },
          { name: 'domesticApplicability', label: 'Applicabilité en droit interne ivoirien', kind: 'textarea', required: true, colSpan: 2 },
          { name: 'legalScope', label: 'Portée juridique', kind: 'textarea', required: true, colSpan: 2 },
          { name: 'officialSource', label: 'Source officielle (NORMLEX, etc.)', kind: 'text', required: true },
          { name: 'sourceUrl', label: 'URL source (https://)', kind: 'text' },
          { name: 'lastVerifiedAt', label: 'Vérifié le', kind: 'date', defaultValue: today() },
          { name: 'summary', label: 'Synthèse éditoriale', kind: 'textarea', required: true, colSpan: 2 },
          { name: 'keyObligations', label: 'Obligations principales (une par ligne)', kind: 'lines', colSpan: 2, defaultValue: [] },
          { name: 'relatedCodeArticlePaths', label: 'Articles nationaux associés', kind: 'links', colSpan: 2, defaultValue: [] },
        ],
      },
    ],
  },

  topic_dossiers: {
    publicUrl: (r) => (r.slug ? `/thematiques/${r.slug}` : null),
    columns: [
      { key: 'title', label: 'Dossier thématique', kind: 'title', sortable: true },
      { key: 'domain', label: 'Domaine', kind: 'badge', sortable: true },
      { key: 'author', label: 'Rédacteur', kind: 'text', sortable: true },
      { key: 'updatedAt', label: 'Mise à jour', kind: 'date', sortable: true },
    ],
    tabs: [
      { id: 'all', label: 'Tous' },
      { id: 'travail', label: 'Droit du travail', filterField: 'domain', filterValue: 'DROIT_DU_TRAVAIL' },
      { id: 'prevoyance', label: 'Prévoyance sociale', filterField: 'domain', filterValue: 'PREVOYANCE_SOCIALE' },
      { id: 'collectif', label: 'Relations collectives', filterField: 'domain', filterValue: 'RELATIONS_COLLECTIVES' },
    ],
    bulkActions: [{ id: 'delete', label: 'Supprimer', action: 'delete', tone: 'danger' }],
    sections: [
      {
        title: 'En-tête encyclopédique',
        fields: [
          { name: 'title', label: 'Titre du dossier', kind: 'text', required: true, colSpan: 2 },
          { name: 'domain', label: 'Domaine', kind: 'select', options: DOMAIN_OPTIONS, defaultValue: 'DROIT_DU_TRAVAIL' },
          { name: 'updatedAt', label: 'Date de mise à jour', kind: 'date', defaultValue: today() },
          { name: 'author', label: 'Auteur', kind: 'text', defaultValue: 'Rédaction juridique Socialeg' },
          { name: 'editorialValidator', label: 'Validateur juridique', kind: 'text', defaultValue: 'Comité éditorial Socialeg' },
          { name: 'shortDescription', label: 'Accroche courte', kind: 'textarea', required: true, colSpan: 2 },
          { name: 'definition', label: 'Définition juridique', kind: 'textarea', required: true, colSpan: 2 },
          { name: 'legalFramework', label: 'Cadre légal et réglementaire', kind: 'textarea', required: true, colSpan: 2 },
        ],
      },
      {
        title: 'Régime juridique, Procédures & Exemples',
        fields: [
          { name: 'conditions', label: 'Conditions légales (une par ligne)', kind: 'lines', colSpan: 2, defaultValue: [] },
          { name: 'procedures', label: 'Étapes de procédure (une par ligne)', kind: 'lines', colSpan: 2, defaultValue: [] },
          { name: 'exceptions', label: 'Exceptions et cas particuliers (une par ligne)', kind: 'lines', colSpan: 2, defaultValue: [] },
          { name: 'rightsAndObligations', label: 'Droits & obligations ({employers, workers})', kind: 'json', colSpan: 2, defaultValue: { employers: [], workers: [] } },
          { name: 'deadlines', label: 'Délais légaux (label, duration, reference)', kind: 'json', colSpan: 2, defaultValue: [] },
          { name: 'practicalExamples', label: 'Exemples pratiques', kind: 'json', colSpan: 2, defaultValue: [] },
          { name: 'faq', label: 'Questions fréquentes (FAQ)', kind: 'json', colSpan: 2, defaultValue: [] },
          { name: 'referenceTexts', label: 'Textes de référence', kind: 'links', colSpan: 2, defaultValue: [] },
          { name: 'relevantJurisprudence', label: 'Jurisprudence associée', kind: 'links', colSpan: 2, defaultValue: [] },
        ],
      },
    ],
  },

  news_articles: {
    publicUrl: (r) => (r.slug ? `/actualites/${r.slug}` : null),
    columns: [
      { key: 'title', label: 'Titre', kind: 'title', sortable: true },
      { key: 'category', label: 'Rubrique', kind: 'badge', sortable: true },
      { key: 'stage', label: 'Stade', kind: 'badge', sortable: true },
      { key: 'source', label: 'Source', kind: 'text', sortable: true },
      { key: 'publishedAt', label: 'Publié le', kind: 'date', sortable: true },
    ],
    tabs: [
      { id: 'all', label: 'Toutes' },
      { id: 'vigueur', label: 'En vigueur', filterField: 'stage', filterValue: 'EN_VIGUEUR' },
      { id: 'adopte', label: 'Texte adopté', filterField: 'stage', filterValue: 'TEXTE_ADOPTE' },
      { id: 'projet', label: 'Projet / Annonce', filterField: 'stage', filterValue: 'PROJET_TEXTE' },
    ],
    bulkActions: [{ id: 'delete', label: 'Supprimer', action: 'delete', tone: 'danger' }],
    sections: [
      {
        title: 'Dépêche juridique vérifiée',
        fields: [
          { name: 'title', label: 'Titre de l’actualité', kind: 'text', required: true, colSpan: 2 },
          {
            name: 'category',
            label: 'Rubrique',
            kind: 'select',
            defaultValue: 'DECRETS_ARRETES',
            options: [
              { value: 'REFORMES_LEGISLATIVES', label: 'Réformes législatives' },
              { value: 'DECRETS_ARRETES', label: 'Décrets & arrêtés' },
              { value: 'JURISPRUDENCE', label: 'Jurisprudence' },
              { value: 'PROTECTION_SOCIALE', label: 'Protection sociale' },
              { value: 'RELATIONS_PROFESSIONNELLES', label: 'Relations professionnelles' },
              { value: 'PUBLICATIONS_ADMINISTRATIVES', label: 'Publications administratives' },
              { value: 'NORMES_INTERNATIONALES', label: 'Normes internationales' },
            ],
          },
          {
            name: 'stage',
            label: 'Stade normatif',
            kind: 'select',
            defaultValue: 'EN_VIGUEUR',
            options: [
              { value: 'ANNONCE_REFORME', label: 'Annonce de réforme' },
              { value: 'PROJET_TEXTE', label: 'Projet de texte' },
              { value: 'TEXTE_ADOPTE', label: 'Texte adopté' },
              { value: 'EN_VIGUEUR', label: 'En vigueur' },
            ],
          },
          { name: 'publishedAt', label: 'Date de publication', kind: 'date', defaultValue: today() },
          { name: 'source', label: 'Source officielle', kind: 'text', required: true },
          { name: 'sourceRef', label: 'Référence de la source', kind: 'text', required: true, colSpan: 2 },
          { name: 'summary', label: 'Chapô / Résumé', kind: 'textarea', required: true, colSpan: 2 },
          { name: 'body', label: 'Corps de l’article (un paragraphe par ligne)', kind: 'lines', colSpan: 2, defaultValue: [] },
          { name: 'relatedLinks', label: 'Liens vers textes & dossiers', kind: 'links', colSpan: 2, defaultValue: [] },
        ],
      },
    ],
  },

  practical_resources: {
    publicUrl: (r) => (r.slug ? `/ressources/${r.slug}` : null),
    columns: [
      { key: 'title', label: 'Ressource', kind: 'title', sortable: true },
      { key: 'kind', label: 'Type', kind: 'badge', sortable: true },
      { key: 'audience', label: 'Public', kind: 'badge', sortable: true },
      { key: 'isPremium', label: 'Pro', kind: 'boolean', sortable: true },
      { key: 'updatedAt', label: 'Mise à jour', kind: 'date', sortable: true },
    ],
    tabs: [
      { id: 'all', label: 'Toutes' },
      { id: 'emp', label: 'Employeurs & RH', filterField: 'audience', filterValue: 'EMPLOYEURS' },
      { id: 'sal', label: 'Salariés & Assurés', filterField: 'audience', filterValue: 'SALARIES' },
      { id: 'tous', label: 'Tous publics', filterField: 'audience', filterValue: 'TOUS' },
    ],
    bulkActions: [{ id: 'delete', label: 'Supprimer', action: 'delete', tone: 'danger' }],
    sections: [
      {
        title: 'Guide / Modèle / Calendrier pratique',
        fields: [
          { name: 'title', label: 'Intitulé', kind: 'text', required: true, colSpan: 2 },
          {
            name: 'kind',
            label: 'Catégorie de ressource',
            kind: 'select',
            defaultValue: 'GUIDE_PRATIQUE',
            options: [
              { value: 'GUIDE_PRATIQUE', label: 'Guide pratique' },
              { value: 'FICHE_JURIDIQUE', label: 'Fiche juridique' },
              { value: 'FORMULAIRE_ADMINISTRATIF', label: 'Formulaire administratif' },
              { value: 'MODELE_DOCUMENT', label: 'Modèle indicatif' },
              { value: 'PROCEDURE_SOCIALE', label: 'Procédure sociale' },
              { value: 'CALENDRIER_OBLIGATIONS', label: 'Calendrier des obligations' },
              { value: 'REPERTOIRE_INSTITUTIONNEL', label: 'Répertoire institutionnel' },
            ],
          },
          {
            name: 'audience',
            label: 'Public cible',
            kind: 'select',
            defaultValue: 'TOUS',
            options: [
              { value: 'EMPLOYEURS', label: 'Employeurs & RH' },
              { value: 'SALARIES', label: 'Salariés & Assurés' },
              { value: 'TOUS', label: 'Tous publics' },
            ],
          },
          { name: 'updatedAt', label: 'Mise à jour', kind: 'date', defaultValue: today() },
          { name: 'isPremium', label: 'Fiche réservée aux abonnés Socialeg Pro', kind: 'checkbox', defaultValue: false },
          { name: 'summary', label: 'Présentation', kind: 'textarea', required: true, colSpan: 2 },
          { name: 'disclaimer', label: 'Avertissement éditorial', kind: 'textarea', colSpan: 2 },
          { name: 'sections', label: 'Sections structurées ({heading, items}[])', kind: 'json', colSpan: 2, defaultValue: [] },
          { name: 'relatedLinks', label: 'Références légales associées', kind: 'links', colSpan: 2, defaultValue: [] },
        ],
      },
    ],
  },

  glossary_entries: {
    publicUrl: () => '/glossaire',
    columns: [
      { key: 'letter', label: 'Index', kind: 'mono', sortable: true },
      { key: 'term', label: 'Terme juridique', kind: 'title', sortable: true },
      { key: 'domain', label: 'Domaine', kind: 'badge', sortable: true },
      { key: 'definition', label: 'Définition', kind: 'text' },
    ],
    bulkActions: [{ id: 'delete', label: 'Supprimer', action: 'delete', tone: 'danger' }],
    sections: [
      {
        title: 'Entrée du glossaire A–Z',
        fields: [
          { name: 'term', label: 'Terme ou acronyme', kind: 'text', required: true },
          { name: 'letter', label: 'Lettre d’index (A–Z)', kind: 'text', placeholder: 'D' },
          { name: 'domain', label: 'Domaine juridique', kind: 'select', options: DOMAIN_OPTIONS, defaultValue: 'DROIT_DU_TRAVAIL', colSpan: 2 },
          { name: 'definition', label: 'Définition juridique rigoureuse', kind: 'textarea', required: true, colSpan: 2 },
          { name: 'legalReference', label: 'Texte de référence ({label, path} JSON)', kind: 'json', colSpan: 2, defaultValue: null },
        ],
      },
    ],
  },

  official_sources: {
    publicUrl: () => '/sources',
    columns: [
      { key: 'acronym', label: 'Sigle', kind: 'mono', sortable: true },
      { key: 'name', label: 'Institution / Source', kind: 'title', sortable: true },
      { key: 'category', label: 'Catégorie', kind: 'badge', sortable: true },
      { key: 'lastCheckedAt', label: 'Contrôlé le', kind: 'date', sortable: true },
    ],
    bulkActions: [{ id: 'delete', label: 'Supprimer', action: 'delete', tone: 'danger' }],
    sections: [
      {
        title: 'Registre de source officielle',
        fields: [
          { name: 'acronym', label: 'Acronyme', kind: 'text', required: true, placeholder: 'JORCI' },
          {
            name: 'category',
            label: 'Catégorie',
            kind: 'select',
            defaultValue: 'INSTITUTION_SOCIALE',
            options: [
              { value: 'JOURNAL_OFFICIEL', label: 'Journal officiel' },
              { value: 'GOUVERNEMENT', label: 'Gouvernement / Ministère' },
              { value: 'INSTITUTION_SOCIALE', label: 'Institution sociale (CNPS/CNAM)' },
              { value: 'JURIDICTION', label: 'Juridiction' },
              { value: 'ORGANISATION_INTERNATIONALE', label: 'Organisation internationale' },
            ],
          },
          { name: 'name', label: 'Nom complet de la source', kind: 'text', required: true, colSpan: 2 },
          { name: 'url', label: 'URL officielle (https://)', kind: 'text', required: true, colSpan: 2 },
          { name: 'availability', label: 'Disponibilité publique', kind: 'text', required: true, colSpan: 2 },
          { name: 'reusePolicy', label: 'Politique de réutilisation', kind: 'textarea', required: true, colSpan: 2 },
          { name: 'verificationNotes', label: 'Protocole de vérification Socialeg', kind: 'textarea', required: true, colSpan: 2 },
          { name: 'lastCheckedAt', label: 'Dernier contrôle', kind: 'date', defaultValue: today() },
        ],
      },
    ],
  },

  error_reports: {
    columns: [
      { key: 'documentRef', label: 'Texte signalé', kind: 'title', sortable: true },
      { key: 'category', label: 'Motif', kind: 'badge', sortable: true },
      { key: 'status', label: 'Traitement', kind: 'badge', sortable: true },
      { key: 'reporterEmail', label: 'Déclarant', kind: 'text', sortable: true },
      { key: 'createdAt', label: 'Reçu le', kind: 'date', sortable: true },
    ],
    tabs: [
      { id: 'all', label: 'Tous' },
      { id: 'open', label: 'Ouverts', filterField: 'status', filterValue: 'OUVERT' },
      { id: 'progress', label: 'En cours', filterField: 'status', filterValue: 'EN_COURS' },
      { id: 'resolved', label: 'Résolus', filterField: 'status', filterValue: 'RESOLU' },
      { id: 'rejected', label: 'Rejetés', filterField: 'status', filterValue: 'REJETE' },
    ],
    bulkActions: [
      { id: 'res_progress', label: 'Passer En cours', action: 'resolve_reports', value: 'EN_COURS' },
      { id: 'res_done', label: 'Marquer Résolus', action: 'resolve_reports', value: 'RESOLU', tone: 'primary' },
      { id: 'res_reject', label: 'Rejeter', action: 'resolve_reports', value: 'REJETE' },
      { id: 'delete', label: 'Supprimer', action: 'delete', tone: 'danger' },
    ],
    sections: [
      {
        title: 'Instruction du signalement',
        fields: [
          { name: 'documentRef', label: 'Référence concernée', kind: 'text', readOnlyOnEdit: true, colSpan: 2 },
          { name: 'description', label: 'Description du lecteur', kind: 'textarea', readOnlyOnEdit: true, colSpan: 2 },
          {
            name: 'status',
            label: 'Statut de traitement',
            kind: 'select',
            options: [
              { value: 'OUVERT', label: 'Ouvert' },
              { value: 'EN_COURS', label: 'En cours de vérification' },
              { value: 'RESOLU', label: 'Résolu / Corrigé' },
              { value: 'REJETE', label: 'Rejeté / Non fondé' },
            ],
          },
          { name: 'reporterEmail', label: 'Contact déclarant', kind: 'text', readOnlyOnEdit: true },
          { name: 'resolutionNote', label: 'Note de vérification sur source officielle', kind: 'textarea', colSpan: 2 },
        ],
      },
    ],
  },

  contact_messages: {
    columns: [
      { key: 'subject', label: 'Objet', kind: 'title', sortable: true },
      { key: 'senderName', label: 'Expéditeur', kind: 'text', sortable: true },
      { key: 'senderEmail', label: 'Courriel', kind: 'mono', sortable: true },
      { key: 'status', label: 'Statut', kind: 'badge', sortable: true },
      { key: 'createdAt', label: 'Reçu le', kind: 'date', sortable: true },
    ],
    tabs: [
      { id: 'all', label: 'Tous' },
      { id: 'new', label: 'Nouveaux', filterField: 'status', filterValue: 'NOUVEAU' },
      { id: 'progress', label: 'En cours', filterField: 'status', filterValue: 'EN_COURS' },
      { id: 'done', label: 'Traités', filterField: 'status', filterValue: 'TRAITE' },
      { id: 'archived', label: 'Archivés', filterField: 'status', filterValue: 'ARCHIVE' },
    ],
    bulkActions: [
      { id: 'mark_done', label: 'Marquer Traités', action: 'mark_handled', value: 'TRAITE', tone: 'primary' },
      { id: 'mark_arch', label: 'Archiver', action: 'mark_handled', value: 'ARCHIVE' },
      { id: 'delete', label: 'Supprimer', action: 'delete', tone: 'danger' },
    ],
    sections: [
      {
        title: 'Suivi du message institutionnel',
        fields: [
          { name: 'senderName', label: 'Expéditeur', kind: 'text', readOnlyOnEdit: true },
          { name: 'senderEmail', label: 'Courriel', kind: 'text', readOnlyOnEdit: true },
          { name: 'subject', label: 'Objet', kind: 'text', readOnlyOnEdit: true, colSpan: 2 },
          { name: 'message', label: 'Message reçu', kind: 'textarea', readOnlyOnEdit: true, colSpan: 2 },
          {
            name: 'status',
            label: 'Statut de traitement',
            kind: 'select',
            options: [
              { value: 'NOUVEAU', label: 'Nouveau' },
              { value: 'EN_COURS', label: 'En cours' },
              { value: 'TRAITE', label: 'Traité' },
              { value: 'ARCHIVE', label: 'Archivé' },
            ],
          },
          { name: 'internalNote', label: 'Note interne / suivi de réponse', kind: 'textarea', colSpan: 2 },
        ],
      },
    ],
  },

  user_alerts: {
    columns: [
      { key: 'topic', label: 'Sujet surveillé', kind: 'title', sortable: true },
      { key: 'frequency', label: 'Fréquence', kind: 'badge', sortable: true },
      { key: 'active', label: 'Active', kind: 'boolean', sortable: true },
      { key: 'createdAt', label: 'Créée le', kind: 'date', sortable: true },
    ],
    tabs: [
      { id: 'all', label: 'Toutes' },
      { id: 'active', label: 'Actives', filterField: 'active', filterValue: 'true' },
      { id: 'paused', label: 'En pause', filterField: 'active', filterValue: 'false' },
    ],
    bulkActions: [
      { id: 'enable', label: 'Activer', action: 'toggle_active', value: 'true', tone: 'primary' },
      { id: 'pause', label: 'Mettre en pause', action: 'toggle_active', value: 'false' },
      { id: 'delete', label: 'Supprimer', action: 'delete', tone: 'danger' },
    ],
    sections: [
      {
        title: 'Configuration de l’alerte de veille',
        fields: [
          { name: 'topic', label: 'Thème ou référence surveillée', kind: 'text', required: true, colSpan: 2 },
          {
            name: 'frequency',
            label: 'Fréquence',
            kind: 'select',
            defaultValue: 'HEBDOMADAIRE',
            options: [
              { value: 'IMMEDIATE', label: 'Immédiate' },
              { value: 'HEBDOMADAIRE', label: 'Hebdomadaire' },
              { value: 'MENSUELLE', label: 'Mensuelle' },
            ],
          },
          { name: 'active', label: 'Alerte active', kind: 'checkbox', defaultValue: true },
        ],
      },
    ],
  },

  user_bookmarks: {
    columns: [
      { key: 'title', label: 'Texte enregistré', kind: 'title', sortable: true },
      { key: 'reference', label: 'Référence', kind: 'mono', sortable: true },
      { key: 'type', label: 'Nature', kind: 'badge', sortable: true },
      { key: 'addedAt', label: 'Ajouté le', kind: 'date', sortable: true },
    ],
    bulkActions: [{ id: 'delete', label: 'Supprimer', action: 'delete', tone: 'danger' }],
    sections: [],
  },

  user_collections: {
    columns: [
      { key: 'name', label: 'Intitulé du dossier', kind: 'title', sortable: true },
      { key: 'description', label: 'Description', kind: 'text' },
      { key: 'createdAt', label: 'Créé le', kind: 'date', sortable: true },
    ],
    bulkActions: [{ id: 'delete', label: 'Supprimer', action: 'delete', tone: 'danger' }],
    sections: [],
  },

  users: {
    columns: [
      { key: 'name', label: 'Utilisateur', kind: 'title', sortable: true },
      { key: 'email', label: 'Courriel', kind: 'mono', sortable: true },
      { key: 'role', label: 'Rôle RBAC', kind: 'badge', sortable: true },
      { key: 'subscriptionStatus', label: 'Abonnement', kind: 'badge', sortable: true },
      { key: 'profileType', label: 'Profil', kind: 'text', sortable: true },
      { key: 'isActive', label: 'Actif', kind: 'boolean', sortable: true },
      { key: 'lastLoginAt', label: 'Dernière connexion', kind: 'date', sortable: true },
    ],
    tabs: [
      { id: 'all', label: 'Tous' },
      { id: 'super', label: 'Super-admins', filterField: 'role', filterValue: 'SUPER_ADMIN' },
      { id: 'admin', label: 'Admins doc.', filterField: 'role', filterValue: 'ADMIN_DOCUMENTAIRE' },
      { id: 'juriste', label: 'Juristes', filterField: 'role', filterValue: 'JURISTE_VALIDATEUR' },
      { id: 'public', label: 'Lecteurs', filterField: 'role', filterValue: 'UTILISATEUR' },
    ],
    filterFields: [{ field: 'role', label: 'Rôle RBAC', options: ROLE_OPTIONS }],
    sections: [
      {
        title: 'Identité & Gouvernance RBAC',
        description: 'Attribuez un rôle éditorial pour ouvrir l’accès au back-office selon le principe du moindre privilège.',
        fields: [
          { name: 'email', label: 'Adresse Google / Firebase', kind: 'text', readOnlyOnEdit: true, colSpan: 2 },
          { name: 'name', label: 'Nom complet', kind: 'text', required: true },
          { name: 'organization', label: 'Organisation / Cabinet', kind: 'text' },
          { name: 'role', label: 'Rôle RBAC', kind: 'select', options: ROLE_OPTIONS },
          {
            name: 'profileType',
            label: 'Profil métier',
            kind: 'select',
            options: [
              { value: 'EMPLOYEUR_RH', label: 'Employeur / RH' },
              { value: 'SALARIE_ASSURE', label: 'Salarié / Assuré' },
              { value: 'JURISTE_AVOCAT', label: 'Juriste / Avocat / Inspecteur' },
              { value: 'ETUDIANT_CHERCHEUR', label: 'Étudiant / Chercheur' },
            ],
          },
          { name: 'isActive', label: 'Compte actif (autorisé à se connecter)', kind: 'checkbox', defaultValue: true, colSpan: 2 },
        ],
      },
    ],
  },

  audit_logs: {
    columns: [
      { key: 'timestamp', label: 'Horodatage', kind: 'date', sortable: true },
      { key: 'actor', label: 'Acteur', kind: 'text', sortable: true },
      { key: 'role', label: 'Rôle', kind: 'badge', sortable: true },
      { key: 'action', label: 'Action', kind: 'mono', sortable: true },
      { key: 'resourceType', label: 'Ressource', kind: 'badge', sortable: true },
      { key: 'target', label: 'Cible', kind: 'title', sortable: true },
      { key: 'details', label: 'Détails', kind: 'text' },
    ],
    sections: [],
  },

  site_settings: {
    columns: [
      { key: 'label', label: 'Paramètre', kind: 'title', sortable: true },
      { key: 'category', label: 'Section', kind: 'badge', sortable: true },
      { key: 'value', label: 'Valeur active', kind: 'text' },
      { key: 'key', label: 'Clé technique', kind: 'mono', sortable: true },
      { key: 'updatedBy', label: 'Modifié par', kind: 'text', hiddenByDefault: true },
    ],
    tabs: [
      { id: 'all', label: 'Tous' },
      { id: 'modules', label: 'Modules (On/Off)', filterField: 'category', filterValue: 'MODULES' },
      { id: 'vitrine', label: 'Vitrine & Menus', filterField: 'category', filterValue: 'VITRINE' },
      { id: 'baremes', label: 'Barèmes RH', filterField: 'category', filterValue: 'BAREMES_RH' },
      { id: 'medias', label: 'Visuels & Médias', filterField: 'category', filterValue: 'MEDIAS' },
      { id: 'diffusion', label: 'Annonces & Général', filterField: 'category', filterValue: 'GENERAL' },
    ],
    filterFields: [
      {
        field: 'category',
        label: 'Catégorie',
        options: [
          { value: 'MODULES', label: 'Modules (Activation)' },
          { value: 'VITRINE', label: 'Vitrine, Accueil & Menus' },
          { value: 'BAREMES_RH', label: 'Barèmes légaux RH' },
          { value: 'MEDIAS', label: 'Visuels & Illustrations' },
          { value: 'GENERAL', label: 'Général' },
          { value: 'JURIDIQUE', label: 'Mentions juridiques' },
          { value: 'EDITORIAL', label: 'Éditorial' },
          { value: 'CONTACT', label: 'Contact' },
          { value: 'DIFFUSION', label: 'Diffusion & Bandeau' },
        ],
      },
    ],
    bulkActions: [{ id: 'delete', label: 'Supprimer', action: 'delete', tone: 'danger' }],
    sections: [
      {
        title: 'Paramètre du site Socialeg',
        description:
          'Pour les modules (catégorie MODULES), utilisez "true" pour activer ou "false" pour désactiver. Pour les barèmes RH (BAREMES_RH), saisissez la valeur numérique (ex. 75000 pour le SMIG ou 6.3 pour 6,3 %). Pour les médias (MEDIAS), saisissez une URL https:// ou laissez vide pour le visuel officiel intégré.',
        fields: [
          { name: 'key', label: 'Clé (snake_case)', kind: 'text', required: true, readOnlyOnEdit: true, placeholder: 'announcement_banner' },
          {
            name: 'category',
            label: 'Catégorie',
            kind: 'select',
            required: true,
            defaultValue: 'VITRINE',
            options: [
              { value: 'MODULES', label: 'MODULES — Activation fonctionnalités' },
              { value: 'VITRINE', label: 'VITRINE — Accueil, menus & pied de page' },
              { value: 'BAREMES_RH', label: 'BAREMES_RH — SMIG, CNPS, taux RH' },
              { value: 'MEDIAS', label: 'MEDIAS — URLs illustrations' },
              { value: 'GENERAL', label: 'GENERAL' },
              { value: 'JURIDIQUE', label: 'JURIDIQUE' },
              { value: 'EDITORIAL', label: 'EDITORIAL' },
              { value: 'CONTACT', label: 'CONTACT' },
              { value: 'DIFFUSION', label: 'DIFFUSION' },
            ],
          },
          { name: 'label', label: 'Libellé', kind: 'text', required: true, colSpan: 2 },
          { name: 'value', label: 'Valeur active', kind: 'textarea', colSpan: 2 },
          { name: 'description', label: 'Description / consignes', kind: 'textarea', colSpan: 2 },
        ],
      },
    ],
  },

  subscription_plans: {
    publicUrl: () => '/abonnements',
    columns: [
      { key: 'name', label: 'Formule', kind: 'title', sortable: true },
      { key: 'code', label: 'Code', kind: 'mono', sortable: true },
      { key: 'billingCycle', label: 'Cycle', kind: 'badge', sortable: true },
      { key: 'priceXof', label: 'Prix FCFA', kind: 'mono', sortable: true },
      { key: 'priceEurDisplay', label: 'Affichage EUR', kind: 'text' },
      { key: 'isActive', label: 'Active', kind: 'boolean', sortable: true },
      { key: 'sortOrder', label: 'Ordre', kind: 'mono', sortable: true },
    ],
    bulkActions: [{ id: 'delete', label: 'Supprimer', action: 'delete', tone: 'danger' }],
    sections: [
      {
        title: 'Tarification & Cycle (Synchronisé Stripe + CinetPay)',
        description: 'Toute modification de prix est immédiatement appliquée sur la page /abonnements ainsi qu’aux nouveaux paiements CinetPay (FCFA) et Stripe (EUR).',
        fields: [
          { name: 'code', label: 'Code formule (ex. PRO_MONTHLY)', kind: 'text', required: true, readOnlyOnEdit: true },
          { name: 'name', label: 'Nom commercial', kind: 'text', required: true },
          { name: 'tagline', label: 'Accroche marketing', kind: 'text', colSpan: 2 },
          {
            name: 'billingCycle',
            label: 'Cycle de facturation',
            kind: 'select',
            defaultValue: 'MONTHLY',
            options: [
              { value: 'MONTHLY', label: 'Mensuel (MONTHLY)' },
              { value: 'ANNUAL', label: 'Annuel (ANNUAL)' },
            ],
          },
          { name: 'durationDays', label: 'Durée en jours (31 ou 366)', kind: 'number', defaultValue: 31 },
          { name: 'priceXof', label: 'Prix CinetPay en FCFA (XOF)', kind: 'number', required: true, defaultValue: 5000 },
          { name: 'priceEurCents', label: 'Prix Stripe en centimes EUR (ex. 790 = 7,90 €)', kind: 'number', required: true, defaultValue: 790 },
          { name: 'priceEurDisplay', label: 'Libellé prix EUR affiché', kind: 'text', required: true, placeholder: '7,90 € / mois' },
          { name: 'badge', label: 'Badge mise en avant (optionnel)', kind: 'text', placeholder: 'Meilleur rapport qualité-prix' },
          { name: 'sortOrder', label: 'Ordre d’affichage', kind: 'number', defaultValue: 1 },
          { name: 'isActive', label: 'Offre active et visible publiquement', kind: 'checkbox', defaultValue: true },
          { name: 'features', label: 'Avantages inclus (un avantage par ligne)', kind: 'lines', colSpan: 2 },
        ],
      },
    ],
  },

  hr_tool_configs: {
    publicUrl: (r) => (r.slug ? `/outils/${r.slug}` : '/outils'),
    columns: [
      { key: 'indexCode', label: 'N°', kind: 'mono', sortable: true },
      { key: 'title', label: 'Outil métier RH', kind: 'title', sortable: true },
      { key: 'shortTitle', label: 'Nom court', kind: 'text', sortable: true },
      { key: 'legalRef', label: 'Base légale', kind: 'mono' },
      { key: 'isActive', label: 'Actif', kind: 'boolean', sortable: true },
      { key: 'sortOrder', label: 'Ordre', kind: 'mono', sortable: true },
    ],
    sections: [
      {
        title: 'Présentation marketing & visuel de l’outil RH',
        fields: [
          { name: 'slug', label: 'Identifiant URL', kind: 'text', readOnlyOnEdit: true },
          { name: 'indexCode', label: 'Numéro affiché (ex. 01)', kind: 'text', required: true },
          { name: 'title', label: 'Titre complet', kind: 'text', required: true, colSpan: 2 },
          { name: 'shortTitle', label: 'Libellé court (onglet & méga-menu)', kind: 'text', required: true },
          { name: 'ctaLabel', label: 'Libellé du bouton d’action', kind: 'text', required: true },
          { name: 'legalRef', label: 'Référence juridique affichée', kind: 'text', required: true, colSpan: 2 },
          { name: 'audience', label: 'Public cible', kind: 'text', required: true },
          { name: 'sortOrder', label: 'Ordre d’affichage', kind: 'number', defaultValue: 1 },
          { name: 'tagline', label: 'Accroche principale', kind: 'textarea', required: true, colSpan: 2 },
          { name: 'benefit', label: 'Bénéfices détaillés', kind: 'textarea', required: true, colSpan: 2 },
          { name: 'imageUrl', label: 'URL d’illustration personnalisée (https://, laisser vide = visuel intégré)', kind: 'text', colSpan: 2 },
          { name: 'isActive', label: 'Outil actif et visible sur le site', kind: 'checkbox', defaultValue: true, colSpan: 2 },
        ],
      },
    ],
  },

  cms_pages: {
    publicUrl: (r) => (r.slug ? `/${r.slug}` : null),
    columns: [
      { key: 'title', label: 'Titre de la page', kind: 'title', sortable: true },
      { key: 'slug', label: 'Adresse (/slug)', kind: 'mono', sortable: true },
      { key: 'eyebrow', label: 'Surtitre', kind: 'text' },
      { key: 'updatedBy', label: 'Modifiée par', kind: 'text' },
      { key: 'updatedAt', label: 'Mise à jour', kind: 'date', sortable: true },
    ],
    bulkActions: [{ id: 'delete', label: 'Supprimer', action: 'delete', tone: 'danger' }],
    sections: [
      {
        title: 'En-tête et contenu structuré de la page institutionnelle',
        description: 'Modifiez les textes des pages À propos (/a-propos), Méthodologie (/methodologie), Aide (/aide), Contact (/contact), CGU (/cgu) et Confidentialité (/confidentialite).',
        fields: [
          { name: 'slug', label: 'Slug URL (ex. a-propos, methodologie, cgu, confidentialite)', kind: 'text', required: true, readOnlyOnEdit: true },
          { name: 'eyebrow', label: 'Surtitre éditorial', kind: 'text' },
          { name: 'title', label: 'Titre principal (H1)', kind: 'text', required: true, colSpan: 2 },
          { name: 'lead', label: 'Paragraphe d’introduction', kind: 'textarea', colSpan: 2 },
          {
            name: 'sections',
            label: 'Sections de la page (JSON : [{"heading":"...", "body":"...", "bullets":["..."]}])',
            kind: 'json',
            colSpan: 2,
          },
        ],
      },
    ],
  },

  analyses: {
    publicUrl: (r) => (r.slug ? `/analyses/${r.slug}` : null),
    columns: [
      { key: 'title', label: 'Analyse doctrinale', kind: 'title', sortable: true },
      { key: 'expertId', label: 'Auteur / Expert', kind: 'mono', sortable: true },
      { key: 'isPremium', label: 'Pro', kind: 'boolean', sortable: true },
      { key: 'status', label: 'Statut', kind: 'badge', sortable: true },
      { key: 'readingTimeMinutes', label: 'Lecture (min)', kind: 'mono', sortable: true },
      { key: 'publishedAt', label: 'Publiée le', kind: 'date', sortable: true },
    ],
    tabs: [
      { id: 'all', label: 'Toutes' },
      { id: 'pro', label: 'Pro (Abonnés)', filterField: 'isPremium', filterValue: 'true' },
      { id: 'free', label: 'Accès libre', filterField: 'isPremium', filterValue: 'false' },
    ],
    bulkActions: [{ id: 'delete', label: 'Supprimer', action: 'delete', tone: 'danger' }],
    sections: [
      {
        title: 'Publication doctrinale & commentaire',
        fields: [
          { name: 'title', label: 'Titre de l’analyse', kind: 'text', required: true, colSpan: 2 },
          { name: 'categoryId', label: 'ID Catégorie éditoriale', kind: 'text', defaultValue: 'cat-droit-travail' },
          { name: 'expertId', label: 'ID Expert auteur', kind: 'text', defaultValue: 'exp-koffi-yao' },
          { name: 'readingTimeMinutes', label: 'Temps de lecture (minutes)', kind: 'number', defaultValue: 6 },
          {
            name: 'status',
            label: 'Statut de publication',
            kind: 'select',
            defaultValue: 'PUBLISHED',
            options: [
              { value: 'PUBLISHED', label: 'Publiée' },
              { value: 'DRAFT', label: 'Brouillon' },
            ],
          },
          { name: 'publishedAt', label: 'Date de publication', kind: 'date', defaultValue: today() },
          { name: 'isPremium', label: 'Réserver l’article complet aux abonnés Socialeg Pro', kind: 'checkbox', defaultValue: true, colSpan: 2 },
          { name: 'excerpt', label: 'Chapô / Extrait public', kind: 'textarea', required: true, colSpan: 2 },
          { name: 'content', label: 'Contenu complet de l’analyse (paragraphes séparés par ligne vide)', kind: 'textarea', required: true, colSpan: 2 },
        ],
      },
    ],
  },

  magazines: {
    publicUrl: () => '/revues',
    columns: [
      { key: 'issueNumber', label: 'Numéro', kind: 'mono', sortable: true },
      { key: 'title', label: 'Titre de la revue', kind: 'title', sortable: true },
      { key: 'isPremium', label: 'Pro', kind: 'boolean', sortable: true },
      { key: 'status', label: 'Statut', kind: 'badge', sortable: true },
      { key: 'publishedDate', label: 'Parution', kind: 'date', sortable: true },
    ],
    tabs: [
      { id: 'all', label: 'Toutes' },
      { id: 'pro', label: 'Pro', filterField: 'isPremium', filterValue: 'true' },
      { id: 'free', label: 'Gratuites', filterField: 'isPremium', filterValue: 'false' },
    ],
    bulkActions: [{ id: 'delete', label: 'Supprimer', action: 'delete', tone: 'danger' }],
    sections: [
      {
        title: 'Revue / Cahier thématique PDF',
        fields: [
          { name: 'issueNumber', label: 'Numéro de parution', kind: 'text', required: true, placeholder: 'N° 06 — T4 2026' },
          { name: 'publishedDate', label: 'Date de parution', kind: 'date', defaultValue: today() },
          { name: 'title', label: 'Titre complet', kind: 'text', required: true, colSpan: 2 },
          {
            name: 'status',
            label: 'Statut',
            kind: 'select',
            defaultValue: 'PUBLISHED',
            options: [
              { value: 'PUBLISHED', label: 'Publiée' },
              { value: 'DRAFT', label: 'Brouillon' },
            ],
          },
          { name: 'pdfUrl', label: 'URL PDF externe (optionnel, généré automatiquement sinon)', kind: 'text' },
          { name: 'isPremium', label: 'Téléchargement PDF réservé aux abonnés Socialeg Pro', kind: 'checkbox', defaultValue: true, colSpan: 2 },
          { name: 'description', label: 'Présentation éditoriale', kind: 'textarea', required: true, colSpan: 2 },
        ],
      },
    ],
  },

  categories: {
    columns: [
      { key: 'name', label: 'Catégorie', kind: 'title', sortable: true },
      { key: 'slug', label: 'Slug', kind: 'mono', sortable: true },
      { key: 'colorCode', label: 'Couleur', kind: 'mono', sortable: true },
    ],
    bulkActions: [{ id: 'delete', label: 'Supprimer', action: 'delete', tone: 'danger' }],
    sections: [
      {
        title: 'Taxonomie éditoriale',
        fields: [
          { name: 'name', label: 'Nom de la catégorie', kind: 'text', required: true },
          { name: 'slug', label: 'Slug', kind: 'text', readOnlyOnEdit: true },
          { name: 'colorCode', label: 'Couleur accent (hex)', kind: 'text', defaultValue: '#006E4D' },
        ],
      },
    ],
  },

  experts: {
    publicUrl: () => '/experts',
    columns: [
      { key: 'fullName', label: 'Expert', kind: 'title', sortable: true },
      { key: 'profession', label: 'Profession', kind: 'text', sortable: true },
      { key: 'speciality', label: 'Spécialité', kind: 'badge', sortable: true },
      { key: 'organization', label: 'Cabinet / Structure', kind: 'text', sortable: true },
      { key: 'isActive', label: 'Actif', kind: 'boolean', sortable: true },
    ],
    bulkActions: [{ id: 'delete', label: 'Supprimer', action: 'delete', tone: 'danger' }],
    sections: [
      {
        title: 'Fiche de l’expert en droit social',
        fields: [
          { name: 'fullName', label: 'Nom complet', kind: 'text', required: true },
          { name: 'profession', label: 'Profession', kind: 'text', required: true, placeholder: 'Avocat en droit social' },
          { name: 'speciality', label: 'Spécialité principale', kind: 'text', required: true, placeholder: 'Licenciement & Contentieux social' },
          { name: 'organization', label: 'Cabinet / Organisation', kind: 'text' },
          { name: 'email', label: 'Email professionnel', kind: 'text' },
          { name: 'phone', label: 'Téléphone', kind: 'text' },
          { name: 'availability', label: 'Créneaux habituels', kind: 'text', colSpan: 2, placeholder: 'Lundi–Vendredi, 09h–17h' },
          { name: 'isActive', label: 'Visible dans l’annuaire public', kind: 'checkbox', defaultValue: true, colSpan: 2 },
          { name: 'bio', label: 'Biographie & parcours', kind: 'textarea', required: true, colSpan: 2 },
        ],
      },
    ],
  },

  appointments: {
    columns: [
      { key: 'subject', label: 'Objet de la consultation', kind: 'title', sortable: true },
      { key: 'requesterName', label: 'Demandeur', kind: 'text', sortable: true },
      { key: 'requesterEmail', label: 'Email', kind: 'mono' },
      { key: 'preferredDate', label: 'Date souhaitée', kind: 'date', sortable: true },
      { key: 'status', label: 'Statut', kind: 'badge', sortable: true },
    ],
    tabs: [
      { id: 'all', label: 'Tous' },
      { id: 'pending', label: 'En attente', filterField: 'status', filterValue: 'EN_ATTENTE' },
      { id: 'confirmed', label: 'Confirmés', filterField: 'status', filterValue: 'CONFIRME' },
      { id: 'done', label: 'Terminés', filterField: 'status', filterValue: 'TERMINE' },
      { id: 'cancelled', label: 'Annulés', filterField: 'status', filterValue: 'ANNULE' },
    ],
    bulkActions: [{ id: 'delete', label: 'Supprimer', action: 'delete', tone: 'danger' }],
    sections: [
      {
        title: 'Suivi du rendez-vous expert',
        fields: [
          { name: 'requesterName', label: 'Demandeur', kind: 'text', readOnlyOnEdit: true },
          { name: 'requesterEmail', label: 'Email', kind: 'text', readOnlyOnEdit: true },
          { name: 'requesterPhone', label: 'Téléphone', kind: 'text', readOnlyOnEdit: true },
          { name: 'preferredDate', label: 'Date souhaitée', kind: 'text', readOnlyOnEdit: true },
          { name: 'subject', label: 'Objet', kind: 'text', readOnlyOnEdit: true, colSpan: 2 },
          { name: 'notes', label: 'Précisions du demandeur', kind: 'textarea', readOnlyOnEdit: true, colSpan: 2 },
          {
            name: 'status',
            label: 'Statut du rendez-vous',
            kind: 'select',
            options: [
              { value: 'EN_ATTENTE', label: 'En attente' },
              { value: 'CONFIRME', label: 'Confirmé' },
              { value: 'TERMINE', label: 'Terminé' },
              { value: 'ANNULE', label: 'Annulé' },
            ],
          },
        ],
      },
    ],
  },

  subscriptions: {
    columns: [
      { key: 'plan', label: 'Formule', kind: 'title', sortable: true },
      { key: 'userUid', label: 'Utilisateur UID', kind: 'mono' },
      { key: 'provider', label: 'Passerelle', kind: 'badge', sortable: true },
      { key: 'status', label: 'Statut', kind: 'badge', sortable: true },
      { key: 'amount', label: 'Montant', kind: 'mono', sortable: true },
      { key: 'currency', label: 'Devise', kind: 'mono' },
      { key: 'endDate', label: 'Échéance', kind: 'date', sortable: true },
    ],
    tabs: [
      { id: 'all', label: 'Tous' },
      { id: 'active', label: 'Actifs', filterField: 'status', filterValue: 'ACTIVE' },
      { id: 'canceled', label: 'Résiliés', filterField: 'status', filterValue: 'CANCELED' },
    ],
    sections: [],
  },

  payments: {
    columns: [
      { key: 'transactionId', label: 'Transaction', kind: 'mono', sortable: true },
      { key: 'provider', label: 'Passerelle', kind: 'badge', sortable: true },
      { key: 'paymentMethod', label: 'Méthode', kind: 'text' },
      { key: 'amount', label: 'Montant', kind: 'mono', sortable: true },
      { key: 'currency', label: 'Devise', kind: 'mono' },
      { key: 'status', label: 'Statut', kind: 'badge', sortable: true },
      { key: 'createdAt', label: 'Date', kind: 'date', sortable: true },
    ],
    tabs: [
      { id: 'all', label: 'Tous' },
      { id: 'completed', label: 'Complétés', filterField: 'status', filterValue: 'COMPLETED' },
      { id: 'pending', label: 'En attente', filterField: 'status', filterValue: 'PENDING' },
      { id: 'failed', label: 'Échoués', filterField: 'status', filterValue: 'FAILED' },
    ],
    sections: [],
  },

  notifications: {
    columns: [
      { key: 'title', label: 'Titre de la notification', kind: 'title', sortable: true },
      { key: 'category', label: 'Catégorie', kind: 'badge', sortable: true },
      { key: 'userUid', label: 'Audience', kind: 'mono' },
      { key: 'createdAt', label: 'Envoyée le', kind: 'date', sortable: true },
    ],
    bulkActions: [{ id: 'delete', label: 'Supprimer', action: 'delete', tone: 'danger' }],
    sections: [
      {
        title: 'Diffuser une notification aux lecteurs',
        description: 'Laissez le champ destinataire vide pour diffuser à tous les lecteurs de Socialeg.',
        fields: [
          { name: 'title', label: 'Titre', kind: 'text', required: true, colSpan: 2 },
          {
            name: 'category',
            label: 'Catégorie',
            kind: 'select',
            defaultValue: 'ACTUALITE',
            options: [
              { value: 'ACTUALITE', label: 'Actualité juridique' },
              { value: 'ANALYSE', label: 'Nouvelle analyse' },
              { value: 'REVUE', label: 'Nouvelle revue PDF' },
              { value: 'ABONNEMENT', label: 'Abonnement' },
              { value: 'SYSTEME', label: 'Annonce système' },
            ],
          },
          { name: 'linkPath', label: 'Lien interne (ex. /actualites)', kind: 'text', placeholder: '/actualites' },
          { name: 'body', label: 'Message de notification', kind: 'textarea', required: true, colSpan: 2 },
          { name: 'userUid', label: 'UID destinataire (laisser vide = tous)', kind: 'text', colSpan: 2 },
        ],
      },
    ],
  },

  newsletter_subscribers: {
    columns: [
      { key: 'email', label: 'Adresse e-mail', kind: 'title', sortable: true },
      { key: 'status', label: 'Statut', kind: 'badge', sortable: true },
      { key: 'source', label: 'Source', kind: 'mono', sortable: true },
      { key: 'subscribedAt', label: 'Inscrit le', kind: 'date', sortable: true },
    ],
    tabs: [
      { id: 'all', label: 'Tous' },
      { id: 'actif', label: 'Actifs', filterField: 'status', filterValue: 'ACTIF' },
    ],
    bulkActions: [{ id: 'delete', label: 'Supprimer', action: 'delete', tone: 'danger' }],
    sections: [],
  },
};
