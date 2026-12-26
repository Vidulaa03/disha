import React, { useState } from 'react';
import { tr, streams } from '../data.js';
import { ALL_CAREERS, CAREER_BY_ID, CAREER_FAMILIES } from '../data/careers/index.js';
import {
  CAREER_META,
  COURSES,
  EXAMS_RICH,
  SKILLS_RICH
} from '../data/catalog.js';
import { evaluateScholarshipEligibility } from '../engine/recommend.js';
import { InteractiveRoadmap } from '../Discovery.jsx';
import { subjects as SUBJECT_LIST } from '../enhancements.js';
import { Button, Notice, EmptyState, PageHeader, SectionHeading } from '../components/ui.jsx';
import { DomainIconSvg } from '../components/Illustrations.jsx';
import SalarySection from '../components/SalarySection.jsx';

export function CareerDetailPage({
  career,
  selectedPathway = 'all',
  lang,
  isSaved,
  onToggleSave,
  roadProgress,
  onToggleRoad,
  onBack,
  onNavigate,
  onAddGoal
}) {
  const t = (s) => tr(s, lang);
  const family = CAREER_FAMILIES.find((f) => f.id === career.family) || CAREER_FAMILIES[0];
  const meta = CAREER_META[career.id] || {};
  const relatedCareers = (career.related || meta.related || [])
    .map((id) => CAREER_BY_ID[id])
    .filter(Boolean);
  const routes = Object.entries(career.streamRoutes || {}).sort(([a],[b]) => Number(b === selectedPathway) - Number(a === selectedPathway));
  const selected = career.streamRoutes?.[selectedPathway];
  const applicable = selected ? [selected] : routes.map(([,r]) => r);
  const courseIds = [...new Set(applicable.flatMap(r=>r.courseIds || []))];
  const linkedCourses = courseIds.map(id => COURSES.find(c => c.id === id)).filter(Boolean);
  const linkedExams = [...new Set([...linkedCourses.flatMap(c=>c.exams || []), ...(career.examIds || [])])].map(id => EXAMS_RICH.find(e => e.id === id)).filter(Boolean);
  const linkedSkills = (meta.skillIds || []).map((id) => SKILLS_RICH.find((s) => s.id === id)).filter(Boolean);
  const linkedSubjects = (career.subjects || meta.subjects || [])
    .map((id) => SUBJECT_LIST.find((s) => s[0] === id))
    .filter(Boolean);
  const hasLegacyRoadmap = Boolean(CAREER_META[career.id]);

  return (
    <>
      <button type="button" className="text-button back" onClick={onBack}>
        ← {t('Back|पीछे|मागे')}
      </button>

      <header className={`detail-hero dom-${career.domain}`}>
        <div>
          <div className="result-badges" style={{ marginBottom: 8 }}>
            <span className="badge">{family.code}. {family.name}</span>
            <span className={'badge ' + (career.status === 'emerging' ? 'info' : 'success')}>
              {career.status === 'emerging' ? 'Emerging' : 'Established'}
            </span>
            {career.isRegulated && <span className="badge warning">Regulated / Licensed</span>}
          </div>
          <h1>{t(career.name || career.title)}</h1>
          <p>{career.description || t(career.desc)}</p>
          <div className="hero-actions">
            <Button onClick={() => onToggleSave('career', career.id)}>
              {isSaved ? '♥ ' : '♡ '}
              {t(isSaved ? 'Remove from shortlist|पसंदीदा से हटाएँ|निवडीतून काढा' : 'Shortlist career|करियर चुनें|करिअर निवडा')}
            </Button>
            <Button variant="secondary" onClick={() => onAddGoal(t(career.name || career.title), 'career', career.id)}>
              + {t('Add to My journey|मेरी यात्रा में जोड़ें|माझ्या प्रवासात जोडा')}
            </Button>
            <Button variant="secondary" onClick={() => onNavigate('search', {}, { q: career.title })}>
              ⌕ {t('Search live web sources|बाहरी वेब स्रोत खोजें|बाह्य वेब स्रोत शोधा')}
            </Button>
            {career.id === 'civil-servant' && (
              <Button variant="secondary" onClick={() => onNavigate('upsc')}>
                Open UPSC civil services guide →
              </Button>
            )}
          </div>
        </div>
        <span className="detail-symbol" aria-hidden="true">
          <DomainIconSvg id={career.family || career.domain} size={76} />
        </span>
      </header>

      {/* What they do & Day-to-day responsibilities (ALL grades) */}
      <div className="detail-grid">
        <section className="panel">
          <h2>{t('What this person does|यह काम क्या है|हे काम काय आहे')}</h2>
          <p>{career.whatTheyDo}</p>
          <h3>{t('Typical responsibilities|मुख्य जिम्मेदारियाँ|मुख्य जबाबदाऱ्या')}</h3>
          <ul className="clean-list">
            {(career.responsibilities || []).map((item, i) => (
              <li key={i}>{t(item)}</li>
            ))}
          </ul>
          <p><strong>{t('Work environment|कार्य वातावरण|कामाचे वातावरण')}:</strong> {career.workEnvironment}</p>
        </section>

        <section className="panel">
          <h2>{t('School subjects & core skills|विषय और कौशल|विषय व कौशल्ये')}</h2>
          <div className="match-reasons">
            {linkedSubjects.map(([id, label]) => (
              <span key={id}>{t(label)}</span>
            ))}
          </div>
          <h3>{t('Skills & strengths|कौशल और ताकत|कौशल्ये व सामर्थ्य')}</h3>
          <div className="match-reasons">
            {(career.skills || []).map((s) => (
              <span key={s}>{s}</span>
            ))}
          </div>
          {career.tools?.length > 0 && (
            <>
              <h3>{t('Tools & technologies|उपकरण और तकनीक|साधने व तंत्रज्ञान')}</h3>
              <p>{career.tools.join(' · ')}</p>
            </>
          )}
          <p><strong>{t('Industry|उद्योग|उद्योग')}:</strong> {career.industry}</p>
        </section>
      </div>

      {/* Pathways & Qualifications (Classes 9–12 expanded; simple note for 7–8) */}
      <div className="detail-grid">
        <section className="panel">
          <h2>{t('Education pathways & degrees|शिक्षा मार्ग और डिग्री|शिक्षण मार्ग व पदव्या')}</h2>
          <p>
            <strong>{t('School pathways|स्कूली रास्ते|शालेय मार्ग')}:</strong>{' '}
            {(career.streams || []).map((id) => t(streams.find((s) => s.id === id)?.name || id)).join(' · ')}
          </p>
          <>
              <h3>{t('Relevant undergraduate degrees / routes|संबंधित स्नातक डिग्री|संबंधित पदवी / मार्ग')}</h3>
              <ul className="clean-list">
                {routes.map(([id,r]) => <li key={id} style={{marginBottom:12}}>
                  <strong>{t(streams.find(s=>s.id===id)?.name || id)}{id===selectedPathway ? ' · Selected pathway' : ''}</strong>
                  <div>{r.course}</div>
                  <small>{r.kind} — {r.requirements}</small>
                </li>)}
              </ul>
              {career.pgDegrees?.length > 0 && (
                <>
                  <h3>{t('Possible postgraduate options|स्नातकोत्तर विकल्प|पदव्युत्तर पर्याय')}</h3>
                  <ul className="clean-list">
                    {career.pgDegrees.map((deg, i) => <li key={i}>{deg}</li>)}
                  </ul>
                </>
              )}
              {linkedCourses.length > 0 && (
                <div className="pill-links" style={{ marginTop: 6 }}>
                  {linkedCourses.map((co) => (
                    <button type="button" key={co.id} className="chip-link" onClick={() => onNavigate('course-detail', { id: co.id })}>
                      {co.name} →
                    </button>
                  ))}
                </div>
              )}
            </>
        </section>

        <section className="panel">
          <h2>{t('Roles, progression & licensing|भूमिकाएँ, प्रगति और लाइसेंस|भूमिका, प्रगती व परवाना')}</h2>
          <p><strong>{t('Entry-level titles|शुरुआती पद|प्रारंभिक पदे')}:</strong> {(career.entryTitles || []).join(' · ')}</p>
          <p><strong>{t('Typical progression|करियर प्रगति|करिअर प्रगती')}:</strong> {career.progression}</p>
          <p>
            <strong>{t('Licensing / regulation|लाइसेंस / नियम|परवाना / नियमन')}:</strong>{' '}
            <span className={'badge ' + (career.isRegulated ? 'warning' : 'success')}>
              {career.isRegulated ? 'Regulated / Licensed' : 'Non-licensed general role'}
            </span>
          </p>
          <p>{career.licensingNote}</p>
          <h3>{t('Entry requirements & selection|प्रवेश और चयन|प्रवेश व निवड')}</h3>
          <p>{career.entry}</p>
          {career.family === 'defence' && <p><strong>Age, nationality, physical and medical standards:</strong> Check the latest official notification for the specific entry, category and branch before applying.</p>}
          {linkedExams.length > 0 && (
            <><p><small>Possible entrance or recruitment tests — confirm which applies to your exact programme and entry.</small></p><div className="pill-links">
              {linkedExams.map((ex) => (
                <button type="button" key={ex.id} className="chip-link" onClick={() => onNavigate('exam-detail', { id: ex.id })}>
                  {ex.name} →
                </button>
              ))}
            </div></>
          )}
        </section>
      </div>

      {(hasLegacyRoadmap || career.pathways?.length > 0) && (
        <InteractiveRoadmap
          career={career}
          lang={lang}
          progress={roadProgress[career.id]}
          toggle={(i) => onToggleRoad(career.id, i)}
        />
      )}

      {relatedCareers.length > 0 && (
        <section>
          <SectionHeading lang={lang} title="Related specific careers|संबंधित करियर|संबंधित करिअर" />
          <div className="pill-links" style={{ marginTop: 10 }}>
            {relatedCareers.map((rc) => (
              <button type="button" key={rc.id} className="chip-link" onClick={() => onNavigate('detail', { id: rc.id })}>
                {t(rc.name || rc.title)} →
              </button>
            ))}
          </div>
        </section>
      )}

      <SalarySection career={career} lang={lang} />

      <details className="rich-details">
        <summary>{t('References & data transparency|संदर्भ और डेटा पारदर्शिता|संदर्भ व डेटा पारदर्शकता')}</summary>
        <div className="rich-details-body">
          <div className="pill-links">
            {(career.references || []).map((ref) => (
              <a key={ref.url + ref.label} className="chip-link" href={ref.url} target="_blank" rel="noopener noreferrer">
                {ref.label} ↗
              </a>
            ))}
          </div>
          <small>
            <strong>Data status:</strong> {career.dataMaturity} · <strong>Last updated:</strong> {career.lastUpdated} ·{' '}
            {career.employmentOutlookNote}
          </small>
          <small>
            Salary ranges are intentionally omitted until linked to verified, geographically relevant sources.
          </small>
        </div>
      </details>
    </>
  );
}

