const CACHE='joy-playground-v39';
const ROOT=new URL('./',self.location.href);
const INDEX=new URL('index.html',ROOT).href;
const ASSETS=['index.html','icon-180.png','icon-192.png','icon-512.png','manifest.webmanifest','drum-stage.jpg','drum-kick.jpg','drum-snare.jpg','drum-tom.jpg','drum-cymbal.jpg','drum-double.jpg','drum-groove.jpg','drum-ready.jpg','drum-center.jpg','drum-nod.jpg','drum-bow.jpg','drum-left.jpg','drum-lefttom.jpg','drum-foot.jpg','drum-rightstrike.jpg','drum-leftlift.jpg','drum-bothlift.jpg','drum-bothstrike.jpg'];
self.addEventListener('install',e=>e.waitUntil((async()=>{const c=await caches.open(CACHE);await Promise.all(ASSETS.map(async path=>{const url=new URL(path,ROOT);const r=await fetch(url,{cache:'reload'});if(!r.ok)throw Error(path);await c.put(url.href,r);}));await self.skipWaiting();})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{await self.clients.claim();await Promise.all((await caches.keys()).filter(k=>k.startsWith('joy-playground-')&&k!==CACHE&&k!=='joy-playground-update-handoff').map(k=>caches.delete(k)));})()));
const HANDOFF='joy-playground-update-handoff';
self.addEventListener('message',e=>{if(e.data?.type!=='PREPARE_UPDATE')return;e.waitUntil((async()=>{try{const u=new URL(e.data.url);if(u.origin!==ROOT.origin||u.pathname!==new URL('index.html',ROOT).pathname||u.searchParams.get('v')!==e.data.version)throw Error();const c=await caches.open(HANDOFF);const r=await c.match(u.href);if(!r||!(await r.text()).includes("APP_VERSION='"+e.data.version+"'"))throw Error();e.ports[0]?.postMessage(true);}catch{e.ports[0]?.postMessage(false);}})());});
self.addEventListener('fetch',e=>{const q=e.request,u=new URL(q.url);if(q.method!=='GET'||u.origin!==ROOT.origin||!u.pathname.startsWith(ROOT.pathname))return;
const version=u.pathname===new URL('version.json',ROOT).pathname;
const page=u.pathname===ROOT.pathname||u.pathname===new URL('index.html',ROOT).pathname;
if(version||(page&&q.mode!=='navigate'&&(u.searchParams.has('refresh')||u.searchParams.has('v')))){e.respondWith(fetch(q,{cache:'no-store'}));return;}
e.respondWith((async()=>{const c=await caches.open(CACHE);if(page&&q.mode==='navigate'&&u.searchParams.has('refresh')){const h=await caches.open(HANDOFF);const verified=await h.match(u.href);if(verified){await c.put(INDEX,verified.clone());await h.delete(u.href);return verified;}}try{const r=await fetch(q,{cache:'no-store'});if(r.ok){try{await c.put(page?INDEX:q,r.clone());}catch{}}return r;}catch{return (await c.match(page||q.mode==='navigate'?INDEX:q))||Response.error();}})());});
