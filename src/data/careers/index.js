import { CAREER_FAMILIES, SUBJECT_COMBOS } from './taxonomy.js';
import { TECH_BUSINESS_FINANCE_CAREERS } from './techBusinessFinance.js';
import { SCIENCE_HEALTH_ENG_CAREERS } from './scienceHealthEng.js';
import { DESIGN_LAW_EDU_ENV_CAREERS } from './designLawEduEnv.js';
import { ARCH_AVIATION_AGRI_SPORTS_EMERGING_CAREERS } from './archAviationAgriSportsEmerging.js';

import { SPORTS_AND_DEFENCE_CAREERS } from './sportsDefence.js';

export { CAREER_FAMILIES, SUBJECT_COMBOS };

export const ALL_CAREERS = [
  ...TECH_BUSINESS_FINANCE_CAREERS,
  ...SCIENCE_HEALTH_ENG_CAREERS,
  ...DESIGN_LAW_EDU_ENV_CAREERS,
  ...ARCH_AVIATION_AGRI_SPORTS_EMERGING_CAREERS,
  ...SPORTS_AND_DEFENCE_CAREERS
];

export const CAREER_BY_ID = Object.fromEntries(ALL_CAREERS.map((c) => [c.id, c]));

export function getCareerProfile(id) {
  return CAREER_BY_ID[id] || null;
}

export function getCareersByFamily(familyId) {
  return ALL_CAREERS.filter((c) => c.family === familyId);
}

export function getInterdisciplinaryCareers(selectedSubjects = []) {
  if (!selectedSubjects.length) return [];
  return ALL_CAREERS.map((c) => {
    const matched = selectedSubjects.filter((s) => c.subjects.includes(s));
    return { career: c, matched, count: matched.length };
  })
    .filter((x) => (selectedSubjects.length >= 2 ? x.count >= 2 : x.count >= 1))
    .sort((a, b) => b.count - a.count || (b.career.status === 'emerging' ? 1 : 0) - (a.career.status === 'emerging' ? 1 : 0) || a.career.title.localeCompare(b.career.title));
}
