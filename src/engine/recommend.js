// Explainable hybrid recommendation engine across the full 15-family specific career catalogue.
// Transparent deterministic rules only — NO machine learning or fabricated accuracy claims.
import { ALL_CAREERS } from '../data/careers/index.js';
import {
  COURSES,
  SCHOLARSHIPS_RICH,
  EXAMS_RICH,
  SKILLS_RICH,
  ALL_RESOURCES,
  gradeTier
} from '../data/catalog.js';
import { scoreInterests } from '../logic.js';

export const WEIGHTS = {
  career: {
    interest: 0.35,
    subject: 0.4,
    mode: 0.08,
    shortlist: 0.1,
    feedback: 0.07
  },
  linked: {
    careerAffinity: 0.45,
    subject: 0.25,
    gradeFit: 0.2,
    feedback: 0.1
  },
  scholarship: {
    gradeFit: 0.4,
    scopeMatch: 0.3,
    careerAffinity: 0.2,
    deadline: 0.1
  }
};

const FAMILY_MODES = {
  tech: ['digital', 'ideas'],
  business: ['people', 'ideas'],
  finance: ['ideas', 'digital'],
  science: ['ideas', 'hands'],
  healthcare: ['people', 'hands'],
  engineering: ['hands', 'ideas'],
  design: ['digital', 'hands'],
  law: ['ideas', 'people'],
  education: ['people', 'ideas'],
  environment: ['hands', 'ideas'],
  architecture: ['hands', 'digital'],
  aviation: ['hands', 'people'],
  agriculture: ['hands', 'ideas'],
  sports: ['people', 'hands'],
  emerging: ['digital', 'ideas']
};

function norm(val, max = 1) {
  return max > 0 ? Math.max(0, Math.min(1, val / max)) : 0;
}

function feedbackBonus(feedbackMap, key) {
  const f = feedbackMap?.[key];
  if (f === 'interested') return 1;
  if (f === 'explored') return 0.3;
  if (f === 'not_interested') return -1;
  return 0;
}

// Separate rule-based eligibility check — NEVER conflated with relevance score.
export function evaluateScholarshipEligibility(sch, profile = {}) {
  const rules = sch.rules || {};
  const failedRules = [];
  const missingInputs = [];
  const passedRules = [];

  if (profile.grade !== undefined && profile.grade !== '') {
    const g = Number(profile.grade);
    if (rules.gradeMin && g < rules.gradeMin) {
      failedRules.push(`grade_below_${rules.gradeMin}`);
    } else if (rules.gradeMax && g > rules.gradeMax && sch.id === 'pm-usp-csss') {
      failedRules.push(`grade_above_${rules.gradeMax}`);
    } else {
      passedRules.push('grade_window');
    }
  } else {
    missingInputs.push('grade');
  }

  if (rules.stateCode && rules.stateCode !== 'ALL') {
    if (!profile.stateCode) {
      missingInputs.push('state');
    } else if (profile.stateCode !== rules.stateCode) {
      failedRules.push(`state_requires_${rules.stateCode}`);
    } else {
      passedRules.push('state_match');
    }
  } else {
    passedRules.push('national_scope');
  }

  if (rules.gender) {
    if (!profile.gender || profile.gender === 'unspecified') {
      missingInputs.push('gender');
    } else if (profile.gender !== rules.gender) {
      failedRules.push(`gender_requires_${rules.gender}`);
    } else {
      passedRules.push('gender_match');
    }
  }

  if (sch.verificationStatus === 'check_portal' || sch.incomeLimitInr === null || sch.deadlineDate === null) {
    if (failedRules.length > 0) {
      return { status: 'unlikely', passedRules, failedRules, missingInputs: [...missingInputs, 'official_verification'] };
    }
    return { status: 'check_required', passedRules, failedRules, missingInputs: [...missingInputs, 'official_verification'] };
  }

  if (failedRules.length > 0) return { status: 'unlikely', passedRules, failedRules, missingInputs };
  if (missingInputs.length > 0) return { status: 'check_required', passedRules, failedRules, missingInputs };
  return { status: 'eligible', passedRules, failedRules, missingInputs };
}

