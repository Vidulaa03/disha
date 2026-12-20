import { JSDOM } from 'jsdom';
import fs from 'node:fs';
import assert from 'node:assert/strict';

const dom = new JSDOM('<!doctype html><div id="root"></div>', {
  url: 'https://disha.local/',
  runScripts: 'outside-only',
  pretendToBeVisual: true
});
const w = dom.window;
const d = w.document;
w.scrollTo = () => {};
w.confirm = () => true;

const js = fs.readdirSync('dist/assets').find((f) => f.endsWith('.js'));
const tick = () => new Promise((r) => setTimeout(r, 35));
const click = async (e) => {
  assert.ok(e, 'button found');
  e.click();
  await tick();
};
const nav = async (name) =>
  click([...d.querySelectorAll('.sidebar .nav-link')].find((b) => b.textContent.includes(name)));
const tab = async (name) =>
  click([...d.querySelectorAll('.hub-tabs button')].find((b) => b.textContent.includes(name)));
const contains = (s) => assert.ok(d.body.textContent.includes(s), 'expected ' + s);

w.fetch = async () => ({
  ok: true,
  json: async () => ({
    fetchedAt: '2026-12-20T10:00:00Z',
    items: [
      {
        title: 'Example test headline',
        source: 'Test publisher',
        date: '2026-12-19T09:00:00Z',
        link: 'https://example.org/article'
      }
    ]
  })
});

w.eval(
  fs
    .readFileSync('dist/assets/' + js, 'utf8')
    .replaceAll('import.meta.url', JSON.stringify('https://disha.local/assets/' + js))
);
await tick();

contains('Find a path that feels like you.');
contains('Your pace. Your path.');

await nav('Explore');
assert.equal(w.location.hash, '#/explore');
await click(d.querySelector('.save-button'));
await nav('Shortlist');
assert.equal(w.location.hash, '#/shortlist');
contains('Software Developer');
assert.deepEqual(JSON.parse(w.localStorage.getItem('disha-saved')), ['software']);

await nav('Discover yourself');
assert.equal(w.location.hash, '#/discover');
await tab('Assessment');
assert.equal(w.location.hash, '#/assessment');
await click(d.querySelector('.quiz-intro .primary'));
for (let i = 0; i < 20; i++) {
  await click(d.querySelectorAll('.choice')[i < 12 ? (i % 6 === 0 ? 3 : 0) : 0]);
  await click(d.querySelector('.quiz-controls .primary'));
}
contains('YOUR INTEREST PROFILE');
contains('Technology');
assert.equal(JSON.parse(w.localStorage.getItem('disha-assessment-complete')), true);

await nav('Opportunities');
assert.equal(w.location.hash, '#/opportunities');
contains('₹30,000');
await tab('Entrance guide');
assert.equal(w.location.hash, '#/exams');
contains('JEE Main');

await nav('My journey');
assert.equal(w.location.hash, '#/journey');
await click(d.querySelector('.task input'));
contains('1/15 tasks completed');

const select = d.querySelector('.lang-label select');
select.value = 'mr';
select.dispatchEvent(new w.Event('change', { bubbles: true }));
await tick();
contains('तुमची 30 दिवसांची योजना');
select.value = 'hi';
select.dispatchEvent(new w.Event('change', { bubbles: true }));
await tick();
contains('आपकी 30-दिन की योजना');
select.value = 'en';
select.dispatchEvent(new w.Event('change', { bubbles: true }));
await tick();

await nav('Discover yourself');
await tab('Myth or fact');
await click(d.querySelector('.myth-buttons .myth'));
contains('Correct!');

await nav('Explore');
await tab('Skills');
contains('Computer basics');

await nav('Discover yourself');
await tab('Recommendations');
await click([...d.querySelectorAll('.subject')].find((e) => e.textContent.includes('Computers')));
contains('Software Developer');
assert.ok(JSON.parse(w.localStorage.getItem('disha-subjects')).includes('computer'));

await nav('Explore');
await tab('Roadmaps');
await click(d.querySelector('.roadmap-card'));
assert.ok(w.location.hash.startsWith('#/careers/'));
contains('Your interactive roadmap');
await click(d.querySelector('.milestone-check input'));
assert.deepEqual(JSON.parse(w.localStorage.getItem('disha-road-progress')).software, [0]);

await click(d.querySelector('.global-search-trigger'));
assert.equal(w.location.hash, '#/search');
await click([...d.querySelectorAll('.pills button')].find((x) => x.textContent === 'NEET'));
contains('NEET-UG');
assert.ok(d.querySelectorAll('.search-result').length);
// Ensure 0-count filter pills are hidden
assert.ok([...d.querySelectorAll('.pills button')].every((b) => !b.textContent.trim().endsWith(' 0')));

await nav('Career Pulse');
await tick();
assert.equal(w.location.hash, '#/pulse');
contains('Example test headline');
contains('Test publisher');
assert.ok(d.querySelector('.news-card a').href.includes('example.org'));

console.log(
  'Phase 1 smoke test passed: hash routing, 6-pillar IA, sidebar note, shortlist, 20-question quiz, calculator, journey planner, language switching, myth game, entrance, skills, matching, roadmap progress, search (no 0-count pills), and mocked Career Pulse headlines.'
);
w.close();
