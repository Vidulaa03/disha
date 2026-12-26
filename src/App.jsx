import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  tr,
  streams,
  domains,
  careers,
  questions,
  aptitude,
  weeks
} from './data.js';
import {
  ALL_CAREERS,
  CAREER_BY_ID,
  CAREER_FAMILIES
} from './data/careers/index.js';
import {
  INTEREST_CATEGORIES,
  COURSES,
  SCHOLARSHIPS_RICH,
  EXAMS_RICH,
  MYTHS_RICH
} from './data/catalog.js';
import { scoreInterests, scoreAptitude, recommend, feeRemaining } from './logic.js';
import { buildRecommendations, evaluateScholarshipEligibility } from './engine/recommend.js';
import { RoadmapDirectory } from './Discovery.jsx';
import News from './News.jsx';
import { parseRoute, buildHash, navGroupForRoute, routeTitle } from './router.js';
import {
  SkipLink,
  PageHeader,
  PageBanner,
  SectionHeading,
  Button,
  ProgressBar,
  Notice,
  CareerCard
} from './components/ui.jsx';
import { DomainIconSvg, HeroComposition } from './components/Illustrations.jsx';
import OnboardingTour from './components/OnboardingTour.jsx';
import { ONBOARDING_STORAGE_KEY, loadOnboardingState } from './data/onboarding.js';
import {
  CareerDetailPage,
  CourseDetailPage,
  ScholarshipDetailPage,
  ExamDetailPage,
  CollegesPage
} from './pages/DetailPages.jsx';
import ExplorePage from './pages/ExplorePage.jsx';
import SkillsPage from './pages/SkillsPage.jsx';
import RecommendationsPage from './pages/RecommendationsPage.jsx';
import SearchPage from './pages/SearchPage.jsx';
import JourneyPage from './pages/JourneyPage.jsx';
import ShortlistPage from './pages/ShortlistPage.jsx';
import AdminPage from './pages/AdminPage.jsx';
import UPSCPage from './pages/UPSCPage.jsx';
import heroImage from './assets/students.webp';

const PRIMARY_NAV = [
  ['home', '⌂', 'Home|होम|मुख्यपृष्ठ'],
  ['explore', '⌕', 'Explore|खोजें|शोधा'],
  ['discover', '✧', 'Discover yourself|खुद को पहचानें|स्वतःला ओळखा'],
  ['plan', '✓', 'My journey|मेरी यात्रा|माझा प्रवास'],
  ['funding', '₹', 'Opportunities|अवसर|संधी'],
  ['news', '◉', 'Career Pulse|करियर पल्स|करिअर पल्स']
];

const MOBILE_NAV = [
  ['home', '⌂', 'Home|होम|मुख्यपृष्ठ'],
  ['explore', '⌕', 'Explore|खोजें|शोधा'],
  ['discover', '✧', 'Discover|पहचानें|ओळखा'],
  ['plan', '✓', 'Journey|यात्रा|प्रवास'],
  ['funding', '₹', 'Opps|अवसर|संधी']
];

const SECONDARY_NAV = [
  ['saved', '♡', 'Shortlist|पसंदीदा|निवड'],
  ['admin', '▦', 'NGO preview|NGO प्रीव्यू|NGO प्रीव्ह्यू']
];

const MOBILE_DRAWER_NAV = [
  ['news', '◉', 'Career Pulse|करियर पल्स|करिअर पल्स'],
  ['upsc', '⚖', 'UPSC Civil Services|UPSC सिविल सेवाएँ|UPSC नागरी सेवा'],
  ['saved', '♡', 'Shortlist|पसंदीदा|निवड'],
  ['quiz', '✦', 'Assessment|आकलन|चाचणी'],
  ['recommend', '↗', 'Recommendations|सुझाव|सूचना'],
  ['roadmaps', '↝', 'Roadmaps|रोडमैप|मार्ग'],
  ['colleges', '⌂', 'Colleges|कॉलेज|महाविद्यालये'],
  ['exams', '↗', 'Entrance guide|प्रवेश गाइड|प्रवेश मार्गदर्शक'],
  ['skills', '⌘', 'Skills|कौशल|कौशल्ये'],
  ['myth', '?', 'Myth or fact|सच या मिथक|सत्य की समज'],
  ['admin', '▦', 'NGO preview|NGO प्रीव्यू|NGO प्रीव्ह्यू']
];

function useLocal(key, initial) {
  const [v, set] = useState(() => {
    try {
      const raw = localStorage.getItem('disha-' + key);
      return raw === null ? initial : JSON.parse(raw);
    } catch {
      return initial;
    }
  });
  useEffect(() => {
    try {
      localStorage.setItem('disha-' + key, JSON.stringify(v));
    } catch {}
  }, [v, key]);
  return [v, set];
}

function loadInitialShortlist() {
  try {
    const v2 = JSON.parse(localStorage.getItem('disha-shortlist-v2'));
    if (v2 && Array.isArray(v2.career)) return v2;
    // Preserve legacy v1 shortlist cleanly
    const legacy = JSON.parse(localStorage.getItem('disha-saved'));
    if (Array.isArray(legacy)) {
      return { career: legacy, course: [], scholarship: [], exam: [], skill: [] };
    }
  } catch {}
  return { career: [], course: [], scholarship: [], exam: [], skill: [] };
}

const currency = (n) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0
  }).format(n);

