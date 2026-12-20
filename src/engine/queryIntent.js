// Natural-language query understanding, synonym expansion, typo tolerance, and autocomplete.
import { ALL_CAREERS, CAREER_FAMILIES } from '../data/careers/index.js';
import { COURSES, EXAMS_RICH, SCHOLARSHIPS_RICH } from '../data/catalog.js';

const STOP_WORDS = new Set([
  'what', 'which', 'who', 'where', 'when', 'how', 'can', 'could', 'should', 'i', 'me', 'my',
  'a', 'an', 'the', 'to', 'for', 'of', 'in', 'on', 'with', 'and', 'or', 'after', 'do', 'is',
  'are', 'be', 'become', 'pursue', 'study', 'studying', 'about', 'some', 'good', 'best', 'careers',
  'career', 'jobs', 'job', 'options', 'paths', 'path', 'roles', 'role', 'combining', 'combine',
  'from', 'families', 'students', 'student', 'offering', 'courses', 'course'
]);

export const SYNONYMS = {
  ai: ['artificial intelligence', 'machine learning', 'ai'],
  ml: ['machine learning', 'ai'],
  coding: ['software', 'developer', 'programming'],
  code: ['software', 'developer'],
  programming: ['software', 'developer'],
  dev: ['developer', 'software'],
  bio: ['biology', 'biotech'],
  biotech: ['biotechnology', 'biology'],
  maths: ['math', 'mathematics'],
  mathematics: ['math', 'quantitative'],
  math: ['mathematics', 'quantitative'],
  psych: ['psychology', 'counselling', 'behavioural'],
  psychology: ['psychology', 'behavioural', 'cognitive', 'counselling'],
  cyber: ['cybersecurity', 'security', 'forensics'],
  infosec: ['cybersecurity', 'security'],
  ux: ['uiux', 'ux', 'researcher', 'design'],
  ui: ['uiux', 'designer', 'design'],
  med: ['doctor', 'medicine', 'healthcare', 'mbbs'],
  medical: ['doctor', 'medicine', 'healthcare', 'mbbs'],
  doctor: ['doctor', 'surgeon', 'mbbs'],
  money: ['finance', 'banking', 'accountant'],
  banking: ['finance', 'business', 'investment'],
  law: ['lawyer', 'legal', 'policy'],
  legal: ['lawyer', 'law'],
  green: ['climate', 'sustainability', 'environment', 'renewable'],
  eco: ['environment', 'climate', 'sustainability'],
  space: ['aerospace', 'astrophysicist', 'space'],
  startup: ['entrepreneur', 'venture', 'product'],
  quant: ['quantitative', 'actuary', 'risk'],
  crypto: ['blockchain'],
  vr: ['ar/vr', 'spatial'],
  ar: ['ar/vr', 'spatial'],
  vet: ['veterinarian', 'animal'],
  food: ['food', 'nutrition'],
  film: ['filmmaker', 'video', 'media'],
  movie: ['filmmaker', 'vfx', 'animation'],
  music: ['sound', 'audio'],
  game: ['game', 'esports'],
  sports: ['sports', 'athletic', 'fitness'],
  aid: ['scholarship', 'funding'],
  funding: ['scholarship', 'fee'],
  loan: ['scholarship', 'funding'],
  scholarships: ['scholarship']
};

const SUBJECT_KEYWORDS = {
  math: ['math', 'maths', 'mathematics', 'stats', 'statistics', 'quantitative', 'calculus'],
  computer: ['computer', 'computing', 'tech', 'technology', 'coding', 'software', 'ai', 'data', 'cyber', 'programming'],
  biology: ['biology', 'bio', 'life science', 'genetics', 'medicine', 'health', 'biotech', 'nature', 'environment', 'climate'],
  physics: ['physics', 'engineering', 'mechanics', 'space', 'robotics', 'energy', 'electronics'],
  business: ['business', 'commerce', 'finance', 'management', 'economics', 'marketing', 'startup', 'accounting'],
  art: ['art', 'design', 'creative', 'drawing', 'animation', 'fashion', 'film', 'media', 'music'],
  language: ['language', 'writing', 'english', 'literature', 'communication', 'journalism', 'law'],
  society: ['society', 'psychology', 'psych', 'history', 'civics', 'social', 'policy', 'economics', 'human'],
  workshop: ['workshop', 'hands-on', 'practical', 'repair', 'machines', 'trade', 'iti']
};

export function levenshtein(a, b) {
  if (a === b) return 0;
  if (!a.length) return b.length;
  if (!b.length) return a.length;
  const row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    let prev = i;
    for (let j = 1; j <= b.length; j++) {
      const next =
        a[i - 1] === b[j - 1]
          ? row[j - 1]
          : 1 + Math.min(row[j - 1], row[j], prev);
      row[j - 1] = prev;
      prev = next;
    }
    row[b.length] = prev;
  }
  return row[b.length];
}

export function fuzzyIncludes(hay, token) {
  if (hay.includes(token)) return true;
  if (token.length < 5) return false;
  const maxDist = token.length >= 8 ? 2 : 1;
  const words = hay.split(/[^a-z0-9]+/).filter((w) => w.length >= 4);
  for (const w of words) {
    if (Math.abs(w.length - token.length) > maxDist) continue;
    if (levenshtein(w, token) <= maxDist) return true;
  }
  return false;
}

