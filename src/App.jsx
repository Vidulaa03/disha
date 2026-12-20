import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  tr,
  streams,
  domains,
  careers,
  questions,
  aptitude,
  scholarships,
  weeks,
  myths,
  skillList,
  exams
} from './data.js';
import { scoreInterests, scoreAptitude, recommend, feeRemaining } from './logic.js';
import { DiscoverySearch, MatchPanel, RoadmapDirectory, InteractiveRoadmap } from './Discovery.jsx';
import News from './News.jsx';
import { profileMatches } from './enhancements.js';
import { parseRoute, buildHash, navGroupForRoute, routeTitle } from './router.js';
import {
  SkipLink,
  PageHeader,
  SectionHeading,
  Button,
  ProgressBar,
  Notice,
  EmptyState,
  CareerCard
} from './components/ui.jsx';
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
  ['quiz', '✦', 'Assessment|आकलन|चाचणी'],
  ['recommend', '↗', 'Recommendations|सुझाव|सूचना'],
  ['roadmaps', '↝', 'Roadmaps|रोडमैप|मार्ग'],
  ['exams', '↗', 'Entrance guide|प्रवेश गाइड|प्रवेश मार्गदर्शक'],
  ['skills', '⌘', 'Skills|कौशल|कौशल्ये'],
  ['myth', '?', 'Myth or fact|सच या मिथक|सत्य की समज']
];

const MOBILE_DRAWER_NAV = [
  ['news', '◉', 'Career Pulse|करियर पल्स|करिअर पल्स'],
  ...SECONDARY_NAV
];

function useLocal(key, initial) {
  const [v, set] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('disha-' + key)) ?? initial;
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

const currency = (n) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0
  }).format(n);

