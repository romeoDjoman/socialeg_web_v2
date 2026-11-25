export interface DiffSegment {
  type: 'unchanged' | 'added' | 'removed';
  text: string;
}

export interface VersionedItem {
  id: string;
  validFrom: string; // YYYY-MM-DD
  validTo?: string; // YYYY-MM-DD
}

/**
 * Resolves which legal version was applicable on a given ISO date (YYYY-MM-DD).
 * Returns null if the date precedes the earliest recorded version.
 */
export function resolveVersionAtDate<T extends VersionedItem>(versions: T[], isoDate: string): T | null {
  if (!versions.length) return null;
  if (!isoDate) return versions[0];

  const sorted = [...versions].sort((a, b) => b.validFrom.localeCompare(a.validFrom));

  for (const v of sorted) {
    const startsBeforeOrOn = v.validFrom <= isoDate;
    const endsAfterOrOpen = !v.validTo || v.validTo >= isoDate;
    if (startsBeforeOrOn && endsAfterOrOpen) {
      return v;
    }
  }

  return null;
}

/**
 * Word-level LCS diff between an older version and a newer version of a legal text.
 */
export function computeWordDiff(oldText: string, newText: string): DiffSegment[] {
  const oldTokens = oldText.trim() ? oldText.trim().split(/\s+/) : [];
  const newTokens = newText.trim() ? newText.trim().split(/\s+/) : [];

  const m = oldTokens.length;
  const n = newTokens.length;

  const dp: number[][] = Array.from({ length: m + 1 }, () => new Array<number>(n + 1).fill(0));

  for (let i = m - 1; i >= 0; i--) {
    for (let j = n - 1; j >= 0; j--) {
      if (oldTokens[i] === newTokens[j]) {
        dp[i][j] = dp[i + 1][j + 1] + 1;
      } else {
        dp[i][j] = Math.max(dp[i + 1][j], dp[i][j + 1]);
      }
    }
  }

  const rawSegments: DiffSegment[] = [];
  let i = 0;
  let j = 0;

  while (i < m && j < n) {
    if (oldTokens[i] === newTokens[j]) {
      rawSegments.push({ type: 'unchanged', text: oldTokens[i] });
      i++;
      j++;
    } else if (dp[i + 1][j] >= dp[i][j + 1]) {
      rawSegments.push({ type: 'removed', text: oldTokens[i] });
      i++;
    } else {
      rawSegments.push({ type: 'added', text: newTokens[j] });
      j++;
    }
  }

  while (i < m) {
    rawSegments.push({ type: 'removed', text: oldTokens[i++] });
  }
  while (j < n) {
    rawSegments.push({ type: 'added', text: newTokens[j++] });
  }

  // Merge adjacent segments of the same type
  const merged: DiffSegment[] = [];
  for (const seg of rawSegments) {
    const prev = merged[merged.length - 1];
    if (prev && prev.type === seg.type) {
      prev.text = `${prev.text} ${seg.text}`;
    } else {
      merged.push({ ...seg });
    }
  }

  return merged;
}

export function formatLegalCitation(params: {
  codeOrTextTitle: string;
  articleNumber?: string;
  reference: string;
  versionDate?: string;
  url?: string;
}): string {
  const parts: string[] = ['République de Côte d’Ivoire'];
  parts.push(params.codeOrTextTitle);
  if (params.articleNumber) {
    parts.push(params.articleNumber);
  }
  parts.push(`(${params.reference})`);
  if (params.versionDate) {
    parts.push(`version applicable au ${formatFrenchDate(params.versionDate)}`);
  }
  const base = parts.join(', ');
  return params.url ? `${base} — Source documentaire Socialeg : ${params.url}` : `${base} — Source documentaire Socialeg`;
}

const FRENCH_MONTHS = [
  'janvier',
  'février',
  'mars',
  'avril',
  'mai',
  'juin',
  'juillet',
  'août',
  'septembre',
  'octobre',
  'novembre',
  'décembre',
];

export function formatFrenchDate(isoDate?: string): string {
  if (!isoDate) return 'Non précisée';
  const match = isoDate.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (!match) return isoDate;
  const year = Number(match[1]);
  const monthIdx = Number(match[2]) - 1;
  const day = Number(match[3]);
  if (monthIdx < 0 || monthIdx > 11) return isoDate;
  const dayStr = day === 1 ? '1er' : String(day);
  return `${dayStr} ${FRENCH_MONTHS[monthIdx]} ${year}`;
}
