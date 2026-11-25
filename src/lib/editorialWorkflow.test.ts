import test from 'node:test';
import assert from 'node:assert/strict';
import { canTransitionWorkflow, detectPotentialDuplicates } from './editorialWorkflow';

test('blocks direct publication of imported OCR/raw document without verification', () => {
  const result = canTransitionWorkflow('IMPORTE', 'PUBLIE', 'SUPER_ADMIN');
  assert.equal(result.allowed, false);
  assert.ok(result.reason?.includes('vérification'));
});

test('enforces RBAC: Editeur cannot validate, Juriste validateur can validate but cannot publish, Admin can publish', () => {
  assert.equal(canTransitionWorkflow('EN_VERIFICATION', 'VALIDE', 'EDITEUR_JURIDIQUE').allowed, false);
  assert.equal(canTransitionWorkflow('EN_VERIFICATION', 'VALIDE', 'JURISTE_VALIDATEUR').allowed, true);
  assert.equal(canTransitionWorkflow('VALIDE', 'PUBLIE', 'JURISTE_VALIDATEUR').allowed, false);
  assert.equal(canTransitionWorkflow('VALIDE', 'PUBLIE', 'ADMIN_DOCUMENTAIRE').allowed, true);
});

test('detectPotentialDuplicates identifies identical or overlapping legal references', () => {
  const existing = [
    { id: '1', title: 'Décret portant revalorisation du SMIG', reference: 'Décret n° 2022-988' },
  ];
  const dupes = detectPotentialDuplicates(
    { title: 'Revalorisation SMIG 2023', reference: 'Decret n° 2022-988' },
    existing
  );
  assert.equal(dupes.length, 1);
  assert.equal(dupes[0].id, '1');
});
