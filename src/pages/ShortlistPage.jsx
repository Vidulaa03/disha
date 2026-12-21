import React, { useState } from 'react';
import { tr, streams } from '../data.js';
import { ALL_CAREERS } from '../data/careers/index.js';
import { COURSES, SCHOLARSHIPS_RICH, EXAMS_RICH, SKILLS_RICH } from '../data/catalog.js';
import { PageHeader, Button, EmptyState, CareerCard, Notice, SaveButton } from '../components/ui.jsx';

export default function ShortlistPage({ lang, shortlist, onToggleSave, onNavigate }) {
  const t = (s) => tr(s, lang);
  const [tab, setTab] = useState('career');
  const [compare, setCompare] = useState(false);

  const savedCareers = ALL_CAREERS.filter((c) => shortlist.career.includes(c.id));
  const savedCourses = COURSES.filter((c) => shortlist.course.includes(c.id));
  const savedScholarships = SCHOLARSHIPS_RICH.filter((s) => shortlist.scholarship.includes(s.id));
  const savedExams = EXAMS_RICH.filter((e) => shortlist.exam.includes(e.id));
  const savedSkills = SKILLS_RICH.filter((sk) => shortlist.skill.includes(sk.id));

  const counts = {
    career: savedCareers.length,
    course: savedCourses.length,
    scholarship: savedScholarships.length,
    exam: savedExams.length,
    skill: savedSkills.length
  };
  const totalSaved = Object.values(counts).reduce((a, b) => a + b, 0);

  return (
    <>
      <PageHeader
        lang={lang}
        theme="shortlist"
        eyebrow="Saved favourites|सहेजे गए विकल्प|जतन केलेले पर्याय"
        title="My shortlist|मेरी पसंदीदा सूची|माझी निवडलेली यादी"
        desc="Save careers, courses, scholarships, exams, and skills to compare at your own pace.|अपनी गति से तुलना करने के लिए करियर, कोर्स, छात्रवृत्ति, परीक्षाएँ और कौशल सहेजें।|आपल्या गतीने तुलना करण्यासाठी करिअर, अभ्यासक्रम, शिष्यवृत्ती, परीक्षा व कौशल्ये जतन करा."
      />

      {totalSaved === 0 ? (
        <EmptyState
          lang={lang}
          icon="♡"
          title="Your shortlist is empty|आपकी पसंद सूची खाली है|तुमची निवड यादी रिकामी आहे"
          desc="Tap the heart on any career, course, scholarship, exam, or skill to save it here.|यहाँ सहेजने के लिए किसी भी आइटम पर दिल दबाएँ।|येथे जतन करण्यासाठी कोणत्याही घटकावरील हृदय दाबा."
          action={
            <Button arrow onClick={() => onNavigate('explore')}>
              {t('Explore careers|करियर खोजें|करिअर शोधा')}
            </Button>
          }
        />
      ) : (
        <>
          <div className="pills" role="tablist">
            {[
              ['career', 'Careers|करियर|करिअर'],
              ['course', 'Courses|कोर्स|अभ्यासक्रम'],
              ['scholarship', 'Scholarships|छात्रवृत्ति|शिष्यवृत्ती'],
              ['exam', 'Exams|परीक्षाएँ|परीक्षा'],
              ['skill', 'Skills|कौशल|कौशल्ये']
            ].map(([id, lbl]) => (
              <button
                type="button"
                role="tab"
                aria-selected={tab === id}
                key={id}
                className={tab === id ? 'selected' : ''}
                onClick={() => setTab(id)}
              >
                {t(lbl)} ({counts[id]})
              </button>
            ))}
          </div>

          {tab === 'career' && savedCareers.length > 0 && (
            <>
              <div className="action-row">
                <Button variant="secondary" onClick={() => setCompare(!compare)}>
                  {t(compare ? 'Show cards|कार्ड देखें|कार्ड पहा' : 'Compare careers|करियर तुलना|करिअर तुलना')}
                </Button>
                <Button variant="secondary" arrow onClick={() => onNavigate('plan')}>
                  {t('Go to My journey|मेरी यात्रा पर जाएँ|माझ्या प्रवासावर जा')}
                </Button>
              </div>
              {compare ? (
                <div className="table-scroll">
                  <table>
                    <thead>
                      <tr>
                        <th>{t('Career|करियर|करिअर')}</th>
                        <th>{t('Pathways|रास्ते|मार्ग')}</th>
                        <th>{t('Course|कोर्स|अभ्यासक्रम')}</th>
                        <th>{t('Typical years*|सामान्य वर्ष*|साधारण वर्षे*')}</th>
                        <th>{t('Admission|प्रवेश|प्रवेश')}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {savedCareers.map((c) => (
                        <tr key={c.id}>
                          <td><strong>{t(c.name)}</strong></td>
                          <td>{c.streams.map((sid) => t(streams.find((s) => s.id === sid)?.name || sid)).join(', ')}</td>
                          <td>{c.ugDegrees?.join(" / ") || c.course}</td>
                          <td>{c.years}</td>
                          <td>{t(c.entry)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  <Notice>
                    {t('*Illustrative durations only; verify chosen course.|*अवधि उदाहरण है; कोर्स की पुष्टि करें।|*कालावधी उदाहरणार्थ आहे; अभ्यासक्रम तपासा.')}
                  </Notice>
                </div>
              ) : (
                <div className="career-grid">
                  {savedCareers.map((c) => (
                    <CareerCard
                      key={c.id}
                      career={c}
                      saved={true}
                      onToggleSave={() => onToggleSave('career', c.id)}
                      onOpen={(x) => onNavigate('detail', { id: x.id })}
                      lang={lang}
                    />
                  ))}
                </div>
              )}
            </>
          )}

          {tab === 'course' && (
            <div className="career-grid">
              {savedCourses.map((co) => (
                <article className="career-card" key={co.id}>
                  <div className="card-top">
                    <span className="badge">{co.level}</span>
                    <SaveButton saved={true} onToggle={() => onToggleSave('course', co.id)} lang={lang} />
                  </div>
                  <h3>{co.name}</h3>
                  <p>{co.durationNote}</p>
                  <button type="button" className="text-button" onClick={() => onNavigate('course-detail', { id: co.id })}>
                    {t('View course →|कोर्स देखें →|अभ्यासक्रम पहा →')}
                  </button>
                </article>
              ))}
            </div>
          )}

          {tab === 'scholarship' && (
            <div className="career-grid">
              {savedScholarships.map((s) => (
                <article className="career-card" key={s.id}>
                  <div className="card-top">
                    <span className="badge info">{s.scope}</span>
                    <SaveButton saved={true} onToggle={() => onToggleSave('scholarship', s.id)} lang={lang} />
                  </div>
                  <h3>{s.name}</h3>
                  <p>{t(s.desc)}</p>
                  <button type="button" className="text-button" onClick={() => onNavigate('scholarship-detail', { id: s.id })}>
                    {t('View details →|विवरण देखें →|तपशील पहा →')}
                  </button>
                </article>
              ))}
            </div>
          )}

          {tab === 'exam' && (
            <div className="career-grid">
              {savedExams.map((ex) => (
                <article className="career-card" key={ex.id}>
                  <div className="card-top">
                    <span className="badge">Exam</span>
                    <SaveButton saved={true} onToggle={() => onToggleSave('exam', ex.id)} lang={lang} />
                  </div>
                  <h3>{ex.name}</h3>
                  <p>{t(ex.desc)}</p>
                  <button type="button" className="text-button" onClick={() => onNavigate('exam-detail', { id: ex.id })}>
                    {t('View guide →|गाइड देखें →|मार्गदर्शक पहा →')}
                  </button>
                </article>
              ))}
            </div>
          )}

          {tab === 'skill' && (
            <div className="career-grid">
              {savedSkills.map((sk) => (
                <article className="career-card" key={sk.id}>
                  <div className="card-top">
                    <span className="badge">{sk.category}</span>
                    <SaveButton saved={true} onToggle={() => onToggleSave('skill', sk.id)} lang={lang} />
                  </div>
                  <h3>{t(sk.title)}</h3>
                  <p>{t(sk.desc)}</p>
                  <button type="button" className="text-button" onClick={() => onNavigate('skills')}>
                    {t('Open skills →|कौशल खोलें →|कौशल्ये उघडा →')}
                  </button>
                </article>
              ))}
            </div>
          )}

          {counts[tab] === 0 && (
            <p className="empty">{t('No items saved in this category yet.|इस श्रेणी में अभी कुछ सहेजा नहीं गया है।|या प्रकारात अजून काहीही जतन केले नाही.')}</p>
          )}

          <p className="muted">
            {t(
              'Guest shortlist is saved on this device only. Clearing browser data will remove it.|अतिथि सूची सिर्फ इस डिवाइस पर सहेजी गई है। ब्राउज़र डेटा हटाने पर यह मिट सकती है।|अतिथी यादी फक्त या उपकरणावर जतन केली आहे.'
            )}
          </p>
        </>
      )}
    </>
  );
}
