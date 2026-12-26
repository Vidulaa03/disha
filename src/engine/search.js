// Hybrid internal search across all 230+ specific careers, courses, pathways, scholarships,
// exams, skills, resources, Career Pulse categories & tools — with synonyms, typo tolerance,
// NL intent detection, and optional non-hiding personalisation boost.
import { streams, domains } from '../data.js';
import { pathwayLabel } from '../data/careers/educationRoutes.js';
import { ALL_CAREERS, CAREER_BY_ID, CAREER_FAMILIES } from '../data/careers/index.js';
import {
  COURSES,
  SCHOLARSHIPS_RICH,
  EXAMS_RICH,
  SKILLS_RICH,
  ALL_RESOURCES,
  NEWS_FIELDS_EXTENDED
} from '../data/catalog.js';
import { tr } from '../data.js';
import { analyzeQuery, fuzzyIncludes, getRelatedSearches, SYNONYMS } from './queryIntent.js';

export const SEARCH_TYPES = {
  career: 'Careers|करियर|करिअर',
  course: 'Courses|कोर्स|अभ्यासक्रम',
  scholarship: 'Scholarships|छात्रवृत्ति|शिष्यवृत्ती',
  exam: 'Entrance Exams|प्रवेश परीक्षाएँ|प्रवेश परीक्षा',
  skill: 'Skills|कौशल|कौशल्ये',
  resource: 'Learning Resources|सीखने के संसाधन|शिकण्याची साधने',
  pathway: 'Pathways|रास्ते|मार्ग',
  news: 'Career Pulse|करियर पल्स|करिअर पल्स',
  tool: 'Platform Tools|टूल|साधने'
};

let cachedIndex = null;

