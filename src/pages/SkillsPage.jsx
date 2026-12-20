import React, { useState } from 'react';
import { tr, careers } from '../data.js';
import { SKILLS_RICH } from '../data/catalog.js';
import { PageHeader, Notice, SaveButton } from '../components/ui.jsx';

const CATEGORIES = ['All', 'Digital', 'Analytical', 'Communication', 'Career'];

export default function SkillsPage({ lang, exploreTabs, isSaved, onToggleSave, onOpenCareer }) {
  const t = (s) => tr(s, lang);
  const [query, setQuery] = useState('');
  const [cat, setCat] = useState('All');

  const visible = SKILLS_RICH.filter((sk) => {
    const matchCat = cat === 'All' || sk.category === cat;
    const hay = [sk.title, sk.desc, sk.category, sk.resources.map((r) => r.title).join(' ')].join(' ').toLowerCase();
    return matchCat && hay.includes(query.toLowerCase());
  });

  return (
    <>
      <PageHeader
        lang={lang}
        theme="skills"
        eyebrow="Learn for free|मुफ्त सीखें|मोफत शिका"
        title="Skills you can learn today|आज से सीखने के कौशल|आजपासून शिकण्याची कौशल्ये"
        desc="Explore free beginner-friendly learning paths connected to real careers.|वास्तविक करियर से जुड़े मुफ्त शुरुआती सीखने के साधन खोजें।|प्रत्यक्ष करिअरशी जोडलेली मोफत प्रारंभिक साधने शोधा."
      />
      {exploreTabs}
      <div className="search-box">
        <span aria-hidden="true">⌕</span>
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t('Search skills or resources…|कौशल या संसाधन खोजें…|कौशल्ये किंवा साधने शोधा…')}
          aria-label={t('Search skills|कौशल खोजें|कौशल्ये शोधा')}
        />
      </div>
      <div className="pills">
        {CATEGORIES.map((c) => (
          <button type="button" key={c} className={cat === c ? 'selected' : ''} onClick={() => setCat(c)}>
            {c}
          </button>
        ))}
      </div>

      <div className="skill-list">
        {visible.map((sk) => (
          <article className="panel" key={sk.id}>
            <div className="card-top">
              <div className="skill-head">
                <span className="tool-icon" aria-hidden="true">{sk.icon}</span>
                <div>
                  <span className="badge">{sk.category}</span>
                  <h3>{t(sk.title)}</h3>
                  <p>{t(sk.desc)}</p>
                </div>
              </div>
              <SaveButton saved={isSaved('skill', sk.id)} onToggle={() => onToggleSave('skill', sk.id)} lang={lang} />
            </div>

            <div className="detail-grid">
              <div>
                <h4>{t('Suggested learning sequence|सीखने का क्रम|शिकण्याचा क्रम')}</h4>
                <ol className="clean-list">
                  {sk.sequence.map((step, i) => (
                    <li key={i}>{step}</li>
                  ))}
                </ol>
              </div>
              <div>
                <h4>{t('Free starter resources|मुफ्त शुरुआती संसाधन|मोफत प्रारंभिक साधने')}</h4>
                <ul className="resource-list">
                  {sk.resources.map((res) => (
                    <li key={res.id}>
                      <a href={res.url} target="_blank" rel="noopener noreferrer">
                        {res.title} ↗
                      </a>
                      <small>{res.provider} · <span className="badge success">{res.cost}</span></small>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div>
              <small><strong>{t('Useful for|किसके लिए उपयोगी|कशासाठी उपयुक्त')}:</strong></small>
              <div className="pill-links" style={{ marginTop: 6 }}>
                {sk.careers.slice(0, 5).map((cid) => {
                  const c = careers.find((x) => x.id === cid);
                  return c ? (
                    <button type="button" key={cid} className="chip-link" onClick={() => onOpenCareer(c)}>
                      {t(c.name)} →
                    </button>
                  ) : null;
                })}
              </div>
            </div>
          </article>
        ))}
      </div>

      {!visible.length && <p className="empty">{t('No matching skills found.|कोई कौशल नहीं मिला।|जुळणारी कौशल्ये नाहीत.')}</p>}

      <Notice>
        {t(
          'External links point to public government or nonprofit educational platforms. Confirm availability when online.|बाहरी लिंक सार्वजनिक सरकारी या गैर-लाभकारी शिक्षा पोर्टल पर ले जाते हैं।|बाह्य दुवे सार्वजनिक सरकारी किंवा ना-नफा शिक्षण पोर्टलवर नेतात.'
        )}
      </Notice>
    </>
  );
}