export function CourseDetailPage({ course, lang, isSaved, onToggleSave, onNavigate }) {
  const t = (s) => tr(s, lang);
  const linkedCareers = (course.careers || []).map((id) => ALL_CAREERS.find((c) => c.id === id)).filter(Boolean);
  const linkedExams = (course.exams || []).map((id) => EXAMS_RICH.find((e) => e.id === id)).filter(Boolean);

  return (
    <>
      <button type="button" className="text-button back" onClick={() => onNavigate('explore')}>
        ← {t('Back to Explore|खोज पर लौटें|शोधाकडे परत जा')}
      </button>
      <header className="detail-hero">
        <div>
          <div className="eyebrow">{course.level}</div>
          <h1>{course.name}</h1>
          <p>{course.durationNote}</p>
          <p>{course.eligibilityNote}</p>
          <Button onClick={() => onToggleSave('course', course.id)}>
            {isSaved ? '♥ ' : '♡ '}
            {t(isSaved ? 'Remove from shortlist|पसंदीदा से हटाएँ|निवडीतून काढा' : 'Save course|कोर्स सहेजें|अभ्यासक्रम जतन करा')}
          </Button>
        </div>
      </header>

      <div className="detail-grid">
        <section className="panel">
          <h2>{t('Related careers|संबंधित करियर|संबंधित करिअर')}</h2>
          <div className="pill-links">
            {linkedCareers.map((c) => (
              <button type="button" key={c.id} className="chip-link" onClick={() => onNavigate('detail', { id: c.id })}>
                {t(c.name || c.title)} →
              </button>
            ))}
          </div>
        </section>

        <section className="panel">
          <h2>{t('Possible entrance routes|संबंधित प्रवेश परीक्षाएँ|संबंधित प्रवेश परीक्षा')}</h2>
          {linkedExams.length ? (
            <div className="pill-links">
              {linkedExams.map((ex) => (
                <button type="button" key={ex.id} className="chip-link" onClick={() => onNavigate('exam-detail', { id: ex.id })}>
                  {ex.name} →
                </button>
              ))}
            </div>
          ) : (
            <p>{t('Typically merit or institution-level admission — confirm with target college.|सामान्यतः मेरिट या कॉलेज स्तर पर प्रवेश।|सामान्यतः गुणवत्ता किंवा महाविद्यालय स्तरावर प्रवेश.')}</p>
          )}
        </section>
      </div>
      <Notice>
        {t('Course eligibility and curriculum vary by university. Confirm current rules on official institutional brochures.|पात्रता व पाठ्यक्रम विश्वविद्यालय के अनुसार बदलते हैं।|पात्रता व अभ्यासक्रम विद्यापीठानुसार बदलतात.')}
      </Notice>
    </>
  );
}

