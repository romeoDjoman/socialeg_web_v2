import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ADMIN_RESOURCES,
  applyTableQuery,
  canAccessResource,
  canDeleteResource,
  canWriteResource,
  exportRowsToCsv,
  sanitizeHttpUrl,
  slugifyFrench,
} from './adminEngine';

test('admin resource registry covers all Socialeg resources including governance and community', () => {
  const keys = new Set(ADMIN_RESOURCES.map((r) => r.key));
  const required = [
    'dashboard',
    'legal_codes',
    'code_articles',
    'legal_documents',
    'court_decisions',
    'collective_agreements',
    'international_instruments',
    'topic_dossiers',
    'news_articles',
    'practical_resources',
    'glossary_entries',
    'official_sources',
    'error_reports',
    'contact_messages',
    'user_alerts',
    'user_bookmarks',
    'user_collections',
    'users',
    'audit_logs',
    'site_settings',
  ];
  for (const k of required) {
    assert.equal(keys.has(k as never), true, `Missing resource ${k}`);
  }
});

test('RBAC permission matrix enforces least privilege across roles', () => {
  assert.equal(canAccessResource('UTILISATEUR', 'dashboard'), false);
  assert.equal(canAccessResource('CONTRIBUTEUR', 'legal_documents'), true);
  assert.equal(canAccessResource('CONTRIBUTEUR', 'users'), false);
  assert.equal(canWriteResource('ADMIN_DOCUMENTAIRE', 'users'), false);
  assert.equal(canWriteResource('SUPER_ADMIN', 'users'), true);
  assert.equal(canDeleteResource('EDITEUR_JURIDIQUE', 'legal_documents'), false);
  assert.equal(canDeleteResource('ADMIN_DOCUMENTAIRE', 'legal_documents'), true);
  assert.equal(canDeleteResource('SUPER_ADMIN', 'audit_logs'), false);
});

test('applyTableQuery filters, searches, sorts and paginates deterministically', () => {
  const rows = [
    { id: '1', title: 'Code du travail', status: 'EN_VIGUEUR', sortOrder: 2 },
    { id: '2', title: 'Code de prévoyance sociale', status: 'EN_VIGUEUR', sortOrder: 1 },
    { id: '3', title: 'Arrêté CSST', status: 'STATUT_A_VERIFIER', sortOrder: 3 },
  ];

  const filtered = applyTableQuery(rows, {
    search: 'code',
    searchableFields: ['title'],
    filters: { status: 'EN_VIGUEUR' },
    sortField: 'sortOrder',
    sortDir: 'asc',
    page: 1,
    pageSize: 1,
  });

  assert.equal(filtered.total, 2);
  assert.equal(filtered.totalPages, 2);
  assert.equal(filtered.items[0].id, '2');
});

test('sanitizeHttpUrl rejects javascript and data schemes while keeping https URLs', () => {
  assert.equal(sanitizeHttpUrl('https://www.cnps.ci/docs'), 'https://www.cnps.ci/docs');
  assert.equal(sanitizeHttpUrl('http://example.ci'), 'http://example.ci/');
  assert.equal(sanitizeHttpUrl('javascript:alert(1)'), '');
  assert.equal(sanitizeHttpUrl('data:text/html,<script>alert(1)</script>'), '');
  assert.equal(sanitizeHttpUrl('not-a-url'), '');
});

test('slugifyFrench normalizes accents and punctuation', () => {
  assert.equal(
    slugifyFrench('Décret n° 2022-988 — Revalorisation du SMIG !'),
    'decret-n-2022-988-revalorisation-du-smig'
  );
});

test('exportRowsToCsv escapes quotes and neutralizes formula injection', () => {
  const csv = exportRowsToCsv(
    [{ ref: '=CMD|calc', title: 'Loi "2015-532", Côte d’Ivoire' }],
    [
      { key: 'ref', label: 'Référence' },
      { key: 'title', label: 'Intitulé' },
    ]
  );
  assert.match(csv, /^Référence,Intitulé\r\n'=CMD\|calc,"Loi ""2015-532"", Côte d’Ivoire"$/);
});
