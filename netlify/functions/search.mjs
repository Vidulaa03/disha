// Serverless search endpoint backed by Supabase PostgreSQL FTS when configured.
// Cleanly signals client fallback when SUPABASE_URL / SUPABASE_ANON_KEY are absent.
export const handler = async (event) => {
  const q = String(event.queryStringParameters?.q || '').trim().slice(0, 120);
  const type = String(event.queryStringParameters?.type || 'all');

  if (!q) {
    return {
      statusCode: 200,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ mode: 'empty', results: [] })
    };
  }

  const supabaseUrl = process.env.SUPABASE_URL;
  const supabaseKey = process.env.SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseKey) {
    return {
      statusCode: 503,
      headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
      body: JSON.stringify({
        mode: 'client_fallback',
        message: 'Supabase FTS is not configured; using Disha offline client search index.'
      })
    };
  }

  try {
    const encoded = encodeURIComponent(q);
    const tables = type === 'all' ? ['careers', 'courses', 'scholarships', 'exams'] : [type];
    const fetches = tables.map(async (tbl) => {
      const url = `${supabaseUrl}/rest/v1/${tbl}?search_vec=wfts(simple).${encoded}&limit=10`;
      const res = await fetch(url, {
        headers: {
          apikey: supabaseKey,
          Authorization: `Bearer ${supabaseKey}`
        },
        signal: AbortSignal.timeout(6000)
      });
      if (!res.ok) return [];
      const rows = await res.json();
      return rows.map((row) => ({ type: tbl, id: row.id, row }));
    });
    const results = (await Promise.all(fetches)).flat();
    return {
      statusCode: 200,
      headers: { 'Content-Type': 'application/json', 'Cache-Control': 'public, max-age=60' },
      body: JSON.stringify({ mode: 'postgres_fts', results })
    };
  } catch {
    return {
      statusCode: 503,
      headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
      body: JSON.stringify({ mode: 'client_fallback', message: 'Database search temporarily unavailable.' })
    };
  }
};