export function ScholarshipDetailPage({ scholarship, lang, profile, isSaved, onToggleSave, onNavigate }) {
  const t = (s) => tr(s, lang);
  const elig = evaluateScholarshipEligibility(scholarship, profile);

  return (
    <>
      <button type="button" className="text-button back" onClick={() => onNavigate('funding')}>
        ← {t('Back to Opportunities|अवसरों पर लौटें|संधींकडे परत जा')}
      </button>
      <header className="detail-hero">
        <div>
          <div className="eyebrow">
            {scholarship.scope.toUpperCase()} · {elig.status === 'unlikely' ? t('May not match current profile|प्रोफाइल से मेल कम|प्रोफाइलशी जुळत नाही') : t('Verify on official portal|आधिकारिक पोर्टल पर जाँचें|अधिकृत पोर्टलवर तपासा')}
          </div>
          <h1>{scholarship.name}</h1>
          <p>{t(scholarship.desc)}</p>
          <div className="hero-actions">
            <Button onClick={() => onToggleSave('scholarship', scholarship.id)}>
              {isSaved ? '♥ ' : '♡ '}
              {t(isSaved ? 'Remove from shortlist|पसंदीदा से हटाएँ|निवडीतून काढा' : 'Save scholarship|छात्रवृत्ति सहेजें|शिष्यवृत्ती जतन करा')}
            </Button>
            <a className="secondary" href={scholarship.url} target="_blank" rel="noopener noreferrer">
              {t('Official portal|आधिकारिक पोर्टल|अधिकृत पोर्टल')} ↗
            </a>
          </div>
        </div>
      </header>

      <div className="detail-grid">
        <section className="panel">
          <h2>{t('Eligibility status|पात्रता स्थिति|पात्रता स्थिती')}</h2>
          <p>
            <span className={'badge ' + (elig.status === 'unlikely' ? 'warning' : 'info')}>
              {elig.status === 'unlikely' ? t('Unlikely match|संभावना कम|जुळण्याची शक्यता कमी') : t('Check official portal|पोर्टल जाँच आवश्यक|पोर्टल पडताळणी आवश्यक')}
            </span>
          </p>
          <p>{scholarship.rules?.note}</p>
          <p><strong>{t('Income limit|आय सीमा|उत्पन्न मर्यादा')}:</strong> {t('Not verified in app — check official scheme PDF.|ऐप में सत्यापित नहीं — आधिकारिक पोर्टल देखें।|ॲपमध्ये सत्यापित नाही — अधिकृत पोर्टल पहा.')}</p>
          <p><strong>{t('Application deadline|अंतिम तिथि|अंतिम तारीख')}:</strong> {t('Not verified in app — check official portal.|ऐप में सत्यापित नहीं — आधिकारिक पोर्टल देखें।|ॲपमध्ये सत्यापित नाही — अधिकृत पोर्टल पहा.')}</p>
        </section>

        <section className="panel">
          <h2>{t('Commonly requested documents|आमतौर पर लगने वाले दस्तावेज़|सामान्यतः लागणारी कागदपत्रे')}</h2>
          <ul className="clean-list">
            {scholarship.requiredDocs.map((doc, i) => (
              <li key={i}>{doc}</li>
            ))}
          </ul>
          <small>{t('Last verified date: Pending quarterly review.|अंतिम सत्यापन: त्रैमासिक समीक्षा लंबित।|शेवटची पडताळणी: तिमाही आढावा प्रलंबित.')}</small>
        </section>
      </div>
    </>
  );
}

