import test from 'node:test';
import assert from 'node:assert/strict';
import { discoverExternal } from './discover.mjs';

test('discoverExternal falls back cleanly to zero-key Wikipedia + RSS when no search key is set', async () => {
  const mockFetch = async (url) => {
    const u = String(url);
    if (u.includes('wikipedia.org')) {
      return {
        ok: true,
        json: async () => ({
          query: {
            search: [
              { title: 'Bioinformatics', snippet: '<span>Field combining biology and CS</span>', timestamp: '2026-12-01T00:00:00Z' }
            ]
          }
        })
      };
    }
    if (u.includes('news.google.com')) {
      return {
        ok: true,
        text: async () =>
          '<rss><channel><item><title>Bioinformatics boom - Science Daily</title><link>https://example.org/bio</link><pubDate>Thu, 17 Dec 2026 12:00:00 GMT</pubDate><source>Science Daily</source></item></channel></rss>'
      };
    }
    return { ok: false };
  };

  const result = await discoverExternal('bioinformatics', mockFetch, {});
  assert.equal(result.webConfigured, false);
  assert.equal(result.provider, 'public_fallback');
  assert.ok(result.items.some((i) => i.source === 'Wikipedia' && i.credibility === 'encyclopedia'));
  assert.ok(result.items.some((i) => i.credibility === 'news'));
});

test('discoverExternal uses Tavily when configured and ranks official .gov.in sources first', async () => {
  const mockFetch = async (url) => {
    const u = String(url);
    if (u.includes('api.tavily.com')) {
      return {
        ok: true,
        json: async () => ({
          results: [
            { title: 'Blog guide', url: 'https://blog.example.com/guide', content: 'General info' },
            { title: 'Official NSP', url: 'https://scholarships.gov.in/All-Scholarships', content: 'Official portal' }
          ]
        })
      };
    }
    return { ok: false, json: async () => ({}), text: async () => '' };
  };

  const result = await discoverExternal('national scholarship', mockFetch, {
    SEARCH_PROVIDER: 'tavily',
    TAVILY_API_KEY: 'test-key-not-real'
  });
  assert.equal(result.webConfigured, true);
  assert.equal(result.provider, 'tavily');
  assert.equal(result.items[0].credibility, 'official');
});
