// Optional Supabase persistence adapter for automated pipeline runs & version history.
// Only activates when SUPABASE_URL + SUPABASE_SERVICE_ROLE_KEY are provided server-side.

export async function syncRunToSupabase({ run, providerId, salaryRecords = [], newsRecords = [], env = process.env, fetcher = fetch }) {
  const url = env.SUPABASE_URL;
  const serviceKey = env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceKey) {
    return { synced: false, mode: 'memory_snapshot' };
  }

  const headers = {
    'Content-Type': 'application/json',
    apikey: serviceKey,
    Authorization: `Bearer ${serviceKey}`,
    Prefer: 'resolution=merge-duplicates,return=minimal'
  };

  try {
    // 1. Update provider registry status
    await fetcher(`${url}/rest/v1/data_providers`, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        id: providerId,
        status: run.status,
        last_attempted_at: run.lastAttemptedAt,
        last_succeeded_at: run.lastSucceededAt,
        records_retrieved: run.recordsRetrieved,
        records_processed: run.recordsProcessed,
        last_error: run.error
      }),
      signal: AbortSignal.timeout(8000)
    });

    // 2. Append immutable sync_runs entry
    await fetcher(`${url}/rest/v1/sync_runs`, {
      method: 'POST',
      headers: { ...headers, Prefer: 'return=minimal' },
      body: JSON.stringify({
        provider_id: providerId,
        started_at: run.lastAttemptedAt,
        finished_at: new Date().toISOString(),
        status: run.status,
        records_retrieved: run.recordsRetrieved,
        records_processed: run.recordsProcessed,
        records_rejected: run.recordsRejected,
        duplicates_skipped: run.duplicatesSkipped,
        error_message: run.error
      }),
      signal: AbortSignal.timeout(8000)
    });

    // 3. Upsert validated salary records independently of careers table
    if (salaryRecords.length > 0) {
      await fetcher(`${url}/rest/v1/salary_records`, {
        method: 'POST',
        headers,
        body: JSON.stringify(
          salaryRecords.map((r) => ({
            career_id: r.careerId,
            country_code: r.countryCode,
            region: r.region,
            experience_band: r.experienceBand,
            min_salary: r.minSalary,
            max_salary: r.maxSalary,
            median_salary: r.medianSalary,
            mean_salary: r.meanSalary,
            currency: r.currency,
            salary_period: r.salaryPeriod,
            gross_or_net: r.grossOrNet,
            comp_type: r.compType,
            variable_comp_note: r.variableCompNote,
            is_proxy_estimate: r.isProxyEstimate,
            source_provider_id: r.sourceProviderId,
            source_url: r.sourceUrl,
            publication_date: r.publicationDate,
            retrieved_at: r.retrievedAt,
            last_verified_at: r.lastVerifiedAt,
            quality_status: r.qualityStatus
          }))
        ),
        signal: AbortSignal.timeout(8000)
      });
    }

    // 4. Upsert validated Career Pulse articles
    if (newsRecords.length > 0) {
      await fetcher(`${url}/rest/v1/articles`, {
        method: 'POST',
        headers,
        body: JSON.stringify(
          newsRecords.map((n) => ({
            category: n.category || 'tech',
            title: n.title,
            publisher: n.source,
            source_url: n.link,
            canonical_hash: n.canonicalHash,
            published_at: n.date,
            retrieved_at: n.retrievedAt,
            verification_status: 'needs_review'
          }))
        ),
        signal: AbortSignal.timeout(8000)
      });
    }

    return { synced: true, mode: 'supabase_postgres' };
  } catch (err) {
    return { synced: false, mode: 'memory_snapshot', error: String(err?.message || err) };
  }
}
