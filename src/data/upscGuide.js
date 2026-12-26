export const UPSC_OVERVIEW = {
  fullForm: 'Union Public Service Commission (UPSC)',
  commissionRole:
    'UPSC is India’s constitutional recruitment body that conducts national examinations for senior public services, including the Civil Services Examination (CSE).',
  examSummary:
    'The Civil Services Examination (CSE) selects officers for All India Services and Central Civil Services who help run government administration, policing, diplomacy, taxation, railways, and public welfare.',
  whyImportant:
    'Civil servants turn laws and government budgets into everyday public services — from running district hospitals and schools to managing disaster response, foreign embassies, and fair taxation.',
  responsibilityAreas: [
    { id: 'admin', label: 'Administration', detail: 'Coordinating district departments, schools, healthcare, and civic services.' },
    { id: 'safety', label: 'Public Safety', detail: 'Maintaining law and order, community policing, and emergency response.' },
    { id: 'foreign', label: 'Foreign Relations', detail: 'Representing India abroad, supporting citizens overseas, and building treaties.' },
    { id: 'tax', label: 'Taxation & Finance', detail: 'Administering tax systems, public budgets, and transparent financial audits.' },
    { id: 'development', label: 'Public Development', detail: 'Delivering welfare schemes, rural infrastructure, and sustainable growth.' }
  ]
};

export const UPSC_ELIGIBILITY = {
  minAge: 21,
  generalUpperAge: 32,
  relaxations: [
    { category: 'General / EWS', ageLimit: '21 – 32 years', attempts: '6 attempts' },
    { category: 'OBC (Non-Creamy Layer)', ageLimit: '21 – 35 years (+3 yrs relaxation)', attempts: '9 attempts' },
    { category: 'SC / ST', ageLimit: '21 – 37 years (+5 yrs relaxation)', attempts: 'Unlimited up to upper age limit' },
    { category: 'PwBD', ageLimit: 'Category-specific limits may include additional relaxation', attempts: 'Category-specific provisions apply' }
  ],
  education:
    'A bachelor’s degree (graduation) from any recognised university. Students from Science, Commerce, and Arts backgrounds are all equally eligible to appear after graduation.',
  nationality:
    'Indian citizenship is required for IAS, IPS, and IFS. For other Central Civil Services, Indian citizens as well as specific eligible categories (such as subjects of Nepal/Bhutan or notified migrants) may apply as per official rules.',
  officialNote:
    'Eligibility rules, age cut-offs, and attempt counts can change. Always verify the latest official UPSC Civil Services Examination notification before applying.'
};

export const UPSC_EXAM_STAGES = [
  {
    id: 'prelims',
    step: 'Stage 1',
    title: 'Preliminary Examination (Prelims)',
    badge: 'Screening Stage • Objective MCQs',
    summary:
      'A one-day objective multiple-choice exam designed to shortlist candidates for the Main Examination. Prelims marks are not counted in the final merit list.',
    papers: [
      'General Studies Paper I (History, Geography, Polity, Economy, Environment, Science & Current Affairs)',
      'CSAT — General Studies Paper II (Logical reasoning, comprehension, and basic numeracy; qualifying with 33%)'
    ]
  },
  {
    id: 'mains',
    step: 'Stage 2',
    title: 'Main Examination (Mains)',
    badge: 'Written Stage • Descriptive Answers',
    summary:
      'A multi-day written examination testing clarity of thought, balanced analysis, and deep understanding across subjects.',
    papers: [
      'Essay Paper',
      'General Studies Papers I, II, III & IV (Heritage, Governance, Economy & Tech, Ethics)',
      'Optional Subject Papers I & II (one subject you choose)',
      'Qualifying Indian Language & English Papers'
    ]
  },
  {
    id: 'interview',
    step: 'Stage 3',
    title: 'Interview (Personality Test)',
    badge: 'Final Stage • Board Conversation',
    summary:
      'A conversation with a UPSC board that evaluates communication, general awareness, judgement, decision-making, and a balanced personality — not rote memorisation.'
  }
];

