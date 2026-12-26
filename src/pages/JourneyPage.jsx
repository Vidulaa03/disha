import { careerRoadmapSteps, completedRoadmapSteps } from '../Discovery.jsx';
import React, { useState } from 'react';
import { tr, weeks } from '../data.js';
import { ALL_CAREERS } from '../data/careers/index.js';
import { PageHeader, Button, ProgressBar, SectionHeading } from '../components/ui.jsx';

export default function JourneyPage({
  lang,
  checks,
  setChecks,
  plan,
  setPlan,
  goals,
  onAddGoal,
  onToggleGoalDone,
  onDeleteGoal,
  roadProgress,
  onNavigate
}) {
  const t = (s) => tr(s, lang);
  const [newGoal, setNewGoal] = useState('');
  const [goalType, setGoalType] = useState('custom');

  const totalTasks = weeks.reduce((n, w) => n + w[1].length, 0);
  const progress = Math.min(100, Math.round((checks.length / totalTasks) * 100));

  const activeRoadmaps = ALL_CAREERS.filter((c) => (roadProgress[c.id] || []).length > 0);

  const handleSubmitGoal = (e) => {
    e.preventDefault();
    const cleaned = newGoal.trim();
    if (!cleaned) return;
    onAddGoal(cleaned, goalType, null);
    setNewGoal('');
  };

  return (
    <>
      <PageHeader
        lang={lang}
        theme="journey"
        eyebrow="Your personal roadmap|आपका व्यक्तिगत रोडमैप|तुमचा वैयक्तिक मार्ग"
        title="My journey|मेरी यात्रा|माझा प्रवास"
        desc="Your editable roadmap: track goals, active career steps, and the 30-day starter plan.|आपका व्यक्तिगत रोडमैप: लक्ष्य, सक्रिय करियर कदम और 30-दिन की योजना ट्रॅक करें।|तुमचा वैयक्तिक मार्ग: उद्दिष्टे, सक्रिय करिअर टप्पे आणि 30 दिवसांची योजना ट्रॅक करा."
      />

      <div className="panel plan-progress">
        <div>
          <h2>{t('Your 30-day starter progress|आपकी 30-दिन की प्रगति|तुमची 30 दिवसांची प्रगती')}</h2>
          <p>
            {checks.length}/{totalTasks} {t('tasks completed|कार्य पूरे|कामे पूर्ण')}
          </p>
        </div>
        <strong>{progress}%</strong>
        <ProgressBar value={progress} max={100} />
      </div>

      {/* Personal editable goals */}
      <section className="panel">
        <SectionHeading
          lang={lang}
          title="My goals & tracked items|मेरे लक्ष्य और ट्रैक की गई चीज़ें|माझी उद्दिष्टे व ट्रॅक केलेले घटक"
          desc="Add careers, exams, or custom steps you want to work toward.|करियर, परीक्षा या अपने खुद के लक्ष्य जोड़ें।|करिअर, परीक्षा किंवा तुमची स्वतःची उद्दिष्टे जोडा."
        />
        <form className="goal-form" onSubmit={handleSubmitGoal}>
          <input
            value={newGoal}
            onChange={(e) => setNewGoal(e.target.value)}
            maxLength={120}
            placeholder={t('e.g., Talk to science teacher about PCM|उदा. विज्ञान शिक्षक से PCM पर बात करें|उदा. विज्ञान शिक्षकांशी PCM बद्दल बोला')}
            aria-label={t('Add a new goal|नया लक्ष्य जोड़ें|नवीन उद्दिष्ट जोडा')}
          />
          <select value={goalType} onChange={(e) => setGoalType(e.target.value)} aria-label="Goal type">
            <option value="custom">{t('Goal|लक्ष्य|उद्दिष्ट')}</option>
            <option value="career">{t('Career|करियर|करिअर')}</option>
            <option value="exam">{t('Exam|परीक्षा|परीक्षा')}</option>
            <option value="scholarship">{t('Scholarship|छात्रवृत्ति|शिष्यवृत्ती')}</option>
          </select>
          <Button type="submit">{t('Add|जोड़ें|जोडा')}</Button>
        </form>

        {goals.length > 0 ? (
          <ul className="goal-list">
            {goals.map((g) => (
              <li key={g.id} className={'goal-item' + (g.done ? ' done' : '')}>
                <label className="task">
                  <input type="checkbox" checked={Boolean(g.done)} onChange={() => onToggleGoalDone(g.id)} />
                  <span>
                    <span className="badge">{g.type}</span> {g.title}
                  </span>
                </label>
                <div className="goal-actions">
                  {g.entityId && (g.type === 'career' || g.type === 'exam') && (
                    <button
                      type="button"
                      className="text-button"
                      onClick={() => onNavigate(g.type === 'career' ? 'detail' : 'exam-detail', { id: g.entityId })}
                    >
                      {t('Open|खोलें|उघडा')} →
                    </button>
                  )}
                  <button
                    type="button"
                    className="text-button"
                    aria-label={t('Delete goal|लक्ष्य हटाएँ|उद्दिष्ट काढा')}
                    onClick={() => onDeleteGoal(g.id)}
                  >
                    ✕
                  </button>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <p className="muted">
            {t('No personal goals added yet. You can add one above or directly from any career or exam page.|अभी कोई लक्ष्य नहीं जोड़ा गया। ऊपर से या किसी करियर/परीक्षा पेज से जोड़ें।|अजून कोणतेही उद्दिष्ट जोडले नाही. वरून किंवा करिअर/परीक्षा पानावरून जोडा.')}
          </p>
        )}
      </section>

      {/* Active Career Roadmaps */}
      {activeRoadmaps.length > 0 && (
        <section className="panel">
          <h2>{t('Active career roadmaps|सक्रिय करियर रोडमैप|सक्रिय करिअर मार्ग')}</h2>
          <div className="roadmap-grid">
            {activeRoadmaps.map((c) => {
              const total = careerRoadmapSteps(c).length;
              const count = completedRoadmapSteps(c, roadProgress[c.id]).length;
              return (
                <button
                  type="button"
                  key={c.id}
                  className="roadmap-card"
                  onClick={() => onNavigate('detail', { id: c.id })}
                >
                  <div>
                    <h3>{t(c.name)}</h3>
                    <div className="roadmap-mini">
                      <span>{count}/{total}</span>
                      <ProgressBar value={count} max={total} />
                    </div>
                  </div>
                  <span aria-hidden="true">→</span>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* Classic 4-week starter checklist preserved */}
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
                      setChecks((c) => (c.includes(id) ? c.filter((x) => x !== id) : [...c, id]))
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
              onChange={(e) => setPlan((p) => p.map((s, j) => (i === j ? e.target.value : s)))}
              maxLength={200}
            />
          </label>
        ))}
        <p className="muted">
          {t(
            'Saved on this device only. Clearing browser data removes guest progress.|सिर्फ इस डिवाइस पर सहेजा गया है। ब्राउज़र डेटा हटाने पर प्रगति मिट सकती है।|फक्त या उपकरणावर जतन केले आहे. ब्राउझर डेटा काढल्यास प्रगती जाऊ शकते.'
          )}
        </p>
        <Button variant="secondary" onClick={() => window.print()}>
          {t('Print / save as PDF|प्रिंट / PDF सहेजें|प्रिंट / PDF जतन करा')}
        </Button>
      </div>
    </>
  );
}
