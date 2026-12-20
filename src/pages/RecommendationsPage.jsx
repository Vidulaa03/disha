import React, { useState } from 'react';
import { tr, domains } from '../data.js';
import { ALL_CAREERS } from '../data/careers/index.js';
import { subjects, modes } from '../enhancements.js';
import { buildRecommendations } from '../engine/recommend.js';
import { PageHeader, Notice, EmptyState, Button, SaveButton } from '../components/ui.jsx';

const REC_TABS = [
  ['careers', 'Careers|करियर|करिअर'],
  ['courses', 'Courses|कोर्स|अभ्यासक्रम'],
  ['exams', 'Exams|परीक्षाएँ|परीक्षा'],
  ['scholarships', 'Scholarships|छात्रवृत्ति|शिष्यवृत्ती'],
  ['skills', 'Skills|कौशल|कौशल्ये'],
  ['resources', 'Resources|संसाधन|साधने']
];

export default function RecommendationsPage({
  lang,
  discoverTabs,
  profile,
  setSelectedSubjects,
  setMode,
  setStateCode,
  setGender,
  feedback,
  onFeedback,
  isSaved,
  onToggleSave,
  onNavigate,
  onQuiz
}) {
  const t = (s) => tr(s, lang);
  const [tab, setTab] = useState('careers');
  const [expanded, setExpanded] = useState(false);

  const recs = buildRecommendations(profile, feedback);
  const activeList = recs[tab] || [];

  const renderReason = (r, i) => {
    if (r.kind === 'interest') return <span key={i}>{t('Interest|रुचि|आवड')} {r.score}/6</span>;
    if (r.kind === 'subject') {
      const sub = subjects.find((a) => a[0] === r.subject);
      return sub ? <span key={i}>{t(sub[1])}</span> : null;
    }
    if (r.kind === 'mode') return <span key={i}>{t('Learning style|सीखने की शैली|शिकण्याची पद्धत')}</span>;
    if (r.kind === 'saved') return <span key={i}>{t('Shortlisted|सहेजा गया|निवडलेले')}</span>;
    if (r.kind === 'linked_career') {
      const names = r.ids.map((id) => t(ALL_CAREERS.find((c) => c.id === id)?.name || id)).join(', ');
      return <span key={i}>{t('Linked|जुड़ा|जोडलेले')}: {names}</span>;
    }
    if (r.kind === 'grade') return <span key={i}>{t('Class fit|कक्षा अनुकूल|इयत्तेनुसार')}</span>;
    if (r.kind === 'national') return <span key={i}>{t('National scope|राष्ट्रीय स्तर|राष्ट्रीय स्तर')}</span>;
    if (r.kind === 'state') return <span key={i}>{r.stateCode}</span>;
    if (r.kind === 'eligibility_note') {
      return (
        <span key={i}>
          {r.status === 'unlikely'
            ? t('Check criteria (low match)|शर्तें जाँचें (कम मेल)|अटी तपासा (कमी जुळणी)')
            : t('Verify eligibility on portal|पोर्टल पर पात्रता जाँचें|पोर्टलवर पात्रता तपासा')}
        </span>
      );
    }
    return null;
  };

  const feedbackControls = (entityType, id) => {
    const key = `${entityType}:${id}`;
    const current = feedback[key];
    return (
      <div className="feedback-row">
        {[
          ['interested', '👍', 'Interested|रुचि है|आवडले'],
          ['explored', '✓', 'Explored|देखा|पाहिले'],
          ['not_interested', '✕', 'Not for me|नहीं|नको']
        ].map(([val, icon, lbl]) => (
          <button
            type="button"
            key={val}
            className={'mini-btn' + (current === val ? ' active' : '')}
            aria-pressed={current === val}
            onClick={() => onFeedback(entityType, id, current === val ? null : val)}
          >
            <span aria-hidden="true">{icon}</span> {t(lbl)}
          </button>
        ))}
      </div>
    );
  };

  const openEntity = (entityType, item) => {
    if (entityType === 'career') onNavigate('detail', { id: item.id });
    if (entityType === 'course') onNavigate('course-detail', { id: item.id });
    if (entityType === 'exam') onNavigate('exam-detail', { id: item.id });
    if (entityType === 'scholarship') onNavigate('scholarship-detail', { id: item.id });
    if (entityType === 'skill') onNavigate('skills');
    if (entityType === 'resource' && item.url) window.open(item.url, '_blank', 'noopener,noreferrer');
  };

  const shown = tab === 'careers' && !expanded ? activeList.slice(0, 9) : activeList;

  return (
    <>
      <PageHeader
        lang={lang}
        theme="assess"
        eyebrow="Personalized matching|व्यक्तिगत मिलान|वैयक्तिक जुळवणी"
        title="Find your best-fit paths|अपने अनुकूल रास्ते खोजें|तुमच्यासाठी योग्य मार्ग शोधा"
        desc="Explainable rule-based matching across careers, courses, exams, scholarships, skills and free resources.|करियर, कोर्स, परीक्षा, छात्रवृत्ति, कौशल और संसाधनों के लिए पारदर्शी नियम-आधारित सुझाव।|करिअर, अभ्यासक्रम, परीक्षा, शिष्यवृत्ती, कौशल्ये व संसाधनांसाठी पारदर्शक नियम-आधारित सूचना."
      />
      {discoverTabs}

      <section className="match-builder panel">
        <div className="match-head">
          <div>
            <h2>{t('What subjects do you enjoy?|आपको कौन-से विषय पसंद हैं?|तुम्हाला कोणते विषय आवडतात?')}</h2>
            <p>{t('Choose any number of subjects. Optional profile fields refine scholarships and exams.|कितने भी विषय चुनें। वैकल्पिक जानकारी छात्रवृत्ति व परीक्षा सुझाव बेहतर करती है।|कितीही विषय निवडा. ऐच्छिक माहिती शिष्यवृत्ती व परीक्षा सूचना सुधारते.')}</p>
          </div>
          <button
            type="button"
            className="text-button"
            onClick={() => {
              setSelectedSubjects([]);
              setMode('any');
              setStateCode('');
              setGender('unspecified');
            }}
          >
            {t('Reset choices|विकल्प रीसेट करें|निवडी रीसेट करा')}
          </button>
        </div>

        <div className="subject-grid">
          {subjects.map(([id, n]) => (
            <button
              type="button"
              className={profile.subjects.includes(id) ? 'subject chosen' : 'subject'}
              key={id}
              aria-pressed={profile.subjects.includes(id)}
              onClick={() =>
                setSelectedSubjects((v) => (v.includes(id) ? v.filter((s) => s !== id) : [...v, id]))
              }
            >
              <span aria-hidden="true">{profile.subjects.includes(id) ? '✓' : '+'}</span>
              {t(n)}
            </button>
          ))}
        </div>

        <h3>{t('How do you like to learn?|आप कैसे सीखना पसंद करते हैं?|तुम्हाला कसे शिकायला आवडते?')}</h3>
        <div className="pills">
          {modes.map(([id, n]) => (
            <button type="button" key={id} className={profile.mode === id ? 'selected' : ''} onClick={() => setMode(id)}>
              {t(n)}
            </button>
          ))}
        </div>

        <div className="detail-grid compact-grid">
          <label className="field">
            {t('State (optional, for scholarships)|राज्य (वैकल्पिक, छात्रवृत्ति हेतु)|राज्य (ऐच्छिक, शिष्यवृत्तीसाठी)')}
            <select value={profile.stateCode} onChange={(e) => setStateCode(e.target.value)}>
              <option value="">{t('Not specified|नहीं बताया|सांगितले नाही')}</option>
              <option value="MH">Maharashtra</option>
              <option value="OTHER">{t('Other state|अन्य राज्य|इतर राज्य')}</option>
            </select>
          </label>
          <label className="field">
            {t('Gender (optional, for targeted schemes)|लिंग (वैकल्पिक, विशेष योजनाओं हेतु)|लिंग (ऐच्छिक, विशेष योजनांसाठी)')}
            <select value={profile.gender} onChange={(e) => setGender(e.target.value)}>
              <option value="unspecified">{t('Prefer not to say|नहीं बताना|सांगायचे नाही')}</option>
              <option value="female">{t('Female|महिला|स्त्री')}</option>
              <option value="male">{t('Male|पुरुष|पुरुष')}</option>
              <option value="other">{t('Other|अन्य|इतर')}</option>
            </select>
          </label>
        </div>

        <div className="assessment-link">
          <span aria-hidden="true">{profile.completed ? '✓' : '✧'}</span>
          <div>
            <strong>
              {t(
                profile.completed
                  ? 'Interest assessment included|रुचि आकलन शामिल है|आवड चाचणी समाविष्ट आहे'
                  : 'Make your matches more personal|सुझाव अधिक व्यक्तिगत बनाएँ|सूचना अधिक वैयक्तिक करा'
              )}
            </strong>
            <p>
              {t(
                profile.completed
                  ? 'Your interest answers are part of the ranking.|आपके रुचि उत्तर रैंकिंग में हैं।|आवडीची उत्तरे क्रमवारीत आहेत.'
                  : 'Take the short interest and skill assessment for more insight.|अधिक जानकारी के लिए छोटा रुचि और कौशल आकलन दें।|अधिक माहितीसाठी छोटी आवड व कौशल्य चाचणी द्या.'
              )}
            </p>
          </div>
          <Button variant="secondary" arrow onClick={onQuiz}>
            {t(profile.completed ? 'View assessment|आकलन देखें|चाचणी पहा' : 'Take quiz|क्विज़ दें|चाचणी द्या')}
          </Button>
        </div>
      </section>

      <div className="section-heading">
        <div>
          <h2>
            {recs.isPersonalized
              ? t('Suggested for your profile|आपकी प्रोफाइल के लिए सुझाव|तुमच्या प्रोफाइलसाठी सूचना')
              : t('General discovery suggestions|सामान्य खोज सुझाव|सामान्य शोध सूचना')}
          </h2>
          <p>
            {recs.isPersonalized
              ? t('Ranked transparently from your stated subjects, preferences, assessment, and saves.|आपकी चुनी हुई जानकारी के आधार पर पारदर्शी रैंकिंग।|तुमच्या निवडलेल्या माहितीवर आधारित पारदर्शक क्रमवारी.')
              : t('No profile inputs chosen yet — pick a subject or take the assessment to personalize.|अभी कोई जानकारी नहीं चुनी गई — विषय चुनें या आकलन दें।|अजून माहिती निवडली नाही — विषय निवडा किंवा चाचणी द्या.')}
          </p>
        </div>
      </div>

      <div className="pills" role="tablist" aria-label={t('Recommendation categories|सुझाव श्रेणियाँ|सूचना प्रकार')}>
        {REC_TABS.map(([id, lbl]) => (
          <button
            type="button"
            role="tab"
            aria-selected={tab === id}
            key={id}
            className={tab === id ? 'selected' : ''}
            onClick={() => {
              setTab(id);
              setExpanded(false);
            }}
          >
            {t(lbl)} ({(recs[id] || []).length})
          </button>
        ))}
      </div>

      {!shown.length ? (
        <EmptyState
          lang={lang}
          icon="✧"
          title="No matches in this category yet|इस श्रेणी में अभी कोई सुझाव नहीं|या प्रकारात अजून सूचना नाहीत"
          desc="Select more subjects or reset feedback choices to see more options.|अधिक विषय चुनें या प्रतिक्रिया रीसेट करें।|अधिक विषय निवडा किंवा अभिप्राय रीसेट करा."
        />
      ) : (
        <div className="career-grid">
          {shown.map((rec) => {
            const { entityType, item, id, reasons, eligibility } = rec;
            const d = entityType === 'career' ? domains.find((x) => x[0] === item.domain) : null;
            const title = entityType === 'career' || entityType === 'skill' ? t(item.name || item.title) : item.name || item.title;
            const desc =
              entityType === 'course'
                ? item.durationNote
                : entityType === 'resource'
                ? `${item.provider} · ${item.cost}`
                : t(item.desc || '');
            return (
              <article className="career-card matched-card" key={`${entityType}:${id}`}>
                <div className="card-top">
                  <div className={d ? 'domain-icon ' + item.domain : 'tool-icon'} aria-hidden="true">
                    {d ? d[2] : ({ course: '▤', exam: '↗', scholarship: '₹', skill: '⌘', resource: '★' }[entityType] || '✧')}
                  </div>
                  {entityType !== 'resource' && (
                    <SaveButton saved={isSaved(entityType, id)} onToggle={() => onToggleSave(entityType, id)} lang={lang} />
                  )}
                </div>
                {eligibility && (
                  <span className={'badge ' + (eligibility.status === 'unlikely' ? 'warning' : 'info')}>
                    {eligibility.status === 'unlikely' ? t('Unlikely match|संभावना कम|कमी शक्यता') : t('Check portal|पोर्टल जाँचें|पोर्टल तपासा')}
                  </span>
                )}
                <h3>{title}</h3>
                <p>{desc}</p>
                {reasons.length > 0 && <div className="match-reasons">{reasons.map(renderReason)}</div>}
                <button type="button" className="text-button" onClick={() => openEntity(entityType, item)}>
                  {entityType === 'resource'
                    ? t('Open free resource ↗|मुफ्त संसाधन खोलें ↗|मोफत साधन उघडा ↗')
                    : t('View details →|विवरण देखें →|तपशील पहा →')}
                </button>
                {feedbackControls(entityType, id)}
              </article>
            );
          })}
        </div>
      )}

      {tab === 'careers' && activeList.length > 9 && (
        <Button variant="secondary" onClick={() => setExpanded((v) => !v)}>
          {t(expanded ? 'Show fewer|कम दिखाएँ|कमी दाखवा' : `Show all matching careers (${activeList.length})|सभी मिलते करियर दिखाएँ|सर्व जुळणारी करिअर दाखवा`)}
        </Button>
      )}

      <Notice>
        {t(
          'Matching uses a transparent, deterministic rule-based formula (not AI/ML or a validated psychometric test). Aptitude scores never exclude careers. Scholarship eligibility always requires verification on official portals.|सुझाव पारदर्शी नियम-आधारित सूत्र से आते हैं (AI/ML या प्रमाणित मनोवैज्ञानिक परीक्षा नहीं)। योग्यता अंक कोई करियर नहीं रोकते।|सूचना पारदर्शक नियम-आधारित सूत्रातून येतात (AI/ML किंवा प्रमाणित चाचणी नाही). गुण कोणतेही करिअर नाकारत नाहीत.'
        )}
      </Notice>
    </>
  );
}