export const UPSC_SUBJECTS = [
  {
    id: 'history',
    name: 'History',
    focus: 'Indian history, India’s freedom struggle, cultural heritage, and key world history events.'
  },
  {
    id: 'geography',
    name: 'Geography',
    focus: 'Indian geography, monsoons and climate, natural resources, maps, and world geography.'
  },
  {
    id: 'polity',
    name: 'Political Science',
    focus: 'The Indian Constitution, Parliament, courts, local governments, and how political systems work.'
  },
  {
    id: 'economics',
    name: 'Economics',
    focus: 'How the Indian economy grows, government budgeting, banking, agriculture, and inclusive development.'
  },
  {
    id: 'science',
    name: 'General Science',
    focus: 'Core scientific concepts from school and everyday developments in space, health, and technology.'
  },
  {
    id: 'environment',
    name: 'Environment',
    focus: 'Biodiversity, wildlife conservation, pollution control, and climate change responses.'
  },
  {
    id: 'current-affairs',
    name: 'Current Affairs',
    focus: 'Important national and international news, public policies, and major social developments.'
  },
  {
    id: 'aptitude',
    name: 'Mathematics & Reasoning',
    focus: 'Logical thinking, reading comprehension, data interpretation, and everyday problem-solving.'
  }
];

export const UPSC_OPTIONAL_EXAMPLES = [
  'Sociology',
  'Geography',
  'History',
  'Psychology',
  'Mathematics',
  'Political Science'
];

export const UPSC_ROADMAP = [
  {
    id: 'g7-8',
    stage: 'Grades 7–8',
    title: 'Build curiosity & reading habits',
    points: [
      'Read storybooks, newspapers for young readers, and age-friendly magazines regularly.',
      'Enjoy basic History, Civics, and Geography in school to see how the world connects.',
      'Ask questions about how your town or city works — roads, water, schools, and local offices.'
    ]
  },
  {
    id: 'g9-10',
    stage: 'Grades 9–10',
    title: 'Strengthen school fundamentals',
    points: [
      'Build strong clarity in NCERT Social Science, Science, and Mathematics concepts.',
      'Follow major national and world news to understand cause and effect.',
      'Practise writing clear short paragraphs and explaining ideas in your own words.'
    ]
  },
  {
    id: 'g11-12',
    stage: 'Grades 11–12',
    title: 'Explore subjects & degree choices',
    points: [
      'Dive deeper into the subjects you chose (Science, Commerce, or Arts — all are valid for UPSC).',
      'Learn how Indian government institutions, laws, and budgets operate.',
      'Practise structured essay writing and explore undergraduate degrees you genuinely enjoy.'
    ]
  },
  {
    id: 'post-grad',
    stage: 'After Graduation',
    title: 'Structured UPSC preparation',
    points: [
      'Study the official UPSC CSE syllabus carefully and review previous-year question papers.',
      'Choose an optional subject you are comfortable writing about in depth.',
      'Practise mock tests, answer writing, and steady revision after completing graduation.'
    ]
  }
];

export const UPSC_SERVICES = [
  {
    code: 'IAS',
    name: 'Indian Administrative Service',
    tag: 'District & Policy Administration',
    dayToDay:
      'Works as Sub-Divisional Magistrate or District Collector, coordinates public departments, implements welfare schemes, and leads disaster relief and development.'
  },
  {
    code: 'IPS',
    name: 'Indian Police Service',
    tag: 'Law Enforcement & Public Safety',
    dayToDay:
      'Leads police forces at district or state levels, oversees crime prevention, traffic and cyber safety, community policing, and emergency law-and-order operations.'
  },
  {
    code: 'IFS',
    name: 'Indian Foreign Service',
    tag: 'Diplomacy & Global Relations',
    dayToDay:
      'Represents India in embassies and international summits, negotiates trade and cultural agreements, and supports Indian citizens living or travelling abroad.'
  },
  {
    code: 'IRS',
    name: 'Indian Revenue Service',
    tag: 'Taxation & Financial Integrity',
    dayToDay:
      'Administers direct or indirect tax laws, investigates financial evasion, ensures fair revenue collection for public budgets, and assists taxpayers.'
  },
  {
    code: 'IA&AS',
    name: 'Indian Audit & Accounts Service',
    tag: 'Public Finance Auditing',
    dayToDay:
      'Audits government departments and public projects under the Comptroller and Auditor General (CAG) to check that public money is spent properly.'
  },
  {
    code: 'IRMS',
    name: 'Indian Railway Management Service',
    tag: 'National Rail Operations',
    dayToDay:
      'Manages passenger and freight rail operations, station modernisation, safety systems, and large-scale transport logistics across India.'
  },
  {
    code: 'IPoS',
    name: 'Indian Postal Service',
    tag: 'Postal & Citizen Services',
    dayToDay:
      'Runs India’s vast postal network, parcel logistics, citizen savings schemes, and rural financial inclusion services.'
  }
];

