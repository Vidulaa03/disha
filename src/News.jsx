import React, { useEffect, useState } from 'react';
import { tr, careers } from './data.js';
import { NEWS_FIELDS_EXTENDED } from './data/catalog.js';
import { PageBanner } from './components/ui.jsx';

function matchCareersFromTitle(title) {
  const lower = String(title || '').toLowerCase();
  const keywords = {
    software: ['software', 'app', 'coding', 'developer', 'ai', 'cloud', 'tech'],
    data: ['data', 'analytics', 'ai', 'statistics'],
    cyber: ['cyber', 'security', 'hack', 'privacy', 'phishing'],
    doctor: ['doctor', 'medical', 'mbbs', 'hospital', 'health', 'neet'],
    nurse: ['nurse', 'nursing', 'hospital', 'patient'],
    pharmacy: ['pharma', 'medicine', 'drug', 'vaccine'],
    engineer: ['engineer', 'manufacturing', 'energy', 'solar', 'ev', 'infra', 'isro', 'space'],
    architecture: ['architect', 'urban', 'green building'],
    accountant: ['account', 'tax', 'audit', 'gst', 'finance'],
    business: ['business', 'startup', 'bank', 'economy', 'trade'],
    marketing: ['marketing', 'brand', 'ad ', 'creator'],
    designer: ['design', 'creative', 'fashion', 'graphic'],
    law: ['law', 'court', 'policy', 'rights', 'constitution'],
    teaching: ['education', 'school', 'teacher', 'exam', 'scholarship', 'ugc', 'cbse', 'ncert']
  };
  const found = [];
  for (const [id, words] of Object.entries(keywords)) {
    if (words.some((w) => lower.includes(w))) {
      const c = careers.find((x) => x.id === id);
      if (c) found.push(c);
    }
    if (found.length >= 2) break;
  }
  return found;
}

