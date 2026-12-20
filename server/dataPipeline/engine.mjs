// Central Automated Data Pipeline Engine.
// Separates retrieve -> extract -> normalize -> validate -> dedupe -> sync.
// Failures in one source NEVER break other sources or erase last good data.
import crypto from 'node:crypto';
import { DATA_PROVIDERS, getProviderById, isProviderConfigured } from './registry.mjs';
import {
  computeFreshnessState,
  validateNewsRecord,
  validateSalaryRecord,
  dedupeByKey,
  sanitizeExternalText,
  detectSalaryDiscrepancies
} from './validator.mjs';
import { getNews } from '../news.mjs';
import { fetchWikipedia } from '../discover.mjs';
import { fetchBlsSalaries } from './adapters/blsSalary.mjs';
import { syncRunToSupabase } from './adapters/supabaseSync.mjs';
import { NEWS_FIELDS_EXTENDED } from '../../src/data/catalog.js';

// In-memory runtime state (persisted to Supabase when configured; safe zero-fake-data default)
const providerState = new Map();
const salaryCache = new Map(); // careerId -> array of validated salary records
const runHistory = [];

async function withRetry(fn, retries = 2, baseDelayMs = 250) {
  let lastErr;
  for (let i = 0; i <= retries; i++) {
    try {
      return await fn();
    } catch (err) {
      lastErr = err;
      if (i < retries) {
        await new Promise((r) => setTimeout(r, baseDelayMs * Math.pow(2, i)));
      }
    }
  }
  throw lastErr;
}

export async function runProviderSync(providerId, { fetcher = fetch, env = process.env, retries = 1 } = {}) {
  const provider = getProviderById(providerId);
  if (!provider) throw new RangeError(`Unknown provider: ${providerId}`);

  const prev = providerState.get(providerId) || {
    lastSucceededAt: null,
    recordsProcessed: 0,
    recordsRetrieved: 0,
    consecutiveFailures: 0
  };
  const attemptAt = new Date().toISOString();

  if (!isProviderConfigured(provider, env)) {
    const status = {
      providerId,
      name: provider.name,
      category: provider.category,
      country: provider.country,
      accessMode: provider.accessMode,
      reliabilityTier: provider.reliabilityTier,
      schedule: provider.schedule,
      officialWebsite: provider.officialWebsite,
      configured: false,
      status: 'awaiting_credentials',
      freshnessState: 'awaiting_verification',
      lastAttemptedAt: attemptAt,
      lastSucceededAt: prev.lastSucceededAt,
      recordsRetrieved: 0,
      recordsProcessed: 0,
      recordsRejected: 0,
      duplicatesSkipped: 0,
      consecutiveFailures: 0,
      error: `Missing env var(s): ${provider.authEnvKeys.join(', ')}`
    };
    providerState.set(providerId, status);
    return status;
  }

  if (provider.accessMode === 'scheduled_dataset' && !env[`${providerId.toUpperCase().replace(/[^A-Z0-9]/g, '_')}_DATASET_URL`]) {
    const status = {
      providerId,
      name: provider.name,
      category: provider.category,
      country: provider.country,
      accessMode: provider.accessMode,
      reliabilityTier: provider.reliabilityTier,
      schedule: provider.schedule,
      officialWebsite: provider.officialWebsite,
      configured: false,
      status: 'awaiting_dataset_import',
      freshnessState: 'awaiting_verification',
      lastAttemptedAt: attemptAt,
      lastSucceededAt: prev.lastSucceededAt,
      recordsRetrieved: 0,
      recordsProcessed: 0,
      recordsRejected: 0,
      duplicatesSkipped: 0,
      consecutiveFailures: 0,
      error: 'Bulk official dataset import not yet connected (no unauthorized scraping performed).'
    };
    providerState.set(providerId, status);
    return status;
  }

  let retrieved = [];
  let validated = [];
  let rejected = 0;
  let duplicatesSkipped = 0;
  let salaryPayload = [];
  let newsPayload = [];

  try {
    if (providerId === 'news-google-rss') {
      const sampleCategories = NEWS_FIELDS_EXTENDED.slice(0, 10).map(([id]) => id);
      const settled = await Promise.allSettled(
        sampleCategories.map(async (cat) => {
          const data = await withRetry(() => getNews(cat, fetcher), retries);
          return (data.items || []).map((item) => ({
            ...item,
            title: sanitizeExternalText(item.title, 350),
            source: sanitizeExternalText(item.source, 120),
            category: cat,
            retrievedAt: data.fetchedAt,
            canonicalHash: crypto.createHash('sha256').update(item.link || item.title).digest('hex').slice(0, 24)
          }));
        })
      );
      retrieved = settled.flatMap((s) => (s.status === 'fulfilled' ? s.value : []));
      if (!retrieved.length && settled.every((s) => s.status === 'rejected')) {
        throw new Error('All news categories failed to retrieve');
      }
      const { unique, duplicatesSkipped: dups } = dedupeByKey(retrieved, (r) => r.canonicalHash);
      duplicatesSkipped = dups;
      for (const r of unique) {
        if (validateNewsRecord(r).valid) validated.push(r);
        else rejected++;
      }
      newsPayload = validated;
    } else if (providerId === 'search-wikipedia') {
      retrieved = await withRetry(() => fetchWikipedia('Career guidance India', fetcher), retries);
      const { unique, duplicatesSkipped: dups } = dedupeByKey(retrieved, (r) => r.url);
      duplicatesSkipped = dups;
      validated = unique.filter((r) => Boolean(r.title && r.url));
      rejected = unique.length - validated.length;
    } else if (providerId === 'salary-bls-oews') {
      const res = await withRetry(() => fetchBlsSalaries({ fetcher, env }), retries);
      retrieved = res.records || [];
      const { unique, duplicatesSkipped: dups } = dedupeByKey(
        retrieved,
        (r) => `${r.careerId}:${r.countryCode}:${r.experienceBand}:${r.sourceProviderId}`
      );
      duplicatesSkipped = dups;
      for (const rec of unique) {
        if (validateSalaryRecord(rec).valid) validated.push(rec);
        else rejected++;
      }
      salaryPayload = validated;
      for (const rec of salaryPayload) {
        const list = (salaryCache.get(rec.careerId) || []).filter(
          (x) => !(x.countryCode === rec.countryCode && x.sourceProviderId === rec.sourceProviderId)
        );
        salaryCache.set(rec.careerId, [...list, rec]);
      }
    } else {
      throw new Error(`No live runner implemented yet for ${providerId}`);
    }

    const runResult = {
      providerId,
      name: provider.name,
      category: provider.category,
      country: provider.country,
      accessMode: provider.accessMode,
      reliabilityTier: provider.reliabilityTier,
      schedule: provider.schedule,
      officialWebsite: provider.officialWebsite,
      configured: true,
      status: 'healthy',
      freshnessState: computeFreshnessState({ lastVerifiedAt: attemptAt, category: provider.category }),
      lastAttemptedAt: attemptAt,
      lastSucceededAt: attemptAt,
      recordsRetrieved: retrieved.length,
      recordsProcessed: validated.length,
      recordsRejected: rejected,
      duplicatesSkipped,
      consecutiveFailures: 0,
      error: null
    };

    const dbSync = await syncRunToSupabase({
      run: runResult,
      providerId,
      salaryRecords: salaryPayload,
      newsRecords: newsPayload,
      env,
      fetcher
    });
    runResult.persistenceMode = dbSync.mode;

    providerState.set(providerId, runResult);
    runHistory.unshift({ ...runResult, runId: crypto.randomUUID().slice(0, 8) });
    if (runHistory.length > 40) runHistory.pop();
    return runResult;
  } catch (err) {
    // Preserve last known good timestamp and data — never erase valid records on failure.
    const failed = {
      providerId,
      name: provider.name,
      category: provider.category,
      country: provider.country,
      accessMode: provider.accessMode,
      reliabilityTier: provider.reliabilityTier,
      schedule: provider.schedule,
      officialWebsite: provider.officialWebsite,
      configured: true,
      status: 'failed',
      freshnessState: computeFreshnessState({
        lastVerifiedAt: prev.lastSucceededAt,
        lastAttemptedAt: attemptAt,
        sourceFailed: true,
        category: provider.category
      }),
      lastAttemptedAt: attemptAt,
      lastSucceededAt: prev.lastSucceededAt,
      recordsRetrieved: 0,
      recordsProcessed: 0,
      recordsRejected: 0,
      duplicatesSkipped: 0,
      consecutiveFailures: (prev.consecutiveFailures || 0) + 1,
      error: sanitizeExternalText(err?.message || 'Source unavailable', 200)
    };
    providerState.set(providerId, failed);
    runHistory.unshift({ ...failed, runId: crypto.randomUUID().slice(0, 8) });
    if (runHistory.length > 40) runHistory.pop();
    return failed;
  }
}