export const UPSC_RESOURCES = [
  {
    name: 'UPSC Official Website',
    url: 'https://upsc.gov.in/',
    desc: 'Official source for exam notifications, syllabus PDFs, exam calendars, and previous-year question papers.'
  },
  {
    name: 'NCERT Textbooks',
    url: 'https://ncert.nic.in/textbook.php',
    desc: 'Free official school textbooks from Classes 1–12 that build the conceptual foundation for History, Geography, Polity, Economy, and Science.'
  },
  {
    name: 'Press Information Bureau (PIB)',
    url: 'https://pib.gov.in/',
    desc: 'Verified Government of India press releases explaining new policies, schemes, and national initiatives.'
  },
  {
    name: 'PRS Legislative Research',
    url: 'https://prsindia.org/',
    desc: 'Clear, non-partisan summaries of bills, parliamentary debates, and major public laws in India.'
  }
];

export const UPSC_INTEREST_QUESTIONS = [
  {
    id: 'help-society',
    prompt: 'Do you enjoy helping people and contributing to society?',
    aspect: 'Public welfare & community development (IAS, IPoS)',
    aspectId: 'IAS'
  },
  {
    id: 'gov-world',
    prompt: 'Are you curious about how governments, laws, and countries work?',
    aspect: 'Governance & international relations (IAS, IFS)',
    aspectId: 'IFS'
  },
  {
    id: 'solve-decisions',
    prompt: 'Do you like solving complex problems and making fair decisions?',
    aspect: 'Field leadership & crisis response (IAS, IPS)',
    aspectId: 'IPS'
  },
  {
    id: 'current-events',
    prompt: 'Do you enjoy reading or talking about current events and news?',
    aspect: 'Policy analysis & diplomacy (IFS, IA&AS)',
    aspectId: 'IFS'
  },
  {
    id: 'leadership',
    prompt: 'Are you comfortable taking responsibility and leading a team?',
    aspect: 'Department & operations management (IPS, IRMS)',
    aspectId: 'IRMS'
  },
  {
    id: 'communicate',
    prompt: 'Do you enjoy communicating ideas and participating in discussions?',
    aspect: 'Public outreach, taxation & administration (IRS, IAS)',
    aspectId: 'IRS'
  }
];

/**
 * Computes friendly, non-predictive exploration feedback from toggled interest answers.
 * Never predicts exam success or claims aptitude diagnosis.
 */
export function evaluateCivilServicesInterest(answers = {}) {
  const matched = UPSC_INTEREST_QUESTIONS.filter((q) => Boolean(answers[q.id]));
  const count = matched.length;
  const highlightedAspects = Array.from(new Set(matched.map((q) => q.aspect)));

  if (count === 0) {
    return {
      count,
      headline: 'Tap any statements above to explore what connects with you',
      message:
        'You do not have to decide anything today. Notice which everyday activities sound interesting — from solving local problems to following world news.',
      highlightedAspects: []
    };
  }
  if (count <= 2) {
    return {
      count,
      headline: 'A few areas of public service caught your eye',
      message:
        'Even if only one or two parts sound interesting, exploring how public institutions work can open up careers in policy, law, diplomacy, or civic tech alongside civil services.',
      highlightedAspects
    };
  }
  if (count <= 4) {
    return {
      count,
      headline: 'Several parts of civil services match your curiosity',
      message:
        'You seem drawn to understanding society and taking thoughtful action. Keep reading widely and exploring school subjects you enjoy — there is no rush to start exam prep in school.',
      highlightedAspects
    };
  }
  return {
    count,
    headline: 'Strong curiosity for public service and leadership',
    message:
      'Many aspects of civil services resonate with what you enjoy! Focus on building strong school fundamentals, reading habits, and exploring what different services do day to day.',
    highlightedAspects
  };
}

