import React, { useState } from 'react';
import { tr } from '../data.js';
import { PageBanner, SectionHeading, Button, Notice } from '../components/ui.jsx';
import {
  UPSC_OVERVIEW,
  UPSC_ELIGIBILITY,
  UPSC_ELIGIBILITY_DETAILS,
  UPSC_EXAM_STAGES,
  UPSC_SUBJECT_DETAILS,
  UPSC_OPTIONAL_SUBJECTS,
  UPSC_SERVICES,
  UPSC_OTHER_SERVICES,
  UPSC_ROADMAP,
  UPSC_SKILLS,
  UPSC_SCENARIOS,
  UPSC_RESOURCES,
  UPSC_FAQS,
  UPSC_INTEREST_QUESTIONS,
  evaluateCivilServicesInterest
} from '../data/upscGuide.js';

export default function UPSCPage({ lang, onNavigate }) {
  const t = (s) => tr(s, lang);
  const [activeStage, setActiveStage] = useState('prelims');
  const [scenarioAnswers, setScenarioAnswers] = useState({});
  const [interestAnswers, setInterestAnswers] = useState({});
  const interestResult = evaluateCivilServicesInterest(interestAnswers);

  return (
    <>
      <PageBanner
        lang={lang}
        theme="explore"
        eyebrow="UPSC Civil Services Examination"
        title="Make a Difference. Lead. Serve the Nation."
        desc="Discover how India's civil servants run public services, solve community problems and help government decisions reach people."
      >
        <div className="hero-actions">
          <Button onClick={() => onNavigate('explore', {}, { q: 'UPSC' })}>Explore UPSC careers</Button>
          <a className="secondary" href="https://upsc.gov.in/" target="_blank" rel="noopener noreferrer">
            Official UPSC website ↗
          </a>
        </div>
      </PageBanner>

      <section className="panel upsc-overview">
        <SectionHeading lang={lang} title="What is UPSC?" desc={UPSC_OVERVIEW.fullForm} />
        <p>{UPSC_OVERVIEW.commissionRole}</p>
        <p><strong>Civil Services Examination:</strong> {UPSC_OVERVIEW.examSummary}</p>
        <p><strong>Who is a civil servant?</strong> A civil servant is a government officer who implements policies, manages public administration and works to make public services reach citizens.</p>
        <div className="upsc-value-grid">
          {UPSC_OVERVIEW.responsibilityAreas.map((area) => (
            <article className="upsc-mini-card" key={area.id}>
              <h3>{area.label}</h3>
              <p>{area.detail}</p>
            </article>
          ))}
        </div>
        <Notice>
          When a new government school is built, officers may coordinate departments, manage resources and help ensure that the project benefits students. Individual responsibilities vary by service and posting.
        </Notice>
      </section>

      <section>
        <SectionHeading lang={lang} title="One Examination. Multiple Career Paths." desc="Allocation depends on performance, preferences, vacancies, category rules and applicable UPSC allocation procedures." />
        <div className="upsc-service-grid">
          {UPSC_SERVICES.map((service) => (
            <article className="upsc-service-card" key={service.code}>
              <span className="upsc-code">{service.code}</span>
              <h3>{service.name}</h3>
              <span className="badge">{service.tag}</span>
              <p>{service.dayToDay}</p>
            </article>
          ))}
        </div>
        <div className="upsc-note-grid">
          {UPSC_OTHER_SERVICES.map(([name, detail]) => (
            <article className="panel upsc-other-service" key={name}>
              <h3>{name}</h3>
              <p>{detail}</p>
            </article>
          ))}
        </div>
        <small>Indian Foreign Service is a diplomatic service. It is different from the Indian Forest Service, which is not the IFS described above.</small>
      </section>

      <section>
        <SectionHeading lang={lang} title="Complete UPSC Eligibility Guide" desc="The 2026 framework is a reference only — verify the notification for your examination year." />
        <div className="table-scroll">
          <table>
            <thead><tr><th>Category</th><th>Age limit / relaxation</th><th>Standard attempts</th></tr></thead>
            <tbody>
              {UPSC_ELIGIBILITY.relaxations.map((row) => (
                <tr key={row.category}><td>{row.category}</td><td>{row.ageLimit}</td><td>{row.attempts}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="upsc-detail-grid">
          {UPSC_ELIGIBILITY_DETAILS.map((item) => (
            <article className="panel" key={item.title}>
              <h3>{item.title}</h3>
              <p>{item.detail}</p>
            </article>
          ))}
        </div>
        <Notice>{UPSC_ELIGIBILITY.officialNote}</Notice>
      </section>

      <section>
        <SectionHeading lang={lang} title="How the UPSC Examination Works" desc="Prelims → Mains → Personality Test → Final Merit and Service Allocation" />
        <div className="upsc-stage-tabs" role="tablist" aria-label="UPSC examination stages">
          {UPSC_EXAM_STAGES.map((stage, index) => (
            <button
              type="button"
              role="tab"
              aria-selected={activeStage === stage.id}
              className={activeStage === stage.id ? 'selected' : ''}
              key={stage.id}
              onClick={() => setActiveStage(stage.id)}
            >
              <span>{index + 1}</span>{stage.step}
            </button>
          ))}
        </div>
        {UPSC_EXAM_STAGES.map((stage) => (
          activeStage === stage.id && (
            <article className="panel upsc-stage-detail" key={stage.id}>
              <span className="badge">{stage.badge}</span>
              <h3>{stage.title}</h3>
              <p>{stage.summary}</p>
              {stage.papers && <ul className="clean-list">{stage.papers.map((paper) => <li key={paper}>{paper}</li>)}</ul>}
              {stage.id === 'prelims' && (
                <div className="upsc-stage-facts">
                  <span>GS I: 100 questions / 200 marks</span>
                  <span>CSAT II: 80 questions / 200 marks</span>
                  <span>Two hours per paper</span>
                  <span>Negative marking applies; marks are not in final merit.</span>
                </div>
              )}
              {stage.id === 'mains' && (
                <div className="upsc-stage-facts">
                  <span>Essay + GS I–IV + Optional I–II = merit papers</span>
                  <span>Mains merit papers: 1750 marks</span>
                  <span>Indian language + English: qualifying, not final-merit marks</span>
                </div>
              )}
              {stage.id === 'interview' && (
                <div className="upsc-stage-facts">
                  <span>Personality Test: 275 marks</span>
                  <span>Final merit total: 2025 marks (Mains 1750 + Interview 275)</span>
                </div>
              )}
            </article>
          )
        ))}
      </section>

      <section>
        <SectionHeading lang={lang} title="Subjects and Optional Subjects" />
        <div className="upsc-subject-grid">
          {UPSC_SUBJECT_DETAILS.map(([name, detail]) => (
            <article className="upsc-subject-card" key={name}>
              <h3>{name}</h3><p>{detail}</p>
            </article>
          ))}
        </div>
        <div className="panel">
          <h3>How optional subjects work</h3>
          <p>A candidate chooses one optional subject and writes two Mains papers on it. The optional is separate from the school stream. These are examples, not recommendations:</p>
          <div className="pills">{UPSC_OPTIONAL_SUBJECTS.map((subject) => <button type="button" key={subject} disabled>{subject}</button>)}</div>
        </div>
      </section>

      <section>
        <SectionHeading lang={lang} title="Your Journey to Civil Services Starts With Your Education." />
        <div className="upsc-roadmap">
          {UPSC_ROADMAP.map((item, index) => (
            <article className="upsc-roadmap-step" key={item.id}>
              <span>{index + 1}</span>
              <div><small>{item.stage}</small><h3>{item.title}</h3><ul className="clean-list">{item.points.map((point) => <li key={point}>{point}</li>)}</ul></div>
            </article>
          ))}
        </div>
        <Notice>You do not need to study for UPSC every day from Grade 7. Build knowledge, curiosity and useful skills first. Serious examination preparation can come later.</Notice>
      </section>

      <section>
        <SectionHeading lang={lang} title="Skills for Public Service" />
        <div className="upsc-skill-grid">
          {UPSC_SKILLS.map(([name, example]) => (
            <article className="upsc-mini-card" key={name}><h3>{name}</h3><p>{example}</p></article>
          ))}
        </div>
      </section>

      <section>
        <SectionHeading lang={lang} title="What Would You Do?" desc="These are age-appropriate public-administration exercises, not exact UPSC interview questions." />
        <div className="upsc-scenarios">
          {UPSC_SCENARIOS.map((scenario) => (
            <article className="panel" key={scenario.id}>
              <h3>{scenario.prompt}</h3>
              <div className="choices">
                {scenario.options.map(([id, label]) => (
                  <button
                    type="button"
                    key={id}
                    className={'choice' + (scenarioAnswers[scenario.id] === id ? ' chosen' : '')}
                    onClick={() => setScenarioAnswers((prev) => ({ ...prev, [scenario.id]: id }))}
                  >
                    <span className="radio-circle" aria-hidden="true" /> {label}
                  </button>
                ))}
              </div>
              {scenarioAnswers[scenario.id] && (
                <p className="feedback">
                  {scenarioAnswers[scenario.id] === 'map' || scenarioAnswers[scenario.id] === 'needs' || scenarioAnswers[scenario.id] === 'barriers' || scenarioAnswers[scenario.id] === 'prevent' || scenarioAnswers[scenario.id] === 'coordinate'
                    ? 'A strong approach considers evidence, urgency, coordination and clear communication.'
                    : 'Pause to gather facts, understand affected people and coordinate the right responsibility before acting.'}
                </p>
              )}
            </article>
          ))}
        </div>
      </section>

      <section>
        <SectionHeading lang={lang} title="Career Lifestyle and Work Environment" />
        <div className="upsc-detail-grid">
          {[
            ['Office and field work', 'Responsibilities may include office meetings, field visits, department coordination and interaction with citizens.'],
            ['Transfers and postings', 'Services and postings differ; postings can involve different locations, languages and schedules.'],
            ['Responsibility', 'The role carries public accountability and demanding decisions, not only status or prestige.'],
            ['Compensation', 'Basic pay is only part of compensation. Allowances and benefits depend on pay level, service, rank, posting and applicable rules.']
          ].map(([title, detail]) => <article className="panel" key={title}><h3>{title}</h3><p>{detail}</p></article>)}
        </div>
        <Notice>Salary data is not shown as fixed figures here because compensation varies by posting and government rules. Basic pay, Dearness Allowance, House Rent Allowance, Transport Allowance and other benefits must be checked against the current official framework.</Notice>
      </section>

      <section>
        <SectionHeading lang={lang} title="Preparation Resources" desc="Beginner resources are designed for understanding; the later resources support serious preparation." />
        <div className="upsc-resource-grid">
          {UPSC_RESOURCES.map((resource) => (
            <a className="upsc-resource-card" href={resource.url} target="_blank" rel="noopener noreferrer" key={resource.name}>
              <h3>{resource.name} ↗</h3><p>{resource.desc}</p>
            </a>
          ))}
        </div>
      </section>

      <section>
        <SectionHeading lang={lang} title="Frequently Asked Questions" />
        <div className="upsc-faq">
          {UPSC_FAQS.map(([question, answer]) => (
            <details key={question}><summary>{question}</summary><p>{answer}</p></details>
          ))}
        </div>
      </section>

      <section>
        <SectionHeading lang={lang} title="Could Civil Services Interest You?" desc="A friendly exploration activity, not a psychological assessment or prediction of exam success." />
        <div className="upsc-interest-grid">
          {UPSC_INTEREST_QUESTIONS.map((question) => (
            <button
              type="button"
              className={'choice upsc-interest-choice' + (interestAnswers[question.id] ? ' chosen' : '')}
              key={question.id}
              aria-pressed={Boolean(interestAnswers[question.id])}
              onClick={() => setInterestAnswers((prev) => ({ ...prev, [question.id]: !prev[question.id] }))}
            >
              <span className="radio-circle" aria-hidden="true" /> {question.prompt}
            </button>
          ))}
        </div>
        <article className="panel result-panel">
          <h3>{interestResult.headline}</h3>
          <p>{interestResult.message}</p>
          {interestResult.highlightedAspects.length > 0 && (
            <div className="pills">{interestResult.highlightedAspects.map((aspect) => <button type="button" key={aspect} disabled>{aspect}</button>)}</div>
          )}
        </article>
      </section>
    </>
  );
}
