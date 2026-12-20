// Central Registry of External Information Providers for Disha.
// Every entry documents real official URLs, access mode, auth env keys, licensing & update schedule.
// Zero unauthorized scraping; zero invented API endpoints.

export const RELIABILITY_TIERS = {
  tier1_official: { rank: 1, label: 'Official Government / Statutory Authority' },
  tier2_statistical: { rank: 2, label: 'National Statistical / Occupational Agency' },
  tier3_reputable: { rank: 3, label: 'Reputable Publisher / Public Feed' },
  tier4_encyclopedia: { rank: 4, label: 'Open Encyclopedia / Reference' }
};

export const FRESHNESS_THRESHOLDS_HOURS = {
  careers: 24 * 180,       // Occupational descriptions change slowly (~6 months)
  salaries: 24 * 365,      // National wage surveys publish annually (~12 months)
  colleges: 24 * 90,       // Institutional programmes/fees (~quarterly)
  courses: 24 * 90,
  scholarships: 24 * 14,   // Time-sensitive deadlines (~biweekly check)
  exams: 24 * 7,           // Schedules change frequently (~weekly check)
  opportunities: 24 * 7,   // Internships/competitions expire quickly
  news: 24 * 1,            // Industry news (~daily)
  reference_search: 24 * 7
};

