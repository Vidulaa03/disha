import { getSalariesForCareer } from '../../server/dataPipeline/engine.mjs';

export const handler = async (event) => {
  const careerId = String(event.queryStringParameters?.careerId || '').trim();
  const country = String(event.queryStringParameters?.country || '').toUpperCase().trim();
  if (!careerId) {
    return { statusCode: 400, body: JSON.stringify({ error: 'Missing careerId' }) };
  }

  let records = getSalariesForCareer(careerId);

  // Also read live Supabase salary_records if configured
  if (process.env.SUPABASE_URL && process.env.SUPABASE_ANON_KEY) {
    try {
      const url = `${process.env.SUPABASE_URL}/rest/v1/salary_records?career_id=eq.${encodeURIComponent(careerId)}${country ? `&country_code=eq.${encodeURIComponent(country)}` : ''}`;
      const res = await fetch(url, {
        headers: {
          apikey: process.env.SUPABASE_ANON_KEY,
          Authorization: `Bearer ${process.env.SUPABASE_ANON_KEY}`
        },
        signal: AbortSignal.timeout(5000)
      });
      if (res.ok) {
        const rows = await res.json();
        if (Array.isArray(rows) && rows.length > 0) {
          records = rows.map((r) => ({
            careerId: r.career_id,
            countryCode: r.country_code,
            region: r.region,
            experienceBand: r.experience_band,
            minSalary: r.min_salary,
            maxSalary: r.max_salary,
            medianSalary: r.median_salary,
            meanSalary: r.mean_salary,
            currency: r.currency,
            salaryPeriod: r.salary_period,
            grossOrNet: r.gross_or_net,
            compType: r.comp_type,
            variableCompNote: r.variable_comp_note,
            isProxyEstimate: r.is_proxy_estimate,
            sourceProviderId: r.source_provider_id,
            sourceUrl: r.source_url,
            publicationDate: r.publication_date,
            retrievedAt: r.retrieved_at,
            lastVerifiedAt: r.last_verified_at,
            qualityStatus: r.quality_status
          }));
        }
      }
    } catch {}
  }

  if (country) records = records.filter((r) => r.countryCode === country);

  return {
    statusCode: 200,
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'public, max-age=300' },
    body: JSON.stringify({
      careerId,
      country: country || 'ALL',
      available: records.length > 0,
      records,
      note: records.length
        ? 'Country-specific official source data. Verify local taxes and living costs separately.'
        : 'Salary information currently unavailable'
    })
  };
};
