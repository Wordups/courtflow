// Lets the game tracker reopen with no signal. Newest copy first, saved copy if the network is slow or down.
const C='mm-tracker-1';
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.add('./')));self.skipWaiting()});
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=='GET'||e.request.mode!=='navigate'||u.origin!==location.origin)return;
  e.respondWith((async()=>{
    const c=await caches.open(C),saved=await c.match('./');
    const net=fetch(e.request).then(r=>{if(r.ok)c.put('./',r.clone());return r});
    if(!saved)return net;
    net.catch(()=>{});
    return Promise.race([net.catch(()=>saved),new Promise(r=>setTimeout(()=>r(saved),2500))]);
  })());
});