export function getSearchIndex() {
  if (cachedIndex) return cachedIndex;
  cachedIndex = [
    ...ALL_CAREERS.map((c) => {
      const fam = CAREER_FAMILIES.find((f) => f.id === c.family);
      return {
        id: c.id,
        type: 'career',
        title: c.name,
        displayTitle: c.title,
        desc: c.desc,
        terms: [
          c.title,
          c.familyName,
          c.subcategory,
          c.industry,
          c.whatTheyDo,
          c.skills.join(' '),
          c.tools.join(' '),
          c.ugDegrees.join(' '),
          c.subjects.join(' '),
          c.synonyms.join(' '),
          c.tags.join(' '),
          fam?.desc || ''
        ].join(' '),
        facets: {
          pathways: c.streams,
          domain: c.domain,
          family: c.family,
          subjects: c.subjects,
          status: c.status,
          regulated: c.isRegulated
        },
        meta: {
          industry: c.industry,
          familyName: c.familyName,
          ugDegree: c.ugDegrees[0],
          skills: c.skills.slice(0, 4),
          related: c.related.slice(0, 3),
          status: c.status,
          isRegulated: c.isRegulated,
          sourceLabel: 'Disha Curated Catalogue'
        },
        target: 'detail',
        params: { id: c.id }
      };
    }),
    ...COURSES.map((co) => ({
      id: co.id,
      type: 'course',
      title: co.name,
      displayTitle: co.name,
      desc: co.durationNote,
      terms: [co.name, co.level, co.streams.join(' '), co.subjects.join(' '), co.careers.join(' ')].join(' '),
      facets: { pathways: co.streams, level: co.level, subjects: co.subjects },
      meta: { level: co.level, sourceLabel: 'Disha Course Catalogue' },
      target: 'course-detail',
      params: { id: co.id }
    })),
    ...SCHOLARSHIPS_RICH.map((s) => ({
      id: s.id,
      type: 'scholarship',
      title: s.name,
      displayTitle: s.name,
      desc: s.desc,
      terms: [s.name, s.scope, s.desc, s.rules?.note || '', 'funding scholarship fee aid loan low income'].join(' '),
      facets: { scope: s.scope },
      meta: { scope: s.scope, url: s.url, verificationStatus: s.verificationStatus, sourceLabel: 'Official Portal Link' },
      target: 'scholarship-detail',
      params: { id: s.id }
    })),
    ...EXAMS_RICH.map((ex) => ({
      id: ex.id,
      type: 'exam',
      title: ex.name,
      displayTitle: ex.name,
      desc: ex.desc,
      terms: [ex.name, ex.desc, ex.terms, ex.pathway, 'exam admission entrance'].join(' '),
      facets: {},
      meta: { pathway: ex.pathway, url: ex.url, isOfficialInfo: ex.isOfficialInfo, sourceLabel: ex.isOfficialInfo ? 'Official Portal Linked' : 'Editorial Overview' },
      target: 'exam-detail',
      params: { id: ex.id }
    })),
    ...SKILLS_RICH.map((sk) => ({
      id: sk.id,
      type: 'skill',
      title: sk.title,
      displayTitle: sk.title,
      desc: sk.desc,
      terms: [sk.title, sk.desc, sk.category, sk.careers.join(' ')].join(' '),
      facets: { category: sk.category },
      meta: { category: sk.category, sourceLabel: 'Disha Skills Library' },
      target: 'skills'
    })),
    ...ALL_RESOURCES.map((res) => ({
      id: res.id,
      type: 'resource',
      title: res.title,
      displayTitle: res.title,
      desc: res.provider,
      terms: [res.title, res.provider, res.cost, res.category, res.skillTitle].join(' '),
      facets: { cost: res.cost, category: res.category },
      meta: { provider: res.provider, cost: res.cost, url: res.url, sourceLabel: 'Verified Public Platform' },
      target: 'skills'
    })),
    ...streams.map((s) => ({
      id: s.id,
      type: 'pathway',
      title: s.name,
      displayTitle: s.name,
      desc: s.desc,
      terms: [s.name, s.desc].join(' '),
      facets: { pathways: [s.id] },
      meta: { sourceLabel: 'Disha Pathways' },
      target: 'explore',
      query: { pathway: s.id }
    })),
    ...NEWS_FIELDS_EXTENDED.map(([id, title, terms]) => ({
      id: 'news-' + id,
      type: 'news',
      title,
      displayTitle: title,
      desc: 'Live updates from Career Pulse|करियर पल्स की ताज़ा खबरें|करिअर पल्स ताज्या बातम्या',
      terms: terms + ' news updates pulse trends',
      facets: {},
      meta: { sourceLabel: 'Career Pulse RSS' },
      target: 'news',
      query: { field: id }
    })),
    {
      id: 'assessment',
      type: 'tool',
      title: 'Career assessment|करियर आकलन|करिअर चाचणी',
      displayTitle: 'Career assessment',
      desc: 'Interest and basic skill practice|रुचि और कौशल अभ्यास|आवड व कौशल्य सराव',
      terms: 'quiz test aptitude discover interests',
      facets: {},
      target: 'quiz'
    },
    {
      id: 'calculator',
      type: 'tool',
      title: 'Fee calculator|फीस कैलकुलेटर|शुल्क गणक',
      displayTitle: 'Fee calculator',
      desc: 'Estimate your study costs|पढ़ाई का खर्च अनुमान|शिक्षण खर्च अंदाज',
      terms: 'money budget tuition fees cost',
      facets: {},
      target: 'funding'
    },
    {
      id: 'recommend',
      type: 'tool',
      title: 'Career recommendations|करियर सुझाव|करिअर सूचना',
      displayTitle: 'Career recommendations',
      desc: 'Explainable multi-category suggestions|पारदर्शी बहु-श्रेणी सुझाव|पारदर्शक बहु-श्रेणी सूचना',
      terms: 'matching engine subjects personalize',
      facets: {},
      target: 'recommend'
    },
    {
      id: 'colleges',
      type: 'tool',
      title: 'College discovery|कॉलेज खोजें|महाविद्यालय शोधा',
      displayTitle: 'College discovery',
      desc: 'Directory structure (verified dataset pending)|कॉलेज निर्देशिका (सत्यापित डेटा लंबित)|महाविद्यालय निर्देशिका',
      terms: 'college university institute campus admission',
      facets: {},
      target: 'colleges'
    }
  ];
  return cachedIndex;
}

