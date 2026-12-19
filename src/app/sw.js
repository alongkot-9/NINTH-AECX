const OFFLINE_CACHE='ninth-offline-v1';
self.addEventListener('install',event=>{
  event.waitUntil(caches.open(OFFLINE_CACHE).then(cache=>cache.addAll(['/offline.html','/icons/ninth-192.png'])).then(()=>self.skipWaiting()));
});
self.addEventListener('activate',event=>{
  event.waitUntil(caches.keys().then(keys=>Promise.all(keys
    .filter(key=>key.startsWith('ninth-offline-') && key!==OFFLINE_CACHE)
    .map(key=>caches.delete(key)))).then(()=>self.clients.claim()));
});
self.addEventListener('fetch',event=>{
  if (event.request.mode==='navigate' && event.request.method==='GET') {
    event.respondWith(fetch(event.request).catch(()=>caches.match('/offline.html')));
  }
});
