import React, { useEffect, useState } from 'react';
import { tr } from '../data.js';
import { computeEvalMetrics } from '../engine/recommend.js';
import { PageHeader, Notice, Button } from '../components/ui.jsx';

export default function AdminPage({
  lang,
  evalEvents,
  assessmentComplete,
  shortlistCount,
  goalsCount,
  activeRoadmapsCount
}) {
  const t = (s) => tr(s, lang);
  const metrics = computeEvalMetrics(evalEvents);
  const [pipeline, setPipeline] = useState(null);
  const [syncing, setSyncing] = useState(false);
  const [syncError, setSyncError] = useState(null);

  const loadStatus = async () => {
    try {
      const res = await fetch('./api/pipeline/status', { cache: 'no-store' });
      if (!res.ok) throw new Error('Pipeline status endpoint unavailable');
      setPipeline(await res.json());
      setSyncError(null);
    } catch {
      setSyncError('Pipeline monitoring endpoint is unavailable on static-only hosting.');
    }
  };

  useEffect(() => {
    loadStatus();
  }, []);

  const triggerSync = async (providerId = null) => {
    setSyncing(true);
    setSyncError(null);
    try {
      const res = await fetch('./api/pipeline/run', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(providerId ? { providerId } : {})
      });
      if (!res.ok) throw new Error(`Sync trigger returned HTTP ${res.status}`);
      const data = await res.json();
      if (data.snapshot) setPipeline(data.snapshot);
    } catch (err) {
      setSyncError(String(err?.message || 'Manual sync failed'));
    } finally {
      setSyncing(false);
    }
  };

  const badgeClass = (status) => {
    if (status === 'healthy') return 'success';
    if (status === 'failed') return 'warning';
    if (status === 'idle_ready') return 'info';
    return '';
  };

  return (
    <>
      <PageHeader
        lang={lang}
        theme="exams"
        eyebrow="Live operations|लाइव संचालन|थेट संचालन"
        title="Data Infrastructure & NGO Admin Console|डेटा इन्फ्रास्ट्रक्चर और NGO एडमिन|डेटा इन्फ्रास्ट्रक्चर व NGO ॲडमिन"
        desc="Live automated provider health, sync runs, and real device telemetry — zero simulated updates or fake student stats.|स्वचालित डेटा स्रोतों की वास्तविक स्थिति और स्थानीय आँकड़े।|स्वयंचलित डेटा स्रोतांची प्रत्यक्ष स्थिती व स्थानिक आकडेवारी."
      />

      {/* Real Automated Pipeline Monitoring */}
      <section className="panel">
        <div className="match-head">
          <div>
            <h2>{t('Automated data provider registry|स्वचालित डेटा स्रोत रजिस्ट्री|स्वयंचलित डेटा स्रोत नोंदणी')}</h2>
            <p>
              {pipeline
                ? `Persistence mode: ${pipeline.persistence} · ${pipeline.summary.totalProviders} registered providers`
                : 'Loading live provider registry…'}
            </p>
          </div>
          <Button onClick={() => triggerSync(null)} disabled={syncing || !pipeline?.manualSyncAllowed}>
            {syncing ? 'Running live sync…' : '↻ Run live sync now'}
          </Button>
        </div>

        {pipeline && !pipeline.manualSyncAllowed && <p className="muted">Manual provider sync is restricted to authorized backend requests in production.</p>}
        {syncError && <div className="notice">{syncError}</div>}

        {pipeline && (
          <>
            <div className="stat-grid">
              <div className="panel stat-card">
                <small>Registered providers</small>
                <strong>{pipeline.summary.totalProviders}</strong>
              </div>
              <div className="panel stat-card">
                <small>Ready / healthy</small>
                <strong>{pipeline.summary.readyOrLive}</strong>
              </div>
              <div className="panel stat-card">
                <small>Awaiting key / dataset</small>
                <strong>{pipeline.summary.awaitingSetup}</strong>
              </div>
              <div className="panel stat-card">
                <small>Failed sources</small>
                <strong>{pipeline.summary.failed}</strong>
              </div>
            </div>

            <div className="table-scroll">
              <table>
                <thead>
                  <tr>
                    <th>Provider</th>
                    <th>Category / Country</th>
                    <th>Status / Freshness</th>
                    <th>Schedule</th>
                    <th>Last Attempt / Success</th>
                    <th>Records (Ret / Proc / Rej)</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {pipeline.providers.map((p) => (
                    <tr key={p.providerId}>
                      <td>
                        <strong>{p.name}</strong>
                        <br />
                        <small>{p.reliabilityTier}</small>
                        {p.error && (
                          <>
                            <br />
                            <small style={{ color: 'var(--warning)' }}>{p.error}</small>
                          </>
                        )}
                      </td>
                      <td>{p.category}<br /><small>{p.country}</small></td>
                      <td>
                        <span className={'badge ' + badgeClass(p.status)}>{p.status}</span>
                        <br />
                        <small>{p.freshnessState}</small>
                      </td>
                      <td><small>{p.schedule}</small></td>
                      <td>
                        <small>
                          Try: {p.lastAttemptedAt ? new Date(p.lastAttemptedAt).toLocaleString('en-IN') : 'Never'}
                          <br />
                          OK: {p.lastSucceededAt ? new Date(p.lastSucceededAt).toLocaleString('en-IN') : 'Never'}
                        </small>
                      </td>
                      <td>
                        <small>{p.recordsRetrieved} / {p.recordsProcessed} / {p.recordsRejected}</small>
                      </td>
                      <td>
                        <button
                          type="button"
                          className="mini-btn"
                          disabled={syncing || !pipeline?.manualSyncAllowed || p.accessMode === 'scheduled_dataset'}
                          onClick={() => triggerSync(p.providerId)}
                        >
                          Sync
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {pipeline.recentRuns.length > 0 && (
              <div>
                <h3>Recent real sync runs</h3>
                <ul className="clean-list">
                  {pipeline.recentRuns.slice(0, 6).map((run) => (
                    <li key={run.runId}>
                      <strong>{run.providerId}</strong> — {run.status} ({run.recordsProcessed} processed, {run.duplicatesSkipped} dupes skipped, {run.recordsRejected} rejected) at{' '}
                      {new Date(run.lastAttemptedAt).toLocaleTimeString('en-IN')}
                      {run.error ? ` — ${run.error}` : ''}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </>
        )}
      </section>

      {/* Local Device Student Telemetry */}
      <div className="stat-grid">
        <div className="panel stat-card">
          <small>{t('Assessment completed|आकलन पूर्ण|चाचणी पूर्ण')}</small>
          <strong>{assessmentComplete ? 'Yes' : 'No'}</strong>
        </div>
        <div className="panel stat-card">
          <small>{t('Shortlisted items|सहेजी गई चीज़ें|जतन केलेले घटक')}</small>
          <strong>{shortlistCount}</strong>
        </div>
        <div className="panel stat-card">
          <small>{t('Personal goals|व्यक्तिगत लक्ष्य|वैयक्तिक उद्दिष्टे')}</small>
          <strong>{goalsCount}</strong>
        </div>
        <div className="panel stat-card">
          <small>{t('Active roadmaps|सक्रिय रोडमैप|सक्रिय मार्ग')}</small>
          <strong>{activeRoadmapsCount}</strong>
        </div>
      </div>

      <section className="panel">
        <h2>{t('Recommendation evaluation log (actual local events)|सुझाव मूल्यांकन लॉग|सूचना मूल्यमापन नोंदी')}</h2>
        <div className="detail-grid">
          <div>
            <p><strong>Total events:</strong> {metrics.total}</p>
            <p><strong>Interested feedback:</strong> {metrics.interested}</p>
            <p><strong>Explored feedback:</strong> {metrics.explored}</p>
            <p><strong>Not-interested feedback:</strong> {metrics.not_interested}</p>
          </div>
          <div>
            <p><strong>Saves logged:</strong> {metrics.saves}</p>
            <p><strong>CTR:</strong> {metrics.ctr === null ? 'N/A (no impressions logged yet)' : `${(metrics.ctr * 100).toFixed(1)}%`}</p>
            <p><strong>Save rate:</strong> {metrics.saveRate === null ? 'N/A (no clicks logged yet)' : `${(metrics.saveRate * 100).toFixed(1)}%`}</p>
          </div>
        </div>
      </section>

      <Notice>
        {t(
          'Production cron schedule: Netlify Scheduled Function runs every 6 hours (0 */6 * * *). Protect manual triggers in production by setting SYNC_CRON_SECRET. No fabricated NGO student numbers or simulated sync logs are displayed.|उत्पादन में Netlify Scheduled Function हर 6 घंटे में चलती है। कोई नकली आँकड़े नहीं दिखाए जाते।|उत्पादनात Netlify Scheduled Function दर 6 तासांनी चालते. बनावट आकडेवारी दाखवलेली नाही.'
        )}
      </Notice>
    </>
  );
}