export function ExamDetailPage({ exam, lang, isSaved, onToggleSave, onNavigate, onAddGoal }) {
  const t = (s) => tr(s, lang);
  const linkedCareers = (exam.careers || []).map((id) => ALL_CAREERS.find((c) => c.id === id)).filter(Boolean);
  const linkedCourses = (exam.courses || []).map((id) => COURSES.find((c) => c.id === id)).filter(Boolean);

  return (
    <>
      <button type="button" className="text-button back" onClick={() => onNavigate('exams')}>
        ← {t('Back to Entrance guide|प्रवेश गाइड पर लौटें|प्रवेश मार्गदर्शकाकडे परत जा')}
      </button>
      <header className="detail-hero">
        <div>
          <div className="eyebrow">
            {exam.isOfficialInfo ? t('Official portal linked|आधिकारिक पोर्टल जुड़ा|अधिकृत पोर्टल जोडले') : t('Editorial overview|संपादकीय सारांश|संपादकीय आढावा')}
          </div>
          <h1>{exam.name}</h1>
          <p>{t(exam.desc)}</p>
          <div className="hero-actions">
            <Button onClick={() => onToggleSave('exam', exam.id)}>
              {isSaved ? '♥ ' : '♡ '}
              {t(isSaved ? 'Remove from shortlist|पसंदीदा से हटाएँ|निवडीतून काढा' : 'Save exam|परीक्षा सहेजें|परीक्षा जतन करा')}
            </Button>
            <Button variant="secondary" onClick={() => onAddGoal(exam.name, 'exam', exam.id)}>
              + {t('Track in My journey|मेरी यात्रा में जोड़ें|माझ्या प्रवासात ट्रॅक करा')}
            </Button>
            {exam.url && (
              <a className="secondary" href={exam.url} target="_blank" rel="noopener noreferrer">
                {t('Official site|आधिकारिक साइट|अधिकृत संकेतस्थळ')} ↗
              </a>
            )}
            {exam.id === 'upsc-cse' && (
              <Button variant="secondary" onClick={() => onNavigate('upsc')}>
                Interactive UPSC guide →
              </Button>
            )}
          </div>
        </div>
      </header>

      <div className="detail-grid">
        <section className="panel">
          <h2>{t('Eligibility & pattern|पात्रता और पैटर्न|पात्रता व स्वरूप')}</h2>
          <p><strong>{t('Pathway|मार्ग|मार्ग')}:</strong> {exam.pathway}</p>
          <p><strong>{t('Eligibility|पात्रता|पात्रता')}:</strong> {exam.eligibility}</p>
          <p><strong>{t('Pattern & syllabus|पैटर्न व पाठ्यक्रम|स्वरूप व अभ्यासक्रम')}:</strong> {exam.pattern}</p>
          <p><strong>{t('Important dates|महत्वपूर्ण तिथियाँ|महत्त्वाच्या तारखा')}:</strong> {exam.datesNote}</p>
        </section>

        <section className="panel">
          <h2>{t('Related courses & careers|संबंधित कोर्स व करियर|संबंधित अभ्यासक्रम व करिअर')}</h2>
          {linkedCourses.length > 0 && (
            <div className="pill-links">
              {linkedCourses.map((co) => (
                <button type="button" key={co.id} className="chip-link" onClick={() => onNavigate('course-detail', { id: co.id })}>
                  {co.name} →
                </button>
              ))}
            </div>
          )}
          <div className="pill-links" style={{ marginTop: 8 }}>
            {linkedCareers.map((c) => (
              <button type="button" key={c.id} className="chip-link" onClick={() => onNavigate('detail', { id: c.id })}>
                {t(c.name || c.title)} →
              </button>
            ))}
          </div>
        </section>
      </div>
    </>
  );
}

