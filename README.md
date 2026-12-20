# Disha 2.0 — Discover your future
A mobile-first, multilingual career guidance PWA for Classes 7–12, developed from *Pathways for Every Student* (Community Engagement Project).

## Run locally
1. Install Node.js 22.12+ (Node 24 LTS recommended) and VS Code.
2. Extract the ZIP. Open the **disha** folder in VS Code.
3. Open Terminal > New Terminal and run:
   ```bash
   npm ci
   npm run dev
   ```
4. Open the local URL printed in the terminal (usually http://localhost:5173). Use the browser's device toolbar to preview mobile sizes.

## Build and test
```bash
npm test
npm run test:ui
npm run preview
```
The build output is in dist/. A prebuilt dist is included in the archive.
- npm test checks interest balancing, ranking/ties, skill scores, fee calculation and planner task count.
- npm run test:ui builds and runs a JSDOM smoke test of navigation, quiz, shortlist, language selection, planner and games.
- npm run preview hosts the built PWA (usually port 4173). Service workers are only registered in production builds.
- Do not open index.html directly from the file system; use a local server.

## Deploy and install on a phone
Option A (recommended): Netlify: import the entire project from GitHub, set build command to **npm run build** and publish directory to **dist**. The included netlify.toml deploys the news function and routes /api/news. A manual dist-only upload will serve the PWA but not the live news API.
Option B: any static HTTPS host serving the dist folder. Core offline guidance works without a server or database. The news screen will offer external Google News links and any previously fetched headlines, but live in-app fetching requires the included server endpoint or an equivalent host configuration.
Once you have the HTTPS URL:
- Android: open in Chrome or Edge and choose Install app / Add to Home screen; Disha also offers an install button where the browser supports the installation prompt.
- iPhone: open in Safari, tap Share, then Add to Home Screen.
- Share the live link or a QR code with students.
- After a successful initial online load and service-worker install, the app shell and built-in content are precached. External scholarship and exam links still require internet.
- Verify on a real phone: install, open independently, answer questions, save a career, turn on airplane mode, reopen the app, and confirm content and saved progress remain available. PWA installation and real-device layout/offline behavior require acceptance testing.

## Functionality
- Class 7–12 selector (adjusts the planning guidance, not the eligibility of careers).
- Four educational pathways, 18 interactive career roadmaps, searchable catalogue, save and comparison.
- Twenty-question assessment: 12 interest/subject preference ratings and eight basic skill-practice questions.
- Transparent matching: two statements per interest domain, each scored 0–3. Maximum score 6. The career list ranks by interest score; ties are retained. No score uses aptitude to exclude a career. The practice section reports correct answers out of two for each category (numerical, logic, verbal, spatial).
- Six scholarship listings, official portal links, category filter, annual fee calculator.
- Four-week planner with 15 tasks, final action plan and print/PDF option.
- Four myth-or-fact statements, entrance guide, and skill-development resource ideas.
- English, Hindi and Marathi interface and content. Course abbreviations and official scheme/exam names are preserved; community review of translations is recommended.
- LocalStorage only: language, class, shortlist, answers, completed assessment flag, planner data, selected subjects, learning preference, career roadmap milestones and fetched public news. No login, remote database, identity fields, or analytics. The reset option clears learning progress and matching preferences on the current device; the language preference and public news cache remain. Partial quiz answers may survive a reload but the quiz restarts when the student starts again; completed results persist.
- No native APK is provided; the PWA can be installed from supported browsers. No public deployment was performed.

## Project structure
```
disha/
  index.html
  package.json
  package-lock.json
  vite.config.js
  netlify.toml         Netlify function deployment/routing
  netlify/functions/news.mjs
  server/news.mjs      RSS adapter and cache
  src/
    main.jsx           React entry and production SW registration
    App.jsx            screens and UI state
    data.js            editable trilingual content
    enhancements.js    profile matching, search index, milestone data
    Discovery.jsx      matching, search and roadmaps
    News.jsx           live news interface and fallback
    assets/            generated, compressed student imagery
    logic.js           scoring / calculation
    logic.test.js      logic tests
    style.css          responsive purple and cream interface
  public/
    manifest.webmanifest
    icon-*.png         PWA app icons
  scripts/
    cache.mjs          generates a versioned service worker after building
    smoke.mjs          DOM interaction smoke test
  dist/                ready-to-host production build
```

## Source content and review
Adapted from *Pathways for Every Student-1.pdf*, especially slides 1–6 and 9–13. The fee calculator uses user-entered annual costs and expected aid rather than fixed award amounts. Additional course examples, practice questions and all translations are prototype editorial content. Before student use, have a career counsellor and language teachers review the educational content and test questions. This is not a psychometric or validated aptitude assessment and must not be used as an admissions or screening tool. Requirements, fees, course duration, scholarship eligibility and deadlines vary; no admission or scholarship is guaranteed.

Official sources for updates:
- National Scholarship Portal: https://scholarships.gov.in/All-Scholarships
- MahaDBT: https://mahadbt.maharashtra.gov.in/Home/Index (follow any updated portal notice)
- Maharashtra State CET Cell: https://cetcell.mahacet.org/
- JEE Main: https://jeemain.nta.nic.in/
- NEET: https://neet.nta.nic.in/

## Team workflow
Commit src/, public/, scripts/, package.json and the lockfile to your GitHub repository. Teammates can clone, make changes on branches, commit and push; use pull requests to merge. Do not commit node_modules/. dist/ is rebuildable; normally omit it from Git, but this ZIP includes it for convenient deployment.

## Version 2.0 changes
- Redesigned home with a photo-led welcome, colourful pathway cards, accessible search entry and direct links to the matcher, roadmaps and field news.
- Career matcher: 18 careers, nine selectable subject interests and four optional learning preferences. Scores are interest assessment points x 4 (if completed), plus 3 per matching subject, plus 2 for a matching learning preference. This is a transparent editorial ranking, not a probability or validated psychological instrument. Equal scores remain equal; matching never blocks other careers. Subject and learning-style mappings are broad, not course eligibility requirements.
- Roadmaps: seven milestones per career, with original career-related introductory projects and local completion tracking. Students can check steps at any pace. Course admission and professional registration vary.
- Unified search: case-insensitive keyword matching across multilingual career titles, courses, skills, scholarships, exams, pathway titles, news categories and tools, with filters. It searches Disha's own content, not the whole internet.
- Field news: six categories. The local Vite dev/preview server and Netlify Function fetch Google News RSS for a fixed category, parse headlines, source, date and links, with a five-minute server cache. No API key or student identity sent. RSS is a third-party service and may be blocked or change; when unavailable, the app clearly labels cached headlines or offers a link to the field's Google News results. Original publisher headlines are not translated; interface labels are trilingual. In-app headlines require Internet and the endpoint; external links likewise require Internet. News is general public content; students should check with a trusted adult and verify information.
- Production bundle DOM interaction tests mock the news service. News parser and ranking/search tests cover expected results. Live RSS may not be available in restricted development environments. Test on your own internet connection after deployment.

## Verification
Version 2.0 was built successfully and passed 13 unit tests plus production-bundle UI smoke tests. Headless Chromium checks at desktop (1440px) and mobile (390px) widths verified the home layout, matching interactions, roadmap progress and unified search. Live requests retrieved headlines from all six fields, and the core application reloaded offline using the production service worker. Actual Android/iOS installation should still be tested on target devices.
