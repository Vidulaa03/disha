# Disha — Automated Data Pipeline Operations Guide

## 1. Architecture
Disha uses a single, separated central pipeline under `server/dataPipeline/`:

1. **Provider Registry** (`registry.mjs`) — declarative config for 14 external sources across news, search, salaries, careers, colleges, scholarships, exams, and opportunities.
2. **Validation & Sanitization** (`validator.mjs`) — HTTPS-only URLs, currency/date checks, freshness states (`recently_updated`, `verified`, `awaiting_verification`, `outdated`, `source_unavailable`), prompt-injection filtering, deduplication, and multi-source salary discrepancy flagging.
3. **Sync Engine** (`engine.mjs`) — retry with exponential backoff, per-provider fault isolation (one failing source never wipes prior valid data), and optional Supabase persistence (`adapters/supabaseSync.mjs`).
4. **Live Adapters** — Google News RSS (`news.mjs`), Wikipedia MediaWiki API (`discover.mjs`), Tavily/Serper/Brave optional web search (`discover.mjs`), and **U.S. BLS OEWS API v2** (`adapters/blsSalary.mjs`).
5. **Scheduling** — `netlify/functions/sync-scheduled.mjs` runs every **6 hours** (`0 */6 * * *`) on Netlify independently of student traffic.

## 2. Environment Variables (never commit real secrets)

```env
# Supabase persistence (optional for local mode; required for durable DB sync & admin RBAC)
SUPABASE_URL=
SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=

# Protect manual POST /api/pipeline/run triggers in production
SYNC_CRON_SECRET=

# External web search (optional — zero-key Wikipedia + RSS runs automatically without these)
SEARCH_PROVIDER=none       # tavily | serper | brave | none
TAVILY_API_KEY=            # Free Researcher tier: 1,000 credits/mo (no card)
SERPER_API_KEY=            # 2,500 free one-time queries (no card)
BRAVE_SEARCH_API_KEY=      # ~$5/mo credit (~1,000 req/mo; card required)

# Official US wage data (free registration at bls.gov/developers)
BLS_API_KEY=               # Free v2 key: 500 req/day, 50 series/req

# Optional O*NET Web Services (free registered developer account)
ONET_USERNAME=
ONET_PASSWORD=
```

## 3. Honesty & Limitations
- **India salaries:** Never estimated by converting USD to INR and never generated with AI. Careers display `"Salary information currently unavailable"` until verified local datasets (NCS / PLFS / audited surveys) are imported into `salary_records`.
- **Scholarships, Exams & Colleges:** Official Indian portals (NSP, MahaDBT, NTA, CET Cell, AISHE/NIRF) do not all provide open real-time JSON APIs. Disha links directly to official sources and marks them `awaiting_dataset_import` rather than using unauthorized scraping.
- **Production verification:** Scheduled cron execution (`sync-scheduled.mjs`) only runs once deployed to Netlify with environment secrets configured. Locally, `GET /api/pipeline/status` and `POST /api/pipeline/run` run against the live in-memory snapshot.
- **Failure recovery:** Failed syncs increment `consecutiveFailures`, switch freshness to `source_unavailable`, log the sanitized error message, and strictly preserve `lastSucceededAt` and previously cached valid records.

## 4. Database Migrations
Apply in order on Supabase PostgreSQL:
1. `supabase/migrations/0001_initial_schema.sql`
2. `supabase/migrations/0002_automated_data_pipeline.sql`

## 5. Runbook for Failed Jobs
1. Open `#/admin` and inspect the failing provider row's `error` and `consecutiveFailures`.
2. Confirm API key validity / quota limits in hosting env vars (`BLS_API_KEY`, `TAVILY_API_KEY`, etc.).
3. Click **Sync** on that single provider (or `POST /api/pipeline/run` with `x-sync-secret`).
4. Confirm `status` returns `healthy` and `recordsProcessed > 0`.