export function CollegesPage({ lang, exploreTabs, onNavigate }) {
  const t = (s) => tr(s, lang);
  const [query, setQuery] = useState('');
  const [stateFilter, setStateFilter] = useState('MH');

  return (
    <>
      <PageHeader
        lang={lang}
        title="College discovery|कॉलेज खोजें|महाविद्यालय शोधा"
        desc="Use Discovery Search for live external college pages while our verified database import is pending.|सत्यापित डेटा आने तक लाइव कॉलेज खोज के लिए खोज इंजन का उपयोग करें।|सत्यापित डेटा येईपर्यंत थेट महाविद्यालयांसाठी शोध इंजिन वापरा."
      />
      {exploreTabs}
      <div className="search-box">
        <span aria-hidden="true">⌕</span>
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t('e.g., Psychology colleges in Mumbai…|उदा. मुंबई में मनोविज्ञान कॉलेज…|उदा. मुंबईतील मानसशास्त्र महाविद्यालये…')}
          aria-label={t('Search colleges|कॉलेज खोजें|महाविद्यालये शोधा')}
        />
        <Button variant="secondary" onClick={() => onNavigate('search', {}, { q: query || 'colleges in Maharashtra' })}>
          Search Web ↗
        </Button>
      </div>
      <div className="pills">
        {[['MH', 'Maharashtra|महाराष्ट्र|महाराष्ट्र'], ['ALL', 'All India|पूरा भारत|संपूर्ण भारत']].map(([id, lbl]) => (
          <button type="button" key={id} className={stateFilter === id ? 'selected' : ''} onClick={() => setStateFilter(id)}>
            {t(lbl)}
          </button>
        ))}
      </div>
      <EmptyState
        lang={lang}
        icon="⌂"
        title="Verified college dataset pending import|सत्यापित कॉलेज डेटा लंबित है|सत्यापित महाविद्यालय डेटा प्रलंबित आहे"
        desc="To avoid showing inaccurate fees, cutoffs, or eligibility, Disha does not display fabricated college rows. Use the Search Web button above for live external institutional discovery.|गलत फीस, कटऑफ़ या पात्रता से बचने के लिए दिशा नकली कॉलेज नहीं दिखाती। लाइव खोज के लिए ऊपर Search Web दबाएँ।|चुकीचे शुल्क, कटऑफ टाळण्यासाठी दिशा बनावट महाविद्यालये दाखवत नाही."
        action={
          <Button arrow onClick={() => onNavigate('search', {}, { q: query || 'colleges offering psychology in Mumbai' })}>
            {t('Search live external sources|बाहरी स्रोत खोजें|बाह्य स्रोत शोधा')}
          </Button>
        }
      />
    </>
  );
}