export function buildRecommendations(profile = {}, feedbackMap = {}) {
  const {
    answers = {},
    completed = false,
    subjects = [],
    mode = 'any',
    grade = '10',
    stateCode = '',
    gender = 'unspecified',
    savedCareers = []
  } = profile;

  const hasInterest = Boolean(completed);
  const hasSubjects = Array.isArray(subjects) && subjects.length > 0;
  const hasMode = Boolean(mode && mode !== 'any');
  const hasSaved = Array.isArray(savedCareers) && savedCareers.length > 0;
  const hasAnySignal = hasInterest || hasSubjects || hasMode || hasSaved;

  const interestScores = Object.fromEntries(scoreInterests(answers));
  const tier = gradeTier(grade);

  // 1. Specific career recommendations across ALL 230+ roles (never vague category labels!)
  const careerItems = ALL_CAREERS.map((c) => {
    const key = 'career:' + c.id;
    const fb = feedbackMap[key];
    const matchedSubjects = subjects.filter((s) => c.subjects.includes(s));
    const modePool = FAMILY_MODES[c.family] || [];
    const modeMatch = hasMode && modePool.includes(mode);
    const interestRaw = hasInterest ? interestScores[c.domain] || 0 : null;
    const isSaved = hasSaved && savedCareers.includes(c.id);

    let activeWeight = 0;
    let weighted = 0;
    const reasons = [];

    if (hasInterest) {
      activeWeight += WEIGHTS.career.interest;
      weighted += WEIGHTS.career.interest * norm(interestRaw, 6);
      if (interestRaw > 0) reasons.push({ kind: 'interest', domain: c.domain, score: interestRaw });
    }
    if (hasSubjects) {
      activeWeight += WEIGHTS.career.subject;
      const coverage = c.subjects.length ? matchedSubjects.length / c.subjects.length : 0;
      // Interdisciplinary synergy bonus when student matches 2+ subjects of a career
      const synergy = matchedSubjects.length >= 2 ? 0.15 : 0;
      weighted += WEIGHTS.career.subject * Math.min(1, coverage + synergy);
      matchedSubjects.forEach((s) => reasons.push({ kind: 'subject', subject: s }));
    }
    if (hasMode) {
      activeWeight += WEIGHTS.career.mode;
      weighted += WEIGHTS.career.mode * (modeMatch ? 1 : 0);
      if (modeMatch) reasons.push({ kind: 'mode', mode });
    }
    if (hasSaved) {
      activeWeight += WEIGHTS.career.shortlist;
      weighted += WEIGHTS.career.shortlist * (isSaved ? 1 : 0);
      if (isSaved) reasons.push({ kind: 'saved' });
    }

    const baseScore = activeWeight > 0 ? weighted / activeWeight : 0;
    const fbAdj = feedbackBonus(feedbackMap, key) * WEIGHTS.career.feedback;
    const finalScore = Math.max(0, Math.min(1, baseScore + fbAdj));

    return {
      entityType: 'career',
      id: c.id,
      item: c,
      score: Number(finalScore.toFixed(4)),
      interest: interestRaw,
      overlap: matchedSubjects,
      styleMatch: modeMatch,
      feedback: fb || null,
      reasons,
      isPersonalized: hasAnySignal && reasons.length > 0
    };
  })
    .filter((r) => (hasAnySignal ? r.feedback !== 'not_interested' && (r.reasons.length > 0 || r.score > 0.15) : r.feedback !== 'not_interested'))
    .sort((a, b) => b.score - a.score || b.overlap.length - a.overlap.length || a.item.title.localeCompare(b.item.title));

  const topCareerIds = new Set([
    ...savedCareers,
    ...careerItems.slice(0, 12).filter((r) => r.reasons.length > 0).map((r) => r.id)
  ]);

  const rankLinked = (list, keyPrefix, getCareers, getSubjects, getGradeFit) =>
    list
      .map((item) => {
        const key = `${keyPrefix}:${item.id}`;
        const fb = feedbackMap[key];
        const linked = (getCareers(item) || []).filter((id) => topCareerIds.has(id));
        const matchedSubs = subjects.filter((s) => (getSubjects(item) || []).includes(s));
        const gFit = getGradeFit(item, tier);
        const reasons = [];

        if (linked.length) reasons.push({ kind: 'linked_career', ids: linked.slice(0, 2) });
        matchedSubs.forEach((s) => reasons.push({ kind: 'subject', subject: s }));
        if (gFit >= 0.8) reasons.push({ kind: 'grade', tier });

        const raw =
          WEIGHTS.linked.careerAffinity * norm(linked.length, Math.max(1, (getCareers(item) || []).length)) +
          WEIGHTS.linked.subject * (hasSubjects ? norm(matchedSubs.length, Math.max(1, (getSubjects(item) || []).length)) : 0) +
          WEIGHTS.linked.gradeFit * gFit +
          WEIGHTS.linked.feedback * Math.max(0, feedbackBonus(feedbackMap, key));

        return {
          entityType: keyPrefix,
          id: item.id,
          item,
          score: Number(Math.min(1, raw).toFixed(4)),
          feedback: fb || null,
          reasons,
          isPersonalized: linked.length > 0 || matchedSubs.length > 0
        };
      })
      .filter((r) => r.feedback !== 'not_interested' && (hasAnySignal ? r.reasons.some((x) => x.kind !== 'grade') || r.score >= 0.2 : true))
      .sort((a, b) => b.score - a.score || a.id.localeCompare(b.id));

  const courseItems = rankLinked(
    COURSES,
    'course',
    (x) => x.careers,
    (x) => x.subjects,
    (_, t) => (t === 'senior' ? 1 : t === 'secondary' ? 0.8 : 0.45)
  );

  const examItems = rankLinked(
    EXAMS_RICH,
    'exam',
    (x) => x.careers,
    (x) => (x.careers || []).flatMap((id) => ALL_CAREERS.find((c) => c.id === id)?.subjects || []),
    (_, t) => (t === 'senior' ? 1 : t === 'secondary' ? 0.65 : 0.25)
  );

  const skillItems = rankLinked(SKILLS_RICH, 'skill', (x) => x.careers, () => [], () => 0.9);
  const resourceItems = rankLinked(ALL_RESOURCES, 'resource', (x) => x.careers, () => [], () => 0.85);

  const scholarshipItems = SCHOLARSHIPS_RICH.map((sch) => {
    const elig = evaluateScholarshipEligibility(sch, { grade, stateCode, gender });
    const gFit = elig.failedRules.some((r) => r.startsWith('grade_')) ? 0.1 : tier === 'senior' ? 1 : tier === 'secondary' ? 0.75 : 0.35;
    const scopeMatch = sch.rules?.stateCode === 'ALL' ? 0.8 : stateCode === sch.rules?.stateCode ? 1 : 0.2;
    const streamAffinity = sch.rules?.streamTags
      ? [...topCareerIds].some((cid) => ALL_CAREERS.find((c) => c.id === cid)?.streams.some((st) => sch.rules.streamTags.includes(st)))
        ? 1
        : 0.3
      : 0.6;
    const score =
      WEIGHTS.scholarship.gradeFit * gFit +
      WEIGHTS.scholarship.scopeMatch * scopeMatch +
      WEIGHTS.scholarship.careerAffinity * streamAffinity;

    const reasons = [{ kind: 'eligibility_note', status: elig.status }];
    if (elig.passedRules.includes('state_match')) reasons.push({ kind: 'state', stateCode });
    if (elig.passedRules.includes('national_scope')) reasons.push({ kind: 'national' });

    return {
      entityType: 'scholarship',
      id: sch.id,
      item: sch,
      score: Number(score.toFixed(4)),
      eligibility: elig,
      feedback: feedbackMap['scholarship:' + sch.id] || null,
      reasons,
      isPersonalized: Boolean(stateCode || grade || topCareerIds.size)
    };
  }).sort((a, b) => {
    const order = { eligible: 0, check_required: 1, unknown: 2, unlikely: 3 };
    return (order[a.eligibility.status] ?? 2) - (order[b.eligibility.status] ?? 2) || b.score - a.score;
  });

  return {
    isPersonalized: hasAnySignal,
    gradeTier: tier,
    careers: careerItems,
    courses: courseItems,
    exams: examItems,
    scholarships: scholarshipItems,
    skills: skillItems,
    resources: resourceItems,
    colleges: []
  };
}

export function computeEvalMetrics(events = []) {
  const counts = {
    total: events.length,
    impressions: 0,
    clicks: 0,
    saves: 0,
    interested: 0,
    not_interested: 0,
    explored: 0
  };
  const byCategory = {};
  for (const e of events) {
    if (e.eventType === 'impression') counts.impressions++;
    if (e.eventType === 'click') counts.clicks++;
    if (e.eventType === 'save') counts.saves++;
    if (e.eventType === 'interested') counts.interested++;
    if (e.eventType === 'not_interested') counts.not_interested++;
    if (e.eventType === 'explored') counts.explored++;
    const cat = e.entityType || 'unknown';
    byCategory[cat] = (byCategory[cat] || 0) + 1;
  }
  return {
    ...counts,
    ctr: counts.impressions > 0 ? Number((counts.clicks / counts.impressions).toFixed(3)) : null,
    saveRate: counts.clicks > 0 ? Number((counts.saves / counts.clicks).toFixed(3)) : null,
    byCategory
  };
}