export default function App() {
  const [lang, setLang] = useLocal('lang', 'en');
  const t = (s) => tr(s, lang);

  const [route, setRoute] = useState(() => parseRoute(window.location.hash));
  const [filter, setFilter] = useState(() => route.query.pathway || 'all');
  const [search, setSearch] = useState('');
  const [detailFrom, setDetailFrom] = useState('explore');
  const [saved, setSaved] = useLocal('saved', []);
  const [checks, setChecks] = useLocal('checks', []);
  const [grade, setGrade] = useLocal('grade', '10');
  const [plan, setPlan] = useLocal('plan', ['', '', '']);
  const [answers, setAnswers] = useLocal('interests', {});
  const [apt, setApt] = useLocal('aptitude', {});
  const [result, setResult] = useLocal('assessment-complete', false);
  const [stage, setStage] = useState('intro');
  const [step, setStep] = useState(0);
  const [fund, setFund] = useState('all');
  const [fee, setFee] = useState('60000');
  const [aid, setAid] = useState('30000');
  const [other, setOther] = useState('0');
  const [mythIndex, setMythIndex] = useState(0);
  const [mythAnswers, setMythAnswers] = useState({});
  const [install, setInstall] = useState(null);
  const [showInstall, setShowInstall] = useState(false);
  const [drawer, setDrawer] = useState(false);
  const [compare, setCompare] = useState(false);
  const [globalQuery, setGlobalQuery] = useState(() => route.query.q || '');
  const [newsField, setNewsField] = useState(() => route.query.field || 'tech');
  const [selectedSubjects, setSelectedSubjects] = useLocal('subjects', []);
  const [learningMode, setLearningMode] = useLocal('learning-mode', 'any');
  const [roadProgress, setRoadProgress] = useLocal('road-progress', {});
  const mainRef = useRef(null);
  const isFirstRender = useRef(true);

  const page = route.name;
  const detail = page === 'detail' ? careers.find((c) => c.id === route.params.id) || null : null;
  const activeNav = navGroupForRoute(page);

  const matches = profileMatches(answers, result, selectedSubjects, learningMode);
  const totalTasks = weeks.reduce((n, w) => n + w[1].length, 0);
  const progress = Math.round((checks.length / totalTasks) * 100);
  const remaining = feeRemaining(fee, aid, other);
  const candidates = recommend(answers);
  const topScore = candidates[0]?.score;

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
      if (next.name === 'explore' && next.query.pathway) {
        setFilter(next.query.pathway);
      }
      if (next.name === 'news' && next.query.field) {
        setNewsField(next.query.field);
      }
      if (next.name === 'search' && next.query.q !== undefined) {
        setGlobalQuery(next.query.q);
      }
      setDrawer(false);
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.title = routeTitle(page, t, detail ? t(detail.name) : undefined);
  }, [lang, page, detail]);

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    if (mainRef.current) {
      mainRef.current.focus({ preventScroll: true });
    }
  }, [page, route.params.id]);

  useEffect(() => {
    const handler = (e) => {
      e.preventDefault();
      setInstall(e);
    };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  const openCareer = (c) => {
    if (page !== 'detail') setDetailFrom(page);
    navigate('detail', { id: c.id });
  };

  const openResult = (r) => {
    if (r.type === 'career') {
      const c = careers.find((x) => x.id === r.id);
      if (c) openCareer(c);
      return;
    }
    if (r.type === 'pathway') {
      setFilter(r.id);
      setSearch('');
      navigate('explore', {}, { pathway: r.id });
      return;
    }
    if (r.field) {
      setNewsField(r.field);
      navigate('news', {}, { field: r.field });
      return;
    }
    navigate(r.target);
  };

  const save = (id) =>
    setSaved((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));

  const toggleRoad = (id, i) =>
    setRoadProgress((p) => {
      const list = p[id] || [];
      return { ...p, [id]: list.includes(i) ? list.filter((n) => n !== i) : [...list, i] };
    });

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
              setSearch('');
            }
            navigate(id);
          }}
        >
          <span className="nav-icon" aria-hidden="true">
            {icon}
          </span>
          <span>{t(label)}</span>
          {id === 'saved' && saved.length > 0 && <span className="nav-count">{saved.length}</span>}
        </button>
      );
    });

  const filteredCareers = careers.filter(
    (c) =>
      (filter === 'all' || c.streams.includes(filter)) &&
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
        ['skills', 'Skills|कौशल|कौशल्ये']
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
      setSaved([]);
      setChecks([]);
      setPlan(['', '', '']);
      setAnswers({});
      setApt({});
      setResult(false);
      setStage('intro');
      setStep(0);
      setGrade('10');
      setMythAnswers({});
      setMythIndex(0);
      setSelectedSubjects([]);
      setLearningMode('any');
      setRoadProgress({});
      navigate('home');
    }
  };

  return (
    <div className="app">
      <SkipLink lang={lang} />

      <aside className="sidebar">
        <button type="button" className="brand" onClick={() => navigate('home')}>
          <span className="logo" aria-hidden="true">
            ↗
          </span>
          <span>
            disha<span className="brand-dot">.</span>
            <small>{t('Discover your future|अपना भविष्य खोजें|तुमचे भविष्य शोधा')}</small>
          </span>
        </button>

        <nav aria-label={t('Primary navigation|मुख्य नेविगेशन|मुख्य नेव्हिगेशन')}>
          {renderNav(PRIMARY_NAV, true)}
          <hr />
          {renderNav([SECONDARY_NAV[0]], false)}
        </nav>

        <div className="side-bottom">
          <div className="side-note">
            <strong>
              {t('Your pace. Your path.|आपकी गति। आपका रास्ता।|तुमची गती. तुमचा मार्ग.')}
            </strong>
            <p>
              {t(
                'Free career guidance. No account needed.|मुफ्त करियर मार्गदर्शन। अकाउंट ज़रूरी नहीं।|मोफत करिअर मार्गदर्शन. खाते आवश्यक नाही.'
              )}
            </p>
          </div>
          <Button variant="secondary" full onClick={installApp}>
            ↓ {t('Install Disha|दिशा इंस्टॉल करें|दिशा इंस्टॉल करा')}
          </Button>
        </div>
      </aside>

      <div className="main-shell">
        <header className="topbar">
          <button
            type="button"
            className="mobile-brand brand"
            onClick={() => navigate('home')}
            aria-label="Disha Home"
          >
            <span className="logo" aria-hidden="true">
              ↗
            </span>
            <span className="brand-word">
              disha<span className="brand-dot">.</span>
            </span>
          </button>

          <button
            type="button"
            className="global-search-trigger"
            onClick={() => navigate('search', {}, globalQuery ? { q: globalQuery } : {})}
            aria-label={t('Search everything|सब खोजें|सर्व शोधा')}
          >
            <span aria-hidden="true">⌕</span>
            <span>
              {t(
                'Search careers, courses, exams…|करियर, कोर्स, परीक्षा खोजें…|करिअर, अभ्यासक्रम, परीक्षा शोधा…'
              )}
            </span>
          </button>

          <div className="top-actions">
            <label className="lang-label">
              <span aria-hidden="true">◎</span>
              <select
                value={lang}
                onChange={(e) => setLang(e.target.value)}
                aria-label="Language"
              >
                <option value="en">English</option>
                <option value="hi">हिन्दी</option>
                <option value="mr">मराठी</option>
              </select>
            </label>
            <button
              type="button"
              className="top-save"
              aria-label={t('Shortlisted careers|चुने हुए करियर|निवडलेली करिअर')}
              onClick={() => navigate('saved')}
            >
              ♡ <span>{saved.length}</span>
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
          <nav
            className="mobile-drawer"
            aria-label={t('More tools navigation|अतिरिक्त टूल नेविगेशन|इतर साधने नेव्हिगेशन')}
          >
            {renderNav(MOBILE_DRAWER_NAV, false)}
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
            <button
              type="button"
              className="text-button"
              aria-label={t('Close install tip|इंस्टॉल संदेश बंद करें|इंस्टॉल संदेश बंद करा')}
              onClick={() => setShowInstall(false)}
            >
              ✕
            </button>
          </div>
        )}

        <main id="main" ref={mainRef} tabIndex={-1}>
          {page === 'home' && (
            <>
              <section className="welcome-v2">
                <div className="welcome-copy">
                  <span className="eyebrow">
                    {t(
                      'YOUR FUTURE STARTS HERE|आपका भविष्य यहाँ शुरू होता है|तुमचे भविष्य येथून सुरू होते'
                    )}
                  </span>
                  <h1>
                    {t(
                      'Find a path that feels like you.|अपना मनपसंद रास्ता खोजें।|तुमच्या आवडीचा मार्ग शोधा.'
                    )}
                  </h1>
                  <p>
                    {t(
                      'Discover your interests, explore careers, and take the next step with confidence.|अपनी रुचि पहचानें, करियर खोजें और विश्वास के साथ आगे बढ़ें।|आवडी ओळखा, करिअर शोधा व आत्मविश्वासाने पुढे जा.'
                    )}
                  </p>
                  <div className="hero-actions">
                    <Button arrow onClick={() => navigate('quiz')}>
                      {t('Discover my interests|मेरी रुचि खोजें|माझ्या आवडी शोधा')}
                    </Button>
                    <button
                      type="button"
                      className="hero-secondary"
                      onClick={() => navigate('recommend')}
                    >
                      {t('Find my matches|मेरे सुझाव खोजें|माझ्या सूचना शोधा')} ↗
                    </button>
                  </div>
                </div>
                <div className="hero-photo">
                  <img
                    src={heroImage}
                    alt={t('Students learning together|साथ पढ़ते विद्यार्थी|एकत्र शिकणारे विद्यार्थी')}
                  />
                  <div className="hero-photo-label">
                    <span aria-hidden="true">✦</span>
                    {t(
                      'Your future, your choice.|आपका भविष्य, आपका चुनाव।|तुमचे भविष्य, तुमची निवड.'
                    )}
                  </div>
                </div>
              </section>

              <div className="quick-access">
                <button
                  type="button"
                  className="quick-card"
                  onClick={() => navigate('recommend')}
                >
                  <span className="quick-icon violet" aria-hidden="true">
                    ✧
                  </span>
                  <div>
                    <strong>{t('Career matcher|करियर मिलान|करिअर जुळवणी')}</strong>
                    <p>
                      {t(
                        matches.length
                          ? `${matches.length} suggestions ready|${matches.length} सुझाव तैयार|${matches.length} सूचना तयार`
                          : 'Find paths for you|अपने रास्ते खोजें|तुमचे मार्ग शोधा'
                      )}
                    </p>
                  </div>
                  <span aria-hidden="true">↗</span>
                </button>
                <button
                  type="button"
                  className="quick-card"
                  onClick={() => navigate('roadmaps')}
                >
                  <span className="quick-icon gold" aria-hidden="true">
                    ↝
                  </span>
                  <div>
                    <strong>{t('Career roadmaps|करियर रोडमैप|करिअर मार्ग')}</strong>
                    <p>{t('Step by step|कदम दर कदम|टप्प्याटप्प्याने')}</p>
                  </div>
                  <span aria-hidden="true">↗</span>
                </button>
                <button type="button" className="quick-card" onClick={() => navigate('news')}>
                  <span className="quick-icon mint" aria-hidden="true">
                    ◉
                  </span>
                  <div>
                    <strong>{t('Career Pulse|करियर पल्स|करिअर पल्स')}</strong>
                    <p>{t('What’s new today|आज क्या नया है|आज नवीन काय')}</p>
                  </div>
                  <span aria-hidden="true">↗</span>
                </button>
              </div>

              <div className="grade-line">
                <label htmlFor="grade">
                  {t('I am in Class|मैं कक्षा में हूँ|मी इयत्तेत आहे')}
                </label>
                <select id="grade" value={grade} onChange={(e) => setGrade(e.target.value)}>
                  {[7, 8, 9, 10, 11, 12].map((g) => (
                    <option key={g} value={g}>
                      {g}
                    </option>
                  ))}
                </select>
                <span>
                  {t(
                    Number(grade) < 10
                      ? 'Start exploring early; you have time to try different interests.|अभी से खोजें; अलग-अलग रुचियों को आज़माने का समय है।|लवकर शोध सुरू करा; वेगवेगळ्या आवडी आजमावण्यासाठी वेळ आहे.'
                      : Number(grade) === 10
                      ? 'Explore after-Class-10 options before choosing a stream.|स्ट्रीम चुनने से पहले 10वीं के बाद के विकल्प देखें।|शाखा निवडण्यापूर्वी दहावीनंतरचे पर्याय पहा.'
                      : 'Compare course eligibility and entrance routes.|कोर्स की पात्रता और प्रवेश मार्ग की तुलना करें।|अभ्यासक्रमाची पात्रता व प्रवेश मार्ग तुलना करा.'
                  )}
                </span>
              </div>

              <button
                type="button"
                className="home-search search-box"
                onClick={() => navigate('search')}
              >
                <span aria-hidden="true">⌕</span>
                <span>
                  {t(
                    'Search careers, courses, scholarships and news…|करियर, कोर्स, छात्रवृत्ति और खबरें खोजें…|करिअर, अभ्यासक्रम, शिष्यवृत्ती व बातम्या शोधा…'
                  )}
                </span>
                <span aria-hidden="true">→</span>
              </button>

              <SectionHeading
                lang={lang}
                title="Explore your pathways|अपने रास्ते खोजें|तुमचे मार्ग शोधा"
                desc="Four ways forward after Class 10.|10वीं के बाद चार रास्ते।|दहावीनंतर चार मार्ग."
                action={
                  <button
                    type="button"
                    className="text-button"
                    onClick={() => {
                      setFilter('all');
                      navigate('explore');
                    }}
                  >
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
                    onClick={() => {
                      setFilter(s.id);
                      setSearch('');
                      navigate('explore', {}, { pathway: s.id });
                    }}
                  >
                    <span className="stream-icon" aria-hidden="true">
                      {s.icon}
                    </span>
                    <h3>{t(s.name)}</h3>
                    <p>{t(s.desc)}</p>
                    <span className="stream-arrow" aria-hidden="true">
                      ↗
                    </span>
                  </button>
                ))}
              </div>

              <SectionHeading
                lang={lang}
                title="Make it a plan|अपनी योजना बनाएँ|योजना तयार करा"
                desc="Small steps toward a future you choose.|अपने भविष्य के लिए छोटे कदम।|स्वतः निवडलेल्या भविष्यासाठी छोटी पावले."
              />

              <div className="tool-grid">
                {[
                  [
                    'funding',
                    '₹',
                    'Scholarships & fees|छात्रवृत्ति और फीस|शिष्यवृत्ती आणि शुल्क',
                    'Find funding and estimate costs.|आर्थिक मदद और खर्च देखें।|आर्थिक मदत व खर्च पहा.'
                  ],
                  [
                    'plan',
                    '✓',
                    '30-day action plan|30-दिन की योजना|30 दिवसांची योजना',
                    `${progress}% ${t('completed|पूरा|पूर्ण')}`
                  ],
                  [
                    'myth',
                    '?',
                    'Myth or fact|सच या मिथक|सत्य की समज',
                    'Challenge career myths.|करियर की गलतफहमियाँ दूर करें।|करिअरचे गैरसमज दूर करा.'
                  ],
                  [
                    'exams',
                    '↗',
                    'Entrance guide|प्रवेश गाइड|प्रवेश मार्गदर्शक',
                    'Find the right admission route.|सही प्रवेश मार्ग खोजें।|योग्य प्रवेश मार्ग शोधा.'
                  ]
                ].map(([p, i, n, d]) => (
                  <button
                    type="button"
                    className="tool-card"
                    key={p}
                    onClick={() => navigate(p)}
                  >
                    <span className="tool-icon" aria-hidden="true">
                      {i}
                    </span>
                    <div>
                      <h3>{t(n)}</h3>
                      <p>{t(d)}</p>
                    </div>
                    <span aria-hidden="true">›</span>
                  </button>
                ))}
              </div>
            </>
          )}

          {page === 'discover' && (
            <>
              <PageHeader
                lang={lang}
                title="Discover yourself|खुद को पहचानें|स्वतःला ओळखा"
                desc="Understand your interests, get transparent suggestions, and challenge career myths — no pressure.|अपनी रुचियों को समझें, पारदर्शी सुझाव पाएँ और करियर मिथकों को चुनौती दें।|आवडी ओळखा, पारदर्शक सूचना मिळवा आणि करिअरचे गैरसमज दूर करा."
              />
              {discoverTabs}
              <div className="tool-grid">
                {[
                  [
                    'quiz',
                    '✦',
                    'Interest & skill assessment|रुचि और कौशल आकलन|आवड व कौशल्य चाचणी',
                    result
                      ? 'Completed — view your profile|पूर्ण — अपनी प्रोफाइल देखें|पूर्ण — तुमचे प्रोफाइल पहा'
                      : '20 short questions at your own pace.|अपनी गति से 20 छोटे प्रश्न।|तुमच्या गतीने 20 छोटे प्रश्न.'
                  ],
                  [
                    'recommend',
                    '↗',
                    'Career recommendations|करियर सुझाव|करिअर सूचना',
                    matches.length
                      ? `${matches.length} suggestions ready|${matches.length} सुझाव तैयार|${matches.length} सूचना तयार`
                      : 'Pick subjects you enjoy to see matches.|सुझाव देखने के लिए पसंदीदा विषय चुनें।|सूचना पाहण्यासाठी आवडते विषय निवडा.'
                  ],
                  [
                    'myth',
                    '?',
                    'Myth or fact?|सच या मिथक?|सत्य की समज?',
                    'Quick activity to clear common career myths.|सामान्य करियर गैरसमज दूर करने की गतिविधि।|सामान्य करिअर गैरसमज दूर करणारा उपक्रम.'
                  ]
                ].map(([target, icon, name, desc]) => (
                  <button
                    type="button"
                    className="tool-card"
                    key={target}
                    onClick={() => navigate(target)}
                  >
                    <span className="tool-icon" aria-hidden="true">
                      {icon}
                    </span>
                    <div>
                      <h3>{t(name)}</h3>
                      <p>{t(desc)}</p>
                    </div>
                    <span aria-hidden="true">›</span>
                  </button>
                ))}
              </div>
              <Notice>
                {t(
                  'Recommendations are starting suggestions based on your stated preferences — never fixed labels or limits.|सुझाव आपकी पसंद पर आधारित शुरुआती विकल्प हैं — कोई स्थायी लेबल या सीमा नहीं।|सूचना तुमच्या आवडींवर आधारित प्राथमिक पर्याय आहेत — कोणतीही मर्यादा नाही.'
                )}
              </Notice>
            </>
          )}

          {page === 'search' && (
            <DiscoverySearch
              lang={lang}
              query={globalQuery}
              setQuery={(q) => {
                setGlobalQuery(q);
              }}
              openResult={openResult}
            />
          )}

          {page === 'recommend' && (
            <>
              {discoverTabs}
              <MatchPanel
                lang={lang}
                answers={answers}
                completed={result}
                selected={selectedSubjects}
                setSelected={setSelectedSubjects}
                mode={learningMode}
                setMode={setLearningMode}
                onQuiz={() => navigate('quiz')}
                openCareer={openCareer}
                saved={saved}
                save={save}
              />
            </>
          )}

          {page === 'roadmaps' && (
            <>
              {exploreTabs}
              <RoadmapDirectory lang={lang} openCareer={openCareer} progress={roadProgress} />
            </>
          )}

          {page === 'news' && (
            <News lang={lang} field={newsField} setField={setNewsField} />
          )}

          {page === 'explore' && (
            <>
              <PageHeader
                lang={lang}
                title="Explore careers|करियर खोजें|करिअर शोधा"
                desc="There is more than one way to reach your dream.|अपने सपने तक पहुँचने के कई रास्ते हैं।|तुमच्या स्वप्नापर्यंत पोहोचण्याचे अनेक मार्ग आहेत."
              />
              {exploreTabs}
              <div className="search-box">
                <span aria-hidden="true">⌕</span>
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder={t(
                    'Search careers, courses or skills…|करियर, कोर्स या कौशल खोजें…|करिअर, अभ्यासक्रम किंवा कौशल्य शोधा…'
                  )}
                  aria-label={t('Search career|करियर खोजें|करिअर शोधा')}
                />
              </div>
              <div className="pills">
                {[['all', 'All pathways|सभी रास्ते|सर्व मार्ग'], ...streams.map((s) => [s.id, s.name])].map(
                  ([id, n]) => (
                    <button
                      type="button"
                      key={id}
                      className={filter === id ? 'selected' : ''}
                      onClick={() => setFilter(id)}
                    >
                      {t(n)}
                    </button>
                  )
                )}
              </div>
              <div className="career-grid">
                {filteredCareers.map((c) => (
                  <CareerCard
                    key={c.id}
                    career={c}
                    saved={saved.includes(c.id)}
                    onToggleSave={save}
                    onOpen={openCareer}
                    lang={lang}
                  />
                ))}
              </div>
              {!filteredCareers.length && (
                <p className="empty">
                  {t(
                    'No matching careers. Try a different search.|कोई करियर नहीं मिला। दूसरी खोज करें।|जुळणारे करिअर नाही. वेगळा शोध घ्या.'
                  )}
                </p>
              )}
              <Notice>
                {t(
                  'Pathways are illustrative. Confirm subjects and eligibility with the college before applying.|ये उदाहरण हैं। आवेदन से पहले कॉलेज से विषय और पात्रता की पुष्टि करें।|हे उदाहरणे आहेत. अर्जापूर्वी विषय व पात्रता महाविद्यालयाकडून तपासा.'
                )}
              </Notice>
            </>
          )}

          {page === 'detail' &&
            (detail ? (
              <>
                <button
                  type="button"
                  className="text-button back"
                  onClick={() => navigate(detailFrom)}
                >
                  ← {t('Back|पीछे|मागे')}
                </button>
                <header className="detail-hero">
                  <div>
                    <div className="eyebrow">
                      {t(domains.find((d) => d[0] === detail.domain)[1])}
                    </div>
                    <h1>{t(detail.name)}</h1>
                    <p>{t(detail.desc)}</p>
                    <Button onClick={() => save(detail.id)}>
                      {saved.includes(detail.id) ? '♥ ' : '♡ '}
                      {t(
                        saved.includes(detail.id)
                          ? 'Remove from shortlist|पसंदीदा से हटाएँ|निवडीतून काढा'
                          : 'Shortlist career|करियर चुनें|करिअर निवडा'
                      )}
                    </Button>
                  </div>
                  <span className="detail-symbol" aria-hidden="true">
                    {domains.find((d) => d[0] === detail.domain)[2]}
                  </span>
                </header>
                <InteractiveRoadmap
                  career={detail}
                  lang={lang}
                  progress={roadProgress[detail.id]}
                  toggle={(i) => toggleRoad(detail.id, i)}
                />
                <Notice>
                  {t(
                    'Duration and eligibility vary by institution, course and route. This guide is not an admission guarantee.|अवधि और पात्रता संस्थान, कोर्स और मार्ग पर निर्भर है। प्रवेश की गारंटी नहीं है।|कालावधी व पात्रता संस्था, अभ्यासक्रम व मार्गानुसार बदलते. प्रवेशाची हमी नाही.'
                  )}
                </Notice>
                <Button variant="secondary" arrow onClick={() => navigate('funding')}>
                  {t('Explore scholarships|छात्रवृत्ति देखें|शिष्यवृत्ती पहा')}
                </Button>
              </>
            ) : (
              <EmptyState
                lang={lang}
                icon="⌕"
                title="Career not found|करियर नहीं मिला|करिअर सापडले नाही"
                desc="Try browsing the career catalogue.|करियर सूची देखें।|करिअर यादी पहा."
                action={
                  <Button arrow onClick={() => navigate('explore')}>
                    {t('Explore careers|करियर खोजें|करिअर शोधा')}
                  </Button>
                }
              />
            ))}

          {page === 'quiz' && (
            <>
              <PageHeader
                lang={lang}
                title="Discover your interests|अपनी रुचि खोजें|तुमच्या आवडी शोधा"
                desc="A little self-discovery goes a long way.|अपने आप को जानें और आगे बढ़ें।|स्वतःला ओळखा आणि पुढे जा."
              />
              {discoverTabs}
              {!assessmentVisible && !showResults && (
                <div className="quiz-intro panel">
                  <div className="large-icon" aria-hidden="true">
                    ✧
                  </div>
                  <h2>
                    {t(
                      'Let’s find what excites you.|जानें आपको क्या पसंद है।|तुम्हाला काय आवडते ते शोधूया.'
                    )}
                  </h2>
                  <p>
                    {t(
                      '20 short questions: 12 interest statements and 8 basic skill practice questions. Your interests guide suggestions; practice scores are separate.|20 छोटे प्रश्न: 12 रुचि कथन और 8 कौशल अभ्यास प्रश्न। सुझाव रुचि के आधार पर हैं; अभ्यास अंक अलग हैं।|20 छोटे प्रश्न: 12 आवडीची विधाने आणि 8 कौशल्य सराव प्रश्न. सूचना आवडीवर आधारित आहेत; सराव गुण वेगळे आहेत.'
                    )}
                  </p>
                  <div className="quiz-facts">
                    <span>12 · {t('Interests|रुचि|आवडी')}</span>
                    <span>8 · {t('Skill practice|कौशल अभ्यास|कौशल्य सराव')}</span>
                  </div>
                  <Button arrow onClick={begin}>
                    {t('Start assessment|आकलन शुरू करें|चाचणी सुरू करा')}
                  </Button>
                  <Notice>
                    {t(
                      'Not a validated aptitude or psychological test. There are no wrong interests.|यह प्रमाणित योग्यता या मनोवैज्ञानिक परीक्षा नहीं है। कोई रुचि गलत नहीं है।|ही प्रमाणित अभिक्षमता किंवा मानसशास्त्रीय चाचणी नाही. कोणतीही आवड चुकीची नाही.'
                    )}
                  </Notice>
                </div>
              )}

              {assessmentVisible && (
                <section className="panel quiz-panel">
                  <div className="quiz-meta">
                    <span>
                      {t(
                        stage === 'interest'
                          ? 'Interest & subject preferences|रुचि और विषय|आवडी व विषय'
                          : 'Basic skill practice|मूल कौशल अभ्यास|मूलभूत कौशल्य सराव'
                      )}
                    </span>
                    <span>
                      {stage === 'interest' ? step + 1 : step + questions.length + 1}/
                      {questions.length + aptitude.length}
                    </span>
                  </div>
                  <ProgressBar
                    value={stage === 'interest' ? step + 1 : step + questions.length + 1}
                    max={questions.length + aptitude.length}
                  />
                  <h2>{t(cur[1])}</h2>
                  <div className="choices" role="group" aria-label={t('Answer options|उत्तर विकल्प|उत्तर पर्याय')}>
                    {(stage === 'interest'
                      ? [
                          'Not really|ज़्यादा नहीं|फारसे नाही',
                          'A little|थोड़ी|थोडे',
                          'Quite a lot|काफी|बरेच',
                          'Love it|बहुत पसंद|खूप आवडते'
                        ]
                      : cur[2]
                    ).map((s, i) => (
                      <button
                        type="button"
                        key={i}
                        aria-pressed={(stage === 'interest' ? answers[step] : apt[step]) === i}
                        className={
                          'choice' +
                          ((stage === 'interest' ? answers[step] : apt[step]) === i ? ' chosen' : '')
                        }
                        onClick={() =>
                          stage === 'interest'
                            ? setAnswers((a) => ({ ...a, [step]: i }))
                            : setApt((a) => ({ ...a, [step]: i }))
                        }
                      >
                        <span className="radio-circle" aria-hidden="true" />
                        {t(s)}
                      </button>
                    ))}
                  </div>
                  <div className="quiz-controls">
                    <Button variant="secondary" onClick={previous}>
                      ← {t('Back|पीछे|मागे')}
                    </Button>
                    <Button
                      arrow
                      disabled={(stage === 'interest' ? answers[step] : apt[step]) === undefined}
                      onClick={next}
                    >
                      {t(
                        stage === 'aptitude' && step === aptitude.length - 1
                          ? 'See results|परिणाम देखें|निकाल पहा'
                          : 'Next|आगे|पुढे'
                      )}
                    </Button>
                  </div>
                </section>
              )}

              {showResults && (
                <>
                  <div className="panel result-panel">
                    <div className="eyebrow">
                      {t('YOUR INTEREST PROFILE|आपकी रुचि का प्रोफाइल|तुमच्या आवडीचे प्रोफाइल')}
                    </div>
                    <h2>
                      {topScore
                        ? scoreInterests(answers)
                            .filter(([, n]) => n === topScore)
                            .map(([id]) => t(domains.find((d) => d[0] === id)[1]))
                            .join(' · ')
                        : t('Keep exploring|खोज जारी रखें|शोध सुरू ठेवा')}
                    </h2>
                    <p>
                      {t(
                        'These are suggestions, not limits. Explore any career you like.|ये सुझाव हैं, सीमाएँ नहीं। अपनी पसंद का कोई भी करियर खोजें।|या सूचना आहेत, मर्यादा नाहीत. आवडते कोणतेही करिअर शोधा.'
                      )}
                    </p>
                    {scoreInterests(answers).map(([id, n]) => (
                      <div key={id} className="score-row">
                        <span>{t(domains.find((d) => d[0] === id)[1])}</span>
                        <ProgressBar value={n} max={6} />
                        <strong>{n}/6</strong>
                      </div>
                    ))}
                  </div>

                  <h2>
                    {t('Careers to explore first|पहले ये करियर देखें|प्रथम ही करिअर पहा')}
                  </h2>
                  {candidates.length ? (
                    <div className="career-grid">
                      {candidates
                        .filter((c) => c.score === topScore)
                        .map((c) => (
                          <CareerCard
                            career={c}
                            rank={c.score}
                            key={c.id}
                            saved={saved.includes(c.id)}
                            onToggleSave={save}
                            onOpen={openCareer}
                            lang={lang}
                          />
                        ))}
                    </div>
                  ) : (
                    <p>
                      {t(
                        'No strong preference yet. Try the explorer to discover new interests.|अभी कोई स्पष्ट पसंद नहीं। एक्सप्लोरर में नई रुचियाँ खोजें।|अजून स्पष्ट आवड नाही. नवीन आवडी शोधण्यासाठी एक्सप्लोरर वापरा.'
                      )}
                    </p>
                  )}

                  {candidates.some((c) => c.score < topScore) && (
                    <>
                      <h3>
                        {t('Other interests to consider|अन्य रुचियाँ देखें|इतर आवडींचा विचार करा')}
                      </h3>
                      <div className="career-grid">
                        {candidates
                          .filter((c) => c.score < topScore)
                          .map((c) => (
                            <CareerCard
                              career={c}
                              rank={c.score}
                              key={c.id}
                              saved={saved.includes(c.id)}
                              onToggleSave={save}
                              onOpen={openCareer}
                              lang={lang}
                            />
                          ))}
                      </div>
                    </>
                  )}

                  <div className="panel">
                    <h2>
                      {t(
                        'Basic skill practice results|कौशल अभ्यास परिणाम|कौशल्य सराव निकाल'
                      )}
                    </h2>
                    <p>
                      {t(
                        'Separate from your interests. These scores show practice performance only.|रुचि से अलग। ये अंक केवल अभ्यास के हैं।|आवडींपासून वेगळे. हे गुण फक्त सरावाची कामगिरी दर्शवतात.'
                      )}
                    </p>
                    {Object.entries(scoreAptitude(apt)).map(([id, [a, b]]) => (
                      <div className="score-row" key={id}>
                        <span>{t(aptLabels[id])}</span>
                        <ProgressBar value={a} max={b} />
                        <strong>
                          {a}/{b}
                        </strong>
                      </div>
                    ))}
                    <details>
                      <summary>{t('Review answers|उत्तर देखें|उत्तरे पहा')}</summary>
                      {aptitude.map(([id, q, opts, correct, exp], i) => (
                        <p key={i}>
                          <b>{t(q)}</b>
                          <br />
                          {apt[i] === correct ? '✓' : '○'} {t(opts[correct])} — {t(exp)}
                        </p>
                      ))}
                    </details>
                  </div>

                  <div className="action-row">
                    <Button variant="secondary" onClick={begin}>
                      {t('Retake assessment|फिर से आकलन दें|पुन्हा चाचणी द्या')}
                    </Button>
                    <Button arrow onClick={() => navigate('recommend')}>
                      {t(
                        'Personalize my recommendations|मेरे सुझाव बेहतर बनाएँ|माझ्या सूचना वैयक्तिक करा'
                      )}
                    </Button>
                    <Button variant="secondary" arrow onClick={() => navigate('saved')}>
                      {t('View shortlist|पसंदीदा देखें|निवड पहा')}
                    </Button>
                  </div>
                </>
              )}
            </>
          )}

          {page === 'saved' && (
            <>
              <PageHeader
                lang={lang}
                title="My shortlisted careers|मेरे चुने हुए करियर|माझी निवडलेली करिअर"
                desc="Save your favourites and compare pathways at your own pace.|अपने पसंदीदा करियर सहेजें और अपनी गति से तुलना करें।|आवडती करिअर जतन करा व आपल्या गतीने तुलना करा."
              />
              {saved.length ? (
                <>
                  <div className="action-row">
                    <Button variant="secondary" onClick={() => setCompare(!compare)}>
                      {t(compare ? 'Show cards|कार्ड देखें|कार्ड पहा' : 'Compare careers|करियर तुलना|करिअर तुलना')}
                    </Button>
                    <Button variant="secondary" arrow onClick={() => navigate('plan')}>
                      {t('Make a plan|योजना बनाएँ|योजना बनवा')}
                    </Button>
                  </div>
                  {compare ? (
                    <div className="table-scroll">
                      <table>
                        <thead>
                          <tr>
                            <th>{t('Career|करियर|करिअर')}</th>
                            <th>{t('Course|कोर्स|अभ्यासक्रम')}</th>
                            <th>{t('Typical years*|सामान्य वर्ष*|साधारण वर्षे*')}</th>
                            <th>{t('Admission|प्रवेश|प्रवेश')}</th>
                          </tr>
                        </thead>
                        <tbody>
                          {careers
                            .filter((c) => saved.includes(c.id))
                            .map((c) => (
                              <tr key={c.id}>
                                <td>{t(c.name)}</td>
                                <td>{c.course}</td>
                                <td>{c.years}</td>
                                <td>{t(c.entry)}</td>
                              </tr>
                            ))}
                        </tbody>
                      </table>
                      <Notice>
                        {t(
                          '*Illustrative durations only; verify chosen course.|*अवधि उदाहरण है; कोर्स की पुष्टि करें।|*कालावधी उदाहरणार्थ आहे; अभ्यासक्रम तपासा.'
                        )}
                      </Notice>
                    </div>
                  ) : (
                    <div className="career-grid">
                      {careers
                        .filter((c) => saved.includes(c.id))
                        .map((c) => (
                          <CareerCard
                            key={c.id}
                            career={c}
                            saved={true}
                            onToggleSave={save}
                            onOpen={openCareer}
                            lang={lang}
                          />
                        ))}
                    </div>
                  )}
                  <p className="muted">
                    {t(
                      'Saved on this device only. Clearing browser data will remove guest shortlist items.|सिर्फ इस डिवाइस पर सहेजा गया है। ब्राउज़र डेटा हटाने पर सूची मिट सकती है।|फक्त या उपकरणावर जतन केले आहे. ब्राउझर डेटा काढल्यास यादी जाऊ शकते.'
                    )}
                  </p>
                </>
              ) : (
                <EmptyState
                  lang={lang}
                  icon="♡"
                  title="Your shortlist is empty|आपकी पसंद सूची खाली है|तुमची निवड यादी रिकामी आहे"
                  desc="Tap the heart on any career to save it here.|किसी करियर पर दिल दबाकर यहाँ सहेजें।|करिअरवरील हृदय दाबून येथे जतन करा."
                  action={
                    <Button arrow onClick={() => navigate('explore')}>
                      {t('Explore careers|करियर खोजें|करिअर शोधा')}
                    </Button>
                  }
                />
              )}
            </>
          )}

          {page === 'funding' && (
            <>
              <PageHeader
                lang={lang}
                title="Make education affordable|पढ़ाई को किफायती बनाएँ|शिक्षण परवडणारे करा"
                desc="Find funding opportunities and calculate your own budget.|आर्थिक मदद खोजें और अपना बजट बनाएँ।|आर्थिक मदत शोधा आणि स्वतःचे अंदाजपत्रक तयार करा."
              />
              {opportunitiesTabs}
              <div className="funding-grid">
                <section>
                  <h2>{t('Scholarship finder|छात्रवृत्ति खोजें|शिष्यवृत्ती शोधा')}</h2>
                  <div className="pills">
                    {[
                      ['all', 'All|सभी|सर्व'],
                      ['maharashtra', 'Maharashtra|महाराष्ट्र|महाराष्ट्र'],
                      ['national', 'National|राष्ट्रीय|राष्ट्रीय'],
                      ['technical', 'Technical|तकनीकी|तांत्रिक']
                    ].map(([id, n]) => (
                      <button
                        type="button"
                        key={id}
                        className={fund === id ? 'selected' : ''}
                        onClick={() => setFund(id)}
                      >
                        {t(n)}
                      </button>
                    ))}
                  </div>
                  {scholarships
                    .filter((s) => fund === 'all' || s[1] === fund)
                    .map(([name, id, desc, url]) => (
                      <article className="scholarship" key={name}>
                        <div className="tool-icon" aria-hidden="true">
                          ₹
                        </div>
                        <div>
                          <h3>{name}</h3>
                          <p>{t(desc)}</p>
                          <a href={url} target="_blank" rel="noopener noreferrer">
                            {t('Official portal|आधिकारिक पोर्टल|अधिकृत पोर्टल')} ↗
                          </a>
                        </div>
                      </article>
                    ))}
                  <Notice>
                    {t(
                      'These are options to investigate, not eligibility results. Verify current schemes, amounts, terms and deadlines on official portals. Ask your college about fee waivers.|ये खोजने के विकल्प हैं, पात्रता परिणाम नहीं। पोर्टल पर वर्तमान योजना, राशि, शर्तें और समयसीमा जाँचें। कॉलेज से फीस छूट पूछें।|हे शोधाचे पर्याय आहेत, पात्रता निकाल नाहीत. पोर्टलवर चालू योजना, रक्कम, अटी व अंतिम तारीख तपासा. महाविद्यालयात शुल्क सवलत विचारा.'
                    )}
                  </Notice>
                </section>

                <section className="panel calculator">
                  <div className="large-icon" aria-hidden="true">
                    ₹
                  </div>
                  <h2>{t('Fee calculator|फीस कैलकुलेटर|शुल्क गणक')}</h2>
                  <p>
                    {t(
                      'Estimate annual costs after expected aid.|अनुमानित सहायता के बाद सालाना खर्च।|अपेक्षित मदतीनंतर वार्षिक खर्चाचा अंदाज.'
                    )}
                  </p>
                  {[
                    ['Annual tuition (₹)|सालाना फीस (₹)|वार्षिक शुल्क (₹)', fee, setFee],
                    ['Other costs (₹)|अन्य खर्च (₹)|इतर खर्च (₹)', other, setOther],
                    ['Expected aid (₹)|अनुमानित मदद (₹)|अपेक्षित मदत (₹)', aid, setAid]
                  ].map(([n, v, set], i) => (
                    <label className="field" key={i}>
                      {t(n)}
                      <input
                        type="number"
                        min="0"
                        max="100000000"
                        inputMode="numeric"
                        value={v}
                        onChange={(e) =>
                          set(
                            e.target.value === ''
                              ? ''
                              : String(Math.max(0, Math.min(100000000, Number(e.target.value) || 0)))
                          )
                        }
                      />
                    </label>
                  ))}
                  <div className="fee-result">
                    <span>
                      {t(
                        'Estimated remaining annual cost|अनुमानित शेष वार्षिक खर्च|अंदाजित उर्वरित वार्षिक खर्च'
                      )}
                    </span>
                    <strong>{currency(remaining)}</strong>
                    <ProgressBar value={+aid} max={+fee + +other} />
                    <small>
                      {t(
                        'Aid coverage shown in purple.|सहायता बैंगनी में दिखाई गई है।|मदत जांभळ्या रंगात दर्शवली आहे.'
                      )}
                    </small>
                  </div>
                  <Notice>
                    {t(
                      'Estimate only; aid may not cover every cost and is not guaranteed.|सिर्फ अनुमान; मदद हर खर्च को नहीं ढक सकती और निश्चित नहीं है।|फक्त अंदाज; मदत सर्व खर्चासाठी मिळेलच असे नाही.'
                    )}
                  </Notice>
                </section>
              </div>
            </>
          )}

          {page === 'plan' && (
            <>
              <PageHeader
                lang={lang}
                title="Your 30-day action plan|आपकी 30-दिन की योजना|तुमची 30 दिवसांची योजना"
                desc="One small step at a time.|एक समय में एक छोटा कदम।|एका वेळी एक छोटे पाऊल."
              />
              <div className="panel plan-progress">
                <div>
                  <h2>{t('Your progress|आपकी प्रगति|तुमची प्रगती')}</h2>
                  <p>
                    {checks.length}/{totalTasks} {t('tasks completed|कार्य पूरे|कामे पूर्ण')}
                  </p>
                </div>
                <strong>{progress}%</strong>
                <ProgressBar value={progress} max={100} />
              </div>
              <div className="week-grid">
                {weeks.map(([name, tasks], i) => (
                  <section className="panel week" key={i}>
                    <span className="week-label">
                      {t('Week|सप्ताह|आठवडा')} {i + 1}
                    </span>
                    <h2>{t(name)}</h2>
                    {tasks.map((task, j) => {
                      const id = i + '-' + j;
                      return (
                        <label className="task" key={id}>
                          <input
                            type="checkbox"
                            checked={checks.includes(id)}
                            onChange={() =>
                              setChecks((c) =>
                                c.includes(id) ? c.filter((x) => x !== id) : [...c, id]
                              )
                            }
                          />
                          <span>{t(task)}</span>
                        </label>
                      );
                    })}
                  </section>
                ))}
              </div>
              <div className="panel">
                <h2>{t('My final plan|मेरी अंतिम योजना|माझी अंतिम योजना')}</h2>
                {[
                  'One career to explore|एक करियर चुनें|एक करिअर निवडा',
                  'One course|एक कोर्स|एक अभ्यासक्रम',
                  'One action today|आज का एक कदम|आजची एक कृती'
                ].map((n, i) => (
                  <label className="field" key={i}>
                    {t(n)}
                    <input
                      value={plan[i]}
                      onChange={(e) =>
                        setPlan((p) => p.map((s, j) => (i === j ? e.target.value : s)))
                      }
                      maxLength={200}
                    />
                  </label>
                ))}
                <p className="muted">
                  {t(
                    'Saved on this device only.|सिर्फ इस डिवाइस पर सहेजा गया है।|फक्त या उपकरणावर जतन केले आहे.'
                  )}
                </p>
                <Button variant="secondary" onClick={() => window.print()}>
                  {t('Print / save as PDF|प्रिंट / PDF सहेजें|प्रिंट / PDF जतन करा')}
                </Button>
              </div>
            </>
          )}

          {page === 'myth' && (
            <>
              <PageHeader
                lang={lang}
                title="Myth or fact?|सच या मिथक?|सत्य की समज?"
                desc="Challenge common career misconceptions.|करियर से जुड़ी गलतफहमियाँ दूर करें।|करिअरविषयीचे सामान्य गैरसमज दूर करा."
              />
              {discoverTabs}
              <div className="panel quiz-panel">
                <div className="quiz-meta">
                  <span>{t('Career myths|करियर मिथक|करिअर गैरसमज')}</span>
                  <span>
                    {mythIndex + 1}/{myths.length}
                  </span>
                </div>
                <ProgressBar value={mythIndex + 1} max={myths.length} />
                <h2>{t(myths[mythIndex][0])}</h2>
                <div className="myth-buttons">
                  {[
                    [false, 'Myth|मिथक|गैरसमज'],
                    [true, 'Fact|सच|सत्य']
                  ].map(([val, label]) => (
                    <button
                      type="button"
                      key={String(val)}
                      disabled={mythAnswers[mythIndex] !== undefined}
                      className={val ? 'fact' : 'myth'}
                      onClick={() => setMythAnswers((a) => ({ ...a, [mythIndex]: val }))}
                    >
                      {t(label)}
                    </button>
                  ))}
                </div>
                {mythAnswers[mythIndex] !== undefined && (
                  <div className="feedback" role="status">
                    <strong>
                      {t(
                        mythAnswers[mythIndex] === myths[mythIndex][1]
                          ? 'Correct!|सही!|बरोबर!'
                          : 'Not quite.|पूरी तरह सही नहीं।|अगदी बरोबर नाही.'
                      )}
                    </strong>
                    <p>{t(myths[mythIndex][2])}</p>
                  </div>
                )}
                <div className="quiz-controls">
                  <Button
                    variant="secondary"
                    disabled={mythIndex === 0}
                    onClick={() => setMythIndex((i) => i - 1)}
                  >
                    ← {t('Back|पीछे|मागे')}
                  </Button>
                  {mythIndex < myths.length - 1 ? (
                    <Button
                      arrow
                      disabled={mythAnswers[mythIndex] === undefined}
                      onClick={() => setMythIndex((i) => i + 1)}
                    >
                      {t('Next|आगे|पुढे')}
                    </Button>
                  ) : (
                    mythAnswers[mythIndex] !== undefined && (
                      <Button
                        onClick={() => {
                          setMythIndex(0);
                          setMythAnswers({});
                        }}
                      >
                        {t('Play again|फिर खेलें|पुन्हा खेळा')}
                      </Button>
                    )
                  )}
                </div>
                {Object.keys(mythAnswers).length === myths.length && (
                  <p>
                    {t('Final score|अंतिम स्कोर|अंतिम गुण')}:{' '}
                    {myths.filter((m, i) => mythAnswers[i] === m[1]).length}/{myths.length}
                  </p>
                )}
              </div>
            </>
          )}

          {page === 'skills' && (
            <>
              <PageHeader
                lang={lang}
                title="Skills you can learn today|आज से सीखने के कौशल|आजपासून शिकण्याची कौशल्ये"
                desc="Build useful skills no matter which career you choose.|चाहे जो करियर चुनें, उपयोगी कौशल विकसित करें।|कोणतेही करिअर निवडा, उपयुक्त कौशल्ये विकसित करा."
              />
              {exploreTabs}
              <div className="tool-grid">
                {skillList.map(([n, d], i) => (
                  <article className="tool-card" key={i}>
                    <span className="tool-icon" aria-hidden="true">
                      {['⌘', '▦', '◎', '↗', '✦'][i]}
                    </span>
                    <div>
                      <h3>{t(n)}</h3>
                      <p>{t(d)}</p>
                    </div>
                  </article>
                ))}
              </div>
            </>
          )}

          {page === 'exams' && (
            <>
              <PageHeader
                lang={lang}
                title="Entrance & admissions|प्रवेश और परीक्षाएँ|प्रवेश आणि परीक्षा"
                desc="Choose a course, check eligibility, then check the admission route.|कोर्स चुनें, पात्रता देखें, फिर प्रवेश मार्ग देखें।|अभ्यासक्रम निवडा, पात्रता तपासा, मग प्रवेश मार्ग पहा."
              />
              {opportunitiesTabs}
              <div className="career-grid">
                {exams.map((ex) => (
                  <article key={ex.id} className="career-card">
                    <h3>{ex.name}</h3>
                    <p>{t(ex.desc)}</p>
                    {ex.url ? (
                      <a href={ex.url} target="_blank" rel="noopener noreferrer">
                        {t('Official site|आधिकारिक साइट|अधिकृत संकेतस्थळ')} ↗
                      </a>
                    ) : (
                      <small>
                        {t(
                          'Check institution-specific website|संस्थान की आधिकारिक वेबसाइट देखें|संस्थेचे अधिकृत संकेतस्थळ पहा'
                        )}
                      </small>
                    )}
                  </article>
                ))}
              </div>
              <Notice>
                {t(
                  'Always confirm current eligibility, exams and dates on the official institution or exam website.|वर्तमान पात्रता, परीक्षा और तारीख आधिकारिक वेबसाइट से जाँचें।|चालू पात्रता, परीक्षा व तारखा अधिकृत संकेतस्थळावर तपासा.'
                )}
              </Notice>
            </>
          )}

          <footer>
            {t(
              'Disha · A community career guidance project|दिशा · सामुदायिक करियर मार्गदर्शन परियोजना|दिशा · समुदाय करिअर मार्गदर्शन प्रकल्प'
            )}{' '}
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
    </div>
  );
}
