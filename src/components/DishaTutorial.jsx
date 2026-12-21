import React, {useEffect, useRef, useState} from 'react';
import {createPortal} from 'react-dom';
import {languages, localize, copy, screens, examples, activities, extras, finalActions} from './tutorialContent';
import '../styles/tutorial.css';

const KEY = 'disha-onboarding-v2';
const TOTAL = screens.length;
function readProgress() {
  try {
    const val = JSON.parse(localStorage.getItem(KEY));
    if (val && ['active','done','skipped'].includes(val.status)) return {
      status:val.status, step:Math.max(0, Math.min(TOTAL-1, Number(val.step) || 0))
    };
  } catch {}
  return {status:'active',step:0};
}
function persist(status,step) {
  try { localStorage.setItem(KEY, JSON.stringify({status,step})); } catch {}
}
function Tile({icon,title,detail,accent='purple',onClick,pressed}) {
  const cls = 'dt-tile dt-' + accent;
  const inner = <><span className="dt-icon" aria-hidden="true">{icon}</span><span><strong>{title}</strong>{detail && <small>{detail}</small>}</span></>;
  return onClick ? <button type="button" className={cls} onClick={onClick} aria-pressed={pressed}>{inner}</button> : <div className={cls}>{inner}</div>;
}
function Preview({t,children}) {
  return <div className="dt-preview"><div className="dt-kicker">{t(copy.preview)}</div>{children}</div>;
}