export function analyzeQuery(rawQuery) {
  const clean = String(rawQuery || '').toLowerCase().normalize('NFC').trim();
  const rawTokens = clean.split(/[^a-z0-9\u0900-\u097f+/]+/).filter(Boolean);
  const meaningful = rawTokens.filter((t) => !STOP_WORDS.has(t) && t.length >= 2);
  const tokens = meaningful.length ? meaningful : rawTokens;

  // Detect subject combinations in natural-language queries
  const detectedSubjects = [];
  for (const [subId, words] of Object.entries(SUBJECT_KEYWORDS)) {
    if (words.some((w) => (w.includes(' ') ? clean.includes(w) : rawTokens.includes(w)))) {
      detectedSubjects.push(subId);
    }
  }

  // Detect stream / pathway intent
  let detectedPathway = null;
  if (/\bcommerce\b/.test(clean)) detectedPathway = 'commerce';
  else if (/\bscience\b/.test(clean)) detectedPathway = 'science';
  else if (/\b(arts|humanities)\b/.test(clean)) detectedPathway = 'arts';
  else if (/\b(diploma|iti|vocational)\b/.test(clean)) detectedPathway = 'vocational';

  // Detect category intents
  const wantsScholarships = /\b(scholarship|scholarships|funding|low[- ]income|financial aid|loan|stipend|fee waiver)\b/.test(clean);
  const wantsColleges = /\b(college|colleges|university|universities|institute|campus|mumbai|pune|delhi|india|abroad)\b/.test(clean);
  const wantsCourses = /\b(course|courses|degree|degrees|diploma|certification|b\.?tech|bca|mbbs|b\.?des|llb|mba|program)\b/.test(clean);
  const wantsExams = /\b(exam|exams|entrance|jee|neet|cet|clat|upsc|gate|cat|ielts|sat)\b/.test(clean);
  const wantsOpportunities = /\b(internship|apprenticeship|olympiad|competition|fellowship|hackathon|research program)\b/.test(clean);

  // Expand synonyms
  const expanded = Array.from(
    new Set(
      tokens.flatMap((t) => [t, ...(SYNONYMS[t] || [])])
    )
  );

  // Intent summary label for transparent UI feedback
  let intentLabel = null;
  if (detectedSubjects.length >= 2) {
    intentLabel = `Detected interdisciplinary combination: ${detectedSubjects.join(' + ')}`;
  } else if (wantsScholarships) {
    intentLabel = 'Showing scholarships & financial assistance (verify official criteria)';
  } else if (wantsColleges) {
    intentLabel = 'College query detected — use external web discovery for live institutional pages';
  } else if (wantsOpportunities) {
    intentLabel = 'Opportunity query detected — check live external discovery sources below';
  } else if (detectedPathway && /after/.test(clean)) {
    intentLabel = `Showing pathways & careers linked to ${detectedPathway}`;
  } else if (/\b(become|how to)\b/.test(clean)) {
    intentLabel = 'Showing career profiles, degrees & entrance routes for this goal';
  }

  return {
    raw: rawQuery,
    clean,
    tokens,
    expanded,
    detectedSubjects,
    detectedPathway,
    wantsScholarships,
    wantsColleges,
    wantsCourses,
    wantsExams,
    wantsOpportunities,
    intentLabel
  };
}

let autocompleteCorpus = null;

function getAutocompleteCorpus() {
  if (autocompleteCorpus) return autocompleteCorpus;
  autocompleteCorpus = [
    ...ALL_CAREERS.map((c) => ({ label: c.title, type: 'career', hint: c.familyName })),
    ...CAREER_FAMILIES.map((f) => ({ label: f.name, type: 'family', hint: 'Career family' })),
    ...COURSES.map((co) => ({ label: co.name, type: 'course', hint: 'Course' })),
    ...EXAMS_RICH.map((ex) => ({ label: ex.name, type: 'exam', hint: 'Entrance exam' })),
    ...SCHOLARSHIPS_RICH.map((s) => ({ label: s.name, type: 'scholarship', hint: 'Scholarship' })),
    { label: 'Careers combining biology and mathematics', type: 'query', hint: 'Interdisciplinary' },
    { label: 'Careers combining technology and business', type: 'query', hint: 'Interdisciplinary' },
    { label: 'Colleges offering psychology in Mumbai', type: 'query', hint: 'Web discovery' },
    { label: 'Scholarships for low-income students', type: 'query', hint: 'Funding' },
    { label: 'What can I do after commerce', type: 'query', hint: 'Pathway' },
    { label: 'Courses to become a cybersecurity analyst', type: 'query', hint: 'Goal' }
  ];
  return autocompleteCorpus;
}

export function getAutocompleteSuggestions(query, limit = 7) {
  const q = String(query || '').toLowerCase().trim();
  if (q.length < 2) return [];
  const corpus = getAutocompleteCorpus();
  const scored = [];
  for (const item of corpus) {
    const low = item.label.toLowerCase();
    let score = 0;
    if (low.startsWith(q)) score = 10;
    else if (low.includes(q)) score = 6;
    else if (fuzzyIncludes(low, q)) score = 3;
    if (score > 0) scored.push({ ...item, score });
  }
  return scored
    .sort((a, b) => b.score - a.score || a.label.localeCompare(b.label))
    .slice(0, limit);
}

export function getRelatedSearches(query, intent) {
  const out = new Set();
  if (intent.detectedSubjects.length >= 2) {
    out.add(`Courses for ${intent.detectedSubjects.slice(0, 2).join(' and ')}`);
  }
  if (intent.detectedPathway) {
    out.add(`Scholarships after ${intent.detectedPathway}`);
    out.add(`Entrance exams after ${intent.detectedPathway}`);
  }
  if (intent.wantsScholarships) {
    out.add('MahaDBT scholarships');
    out.add('National Scholarship Portal');
  }
  if (!out.size && query.trim()) {
    out.add(`Courses to become ${query.trim()}`);
    out.add(`Skills for ${query.trim()}`);
    out.add(`Scholarships for ${query.trim()}`);
  }
  return Array.from(out).slice(0, 4);
}
