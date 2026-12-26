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
// jsdom does not implement the native modal dialog API; emulate modal state.
w.HTMLDialogElement.prototype.showModal ||= function(){ this.setAttribute('open',''); };
w.HTMLDialogElement.prototype.close ||= function(){ this.removeAttribute('open'); };

const js = fs.readdirSync('dist/assets').find((f) => f.endsWith('.js'));
const tick = () => new Promise((r) => setTimeout(r, 40));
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

w.fetch = async (url) => {
  const u = String(url || '');
  if (u.includes('/api/pipeline/status')) {
    return {
      ok: true,
      json: async () => ({
        generatedAt: '2026-12-20T10:00:00Z',
        persistence: 'memory_snapshot',
        summary: { totalProviders: 14, readyOrLive: 2, awaitingSetup: 12, failed: 0, salaryRecordsCached: 0, salaryDiscrepancies: 0 },
        providers: [
          {
            providerId: 'news-google-rss',
            name: 'Google News RSS Search',
            category: 'news',
            country: 'IN',
            accessMode: 'live_rss',
            reliabilityTier: 'tier3_reputable',
            schedule: 'Every 6 hours',
            status: 'idle_ready',
            freshnessState: 'awaiting_verification',
            lastAttemptedAt: null,
            lastSucceededAt: null,
            recordsRetrieved: 0,
            recordsProcessed: 0,
            recordsRejected: 0
          }
        ],
        recentRuns: []
      })
    };
  }
  if (u.includes('/api/salaries')) {
    return {
      ok: true,
      json: async () => ({
        careerId: 'software',
        country: 'IN',
        available: false,
        records: [],
        note: 'Salary information currently unavailable'
      })
    };
  }
  if (u.includes('/api/discover')) {
    return {
      ok: true,
      json: async () => ({
        query: 'test',
        provider: 'public_fallback',
        webConfigured: false,
        retrievedAt: '2026-12-20T10:00:00Z',
        items: [
          {
            title: 'Computational biology overview',
            snippet: 'External reference snippet explaining the interdisciplinary field.',
            url: 'https://en.wikipedia.org/wiki/Computational_biology',
            source: 'Wikipedia',
            credibility: 'encyclopedia',
            publishedAt: '2026-12-01T00:00:00Z'
          }
        ]
      })
    };
  }
  return {
    ok: true,
    json: async () => ({
      fetchedAt: '2026-12-20T10:00:00Z',
      items: [
        {
          title: 'AI and software careers grow across India',
          source: 'Test publisher',
          date: '2026-12-19T09:00:00Z',
          link: 'https://example.org/article'
        }
      ]
    })
  };
};

w.eval(
  fs
    .readFileSync('dist/assets/' + js, 'utf8')
    .replaceAll('import.meta.url', JSON.stringify('https://disha.local/assets/' + js))
);
await tick();
assert.equal(d.querySelectorAll('.dt-meter span').length, 7);
assert.equal(d.querySelector('.dt-grade-grid'), null);
await click(d.querySelector('.dt-next'));
await click(d.querySelector('.dt-next'));
contains('First, discover what’s out there.');
await click(d.querySelector('.dt-skip'));

// First-time visitor sees onboarding automatically -> test Skip & Replay
contains('Your future has more possibilities than you think.');
await click([...d.querySelectorAll('.ob-topbar .text-button')].find((b) => b.textContent.includes('Skip tour')));
assert.equal(JSON.parse(w.localStorage.getItem('disha-onboarding-v1')).status, 'skipped');
contains('Find a path that feels like');
// Test replay button opens tour cleanly and language selection updates copy
await click([...d.querySelectorAll('.sidebar button')].find((b) => b.textContent.includes('Replay tour')));
contains('Your future has more possibilities than you think.');
await click(d.querySelector('.ob-footer .primary'));
contains('What language would you like to explore in?');
await click([...d.querySelectorAll('.ob-choice-card')].find((b) => b.textContent.includes('हिन्दी')));
contains('आप किस भाषा में खोजना चाहते हैं?');
await click([...d.querySelectorAll('.ob-choice-card')].find((b) => b.textContent.includes('English')));
await click(d.querySelector('.ob-footer .primary'));
contains('Which class are you in?');
await click([...d.querySelectorAll('.ob-choice-card')].find((b) => b.textContent.includes('Class 11')));
assert.equal(JSON.parse(w.localStorage.getItem('disha-grade')), '11');
await click([...d.querySelectorAll('.ob-topbar .text-button')].find((b) => b.textContent.includes('Skip tour')));

