import test from 'node:test';
import assert from 'node:assert/strict';
import {
  UPSC_EXAM_STAGES,
  UPSC_SERVICES,
  UPSC_FAQS,
  UPSC_SCENARIOS,
  evaluateCivilServicesInterest
} from './upscGuide.js';

test('UPSC guide contains the three ordered stages and key services', () => {
  assert.deepEqual(UPSC_EXAM_STAGES.map((stage) => stage.id), ['prelims', 'mains', 'interview']);
  assert.ok(UPSC_SERVICES.some((service) => service.code === 'IAS'));
  assert.ok(UPSC_SERVICES.some((service) => service.code === 'IPS'));
  assert.ok(UPSC_SERVICES.some((service) => service.code === 'IFS'));
  assert.ok(UPSC_SERVICES.some((service) => service.code === 'IRS'));
});

test('UPSC FAQ and scenario datasets are complete', () => {
  assert.equal(UPSC_FAQS.length, 18);
  assert.equal(UPSC_SCENARIOS.length, 5);
});

test('UPSC interest feedback is exploratory and never predictive', () => {
  assert.equal(evaluateCivilServicesInterest({}).count, 0);
  const result = evaluateCivilServicesInterest({ 'help-society': true, 'gov-world': true, leadership: true });
  assert.equal(result.count, 3);
  assert.ok(!result.message.toLowerCase().includes('eligible'));
});
