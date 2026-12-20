// Netlify Scheduled Function — runs automatically every 6 hours independently of student traffic.
import { runAllLiveSyncs } from '../../server/dataPipeline/engine.mjs';

export const config = {
  schedule: '0 */6 * * *'
};

export default async function handler() {
  const results = await runAllLiveSyncs();
  return new Response(JSON.stringify({ ranAt: new Date().toISOString(), results }), {
    status: 200,
    headers: { 'Content-Type': 'application/json' }
  });
}
