import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildRecommendations,
  evaluateScholarshipEligibility,
  computeEvalMetrics
} from './recommend.js';
import { SCHOLARSHIPS_RICH } from '../data/catalog.js';
import { ALL_CAREERS } from '../data/careers/index.js';
import { questions } from '../data.js';

test('recommendations without profile signals are clearly marked non-personalized', () => {
  const recs = buildRecommendations({});
  assert.equal(recs.isPersonalized, false);
  assert.equal(recs.careers.length, ALL_CAREERS.length);
  assert.ok(recs.courses.length > 0);
  assert.ok(recs.scholarships.length === 6);
  assert.equal(recs.colleges.length, 0);
});

test('recommendations are deterministic and respond to feedback', () => {
  const answers = Object.fromEntries(questions.map(([d], i) => [i, d === 'tech' ? 3 : 0]));
  const profile = { answers, completed: true, subjects: ['computer', 'math'], mode: 'digital', grade: '12' };
  const r1 = buildRecommendations(profile, {});
  const r2 = buildRecommendations(profile, {});
  assert.deepEqual(
    r1.careers.map((x) => x.id),
    r2.careers.map((x) => x.id)
  );
  assert.equal(r1.isPersonalized, true);
  assert.equal(r1.careers[0].item.domain, 'tech');

  const topId = r1.careers[0].id;
  const rHidden = buildRecommendations(profile, { ['career:' + topId]: 'not_interested' });
  assert.ok(!rHidden.careers.some((x) => x.id === topId));
});

test('scholarship eligibility never claims eligible without verified criteria', () => {
  const maha = SCHOLARSHIPS_RICH.find((s) => s.id === 'mahadbt');
  const pragati = SCHOLARSHIPS_RICH.find((s) => s.id === 'aicte-pragati');

  const e1 = evaluateScholarshipEligibility(maha, { grade: '12', stateCode: 'MH' });
  assert.equal(e1.status, 'check_required');
  assert.ok(e1.missingInputs.includes('official_verification'));

  const e2 = evaluateScholarshipEligibility(maha, { grade: '12', stateCode: 'OTHER' });
  assert.equal(e2.status, 'unlikely');

  const e3 = evaluateScholarshipEligibility(pragati, { grade: '12', gender: 'male' });
  assert.equal(e3.status, 'unlikely');
});

test('evaluation metrics compute CTR and save rate from real events only', () => {
  assert.equal(computeEvalMetrics([]).ctr, null);
  const m = computeEvalMetrics([
    { entityType: 'career', eventType: 'impression' },
    { entityType: 'career', eventType: 'impression' },
    { entityType: 'career', eventType: 'click' },
    { entityType: 'career', eventType: 'save' },
    { entityType: 'career', eventType: 'interested' }
  ]);
  assert.equal(m.ctr, 0.5);
  assert.equal(m.saveRate, 1);
  assert.equal(m.interested, 1);
});

test('old class preferences never affect recommendations or eligibility anymore', () => {
  const a = buildRecommendations({subjects:['society'],grade:'7'});
  const b = buildRecommendations({subjects:['society'],grade:'12'});
  assert.deepEqual(a,b);
  assert.ok(a.careers.some(x=>x.item.family==='defence'));
  assert.ok(a.scholarships.every(x=>x.eligibility.status !== 'eligible'));
});
