import test from 'node:test';
import assert from 'node:assert/strict';
import { parseRoute, buildHash, navGroupForRoute } from './router.js';

test('router parses canonical paths, aliases, params and query strings', () => {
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
  assert.deepEqual(parseRoute('#/journey'), { name: 'plan', params: {}, query: {} });
  assert.deepEqual(parseRoute('#/opportunities'), { name: 'funding', params: {}, query: {} });
  assert.deepEqual(parseRoute('#/pulse?field=tech'), {
    name: 'news',
    params: {},
    query: { field: 'tech' }
  });
  assert.deepEqual(parseRoute('#/unknown-page'), { name: 'home', params: {}, query: {} });
});

test('router builds canonical hashes and maps nav groups', () => {
  assert.equal(buildHash('home'), '#/');
  assert.equal(buildHash('detail', { id: 'uiux' }), '#/careers/uiux');
  assert.equal(buildHash('search', {}, { q: 'NEET', empty: '' }), '#/search?q=NEET');
  assert.equal(navGroupForRoute('detail'), 'explore');
  assert.equal(navGroupForRoute('quiz'), 'discover');
  assert.equal(navGroupForRoute('exams'), 'funding');
  assert.equal(navGroupForRoute('news'), 'news');
});