export default function News({ lang, field, setField, onOpenCareer }) {
  const t = (s) => tr(s, lang);
  const [status, setStatus] = useState('loading');
  const [items, setItems] = useState([]);
  const [fetched, setFetched] = useState(null);
  const [attempt, setAttempt] = useState(0);

  const [id, label, query] =
    NEWS_FIELDS_EXTENDED.find((f) => f[0] === field) || NEWS_FIELDS_EXTENDED[0];
  const feedUrl =
    'https://news.google.com/search?q=' +
    encodeURIComponent(query) +
    '&hl=en-IN&gl=IN&ceid=IN:en';

  useEffect(() => {
    let active = true;
    const controller = new AbortController();
    const key = 'disha-news-' + id;
    let cached;
    try {
      cached = JSON.parse(localStorage.getItem(key));
    } catch {}
    setItems(cached?.items || []);
    setFetched(cached?.fetchedAt || null);
    setStatus('loading');
    const timeout = setTimeout(() => controller.abort(), 12000);
    (async () => {
      try {
        const response = await fetch('./api/news?field=' + encodeURIComponent(id), {
          signal: controller.signal,
          cache: 'no-store'
        });
        if (!response.ok) throw new Error('Feed unavailable');
        const data = await response.json();
        if (!Array.isArray(data.items)) throw new Error('Invalid feed');
        if (!active) return;
        setItems(data.items);
        setFetched(data.fetchedAt);
        setStatus(data.items.length ? 'ready' : 'empty');
        try {
          localStorage.setItem(key, JSON.stringify(data));
        } catch {}
      } catch {
        if (active) setStatus(cached?.items?.length ? 'cached' : 'error');
      } finally {
        clearTimeout(timeout);
      }
    })();
    return () => {
      active = false;
      controller.abort();
      clearTimeout(timeout);
    };
  }, [id, attempt]);

  const locale = { en: 'en-IN', hi: 'hi-IN', mr: 'mr-IN' }[lang];

  return (
    <>
      <PageBanner
        lang={lang}
        theme="pulse"
        eyebrow="10 career sectors · live feed|10 करियर क्षेत्र · लाइव समाचार|10 करिअर क्षेत्रे · थेट बातम्या"
        title="Career Pulse|करियर पल्स|करिअर पल्स"
        desc="Recent public developments across 10 career sectors — connected to pathways you can explore.|10 करियर क्षेत्रों के हालिया बदलाव — आपके रास्तों से जुड़े।|10 करिअर क्षेत्रांतील ताज्या घडामोडी — तुमच्या मार्गांशी जोडलेल्या."
      />

      <div className="pills news-filter">
        {NEWS_FIELDS_EXTENDED.map(([k, n]) => (
          <button type="button" key={k} className={id === k ? 'selected' : ''} onClick={() => setField(k)}>
            {t(n)}
          </button>
        ))}
      </div>

      <div className="news-toolbar">
        <h2>{t(label)}</h2>
        <button
          type="button"
          className="secondary"
          disabled={status === 'loading'}
          onClick={() => setAttempt((v) => v + 1)}
        >
          ↻ {t('Refresh|ताज़ा करें|ताजे करा')}
        </button>
      </div>

      <div role="status" className="news-status">
        {status === 'loading'
          ? t('Loading recent headlines…|ताज़ा खबरें लोड हो रही हैं…|ताज्या बातम्या लोड होत आहेत…')
          : status === 'cached'
          ? t('Showing previously saved headlines. Live news is unavailable.|पहले सहेजी खबरें दिख रही हैं। लाइव समाचार उपलब्ध नहीं।|पूर्वी जतन केलेल्या बातम्या दिसत आहेत. थेट बातम्या उपलब्ध नाहीत.')
          : status === 'error'
          ? t('Live headlines are unavailable on this connection or host.|इस कनेक्शन या होस्ट पर लाइव खबरें उपलब्ध नहीं हैं।|या कनेक्शन किंवा होस्टवर थेट बातम्या उपलब्ध नाहीत.')
          : status === 'empty'
          ? t('No headlines returned. Try another field.|कोई खबर नहीं मिली। दूसरा क्षेत्र चुनें।|बातम्या मिळाल्या नाहीत. दुसरे क्षेत्र निवडा.')
          : t('Unreviewed external publisher RSS headlines — verify important facts directly.|बाहरी प्रकाशकों की RSS खबरें — ज़रूरी जानकारी की पुष्टि करें।|बाह्य प्रकाशकांच्या RSS बातम्या — महत्त्वाची माहिती तपासा.')}
        {fetched && (
          <div>
            {t('Retrieved|प्राप्ति समय|प्राप्त वेळ')}: {new Date(fetched).toLocaleString(locale)}
          </div>
        )}
      </div>

      {items.length > 0 && (
        <div className="news-grid">
          {items.map((item, i) => {
            const linked = matchCareersFromTitle(item.title);
            return (
              <article key={item.link + i} className="news-card">
                <div className="news-kicker">
                  <span>{item.source}</span>
                  {item.date && (
                    <time title={t('Published date|प्रकाशन तिथि|प्रकाशन तारीख')}>
                      {t('Pub|प्रकाशन|प्रकाशन')}:{' '}
                      {new Date(item.date).toLocaleDateString(locale, {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric'
                      })}
                    </time>
                  )}
                </div>
                <h3>{item.title}</h3>
                {item.isStale && <span className="badge warning">{t('Older article|पुराना लेख|जुना लेख')}</span>}
                {linked.length > 0 && onOpenCareer && (
                  <div className="pill-links">
                    {linked.map((c) => (
                      <button type="button" key={c.id} className="chip-link" onClick={() => onOpenCareer(c)}>
                        {t(c.name)} →
                      </button>
                    ))}
                  </div>
                )}
                <a href={item.link} target="_blank" rel="noopener noreferrer">
                  {t('Read original article|मूल लेख पढ़ें|मूळ लेख वाचा')} ↗
                </a>
              </article>
            );
          })}
        </div>
      )}

      <div className="panel news-fallback">
        <h3>{t('Explore more headlines|और खबरें खोजें|अधिक बातम्या शोधा')}</h3>
        <p>
          {t(
            'News opens in Google News or the original publisher. Headlines remain in their original language; verify important information with a trusted adult.|खबरें Google News या मूल प्रकाशक पर खुलती हैं। मूल भाषा में शीर्षक हैं; ज़रूरी जानकारी की पुष्टि करें।|बातम्या Google News किंवा मूळ प्रकाशकावर उघडतात. शीर्षके मूळ भाषेत आहेत; महत्त्वाची माहिती तपासा.'
          )}
        </p>
        <a href={feedUrl} target="_blank" rel="noopener noreferrer">
          {t('Open field news|क्षेत्र की खबरें खोलें|क्षेत्रातील बातम्या उघडा')} ↗
        </a>
      </div>
    </>
  );
}
