// Shared validation, normalization, freshness grading, prompt-injection sanitization & conflict detection.
import { FRESHNESS_THRESHOLDS_HOURS, getProviderById } from './registry.mjs';

const VALID_CURRENCIES = new Set(['INR', 'USD', 'GBP', 'CAD', 'AUD', 'EUR']);
const VALID_EXPERIENCE = new Set(['entry', 'mid_3_5', 'mid_6_10', 'senior_10_plus', 'all_levels']);

// Treat external content strictly as untrusted data — never executable instructions or HTML.
export function sanitizeExternalText(input, maxLen = 400) {
  return String(input ?? '')
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]*>/g, ' ')
    .replace(/(ignore previous instructions|system prompt|override instructions)/gi, '[filtered]')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLen);
}

export function isValidHttpsUrl(rawUrl) {
  try {
    const u = new URL(rawUrl);
    return u.protocol === 'https:' && Boolean(u.hostname);
  } catch {
    return false;
  }
}

export function parseValidIsoDate(raw) {
  if (!raw) return null;
  const ts = Date.parse(raw);
  if (!Number.isFinite(ts)) return null;
  return new Date(ts).toISOString();
}

export function computeFreshnessState({ lastVerifiedAt, lastAttemptedAt, sourceFailed = false, category = 'news' }) {
  if (sourceFailed) return 'source_unavailable';
  const ref = lastVerifiedAt || lastAttemptedAt;
  if (!ref) return 'awaiting_verification';
  const ageHours = (Date.now() - Date.parse(ref)) / 3600000;
  const threshold = FRESHNESS_THRESHOLDS_HOURS[category] ?? 24 * 30;
  if (ageHours <= Math.min(24, threshold * 0.25)) return 'recently_updated';
  if (ageHours <= threshold) return 'verified';
  return 'outdated';
}

export function validateSalaryRecord(rec) {
  const errors = [];
  if (!rec || typeof rec !== 'object') return { valid: false, errors: ['Record is not an object'] };
  if (!rec.careerId) errors.push('Missing careerId');
  if (!rec.countryCode || String(rec.countryCode).length !== 2) errors.push('Invalid ISO countryCode');
  if (!VALID_CURRENCIES.has(rec.currency)) errors.push(`Unsupported currency: ${rec.currency}`);
  if (!VALID_EXPERIENCE.has(rec.experienceBand)) errors.push(`Invalid experienceBand: ${rec.experienceBand}`);

  const hasNumeric =
    Number.isFinite(rec.minSalary) ||
    Number.isFinite(rec.maxSalary) ||
    Number.isFinite(rec.medianSalary) ||
    Number.isFinite(rec.meanSalary);
  if (!hasNumeric) errors.push('At least one numeric salary value is required');
  if (Number.isFinite(rec.minSalary) && rec.minSalary < 0) errors.push('Negative minSalary');
  if (Number.isFinite(rec.maxSalary) && Number.isFinite(rec.minSalary) && rec.maxSalary < rec.minSalary) {
    errors.push('maxSalary cannot be lower than minSalary');
  }
  if (!isValidHttpsUrl(rec.sourceUrl)) errors.push('Invalid or non-HTTPS sourceUrl');
  if (!getProviderById(rec.sourceProviderId)) errors.push(`Unregistered sourceProviderId: ${rec.sourceProviderId}`);

  return { valid: errors.length === 0, errors };
}

export function validateNewsRecord(rec) {
  const errors = [];
  if (!rec?.title || !String(rec.title).trim()) errors.push('Missing headline');
  if (!isValidHttpsUrl(rec.link || rec.url)) errors.push('Invalid or non-HTTPS URL');
  if (!rec.source) errors.push('Missing publisher source');
  return { valid: errors.length === 0, errors };
}

export function validateScholarshipRecord(rec) {
  const errors = [];
  if (!rec?.id || !rec?.name) errors.push('Missing scholarship id or name');
  if (!isValidHttpsUrl(rec.officialUrl)) errors.push('Invalid or non-HTTPS officialUrl');
  if (rec.deadlineDate && !parseValidIsoDate(rec.deadlineDate)) errors.push('Invalid deadlineDate');
  return { valid: errors.length === 0, errors };
}

export function validateExamRecord(rec) {
  const errors = [];
  if (!rec?.id || !rec?.name) errors.push('Missing exam id or name');
  if (rec.officialUrl && !isValidHttpsUrl(rec.officialUrl)) errors.push('Invalid officialUrl');
  if (rec.examDate && !parseValidIsoDate(rec.examDate)) errors.push('Invalid examDate');
  return { valid: errors.length === 0, errors };
}

export function classifyScholarshipStatus(rec, nowMs = Date.now()) {
  if (!rec) return 'awaiting_confirmation';
  if (rec.paused) return 'paused';
  const opens = rec.opensAt ? Date.parse(rec.opensAt) : null;
  const closes = rec.deadlineDate ? Date.parse(rec.deadlineDate) : null;
  if (closes && Number.isFinite(closes) && closes < nowMs) return 'closed';
  if (opens && Number.isFinite(opens) && opens > nowMs) return 'upcoming';
  if (opens || closes) return 'open';
  return 'awaiting_confirmation';
}

// Preserve multiple salary sources and flag discrepancies instead of picking the highest number.
export function detectSalaryDiscrepancies(records = [], thresholdRatio = 0.25) {
  const groups = new Map();
  for (const r of records) {
    const key = `${r.careerId}:${r.countryCode}:${r.experienceBand}`;
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(r);
  }
  const flagged = [];
  for (const [key, list] of groups.entries()) {
    if (list.length < 2) continue;
    const refs = list
      .map((r) => r.medianSalary ?? r.meanSalary ?? (Number.isFinite(r.minSalary) && Number.isFinite(r.maxSalary) ? (r.minSalary + r.maxSalary) / 2 : null))
      .filter((v) => Number.isFinite(v) && v > 0);
    if (refs.length < 2) continue;
    const minRef = Math.min(...refs);
    const maxRef = Math.max(...refs);
    const spread = (maxRef - minRef) / minRef;
    if (spread >= thresholdRatio) {
      flagged.push({ key, spreadRatio: Number(spread.toFixed(3)), records: list });
    }
  }
  return flagged;
}

export function dedupeByKey(records, getKey) {
  const seen = new Set();
  const unique = [];
  let duplicatesSkipped = 0;
  for (const rec of records) {
    const key = getKey(rec);
    if (!key || seen.has(key)) {
      duplicatesSkipped++;
      continue;
    }
    seen.add(key);
    unique.push(rec);
  }
  return { unique, duplicatesSkipped };
}
