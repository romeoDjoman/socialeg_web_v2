import test from 'node:test';
import assert from 'node:assert/strict';
import { computeWordDiff, formatFrenchDate, formatLegalCitation, resolveVersionAtDate } from './versionDiff';

test('resolveVersionAtDate selects the exact historical version applicable at a given date', () => {
  const versions = [
    { id: 'v2023', validFrom: '2023-01-01' },
    { id: 'v2015', validFrom: '2015-09-14', validTo: '2022-12-31' },
    { id: 'v1995', validFrom: '1995-02-23', validTo: '2015-09-13' },
  ];

  assert.equal(resolveVersionAtDate(versions, '2025-05-01')?.id, 'v2023');
  assert.equal(resolveVersionAtDate(versions, '2018-06-15')?.id, 'v2015');
  assert.equal(resolveVersionAtDate(versions, '2005-01-10')?.id, 'v1995');
  assert.equal(resolveVersionAtDate(versions, '1980-01-01'), null);
});

test('computeWordDiff accurately detects added, removed, and unchanged segments', () => {
  const oldStr = 'Le SMIG est fixé à soixante mille francs CFA par mois.';
  const newStr = 'Le SMIG est fixé à soixante-quinze mille francs CFA par mois.';
  const diff = computeWordDiff(oldStr, newStr);

  assert.ok(diff.some((s) => s.type === 'removed' && s.text.includes('soixante')));
  assert.ok(diff.some((s) => s.type === 'added' && s.text.includes('soixante-quinze')));
  assert.ok(diff.some((s) => s.type === 'unchanged' && s.text.includes('Le SMIG est fixé à')));
});

test('formatFrenchDate formats ISO dates cleanly in French including 1er', () => {
  assert.equal(formatFrenchDate('2023-01-01'), '1er janvier 2023');
  assert.equal(formatFrenchDate('2015-07-20'), '20 juillet 2015');
});

test('formatLegalCitation formats formal Ivorian citation string', () => {
  const citation = formatLegalCitation({
    codeOrTextTitle: 'Code du travail',
    articleNumber: 'Article 18.9',
    reference: 'Loi n° 2015-532 du 20 juillet 2015',
    versionDate: '2026-10-18',
    url: 'https://socialeg.ci/codes/code-du-travail/articles/ct-art-18-9',
  });
  assert.ok(citation.includes('République de Côte d’Ivoire'));
  assert.ok(citation.includes('Article 18.9'));
  assert.ok(citation.includes('18 octobre 2026'));
});
