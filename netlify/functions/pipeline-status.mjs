import { getPipelineSnapshot, runAllLiveSyncs, runProviderSync } from '../../server/dataPipeline/engine.mjs';

export const handler = async (event) => {
  const method = event.httpMethod || 'GET';

  if (method === 'GET') {
    return {
      statusCode: 200,
      headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
      body: JSON.stringify({ ...getPipelineSnapshot(), manualSyncAllowed: false })
    };
  }

  if (method === 'POST') {
    const secret = process.env.SYNC_CRON_SECRET;
    {
      const provided = event.headers?.['x-sync-secret'] || event.headers?.authorization?.replace(/^Bearer\s+/i, '');
      if (!secret || provided !== secret) {
        return {
          statusCode: 401,
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ error: 'Unauthorized sync trigger' })
        };
      }
    }

    let body = {};
    try {
      body = event.body ? JSON.parse(event.body) : {};
    } catch {}

    const results = body.providerId
      ? [await runProviderSync(body.providerId)]
      : await runAllLiveSyncs();

    return {
      statusCode: 200,
      headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
      body: JSON.stringify({ results, snapshot: { ...getPipelineSnapshot(), manualSyncAllowed: false } })
    };
  }

  return { statusCode: 405, body: JSON.stringify({ error: 'Method not allowed' }) };
};
