import test from 'node:test';
import assert from 'node:assert/strict';
import { parseRoute, buildHash, navGroupForRoute } from './router.js';

test('router parses canonical paths, detail routes, aliases and query strings', () => {
  assert.deepEqual(parseRoute(''), { name: 'home', params: {}, query: {} });
  assert.deepEqual(parseRoute('#/'), { name: 'home', params: {}, query: {} });
  assert.deepEqual(parseRoute('#/explore?pathway=science'), {
    name: 'explore',
    params: {},
    query: { pathway: 'science' }
  });
  assert.deepEqual(parseRoute('#/careers/software'), {
    name: 'detail',
    params: { id: 'software' },
    query: {}
  });
  assert.deepEqual(parseRoute('#/courses/bca'), {
    name: 'course-detail',
    params: { id: 'bca' },
    query: {}
  });
  assert.deepEqual(parseRoute('#/scholarships/mahadbt'), {
    name: 'scholarship-detail',
    params: { id: 'mahadbt' },
    query: {}
  });
  assert.deepEqual(parseRoute('#/exams/neet-ug'), {
    name: 'exam-detail',
    params: { id: 'neet-ug' },
    query: {}
  });
  assert.deepEqual(parseRoute('#/colleges'), { name: 'colleges', params: {}, query: {} });
  assert.deepEqual(parseRoute('#/admin'), { name: 'admin', params: {}, query: {} });
  assert.deepEqual(parseRoute('#/upsc'), { name: 'upsc', params: {}, query: {} });
  assert.deepEqual(parseRoute('#/civil-services'), { name: 'upsc', params: {}, query: {} });
  assert.deepEqual(parseRoute('#/unknown-page'), { name: 'home', params: {}, query: {} });
});

test('router builds canonical hashes and maps nav groups', () => {
  assert.equal(buildHash('home'), '#/');
  assert.equal(buildHash('detail', { id: 'uiux' }), '#/careers/uiux');
  assert.equal(buildHash('course-detail', { id: 'bca' }), '#/courses/bca');
  assert.equal(buildHash('scholarship-detail', { id: 'mahadbt' }), '#/scholarships/mahadbt');
  assert.equal(buildHash('exam-detail', { id: 'neet-ug' }), '#/exams/neet-ug');
  assert.equal(buildHash('upsc'), '#/upsc');
  assert.equal(buildHash('search', {}, { q: 'NEET', empty: '' }), '#/search?q=NEET');
  assert.equal(navGroupForRoute('course-detail'), 'explore');
  assert.equal(navGroupForRoute('colleges'), 'explore');
  assert.equal(navGroupForRoute('scholarship-detail'), 'funding');
  assert.equal(navGroupForRoute('exam-detail'), 'funding');
});
