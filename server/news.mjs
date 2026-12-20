import {XMLParser} from 'fast-xml-parser';
import {newsFields} from '../src/enhancements.js';
const queries=Object.fromEntries(newsFields.map(([id,,query])=>[id,query]));
const parser=new XMLParser({ignoreAttributes:false,processEntities:true,trimValues:true,parseTagValue:false});
export function cleanHeadline(rawTitle,source){
 const title=String(rawTitle||'').trim();
 if(!source)return title.slice(0,350);
 const suffix=' - '+source;
 if(title.length>suffix.length&&title.toLowerCase().endsWith(suffix.toLowerCase())){
  return title.slice(0,title.length-suffix.length).trim().slice(0,350);
 }
 return title.slice(0,350);
}
export function parseFeed(xml){
 if (/<!(?:DOCTYPE|ENTITY)/i.test(xml)) throw new Error('Unsafe XML');
 const list=parser.parse(xml)?.rss?.channel?.item;
 const items=Array.isArray(list)?list:list?[list]:[];
 const seen=new Set();
 return items.map(i=>{
  try{
   const url=new URL(i.link);
   if(url.protocol!=='https:')return null;
   const date=new Date(i.pubDate);
   const source=String(i.source?.['#text']||i.source||'Publisher').slice(0,120).trim();
   const title=cleanHeadline(i.title,source);
   const key=title.toLowerCase();
   if(!title||seen.has(key))return null;
   seen.add(key);
   return {title,link:url.href,source,date:Number.isFinite(+date)?date.toISOString():null};
  }catch{return null}
 }).filter(Boolean).sort((a,b)=>(Date.parse(b.date)||0)-(Date.parse(a.date)||0)).slice(0,15);
}
const cache=new Map();
export async function getNews(field,fetcher=fetch){
 if(!Object.hasOwn(queries,field))throw new RangeError('Unknown field');
 const existing=cache.get(field);
 if(existing&&Date.now()-Date.parse(existing.fetchedAt)<300000)return existing;
 const url=new URL('https://news.google.com/rss/search');
 url.search=new URLSearchParams({q:queries[field]+' when:14d',hl:'en-IN',gl:'IN',ceid:'IN:en'});
 const res=await fetcher(url,{signal:AbortSignal.timeout(9000),headers:{Accept:'application/rss+xml, application/xml,text/xml'}});
 if(!res.ok)throw new Error('News provider unavailable');
 const xml=await res.text();
 if(xml.length>2_000_000||!xml.includes('<rss'))throw new Error('Invalid news response');
 const data={items:parseFeed(xml),fetchedAt:new Date().toISOString()};
 cache.set(field,data);return data;
}
export async function newsResponse(field){
 try{return {status:200,body:await getNews(field)}}catch(e){return {status:e instanceof RangeError?400:503,body:{error:'News unavailable'}}}
}