export default function DishaTutorial({language='en',onLanguageChange,grade,onGradeChange,onNavigate,videoSrc,videoCaptions,autoStart=true}) {
  const [session,setSession] = useState(readProgress);
  const [opened,setOpened] = useState(() => autoStart && readProgress().status === 'active');
  const [fallbackLang,setFallbackLang] = useState(language);
  const [fallbackGrade,setFallbackGrade] = useState(grade);
  const lang = onLanguageChange ? language : fallbackLang;
  const chosenGrade = onGradeChange ? grade : fallbackGrade;
  const t = s => localize(s,lang);
  const step = session.step;
  const [career,setCareer] = useState(0);
  const [activity,setActivity] = useState(null);
  const [query,setQuery] = useState('');
  const [saved,setSaved] = useState(false);
  const [task,setTask] = useState(false);
  const [showVideo,setShowVideo] = useState(false);
  const [videoFailed,setVideoFailed] = useState(false);
  const dialog = useRef(null), heading = useRef(null), replay = useRef(null), restore = useRef(null), scroll = useRef(null);

  useEffect(() => {
    if (opened) persist('active',step);
  },[opened,step]);
  useEffect(() => {
    const el = dialog.current;
    if (opened && !el.open) {
      restore.current = document.activeElement;
      el.showModal();
    } else if (!opened && el.open) {
      el.close();
      document.body.classList.remove('dt-modal-open');
      (restore.current?.isConnected && restore.current !== document.body ? restore.current : replay.current)?.focus();
    }
    if (opened) document.body.classList.add('dt-modal-open');
    return () => document.body.classList.remove('dt-modal-open');
  },[opened]);
  useEffect(() => {
    if (opened) {
      if (scroll.current) scroll.current.scrollTop = 0;
      heading.current?.focus();
    }
  },[opened,step]);

  function go(n) {
    const target = Math.max(0,Math.min(TOTAL-1,n));
    persist('active',target);
    setSession({status:'active',step:target});
    setShowVideo(false);
  }
  function finish(status='done',route) {
    persist(status,step);
    setSession({status,step});
    setOpened(false);
    setShowVideo(false);
    if (route && onNavigate) onNavigate(route);
  }
  function restart() {
    setCareer(0);setActivity(null);setQuery('');setSaved(false);setTask(false);setShowVideo(false);setVideoFailed(false);
    persist('active',0);
    setSession({status:'active',step:0});
    setOpened(true);
  }
  const item = examples[career];
  const results = examples.filter(x => [x[1],x[2]].join(' ').toLowerCase().includes(query.trim().toLowerCase()));

  const content = [
    () => <>
      <div className="dt-welcome-art" aria-hidden="true">
        <div className="dt-art-main"><span>↗</span><b>disha<span>.</span></b></div>
        <div className="dt-art-card dt-art-one">✧</div><div className="dt-art-card dt-art-two">⌘</div><div className="dt-art-card dt-art-three">₹</div>
      </div>
      {videoSrc && <div className="dt-video-section"><button type="button" className="dt-secondary" onClick={()=>setShowVideo(v=>!v)} aria-expanded={showVideo}>▶ {t(copy.video)}</button>{showVideo && !videoFailed && <video controls playsInline preload="metadata" src={videoSrc} onError={()=>setVideoFailed(true)}>{videoCaptions && <track kind="captions" src={videoCaptions} srcLang={lang} label={lang} default/>}</video>}{showVideo && videoFailed && <p role="status">{t(copy.videoError)}</p>}</div>}
    </>,
    () => <><div className="dt-language-grid">{languages.map(([code,name,label])=><button type="button" key={code} className="dt-language-card" aria-pressed={lang===code} onClick={()=>{onLanguageChange?.(code);setFallbackLang(code)}}><strong>{name}</strong><small>{label}</small><span aria-hidden="true">{lang===code?'✓':'○'}</span></button>)}</div><p className="dt-note">{t(copy.later)}</p></>,
    () => <><p className="dt-note">{t(copy.optional)}</p><div className="dt-grade-grid">{[7,8,9,10,11,12].map(n=><button key={n} type="button" className="dt-grade-card" aria-pressed={String(chosenGrade)===String(n)} onClick={()=>{onGradeChange?.(String(n));setFallbackGrade(String(n))}}><small>{t(copy.grade)}</small><strong>{n}</strong><small>{String(chosenGrade)===String(n)?t(copy.current):' '}</small></button>)}</div></>,
    () => <Preview t={t}><p className="dt-note">{t(copy.choose)}</p><div className="dt-career-grid">{examples.map((x,i)=><Tile key={i} icon={x[0]} title={t(x[1])} accent={x[4]} pressed={career===i} onClick={()=>setCareer(i)}/>)}</div><div className="dt-career-detail" aria-live="polite"><small>{t(copy.demo)}</small><h3>{t(item[2])}</h3><p>{t(item[3])}</p><p className="dt-note">{t(copy.roadmap)}</p></div></Preview>,
    () => <Preview t={t}><h3>{t(copy.question)}</h3><div className="dt-career-grid">{activities.map(([icon,label,index])=><Tile key={index} icon={icon} title={t(label)} onClick={()=>setActivity(index)} pressed={activity===index}/>)}</div>{activity!==null && <div className="dt-career-detail" role="status">{t(copy.response)} <strong>{t(examples[activity][2])}</strong></div>}<p className="dt-note">{t(copy.caveat)}</p></Preview>,
    () => <><Preview t={t}><label className="dt-search-label" htmlFor="dt-search">{t(copy.searchLabel)}</label><div className="dt-search"><span aria-hidden="true">⌕</span><input id="dt-search" value={query} onChange={e=>setQuery(e.target.value)} placeholder={t(copy.searchPlaceholder)} autoComplete="off"/></div><div className="dt-results" aria-live="polite">{results.length?results.slice(0,3).map(x=><div key={x[2]}><span aria-hidden="true">{x[0]}</span>{t(x[2])}<small>{t(x[1])}</small></div>):<p>{t(copy.noResults)}</p>}</div><p className="dt-note">{t(copy.searchHint)}</p></Preview><div className="dt-duo"><Tile icon="₹" title={t('Scholarships & fees|छात्रवृत्ति और फीस|शिष्यवृत्ती व शुल्क')} detail={t(copy.finance)} accent="gold"/><Tile icon="✧" title={t('Skills & learning|कौशल और सीखना|कौशल्ये व शिक्षण')} detail={t(copy.skills)} accent="teal"/></div></>,
    () => <><Preview t={t}><div className="dt-save-row"><div><strong>{t(item[2])}</strong><small>{t(copy.demo)}</small></div><button type="button" aria-pressed={saved} onClick={()=>setSaved(v=>!v)} className="dt-save"><span aria-hidden="true">{saved?'♥':'♡'}</span> {t(saved?copy.saved:copy.save)}</button></div><div className="dt-plan"><strong>{t(copy.plan)}</strong><label><input type="checkbox" checked={task} onChange={e=>setTask(e.target.checked)}/><span>{t(copy.task)}</span></label></div></Preview><div className="dt-extras">{extras.map(([icon,label,desc],i)=><Tile key={i} icon={icon} title={t(label)} detail={t(desc)} accent={['orange','blue','teal'][i]}/>)}</div></>,
    () => <div className="dt-final-actions">{finalActions.map(([route,icon,label])=><button key={route} type="button" className="dt-action" onClick={()=>finish('done',route)}><span aria-hidden="true">{icon}</span>{t(label)}<span aria-hidden="true">→</span></button>)}<button type="button" className="dt-secondary" onClick={()=>finish('done','home')}>{t(copy.home)}</button></div>
  ];

  if (typeof document === 'undefined') return null;
  return createPortal(<div className="dt-root" lang={lang}>
    <button ref={replay} type="button" className="dt-replay" hidden={opened} onClick={restart}><span aria-hidden="true">?</span> {t(copy.replay)}</button>
    <dialog ref={dialog} className="dt-dialog" aria-labelledby="dt-heading" onCancel={e=>{e.preventDefault();finish('skipped')}}>
      <div className="dt-shell">
        <header className="dt-top"><span className="dt-brand">disha<span>.</span> <small>{t(copy.tour)}</small></span><button type="button" className="dt-skip" onClick={()=>finish('skipped')}>{t(copy.skip)} ↗</button></header>
        <div className="dt-meter" role="progressbar" aria-label={t(copy.progress)} aria-valuemin={1} aria-valuemax={TOTAL} aria-valuenow={step+1}>{screens.map((_,i)=><span key={i} className={i<=step?'dt-filled':''}/>)}</div>
        <div className="dt-scroll" ref={scroll}><section key={step} className="dt-screen">
          <h2 id="dt-heading" ref={heading} tabIndex={-1}>{t(screens[step][0])}</h2><p className="dt-description">{t(screens[step][1])}</p>{content[step]()}
        </section></div>
        <footer className="dt-footer"><button className="dt-back dt-secondary" type="button" disabled={step===0} onClick={()=>go(step-1)}>← {t(copy.back)}</button><span className="dt-count">{step+1} / {TOTAL}</span>{step<TOTAL-1?<button type="button" className="dt-next" onClick={()=>go(step+1)}>{t(step===0?copy.start:copy.next)} →</button>:<span/>}</footer>
      </div>
    </dialog>
  </div>,document.body);
}
