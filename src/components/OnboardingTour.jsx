import React, { useState, useEffect } from 'react';
import { tr } from '../data.js';
import { ALL_CAREERS, CAREER_BY_ID, CAREER_FAMILIES } from '../data/careers/index.js';
import { SCHOLARSHIPS_RICH, SKILLS_RICH } from '../data/catalog.js';
import { searchUnified } from '../engine/search.js';
import {
  ONBOARDING_STEPS,
  LANGUAGE_OPTIONS,
  GRADE_OPTIONS,
  SAMPLE_CAREER_IDS,
  MORE_FEATURES,
  ONBOARDING_COPY
} from '../data/onboarding.js';
import { DomainIconSvg } from './Illustrations.jsx';

export default function OnboardingTour({
  lang,
  setLang,
  grade,
  setGrade,
  initialStep = 0,
  onStepChange,
  onSkip,
  onFinish
}) {
  const t = (s) => tr(s, lang);
  const [step, setStep] = useState(
    Math.max(0, Math.min(ONBOARDING_STEPS.length - 1, initialStep))
  );
  const [sampleId, setSampleId] = useState(SAMPLE_CAREER_IDS[0]);
  const [quizPick, setQuizPick] = useState(2);
  const [demoSaved, setDemoSaved] = useState(false);
  const [typedLen, setTypedLen] = useState(0);

  const cur = ONBOARDING_STEPS[step];
  const pct = ((step + 1) / ONBOARDING_STEPS.length) * 100;
  const isLast = step === ONBOARDING_STEPS.length - 1;

  useEffect(() => {
    onStepChange?.(step);
  }, [step]);

  // Typing animation on the Search step (honors prefers-reduced-motion)
  useEffect(() => {
    if (cur.id !== 'search') return;
    const target = ONBOARDING_COPY.searchDemoQuery;
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      setTypedLen(target.length);
      return;
    }
    setTypedLen(0);
    const id = setInterval(() => {
      setTypedLen((n) => {
        if (n >= target.length) {
          clearInterval(id);
          return n;
        }
        return n + 1;
      });
    }, 36);
    return () => clearInterval(id);
  }, [cur.id]);

  // Keyboard navigation
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onSkip();
      if (e.key === 'ArrowRight' && step < ONBOARDING_STEPS.length - 1) setStep((s) => s + 1);
      if (e.key === 'ArrowLeft' && step > 0) setStep((s) => s - 1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [step, onSkip]);

  const sampleCareer = CAREER_BY_ID[sampleId] || ALL_CAREERS[0];
  const demoSearchHits = searchUnified(ONBOARDING_COPY.searchDemoQuery, lang, { type: 'career' }).slice(0, 3);

  return (
    <div
      className="ob-overlay"
      role="dialog"
      aria-modal="true"
      aria-label={t('Disha guided tour|दिशा गाइडेड टूर|दिशा मार्गदर्शित टूर')}
    >
      <div className="ob-topbar">
        <span className="ob-brand">
          <span className="logo" aria-hidden="true">↗</span>
          disha<span className="brand-dot">.</span>
        </span>
        <span className="ob-step-count">
          {step + 1} / {ONBOARDING_STEPS.length} · {t(cur.label)}
        </span>
        <button type="button" className="text-button" onClick={onSkip}>
          {t(ONBOARDING_COPY.skip)}
        </button>
      </div>

      <div className="ob-progress-bar" aria-hidden="true">
        <div className="ob-progress-fill" style={{ width: `${pct}%` }} />
      </div>

      <div className="ob-body">
        <section className="ob-card" key={cur.id}>
          {cur.id === 'welcome' && (
            <>
              <div className="ob-card-band accent-violet">
                <span className="eyebrow">disha · {t('2-minute guided tour|2 मिनट का टूर|2 मिनिटांचा टूर')}</span>
                <h1>{t(ONBOARDING_COPY.welcomeTitle)}</h1>
                <p>{t(ONBOARDING_COPY.welcomeBody)}</p>
              </div>
              <div className="ob-card-content ob-welcome-grid">
                <div>
                  <p>
                    <strong>{ALL_CAREERS.length}</strong> {t('specific careers across 15 families, interactive interest discovery, live search, scholarships, free skills, and your personal plan.|15 श्रेणियों में 262 करियर, रुचि आकलन, लाइव खोज, छात्रवृत्ति, मुफ्त कौशल और व्यक्तिगत योजना।|15 प्रकारांमध्ये 262 करिअर, आवड चाचणी, थेट शोध, शिष्यवृत्ती, मोफत कौशल्ये व वैयक्तिक नियोजन.')}
                  </p>
                  <div className="hero-actions" style={{ marginTop: 18 }}>
                    <button type="button" className="primary" onClick={() => setStep(1)}>
                      {t(ONBOARDING_COPY.startExploring)} →
                    </button>
                    <button type="button" className="secondary" onClick={onSkip}>
                      {t(ONBOARDING_COPY.skip)}
                    </button>
                  </div>
                </div>
                <div className="ob-pathway-poster" aria-hidden="true">
                  <div className="ob-poster-tile t1"><DomainIconSvg id="tech" size={24} />Tech & AI</div>
                  <div className="ob-poster-tile t2"><DomainIconSvg id="science" size={24} />Science & Bio</div>
                  <div className="ob-poster-tile t3"><DomainIconSvg id="design" size={24} />Design & Media</div>
                  <div className="ob-poster-tile t4"><DomainIconSvg id="law" size={24} />Policy & Law</div>
                </div>
              </div>
            </>
          )}

          {cur.id === 'language' && (
            <>
              <div className="ob-card-band accent-cobalt">
                <span className="eyebrow">{t('Step 1 · Preference|कदम 1 · भाषा|टप्पा 1 · भाषा')}</span>
                <h2>{t(ONBOARDING_COPY.langTitle)}</h2>
                <p>{t(ONBOARDING_COPY.langNote)}</p>
              </div>
              <div className="ob-card-content">
                <div className="ob-lang-grid">
                  {LANGUAGE_OPTIONS.map((opt) => (
                    <button
                      type="button"
                      key={opt.code}
                      className={'ob-choice-card' + (lang === opt.code ? ' selected' : '')}
                      aria-pressed={lang === opt.code}
                      onClick={() => setLang(opt.code)}
                    >
                      <strong>{opt.native}</strong>
                      <small>{opt.sub}</small>
                    </button>
                  ))}
                </div>
              </div>
            </>
          )}

          {cur.id === 'grade' && (
            <>
              <div className="ob-card-band accent-marigold">
                <span className="eyebrow">{t('Step 2 · Optional|कदम 2 · वैकल्पिक|टप्पा 2 · ऐच्छिक')}</span>
                <h2>{t(ONBOARDING_COPY.gradeTitle)}</h2>
                <p>{t(ONBOARDING_COPY.gradeNote)}</p>
              </div>
              <div className="ob-card-content">
                <div className="ob-grade-grid">
                  {GRADE_OPTIONS.map((g) => (
                    <button
                      type="button"
                      key={g.value}
                      className={'ob-choice-card' + (String(grade) === g.value ? ' selected' : '')}
                      aria-pressed={String(grade) === g.value}
                      onClick={() => setGrade(g.value)}
                    >
                      <strong>{t(g.label)}</strong>
                      <small>{t(g.hint)}</small>
                    </button>
                  ))}
                </div>
              </div>
            </>
          )}

          {cur.id === 'careers' && (
            <>
              <div className="ob-card-band accent-violet">
                <span className="eyebrow">{t('Explore · 15 career families|खोज · 15 श्रेणियाँ|शोध · 15 प्रकार')}</span>
                <h2>{t(ONBOARDING_COPY.careersTitle)}</h2>
                <p>{t(ONBOARDING_COPY.careersBody)}</p>
              </div>
              <div className="ob-card-content">
                <div className="ob-career-demo">
                  <div className="ob-sample-list">
                    {SAMPLE_CAREER_IDS.map((id) => {
                      const c = CAREER_BY_ID[id];
                      if (!c) return null;
                      return (
                        <button
                          type="button"
                          key={id}
                          className={'ob-sample-btn' + (sampleId === id ? ' selected' : '')}
                          onClick={() => setSampleId(id)}
                        >
                          <DomainIconSvg id={c.family} size={18} />
                          <span>{c.title}</span>
                        </button>
                      );
                    })}
                  </div>
                  <div className="ob-sample-preview">
                    <div className="result-badges">
                      <span className="badge">{sampleCareer.familyName}</span>
                      {sampleCareer.status === 'emerging' && <span className="badge info">Emerging</span>}
                    </div>
                    <h3>{sampleCareer.title}</h3>
                    <p>{sampleCareer.whatTheyDo}</p>
                    <small><strong>Skills:</strong> {sampleCareer.skills.slice(0, 4).join(', ')}</small>
                    <small><strong>Pathways:</strong> {sampleCareer.ugDegrees[0]}</small>
                    <small><strong>Salary section:</strong> Country-specific (honestly marked when unverified)</small>
                  </div>
                </div>
                <div className="match-reasons">
                  {CAREER_FAMILIES.slice(0, 9).map((f) => (
                    <span key={f.id}>{f.code}. {f.name.split(',')[0]}</span>
                  ))}
                  <span>+6 more</span>
                </div>
              </div>
            </>
          )}

          {cur.id === 'assessment' && (
            <>
              <div className="ob-card-band accent-orange">
                <span className="eyebrow">{t('Self-discovery|स्वयं-खोज|स्व-शोध')}</span>
                <h2>{t(ONBOARDING_COPY.assessTitle)}</h2>
                <p>{t(ONBOARDING_COPY.assessBody)}</p>
              </div>
              <div className="ob-card-content">
                <small><strong>{t('Sample question preview (not saved):|नमूना प्रश्न (सहेजा नहीं जाता):|नमुना प्रश्न (जतन केला जात नाही):')}</strong></small>
                <h3>{t('I enjoy solving computer or logic puzzles.|मुझे कंप्यूटर या तर्क की पहेलियाँ हल करना पसंद है।|मला संगणक किंवा तर्कशक्तीची कोडी सोडवायला आवडतात.')}</h3>
                <div className="choices">
                  {[
                    'Not really|ज़्यादा नहीं|फारसे नाही',
                    'A little|थोड़ी|थोडे',
                    'Quite a lot|काफी|बरेच',
                    'Love it|बहुत पसंद|खूप आवडते'
                  ].map((label, i) => (
                    <button
                      type="button"
                      key={label}
                      className={'choice' + (quizPick === i ? ' chosen' : '')}
                      aria-pressed={quizPick === i}
                      onClick={() => setQuizPick(i)}
                    >
                      <span className="radio-circle" aria-hidden="true" />
                      {t(label)}
                    </button>
                  ))}
                </div>
              </div>
            </>
          )}

          {cur.id === 'recommend' && (
            <>
              <div className="ob-card-band accent-lime">
                <span className="eyebrow">{t('Explainable matching|पारदर्शी मिलान|पारदर्शक जुळवणी')}</span>
                <h2>{t(ONBOARDING_COPY.recommendTitle)}</h2>
                <p>{t(ONBOARDING_COPY.recommendBody)}</p>
              </div>
              <div className="ob-card-content">
                <div className="ob-demo-results">
                  <div className="ob-mini-item">
                    <span className="badge info">Careers</span>
                    <strong>{ALL_CAREERS.length} specific roles</strong>
                    <small>Matched by interests, subjects & learning style</small>
                  </div>
                  <div className="ob-mini-item">
                    <span className="badge">Courses & Exams</span>
                    <strong>Connected pathways</strong>
                    <small>Linked to careers you shortlist or explore</small>
                  </div>
                  <div className="ob-mini-item">
                    <span className="badge success">Scholarships & Skills</span>
                    <strong>Honest eligibility</strong>
                    <small>Never marks eligible without checking official rules</small>
                  </div>
                </div>
              </div>
            </>
          )}

          {cur.id === 'search' && (
            <>
              <div className="ob-card-band accent-cobalt">
                <span className="eyebrow">{t('Hybrid Discovery Search|हाइब्रिड खोज|हायब्रिड शोध')}</span>
                <h2>{t(ONBOARDING_COPY.searchTitle)}</h2>
                <p>{t(ONBOARDING_COPY.searchBody)}</p>
              </div>
              <div className="ob-card-content">
                <div className="ob-search-demo" aria-live="off">
                  <span aria-hidden="true">⌕</span>
                  <span>
                    {ONBOARDING_COPY.searchDemoQuery.slice(0, typedLen)}
                    <span className="ob-cursor" aria-hidden="true" />
                  </span>
                </div>
                <div className="ob-demo-results">
                  {demoSearchHits.map((hit) => (
                    <div className="ob-mini-item" key={hit.id}>
                      <span className="badge">{hit.meta?.familyName || 'Career'}</span>
                      <strong>{hit.displayTitle || hit.title}</strong>
                      <small>{hit.meta?.ugDegree || hit.desc}</small>
                    </div>
                  ))}
                </div>
                <small>
                  {t('Demo results above come directly from Disha’s live catalogue. Inside Search, Disha also queries public external sources (Wikipedia & news) or a configured web search API.|ऊपर के परिणाम सीधे दिशा के कैटलॉग से हैं।|वरील निकाल थेट दिशाच्या यादीतून आहेत.')}
                </small>
              </div>
            </>
          )}

          {cur.id === 'funding' && (
            <>
              <div className="ob-card-band accent-teal">
                <span className="eyebrow">{t('Opportunities & Fees|छात्रवृत्ति और फीस|शिष्यवृत्ती व शुल्क')}</span>
                <h2>{t(ONBOARDING_COPY.fundingTitle)}</h2>
                <p>{t(ONBOARDING_COPY.fundingBody)}</p>
              </div>
              <div className="ob-card-content">
                <div className="ob-demo-results">
                  {SCHOLARSHIPS_RICH.slice(0, 3).map((s) => (
                    <div className="ob-mini-item" key={s.id}>
                      <span className="badge warning">Verify on portal</span>
                      <strong>{s.name}</strong>
                      <small>{s.scope.toUpperCase()}</small>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}

          {cur.id === 'skills' && (
            <>
              <div className="ob-card-band accent-sky">
                <span className="eyebrow">{t('Skills Library|कौशल सूची|कौशल्य यादी')}</span>
                <h2>{t(ONBOARDING_COPY.skillsTitle)}</h2>
                <p>{t(ONBOARDING_COPY.skillsBody)}</p>
              </div>
              <div className="ob-card-content">
                <div className="ob-demo-results">
                  {SKILLS_RICH.slice(0, 3).map((sk) => (
                    <div className="ob-mini-item" key={sk.id}>
                      <span className="badge info">{sk.category}</span>
                      <strong>{t(sk.title)}</strong>
                      <small>{sk.resources[0]?.title}</small>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}

          {cur.id === 'shortlist' && (
            <>
              <div className="ob-card-band accent-coral">
                <span className="eyebrow">{t('Save & Compare|सहेजें और तुलना करें|जतन करा व तुलना करा')}</span>
                <h2>{t(ONBOARDING_COPY.shortlistTitle)}</h2>
                <p>{t(ONBOARDING_COPY.shortlistBody)}</p>
              </div>
              <div className="ob-card-content">
                <div className="ob-sample-preview">
                  <div className="card-top">
                    <strong>Computational Biologist</strong>
                    <button
                      type="button"
                      className={'save-button' + (demoSaved ? ' is-saved' : '')}
                      aria-pressed={demoSaved}
                      aria-label={demoSaved ? 'Remove demo bookmark' : 'Save demo bookmark'}
                      onClick={() => setDemoSaved((v) => !v)}
                    >
                      {demoSaved ? '♥' : '♡'}
                    </button>
                  </div>
                  <small>
                    {demoSaved
                      ? t('Saved to preview! Find your real Shortlist anytime in the sidebar or topbar ♡ icon (stored on this device only).|उदाहरण सहेजा गया! असली सूची साइडबार या ऊपर ♡ आइकन में मिलेगी।|नमुना जतन झाला! तुमची यादी वरच्या ♡ आयकॉनमध्ये दिसेल.')
                      : t('Tap the heart button to see how saving works.|सहेजने का तरीका देखने के लिए दिल बटन दबाएँ।|जतन कसे होते हे पाहण्यासाठी हृदय बटण दाबा.')}
                  </small>
                </div>
              </div>
            </>
          )}

          {cur.id === 'journey' && (
            <>
              <div className="ob-card-band accent-marigold">
                <span className="eyebrow">{t('Planning|योजना|नियोजन')}</span>
                <h2>{t(ONBOARDING_COPY.journeyTitle)}</h2>
                <p>{t(ONBOARDING_COPY.journeyBody)}</p>
              </div>
              <div className="ob-card-content">
                <div className="ob-demo-results">
                  <div className="ob-mini-item">
                    <span className="badge">My goals</span>
                    <strong>Custom goals</strong>
                    <small>Add careers, exams, or personal next steps</small>
                  </div>
                  <div className="ob-mini-item">
                    <span className="badge info">30-day plan</span>
                    <strong>15 starter tasks</strong>
                    <small>4 short weekly checklists at your pace</small>
                  </div>
                  <div className="ob-mini-item">
                    <span className="badge success">Print / PDF</span>
                    <strong>Keep a copy</strong>
                    <small>Save or print your plan anytime</small>
                  </div>
                </div>
              </div>
            </>
          )}

          {cur.id === 'more' && (
            <>
              <div className="ob-card-band accent-ink">
                <span className="eyebrow">{t('More in Disha|दिशा में और|दिशा मध्ये आणखी')}</span>
                <h2>{t(ONBOARDING_COPY.moreTitle)}</h2>
                <p>{t(ONBOARDING_COPY.moreBody)}</p>
              </div>
              <div className="ob-card-content">
                <div className="ob-more-grid">
                  {MORE_FEATURES.map((f) => (
                    <div key={f.id} className={`ob-more-card c-${f.color}`}>
                      <h3>{t(f.title)}</h3>
                      <p>{t(f.desc)}</p>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}

          {cur.id === 'done' && (
            <>
              <div className="ob-card-band accent-lime">
                <span className="eyebrow">{t('You are ready|आप तैयार हैं|तुम्ही तयार आहात')}</span>
                <h2>{t(ONBOARDING_COPY.doneTitle)}</h2>
                <p>{t(ONBOARDING_COPY.doneBody)}</p>
              </div>
              <div className="ob-card-content">
                <div className="ob-final-actions">
                  <button type="button" className="primary" onClick={() => onFinish('explore')}>
                    {t(ONBOARDING_COPY.goExplore)} →
                  </button>
                  <button type="button" className="secondary" onClick={() => onFinish('quiz')}>
                    {t(ONBOARDING_COPY.goAssessment)} →
                  </button>
                  <button type="button" className="secondary" onClick={() => onFinish('search')}>
                    {t(ONBOARDING_COPY.goSearch)} →
                  </button>
                </div>
                <button type="button" className="text-button" onClick={() => onFinish('home')}>
                  {t(ONBOARDING_COPY.goHome)} →
                </button>
              </div>
            </>
          )}
        </section>
      </div>

      <footer className="ob-footer">
        <button
          type="button"
          className="secondary"
          disabled={step === 0}
          onClick={() => setStep((s) => Math.max(0, s - 1))}
        >
          ← {t(ONBOARDING_COPY.back)}
        </button>

        <div className="ob-dots" aria-hidden="true">
          {ONBOARDING_STEPS.map((s, i) => (
            <button
              type="button"
              key={s.id}
              tabIndex={-1}
              className={'ob-dot' + (i === step ? ' active' : i < step ? ' done' : '')}
              onClick={() => setStep(i)}
            />
          ))}
        </div>

        {!isLast ? (
          <button
            type="button"
            className="primary"
            onClick={() => setStep((s) => Math.min(ONBOARDING_STEPS.length - 1, s + 1))}
          >
            {step === 0 ? t(ONBOARDING_COPY.startExploring) : t(ONBOARDING_COPY.next)} →
          </button>
        ) : (
          <button type="button" className="primary" onClick={() => onFinish('home')}>
            {t(ONBOARDING_COPY.goHome)} →
          </button>
        )}
      </footer>
    </div>
  );
}
