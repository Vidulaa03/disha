// Lightweight hash router compatible with static hosting, base:'./', and offline SW precaching.
const ALIASES = {
  '': 'home',
  '/': 'home',
  '/home': 'home',
  '/explore': 'explore',
  '/colleges': 'colleges',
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
  '/search': 'search',
  '/upsc': 'upsc',
  '/civil-services': 'upsc',
  '/admin': 'admin'
};

const CANONICAL = {
  home: '/',
  explore: '/explore',
  colleges: '/colleges',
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
  search: '/search',
  upsc: '/upsc',
  admin: '/admin'
};

export function parseRoute(hash = '') {
  const raw = String(hash || '').replace(/^#/, '');
  const [pathPart, queryPart = ''] = raw.split('?');
  const path = pathPart.startsWith('/') ? pathPart : '/' + pathPart;
  const trimmed = path.length > 1 ? path.replace(/\/+$/, '') : path;
  const query = Object.fromEntries(new URLSearchParams(queryPart).entries());

  const detailPrefixes = [
    ['/careers/', 'detail'],
    ['/courses/', 'course-detail'],
    ['/scholarships/', 'scholarship-detail'],
    ['/exams/', 'exam-detail']
  ];
  for (const [prefix, routeName] of detailPrefixes) {
    if (trimmed.startsWith(prefix)) {
      let id = '';
      try {
        id = decodeURIComponent(trimmed.slice(prefix.length));
      } catch {
        return { name: routeName, params: { id: '' }, query };
      }
      if (id) return { name: routeName, params: { id }, query };
    }
  }

  const name = Object.hasOwn(ALIASES, trimmed) ? ALIASES[trimmed] : 'home';
  return { name, params: {}, query };
}

export function buildHash(name, params = {}, query = {}) {
  let basePath = CANONICAL[name] || '/';
  if (name === 'detail' && params.id) basePath = '/careers/' + encodeURIComponent(params.id);
  if (name === 'course-detail' && params.id) basePath = '/courses/' + encodeURIComponent(params.id);
  if (name === 'scholarship-detail' && params.id)
    basePath = '/scholarships/' + encodeURIComponent(params.id);
  if (name === 'exam-detail' && params.id) basePath = '/exams/' + encodeURIComponent(params.id);

  const qs = new URLSearchParams(
    Object.entries(query).filter(([, v]) => v !== undefined && v !== null && v !== '')
  ).toString();
  return '#' + basePath + (qs ? '?' + qs : '');
}

export function navGroupForRoute(name) {
  if (['detail', 'course-detail', 'roadmaps', 'skills', 'colleges', 'upsc'].includes(name)) return 'explore';
  if (['quiz', 'recommend', 'myth'].includes(name)) return 'discover';
  if (['exams', 'exam-detail', 'scholarship-detail'].includes(name)) return 'funding';
  return name;
}

export function routeTitle(name, t, itemName) {
  const labels = {
    home: 'Disha — Discover your future',
    explore: 'Explore careers|करियर खोजें|करिअर शोधा',
    colleges: 'Colleges|कॉलेज|महाविद्यालये',
    detail: itemName || 'Career roadmap|करियर रोडमैप|करिअर मार्ग',
    'course-detail': itemName || 'Course details|कोर्स विवरण|अभ्यासक्रम तपशील',
    'scholarship-detail': itemName || 'Scholarship details|छात्रवृत्ति विवरण|शिष्यवृत्ती तपशील',
    'exam-detail': itemName || 'Exam details|परीक्षा विवरण|परीक्षा तपशील',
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
    search: 'Search|खोजें|शोधा',
    upsc: 'UPSC Civil Services|UPSC सिविल सेवाएँ|UPSC नागरी सेवा',
    admin: 'NGO Admin Preview|NGO एडमिन प्रीव्यू|NGO ॲडमिन प्रीव्ह्यू'
  };
  if (name === 'home') return labels.home;
  return `${t(labels[name] || labels.home)} · Disha`;
}