export default function App() {
  const [lang, setLang] = useLocal('lang', 'en');
  const t = (s) => tr(s, lang);
  const [theme, setTheme] = useState(() => {
    try {
      const saved = localStorage.getItem('disha-theme');
      if (saved === 'dark' || saved === 'light') return saved;
      return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    } catch {
      return 'light';
    }
  });

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try {
      localStorage.setItem('disha-theme', theme);
    } catch {}
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', theme === 'dark' ? '#121017' : '#3a1c71');
  }, [theme]);

  const [route, setRoute] = useState(() => parseRoute(window.location.hash));
  const [filter, setFilter] = useState(() => route.query.pathway || 'all');
  const [domainFilter, setDomainFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [detailFrom, setDetailFrom] = useState({ name: 'explore', query: {} });

  const [shortlist, setShortlist] = useState(loadInitialShortlist);
  const [checks, setChecks] = useLocal('checks', []);
  const [plan, setPlan] = useLocal('plan', ['', '', '']);
  const [goals, setGoals] = useLocal('goals', []);
  const [recentViewed, setRecentViewed] = useLocal('recent-careers', []);
  const [recentSearches, setRecentSearches] = useLocal('recent-searches', []);
  const [answers, setAnswers] = useLocal('interests', {});
  const [apt, setApt] = useLocal('aptitude', {});
  const [result, setResult] = useLocal('assessment-complete', false);
  const [mythIndex, setMythIndex] = useLocal('myth-index', 0);
  const [mythAnswers, setMythAnswers] = useLocal('myth-answers', {});
  const [selectedSubjects, setSelectedSubjects] = useLocal('subjects', []);
  const [learningMode, setLearningMode] = useLocal('learning-mode', 'any');
  const [grade, setGrade] = useLocal('grade', '');
  const [stateCode, setStateCode] = useLocal('state-code', '');
  const [gender, setGender] = useLocal('gender', 'unspecified');
  const [roadProgress, setRoadProgress] = useLocal('road-progress', {});
  const [recFeedback, setRecFeedback] = useLocal('rec-feedback', {});
  const [evalEvents, setEvalEvents] = useLocal('rec-events', []);

  const [stage, setStage] = useState('intro');
  const [step, setStep] = useState(0);
  const [fund, setFund] = useState('all');
  const [fee, setFee] = useState('60000');
  const [aid, setAid] = useState('30000');
  const [other, setOther] = useState('0');
  const [install, setInstall] = useState(null);
  const [showInstall, setShowInstall] = useState(false);
  const [drawer, setDrawer] = useState(false);
  const [globalQuery, setGlobalQuery] = useState(() => route.query.q || '');
  const [newsField, setNewsField] = useState(() => route.query.field || 'tech');
  const [miniMythPick, setMiniMythPick] = useState(null);
  const [onboarding, setOnboarding] = useState(() => loadOnboardingState());
  const [tourOpen, setTourOpen] = useState(() => loadOnboardingState().status === 'pending');

  const persistOnboarding = (next) => {
    setOnboarding(next);
    try {
      localStorage.setItem(ONBOARDING_STORAGE_KEY, JSON.stringify(next));
    } catch {}
  };

  const handleTourStep = (stepIdx) => {
    setOnboarding((prev) => {
      if (prev.status !== 'pending') return prev;
      const next = { ...prev, step: stepIdx };
      try {
        localStorage.setItem(ONBOARDING_STORAGE_KEY, JSON.stringify(next));
      } catch {}
      return next;
    });
  };

  const handleSkipTour = () => {
    persistOnboarding({ status: 'skipped', step: onboarding.step || 0 });
    setTourOpen(false);
  };

  const handleFinishTour = (target = 'home') => {
    persistOnboarding({ status: 'completed', step: 0 });
    setTourOpen(false);
    navigate(target);
  };

  const replayTour = () => {
    setDrawer(false);
    persistOnboarding({ status: 'completed', step: 0 });
    setTourOpen(true);
  };

  const mainRef = useRef(null);
  const isFirstRender = useRef(true);

  useEffect(() => {
    try {
      localStorage.removeItem('disha-grade');
      localStorage.setItem('disha-shortlist-v2', JSON.stringify(shortlist));
      // Keep legacy key synced for compatibility
      localStorage.setItem('disha-saved', JSON.stringify(shortlist.career));
    } catch {}
  }, [shortlist]);

  const page = route.name;
  const activeNav = navGroupForRoute(page);

  const detail = page === 'detail' ? CAREER_BY_ID[route.params.id] || null : null;
  const courseDetail =
    page === 'course-detail' ? COURSES.find((c) => c.id === route.params.id) || null : null;
  const scholarshipDetail =
    page === 'scholarship-detail'
      ? SCHOLARSHIPS_RICH.find((s) => s.id === route.params.id) || null
      : null;
  const examDetail =
    page === 'exam-detail' ? EXAMS_RICH.find((e) => e.id === route.params.id) || null : null;

  const totalSavedCount =
    shortlist.career.length +
    shortlist.course.length +
    shortlist.scholarship.length +
    shortlist.exam.length +
    shortlist.skill.length;

  const profile = {
    answers,
    completed: result,
    subjects: selectedSubjects,
    mode: learningMode,
    grade,
    stateCode,
    gender,
    savedCareers: shortlist.career
  };

  const recs = buildRecommendations(profile, recFeedback);
  const totalTasks = weeks.reduce((n, w) => n + w[1].length, 0);
  const progress = Math.round((checks.length / totalTasks) * 100);
  const remaining = feeRemaining(fee, aid, other);
  const interestScores = Object.fromEntries(scoreInterests(answers));
  const topScore = Math.max(0, ...Object.values(interestScores));
  // Keep the quiz overview manageable while including each matching career family.
  const candidates = topScore ? CAREER_FAMILIES.flatMap(family =>
    ALL_CAREERS.filter(c => c.family === family.id && interestScores[c.domain] === topScore)
      .slice(0, 2).map(c => ({...c, score: topScore}))
  ) : [];
  const activeRoadmapsCount = ALL_CAREERS.filter((c) => (roadProgress[c.id] || []).length > 0).length;

  const logEvent = useCallback((entityType, entityId, eventType) => {
    setEvalEvents((prev) =>
      [...prev.slice(-199), { entityType, entityId, eventType, at: new Date().toISOString() }]
    );
  }, []);

  const isSaved = (type, id) => (shortlist[type] || []).includes(id);

  const toggleSave = (type, id) => {
    setShortlist((prev) => {
      const list = prev[type] || [];
      const exists = list.includes(id);
      if (!exists) logEvent(type, id, 'save');
      return { ...prev, [type]: exists ? list.filter((x) => x !== id) : [...list, id] };
    });
  };

  const handleFeedback = (entityType, id, value) => {
    const key = `${entityType}:${id}`;
    setRecFeedback((prev) => {
      const next = { ...prev };
      if (!value) delete next[key];
      else next[key] = value;
      return next;
    });
    if (value) logEvent(entityType, id, value);
  };

  const navigate = useCallback((name, params = {}, query = {}) => {
    const hash = buildHash(name, params, query);
    if (window.location.hash !== hash) {
      window.location.hash = hash;
    } else {
      setRoute(parseRoute(hash));
    }
    setDrawer(false);
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, []);

  useEffect(() => {
    const onHashChange = () => {
      const next = parseRoute(window.location.hash);
      setRoute(next);
      if (next.name === 'explore' && next.query.pathway) setFilter(next.query.pathway);
      if (next.name === 'news' && next.query.field) setNewsField(next.query.field);
      if (next.name === 'search' && next.query.q !== undefined) setGlobalQuery(next.query.q);
      setDrawer(false);
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
    const itemName = detail
      ? t(detail.name)
      : courseDetail
      ? courseDetail.name
      : scholarshipDetail
      ? scholarshipDetail.name
      : examDetail
      ? examDetail.name
      : undefined;
    document.title = routeTitle(page, t, itemName);
  }, [lang, page, detail, courseDetail, scholarshipDetail, examDetail]);

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    if (mainRef.current) mainRef.current.focus({ preventScroll: true });
  }, [page, route.params.id]);

  useEffect(() => {
    if (detail) {
      setRecentViewed((prev) => [detail.id, ...prev.filter((id) => id !== detail.id)].slice(0, 4));
    }
  }, [detail?.id]);

  useEffect(() => {
    const handler = (e) => {
      e.preventDefault();
      setInstall(e);
    };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  // Global keyboard shortcut: Ctrl+K / Cmd+K or "/" opens Discovery Search
  useEffect(() => {
    const onKeyDown = (e) => {
      const tag = (e.target?.tagName || '').toLowerCase();
      const inField = tag === 'input' || tag === 'textarea' || tag === 'select' || e.target?.isContentEditable;
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        navigate('search', {}, globalQuery ? { q: globalQuery } : {});
      } else if (e.key === '/' && !inField && page !== 'search') {
        e.preventDefault();
        navigate('search', {}, globalQuery ? { q: globalQuery } : {});
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [navigate, globalQuery, page]);

  const openCareer = (c) => {
    if (page !== 'detail') setDetailFrom({ name: page, query: route.query });
    logEvent('career', c.id, 'click');
    navigate('detail', { id: c.id });
  };

  const openResult = (r) => {
    if (r.type === 'career') {
      const c = CAREER_BY_ID[r.id];
      if (c) openCareer(c);
      return;
    }
    if (r.target) {
      if (r.query?.pathway) {
        setFilter(r.query.pathway);
        setSearch('');
      }
      if (r.query?.field) setNewsField(r.query.field);
      navigate(r.target, r.params || {}, r.query || {});
    }
  };

  const saveRecentSearch = (term) => {
    setRecentSearches((prev) => [term, ...prev.filter((x) => x.toLowerCase() !== term.toLowerCase())].slice(0, 6));
  };

  const toggleRoad = (id, i) =>
    setRoadProgress((p) => {
      const list = p[id] || [];
      return { ...p, [id]: list.includes(i) ? list.filter((n) => n !== i) : [...list, i] };
    });

  const addGoal = (title, type = 'custom', entityId = null) => {
    setGoals((prev) => [
      { id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`, title, type, entityId, done: false },
      ...prev
    ]);
    if (page !== 'plan') navigate('plan');
  };

  const toggleGoalDone = (id) =>
    setGoals((prev) => prev.map((g) => (g.id === id ? { ...g, done: !g.done } : g)));

  const deleteGoal = (id) => setGoals((prev) => prev.filter((g) => g.id !== id));

  const begin = () => {
    const hasProgress = result || Object.keys(answers).length > 0 || Object.keys(apt).length > 0;
    if (
      hasProgress &&
      stage === 'results' &&
      !window.confirm(
        t(
          'Restart assessment and clear your current answers?|आकलन फिर से शुरू करें और वर्तमान उत्तर हटाएँ?|चाचणी पुन्हा सुरू करून चालू उत्तरे काढायची?'
        )
      )
    ) {
      return;
    }
    setAnswers({});
    setApt({});
    setResult(false);
    setStage('interest');
    setStep(0);
    navigate('quiz');
  };

  const next = () => {
    if (stage === 'interest') {
      if (step < questions.length - 1) setStep(step + 1);
      else {
        setStage('aptitude');
        setStep(0);
      }
    } else if (step < aptitude.length - 1) {
      setStep(step + 1);
    } else {
      setResult(true);
      setStage('results');
      setStep(0);
    }
  };

  const previous = () => {
    if (step > 0) setStep(step - 1);
    else if (stage === 'aptitude') {
      setStage('interest');
      setStep(questions.length - 1);
    } else {
      setStage('intro');
    }
  };

  const installApp = async () => {
    if (install) {
      await install.prompt();
      await install.userChoice;
      setInstall(null);
    } else {
      setShowInstall((v) => !v);
    }
  };

  const assessmentVisible = stage === 'interest' || stage === 'aptitude';
  const cur = stage === 'interest' ? questions[step] : aptitude[step];
  const aptLabels = {
    number: 'Numerical|संख्यात्मक|संख्यात्मक',
    logic: 'Logical|तार्किक|तार्किक',
    verbal: 'Verbal|भाषिक|भाषिक',
    spatial: 'Spatial|स्थानिक|अवकाशीय'
  };
  const showResults = result && (stage === 'results' || stage === 'intro');

  const renderNav = (items, useGroup = false) =>
    items.map(([id, icon, label]) => {
      const isCurrent = useGroup ? activeNav === id : page === id;
      return (
        <button
          type="button"
          key={id}
          className={'nav-link' + (isCurrent ? ' active' : '')}
          aria-current={isCurrent ? 'page' : undefined}
          onClick={() => {
            if (id === 'explore') {
              setFilter('all');
              setDomainFilter('all');
              setSearch('');
            }
            navigate(id);
          }}
        >
          <span className="nav-icon" aria-hidden="true">
            {icon}
          </span>
          <span>{t(label)}</span>
          {id === 'saved' && totalSavedCount > 0 && <span className="nav-count">{totalSavedCount}</span>}
        </button>
      );
    });

  const filteredCareers = careers.filter(
    (c) =>
      (filter === 'all' || c.streams.includes(filter)) &&
      (domainFilter === 'all' || c.domain === domainFilter) &&
      [c.name, c.course, c.skills, c.desc]
        .join(' ')
        .toLowerCase()
        .includes(search.toLowerCase())
  );

  const exploreTabs = (
    <div className="hub-tabs" role="tablist" aria-label={t('Explore sections|खोज अनुभाग|शोध विभाग')}>
      {[
        ['explore', 'Careers|करियर|करिअर'],
        ['roadmaps', 'Roadmaps|रोडमैप|मार्ग'],
        ['skills', 'Skills|कौशल|कौशल्ये'],
        ['colleges', 'Colleges|कॉलेज|महाविद्यालये']
      ].map(([id, lbl]) => (
        <button
          type="button"
          role="tab"
          aria-selected={page === id}
          className={page === id ? 'active' : ''}
          key={id}
          onClick={() => navigate(id)}
        >
          {t(lbl)}
        </button>
      ))}
    </div>
  );

  const discoverTabs = (
    <div className="hub-tabs" role="tablist" aria-label={t('Self-discovery tools|स्वयं-खोज टूल|स्व-शोध साधने')}>
      {[
        ['discover', 'Overview|सारांश|आढावा'],
        ['quiz', 'Assessment|आकलन|चाचणी'],
        ['recommend', 'Recommendations|सुझाव|सूचना'],
        ['myth', 'Myth or fact|सच या मिथक|सत्य की समज']
      ].map(([id, lbl]) => (
        <button
          type="button"
          role="tab"
          aria-selected={page === id}
          className={page === id ? 'active' : ''}
          key={id}
          onClick={() => navigate(id)}
        >
          {t(lbl)}
        </button>
      ))}
    </div>
  );

  const opportunitiesTabs = (
    <div className="hub-tabs" role="tablist" aria-label={t('Opportunities sections|अवसर अनुभाग|संधी विभाग')}>
      {[
        ['funding', 'Scholarships & fees|छात्रवृत्ति और फीस|शिष्यवृत्ती आणि शुल्क'],
        ['exams', 'Entrance guide|प्रवेश गाइड|प्रवेश मार्गदर्शक']
      ].map(([id, lbl]) => (
        <button
          type="button"
          role="tab"
          aria-selected={page === id}
          className={page === id ? 'active' : ''}
          key={id}
          onClick={() => navigate(id)}
        >
          {t(lbl)}
        </button>
      ))}
    </div>
  );

  const resetAllData = () => {
    if (
      window.confirm(
        t(
          'Clear all saved progress on this device?|इस डिवाइस से सारी प्रगति हटाएँ?|या उपकरणावरील सर्व प्रगती काढायची?'
        )
      )
    ) {
      setShortlist({ career: [], course: [], scholarship: [], exam: [], skill: [] });
      setChecks([]);
      setPlan(['', '', '']);
      setGoals([]);
      setRecentViewed([]);
      setRecentSearches([]);
      setAnswers({});
      setApt({});
      setResult(false);
      setStage('intro');
      setStep(0);
      setMythAnswers({});
      setMythIndex(0);
      setSelectedSubjects([]);
      setLearningMode('any');
      setStateCode('');
      setGender('unspecified');
      setRoadProgress({});
      setRecFeedback({});
      setEvalEvents([]);
      navigate('home');
    }
  };

  const hasContinueData =
    recentViewed.length > 0 ||
    totalSavedCount > 0 ||
    goals.length > 0 ||
    activeRoadmapsCount > 0 ||
    (!result && Object.keys(answers).length > 0);

  const homeMyth = MYTHS_RICH[0];
  const safeMythIndex = Math.min(mythIndex, MYTHS_RICH.length - 1);

  return (
    <div className="app">
      <SkipLink lang={lang} />

      <aside className="sidebar">
        <button type="button" className="brand" onClick={() => navigate('home')}>
          <span className="logo" aria-hidden="true">↗</span>
          <span>
            disha<span className="brand-dot">.</span>
            <small>{t('Discover your future|अपना भविष्य खोजें|तुमचे भविष्य शोधा')}</small>
          </span>
        </button>

        <nav aria-label={t('Primary navigation|मुख्य नेविगेशन|मुख्य नेव्हिगेशन')}>
          {renderNav(PRIMARY_NAV, true)}
          <hr />
          {renderNav(SECONDARY_NAV, false)}
        </nav>

        <div className="side-bottom">
          <div className="side-note">
            <strong>{t('Your pace. Your path.|आपकी गति। आपका रास्ता।|तुमची गती. तुमचा मार्ग.')}</strong>
            <p>
              {t(
                'Free career guidance. No account needed.|मुफ्त करियर मार्गदर्शन। अकाउंट ज़रूरी नहीं।|मोफत करिअर मार्गदर्शन. खाते आवश्यक नाही.'
              )}
            </p>
          </div>
          <Button variant="secondary" full onClick={replayTour}>
            ? {t('Replay tour|टूर फिर देखें|टूर पुन्हा पहा')}
          </Button>
          <Button variant="secondary" full onClick={installApp}>
            ↓ {t('Install Disha|दिशा इंस्टॉल करें|दिशा इंस्टॉल करा')}
          </Button>
        </div>
      </aside>

      <div className="main-shell">
        <header className="topbar">
          <button type="button" className="mobile-brand brand" onClick={() => navigate('home')} aria-label="Disha Home">
            <span className="logo" aria-hidden="true">↗</span>
            <span className="brand-word">disha<span className="brand-dot">.</span></span>
          </button>

          <button
            type="button"
            className="global-search-trigger"
            onClick={() => navigate('search', {}, globalQuery ? { q: globalQuery } : {})}
            aria-label={t('Search everything|सब खोजें|सर्व शोधा')}
          >
            <span aria-hidden="true">⌕</span>
            <span className="search-trigger-text">
              {t('Search careers, courses, scholarships, exams…|करियर, कोर्स, छात्रवृत्ति, परीक्षा खोजें…|करिअर, अभ्यासक्रम, शिष्यवृत्ती, परीक्षा शोधा…')}
            </span>
            <kbd className="search-kbd" aria-hidden="true">Ctrl K</kbd>
          </button>

          <div className="top-actions">
            <label className="lang-label">
              <span aria-hidden="true">◎</span>
              <select value={lang} onChange={(e) => setLang(e.target.value)} aria-label="Language">
                <option value="en">English</option>
                <option value="hi">हिन्दी</option>
                <option value="mr">मराठी</option>
              </select>
            </label>
            <button
              type="button"
              className="theme-toggle"
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              title={theme === 'dark' ? 'Light mode' : 'Dark mode'}
              aria-pressed={theme === 'dark'}
              onClick={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
            >
              {theme === 'dark' ? '☀' : '☾'}
            </button>
            <button
              type="button"
              className="top-save"
              aria-label={t('Shortlisted items|चुनी हुई सूची|निवडलेली यादी')}
              onClick={() => navigate('saved')}
            >
              ♡ <span>{totalSavedCount}</span>
            </button>
            <button
              type="button"
              className="menu-button"
              aria-expanded={drawer}
              aria-label={t('More tools|और टूल|अधिक साधने')}
              onClick={() => setDrawer((v) => !v)}
            >
              {drawer ? '✕' : '☰'}
            </button>
          </div>
        </header>

        {drawer && (
          <nav className="mobile-drawer" aria-label={t('More tools navigation|अतिरिक्त टूल नेविगेशन|इतर साधने नेव्हिगेशन')}>
            {renderNav(MOBILE_DRAWER_NAV, false)}
            <Button variant="secondary" onClick={replayTour}>
              ? {t('Replay tour|टूर फिर देखें|टूर पुन्हा पहा')}
            </Button>
            <Button variant="secondary" onClick={installApp}>
              ↓ {t('Install Disha|दिशा इंस्टॉल करें|दिशा इंस्टॉल करा')}
            </Button>
          </nav>
        )}

        {showInstall && (
          <div className="install-banner" role="region" aria-label="Install instructions">
            <p>
              {t(
                'To install, open Disha in Chrome or Edge on Android and choose Install app / Add to Home screen. On iPhone, open Safari, tap Share, then Add to Home Screen. Available when hosted over HTTPS.|इंस्टॉल करने के लिए Android के Chrome या Edge में Install app / Add to Home screen चुनें। iPhone Safari में Share फिर Add to Home Screen चुनें। HTTPS पर उपलब्ध।|इंस्टॉल करण्यासाठी Android Chrome किंवा Edge मध्ये Install app / Add to Home screen निवडा. iPhone Safari मध्ये Share नंतर Add to Home Screen निवडा. HTTPS वर उपलब्ध.'
              )}
            </p>
            <button type="button" className="text-button" aria-label="Close" onClick={() => setShowInstall(false)}>
              ✕
            </button>
          </div>
        )}

        <main id="main" ref={mainRef} tabIndex={-1} key={page} className="page-enter">
          {page === 'home' && (
            <>
              <section className="welcome-v2">
                <div className="welcome-copy">
                  <span className="eyebrow">
                    {t('YOUR PACE. YOUR PATH.|आपकी गति। आपका रास्ता।|तुमची गती. तुमचा मार्ग.')}
                  </span>
                  <h1>
                    {t('Find a path that feels like ')}
                    <span className="hl-gold">{t('you.|आपका।|तुमचा.')}</span>
                  </h1>
                  <p>{t('Explore careers, compare education pathways, and discover what interests you.|करियर खोजें, शिक्षा के रास्तों की तुलना करें और अपनी रुचियाँ जानें।|करिअर शोधा, शिक्षण मार्गांची तुलना करा आणि तुमच्या आवडी जाणून घ्या.')}</p>
                  <div className="hero-actions">
                    <Button arrow onClick={() => navigate('quiz')}>
                      {t('Discover my interests|मेरी रुचि खोजें|माझ्या आवडी शोधा')}
                    </Button>
                    <button type="button" className="hero-secondary" onClick={() => navigate('recommend')}>
                      {t('Find my matches|मेरे सुझाव खोजें|माझ्या सूचना शोधा')} ↗
                    </button>
                  </div>
                </div>
                <div className="hero-photo">
                  <img src={heroImage} alt={t('Students learning together|साथ पढ़ते विद्यार्थी|एकत्र शिकणारे विद्यार्थी')} />
                  <div className="hero-photo-caption">
                    {t('Free career guidance · No account needed|मुफ्त करियर मार्गदर्शन · अकाउंट ज़रूरी नहीं|मोफत करिअर मार्गदर्शन · खाते आवश्यक नाही')}
                  </div>
                </div>
              </section>

              <div className="hero-stats" aria-label="Platform overview">
                <span><strong>{ALL_CAREERS.length}</strong> {t('specific careers|विशिष्ट करियर|विशिष्ट करिअर')}</span>
                <span><strong>{CAREER_FAMILIES.length}</strong> {t('career families|करियर श्रेणियाँ|करिअर प्रकार')}</span>
                <span><strong>10</strong> {t('live news sectors|लाइव समाचार क्षेत्र|थेट बातमी क्षेत्रे')}</span>
                <span><strong>3</strong> {t('languages (EN/HI/MR)|भाषाएँ (EN/HI/MR)|भाषा (EN/HI/MR)')}</span>
              </div>

              <button type="button" className="home-search search-box" onClick={() => navigate('search')}>
                <span aria-hidden="true">⌕</span>
                <span>{t('Search any career, course, scholarship, exam or question…|कोई भी करियर, कोर्स, छात्रवृत्ति, परीक्षा या प्रश्न खोजें…|कोणतेही करिअर, अभ्यासक्रम, शिष्यवृत्ती, परीक्षा किंवा प्रश्न शोधा…')}</span>
                <span aria-hidden="true">→</span>
              </button>

              <section className="career-spotlight" aria-labelledby="career-spotlight-title">
                <span className="career-spotlight-art" aria-hidden="true">
                  <DomainIconSvg id="law" size={30} />
                </span>
                <div className="career-spotlight-copy">
                  <span className="career-spotlight-badge">
                    {t('Career spotlight|करियर स्पॉटलाइट|करिअर स्पॉटलाइट')}
                  </span>
                  <h2 id="career-spotlight-title">
                    {t('Have you ever thought about becoming an IAS officer?|क्या आपने कभी IAS अधिकारी बनने के बारे में सोचा है?|IAS अधिकारी होण्याचा तुम्ही कधी विचार केला आहे का?')}
                  </h2>
                  <p>
                    {t('Discover the world of Civil Services! Learn how IAS, IPS and other officers help shape the country, what it takes to become one, and how you can start exploring this career.|सिविल सेवाओं की दुनिया जानें! जानें कि IAS, IPS और अन्य अधिकारी देश को आगे बढ़ाने में कैसे मदद करते हैं, उन्हें बनने के लिए क्या चाहिए और आप इस करियर को कैसे खोज सकते हैं।|नागरी सेवांचे जग जाणून घ्या! IAS, IPS आणि इतर अधिकारी देशाच्या जडणघडणीत कशी मदत करतात, त्यासाठी काय आवश्यक आहे आणि या करिअरचा शोध कसा घ्यायचा ते समजून घ्या.')}
                  </p>
                </div>
                <button type="button" className="career-spotlight-cta" onClick={() => navigate('upsc')}>
                  {t('Explore UPSC Careers|UPSC करियर देखें|UPSC करिअर पाहा')} <span aria-hidden="true">→</span>
                </button>
              </section>

              {/* Colorful Bento Feature Showcase */}
              <div className="bento-row">
                <button type="button" className="bento-card bento-assess" onClick={() => navigate('quiz')}>
                  <span className="bento-tag">{t('20 Questions|20 प्रश्न|20 प्रश्न')}</span>
                  <div>
                    <h3>{t('Discover your interests & strengths|अपनी रुचियाँ और ताकत पहचानें|आवडी व सामर्थ्य ओळखा')}</h3>
                    <p>{t('An interactive activity with zero wrong answers — explore what excites you.|बिना दबाव की इंटरैक्टिव गतिविधि।|ताणाशिवाय परस्परसंवादी उपक्रम.')}</p>
                  </div>
                  <span className="bento-cta">{t('Start assessment|आकलन शुरू करें|चाचणी सुरू करा')} →</span>
                </button>
                <button type="button" className="bento-card bento-funding" onClick={() => navigate('funding')}>
                  <span className="bento-tag">{t('Scholarships|छात्रवृत्ति|शिष्यवृत्ती')}</span>
                  <div>
                    <h3>{t('Funding & Fee Planner|आर्थिक मदद और बजट|आर्थिक मदत व अंदाजपत्रक')}</h3>
                    <p>{t('Official scholarship portals plus an annual fee calculator.|पोर्टल लिंक और फीस कैलकुलेटर।|पोर्टल दुवे व शुल्क गणक.')}</p>
                  </div>
                  <span className="bento-cta">{t('Explore funding|मदद देखें|मदत पहा')} →</span>
                </button>
                <button type="button" className="bento-card bento-pulse" onClick={() => navigate('news')}>
                  <span className="bento-tag">{t('Live Feed|लाइव अपडेट|थेट बातम्या')}</span>
                  <div>
                    <h3>{t('Career Pulse|करियर पल्स|करिअर पल्स')}</h3>
                    <p>{t('Real news across 10 career fields from verified publishers.|10 क्षेत्रों की ताज़ा खबरें।|10 क्षेत्रांतील ताज्या बातम्या.')}</p>
                  </div>
                  <span className="bento-cta">{t('Read updates|खबरें पढ़ें|बातम्या वाचा')} →</span>
                </button>
              </div>

              <SectionHeading
                lang={lang}
                title="Explore interests|रुचियाँ खोजें|आवडी शोधा"
                desc="Pick any area to explore — no assessment required.|खोजने के लिए कोई भी क्षेत्र चुनें — आकलन ज़रूरी नहीं।|शोध घेण्यासाठी कोणतेही क्षेत्र निवडा — चाचणी आवश्यक नाही."
              />
              <div className="interest-grid">
                {INTEREST_CATEGORIES.map((cat, idx) => (
                  <button
                    type="button"
                    key={cat.id}
                    className="interest-tile"
                    onClick={() => {
                      setDomainFilter('all');
                      setFilter('all');
                      navigate('explore', {}, { interest: cat.id });
                    }}
                  >
                    <span className="it-num">{String(idx + 1).padStart(2, '0')}</span>
                    <span className="it-icon-wrap" aria-hidden="true">
                      <DomainIconSvg id={cat.id} size={18} />
                    </span>
                    <span>{t(cat.label)}</span>
                    <span className="it-arrow" aria-hidden="true">↗</span>
                  </button>
                ))}
              </div>

              {hasContinueData && (
                <>
                  <SectionHeading
                    lang={lang}
                    title="Continue your journey|अपनी यात्रा जारी रखें|तुमचा प्रवास पुढे सुरू ठेवा"
                  />
                  <div className="continue-strip">
                    {!result && Object.keys(answers).length > 0 && (
                      <button type="button" className="quick-card" onClick={() => navigate('quiz')}>
                        <span className="quick-icon violet" aria-hidden="true">✧</span>
                        <div>
                          <strong>{t('Assessment in progress|आकलन जारी है|चाचणी सुरू आहे')}</strong>
                          <p>{Object.keys(answers).length}/12 {t('answered|उत्तर दिए|उत्तरे दिली')}</p>
                        </div>
                        <span aria-hidden="true">↗</span>
                      </button>
                    )}
                    {recentViewed.length > 0 && (
                      <button
                        type="button"
                        className="quick-card"
                        onClick={() => navigate('detail', { id: recentViewed[0] })}
                      >
                        <span className="quick-icon gold" aria-hidden="true">↝</span>
                        <div>
                          <strong>{t('Recently viewed|हाल ही में देखा|नुकतेच पाहिलेले')}</strong>
                          <p>{t(CAREER_BY_ID[recentViewed[0]]?.name || '')}</p>
                        </div>
                        <span aria-hidden="true">↗</span>
                      </button>
                    )}
                    <button type="button" className="quick-card" onClick={() => navigate('saved')}>
                      <span className="quick-icon pink" aria-hidden="true">♡</span>
                      <div>
                        <strong>{t('Saved & goals|सहेजे गए व लक्ष्य|जतन केलेले व उद्दिष्टे')}</strong>
                        <p>{totalSavedCount} {t('saved|सहेजे|जतन')} · {goals.length} {t('goals|लक्ष्य|उद्दिष्टे')}</p>
                      </div>
                      <span aria-hidden="true">↗</span>
                    </button>
                  </div>
                </>
              )}

              {/* Horizontal Emerging Careers Spotlight */}
              <SectionHeading
                lang={lang}
                title="Emerging careers to discover|उभरते नए करियर|उदयोन्मुख नवीन करिअर"
                desc="Swipe through lesser-known, interdisciplinary roles beyond the usual list.|नए और अनजाने करियर की झलक।|वेगळ्या व उदयोन्मुख करिअरची झलक."
                action={
                  <button type="button" className="text-button" onClick={() => navigate('explore')}>
                    {t('Explore all 262|सभी 262 देखें|सर्व 262 पहा')} →
                  </button>
                }
              />
              <div className="h-scroll-row">
                {ALL_CAREERS.filter((c) => c.status === 'emerging').slice(0, 8).map((c) => (
                  <button
                    type="button"
                    key={c.id}
                    className="h-scroll-card"
                    onClick={() => openCareer(c)}
                  >
                    <div className="card-top">
                      <div className={'domain-icon ' + c.domain}>
                        <DomainIconSvg id={c.family || c.domain} size={20} />
                      </div>
                      <span className="badge info">Emerging</span>
                    </div>
                    <h3>{c.title}</h3>
                    <small>{c.familyName}</small>
                  </button>
                ))}
              </div>

              <SectionHeading
                lang={lang}
                title={
                  recs.isPersonalized
                    ? 'Recommended for you|आपके लिए सुझाव|तुमच्यासाठी सूचना'
                    : 'Start exploring careers|करियर खोज शुरू करें|करिअर शोध सुरू करा'
                }
                desc={
                  recs.isPersonalized
                    ? 'Based on your stated subjects, preferences, and saves.|आपकी चुनी हुई जानकारी पर आधारित।|तुमच्या निवडलेल्या माहितीवर आधारित.'
                    : 'General discovery suggestions — personalize anytime in Discover yourself.|सामान्य सुझाव — कभी भी अपनी पसंद जोड़ें।|सामान्य सूचना — केव्हाही वैयक्तिक करा.'
                }
                action={
                  <button type="button" className="text-button" onClick={() => navigate('recommend')}>
                    {t('See all|सभी देखें|सर्व पहा')} →
                  </button>
                }
              />
              <div className="career-grid">
                {recs.careers.slice(0, 3).map((rec) => (
                  <CareerCard
                    key={rec.id}
                    career={rec.item}
                    saved={isSaved('career', rec.id)}
                    onToggleSave={() => toggleSave('career', rec.id)}
                    onOpen={openCareer}
                    lang={lang}
                  />
                ))}
              </div>

              <SectionHeading
                lang={lang}
                title="Explore your pathways|अपने रास्ते खोजें|तुमचे मार्ग शोधा"
                desc="Four vibrant ways forward after Class 10.|10वीं के बाद चार रास्ते।|दहावीनंतर चार मार्ग."
                action={
                  <button type="button" className="text-button" onClick={() => { setFilter('all'); setDomainFilter('all'); navigate('explore'); }}>
                    {t('View all|सभी देखें|सर्व पहा')} →
                  </button>
                }
              />
              <div className="stream-grid">
                {streams.map((s) => (
                  <button
                    type="button"
                    key={s.id}
                    className="stream-card"
                    onClick={() => { setFilter(s.id); setDomainFilter('all'); setSearch(''); navigate('explore', {}, { pathway: s.id }); }}
                  >
                    <span className="stream-icon" aria-hidden="true">{s.icon}</span>
                    <h3>{t(s.name)}</h3>
                    <p>{t(s.desc)}</p>
                    <span className="stream-arrow" aria-hidden="true">↗</span>
                  </button>
                ))}
              </div>

              <div className="detail-grid">
                <section className="panel mini-myth">
                  <span className="eyebrow">{t('QUICK DISCOVERY|झटपट खोज|झटपट शोध')} · {t('Myth or fact?|सच या मिथक?|सत्य की समज?')}</span>
                  <h3>{t(homeMyth.statement)}</h3>
                  <div className="myth-buttons">
                    <button type="button" className="myth" onClick={() => setMiniMythPick(false)}>{t('Myth|मिथक|गैरसमज')}</button>
                    <button type="button" className="fact" onClick={() => setMiniMythPick(true)}>{t('Fact|सच|सत्य')}</button>
                  </div>
                  {miniMythPick !== null && (
                    <div className="feedback" role="status">
                      <strong>{t(miniMythPick === homeMyth.isFact ? 'Correct!|सही!|बरोबर!' : 'Not quite.|पूरी तरह सही नहीं।|अगदी बरोबर नाही.')}</strong>
                      <p>{t(homeMyth.explanation)}</p>
                    </div>
                  )}
                  <button type="button" className="text-button" onClick={() => navigate('myth')}>
                    {t('Try all myth or fact cards|सभी सच या मिथक प्रश्न खेलें|सर्व सत्य की समज कार्ड पहा')} →
                  </button>
                </section>

                <section className="panel">
                  <span className="eyebrow">{t('SKILLS, EXAMS & PLANNING|कौशल, परीक्षा और योजना|कौशल्ये, परीक्षा व नियोजन')}</span>
                  <h3>{t('Turn curiosity into action|जिज्ञासा को कदम में बदलें|जिज्ञासेचे कृतीत रूपांतर करा')}</h3>
                  <div className="pill-links">
                    <button type="button" className="chip-link" onClick={() => navigate('skills')}>
                      ⌘ {t('Free skills library|मुफ्त कौशल|मोफत कौशल्ये')} →
                    </button>
                    <button type="button" className="chip-link" onClick={() => navigate('exams')}>
                      ↗ {t('Entrance guide|प्रवेश गाइड|प्रवेश मार्गदर्शक')} →
                    </button>
                    <button type="button" className="chip-link" onClick={() => navigate('plan')}>
                      ✓ {t('My journey|मेरी यात्रा|माझा प्रवास')} ({progress}%) →
                    </button>
                    <button type="button" className="chip-link" onClick={() => navigate('colleges')}>
                      ⌂ {t('College finder|कॉलेज|महाविद्यालये')} →
                    </button>
                  </div>
                  <p className="muted">
                    {t('Every scholarship, exam, and career links directly to official sources.|हर छात्रवृत्ति, परीक्षा और करियर आधिकारिक स्रोतों से जुड़ा है।|प्रत्येक शिष्यवृत्ती, परीक्षा व करिअर अधिकृत स्रोतांशी जोडलेले आहे.')}
                  </p>
                </section>
              </div>
            </>
          )}

          {page === 'discover' && (
            <>
              <PageHeader
                lang={lang}
                theme="assess"
                eyebrow="Self-discovery|स्वयं-खोज|स्व-शोध"
                title="Discover yourself|अपनी रुचि खोजें|स्वतःला ओळखा"
                desc="Understand your interests, get explainable suggestions, and challenge career myths — no pressure.|अपनी रुचियों को समझें, पारदर्शी सुझाव पाएँ और करियर मिथकों को चुनौती दें।|आवडी ओळखा, पारदर्शक सूचना मिळवा आणि करिअरचे गैरसमज दूर करा."
              />
              {discoverTabs}
              <div className="tool-grid">
                {[
                  ['quiz', '✦', 'Interest & skill assessment|रुचि और कौशल आकलन|आवड व कौशल्य चाचणी', result ? 'Completed — view your profile|पूर्ण — अपनी प्रोफाइल देखें|पूर्ण — तुमचे प्रोफाइल पहा' : '20 short questions at your own pace.|अपनी गति से 20 छोटे प्रश्न।|तुमच्या गतीने 20 छोटे प्रश्न.'],
                  ['recommend', '↗', 'Multi-category recommendations|बहु-श्रेणी सुझाव|बहु-श्रेणी सूचना', recs.isPersonalized ? `${recs.careers.length} careers + courses, exams & skills` : 'Pick subjects you enjoy to personalize.|पसंदीदा विषय चुनकर सुझाव पाएँ।|आवडते विषय निवडून सूचना मिळवा.'],
                  ['upsc', '⚖', 'UPSC Civil Services guide|UPSC सिविल सेवा गाइड|UPSC नागरी सेवा मार्गदर्शक', 'Understand IAS, IPS, IFS, eligibility, stages and school preparation.|IAS, IPS, IFS, पात्रता और तैयारी समझें।|IAS, IPS, IFS, पात्रता आणि तयारी समजून घ्या.'],
                  ['myth', '?', 'Myth or fact?|सच या मिथक?|सत्य की समज?', 'Sourced quick activity linked to real careers.|स्रोत सहित झटपट गतिविधि।|स्रोत असलेला झटपट उपक्रम.']
                ].map(([target, icon, name, desc]) => (
                  <button type="button" className="tool-card" key={target} onClick={() => navigate(target)}>
                    <span className="tool-icon" aria-hidden="true">{icon}</span>
                    <div>
                      <h3>{t(name)}</h3>
                      <p>{t(desc)}</p>
                    </div>
                    <span aria-hidden="true">›</span>
                  </button>
                ))}
              </div>
              <Notice>
                {t('Recommendations are suggestions based on your stated preferences — never fixed labels or limits.|सुझाव आपकी पसंद पर आधारित शुरुआती विकल्प हैं — कोई स्थायी लेबल या सीमा नहीं।|सूचना तुमच्या आवडींवर आधारित प्राथमिक पर्याय आहेत — कोणतीही मर्यादा नाही.')}
              </Notice>
            </>
          )}

          {page === 'search' && (
            <SearchPage
              lang={lang}
              query={globalQuery}
              setQuery={setGlobalQuery}
              profile={profile}
              recentSearches={recentSearches}
              onSaveRecent={saveRecentSearch}
              onClearRecent={() => setRecentSearches([])}
              openResult={openResult}
            />
          )}

          {page === 'recommend' && (
            <RecommendationsPage
              lang={lang}
              discoverTabs={discoverTabs}
              profile={profile}
              setSelectedSubjects={setSelectedSubjects}
              setMode={setLearningMode}
              setStateCode={setStateCode}
              setGender={setGender}
              feedback={recFeedback}
              onFeedback={handleFeedback}
              isSaved={isSaved}
              onToggleSave={toggleSave}
              onNavigate={navigate}
              onQuiz={() => navigate('quiz')}
            />
          )}

          {page === 'roadmaps' && (
            <>
              {exploreTabs}
              <RoadmapDirectory lang={lang} openCareer={openCareer} progress={roadProgress} />
            </>
          )}

          {page === 'skills' && (
            <SkillsPage
              lang={lang}
              exploreTabs={exploreTabs}
              isSaved={isSaved}
              onToggleSave={toggleSave}
              onOpenCareer={openCareer}
            />
          )}

          {page === 'colleges' && (
            <CollegesPage lang={lang} exploreTabs={exploreTabs} onNavigate={navigate} />
          )}

          {page === 'news' && (
            <News lang={lang} field={newsField} setField={setNewsField} onOpenCareer={openCareer} />
          )}

          {page === 'explore' && (
            <ExplorePage
              key={route.query.interest || "all"}
              initialInterest={route.query.interest || "all"}
              lang={lang}
              exploreTabs={exploreTabs}
              filter={filter}
              setFilter={setFilter}
              domainFilter={domainFilter}
              setDomainFilter={setDomainFilter}
              isSaved={isSaved}
              onToggleSave={toggleSave}
              onOpenCareer={openCareer}
              onNavigate={navigate}
            />
          )}

          {page === 'upsc' && (
            <UPSCPage lang={lang} onNavigate={navigate} />
          )}

          {page === 'detail' &&
            (detail ? (
              <CareerDetailPage
                career={detail}
                lang={lang}
                isSaved={isSaved('career', detail.id)}
                onToggleSave={toggleSave}
                roadProgress={roadProgress}
                onToggleRoad={toggleRoad}
                onBack={() => navigate(detailFrom.name, {}, detailFrom.query)}
                onNavigate={navigate}
                onAddGoal={addGoal}
              />
            ) : (
              <PageHeader lang={lang} title="Career not found|करियर नहीं मिला|करिअर सापडले नाही" />
            ))}

          {page === 'course-detail' && courseDetail && (
            <CourseDetailPage
              course={courseDetail}
              lang={lang}
              isSaved={isSaved('course', courseDetail.id)}
              onToggleSave={toggleSave}
              onNavigate={navigate}
            />
          )}

          {page === 'scholarship-detail' && scholarshipDetail && (
            <ScholarshipDetailPage
              scholarship={scholarshipDetail}
              lang={lang}
              profile={profile}
              isSaved={isSaved('scholarship', scholarshipDetail.id)}
              onToggleSave={toggleSave}
              onNavigate={navigate}
            />
          )}

          {page === 'exam-detail' && examDetail && (
            <ExamDetailPage
              exam={examDetail}
              lang={lang}
              isSaved={isSaved('exam', examDetail.id)}
              onToggleSave={toggleSave}
              onNavigate={navigate}
              onAddGoal={addGoal}
            />
          )}

          {page === 'quiz' && (
            <>
              <PageHeader
                lang={lang}
                theme="assess"
                eyebrow="Interactive assessment|इंटरैक्टिव आकलन|परस्परसंवादी चाचणी"
                title="Discover your interests|अपनी रुचि खोजें|तुमच्या आवडी शोधा"
                desc="A little self-discovery goes a long way.|अपने आप को जानें और आगे बढ़ें।|स्वतःला ओळखा आणि पुढे जा."
              />
              {discoverTabs}
              {!assessmentVisible && !showResults && (
                <div className="quiz-intro panel">
                  <div className="large-icon" aria-hidden="true">✧</div>
                  <h2>{t('Let’s find what excites you.|जानें आपको क्या पसंद है।|तुम्हाला काय आवडते ते शोधूया.')}</h2>
                  <p>{t('20 short questions: 12 interest statements and 8 basic skill practice questions. Your interests guide suggestions; practice scores are separate.|20 छोटे प्रश्न: 12 रुचि कथन और 8 कौशल अभ्यास प्रश्न। सुझाव रुचि के आधार पर हैं; अभ्यास अंक अलग हैं।|20 छोटे प्रश्न: 12 आवडीची विधाने आणि 8 कौशल्य सराव प्रश्न. सूचना आवडीवर आधारित आहेत; सराव गुण वेगळे आहेत.')}</p>
                  <div className="quiz-facts">
                    <span>12 · {t('Interests|रुचि|आवडी')}</span>
                    <span>8 · {t('Skill practice|कौशल अभ्यास|कौशल्य सराव')}</span>
                  </div>
                  <Button arrow onClick={begin}>{t('Start assessment|आकलन शुरू करें|चाचणी सुरू करा')}</Button>
                  <Notice>{t('Not a validated aptitude or psychological test. There are no wrong interests.|यह प्रमाणित योग्यता या मनोवैज्ञानिक परीक्षा नहीं है। कोई रुचि गलत नहीं है।|ही प्रमाणित अभिक्षमता किंवा मानसशास्त्रीय चाचणी नाही. कोणतीही आवड चुकीची नाही.')}</Notice>
                </div>
              )}

              {assessmentVisible && (
                <section className="panel quiz-panel">
                  <div className="quiz-meta">
                    <span>{t(stage === 'interest' ? 'Interest & subject preferences|रुचि और विषय|आवडी व विषय' : 'Basic skill practice|मूल कौशल अभ्यास|मूलभूत कौशल्य सराव')}</span>
                    <span>{stage === 'interest' ? step + 1 : step + questions.length + 1}/{questions.length + aptitude.length}</span>
                  </div>
                  <ProgressBar value={stage === 'interest' ? step + 1 : step + questions.length + 1} max={questions.length + aptitude.length} />
                  <h2>{t(cur[1])}</h2>
                  <div className="choices" role="group" aria-label={t('Answer options|उत्तर विकल्प|उत्तर पर्याय')}>
                    {(stage === 'interest'
                      ? ['Not really|ज़्यादा नहीं|फारसे नाही', 'A little|थोड़ी|थोडे', 'Quite a lot|काफी|बरेच', 'Love it|बहुत पसंद|खूप आवडते']
                      : cur[2]
                    ).map((s, i) => (
                      <button
                        type="button"
                        key={i}
                        aria-pressed={(stage === 'interest' ? answers[step] : apt[step]) === i}
                        className={'choice' + ((stage === 'interest' ? answers[step] : apt[step]) === i ? ' chosen' : '')}
                        onClick={() => (stage === 'interest' ? setAnswers((a) => ({ ...a, [step]: i })) : setApt((a) => ({ ...a, [step]: i })))}
                      >
                        <span className="radio-circle" aria-hidden="true" />
                        {t(s)}
                      </button>
                    ))}
                  </div>
                  <div className="quiz-controls">
                    <Button variant="secondary" onClick={previous}>← {t('Back|पीछे|मागे')}</Button>
                    <Button arrow disabled={(stage === 'interest' ? answers[step] : apt[step]) === undefined} onClick={next}>
                      {t(stage === 'aptitude' && step === aptitude.length - 1 ? 'See results|परिणाम देखें|निकाल पहा' : 'Next|आगे|पुढे')}
                    </Button>
                  </div>
                </section>
              )}

              {showResults && (
                <>
                  <div className="panel result-panel">
                    <div className="eyebrow">{t('YOUR INTEREST PROFILE|आपकी रुचि का प्रोफाइल|तुमच्या आवडीचे प्रोफाइल')}</div>
                    <h2>{topScore ? scoreInterests(answers).filter(([, n]) => n === topScore).map(([id]) => t(domains.find((d) => d[0] === id)[1])).join(' · ') : t('Keep exploring|खोज जारी रखें|शोध सुरू ठेवा')}</h2>
                    <p>{t('These are suggestions, not limits. Explore any career you like.|ये सुझाव हैं, सीमाएँ नहीं। अपनी पसंद का कोई भी करियर खोजें।|या सूचना आहेत, मर्यादा नाहीत. आवडते कोणतेही करिअर शोधा.')}</p>
                    {scoreInterests(answers).map(([id, n]) => (
                      <div key={id} className="score-row">
                        <span>{t(domains.find((d) => d[0] === id)[1])}</span>
                        <ProgressBar value={n} max={6} />
                        <strong>{n}/6</strong>
                      </div>
                    ))}
                  </div>
                  <h2>{t('Careers to explore first|पहले ये करियर देखें|प्रथम ही करिअर पहा')}</h2>
                  {candidates.length ? (
                    <div className="career-grid">
                      {candidates.filter((c) => c.score === topScore).map((c) => (
                        <CareerCard career={c} rank={c.score} key={c.id} saved={isSaved('career', c.id)} onToggleSave={() => toggleSave('career', c.id)} onOpen={openCareer} lang={lang} />
                      ))}
                    </div>
                  ) : (
                    <p>{t('No strong preference yet. Try the explorer to discover new interests.|अभी कोई स्पष्ट पसंद नहीं। एक्सप्लोरर में नई रुचियाँ खोजें।|अजून स्पष्ट आवड नाही. नवीन आवडी शोधण्यासाठी एक्सप्लोरर वापरा.')}</p>
                  )}
                  <div className="panel">
                    <h2>{t('Basic skill practice results|कौशल अभ्यास परिणाम|कौशल्य सराव निकाल')}</h2>
                    <p>{t('Separate from your interests. These scores show practice performance only.|रुचि से अलग। ये अंक केवल अभ्यास के हैं।|आवडींपासून वेगळे. हे गुण फक्त सरावाची कामगिरी दर्शवतात.')}</p>
                    {Object.entries(scoreAptitude(apt)).map(([id, [a, b]]) => (
                      <div className="score-row" key={id}>
                        <span>{t(aptLabels[id])}</span>
                        <ProgressBar value={a} max={b} />
                        <strong>{a}/{b}</strong>
                      </div>
                    ))}
                    <details>
                      <summary>{t('Review answers|उत्तर देखें|उत्तरे पहा')}</summary>
                      {aptitude.map(([id, q, opts, correct, exp], i) => (
                        <p key={i}><b>{t(q)}</b><br />{apt[i] === correct ? '✓' : '○'} {t(opts[correct])} — {t(exp)}</p>
                      ))}
                    </details>
                  </div>
                  <div className="action-row">
                    <Button variant="secondary" onClick={begin}>{t('Retake assessment|फिर से आकलन दें|पुन्हा चाचणी द्या')}</Button>
                    <Button arrow onClick={() => navigate('recommend')}>{t('See multi-category recommendations|सभी श्रेणी सुझाव देखें|सर्व श्रेणी सूचना पहा')}</Button>
                    <Button variant="secondary" arrow onClick={() => navigate('saved')}>{t('View shortlist|पसंदीदा देखें|निवड पहा')}</Button>
                  </div>
                </>
              )}
            </>
          )}

          {page === 'saved' && (
            <ShortlistPage lang={lang} shortlist={shortlist} onToggleSave={toggleSave} onNavigate={navigate} />
          )}

          {page === 'funding' && (
            <>
              <PageHeader
                lang={lang}
                theme="funding"
                eyebrow="Scholarships & budget|छात्रवृत्ति और बजट|शिष्यवृत्ती व अंदाजपत्रक"
                title="Make education affordable|पढ़ाई को किफायती बनाएँ|शिक्षण परवडणारे करा"
                desc="Find funding opportunities and calculate your own budget.|आर्थिक मदद खोजें और अपना बजट बनाएँ।|आर्थिक मदत शोधा आणि स्वतःचे अंदाजपत्रक तयार करा."
              />
              {opportunitiesTabs}
              <div className="funding-grid">
                <section>
                  <h2>{t('Scholarship finder|छात्रवृत्ति खोजें|शिष्यवृत्ती शोधा')}</h2>
                  <div className="pills">
                    {[['all', 'All|सभी|सर्व'], ['maharashtra', 'Maharashtra|महाराष्ट्र|महाराष्ट्र'], ['national', 'National|राष्ट्रीय|राष्ट्रीय'], ['technical', 'Technical|तकनीकी|तांत्रिक']].map(([id, n]) => (
                      <button type="button" key={id} className={fund === id ? 'selected' : ''} onClick={() => setFund(id)}>
                        {t(n)}
                      </button>
                    ))}
                  </div>
                  {SCHOLARSHIPS_RICH.filter((s) => fund === 'all' || s.scope === fund).map((s) => {
                    const elig = evaluateScholarshipEligibility(s, profile);
                    return (
                      <article className="scholarship" key={s.id}>
                        <div className="tool-icon" aria-hidden="true">₹</div>
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <span className={'badge ' + (elig.status === 'unlikely' ? 'warning' : 'info')}>
                            {elig.status === 'unlikely' ? t('Check criteria|शर्तें जाँचें|अटी तपासा') : t('Verify on portal|पोर्टल जाँचें|पोर्टल तपासा')}
                          </span>
                          <h3>{s.name}</h3>
                          <p>{t(s.desc)}</p>
                          <div className="pill-links">
                            <button type="button" className="text-button" onClick={() => navigate('scholarship-detail', { id: s.id })}>
                              {t('Details & checklist|विवरण व दस्तावेज़|तपशील व कागदपत्रे')} →
                            </button>
                            <a href={s.url} target="_blank" rel="noopener noreferrer">
                              {t('Official portal|आधिकारिक पोर्टल|अधिकृत पोर्टल')} ↗
                            </a>
                          </div>
                        </div>
                      </article>
                    );
                  })}
                  <Notice>
                    {t('These are options to investigate, not confirmed eligibility results. Income caps, schemes, amounts and deadlines must be verified on official portals.|ये खोजने के विकल्प हैं, पक्की पात्रता नहीं। आय सीमा, राशि और तिथियाँ आधिकारिक पोर्टल पर जाँचें।|हे शोधाचे पर्याय आहेत, निश्चित पात्रता नाही. उत्पन्न मर्यादा, रक्कम व तारखा अधिकृत पोर्टलवर तपासा.')}
                  </Notice>
                </section>

                <section className="panel calculator">
                  <div className="large-icon" aria-hidden="true">₹</div>
                  <h2>{t('Fee calculator|फीस कैलकुलेटर|शुल्क गणक')}</h2>
                  <p>{t('Estimate annual costs after expected aid.|अनुमानित सहायता के बाद सालाना खर्च।|अपेक्षित मदतीनंतर वार्षिक खर्चाचा अंदाज.')}</p>
                  {[['Annual tuition (₹)|सालाना फीस (₹)|वार्षिक शुल्क (₹)', fee, setFee], ['Other costs (₹)|अन्य खर्च (₹)|इतर खर्च (₹)', other, setOther], ['Expected aid (₹)|अनुमानित मदद (₹)|अपेक्षित मदत (₹)', aid, setAid]].map(([n, v, set], i) => (
                    <label className="field" key={i}>
                      {t(n)}
                      <input type="number" min="0" max="100000000" inputMode="numeric" value={v} onChange={(e) => set(e.target.value === '' ? '' : String(Math.max(0, Math.min(100000000, Number(e.target.value) || 0))))} />
                    </label>
                  ))}
                  <div className="fee-result">
                    <span>{t('Estimated remaining annual cost|अनुमानित शेष वार्षिक खर्च|अंदाजित उर्वरित वार्षिक खर्च')}</span>
                    <strong>{currency(remaining)}</strong>
                    <ProgressBar value={+aid} max={+fee + +other} />
                    <small>{t('Aid coverage shown in purple.|सहायता बैंगनी में दिखाई गई है।|मदत जांभळ्या रंगात दर्शवली आहे.')}</small>
                  </div>
                  <Notice>{t('Estimate only; aid may not cover every cost and is not guaranteed.|सिर्फ अनुमान; मदद हर खर्च को नहीं ढक सकती और निश्चित नहीं है।|फक्त अंदाज; मदत सर्व खर्चासाठी मिळेलच असे नाही.')}</Notice>
                </section>
              </div>
            </>
          )}

          {page === 'plan' && (
            <JourneyPage
              lang={lang}
              checks={checks}
              setChecks={setChecks}
              plan={plan}
              setPlan={setPlan}
              goals={goals}
              onAddGoal={addGoal}
              onToggleGoalDone={toggleGoalDone}
              onDeleteGoal={deleteGoal}
              roadProgress={roadProgress}
              onNavigate={navigate}
            />
          )}

          {page === 'myth' && (
            <>
              <PageHeader
                lang={lang}
                theme="assess"
                eyebrow="Quick activity|झटपट गतिविधि|झटपट उपक्रम"
                title="Myth or fact?|सच या मिथक?|सत्य की समज?"
                desc="Challenge common career misconceptions.|करियर से जुड़ी गलतफहमियाँ दूर करें।|करिअरविषयीचे सामान्य गैरसमज दूर करा."
              />
              {discoverTabs}
              <div className="panel quiz-panel">
                <div className="quiz-meta">
                  <span>{t('Career myths|करियर मिथक|करिअर गैरसमज')}</span>
                  <span>{safeMythIndex + 1}/{MYTHS_RICH.length}</span>
                </div>
                <ProgressBar value={safeMythIndex + 1} max={MYTHS_RICH.length} />
                <h2>{t(MYTHS_RICH[safeMythIndex].statement)}</h2>
                <div className="myth-buttons">
                  {[[false, 'Myth|मिथक|गैरसमज'], [true, 'Fact|सच|सत्य']].map(([val, label]) => (
                    <button
                      type="button"
                      key={String(val)}
                      disabled={mythAnswers[safeMythIndex] !== undefined}
                      className={val ? 'fact' : 'myth'}
                      onClick={() => setMythAnswers((a) => ({ ...a, [safeMythIndex]: val }))}
                    >
                      {t(label)}
                    </button>
                  ))}
                </div>
                {mythAnswers[safeMythIndex] !== undefined && (
                  <div className="feedback" role="status">
                    <strong>{t(mythAnswers[safeMythIndex] === MYTHS_RICH[safeMythIndex].isFact ? 'Correct!|सही!|बरोबर!' : 'Not quite.|पूरी तरह सही नहीं।|अगदी बरोबर नाही.')}</strong>
                    <p>{t(MYTHS_RICH[safeMythIndex].explanation)}</p>
                    {MYTHS_RICH[safeMythIndex].sourceUrl && (
                      <small>
                        {t('Reference|स्रोत|संदर्भ')}:{' '}
                        <a href={MYTHS_RICH[safeMythIndex].sourceUrl} target="_blank" rel="noopener noreferrer">
                          {MYTHS_RICH[safeMythIndex].sourceLabel} ↗
                        </a>
                      </small>
                    )}
                    {MYTHS_RICH[safeMythIndex].relatedCareers?.length > 0 && (
                      <div className="pill-links" style={{ marginTop: 8 }}>
                        {MYTHS_RICH[safeMythIndex].relatedCareers.map((cid) => {
                          const c = careers.find((x) => x.id === cid);
                          return c ? (
                            <button type="button" key={cid} className="chip-link" onClick={() => openCareer(c)}>
                              {t(c.name)} →
                            </button>
                          ) : null;
                        })}
                      </div>
                    )}
                  </div>
                )}
                <div className="quiz-controls">
                  <Button variant="secondary" disabled={safeMythIndex === 0} onClick={() => setMythIndex((i) => i - 1)}>
                    ← {t('Back|पीछे|मागे')}
                  </Button>
                  {safeMythIndex < MYTHS_RICH.length - 1 ? (
                    <Button arrow disabled={mythAnswers[safeMythIndex] === undefined} onClick={() => setMythIndex((i) => i + 1)}>
                      {t('Next|आगे|पुढे')}
                    </Button>
                  ) : (
                    mythAnswers[safeMythIndex] !== undefined && (
                      <Button onClick={() => { setMythIndex(0); setMythAnswers({}); }}>
                        {t('Play again|फिर खेलें|पुन्हा खेळा')}
                      </Button>
                    )
                  )}
                </div>
                {Object.keys(mythAnswers).length === MYTHS_RICH.length && (
                  <p>{t('Final score|अंतिम स्कोर|अंतिम गुण')}: {MYTHS_RICH.filter((m, i) => mythAnswers[i] === m.isFact).length}/{MYTHS_RICH.length}</p>
                )}
              </div>
            </>
          )}

          {page === 'exams' && (
            <>
              <PageHeader
                lang={lang}
                theme="exams"
                eyebrow="Admissions roadmap|प्रवेश रोडमैप|प्रवेश मार्ग"
                title="Entrance & admissions|प्रवेश और परीक्षाएँ|प्रवेश आणि परीक्षा"
                desc="Choose a course, check eligibility, then check the admission route.|कोर्स चुनें, पात्रता देखें, फिर प्रवेश मार्ग देखें।|अभ्यासक्रम निवडा, पात्रता तपासा, मग प्रवेश मार्ग पहा."
              />
              {opportunitiesTabs}
              <div className="career-grid">
                {EXAMS_RICH.map((ex) => (
                  <article key={ex.id} className="career-card">
                    <span className={'badge ' + (ex.isOfficialInfo ? 'success' : '')}>
                      {ex.isOfficialInfo ? t('Official portal|आधिकारिक पोर्टल|अधिकृत पोर्टल') : t('Route overview|मार्ग सारांश|मार्ग आढावा')}
                    </span>
                    <h3>{ex.name}</h3>
                    <p>{t(ex.desc)}</p>
                    <div className="pill-links">
                      <button type="button" className="text-button" onClick={() => navigate('exam-detail', { id: ex.id })}>
                        {t('View guide|गाइड देखें|मार्गदर्शक पहा')} →
                      </button>
                      {ex.url && (
                        <a href={ex.url} target="_blank" rel="noopener noreferrer">
                          {t('Official site|आधिकारिक साइट|अधिकृत संकेतस्थळ')} ↗
                        </a>
                      )}
                    </div>
                  </article>
                ))}
              </div>
              <Notice>{t('Always confirm current eligibility, exams and dates on the official institution or exam website.|वर्तमान पात्रता, परीक्षा और तारीख आधिकारिक वेबसाइट से जाँचें।|चालू पात्रता, परीक्षा व तारखा अधिकृत संकेतस्थळावर तपासा.')}</Notice>
            </>
          )}

          {page === 'admin' && (
            <AdminPage
              lang={lang}
              evalEvents={evalEvents}
              assessmentComplete={result}
              shortlistCount={totalSavedCount}
              goalsCount={goals.length}
              activeRoadmapsCount={activeRoadmapsCount}
            />
          )}

          <footer>
            {t('Disha · A community career guidance project|दिशा · सामुदायिक करियर मार्गदर्शन परियोजना|दिशा · समुदाय करिअर मार्गदर्शन प्रकल्प')}{' '}
            <span>·</span>{' '}
            <button type="button" className="text-button" onClick={replayTour}>
              {t('Take the tour|टूर देखें|टूर पहा')}
            </button>{' '}
            <span>·</span>{' '}
            <button type="button" className="text-button" onClick={resetAllData}>
              {t('Reset my data|मेरा डेटा हटाएँ|माझा डेटा काढा')}
            </button>
          </footer>
        </main>
      </div>

      <nav className="bottom-nav" aria-label={t('Mobile navigation|मोबाइल नेविगेशन|मोबाइल नेव्हिगेशन')}>
        {renderNav(MOBILE_NAV, true)}
      </nav>

      {tourOpen && (
        <OnboardingTour
          lang={lang}
          setLang={setLang}
          grade={grade}
          setGrade={setGrade}
          initialStep={onboarding.status === 'pending' ? onboarding.step : 0}
          onStepChange={handleTourStep}
          onSkip={handleSkipTour}
          onFinish={handleFinishTour}
        />
      )}
    </div>
  );
}