export const UPSC_ELIGIBILITY_DETAILS = [
  {
    title: 'Age',
    detail:
      'A candidate must generally be at least 21 and must not have attained the category-specific upper age limit on the date fixed by the official notification.'
  },
  {
    title: 'Education',
    detail:
      'A bachelor’s degree from a recognised university is generally required. Arts, Commerce, Science, Engineering and medical graduates can qualify. Final-year students may apply provisionally when the notification permits, subject to proof-of-degree deadlines.'
  },
  {
    title: 'Nationality',
    detail:
      'Indian citizenship is required for IAS, IPS and Indian Foreign Service appointments. Other services have separate provisions for certain non-citizens specified in UPSC rules; always check the notification.'
  },
  {
    title: 'Attempts',
    detail:
      'An attempt is generally counted only when a candidate appears in at least one Prelims paper. Standard limits are 6 for General/EWS, 9 for OBC, unlimited within the applicable age limit for SC/ST, and category-specific provisions for PwBD.'
  }
];

export const UPSC_OTHER_SERVICES = [
  ['Indian Audit and Accounts Service', 'Audit and account for Union government departments and public entities, checking public spending and financial records.'],
  ['Indian Railway Management Service', 'Manage rail operations, passenger services, freight logistics, infrastructure and railway safety.'],
  ['Indian Postal Service', 'Lead postal operations, parcel networks, citizen savings schemes and rural financial services.'],
  ['Indian Defence Accounts Service', 'Handle defence finance, military accounts, budgeting and audit responsibilities.'],
  ['Indian Civil Accounts Service', 'Manage Central government receipts, payments and accounting systems.'],
  ['Indian Information Service', 'Communicate official government information through media, publicity and public-information systems.'],
  ['Indian Trade Service', 'Support trade policy, exports, commerce administration and international trade operations.']
];

export const UPSC_SUBJECT_DETAILS = [
  ['History', 'Ancient and medieval India, modern India, the freedom struggle and selected world history.'],
  ['Geography', 'Physical geography, Indian geography, climate, resources, population and world geography.'],
  ['Indian Polity', 'The Constitution, Fundamental Rights, Parliament, the judiciary, the executive and government institutions.'],
  ['Economics', 'Core concepts, the Indian economy, banking, inflation, budgets, spending and development.'],
  ['Environment & Ecology', 'Ecosystems, biodiversity, conservation, climate change and environmental policy.'],
  ['Science & Technology', 'Space, biotechnology, information technology and responsible use of emerging technologies.'],
  ['Ethics', 'Integrity, objectivity, accountability, empathy and ethical dilemmas in public administration.'],
  ['Current Affairs', 'National and international developments, schemes, court judgments and economic/environmental issues.'],
  ['CSAT', 'Reading comprehension, logical and analytical ability, decision-making and basic numerical aptitude.']
];

export const UPSC_OPTIONAL_SUBJECTS = [
  'Sociology', 'Geography', 'History', 'Psychology',
  'Political Science and International Relations', 'Mathematics',
  'Public Administration', 'Anthropology', 'Economics',
  'Philosophy', 'Literature subjects'
];

export const UPSC_SKILLS = [
  ['Communication', 'Explain a flood-relief plan clearly to residents in several communities.'],
  ['Leadership', 'Coordinate departments while a team delivers a difficult public project.'],
  ['Decision-making', 'Compare limited relief options and choose a fair, practical priority.'],
  ['Problem-solving', 'Trace why a scholarship beneficiary is failing to access an approved scheme.'],
  ['Empathy', 'Listen to why a family struggles to reach healthcare or education.'],
  ['Critical thinking', 'Check evidence before accepting a claim about a public policy.'],
  ['Integrity', 'Apply the rules consistently, even when a decision is personally inconvenient.'],
  ['Awareness', 'Understand how a court judgment, budget or global event affects daily public life.']
];

