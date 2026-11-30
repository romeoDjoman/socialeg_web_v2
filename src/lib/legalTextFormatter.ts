/**
 * Normalisation et découpage sémantique des textes juridiques Socialeg.
 * Transforme les blocs bruts (alinéas, puces « • », énumérations « 1° / a) »,
 * sous-titres et notes de bas de texte « (1) ») en structure lisible sans jamais
 * altérer le fond normatif ni injecter de HTML brut.
 */

export type LegalBlock =
  | { type: 'subheading'; text: string }
  | { type: 'paragraph'; text: string }
  | { type: 'bullet-list'; items: string[] }
  | { type: 'numbered-list'; items: Array<{ marker: string; text: string }> }
  | { type: 'footnotes'; items: Array<{ marker: string; text: string }> };

const BULLET_PREFIX_RE = /^(?:•|▪|◦|‣|[-–—*])\s+(.*)$/;
const DOUBLE_BULLET_NUMBER_RE = /^(?:•|▪|◦|[-–—*])\s+(\d+\s*°\)?|[a-z]\)|[IVXLCDM]+\.)\s+/;
const NUMBERED_ITEM_RE = /^(\d+\s*°\)?|[a-z]\)|[ivxlcdm]+\)|[IVXLCDM]+\.|\d+\.)\s+(.*)$/;
const FOOTNOTE_LINE_RE = /^\((\d{1,2})\)\s+(.*)$/;

/**
 * Nettoie et normalise la mise en forme d'un texte juridique tout en préservant
 * intégralement les mots officiels.
 */
export function normalizeLegalText(raw: string): string {
  if (!raw) return '';

  let text = String(raw)
    .replace(/\r\n?/g, '\n')
    .replace(/\u00A0/g, ' ')
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n[ \t]+/g, '\n')
    .replace(/[ \t]{2,}/g, ' ')
    .trim();

  // Corriger les renvois collés à un point : "Côte d'Ivoire.(3)" -> "Côte d'Ivoire. (3)"
  text = text.replace(/([.!?])\((\d{1,2})\)/g, '$1 ($2)');

  // Découper les puces « • » collées sur une même ligne (ex. "... ci-après : • Item 1 • Item 2")
  text = text.replace(/([:;.»)])\s+•\s+/g, '$1\n• ');
  text = text.replace(/([^\n])\s+•\s+/g, '$1\n• ');

  // Découper les notes de bas de texte collées en fin de bloc :
  // "(1) Extraction... (2) Entreprises... (3) Lire article 2..." ou "... ce qui suit : (1) La Convention..."
  text = text.replace(/([.…;:)])\s+(\(\d{1,2}\)\s+[A-ZÉÈÊÀÂÎÔÙÇ])/g, '$1\n$2');

  // Découper les énumérations « 2° », « 3° » collées après un point-virgule
  text = text.replace(/;\s+(\d+\s*°\)?\s+)/g, ';\n$1');

  // Nettoyer chaque ligne individuellement (supprimer les doubles marqueurs « • 1° » -> « 1° »)
  const cleanedLines = text.split('\n').map((line) => {
    let l = line.trim();
    if (!l) return '';
    if (DOUBLE_BULLET_NUMBER_RE.test(l)) {
      l = l.replace(DOUBLE_BULLET_NUMBER_RE, '$1 ');
    }
    // Supprimer les doubles puces « • - » ou « - • »
    l = l.replace(/^(?:•\s*[-–—*]|[-–—*]\s*•)\s+/, '• ');
    return l;
  });

  // Reconstruire en préservant les sauts de paragraphe sans accumuler plus d'une ligne vide
  return cleanedLines
    .join('\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

/**
 * Normalise un tableau de paragraphes (utilisé pour les articles de codes et lois/décrets).
 */
export function normalizeLegalParagraphArray(paragraphs: string[]): string[] {
  const result: string[] = [];
  for (const para of paragraphs) {
    const normalized = normalizeLegalText(para);
    if (!normalized) continue;
    for (const piece of normalized.split(/\n+/)) {
      const trimmed = piece.trim();
      if (trimmed) result.push(trimmed);
    }
  }
  return result;
}

/**
 * Nettoie récursivement les champs textuels juridiques dans une structure JSON du back-office
 * (versions d'articles/lois, dispositions de conventions collectives, sections de fiches/CMS).
 */
export function normalizeJsonLegalStrings(value: unknown): unknown {
  if (typeof value === 'string') {
    return normalizeLegalText(value);
  }
  if (Array.isArray(value)) {
    // Si c'est un tableau de chaînes pures (ex. content / paragraphs / items)
    if (value.length > 0 && value.every((v) => typeof v === 'string')) {
      return normalizeLegalParagraphArray(value as string[]);
    }
    return value.map((item) => normalizeJsonLegalStrings(item));
  }
  if (value && typeof value === 'object') {
    const record = value as Record<string, unknown>;
    const next: Record<string, unknown> = {};
    const TEXT_KEYS = new Set([
      'content',
      'paragraphs',
      'items',
      'body',
      'summary',
      'motifs',
      'dispositif',
      'editorialSummary',
      'lead',
      'description',
    ]);
    for (const [k, v] of Object.entries(record)) {
      if (TEXT_KEYS.has(k)) {
        next[k] = normalizeJsonLegalStrings(v);
      } else if (Array.isArray(v) || (v && typeof v === 'object')) {
        next[k] = normalizeJsonLegalStrings(v);
      } else {
        next[k] = v;
      }
    }
    return next;
  }
  return value;
}

function isLikelyStandaloneSubheading(line: string, nextLine?: string): boolean {
  const trimmed = line.trim();
  if (!trimmed || trimmed.length > 105) return false;
  if (BULLET_PREFIX_RE.test(trimmed) || FOOTNOTE_LINE_RE.test(trimmed)) return false;

  // Ex. "1°) Apprentissage" ou "2°) Entreprise mère" (titre numéroté court sans phrase complète)
  const numberedHeading = /^\d+\s*°\)\s+[A-ZÉÈÊÀÂÎÔÙÇ]/.test(trimmed);
  if (numberedHeading && !/[.;?!]$/.test(trimmed) && trimmed.length <= 95) {
    return true;
  }

  // Ex. "CHAPITRE I : ...", "SECTION 2 : ...", "TITRE II : ..."
  if (/^(?:TITRE|LIVRE|CHAPITRE|SECTION|SOUS-SECTION|PARAGRAPHE|ANNEXE)\s+[A-Z0-9IVX]+/i.test(trimmed)) {
    return true;
  }

  // Ex. dans une fiche pratique : "Obligation de déclaration" suivi d'une phrase explicative
  if (
    nextLine &&
    /^[A-ZÉÈÊÀÂÎÔÙÇ]/.test(trimmed) &&
    !/[.;,?!:]$/.test(trimmed) &&
    trimmed.length <= 85 &&
    trimmed.split(/\s+/).length <= 12 &&
    nextLine.length > trimmed.length
  ) {
    return true;
  }

  return false;
}

