import { discoverResponse } from '../../server/discover.mjs';

export const handler = async (event) => {
  const q = event.queryStringParameters?.q || '';
  const result = await discoverResponse(q);
  return {
    statusCode: result.status,
    headers: {
      'Content-Type': 'application/json',
      'Cache-Control': result.status === 200 ? 'public, max-age=300' : 'no-store'
    },
    body: JSON.stringify(result.body)
  };
};
