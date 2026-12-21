import React, { useState, useMemo, useEffect } from 'react';
import { pathwayLabel, getStreamRoute, careerMatchesStream } from '../data/careers/educationRoutes.js';
import { tr, streams } from '../data.js';
import {
  ALL_CAREERS,
  CAREER_FAMILIES,
  SUBJECT_COMBOS,
  getInterdisciplinaryCareers
} from '../data/careers/index.js';
import { INTEREST_CATEGORIES, matchesInterestCategory } from '../data/catalog.js';
import { subjects as SUBJECT_LIST } from '../enhancements.js';
import { PageHeader, Notice, Button, SaveButton } from '../components/ui.jsx';
import { DomainIconSvg } from '../components/Illustrations.jsx';

export default function ExplorePage({
  lang,
  initialInterest = "all",
  exploreTabs,
  filter,
  setFilter,
  domainFilter,
  setDomainFilter,
  isSaved,
  onToggleSave,
  onOpenCareer,
  onNavigate
}) {
  const t = (s) => tr(s, lang);
  const [search, setSearch] = useState('');
  const [familyFilter, setFamilyFilter] = useState('all');
  const [interestFilter, setInterestFilter] = useState(initialInterest);
  const interestCategory = INTEREST_CATEGORIES.find(c => c.id === interestFilter);
  const [statusFilter, setStatusFilter] = useState('all');
  const [onlyRegulated, setOnlyRegulated] = useState(false);
  const [comboSubjects, setComboSubjects] = useState([]);
  const [limit, setLimit] = useState(24);
  useEffect(() => { setLimit(24); }, [filter, domainFilter, familyFilter, interestFilter, statusFilter, onlyRegulated, comboSubjects, search]);

  const comboMatches = useMemo(
    () => (comboSubjects.length ? getInterdisciplinaryCareers(comboSubjects) : []),
    [comboSubjects]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return ALL_CAREERS.filter((c) => {
      if (!matchesInterestCategory(c, interestFilter)) return false;
      if (!careerMatchesStream(c, filter)) return false;
      if (domainFilter !== 'all' && c.domain !== domainFilter) return false;
      if (familyFilter !== 'all' && c.family !== familyFilter) return false;
      if (statusFilter !== 'all' && c.status !== statusFilter) return false;
      if (onlyRegulated && !c.isRegulated) return false;
      if (comboSubjects.length && !comboSubjects.every((s) => c.subjects.includes(s))) return false;
      if (q) {
        const hay = [c.title, c.name, c.familyName, c.subcategory, c.industry, c.desc, c.skills.join(' '), c.synonyms.join(' '), c.ugDegrees.join(' ')].join(' ').toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [filter, domainFilter, familyFilter, interestFilter, statusFilter, onlyRegulated, comboSubjects, search]);

  const toggleComboSub = (id) => {
    setComboSubjects((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
    setLimit(24);
  };

  const resetAllFilters = () => {
    setSearch('');
    setFilter('all');
    setDomainFilter('all');
    setFamilyFilter('all');
    setInterestFilter('all');
    setStatusFilter('all');
    setOnlyRegulated(false);
    setComboSubjects([]);
    setLimit(24);
  };

  return (
    <>
      <PageHeader
        lang={lang}
        theme="explore"
        eyebrow={`${CAREER_FAMILIES.length} career families · A–P`}
        title={interestCategory?.label || "Explore careers|करियर खोजें|करिअर शोधा"}
        desc={`${ALL_CAREERS.length} specific professions across ${CAREER_FAMILIES.length} career families — traditional, specialized, and emerging.`}
      />
      {exploreTabs}

      {/* Interdisciplinary Subject-Combo Explorer */}
      <section className="panel combo-panel">
        <div className="match-head">
          <div>
            <h2>{t('Interdisciplinary discovery|बहु-विषयक करियर खोज|बहु-विद्याशाखीय शोध')}</h2>
            <p>{t('Combine 2+ subjects to uncover careers you might not have heard of.|दो या अधिक विषय चुनकर अनजाने करियर खोजें।|दोन किंवा अधिक विषय निवडून वेगळी करिअर शोधा.')}</p>
          </div>
          {comboSubjects.length > 0 && (
            <button type="button" className="text-button" onClick={() => setComboSubjects([])}>
              {t('Clear subjects|विषय हटाएँ|विषय काढा')}
            </button>
          )}
        </div>
        <div className="pills">
          {SUBJECT_COMBOS.map((cb) => (
            <button
              type="button"
              key={cb.id}
              className={cb.subjects.every((s) => comboSubjects.includes(s)) && comboSubjects.length === cb.subjects.length ? 'selected' : ''}
              onClick={() => {
                setComboSubjects(cb.subjects);
                setFamilyFilter('all');
    setInterestFilter('all');
                setDomainFilter('all');
                setLimit(24);
              }}
            >
              {cb.label}
            </button>
          ))}
        </div>
        <div className="pills">
          {SUBJECT_LIST.map(([id, label]) => (
            <button type="button" key={id} className={comboSubjects.includes(id) ? 'selected' : ''} onClick={() => toggleComboSub(id)}>
              {comboSubjects.includes(id) ? '✓ ' : '+ '}
              {t(label)}
            </button>
          ))}
        </div>
        {comboSubjects.length >= 2 && (
          <small>
            <strong>{comboMatches.length}</strong> interdisciplinary career{comboMatches.length === 1 ? '' : 's'} combine{' '}
            {comboSubjects.map((s) => t(SUBJECT_LIST.find((x) => x[0] === s)?.[1] || s)).join(' + ')}.
          </small>
        )}
      </section>

      {/* Search & Facet Filters */}
      <div className="search-box">
        <span aria-hidden="true">⌕</span>
        <input
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setLimit(24);
          }}
          placeholder={t('Filter by role, skill, industry, degree…|करियर, कौशल, उद्योग या डिग्री खोजें…|भूमिका, कौशल्य, उद्योग किंवा पदवी शोधा…')}
          aria-label={t('Filter careers|करियर फ़िल्टर करें|करिअर फिल्टर करा')}
        />
        {search && (
          <button type="button" className="text-button" onClick={() => setSearch('')}>
            {t('Clear|हटाएँ|पुसा')}
          </button>
        )}
      </div>

      {/* 15 Career Families Strip */}
      <div className="family-pills" aria-label="Career families">
        <button
          type="button"
          className={'family-pill' + (familyFilter === 'all' && interestFilter === 'all' ? ' selected' : '')}
          onClick={() => {
            setFamilyFilter('all');
    setInterestFilter('all');
            setDomainFilter('all');
            setLimit(24);
          }}
        >
          All families ({ALL_CAREERS.length})
        </button>
        {CAREER_FAMILIES.map((fam) => {
          const count = ALL_CAREERS.filter((c) => c.family === fam.id).length;
          return (
            <button
              type="button"
              key={fam.id}
              className={'family-pill' + ((familyFilter === fam.id || (interestCategory?.families.length === 1 && interestCategory.families[0] === fam.id)) ? ' selected' : '')}
              onClick={() => {
                setFamilyFilter(fam.id);
                setInterestFilter('all');
                setDomainFilter('all');
                setLimit(24);
              }}
            >
              <span>{fam.code}.</span> {fam.name} <small>({count})</small>
            </button>
          );
        })}
      </div>

      <div className="filter-bar">
        <div className="pills">
          {[['all', 'All pathways'], ...streams.map((s) => [s.id, s.name])].map(([id, n]) => (
            <button type="button" key={id} className={filter === id ? 'selected' : ''} onClick={() => { setFilter(id); setLimit(24); }}>
              {t(n)}
            </button>
          ))}
        </div>
        <div className="pills">
          {[['all', 'All roles'], ['established', 'Established'], ['emerging', 'Emerging']].map(([id, lbl]) => (
            <button type="button" key={id} className={statusFilter === id ? 'selected' : ''} onClick={() => { setStatusFilter(id); setLimit(24); }}>
              {lbl}
            </button>
          ))}
          <button type="button" className={onlyRegulated ? 'selected' : ''} onClick={() => setOnlyRegulated((v) => !v)}>
            Regulated / Licensed
          </button>
        </div>
      </div>

      <div className="section-heading">
        <p>
          Showing <strong>{Math.min(limit, filtered.length)}</strong> of <strong>{filtered.length}</strong> specific careers
        </p>
        {(search || interestFilter !== 'all' || filter !== 'all' || domainFilter !== 'all' || familyFilter !== 'all' || statusFilter !== 'all' || onlyRegulated || comboSubjects.length > 0) && (
          <button type="button" className="text-button" onClick={resetAllFilters}>
            Reset filters
          </button>
        )}
      </div>

      <div className="career-grid">
        {filtered.slice(0, limit).map((c) => (
          <article className={`career-card dom-${c.domain}`} key={c.id}>
            <div className="card-top">
              <div className={'domain-icon ' + c.domain} aria-hidden="true">
                <DomainIconSvg id={c.family || c.domain} size={22} />
              </div>
              <SaveButton saved={isSaved('career', c.id)} onToggle={() => onToggleSave('career', c.id)} lang={lang} />
            </div>
            <div className="result-badges">
              <span className="badge">{c.familyCode} · {c.subcategory}</span>
              {c.status === 'emerging' && <span className="badge info">Emerging</span>}
              {c.isRegulated && <span className="badge warning">Licensed</span>}
            </div>
            <h3>{t(c.name)}</h3>
            <p>{t(c.desc)}</p>
            <div className="course-label">{filter === 'all' ? 'Example route: ' : ''}{pathwayLabel(c,filter)}</div>
            {getStreamRoute(c,filter) && <small className="muted">{getStreamRoute(c,filter).kind + ' — check eligibility'}</small>}
            <button type="button" className="text-button" onClick={() => onOpenCareer(c, filter)}>
              {t('View profile & pathway|प्रोफाइल और रास्ता देखें|प्रोफाइल व मार्ग पहा')} →
            </button>
          </article>
        ))}
      </div>

      {filtered.length > limit && (
        <Button variant="secondary" onClick={() => setLimit((n) => n + 24)}>
          Show more careers ({filtered.length - limit} remaining)
        </Button>
      )}

      {!filtered.length && (
        <div className="panel empty">
          <h3>{t('No matching careers in curated list|कोई सीधा करियर नहीं मिला|थेट जुळणारे करिअर नाही')}</h3>
          <p>{t('Try fewer filters or search live external web sources in Discovery Search.|कम फ़िल्टर लगाएँ या खोज इंजन में बाहरी स्रोत देखें।|कमी फिल्टर वापरा किंवा शोध इंजिनमध्ये बाह्य स्रोत पहा.')}</p>
          <div className="hero-actions">
            <Button variant="secondary" onClick={resetAllFilters}>Reset filters</Button>
            <Button arrow onClick={() => onNavigate('search', {}, search ? { q: search } : {})}>Open Discovery Search</Button>
          </div>
        </div>
      )}

      <Notice>
        {t(
          'Seed career profiles are tagged needs_review pending counsellor validation against NCS / O*NET and Indian regulatory bodies. Salary ranges and employment forecasts are intentionally omitted until verified.|करियर प्रोफाइल काउंसलर समीक्षा हेतु चिह्नित हैं। सत्यापित डेटा के बिना वेतन या रोजगार अनुमान नहीं दिखाए जाते।|करिअर प्रोफाइल समुपदेशक आढाव्यासाठी चिन्हांकित आहेत. सत्यापित डेटाशिवाय वेतन अंदाज दाखवले जात नाहीत.'
        )}
      </Notice>
    </>
  );
}
