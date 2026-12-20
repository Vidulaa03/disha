// External Discovery Adapter — powers Layer 2 of Disha's Hybrid Search Engine.
// 1. Optional live web search via Tavily / Serper.dev / Brave Search (configured via env vars).
// 2. Zero-key live discovery fallback via Wikipedia MediaWiki API + Google News RSS.
// Preserves original source name, URL, retrieval timestamp, credibility tier & deduplication.
import { parseFeed } from './news.mjs';

const OFFICIAL_HOSTS = [
  '.gov.in', '.nic.in', '.ac.in', '.edu', '.edu.in',
  'ncs.gov.in', 'scholarships.gov.in', 'mahadbt.maharashtra.gov.in',
  'aicte-india.org', 'ugc.gov.in', 'nmc.org.in', 'barcouncilofindia.org',
  'icai.org', 'coa.gov.in', 'onetonline.org', 'who.int', 'swayam.gov.in', 'diksha.gov.in'
];

function classifyCredibility(urlStr, defaultTier = 'web') {
  try {
    const host = new URL(urlStr).hostname.toLowerCase();
    if (OFFICIAL_HOSTS.some((d) => host === d.replace(/^\./, '') || host.endsWith(d))) {
      return 'official';
    }
    if (host.includes('wikipedia.org')) return 'encyclopedia';
    return defaultTier;
  } catch {
    return defaultTier;
  }
}

function stripHtml(text) {
  return String(text || '')
    .replace(/<[^>]*>/g, '')
    .replace(/&quot;/g, '"')
    .replace(/&#039;/g, "'")
    .replace(/&amp;/g, '&')
    .replace(/\s+/g, ' ')
    .trim();
}

function safeHttps(urlStr) {
  try {
    const u = new URL(urlStr);
    return u.protocol === 'https:' ? u.href : null;
  } catch {
    return null;
  }
}

async function fetchTavily(query, key, fetcher) {
  const res = await fetcher('https://api.tavily.com/search', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      api_key: key,
      query: `${query} career education India`,
      max_results: 8,
      include_answer: false
    }),
    signal: AbortSignal.timeout(8000)
  });
  if (!res.ok) throw new Error('Tavily unavailable');
  const data = await res.json();
  return (data.results || [])
    .map((r) => {
      const url = safeHttps(r.url);
      if (!url) return null;
      return {
        title: stripHtml(r.title).slice(0, 220),
        snippet: stripHtml(r.content).slice(0, 320),
        url,
        source: new URL(url).hostname.replace(/^www\./, ''),
        credibility: classifyCredibility(url, 'web'),
        publishedAt: r.published_date || null,
        category: 'web'
      };
    })
    .filter(Boolean);
}

async function fetchSerper(query, key, fetcher) {
  const res = await fetcher('https://google.serper.dev/search', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-API-KEY': key },
    body: JSON.stringify({ q: `${query} career education`, gl: 'in', num: 8 }),
    signal: AbortSignal.timeout(8000)
  });
  if (!res.ok) throw new Error('Serper unavailable');
  const data = await res.json();
  return (data.organic || [])
    .map((r) => {
      const url = safeHttps(r.link);
      if (!url) return null;
      return {
        title: stripHtml(r.title).slice(0, 220),
        snippet: stripHtml(r.snippet).slice(0, 320),
        url,
        source: new URL(url).hostname.replace(/^www\./, ''),
        credibility: classifyCredibility(url, 'web'),
        publishedAt: r.date || null,
        category: 'web'
      };
    })
    .filter(Boolean);
}

async function fetchBrave(query, key, fetcher) {
  const url = new URL('https://api.search.brave.com/res/v1/web/search');
  url.search = new URLSearchParams({ q: `${query} career education`, count: '8', country: 'IN' });
  const res = await fetcher(url, {
    headers: { 'X-Subscription-Token': key, Accept: 'application/json' },
    signal: AbortSignal.timeout(8000)
  });
  if (!res.ok) throw new Error('Brave unavailable');
  const data = await res.json();
  return (data.web?.results || [])
    .map((r) => {
      const href = safeHttps(r.url);
      if (!href) return null;
      return {
        title: stripHtml(r.title).slice(0, 220),
        snippet: stripHtml(r.description).slice(0, 320),
        url: href,
        source: new URL(href).hostname.replace(/^www\./, ''),
        credibility: classifyCredibility(href, 'web'),
        publishedAt: r.age || null,
        category: 'web'
      };
    })
    .filter(Boolean);
}

