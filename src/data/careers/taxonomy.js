import { educationForCareer, EDUCATION_SOURCES } from './educationRoutes.js';
// 16-Family Career Taxonomy (A–P) + Interdisciplinary Subject Combos + Profile Builder.
// Honest metadata: NO fabricated salaries, employment forecasts, or unverified licensing claims.

export const CAREER_FAMILIES = [
  { id: 'tech', code: 'A', icon: '⌘', domain: 'tech', name: 'Technology & Computing', desc: 'Software, AI, data, cybersecurity, cloud, robotics, hardware & interactive tech.' },
  { id: 'business', code: 'B', icon: '▦', domain: 'finance', name: 'Business, Management & Entrepreneurship', desc: 'Product, strategy, consulting, operations, HR, marketing & building ventures.' },
  { id: 'finance', code: 'C', icon: '₹', domain: 'finance', name: 'Finance, Economics & FinTech', desc: 'Quantitative finance, risk, accounting, economics, investments & financial systems.' },
  { id: 'science', code: 'D', icon: '⚗', domain: 'health', name: 'Science & Research', desc: 'Physics, chemistry, biology, biotech, genetics, neuroscience & forensic science.' },
  { id: 'healthcare', code: 'E', icon: '✚', domain: 'health', name: 'Healthcare & Medicine', desc: 'Clinical care, therapy, diagnostics, public health, biomedical & health informatics.' },
  { id: 'engineering', code: 'F', icon: '⚙', domain: 'practical', name: 'Engineering & Manufacturing', desc: 'Mechanical, civil, electrical, aerospace, robotics, energy & systems engineering.' },
  { id: 'design', code: 'G', icon: '✦', domain: 'creative', name: 'Design, Media & Creative Industries', desc: 'UX/UI, product, graphic, fashion, interior, film, animation, audio & journalism.' },
  { id: 'law', code: 'H', icon: '⚖', domain: 'social', name: 'Law, Government & Public Policy', desc: 'Legal practice, civil service, diplomacy, policy research, intelligence & public admin.' },
  { id: 'education', code: 'I', icon: '✎', domain: 'social', name: 'Education & Psychology', desc: 'Teaching, instructional design, counselling, cognitive, behavioural & learning sciences.' },
  { id: 'environment', code: 'J', icon: '♣', domain: 'health', name: 'Environment, Agriculture & Sustainability', desc: 'Climate science, ESG, conservation, renewable energy, urban & water sustainability.' },
  { id: 'architecture', code: 'K', icon: '⌂', domain: 'practical', name: 'Architecture, Infrastructure & Urban Dev', desc: 'Architecture, landscape, urban planning, transport, BIM & heritage conservation.' },
  { id: 'aviation', code: 'L', icon: '↗', domain: 'practical', name: 'Aviation, Travel, Hospitality & Logistics', desc: 'Aviation ops, air traffic, supply chain, maritime, events & hospitality management.' },
  { id: 'agriculture', code: 'M', icon: '✽', domain: 'health', name: 'Agriculture, Food & Veterinary Sciences', desc: 'Veterinary medicine, food tech, agronomy, horticulture, soil & aquaculture sciences.' },
  { id: 'sports', code: 'N', icon: '◎', domain: 'social', name: 'Sports, Fitness & Esports', desc: 'Competitive sports, coaching, sports science, fitness, analytics and esports.' },
  { id: 'emerging', code: 'O', icon: '✧', domain: 'tech', name: 'Emerging & Interdisciplinary', desc: 'AI ethics, digital health, neurotech, space policy, climate finance & algorithm audits.' },
  { id: 'defence', code: 'P', icon: '⛨', domain: 'social', name: 'Defence & Uniformed Services', desc: 'Indian armed forces, Coast Guard, police, central armed police forces and emergency services.' }
];

export const SUBJECT_COMBOS = [
  { id: 'math-psych', label: 'Maths + Psychology', subjects: ['math', 'society'], desc: 'Behavioural economics, UX research, cognitive science, quantitative psychology & people analytics.' },
  { id: 'bio-tech', label: 'Biology + Technology', subjects: ['biology', 'computer'], desc: 'Bioinformatics, computational biology, biomedical engineering & health informatics.' },
  { id: 'biz-tech', label: 'Business + Technology', subjects: ['business', 'computer'], desc: 'AI product management, technology consulting, FinTech & business intelligence.' },
  { id: 'art-tech', label: 'Art + Technology', subjects: ['art', 'computer'], desc: 'UX/UI design, game design, AR/VR, creative coding & human-AI interaction.' },
  { id: 'law-tech', label: 'Law + Technology', subjects: ['language', 'computer'], desc: 'AI governance, privacy engineering, IP law & trust and safety.' },
  { id: 'env-biz', label: 'Environment + Business', subjects: ['biology', 'business'], desc: 'ESG analysis, climate finance, carbon markets & sustainability consulting.' },
  { id: 'sci-comm', label: 'Science + Communication', subjects: ['biology', 'language'], desc: 'Science communication, genetic counselling, health education & journalism.' },
  { id: 'sports-data', label: 'Sports + Data', subjects: ['math', 'biology'], desc: 'Sports data analytics, sports science, biomechanics & performance analysis.' }
];

