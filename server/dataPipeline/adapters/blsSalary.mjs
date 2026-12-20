// Real U.S. Bureau of Labor Statistics (BLS) Public Data API v2 adapter (OEWS annual wages).
// Returns real annual gross wage figures ONLY when BLS_API_KEY is configured and BLS responds OK.
// Never converts USD wages to INR or invents missing experience-band figures.

// Verified BLS OEWS SOC codes mapped to Disha career IDs (national all-industries annual series).
// Format: OEUN0000000000000{SOC6}{datatype} where 04 = Annual mean wage, 13 = Annual median wage.
export const BLS_SOC_MAP = {
  software: { soc: '151252', label: 'Software Developers' },
  'data-scientist': { soc: '152051', label: 'Data Scientists' },
  cyber: { soc: '151212', label: 'Information Security Analysts' },
  'db-admin': { soc: '151242', label: 'Database Administrators' },
  nurse: { soc: '291141', label: 'Registered Nurses' },
  pharmacy: { soc: '291051', label: 'Pharmacists' },
  physiotherapist: { soc: '291123', label: 'Physical Therapists' },
  accountant: { soc: '132011', label: 'Accountants and Auditors' },
  'financial-analyst': { soc: '132051', label: 'Financial and Investment Analysts' },
  actuary: { soc: '152011', label: 'Actuaries' },
  engineer: { soc: '172141', label: 'Mechanical Engineers' },
  'civil-eng': { soc: '172051', label: 'Civil Engineers' },
  'electrical-eng': { soc: '172071', label: 'Electrical Engineers' },
  architecture: { soc: '171011', label: 'Architects, Except Landscape and Naval' },
  law: { soc: '231011', label: 'Lawyers' },
  veterinarian: { soc: '291131', label: 'Veterinarians' }
};

function makeSeriesId(soc, dataTypeCode) {
  return `OEUN0000000000000${soc}${dataTypeCode}`;
}

export async function fetchBlsSalaries({ fetcher = fetch, env = process.env, careerIds = Object.keys(BLS_SOC_MAP) } = {}) {
  const apiKey = env.BLS_API_KEY;
  if (!apiKey) {
    return { skipped: true, reason: 'BLS_API_KEY not configured', records: [] };
  }

  const chosen = careerIds.filter((id) => Object.hasOwn(BLS_SOC_MAP, id)).slice(0, 25); // 25 * 2 = 50 series max/req
  if (!chosen.length) return { skipped: false, records: [] };

  const seriesIds = chosen.flatMap((id) => [
    makeSeriesId(BLS_SOC_MAP[id].soc, '04'), // annual mean
    makeSeriesId(BLS_SOC_MAP[id].soc, '13')  // annual median
  ]);

  const res = await fetcher('https://api.bls.gov/publicAPI/v2/timeseries/data/', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      seriesid: seriesIds,
      registrationkey: apiKey,
      latest: true
    }),
    signal: AbortSignal.timeout(12000)
  });

  if (!res.ok) throw new Error(`BLS API HTTP ${res.status}`);
  const payload = await res.json();
  if (payload.status !== 'REQUEST_SUCCEEDED') {
    throw new Error(payload.message?.join('; ') || 'BLS request failed');
  }

  const bySeries = new Map();
  for (const s of payload.Results?.series || []) {
    const latest = s.data?.[0];
    if (latest && latest.value && !isNaN(Number(latest.value))) {
      bySeries.set(s.seriesID, {
        value: Number(latest.value),
        year: latest.year
      });
    }
  }

  const retrievedAt = new Date().toISOString();
  const records = [];
  for (const id of chosen) {
    const { soc } = BLS_SOC_MAP[id];
    const mean = bySeries.get(makeSeriesId(soc, '04'));
    const median = bySeries.get(makeSeriesId(soc, '13'));
    if (!mean && !median) continue;
    const year = median?.year || mean?.year;
    records.push({
      careerId: id,
      countryCode: 'US',
      region: 'National',
      experienceBand: 'all_levels',
      minSalary: null,
      maxSalary: null,
      meanSalary: mean ? mean.value : null,
      medianSalary: median ? median.value : null,
      currency: 'USD',
      salaryPeriod: 'annual',
      grossOrNet: 'gross',
      compType: 'base_wage',
      variableCompNote: 'BLS OEWS excludes bonuses, equity, and self-employment profits.',
      isProxyEstimate: false,
      sourceProviderId: 'salary-bls-oews',
      sourceUrl: `https://www.bls.gov/oes/current/oes${soc}.htm`,
      publicationDate: year ? `${year}-05-01T00:00:00.000Z` : null,
      retrievedAt,
      lastVerifiedAt: retrievedAt,
      qualityStatus: 'verified'
    });
  }

  return { skipped: false, records };
}
