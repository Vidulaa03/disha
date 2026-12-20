import test from 'node:test';
import assert from 'node:assert/strict';
import { careers as legacyCareers } from '../../data.js';
import { ALL_CAREERS, CAREER_FAMILIES, CAREER_BY_ID, getInterdisciplinaryCareers } from './index.js';

test('all 15 career families are populated with unique IDs and required fields', () => {
  assert.equal(CAREER_FAMILIES.length, 15);
  assert.ok(ALL_CAREERS.length >= 200, `expected >= 200 careers, got ${ALL_CAREERS.length}`);

  const ids = new Set();
  for (const c of ALL_CAREERS) {
    assert.ok(!ids.has(c.id), `duplicate career id: ${c.id}`);
    ids.add(c.id);
    assert.ok(c.title && c.description && c.whatTheyDo);
    assert.ok(c.responsibilities.length >= 1);
    assert.ok(c.subjects.length >= 1);
    assert.ok(c.ugDegrees.length >= 1);
    assert.ok(c.references.length >= 1);
    assert.equal(c.salaryNote, null, 'never invent salaries');
  }

  for (const fam of CAREER_FAMILIES) {
    assert.ok(ALL_CAREERS.some((c) => c.family === fam.id), `family empty: ${fam.id}`);
  }
});

test('all 18 legacy Disha career IDs remain intact', () => {
  for (const old of legacyCareers) {
    assert.ok(CAREER_BY_ID[old.id], `missing legacy id: ${old.id}`);
  }
});

test('interdisciplinary discovery finds biology + computer and math + society roles', () => {
  const bioTech = getInterdisciplinaryCareers(['biology', 'computer']).map((x) => x.career.id);
  assert.ok(bioTech.includes('computational-biologist'));
  assert.ok(bioTech.includes('bioinformatician'));
  assert.ok(bioTech.includes('health-informatics'));

  const mathPsych = getInterdisciplinaryCareers(['math', 'society']).map((x) => x.career.id);
  assert.ok(mathPsych.includes('behavioural-scientist'));
  assert.ok(mathPsych.includes('ux-researcher'));
});