const FAMILY_DEFAULTS = {
  tech: {
    streams: ['science', 'vocational'],
    ugDegrees: ['B.Tech / B.E. (CS / IT / related)', 'BCA', 'B.Sc. Computer Science / IT'],
    pgDegrees: ['M.Tech / M.S.', 'MCA', 'Specialized PG Diploma'],
    workEnvironment: 'Office, hybrid, or remote collaborative teams',
    references: [{ label: 'National Career Service (NCS)', url: 'https://www.ncs.gov.in/' }, { label: 'O*NET OnLine', url: 'https://www.onetonline.org/' }]
  },
  business: {
    streams: ['commerce', 'arts', 'science'],
    ugDegrees: ['BBA / BBM', 'B.Com', 'BA Economics / relevant degree'],
    pgDegrees: ['MBA / PGDM', 'M.Com / specialized master’s'],
    workEnvironment: 'Corporate offices, client sites, startups, or hybrid teams',
    references: [{ label: 'National Career Service (NCS)', url: 'https://www.ncs.gov.in/' }, { label: 'O*NET OnLine', url: 'https://www.onetonline.org/' }]
  },
  finance: {
    streams: ['commerce', 'science'],
    ugDegrees: ['B.Com', 'BA / B.Sc. Economics or Finance', 'B.Sc. Mathematics / Statistics'],
    pgDegrees: ['M.Com / M.Sc. Finance', 'MBA Finance', 'Professional certifications (e.g., CFA/FRM/CA where applicable)'],
    workEnvironment: 'Banks, investment firms, corporate finance teams, or advisory offices',
    references: [{ label: 'National Career Service (NCS)', url: 'https://www.ncs.gov.in/' }, { label: 'ICAI', url: 'https://www.icai.org/' }]
  },
  science: {
    streams: ['science'],
    ugDegrees: ['B.Sc. (relevant discipline)', 'BS / Integrated M.Sc.'],
    pgDegrees: ['M.Sc.', 'Ph.D. (for independent research & faculty roles)'],
    workEnvironment: 'Research labs, universities, field sites, or R&D centres',
    references: [{ label: 'National Career Service (NCS)', url: 'https://www.ncs.gov.in/' }, { label: 'O*NET OnLine', url: 'https://www.onetonline.org/' }]
  },
  healthcare: {
    streams: ['science'],
    ugDegrees: ['Relevant accredited healthcare degree (verify council recognition)'],
    pgDegrees: ['MD / MS / M.Sc. / MPT / specialized postgraduate qualification'],
    workEnvironment: 'Hospitals, clinics, diagnostic labs, or community health centres',
    references: [{ label: 'National Medical Commission', url: 'https://www.nmc.org.in/' }, { label: 'WHO Health Workforce', url: 'https://www.who.int/' }]
  },
  engineering: {
    streams: ['science', 'vocational'],
    ugDegrees: ['B.E. / B.Tech (relevant branch)', 'Polytechnic Diploma (lateral entry options)'],
    pgDegrees: ['M.Tech / M.E.', 'M.S.'],
    workEnvironment: 'Factories, plants, field sites, R&D labs, or engineering offices',
    references: [{ label: 'AICTE', url: 'https://www.aicte-india.org/' }, { label: 'O*NET OnLine', url: 'https://www.onetonline.org/' }]
  },
  design: {
    streams: ['arts', 'science', 'commerce', 'vocational'],
    ugDegrees: ['B.Des', 'BFA / BVA', 'BA Media / Communication / relevant diploma'],
    pgDegrees: ['M.Des', 'MFA', 'MA / specialized portfolio programme'],
    workEnvironment: 'Studios, agencies, media houses, product teams, or freelance',
    references: [{ label: 'National Career Service (NCS)', url: 'https://www.ncs.gov.in/' }, { label: 'O*NET OnLine', url: 'https://www.onetonline.org/' }]
  },
  law: {
    streams: ['arts', 'commerce', 'science'],
    ugDegrees: ['Integrated BA/BBA LLB', 'BA Political Science / History / Public Admin + LLB'],
    pgDegrees: ['LLM', 'MPP / MPA (Public Policy / Administration)'],
    workEnvironment: 'Courts, law firms, ministries, policy think tanks, or NGOs',
    references: [{ label: 'Bar Council of India', url: 'https://www.barcouncilofindia.org/' }, { label: 'UPSC', url: 'https://upsc.gov.in/' }]
  },
  education: {
    streams: ['arts', 'science', 'commerce'],
    ugDegrees: ['Subject degree + B.Ed. / Integrated B.Ed.', 'BA Psychology / Education'],
    pgDegrees: ['M.Ed.', 'MA / M.Sc. Psychology / Cognitive Science', 'Ph.D.'],
    workEnvironment: 'Schools, universities, EdTech teams, clinics, or NGOs',
    references: [{ label: 'NCERT', url: 'https://ncert.nic.in/' }, { label: 'UGC', url: 'https://www.ugc.gov.in/' }]
  },
  environment: {
    streams: ['science', 'commerce', 'arts'],
    ugDegrees: ['B.Sc. Environmental Science / Earth Science', 'B.Tech Environmental / Energy'],
    pgDegrees: ['M.Sc. Climate / Sustainability / Environmental Policy', 'MBA Sustainability'],
    workEnvironment: 'Field sites, labs, consultancies, NGOs, and policy organizations',
    references: [{ label: 'MoEFCC India', url: 'https://moef.gov.in/' }, { label: 'O*NET OnLine', url: 'https://www.onetonline.org/' }]
  },
  architecture: {
    streams: ['science', 'vocational', 'arts'],
    ugDegrees: ['B.Arch (CoA-approved for licensed architect)', 'B.Plan', 'B.Des Interior'],
    pgDegrees: ['M.Arch', 'M.Plan (Urban / Regional / Transport)', 'M.Des'],
    workEnvironment: 'Design studios, construction sites, municipal offices, or consultancies',
    references: [{ label: 'Council of Architecture', url: 'https://www.coa.gov.in/' }, { label: 'O*NET OnLine', url: 'https://www.onetonline.org/' }]
  },
  aviation: {
    streams: ['science', 'commerce', 'arts', 'vocational'],
    ugDegrees: ['Aviation / Hospitality / Logistics degree or approved DGCA training route'],
    pgDegrees: ['MBA Aviation / Supply Chain / Hospitality', 'Specialized safety certifications'],
    workEnvironment: 'Airports, cockpits, control towers, hotels, ports, or operations hubs',
    references: [{ label: 'DGCA India', url: 'https://www.dgca.gov.in/' }, { label: 'National Career Service (NCS)', url: 'https://www.ncs.gov.in/' }]
  },
  agriculture: {
    streams: ['science'],
    ugDegrees: ['B.Sc. Agriculture / Horticulture / Food Tech', 'B.V.Sc. & AH (for Veterinarians)'],
    pgDegrees: ['M.Sc. / M.Tech Food or Agri Science', 'M.V.Sc.'],
    workEnvironment: 'Farms, labs, food plants, veterinary clinics, or rural research centres',
    references: [{ label: 'ICAR India', url: 'https://icar.org.in/' }, { label: 'Veterinary Council of India', url: 'https://vci.dadf.gov.in/' }]
  },
  sports: {
    streams: ['science', 'arts', 'commerce'],
    ugDegrees: ['B.Sc. Sports Science / Exercise Science', 'BPT (Physio)', 'BBA Sports Management', 'BA Journalism'],
    pgDegrees: ['M.Sc. Sports Science / Psychology', 'MPT Sports', 'MBA Sports Management'],
    workEnvironment: 'Stadiums, training centres, teams, clinics, media studios, or leagues',
    references: [{ label: 'Sports Authority of India', url: 'https://sportsauthorityofindia.nic.in/' }, { label: 'National Career Service (NCS)', url: 'https://www.ncs.gov.in/' }]
  },
  defence: {
    streams: ['science', 'commerce', 'arts'],
    ugDegrees: ['Entry-specific school qualification or recognized degree'],
    pgDegrees: [],
    workEnvironment: 'Service academies, public service facilities and duty postings across India',
    references: [{ label: 'UPSC', url: 'https://upsc.gov.in/' }, { label: 'Staff Selection Commission', url: 'https://ssc.gov.in/' }]
  },
  emerging: {
    streams: ['science', 'commerce', 'arts'],
    ugDegrees: ['Interdisciplinary UG degree combining computing, science, policy, or design'],
    pgDegrees: ['Specialized master’s in AI, Policy, Bioethics, Space Systems, or Climate Finance'],
    workEnvironment: 'Research labs, policy institutes, startups, global consultancies, or hybrid teams',
    references: [{ label: 'O*NET OnLine (Bright Outlook / Emerging)', url: 'https://www.onetonline.org/' }, { label: 'National Career Service (NCS)', url: 'https://www.ncs.gov.in/' }]
  }
};

