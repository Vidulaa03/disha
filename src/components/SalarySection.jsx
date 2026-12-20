import React, { useEffect, useState } from 'react';
import { tr } from '../data.js';

const COUNTRIES = [
  ['IN', 'India', 'INR', 'https://www.ncs.gov.in/', 'National Career Service (NCS)'],
  ['US', 'United States', 'USD', 'https://www.bls.gov/oes/', 'U.S. Bureau of Labor Statistics (OEWS)'],
  ['GB', 'United Kingdom', 'GBP', 'https://www.ons.gov.uk/', 'Office for National Statistics (ONS)'],
  ['CA', 'Canada', 'CAD', 'https://www.jobbank.gc.ca/', 'Canada Job Bank (ESDC)'],
  ['AU', 'Australia', 'AUD', 'https://www.jobsandskills.gov.au/', 'Jobs and Skills Australia']
];

const BAND_LABELS = {
  entry: 'Entry-level',
  mid_3_5: '3–5 yrs experience',
  mid_6_10: '6–10 yrs experience',
  senior_10_plus: '10+ yrs senior',
  all_levels: 'All experience levels'
};

export default function SalarySection({ career, lang }) {
  const t = (s) => tr(s, lang);
  const [country, setCountry] = useState('IN');
  const [state, setState] = useState({ status: 'loading', records: [] });

  const isEntrepreneurial = ['entrepreneur', 'photographer', 'filmmaker', 'copywriter', 'talent-manager', 'sports-agent'].includes(career.id);

  useEffect(() => {
    let active = true;
    setState({ status: 'loading', records: [] });
    fetch(`/api/salaries?careerId=${encodeURIComponent(career.id)}&country=${country}`, { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((data) => {
        if (!active) return;
        setState({ status: data.records?.length ? 'ready' : 'unavailable', records: data.records || [] });
      })
      .catch(() => {
        if (active) setState({ status: 'unavailable', records: [] });
      });
    return () => { active = false; };
  }, [career.id, country]);

  const activeCountry = COUNTRIES.find((c) => c[0] === country) || COUNTRIES[0];
  const fmt = (n, cur) =>
    n === null || n === undefined
      ? null
      : new Intl.NumberFormat('en-IN', { style: 'currency', currency: cur, maximumFractionDigits: 0 }).format(n);

  return (
    <section className="panel salary-panel">
      <div>
        <span className="eyebrow">{t('TRANSPARENT COMPENSATION DATA|पारदर्शी वेतन डेटा|पारदर्शक वेतन माहिती')}</span>
        <h2>{t('Salary and Earning Potential|वेतन और कमाई की संभावना|वेतन आणि कमाईची क्षमता')}</h2>
        <p>
          {t(
            'Country-specific figures only. Disha never converts US salaries into INR or manufactures estimates with AI.|केवल देश-आधारित वास्तविक आँकड़े। दिशा अमेरिकी वेतन को रुपये में नहीं बदलती या AI से अनुमान नहीं बनाती।|फक्त देशानुसार प्रत्यक्ष आकडेवारी. दिशा अमेरिकन वेतनाचे रुपयात रूपांतर करत नाही.'
          )}
        </p>
      </div>

      <div className="pills" role="tablist" aria-label="Salary country">
        {COUNTRIES.map(([code, label]) => (
          <button
            type="button"
            role="tab"
            aria-selected={country === code}
            key={code}
            className={country === code ? 'selected' : ''}
            onClick={() => setCountry(code)}
          >
            {label}
          </button>
        ))}
      </div>

      {isEntrepreneurial && (
        <div className="notice">
          <strong>Variable / independent income:</strong> Earnings for entrepreneurial, freelance, or commission-based roles vary widely based on business performance, clients, location, experience, and market demand. There is no fixed standard salary.
        </div>
      )}

      {state.status === 'loading' && <p className="muted">Checking verified {activeCountry[1]} salary records…</p>}

      {state.status === 'unavailable' && (
        <div className="salary-empty">
          <strong>Salary information currently unavailable</strong>
          <p>
            No verified, published {activeCountry[1]} ({activeCountry[2]}) compensation record is loaded for <strong>{career.title}</strong> yet.
            {country === 'US' && ' Connect a free BLS_API_KEY on the server to pull live official OEWS annual wage data.'}
            {country === 'IN' && ' Indian wage data requires verified local datasets (NCS / PLFS / audited surveys) — never converted from USD.'}
          </p>
          <a href={activeCountry[3]} target="_blank" rel="noopener noreferrer">
            Check official {activeCountry[4]} portal ↗
          </a>
        </div>
      )}

      {state.status === 'ready' && (
        <div className="career-grid">
          {state.records.map((r, i) => {
            const isOld = r.publicationDate && Date.now() - Date.parse(r.publicationDate) > 2 * 365 * 86400 * 1000;
            return (
              <article className="career-card" key={i}>
                <div className="result-badges">
                  <span className="badge info">{BAND_LABELS[r.experienceBand] || r.experienceBand}</span>
                  <span className="badge">{r.grossOrNet} · {r.compType.replace('_', ' ')}</span>
                  {r.isProxyEstimate && <span className="badge warning">Proxy estimate (comparable role)</span>}
                  {isOld && <span className="badge warning">Older dataset</span>}
                </div>
                {r.medianSalary !== null && (
                  <p><strong>Median ({r.salaryPeriod}):</strong> {fmt(r.medianSalary, r.currency)}</p>
                )}
                {r.meanSalary !== null && (
                  <p><strong>Mean ({r.salaryPeriod}):</strong> {fmt(r.meanSalary, r.currency)}</p>
                )}
                {(r.minSalary !== null || r.maxSalary !== null) && (
                  <p><strong>Range:</strong> {fmt(r.minSalary, r.currency) || '—'} – {fmt(r.maxSalary, r.currency) || '—'}</p>
                )}
                {r.variableCompNote && <small>{r.variableCompNote}</small>}
                <small>
                  Region: {r.region} · Published: {r.publicationDate ? new Date(r.publicationDate).getFullYear() : 'N/A'} · Checked:{' '}
                  {r.lastVerifiedAt ? new Date(r.lastVerifiedAt).toLocaleDateString('en-IN') : 'N/A'}
                </small>
                <a href={r.sourceUrl} target="_blank" rel="noopener noreferrer">
                  Source ({r.sourceProviderId}) ↗
                </a>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
