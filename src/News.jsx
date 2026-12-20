import React,{useEffect,useState} from 'react';
import {newsFields} from './enhancements.js';
import {tr} from './data.js';
export default function News({lang,field,setField}){
 const t=s=>tr(s,lang);
 const [status,setStatus]=useState('loading'),[items,setItems]=useState([]),[fetched,setFetched]=useState(null),[attempt,setAttempt]=useState(0);
 const [id,label,query]=newsFields.find(f=>f[0]===field)||newsFields[0];
 const feedUrl='https://news.google.com/search?q='+encodeURIComponent(query)+'&hl=en-IN&gl=IN&ceid=IN:en';
 useEffect(()=>{
  let active=true;const controller=new AbortController();const key='disha-news-'+id;let cached;
  try{cached=JSON.parse(localStorage.getItem(key))}catch{}
  setItems(cached?.items||[]);setFetched(cached?.fetchedAt||null);setStatus('loading');
  const timeout=setTimeout(()=>controller.abort(),12000);
  (async()=>{try{
   const response=await fetch('./api/news?field='+encodeURIComponent(id),{signal:controller.signal,cache:'no-store'});
   if(!response.ok)throw new Error('Feed unavailable');
   const data=await response.json();
   if(!Array.isArray(data.items))throw new Error('Invalid feed');
   if(!active)return;
   setItems(data.items);setFetched(data.fetchedAt);setStatus(data.items.length?'ready':'empty');
   try{localStorage.setItem(key,JSON.stringify(data))}catch{}
  }catch{if(active)setStatus(cached?.items?.length?'cached':'error')}finally{clearTimeout(timeout)}})();
  return()=>{active=false;controller.abort();clearTimeout(timeout)};
 },[id,attempt]);
 return <><div className="page-title"><h1>{t('What’s happening in your field?|अपने क्षेत्र में क्या नया है?|तुमच्या क्षेत्रात नवीन काय?')}</h1><p>{t('Follow recent developments and discover where your interests can take you.|ताज़ा बदलाव जानें और अपनी रुचियों की नई संभावनाएँ खोजें।|ताज्या घडामोडी जाणून घ्या व आवडींच्या नवीन संधी शोधा.')}</p></div>
 <div className="pills news-filter">{newsFields.map(([k,n])=><button key={k} className={id===k?'selected':''} onClick={()=>setField(k)}>{t(n)}</button>)}</div>
 <div className="news-toolbar"><h2>{t(label)}</h2><button className="secondary" disabled={status==='loading'} onClick={()=>setAttempt(v=>v+1)}>↻ {t('Refresh|ताज़ा करें|ताजे करा')}</button></div>
 <div role="status" className="news-status">{status==='loading'?t('Loading recent headlines…|ताज़ा खबरें लोड हो रही हैं…|ताज्या बातम्या लोड होत आहेत…'):status==='cached'?t('Showing previously saved headlines. Live news is unavailable.|पहले सहेजी खबरें दिख रही हैं। लाइव समाचार उपलब्ध नहीं।|पूर्वी जतन केलेल्या बातम्या दिसत आहेत. थेट बातम्या उपलब्ध नाहीत.'):status==='error'?t('Live headlines are unavailable on this connection or host.|इस कनेक्शन या होस्ट पर लाइव खबरें उपलब्ध नहीं हैं।|या कनेक्शन किंवा होस्टवर थेट बातम्या उपलब्ध नाहीत.'):status==='empty'?t('No headlines returned. Try another field.|कोई खबर नहीं मिली। दूसरा क्षेत्र चुनें।|बातम्या मिळाल्या नाहीत. दुसरे क्षेत्र निवडा.'):t('Recent headlines from external publishers.|बाहरी प्रकाशकों की ताज़ा खबरें।|बाह्य प्रकाशकांच्या ताज्या बातम्या.')}{fetched&&<div>{t('Last fetched|अंतिम अपडेट|शेवटचे अद्यतन')}: {new Date(fetched).toLocaleString({en:'en-IN',hi:'hi-IN',mr:'mr-IN'}[lang])}</div>}</div>
 {items.length>0&&<div className="news-grid">{items.map((item,i)=><article key={item.link+i} className="news-card"><div className="news-kicker"><span>{item.source}</span>{item.date&&<time>{new Date(item.date).toLocaleDateString({en:'en-IN',hi:'hi-IN',mr:'mr-IN'}[lang],{day:'numeric',month:'short',year:'numeric'})}</time>}</div><h3>{item.title}</h3><a href={item.link} target="_blank" rel="noopener noreferrer">{t('Read article|लेख पढ़ें|लेख वाचा')} ↗</a></article>)}</div>}
 <div className="panel news-fallback"><h3>{t('Explore more headlines|और खबरें खोजें|अधिक बातम्या शोधा')}</h3><p>{t('News opens in Google News or the original publisher. Headlines remain in their original language; verify important information independently.|खबरें Google News या मूल प्रकाशक पर खुलती हैं। मूल भाषा में शीर्षक हैं; ज़रूरी जानकारी की पुष्टि करें।|बातम्या Google News किंवा मूळ प्रकाशकावर उघडतात. शीर्षके मूळ भाषेत आहेत; महत्त्वाची माहिती तपासा.')}</p><a href={feedUrl} target="_blank" rel="noopener noreferrer">{t('Open field news|क्षेत्र की खबरें खोलें|क्षेत्रातील बातम्या उघडा')} ↗</a></div></>;
}
