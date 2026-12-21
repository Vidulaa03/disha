import React, { useState, useEffect, useRef } from 'react';
import { ALL_CAREERS } from '../data/careers/index.js';
import { tr, streams } from '../data.js';
import { searchGrouped, SEARCH_TYPES } from '../engine/search.js';
import { getAutocompleteSuggestions } from '../engine/queryIntent.js';
import { PageHeader, EmptyState, Notice, Button } from '../components/ui.jsx';

const POPULAR_QUERIES = [
  'AI product manager',
  'Computational biologist',
  'Cybersecurity analyst',
  'Careers combining biology and mathematics',
  'What can I do after commerce',
  'Scholarships for low-income families',
  'UX researcher',
  'Climate risk analyst',
  'Robotics engineer',
  'Sports data analyst'
];

export default function SearchPage({
  lang,
  query,
  setQuery,
  profile,
  recentSearches,
  onSaveRecent,
  onClearRecent,
  openResult
}) {
  const t = (s) => tr(s, lang);
  const [debounced, setDebounced] = useState(query);
  const [showAuto, setShowAuto] = useState(false);
  const [kind, setKind] = useState('all');
  const [pathway, setPathway] = useState('all');
  const [scope, setScope] = useState('all');
  const [visibleCap, setVisibleCap] = useState(18);

  const externalRequest = useRef(0);
  // External live discovery state
  const [extState, setExtState] = useState({ status: 'idle', items: [], provider: null, retrievedAt: null, webConfigured: false });

  useEffect(() => {
    externalRequest.current++;
    setExtState({ status: 'idle', items: [], provider: null, retrievedAt: null, webConfigured: false });
    const id = setTimeout(() => {
      setDebounced(query);
      setVisibleCap(18);
    }, 150);
    return () => clearTimeout(id);
  }, [query]);

  useEffect(() => {
    if (debounced.trim().length >= 3) onSaveRecent(debounced.trim());
  }, [debounced]);

  const fetchExternal = async (qStr) => {
    const clean = String(qStr || '').trim();
    if (clean.length < 2) return;
    const request = ++externalRequest.current;
    setExtState((prev) => ({ ...prev, items: [], status: 'loading' }));
    try {
      const res = await fetch('./api/discover?q=' + encodeURIComponent(clean), { cache: 'no-store' });
      if (!res.ok) throw new Error('Discovery unavailable');
      const data = await res.json();
      if (request !== externalRequest.current) return;
      setExtState({
        status: Array.isArray(data.items) && data.items.length ? 'ready' : 'empty',
        items: Array.isArray(data.items) ? data.items : [],
        provider: data.provider,
        webConfigured: Boolean(data.webConfigured),
        retrievedAt: data.retrievedAt
      });
    } catch {
      if (request !== externalRequest.current) return;
      setExtState({ status: 'error', items: [], provider: null, retrievedAt: null, webConfigured: false });
    }
  };

  useEffect(() => {
    const qStr = debounced.trim();
    if (qStr.length < 2) {
      setExtState({ status: 'idle', items: [], provider: null, retrievedAt: null, webConfigured: false });
      return;
    }
    const timer = setTimeout(() => fetchExternal(qStr), 420);
    return () => { clearTimeout(timer); externalRequest.current++; };
  }, [debounced]);

  const suggestions = getAutocompleteSuggestions(query, 6);
  const { intent, results, groups, related } = searchGrouped(debounced, lang, { type: kind, pathway, scope }, profile);
  const allGrouped = searchGrouped(debounced, lang, {}, profile).groups;
  const availableTypes = Object.entries(SEARCH_TYPES).filter(([id]) => (allGrouped[id] || []).length > 0);

  useEffect(() => { setVisibleCap(18); }, [kind,pathway,scope]);
  useEffect(() => { if (kind !== 'all' && !availableTypes.some(([id])=>id===kind)) { setKind('all'); setPathway('all'); setScope('all'); } }, [debounced,kind]);

  const runQuick = (term) => {
    setQuery(term);
    setDebounced(term);
    setShowAuto(false);
    setKind('all');
    setPathway('all');
    setScope('all');
    setVisibleCap(18);
    onSaveRecent(term);
  };

  const locale = { en: 'en-IN', hi: 'hi-IN', mr: 'mr-IN' }[lang];
  const groupEntries = Object.entries(groups).filter(([, list]) => list.length > 0);

  return (
    <>
      <PageHeader
        lang={lang}
        theme="search"
        eyebrow="Hybrid discovery engine|हाइब्रिड खोज इंजन|हायब्रिड शोध इंजिन"
        title="Discovery search|खोज इंजन|शोध इंजिन"
        desc={`Search ${ALL_CAREERS.length} specific careers, courses, scholarships, exams, skills, and live external sources — try natural-language questions too.`}
      />

      <div className="search-wrap">
        <div className="search-box global-large">
          <span aria-hidden="true">⌕</span>
          <input
            value={query}
            onFocus={() => setShowAuto(true)}
            onBlur={() => setTimeout(() => setShowAuto(false), 180)}
            onChange={(e) => {
              setQuery(e.target.value);
              setShowAuto(true);
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                setShowAuto(false);
                setDebounced(query);
                if (query === debounced && extState.status !== 'loading') fetchExternal(query);
              }
            }}
            placeholder={t(
              'Ask anything: “AI product manager”, “biology and maths”, “scholarships for low income”…|कुछ भी खोजें: “AI product manager”, “biology and maths”, “scholarship”…|काहीही शोधा: “AI product manager”, “biology and maths”, “scholarship”…'
            )}
            aria-label={t('Search all content|सभी सामग्री खोजें|सर्व सामग्री शोधा')}
            autoFocus
          />
          {query && (
            <button
              type="button"
              className="text-button"
              onClick={() => {
                setQuery('');
                setDebounced('');
                setKind('all');
                setPathway('all');
                setScope('all');
                setShowAuto(false);
              }}
            >
              {t('Clear|हटाएँ|पुसा')}
            </button>
          )}
        </div>

        {showAuto && suggestions.length > 0 && (
          <ul className="auto-dropdown" role="listbox" aria-label="Search suggestions">
            {suggestions.map((s) => (
              <li key={s.type + '-' + s.label}>
                <button type="button" onMouseDown={e=>e.preventDefault()} onClick={() => runQuick(s.label)}>
                  <span>{s.label}</span>
                  <small>{s.hint}</small>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      {!debounced.trim() ? (
        <>
          <div className="panel">
            <h2>{t('Try exploring|यह खोजकर देखें|हे शोधून पहा')}</h2>
            <div className="pills">
              {POPULAR_QUERIES.map((s) => (
                <button type="button" key={s} onClick={() => runQuick(s)}>
                  {s}
                </button>
              ))}
            </div>
          </div>

          {recentSearches.length > 0 && (
            <div className="panel">
              <div className="match-head">
                <h2>{t('Recent searches (this device)|हाल की खोजें|अलीकडील शोध')}</h2>
                <button type="button" className="text-button" onClick={onClearRecent}>
                  {t('Clear history|इतिहास हटाएँ|इतिहास पुसा')}
                </button>
              </div>
              <div className="pills">
                {recentSearches.map((s) => (
                  <button type="button" key={s} onClick={() => runQuick(s)}>
                    {s}
                  </button>
                ))}
              </div>
            </div>
          )}
        </>
      ) : (
        <>
          {intent.intentLabel && (
            <div className="news-status" role="status">
              <strong>{t('Query understanding|खोज समझ|शोध समज')}:</strong> {intent.intentLabel}
            </div>
          )}

          {availableTypes.length > 0 && (
            <div className="pills">
              {[['all', 'All|सभी|सर्व'], ...availableTypes].map(([id, n]) => (
                <button
                  type="button"
                  className={kind === id ? 'selected' : ''}
                  key={id}
                  onClick={() => {
                    setKind(id);
                    setPathway('all');
                    setScope('all');
                  }}
                >
                  {t(n)} {id === 'all' ? Object.values(allGrouped).reduce((a, b) => a + b.length, 0) : (allGrouped[id] || []).length}
                </button>
              ))}
            </div>
          )}

          {(kind === 'career' || kind === 'course') && (
            <div className="pills">
              {[['all', 'All pathways|सभी रास्ते|सर्व मार्ग'], ...streams.map((s) => [s.id, s.name])].map(([id, lbl]) => (
                <button type="button" key={id} className={pathway === id ? 'selected' : ''} onClick={() => setPathway(id)}>
                  {t(lbl)}
                </button>
              ))}
            </div>
          )}

          {kind === 'scholarship' && (
            <div className="pills">
              {[['all', 'All'], ['maharashtra', 'Maharashtra'], ['national', 'National'], ['technical', 'Technical']].map(([id, lbl]) => (
                <button type="button" key={id} className={scope === id ? 'selected' : ''} onClick={() => setScope(id)}>
                  {lbl}
                </button>
              ))}
            </div>
          )}

          {/* Layer 1: Grouped Internal Curated Results */}
          {groupEntries.map(([groupType, items]) => {
            const shownItems = kind === 'all' ? items.slice(0, groupType === 'career' ? 8 : 4) : items.slice(0, visibleCap);
            return (
              <section key={groupType} className="search-group">
                <div className="section-heading">
                  <h2>
                    {t(SEARCH_TYPES[groupType] || groupType)} <small>({items.length})</small>
                  </h2>
                  {kind === 'all' && items.length > shownItems.length && (
                    <button type="button" className="text-button" onClick={() => setKind(groupType)}>
                      {t('View all|सभी देखें|सर्व पहा')} ({items.length}) →
                    </button>
                  )}
                </div>
                <div className="search-results">
                  {shownItems.map((r) => (
                    <button
                      type="button"
                      key={r.type + '-' + r.id}
                      className="search-result rich-result"
                      onClick={() => openResult(r)}
                    >
                      <div className="search-result-icon" aria-hidden="true">
                        {({ career: '✦', pathway: '↗', course: '▤', scholarship: '₹', exam: '✓', skill: '⌘', resource: '★', news: '◉', tool: '✧' }[r.type] || '✧')}
                      </div>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div className="result-badges">
                          <span className="badge">{t(SEARCH_TYPES[r.type])}</span>
                          {r.meta?.status === 'emerging' && <span className="badge info">Emerging</span>}
                          {r.meta?.isRegulated && <span className="badge warning">Regulated / Licensed</span>}
                          <small>{r.meta?.sourceLabel || 'Disha Curated'}</small>
                        </div>
                        <h3>{t(r.title)}</h3>
                        <p>{t(r.desc)}</p>
                        {r.type === 'career' && r.meta?.skills?.length > 0 && (
                          <div className="result-meta-line">
                            <span><strong>{r.meta.industry}</strong></span>
                            <span>· {r.meta.ugDegree}</span>
                            <span>· {r.meta.skills.join(', ')}</span>
                          </div>
                        )}
                      </div>
                      <span aria-hidden="true">→</span>
                    </button>
                  ))}
                </div>
                {kind !== 'all' && items.length > visibleCap && (
                  <Button variant="secondary" onClick={() => setVisibleCap((v) => v + 18)}>
                    {t('Load more results|और परिणाम देखें|अधिक निकाल पहा')} ({items.length - visibleCap})
                  </Button>
                )}
              </section>
            );
          })}

          {!results.length && extState.status !== 'loading' && extState.items.length === 0 && (
            <EmptyState
              lang={lang}
              icon="⌕"
              title="No curated Disha match yet|दिशा डेटा में अभी कोई सीधा परिणाम नहीं|दिशा यादीत थेट निकाल नाही"
              desc="Try searching wider external sources below, checking spelling, or using a shorter term.|बाहरी स्रोत खोजें या छोटा शब्द आज़माएँ।|बाह्य स्रोत शोधा किंवा लहान शब्द वापरा."
              action={
                <Button variant="secondary" onClick={() => fetchExternal(debounced)}>
                  ↻ {t('Search external sources|बाहरी स्रोत खोजें|बाह्य स्रोत शोधा')}
                </Button>
              }
            />
          )}

          {/* Layer 2: External Discovery Results */}
          <section className="search-group">
            <div className="section-heading">
              <div>
                <h2>{t('External web & reference discovery|बाहरी वेब और संदर्भ खोज|बाह्य वेब व संदर्भ शोध')}</h2>
                <p>
                  {extState.status === 'loading'
                    ? t('Searching public sources…|सार्वजनिक स्रोत खोजे जा रहे हैं…|सार्वजनिक स्रोत शोधत आहोत…')
                    : extState.status === 'ready'
                    ? `${extState.webConfigured ? 'Web search API + Public sources' : 'Public encyclopedia & live news (add Tavily/Serper/Brave key for full web search)'}${extState.retrievedAt ? ' · Retrieved ' + new Date(extState.retrievedAt).toLocaleString(locale) : ''}`
                    : extState.status === 'error'
                    ? t('Live external discovery is unavailable offline or on this host.|बाहरी खोज ऑफ़लाइन या इस होस्ट पर उपलब्ध नहीं।|बाह्य शोध ऑफलाइन किंवा या होस्टवर उपलब्ध नाही.')
                    : t('Results from external websites appear separately from Disha-curated profiles.|बाहरी परिणाम दिशा की सामग्री से अलग दिखाए जाते हैं।|बाह्य निकाल दिशाच्या माहितीपेक्षा वेगळे दाखवले जातात.')}
                </p>
              </div>
              <button type="button" className="secondary" onClick={() => fetchExternal(debounced)} disabled={extState.status === 'loading'}>
                ↻ {t('Refresh|ताज़ा करें|ताजे करा')}
              </button>
            </div>

            {extState.items.length > 0 && (
              <div className="search-results">
                {extState.items.map((item, i) => (
                  <article className="search-result external-result" key={item.url + i}>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div className="result-badges">
                        <span className={'badge ' + (item.credibility === 'official' ? 'success' : item.credibility === 'news' ? 'info' : '')}>
                          {item.credibility === 'official'
                            ? 'Official source'
                            : item.credibility === 'encyclopedia'
                            ? 'Encyclopedia'
                            : item.credibility === 'news'
                            ? 'News'
                            : 'External web'}
                        </span>
                        <small>{item.source}</small>
                        {item.publishedAt && <small>· {new Date(item.publishedAt).toLocaleDateString(locale, { day: 'numeric', month: 'short', year: 'numeric' })}</small>}
                      </div>
                      <h3>
                        <a href={item.url} target="_blank" rel="noopener noreferrer">
                          {item.title} ↗
                        </a>
                      </h3>
                      <p>{item.snippet}</p>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>

          {related.length > 0 && (
            <div className="panel">
              <h3>{t('Related searches|संबंधित खोजें|संबंधित शोध')}</h3>
              <div className="pills">
                {related.map((s) => (
                  <button type="button" key={s} onClick={() => runQuick(s)}>
                    ⌕ {s}
                  </button>
                ))}
              </div>
            </div>
          )}

          <Notice>
            {t(
              'External snippets are NOT verified Disha guidance. Always verify admissions, eligibility, scholarships, and deadlines on official portals.|बाहरी परिणाम दिशा द्वारा सत्यापित नहीं हैं। प्रवेश, पात्रता और तिथियाँ आधिकारिक पोर्टल पर ही जाँचें।|बाह्य निकाल दिशाने सत्यापित केलेले नाहीत. प्रवेश, पात्रता व तारखा अधिकृत पोर्टलवरच तपासा.'
            )}
          </Notice>
        </>
      )}
    </>
  );
}
