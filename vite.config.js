import { defineConfig } from 'vite';
import { newsResponse } from './server/news.mjs';
import { discoverResponse } from './server/discover.mjs';
import {
  getPipelineSnapshot,
  runAllLiveSyncs,
  runProviderSync,
  getSalariesForCareer
} from './server/dataPipeline/engine.mjs';

const middleware = (server) => {
  server.middlewares.use(async (req, res, next) => {
    const url = new URL(req.url, 'http://localhost');
    const sendJson = (status, body) => {
      res.statusCode = status;
      res.setHeader('content-type', 'application/json');
      res.setHeader('cache-control', 'no-store');
      res.end(JSON.stringify(body));
    };

    if (url.pathname === '/api/news') {
      const result = await newsResponse(url.searchParams.get('field') || 'tech');
      return sendJson(result.status, result.body);
    }
    if (url.pathname === '/api/discover') {
      const result = await discoverResponse(url.searchParams.get('q') || '');
      return sendJson(result.status, result.body);
    }
    if (url.pathname === '/api/pipeline/status') {
      return sendJson(200, { ...getPipelineSnapshot(), manualSyncAllowed: true });
    }
    if (url.pathname === '/api/pipeline/run' && req.method === 'POST') {
      let body = '';
      req.on('data', (chunk) => { body += chunk; });
      req.on('end', async () => {
        let parsed = {};
        try { parsed = body ? JSON.parse(body) : {}; } catch {}
        try {
          const results = parsed.providerId
            ? [await runProviderSync(parsed.providerId)]
            : await runAllLiveSyncs();
          sendJson(200, { results, snapshot: { ...getPipelineSnapshot(), manualSyncAllowed: true } });
        } catch (err) {
          sendJson(400, { error: String(err?.message || err) });
        }
      });
      return;
    }
    if (url.pathname === '/api/salaries') {
      const careerId = url.searchParams.get('careerId') || '';
      const country = (url.searchParams.get('country') || '').toUpperCase();
      let records = getSalariesForCareer(careerId);
      if (country) records = records.filter((r) => r.countryCode === country);
      return sendJson(200, {
        careerId,
        country: country || 'ALL',
        available: records.length > 0,
        records,
        note: records.length ? 'Country-specific official source data.' : 'Salary information currently unavailable'
      });
    }
    next();
  });
};

export default defineConfig({
  base: './',
  plugins: [
    {
      name: 'disha-api',
      configureServer: middleware,
      configurePreviewServer: middleware
    }
  ]
});