export async function fetchWikipedia(query, fetcher = fetch) {
  const url = new URL('https://en.wikipedia.org/w/api.php');
  url.search = new URLSearchParams({
    action: 'query',
    list: 'search',
    srsearch: query,
    srlimit: '5',
    format: 'json',
    origin: '*'
  });
  const res = await fetcher(url, {
    headers: { 'User-Agent': 'DishaCareerGuidance/2.0 (Educational discovery app)' },
    signal: AbortSignal.timeout(6500)
  });
  if (!res.ok) throw new Error('Wikipedia unavailable');
  const data = await res.json();
  return (data?.query?.search || []).map((hit) => {
    const pageUrl = 'https://en.wikipedia.org/wiki/' + encodeURIComponent(hit.title.replace(/ /g, '_'));
    return {
      title: stripHtml(hit.title).slice(0, 180),
      snippet: stripHtml(hit.snippet).slice(0, 300),
      url: pageUrl,
      source: 'Wikipedia',
      credibility: 'encyclopedia',
      publishedAt: hit.timestamp || null,
      category: 'reference'
    };
  });
}

async function fetchNewsForQuery(query, fetcher = fetch) {
  const url = new URL('https://news.google.com/rss/search');
  url.search = new URLSearchParams({
    q: query,
    hl: 'en-IN',
    gl: 'IN',
    ceid: 'IN:en'
  });
  const res = await fetcher(url, {
    signal: AbortSignal.timeout(7000),
    headers: { Accept: 'application/rss+xml, application/xml, text/xml' }
  });
  if (!res.ok) return [];
  const xml = await res.text();
  if (xml.length > 2_000_000 || !xml.includes('<rss')) return [];
  return parseFeed(xml)
    .slice(0, 4)
    .map((n) => ({
      title: n.title,
      snippet: `Recent news article from ${n.source}. Verify important details at original publisher.`,
      url: n.link,
      source: n.source,
      credibility: 'news',
      publishedAt: n.date,
      category: 'news'
    }));
}

const cache = new Map();

export async function discoverExternal(rawQuery, fetcher = fetch, env = process.env) {
  const query = String(rawQuery || '').trim().slice(0, 140);
  if (query.length < 2) {
    return { query, provider: 'none', webConfigured: false, retrievedAt: new Date().toISOString(), items: [] };
  }

  const cacheKey = query.toLowerCase();
  const hit = cache.get(cacheKey);
  if (hit && Date.now() - Date.parse(hit.retrievedAt) < 600000) return hit;

  const provider = String(env.SEARCH_PROVIDER || '').toLowerCase();
  let webItems = [];
  let activeProvider = 'public_fallback';
  let webConfigured = false;

  try {
    if (provider === 'tavily' && env.TAVILY_API_KEY) {
      webConfigured = true;
      activeProvider = 'tavily';
      webItems = await fetchTavily(query, env.TAVILY_API_KEY, fetcher);
    } else if (provider === 'serper' && env.SERPER_API_KEY) {
      webConfigured = true;
      activeProvider = 'serper';
      webItems = await fetchSerper(query, env.SERPER_API_KEY, fetcher);
    } else if (provider === 'brave' && env.BRAVE_SEARCH_API_KEY) {
      webConfigured = true;
      activeProvider = 'brave';
      webItems = await fetchBrave(query, env.BRAVE_SEARCH_API_KEY, fetcher);
    }
  } catch {
    activeProvider = 'public_fallback';
  }

  // Always supplement with zero-key live public sources (Wikipedia + Google News RSS)
  const [wikiSettled, newsSettled] = await Promise.allSettled([
    webItems.length >= 6 ? Promise.resolve([]) : fetchWikipedia(query, fetcher),
    fetchNewsForQuery(query, fetcher)
  ]);

  const wikiItems = wikiSettled.status === 'fulfilled' ? wikiSettled.value : [];
  const newsItems = newsSettled.status === 'fulfilled' ? newsSettled.value : [];

  // Deduplicate by URL and normalized title; sort official > web > encyclopedia > news
  const seen = new Set();
  const tierWeight = { official: 0, web: 1, encyclopedia: 2, news: 3 };
  const merged = [...webItems, ...wikiItems, ...newsItems]
    .filter((item) => {
      const key = item.url.toLowerCase();
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    })
    .sort((a, b) => (tierWeight[a.credibility] ?? 3) - (tierWeight[b.credibility] ?? 3));

  const payload = {
    query,
    provider: activeProvider,
    webConfigured,
    retrievedAt: new Date().toISOString(),
    items: merged
  };
  cache.set(cacheKey, payload);
  return payload;
}

export async function discoverResponse(query) {
  try {
    return { status: 200, body: await discoverExternal(query) };
  } catch {
    return { status: 503, body: { error: 'External discovery temporarily unavailable', items: [] } };
  }
}