export const UPSC_SCENARIOS = [
  {
    id: 'water',
    prompt: 'A government school in a village does not have enough drinking water. What would you do first?',
    options: [
      ['map', 'Understand the problem by checking the supply, talking to students and coordinating the responsible department.'],
      ['blame', 'Immediately blame one department without collecting facts.'],
      ['ignore', 'Assume it is temporary and take no action.']
    ]
  },
  {
    id: 'flood',
    prompt: 'Floods affect several villages. How should relief be prioritised?',
    options: [
      ['needs', 'Identify urgent needs, reach isolated areas, coordinate agencies and communicate regularly.'],
      ['route', 'Send all resources to the nearest village first.'],
      ['announce', 'Issue a notice but leave coordination to others.']
    ]
  },
  {
    id: 'scholarship',
    prompt: 'A low-income student cannot access an available government scholarship. What is a practical first step?',
    options: [
      ['barriers', 'Check eligibility, application errors and local access barriers, then connect the family to the correct help desk.'],
      ['assume', 'Assume the family did not want the scholarship.'],
      ['delay', 'Wait for a complaint instead of proactively identifying the problem.']
    ]
  },
  {
    id: 'cyber',
    prompt: 'A community reports a rise in cybercrime. How can public safety improve?',
    options: [
      ['prevent', 'Improve reporting channels, awareness and specialist investigation coordination.'],
      ['fear', 'Tell residents to stop using all digital services.'],
      ['individual', 'Expect every resident to solve complex cybercrime alone.']
    ]
  },
  {
    id: 'departments',
    prompt: 'Two departments disagree about who is responsible for a development project. What approach helps?',
    options: [
      ['coordinate', 'Clarify objectives, identify overlaps, assign responsibilities and keep a shared timeline.'],
      ['compete', 'Ask both departments to compete for credit.'],
      ['none', 'Wait until the public complains before assigning responsibility.']
    ]
  }
];

export const UPSC_FAQS = [
  ['What is the difference between UPSC and IAS?', 'UPSC is the constitutional commission that conducts examinations. IAS is one service for which candidates may be selected through the Civil Services Examination.'],
  ['Is UPSC an examination or a government job?', 'UPSC is the commission. Civil Services Examination is the process used to recruit officers for several services.'],
  ['Can Science students become IAS officers?', 'Yes. A recognised bachelor’s degree is the general requirement; no particular school science stream is compulsory.'],
  ['Can Commerce students become IAS officers?', 'Yes. A recognised bachelor’s degree makes a candidate eligible, subject to age, nationality and notification rules.'],
  ['Is an Arts degree compulsory for UPSC?', 'No. Arts, Commerce, Science, Engineering and other recognised degree paths can qualify.'],
  ['Can engineers become civil servants?', 'Yes. Engineering graduates are eligible if they meet the examination requirements.'],
  ['Is coaching compulsory?', 'No. Coaching is optional; candidates may prepare using the official syllabus, NCERT material, newspapers and disciplined self-study or another study method.'],
  ['How many years does UPSC preparation take?', 'There is no fixed number. It depends on graduation preparation, familiarity with subjects, practice and the individual study approach.'],
  ['Is UPSC very difficult?', 'The examination is highly competitive and demanding, but difficulty is not a reason for school students to start intensive coaching early.'],
  ['Can I prepare while studying in college?', 'Yes. Interested students can gradually build foundations, explore the syllabus and practise writing without replacing degree studies.'],
  ['What happens if I clear Prelims but not Mains?', 'You may qualify for Mains in that year, but if you do not meet the Mains stage requirements, you may need to prepare and attempt again subject to the eligibility limits.'],
  ['What is the difference between IAS, IPS and IFS?', 'IAS mainly involves district and public administration, IPS leads police administration and public safety, and Indian Foreign Service officers handle diplomacy and international relations.'],
  ['Can I become an IAS officer directly after Grade 12?', 'No. A recognised bachelor’s degree is generally required, and a candidate must also meet the official age and other rules.'],
  ['Does UPSC guarantee an IAS posting?', 'No. Service allocation depends on rank, preferences, vacancies, category rules and applicable allocation policies.'],
  ['What happens after clearing the interview?', 'A merit list is prepared using Mains and Interview marks. Allocation and training depend on the selected service and official rules.'],
  ['Can I appear for UPSC more than once?', 'Yes, subject to category-specific attempt limits and upper-age rules in the notification.'],
  ['Are there jobs other than IAS through UPSC?', 'Yes. CSE recruits officers for IPS, IFS, IRS, audit, rail, postal, accounts, information, trade and several other services.'],
  ['Can I prepare for UPSC while pursuing another career?', 'Yes, but preparation while employed requires a sustainable plan and should not distract from degree or employment responsibilities.']
];