contains('Explore interests');
assert.equal(d.querySelector('#grade'), null);
assert.equal(d.querySelectorAll('.interest-tile').length, 11);
await click([...d.querySelectorAll('.interest-tile')].find(b=>b.textContent.includes('Sports & Fitness')));
assert.ok(w.location.hash.includes('interest=sports'));
contains('Professional Athlete');
contains('Fitness Trainer');
assert.ok(![...d.querySelectorAll('.career-card h3')].some(e=>e.textContent === 'Lawyer'));
await nav('Home');
await click([...d.querySelectorAll('.interest-tile')].find(b=>b.textContent.includes('Defence & Uniformed Services')));
contains('Indian Army');
contains('Indian Navy');
contains('Indian Air Force');
await click([...d.querySelectorAll('.career-card')].find(e=>e.querySelector('h3')?.textContent==='Indian Army').querySelector('.text-button'));
contains('Entry requirements & selection');
contains('Your interactive roadmap');
contains('NDA & Naval Academy');
assert.ok(!d.body.textContent.includes('Classes 9–10 view'));
await nav('Home');
// Remaining home categories each must open a non-empty, specific family selection.
for (const [i, expected] of [[0,'A ·'],[1,'D ·'],[2,'B ·'],[3,'E ·'],[4,'G ·'],[5,'G ·'],[6,'H ·'],[7,'F ·'],[8,'J ·']]) {
  await click(d.querySelectorAll('.interest-tile')[i]);
  assert.ok(d.querySelectorAll('.career-card').length > 0);
  assert.ok([...d.querySelectorAll('.career-card .result-badges')].some(b=>b.textContent.includes(expected)));
  await nav('Home');
}

// Regression: stream-specific display, career detail, back navigation and missing links.
await nav('Explore');
const commerce = [...d.querySelectorAll('.pills button')].find(b=>b.textContent.trim()==='Commerce');
assert.ok(commerce, 'Commerce pathway filter exists');
await click(commerce);
assert.equal(new URLSearchParams(w.location.hash.split('?')[1]).get('pathway'),'commerce');
for (const [title, pattern] of [['Data Analyst',/B.Com/],['Cybersecurity Analyst',/BCA/]]) {
  const card = [...d.querySelectorAll('.career-card')].find(c=>c.querySelector('h3')?.textContent===title);
  assert.ok(card,title+' appears');
  assert.match(card.querySelector('.course-label').textContent,pattern);
  assert.doesNotMatch(card.querySelector('.course-label').textContent,/B.Tech|B.E\./);
}
const dataCard=[...d.querySelectorAll('.career-card')].find(c=>c.querySelector('h3')?.textContent==='Data Analyst');
await click(dataCard.querySelector('.text-button'));
contains('Selected pathway');
contains('B.Com / BBA / eligible BCA');
assert.equal(new URLSearchParams(w.location.hash.split('?')[1]).get('pathway'),'commerce');
await click(d.querySelector('.back'));
assert.ok(w.location.hash.includes('pathway=commerce'));
w.location.hash='#/courses/missing-course';
await tick();
contains('Item not found');
w.location.hash='#/careers/%zz';
await tick();
contains('Career not found');
w.location.hash='#/journey';
await tick();
await nav('Home');

// Legacy Explore + Shortlist v2 sync
await nav('Explore');
assert.equal(w.location.hash, '#/explore');
await click(d.querySelector('.save-button'));
await nav('Shortlist');
assert.equal(w.location.hash, '#/shortlist');
contains('Software Developer');
assert.deepEqual(JSON.parse(w.localStorage.getItem('disha-saved')), ['software']);