export async function runAllLiveSyncs({ fetcher = fetch, env = process.env } = {}) {
  const runnable = DATA_PROVIDERS.filter(
    (p) =>
      p.enabledByDefault ||
      (p.id === 'salary-bls-oews' && isProviderConfigured(p, env))
  );
  const results = [];
  for (const p of runnable) {
    results.push(await runProviderSync(p.id, { fetcher, env }));
  }
  return results;
}

export function getPipelineSnapshot(env = process.env) {
  const providers = DATA_PROVIDERS.map((p) => {
    const state = providerState.get(p.id);
    const configured = isProviderConfigured(p, env);
    if (state) return state;
    return {
      providerId: p.id,
      name: p.name,
      category: p.category,
      country: p.country,
      accessMode: p.accessMode,
      reliabilityTier: p.reliabilityTier,
      schedule: p.schedule,
      officialWebsite: p.officialWebsite,
      configured,
      status:
        p.accessMode === 'scheduled_dataset'
          ? 'awaiting_dataset_import'
          : !configured
          ? 'awaiting_credentials'
          : 'idle_ready',
      freshnessState: 'awaiting_verification',
      lastAttemptedAt: null,
      lastSucceededAt: null,
      recordsRetrieved: 0,
      recordsProcessed: 0,
      recordsRejected: 0,
      duplicatesSkipped: 0,
      consecutiveFailures: 0,
      error: null
    };
  });

  const allSalaries = [...salaryCache.values()].flat();
  const discrepancies = detectSalaryDiscrepancies(allSalaries);

  return {
    generatedAt: new Date().toISOString(),
    persistence: env.SUPABASE_URL && env.SUPABASE_SERVICE_ROLE_KEY ? 'supabase_postgres' : 'memory_snapshot',
    summary: {
      totalProviders: providers.length,
      readyOrLive: providers.filter((p) => ['healthy', 'idle_ready'].includes(p.status)).length,
      awaitingSetup: providers.filter((p) => ['awaiting_credentials', 'awaiting_dataset_import'].includes(p.status)).length,
      failed: providers.filter((p) => p.status === 'failed').length,
      salaryRecordsCached: allSalaries.length,
      salaryDiscrepancies: discrepancies.length
    },
    providers,
    recentRuns: runHistory.slice(0, 15)
  };
}

export function getSalariesForCareer(careerId) {
  return salaryCache.get(careerId) || [];
}

export function resetPipelineStateForTests() {
  providerState.clear();
  salaryCache.clear();
  runHistory.length = 0;
}