export const DATA_PROVIDERS = [
  {
    id: 'news-google-rss',
    name: 'Google News RSS Search (10+ Career Sectors)',
    category: 'news',
    country: 'IN',
    officialWebsite: 'https://news.google.com/',
    endpoint: 'https://news.google.com/rss/search',
    authEnvKeys: [],
    authRequired: false,
    accessMode: 'live_rss',
    supportedFields: ['title', 'source', 'url', 'publishedAt', 'category', 'careerLinks'],
    schedule: 'Every 6 hours (0 */6 * * *)',
    rateLimitNote: 'Third-party unofficial RSS; cached 5–30 min per category to reduce load.',
    reliabilityTier: 'tier3_reputable',
    license: 'Public RSS links; original headlines remain property of publishers.',
    enabledByDefault: true
  },
  {
    id: 'search-wikipedia',
    name: 'Wikipedia MediaWiki Public Search API',
    category: 'reference_search',
    country: 'GLOBAL',
    officialWebsite: 'https://en.wikipedia.org/',
    endpoint: 'https://en.wikipedia.org/w/api.php',
    authEnvKeys: [],
    authRequired: false,
    accessMode: 'live_api',
    supportedFields: ['title', 'snippet', 'url', 'publishedAt'],
    schedule: 'On-demand with 10-minute server cache',
    rateLimitNote: 'Polite User-Agent required; avoid bulk scraping.',
    reliabilityTier: 'tier4_encyclopedia',
    license: 'CC BY-SA 4.0 (attribution & link preserved).',
    enabledByDefault: true
  },
  {
    id: 'search-tavily',
    name: 'Tavily Web Search API',
    category: 'reference_search',
    country: 'GLOBAL',
    officialWebsite: 'https://tavily.com/',
    endpoint: 'https://api.tavily.com/search',
    authEnvKeys: ['TAVILY_API_KEY'],
    authRequired: true,
    accessMode: 'api_key_required',
    supportedFields: ['title', 'snippet', 'url', 'source', 'publishedAt'],
    schedule: 'On-demand with 10-minute cache',
    rateLimitNote: 'Free Researcher plan: 1,000 credits/month (no card required).',
    reliabilityTier: 'tier3_reputable',
    license: 'Tavily API Terms of Service.',
    enabledByDefault: false
  },
  {
    id: 'search-serper',
    name: 'Serper.dev Google Search API',
    category: 'reference_search',
    country: 'GLOBAL',
    officialWebsite: 'https://serper.dev/',
    endpoint: 'https://google.serper.dev/search',
    authEnvKeys: ['SERPER_API_KEY'],
    authRequired: true,
    accessMode: 'api_key_required',
    supportedFields: ['title', 'snippet', 'url', 'source', 'publishedAt'],
    schedule: 'On-demand with 10-minute cache',
    rateLimitNote: '2,500 free one-time queries (no card required).',
    reliabilityTier: 'tier3_reputable',
    license: 'Serper Terms of Service.',
    enabledByDefault: false
  },
  {
    id: 'search-brave',
    name: 'Brave Search API',
    category: 'reference_search',
    country: 'GLOBAL',
    officialWebsite: 'https://brave.com/search/api/',
    endpoint: 'https://api.search.brave.com/res/v1/web/search',
    authEnvKeys: ['BRAVE_SEARCH_API_KEY'],
    authRequired: true,
    accessMode: 'api_key_required',
    supportedFields: ['title', 'snippet', 'url', 'source', 'publishedAt'],
    schedule: 'On-demand with 10-minute cache',
    rateLimitNote: '$5 monthly free credit (~1,000 req/mo); card required.',
    reliabilityTier: 'tier3_reputable',
    license: 'Brave Search API Terms.',
    enabledByDefault: false
  },
  {
    id: 'salary-bls-oews',
    name: 'U.S. Bureau of Labor Statistics (OEWS API v2)',
    category: 'salaries',
    country: 'US',
    officialWebsite: 'https://www.bls.gov/oes/',
    endpoint: 'https://api.bls.gov/publicAPI/v2/timeseries/data/',
    authEnvKeys: ['BLS_API_KEY'],
    authRequired: true,
    accessMode: 'api_key_required',
    supportedFields: ['careerId', 'country', 'medianSalary', 'meanSalary', 'currency', 'publicationDate'],
    schedule: 'Monthly check (annual OEWS release cycle)',
    rateLimitNote: 'Free v2 key: 500 requests/day, up to 50 series IDs per request.',
    reliabilityTier: 'tier2_statistical',
    license: 'U.S. Federal Government Public Domain (attribution recommended).',
    enabledByDefault: false
  },
  {
    id: 'careers-onet',
    name: 'O*NET Web Services & Bulk Database',
    category: 'careers',
    country: 'US',
    officialWebsite: 'https://www.onetcenter.org/',
    endpoint: 'https://services.onetcenter.org/ws/',
    authEnvKeys: ['ONET_USERNAME', 'ONET_PASSWORD'],
    authRequired: true,
    accessMode: 'api_key_required',
    supportedFields: ['onetCode', 'title', 'tasks', 'skills', 'tools', 'education'],
    schedule: 'Quarterly check',
    rateLimitNote: 'Free registered developer account required.',
    reliabilityTier: 'tier2_statistical',
    license: 'CC BY 4.0 bulk database; O*NET Web Services attribution & URL registration required.',
    enabledByDefault: false
  },
  {
    id: 'salary-canada-jobbank',
    name: 'Canada Job Bank Open Data (ESDC)',
    category: 'salaries',
    country: 'CA',
    officialWebsite: 'https://open.canada.ca/',
    endpoint: 'https://open.canada.ca/data/api/3/action/package_search',
    authEnvKeys: [],
    authRequired: false,
    accessMode: 'scheduled_dataset',
    supportedFields: ['nocCode', 'title', 'region', 'minSalary', 'maxSalary', 'currency', 'publicationDate'],
    schedule: 'Monthly dataset import',
    rateLimitNote: 'Bulk CSV/XML downloads preferred over polling.',
    reliabilityTier: 'tier2_statistical',
    license: 'Open Government Licence – Canada.',
    enabledByDefault: false
  },
  {
    id: 'salary-australia-jsa',
    name: 'Jobs and Skills Australia (JSA Data)',
    category: 'salaries',
    country: 'AU',
    officialWebsite: 'https://www.jobsandskills.gov.au/',
    endpoint: 'https://www.jobsandskills.gov.au/data',
    authEnvKeys: ['JSA_API_KEY'],
    authRequired: true,
    accessMode: 'scheduled_dataset',
    supportedFields: ['anzscoCode', 'title', 'outlook', 'skillsShortage', 'publicationDate'],
    schedule: 'Quarterly check',
    rateLimitNote: 'Free public access (myID / official portal registration may apply for API).',
    reliabilityTier: 'tier2_statistical',
    license: 'Australian Government CC BY open public data.',
    enabledByDefault: false
  },
  {
    id: 'salary-india-ncs',
    name: 'India National Career Service (NCS) / PLFS',
    category: 'salaries',
    country: 'IN',
    officialWebsite: 'https://www.ncs.gov.in/',
    endpoint: 'https://www.ncs.gov.in/',
    authEnvKeys: [],
    authRequired: false,
    accessMode: 'scheduled_dataset',
    supportedFields: ['ncoCode', 'title', 'education', 'sector'],
    schedule: 'Annual review (no open real-time salary JSON API confirmed)',
    rateLimitNote: 'Requires approved bulk dataset import; never scraped.',
    reliabilityTier: 'tier1_official',
    license: 'Government of India public portal — verify reuse terms.',
    enabledByDefault: false
  },
  {
    id: 'scholarships-nsp-mahadbt',
    name: 'National Scholarship Portal (NSP) & MahaDBT',
    category: 'scholarships',
    country: 'IN',
    officialWebsite: 'https://scholarships.gov.in/All-Scholarships',
    endpoint: 'https://scholarships.gov.in/All-Scholarships',
    authEnvKeys: [],
    authRequired: false,
    accessMode: 'scheduled_dataset',
    supportedFields: ['name', 'provider', 'eligibility', 'deadline', 'officialUrl'],
    schedule: 'Weekly verification (no public JSON API confirmed)',
    rateLimitNote: 'Verified manually / approved feed import only; never bypass portal checks.',
    reliabilityTier: 'tier1_official',
    license: 'Official government portals.',
    enabledByDefault: false
  },
  {
    id: 'exams-nta-cetcell',
    name: 'NTA (JEE / NEET) & Maharashtra State CET Cell',
    category: 'exams',
    country: 'IN',
    officialWebsite: 'https://nta.ac.in/',
    endpoint: 'https://nta.ac.in/',
    authEnvKeys: [],
    authRequired: false,
    accessMode: 'scheduled_dataset',
    supportedFields: ['examName', 'dates', 'eligibility', 'syllabusUrl', 'officialUrl'],
    schedule: 'Weekly check during admission cycles',
    rateLimitNote: 'No stable official JSON API confirmed; link to official bulletins.',
    reliabilityTier: 'tier1_official',
    license: 'Official examination authority notices.',
    enabledByDefault: false
  },
  {
    id: 'colleges-aishe-nirf',
    name: 'AISHE & NIRF Public Institutional Directories',
    category: 'colleges',
    country: 'IN',
    officialWebsite: 'https://www.nirfindia.org/',
    endpoint: 'https://www.nirfindia.org/',
    authEnvKeys: [],
    authRequired: false,
    accessMode: 'scheduled_dataset',
    supportedFields: ['collegeName', 'city', 'state', 'institutionType', 'websiteUrl'],
    schedule: 'Annual import after official release',
    rateLimitNote: 'Bulk dataset import into Supabase colleges table.',
    reliabilityTier: 'tier1_official',
    license: 'Government of India open institutional directories.',
    enabledByDefault: false
  },
  {
    id: 'opportunities-public-feeds',
    name: 'Authorized Opportunities & Internships Feed',
    category: 'opportunities',
    country: 'IN',
    officialWebsite: 'https://internship.aicte-india.org/',
    endpoint: '',
    authEnvKeys: ['OPPORTUNITIES_API_URL', 'OPPORTUNITIES_API_KEY'],
    authRequired: true,
    accessMode: 'api_key_required',
    supportedFields: ['organization', 'title', 'location', 'eligibility', 'deadline', 'url'],
    schedule: 'Daily sync once authorized partner feed is configured',
    rateLimitNote: 'Configurable per partner API terms.',
    reliabilityTier: 'tier1_official',
    license: 'Requires authorized feed agreement.',
    enabledByDefault: false
  }
];

export function getProviderById(id) {
  return DATA_PROVIDERS.find((p) => p.id === id) || null;
}

export function isProviderConfigured(provider, env = process.env) {
  if (!provider) return false;
  if (!provider.authRequired) return true;
  return provider.authEnvKeys.every((k) => Boolean(env[k]));
}