export function defineCareer(raw) {
  const family = CAREER_FAMILIES.find((f) => f.id === raw.family) || CAREER_FAMILIES[0];
  const def = FAMILY_DEFAULTS[family.id] || FAMILY_DEFAULTS.tech;
  const title = raw.title;
  const desc = raw.desc;
  const skills = raw.skills || [];
  const subjects = raw.subjects || [];
  const education = educationForCareer(raw.id);
  const streamRoutes = education.routes;
  const routeList = Object.values(streamRoutes);
  const degrees = [...new Set(routeList.map(r => r.course))];
  const official = [];
  if(routeList.some(r => r.courseIds.includes('bca'))) official.push(EDUCATION_SOURCES.bca);
  if(routeList.some(r => r.courseIds.includes('btech-cs'))) official.push(EDUCATION_SOURCES.engineering);
  if(routeList.some(r => r.courseIds.includes('barch'))) official.push(EDUCATION_SOURCES.architecture);
  if(raw.id === 'commercial-pilot') official.push(EDUCATION_SOURCES.pilot);
  if(routeList.some(r => r.courseIds.includes('llb'))) official.push(EDUCATION_SOURCES.law);
  if(['indian-army','indian-navy','indian-air-force'].includes(raw.id)) official.push(EDUCATION_SOURCES.nda);

  return {
    id: raw.id,
    title,
    // Compatibility fields matching legacy Disha components (EN|HI|MR fallback gracefully to EN when not yet translated)
    name: raw.name || title,
    domain: raw.domain || family.domain,
    family: family.id,
    familyCode: family.code,
    familyName: family.name,
    subcategory: raw.sub || family.name,
    industry: raw.industry || family.name,
    streams: Object.keys(streamRoutes),
    streamRoutes,
    desc: raw.descI18n || desc,
    description: desc,
    whatTheyDo: raw.whatTheyDo || desc,
    responsibilities: raw.responsibilities || [
      `Apply ${skills.slice(0, 2).join(' and ') || 'core domain skills'} to solve real-world problems in ${raw.industry || family.name}.`,
      'Collaborate with teammates, review evidence or feedback, and continuously update skills.'
    ],
    subjects,
    ugDegrees: degrees,
    pgDegrees: education.pg,
    course: degrees[0],
    years: raw.years || 'Varies by route',
    entry: raw.entry || 'Select a pathway below; verify actual subject, admission, and qualification criteria with the institution or recruiting authority.',
    skills,
    skillsText: skills.join(', '),
    tools: raw.tools || [],
    entryTitles: raw.entryTitles || [`Junior ${title}`, `${title} Trainee / Associate`],
    job: (raw.entryTitles || [`Junior ${title}`])[0],
    progression: raw.progression || `Entry associate → Specialist / Senior ${title} → Lead / Principal / Manager`,
    related: raw.related || [],
    workEnvironment: raw.env || def.workEnvironment,
    isRegulated: Boolean(raw.regulated),
    licensingNote: education.regulatoryNote || raw.license || (raw.regulated ? 'Regulated profession: requires recognized qualification and official council registration/licensing.' : 'Generally not restricted by a single statutory license; verify role-specific certifications.'),
    pathways: raw.pathways || ['Compare the education routes and check eligibility for your chosen institution.', 'Complete the relevant qualification and required practical or professional training.', 'Build role-specific experience and apply for appropriate entry positions.'],
    status: raw.emerging ? 'emerging' : 'established',
    synonyms: raw.syn || [],
    tags: Array.from(new Set([family.id, raw.sub, raw.industry, raw.emerging ? 'emerging' : 'established', ...(raw.tags || [])].filter(Boolean))),
    references: [...new Map([...(raw.refs || def.references),...official].map(r=>[r.url,r])).values()],
    examIds: raw.examIds || [],
    salaryNote: null, // Never invent salary figures
    employmentOutlookNote: raw.emerging
      ? 'Emerging / evolving role — occupational data is still developing across regions.'
      : 'Verify current regional hiring trends using official labour portals.',
    dataMaturity: raw.dataMaturity || 'needs_review',
    lastUpdated: '2026-12-20'
  };
}
