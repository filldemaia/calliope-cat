const cacheName='veu-shell-1.1.0';
self.addEventListener('install',()=>self.skipWaiting());
self.oninstall=e=>e.waitUntil(caches.open(cacheName).then(c=>c.addAll(['./','index.html','app.js','manifest.webmanifest','192.png','512.png','icon.svg'])));
self.onactivate=e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('veu-shell-')&&k!==cacheName).map(k=>caches.delete(k)))));
self.onfetch=e=>{
 if(e.request.method==='GET' && new URL(e.request.url).origin===location.origin)
 e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request)));
};
