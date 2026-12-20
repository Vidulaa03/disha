import test from 'node:test';
import assert from 'node:assert/strict';
import { searchUnified, searchGrouped } from './search.js';
import { analyzeQuery, getAutocompleteSuggestions } from './queryIntent.js';

test('unified search finds specialized emerging careers, courses, scholarships, exams, skills and resources', () => {
  assert.ok(searchUnified('AI product manager').some((r) => r.id === 'ai-pm'));
  assert.ok(searchUnified('computational biologist').some((r) => r.id === 'computational-biologist'));
  assert.ok(searchUnified('digital forensics').some((r) => r.id === 'digital-forensics'));
  assert.ok(searchUnified('climate risk').some((r) => r.id === 'climate-risk'));
  assert.ok(searchUnified('sports data analyst').some((r) => r.id === 'sports-data'));
  assert.ok(searchUnified('BCA').some((r) => r.type === 'course' && r.target === 'course-detail'));
  assert.ok(searchUnified('MahaDBT').some((r) => r.type === 'scholarship' && r.target === 'scholarship-detail'));
  assert.ok(searchUnified('NEET').some((r) => r.type === 'exam' && r.target === 'exam-detail'));
  assert.ok(searchUnified('DIKSHA').some((r) => r.type === 'resource'));
  assert.ok(searchUnified('छात्रवृत्ति', 'hi').some((r) => r.type === 'scholarship'));
  assert.equal(searchUnified('zzzzzz').length, 0);
});

test('typo tolerance and synonyms retrieve relevant careers', () => {
  assert.ok(searchUnified('cyberscurity').some((r) => r.id === 'cyber'));
  assert.ok(searchUnified('coding').some((r) => r.id === 'software'));
  assert.ok(searchUnified('ux').some((r) => r.id === 'uiux' || r.id === 'ux-researcher'));
});

test('natural-language intent detects subject combos and commerce pathways', () => {
  const nl = analyzeQuery('What careers can I pursue with biology and mathematics?');
  assert.ok(nl.detectedSubjects.includes('biology'));
  assert.ok(nl.detectedSubjects.includes('math'));
  assert.ok(nl.intentLabel.includes('interdisciplinary'));

  const grouped = searchGrouped('careers combining biology and technology');
  assert.ok(grouped.groups.career?.some((r) => r.id === 'computational-biologist' || r.id === 'bioinformatician'));
  assert.ok(grouped.related.length > 0);
});

test('autocomplete returns career & natural-language suggestions', () => {
  const ac = getAutocompleteSuggestions('quant');
  assert.ok(ac.some((s) => s.label.toLowerCase().includes('quantitative')));
});

test('unified search respects type and pathway filters', () => {
  const onlyExams = searchUnified('NEET', 'en', { type: 'exam' });
  assert.ok(onlyExams.length === 1 && onlyExams[0].id === 'neet-ug');

  const vocationalCourses = searchUnified('diploma', 'en', { type: 'course', pathway: 'vocational' });
  assert.ok(vocationalCourses.some((r) => r.id === 'iti-diploma'));
});