export function searchUnified(query, lang = 'en', filters = {}, profile = null) {
  const intent = analyzeQuery(query);
  if (!intent.clean) return [];

  const selectedPathway = filters.pathway && filters.pathway !== 'all' ? filters.pathway : (intent.detectedPathway && /after|stream|pathway/.test(intent.clean) ? intent.detectedPathway : 'all');
  const profileSubjects = profile?.subjects || [];
  const rawResults = getSearchIndex().map((r) => {
    const titleLow = (r.title + ' ' + tr(r.title, lang)).toLowerCase().normalize('NFC');
    const hay = (titleLow + ' ' + r.desc + ' ' + r.terms).toLowerCase().normalize('NFC');

    let score = 0;

    // Exact phrase match gets highest priority
    if (titleLow === intent.clean) score += 40;
    else if (titleLow.includes(intent.clean)) score += 22;
    else if (hay.includes(intent.clean)) score += 10;

    // Token + synonym + typo-tolerant scoring
    let hitCount = 0;
    for (const tok of intent.tokens) {
      const candidates = [tok, ...(SYNONYMS[tok] || [])];
      const matchedInTitle = titleLow.includes(tok);
      const matchedFuzzy = !matchedInTitle && fuzzyIncludes(titleLow, tok);
      const matchedInHay = hay.includes(tok) || candidates.some((c) => hay.includes(c)) || fuzzyIncludes(hay, tok);

      if (matchedInTitle) {
        score += 12;
        hitCount++;
      } else if (matchedFuzzy) {
        score += 8;
        hitCount++;
      } else if (matchedInHay) {
        score += 4;
        hitCount++;
      }
    }

    // Natural-language intent boosts (never hides non-matching items)
    if (intent.detectedSubjects.length >= 2 && r.facets?.subjects?.length) {
      const overlap = intent.detectedSubjects.filter((s) => r.facets.subjects.includes(s)).length;
      if (overlap >= 2) score += 18 + overlap * 4;
      else if (overlap === 1) score += 3;
    }
    if (intent.detectedPathway && r.facets?.pathways?.includes(intent.detectedPathway)) {
      score += 8;
    }
    if (intent.wantsScholarships && r.type === 'scholarship') score += 16;
    if (intent.wantsCourses && r.type === 'course') score += 12;
    if (intent.wantsExams && r.type === 'exam') score += 12;

    // Optional non-hiding personalisation boost
    if (profileSubjects.length && r.facets?.subjects?.length) {
      const pOverlap = profileSubjects.filter((s) => r.facets.subjects.includes(s)).length;
      if (score > 0 && pOverlap > 0) score += Math.min(4, pOverlap * 1.5);
    }

    // Require real match unless pure NL intent triggered
    const intentMatched =
      (intent.detectedSubjects.length >= 2 && (r.facets?.subjects?.filter((s) => intent.detectedSubjects.includes(s)).length || 0) >= 2) ||
      (intent.wantsScholarships && r.type === 'scholarship') ||
      (intent.detectedPathway && /after/.test(intent.clean) && r.facets?.pathways?.includes(intent.detectedPathway));

    if (hitCount === 0 && !intentMatched && !hay.includes(intent.clean)) score = 0;

    const career = r.type === 'career' ? CAREER_BY_ID[r.id] : null;
    return { ...r, rank: score, selectedPathway, ...(career ? {meta:{...r.meta, ugDegree:pathwayLabel(career,selectedPathway)}} : {}) };
  });

  return rawResults
    .filter((r) => {
      if (r.rank <= 0) return false;
      if (filters.type && filters.type !== 'all' && r.type !== filters.type) return false;
      if (selectedPathway !== 'all' && ['career','course','pathway'].includes(r.type) && !r.facets?.pathways?.includes(selectedPathway)) return false;
      if (filters.scope && filters.scope !== 'all' && r.type === 'scholarship') {
        if (r.facets?.scope !== filters.scope) return false;
      }
      if (filters.family && filters.family !== 'all' && r.type === 'career') {
        if (r.facets?.family !== filters.family) return false;
      }
      if (filters.status && filters.status !== 'all' && r.type === 'career') {
        if (r.facets?.status !== filters.status) return false;
      }
      if (filters.cost && filters.cost !== 'all' && r.type === 'resource') {
        if (r.facets?.cost !== filters.cost) return false;
      }
      return true;
    })
    .sort((a, b) => b.rank - a.rank || String(a.displayTitle || a.title).localeCompare(String(b.displayTitle || b.title)));
}

export function searchGrouped(query, lang = 'en', filters = {}, profile = null) {
  const intent = analyzeQuery(query);
  const results = searchUnified(query, lang, filters, profile);
  const groups = {};
  for (const r of results) {
    if (!groups[r.type]) groups[r.type] = [];
    groups[r.type].push(r);
  }
  return {
    intent,
    results,
    groups,
    related: getRelatedSearches(query, intent)
  };
}