/**
 * Parse un texte juridique (chaîne multi-lignes ou tableau d'alinéas) en blocs typographiques
 * structurés : sous-titres, alinéas, listes à puces, énumérations numérotées et notes.
 */
export function parseLegalBlocks(
  input: string | string[] | null | undefined,
  options?: { detectSubheadings?: boolean }
): LegalBlock[] {
  if (!input) return [];

  const rawLines: string[] = [];
  if (Array.isArray(input)) {
    for (const item of input) {
      const norm = normalizeLegalText(item);
      if (!norm) continue;
      for (const l of norm.split(/\n+/)) {
        const t = l.trim();
        if (t) rawLines.push(t);
      }
    }
  } else {
    const norm = normalizeLegalText(input);
    if (!norm) return [];
    for (const l of norm.split(/\n+/)) {
      const t = l.trim();
      if (t) rawLines.push(t);
    }
  }

  const blocks: LegalBlock[] = [];
  const detectSubheadings = Boolean(options?.detectSubheadings);

  for (let i = 0; i < rawLines.length; i++) {
    const line = rawLines[i];
    const nextLine = rawLines[i + 1];

    // 1. Notes de bas de texte : (1) ..., (2) ..., (3) ...
    const footnoteMatch = line.match(FOOTNOTE_LINE_RE);
    if (footnoteMatch) {
      const item = { marker: `(${footnoteMatch[1]})`, text: footnoteMatch[2].trim() };
      const last = blocks[blocks.length - 1];
      if (last && last.type === 'footnotes') {
        last.items.push(item);
      } else {
        blocks.push({ type: 'footnotes', items: [item] });
      }
      continue;
    }

    // 2. Sous-titres juridiques courts (ex. "1°) Apprentissage" ou intertitres de fiches)
    if (
      (/^\d+\s*°\)\s+[A-ZÉÈÊÀÂÎÔÙÇ]/.test(line) && !/[.;?!]$/.test(line) && line.length <= 95) ||
      /^(?:TITRE|LIVRE|CHAPITRE|SECTION|SOUS-SECTION|ANNEXE)\s+[A-Z0-9IVX]+/i.test(line) ||
      (detectSubheadings && isLikelyStandaloneSubheading(line, nextLine))
    ) {
      blocks.push({ type: 'subheading', text: line });
      continue;
    }

    // 3. Listes à puces : • ..., - ..., – ..., * ...
    const bulletMatch = line.match(BULLET_PREFIX_RE);
    if (bulletMatch) {
      const itemText = bulletMatch[1].trim();
      const last = blocks[blocks.length - 1];
      if (last && last.type === 'bullet-list') {
        last.items.push(itemText);
      } else {
        blocks.push({ type: 'bullet-list', items: [itemText] });
      }
      continue;
    }

    // 4. Énumérations numérotées : 1° ..., 2° ..., a) ..., b) ..., 1. ...
    const numMatch = line.match(NUMBERED_ITEM_RE);
    if (numMatch) {
      const marker = numMatch[1].replace(/\s+/g, '');
      const itemText = numMatch[2].trim();
      // Éviter de prendre une date comme "1er" ou un titre isolé sans texte
      if (itemText) {
        const last = blocks[blocks.length - 1];
        if (last && last.type === 'numbered-list') {
          last.items.push({ marker, text: itemText });
        } else {
          blocks.push({ type: 'numbered-list', items: [{ marker, text: itemText }] });
        }
        continue;
      }
    }

    // 5. Alinéa / paragraphe standard
    blocks.push({ type: 'paragraph', text: line });
  }

  return blocks;
}
