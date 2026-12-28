const name17='calliope-shell-1.7.0';
self.oninstall=e=>e.waitUntil(caches.open(name17).then(c=>c.addAll(['./','index.html','app.js?v=17','manifest.webmanifest','192.png','512.png','icon.svg'])).then(()=>self.skipWaiting()));
self.onactivate=e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>(k.startsWith('calliope-shell-')||k.startsWith('veu-shell-'))&&k!==name17).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
self.onfetch=e=>{
 const r=e.request;
 if(new URL(r.url).pathname.startsWith('/api/')||r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
 if(r.mode==='navigate')e.respondWith(fetch(r).catch(()=>caches.match('./')));
 else e.respondWith(caches.match(r).then(hit=>hit||fetch(r)));
};