// Colleges honest empty state
await nav('Explore');
await tab('Colleges');
assert.equal(w.location.hash, '#/colleges');
contains('Verified college dataset pending import');

// Enriched Skills library
await tab('Skills');
contains('DIKSHA');

// Assessment (20 questions)
await nav('Discover yourself');
await tab('Assessment');
await click(d.querySelector('.quiz-intro .primary'));
for (let i = 0; i < 20; i++) {
  await click(d.querySelectorAll('.choice')[i < 12 ? (i % 6 === 0 ? 3 : 0) : 0]);
  await click(d.querySelector('.quiz-controls .primary'));
}
contains('YOUR INTEREST PROFILE');
assert.equal(JSON.parse(w.localStorage.getItem('disha-assessment-complete')), true);

// Multi-entity Recommendations + Feedback
await nav('Discover yourself');
await tab('Recommendations');
await click([...d.querySelectorAll('.subject')].find((e) => e.textContent.includes('Computers')));
contains('Suggested for your profile');
contains('Courses (');
contains('Scholarships (');

// Opportunities + Scholarship detail + Entrance detail
await nav('Opportunities');
contains('₹30,000');
await click([...d.querySelectorAll('.scholarship .text-button')][0]);
assert.ok(w.location.hash.startsWith('#/scholarships/'));
contains('Eligibility status');
contains('Official portal');
await nav('Opportunities');
await tab('Entrance guide');
await click([...d.querySelectorAll('.career-card .text-button')][0]);
assert.ok(w.location.hash.startsWith('#/exams/'));
contains('Eligibility & pattern');

// My Journey: add personal goal + 30-day task + language switch
await nav('My journey');
await click(d.querySelector('.task input'));
contains('1/15 tasks completed');
const goalInput = d.querySelector('.goal-form input');
const setter = Object.getOwnPropertyDescriptor(w.HTMLInputElement.prototype, 'value').set;
setter.call(goalInput, 'Talk to science teacher');
goalInput.dispatchEvent(new w.Event('input', { bubbles: true }));
await click(d.querySelector('.goal-form button[type="submit"]'));
contains('Talk to science teacher');

const select = d.querySelector('.lang-label select');
select.value = 'mr';
select.dispatchEvent(new w.Event('change', { bubbles: true }));
await tick();
contains('माझा प्रवास');
select.value = 'hi';
select.dispatchEvent(new w.Event('change', { bubbles: true }));
await tick();
contains('मेरी यात्रा');
select.value = 'en';
select.dispatchEvent(new w.Event('change', { bubbles: true }));
await tick();

// Career Pulse (10 categories + career linking)
await nav('Career Pulse');
await tick();
assert.equal(w.location.hash, '#/pulse');
contains('AI and software careers grow across India');
contains('Environment & Green');

// Search deep link to interdisciplinary career + external discovery
await click(d.querySelector('.global-search-trigger'));
await click([...d.querySelectorAll('.pills button')].find((x) => x.textContent.includes('Computational biologist')));
await tick();
await new Promise((r) => setTimeout(r, 520));
contains('Computational Biologist');
contains('Computational biology overview');
contains('Wikipedia');
assert.ok([...d.querySelectorAll('.pills button')].every((b) => !b.textContent.trim().endsWith(' 0')));

// NGO Admin Preview (real pipeline monitoring + local telemetry)
await nav('NGO preview');
await tick();
assert.equal(w.location.hash, '#/admin');
contains('Automated data provider registry');
contains('Google News RSS Search');

console.log(
  'Full Disha Phase 2–6 smoke test passed: class-independent Home, 11 interest categories, multi-entity shortlist & recommendations, scholarship/exam/course details, editable My Journey, Colleges honest empty state, enriched Skills, 10-category Career Pulse, deep-linked Search, and NGO Admin preview.'
);
w.close();
