# Disha audit update — 21 December 2026

## Fixed in this update
- Explicit Indian education pathways for every one of the 282 specific careers, with stream-specific route labels, conditional/alternative options, notes, and selected official reference links. This is guidance, not a determination of admission eligibility.
- Commerce no longer displays B.Tech/B.E. as the suggested Data Analyst or Cybersecurity Analyst route.
- Career profile pathways, course catalogue links, relevant exam links, search results and recommendations use more consistent education data. NEET, architecture aptitude and law admissions are distinguished from unrelated generic entrances.
- Explore filter is reflected in the hash URL and preserved when opening and returning from a career profile. Invalid/malformed detail URLs offer recovery.
- Search clears stale external results; autocomplete works with keyboard and mouse; reset clears filters.
- Roadmap progress uses actual milestone counts. Stored preferences are validated; incomplete assessments can resume. Dismissed scholarships no longer appear in recommendations.
- Career Pulse validates cached/returned feed shapes. Manual production pipeline sync now requires a configured secret and a matching authorization header; local development retains manual sync.
- Existing interface and class-independent experience preserved.

## Verification
- 36 existing Node tests and 6 new education/route/security regression tests passed.
- Vite production build and generated service-worker cache succeeded.
- jsdom smoke test exercised home category cards, Explore and Commerce card/detail/back, invalid URLs, shortlist, skills, college empty state, 20-question assessment, recommendations, opportunities, exam/scholarship details, journey, language switching, news, search and NGO preview using mocked API responses.

## Known limits
- Institutional eligibility, course offerings, recruitment notices and scholarships can change. Consult the applicable official brochure; this audit did not independently verify every institution, job or scholarship.
- Live third-party APIs, production Netlify deployment, and real-device installation were not exercised. No college records were fabricated.
- The production build reports a non-blocking warning for the main JavaScript bundle size.
