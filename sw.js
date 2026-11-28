const CACHE='tabi-japanese-v14';
const FILES=['./?rev=20261128-14','./index.html?rev=20261128-14','./style.css?rev=20261128-14','./pronunciation.css?rev=20261128-14','./app.js?rev=20261128-14','./pronunciation.js','./data.js','./data-extra.js','./manifest.webmanifest','./icon.svg','./icon-192.png','./icon-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('tabi-japanese-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET')return;e.respondWith(caches.match(e.request).then(hit=>hit||fetch(e.request).then(res=>{if(res.ok&&new URL(e.request.url).origin===location.origin){const copy=res.clone();caches.open(CACHE).then(c=>c.put(e.request,copy));}return res;}).catch(()=>caches.match(new URL('./index.html?rev=20261128-14',self.registration.scope)))));});

