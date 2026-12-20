// Build-versioned precache guarantees Vite's hashed JS/CSS assets work offline.
import fs from 'node:fs';
import crypto from 'node:crypto';
const files=['./','./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png','./icon-maskable.png',...fs.readdirSync('dist/assets').map(s=>'./assets/'+s)];
const version=crypto.createHash('sha256').update(fs.readFileSync('scripts/cache.mjs')).update(files.map(f=>f==='./'?'root':fs.readFileSync('dist/'+f)).join('')).digest('hex').slice(0,12);
fs.writeFileSync('dist/sw.js',`
const CACHE = 'disha-${version}';
const FILES = ${JSON.stringify(files)};
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting())));
self.addEventListener('activate', e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('disha-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch', e=>{
 if(e.request.method!=='GET'||new URL(e.request.url).origin!==self.location.origin)return;
 if(e.request.mode==='navigate'){e.respondWith(fetch(e.request).catch(()=>caches.open(CACHE).then(c=>c.match('./index.html',{ignoreVary:true}))));return}
 e.respondWith(caches.open(CACHE).then(c=>c.match(e.request,{ignoreVary:true})).then(r=>r||fetch(e.request)));
});
`);
