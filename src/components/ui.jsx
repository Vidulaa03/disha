import React from 'react';
import { tr, domains } from '../data.js';
import { DomainIconSvg, BannerArt, EmptyIllustration } from './Illustrations.jsx';

export function SkipLink({ lang }) {
  const label = tr('Skip to main content|मुख्य सामग्री पर जाएँ|मुख्य मजकुरावर जा', lang);
  return (
    <a
      className="skip-link"
      href="#main"
      onClick={(e) => {
        e.preventDefault();
        const main = document.getElementById('main');
        if (main) {
          main.focus();
          main.scrollIntoView({ block: 'start' });
        }
      }}
    >
      {label}
    </a>
  );
}

export function PageBanner({ theme = 'explore', eyebrow, title, desc, lang, children }) {
  return (
    <header className={`page-banner theme-${theme}`}>
      <div className="page-banner-copy">
        {eyebrow && <span className="eyebrow">{tr(eyebrow, lang)}</span>}
        <h1>{tr(title, lang)}</h1>
        {desc && <p>{tr(desc, lang)}</p>}
        {children}
      </div>
      <BannerArt variant={theme} />
    </header>
  );
}

export function PageHeader({ title, desc, lang, theme, eyebrow }) {
  if (theme) {
    return <PageBanner theme={theme} eyebrow={eyebrow} title={title} desc={desc} lang={lang} />;
  }
  return (
    <header className="page-title">
      <h1>{tr(title, lang)}</h1>
      {desc && <p>{tr(desc, lang)}</p>}
    </header>
  );
}

export function SectionHeading({ title, desc, action, lang }) {
  return (
    <div className="section-heading">
      <div>
        <h2>{tr(title, lang)}</h2>
        {desc && <p>{tr(desc, lang)}</p>}
      </div>
      {action}
    </div>
  );
}

export function Button({ children, onClick, variant = 'primary', arrow = false, disabled = false, full = false, type = 'button' }) {
  const cls = `${variant}${full ? ' full' : ''}`;
  return (
    <button type={type} className={cls} onClick={onClick} disabled={disabled}>
      {children}
      {arrow && <span aria-hidden="true">→</span>}
    </button>
  );
}

export function ProgressBar({ value = 0, max = 100 }) {
  const pct = max > 0 ? Math.max(0, Math.min(100, (value / max) * 100)) : 0;
  return (
    <div className="progress-track" aria-hidden="true">
      <div style={{ width: `${pct}%` }} />
    </div>
  );
}

export function Notice({ children }) {
  return <p className="notice">{children}</p>;
}

export function EmptyState({ icon, title, desc, action, lang, color, accent }) {
  return (
    <div className="panel empty">
      <EmptyIllustration color={color} accent={accent} />
      <h2>{tr(title, lang)}</h2>
      {desc && <p>{tr(desc, lang)}</p>}
      {action}
    </div>
  );
}

export function SaveButton({ saved, onToggle, lang }) {
  const label = tr(
    saved
      ? 'Remove from shortlist|पसंदीदा से हटाएँ|निवडीतून काढा'
      : 'Save career|करियर सहेजें|करिअर जतन करा',
    lang
  );
  return (
    <button
      type="button"
      className={'save-button' + (saved ? ' is-saved' : '')}
      aria-label={label}
      aria-pressed={saved}
      onClick={onToggle}
    >
      {saved ? '♥' : '♡'}
    </button>
  );
}

export function CareerCard({ career, rank, saved, onToggleSave, onOpen, lang }) {
  const t = (s) => tr(s, lang);
  const d = domains.find((x) => x[0] === career.domain) || domains[0];
  return (
    <article className={`career-card dom-${career.domain}`}>
      <div className="card-top">
        <div className={'domain-icon ' + career.domain} aria-hidden="true">
          <DomainIconSvg id={career.family || career.domain} size={23} />
        </div>
        <SaveButton saved={saved} onToggle={() => onToggleSave(career.id)} lang={lang} />
      </div>
      <div className="result-badges">
        <span className="badge">{t(d[1])}{rank !== undefined ? ` · ${rank}/6` : ''}</span>
        {career.status === 'emerging' && <span className="badge info">Emerging</span>}
        {career.isRegulated && <span className="badge warning">Licensed</span>}
      </div>
      <h3>{t(career.name)}</h3>
      <p>{t(career.desc)}</p>
      <div className="course-label">{career.course}</div>
      <button type="button" className="text-button" onClick={() => onOpen(career)}>
        {t('View profile & pathway|प्रोफाइल और रास्ता देखें|प्रोफाइल व मार्ग पहा')} →
      </button>
    </article>
  );
}
