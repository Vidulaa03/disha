import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ONBOARDING_STEPS,
  LANGUAGE_OPTIONS,
  GRADE_OPTIONS,
  SAMPLE_CAREER_IDS,
  MORE_FEATURES,
  ONBOARDING_COPY
} from './onboarding.js';
import { CAREER_BY_ID } from './careers/index.js';

test('onboarding steps cover core flow with valid trilingual labels', () => {
  assert.ok(ONBOARDING_STEPS.length >= 10 && ONBOARDING_STEPS.length <= 14);
  for (const s of ONBOARDING_STEPS) {
    assert.equal(s.label.split('|').length, 3, `missing EN/HI/MR label for ${s.id}`);
  }
  assert.deepEqual(LANGUAGE_OPTIONS.map((l) => l.code), ['en', 'hi', 'mr']);
  assert.deepEqual(GRADE_OPTIONS.map((g) => g.value), ['7', '8', '9', '10', '11', '12']);
});

test('onboarding sample careers and copy resolve cleanly', () => {
  for (const id of SAMPLE_CAREER_IDS) {
    assert.ok(CAREER_BY_ID[id], `sample career missing: ${id}`);
  }
  for (const feat of MORE_FEATURES) {
    assert.equal(feat.title.split('|').length, 3);
    assert.equal(feat.desc.split('|').length, 3);
  }
  for (const [k, v] of Object.entries(ONBOARDING_COPY)) {
    if (k === 'searchDemoQuery') continue;
    assert.equal(v.split('|').length, 3, `missing translation in ${k}`);
  }
});
