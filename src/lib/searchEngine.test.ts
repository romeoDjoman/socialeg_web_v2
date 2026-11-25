import test from 'node:test';
import assert from 'node:assert/strict';
import { LEGAL_CODES } from '../data/codesData';
import { LEGAL_DOCUMENTS } from '../data/legislationData';
import { COLLECTIVE_AGREEMENTS, COURT_DECISIONS, INTERNATIONAL_INSTRUMENTS } from '../data/collectiveAndIntlData';
import { NEWS_ARTICLES, PRACTICAL_RESOURCES, TOPIC_DOSSIERS } from '../data/topicsAndResourcesData';
import { normalizeText, searchLegalCorpus } from './searchEngine';

const fullCorpus = {
  codes: LEGAL_CODES,
  documents: LEGAL_DOCUMENTS,
  decisions: COURT_DECISIONS,
  agreements: COLLECTIVE_AGREEMENTS,
  instruments: INTERNATIONAL_INSTRUMENTS,
  topics: TOPIC_DOSSIERS,
  news: NEWS_ARTICLES,
  resources: PRACTICAL_RESOURCES,
};

test('normalizeText removes French accents and normalizes apostrophes', () => {
  assert.equal(normalizeText('Congé de maternité — l’accouchement'), 'conge de maternite — l accouchement');
});

test('exact article number lookup prioritizes the exact article at top of results', () => {
  const results = searchLegalCorpus(fullCorpus, { q: 'Article 15.4' });
  assert.ok(results.length > 0);
  assert.equal(results[0].id, 'article:ct-art-15-4');
  assert.equal(results[0].isExactRefMatch, true);
});

test('accent-insensitive search matches licenciement économique', () => {
  const results = searchLegalCorpus(fullCorpus, { q: 'licenciement economique' });
  assert.ok(results.length > 0);
  assert.ok(results.some((r) => r.id === 'article:ct-art-18-9' || r.path.includes('licenciement-motif-economique')));
});

test('synonym expansion links SMIG to salaire minimum and Décret 2022-988', () => {
  const results = searchLegalCorpus(fullCorpus, { q: 'SMIG' });
  assert.ok(results.some((r) => r.id === 'doc:doc-decret-2022-988'));
  assert.ok(results.some((r) => r.id === 'article:ct-art-31-8'));
});

test('faceted filters restrict by document category and legal domain', () => {
  const results = searchLegalCorpus(fullCorpus, {
    q: 'retraite',
    domain: 'PREVOYANCE_SOCIALE',
    type: 'CODE',
  });
  assert.ok(results.length > 0);
  for (const r of results) {
    assert.equal(r.domain, 'PREVOYANCE_SOCIALE');
    assert.equal(r.type, 'CODE');
  }
});

test('exact quoted phrase enforces strict phrase presence', () => {
  const results = searchLegalCorpus(fullCorpus, { q: '"quarante-huit heures"' });
  assert.ok(results.some((r) => r.id === 'article:cps-art-72'));
});
