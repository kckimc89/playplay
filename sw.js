const CACHE='joy-playground-v16';
const ROOT=new URL('./',self.location.href);
const INDEX=new URL('index.html',ROOT).href;
const ASSETS=['index.html','icon-180.png','icon-192.png','icon-512.png','manifest.webmanifest'];
self.addEventListener('install',e=>e.waitUntil((async()=>{const c=await caches.open(CACHE);await Promise.all(ASSETS.map(async path=>{const url=new URL(path,ROOT);const r=await fetch(url,{cache:'reload'});if(!r.ok)throw Error(path);await c.put(url.href,r);}));await self.skipWaiting();})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{await self.clients.claim();await Promise.all((await caches.keys()).filter(k=>k.startsWith('joy-playground-')&&k!==CACHE).map(k=>caches.delete(k)));})()));
self.addEventListener('fetch',e=>{const q=e.request,u=new URL(q.url);if(q.method!=='GET'||u.origin!==ROOT.origin||!u.pathname.startsWith(ROOT.pathname))return;
const version=u.pathname===new URL('version.json',ROOT).pathname;
const page=u.pathname===ROOT.pathname||u.pathname===new URL('index.html',ROOT).pathname;
if(version||(page&&q.mode!=='navigate'&&(u.searchParams.has('refresh')||u.searchParams.has('v')))){e.respondWith(fetch(q,{cache:'no-store'}));return;}
e.respondWith((async()=>{const c=await caches.open(CACHE);try{const r=await fetch(q,{cache:'no-store'});if(r.ok){try{await c.put(page?INDEX:q,r.clone());}catch{}}return r;}catch{return (await c.match(page||q.mode==='navigate'?INDEX:q))||Response.error();}})());});
