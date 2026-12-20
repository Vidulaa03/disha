// Lightweight hash router compatible with static hosting, base:'./', and offline SW precaching.
const ALIASES = {
  '': 'home',
  '/': 'home',
  '/home': 'home',
  '/explore': 'explore',
  '/discover': 'discover',
  '/assessment': 'quiz',
  '/quiz': 'quiz',
  '/recommendations': 'recommend',
  '/recommend': 'recommend',
  '/roadmaps': 'roadmaps',
  '/skills': 'skills',
  '/journey': 'plan',
  '/plan': 'plan',
  '/opportunities': 'funding',
  '/funding': 'funding',
  '/exams': 'exams',
  '/pulse': 'news',
  '/news': 'news',
  '/shortlist': 'saved',
  '/saved': 'saved',
  '/myth-or-fact': 'myth',
  '/myth': 'myth',
  '/search': 'search'
};

const CANONICAL = {
  home: '/',
  explore: '/explore',
  discover: '/discover',
  quiz: '/assessment',
  recommend: '/recommendations',
  roadmaps: '/roadmaps',
  skills: '/skills',
  plan: '/journey',
  funding: '/opportunities',
  exams: '/exams',
  news: '/pulse',
  saved: '/shortlist',
  myth: '/myth-or-fact',
  search: '/search'
};

export function parseRoute(hash = '') {
  const raw = String(hash || '').replace(/^#/, '');
  const [pathPart, queryPart = ''] = raw.split('?');
  const path = pathPart.startsWith('/') ? pathPart : '/' + pathPart;
  const trimmed = path.length > 1 ? path.replace(/\/+$/, '') : path;
  const query = Object.fromEntries(new URLSearchParams(queryPart).entries());

  if (trimmed.startsWith('/careers/')) {
    const id = decodeURIComponent(trimmed.slice('/careers/'.length));
    if (id) return { name: 'detail', params: { id }, query };
  }

  const name = Object.hasOwn(ALIASES, trimmed) ? ALIASES[trimmed] : 'home';
  return { name, params: {}, query };
}

export function buildHash(name, params = {}, query = {}) {
  const basePath =
    name === 'detail' && params.id
      ? '/careers/' + encodeURIComponent(params.id)
      : CANONICAL[name] || '/';
  const qs = new URLSearchParams(
    Object.entries(query).filter(([, v]) => v !== undefined && v !== null && v !== '')
  ).toString();
  return '#' + basePath + (qs ? '?' + qs : '');
}

export function navGroupForRoute(name) {
  if (name === 'detail' || name === 'roadmaps' || name === 'skills') return 'explore';
  if (name === 'quiz' || name === 'recommend' || name === 'myth') return 'discover';
  if (name === 'exams') return 'funding';
  return name;
}

export function routeTitle(name, t, careerName) {
  const labels = {
    home: 'Disha — Discover your future',
    explore: 'Explore careers|करियर खोजें|करिअर शोधा',
    detail: careerName || 'Career roadmap|करियर रोडमैप|करिअर मार्ग',
    discover: 'Discover yourself|खुद को पहचानें|स्वतःला ओळखा',
    quiz: 'Interest assessment|रुचि आकलन|आवड चाचणी',
    recommend: 'Recommendations|करियर सुझाव|करिअर सूचना',
    roadmaps: 'Career roadmaps|करियर रोडमैप|करिअर मार्ग',
    skills: 'Skills|कौशल|कौशल्ये',
    plan: 'My journey|मेरी यात्रा|माझा प्रवास',
    funding: 'Opportunities & funding|अवसर और आर्थिक मदद|संधी व आर्थिक मदत',
    exams: 'Entrance guide|प्रवेश गाइड|प्रवेश मार्गदर्शक',
    news: 'Career Pulse|करियर पल्स|करिअर पल्स',
    saved: 'Shortlist|पसंदीदा|निवड',
    myth: 'Myth or fact|सच या मिथक|सत्य की समज',
    search: 'Search|खोजें|शोधा'
  };
  if (name === 'home') return labels.home;
  return `${t(labels[name] || labels.home)} · Disha`;
}
