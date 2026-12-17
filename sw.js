// Page = network-first (always the newest site, cached copy when offline).
// Images, fonts and scripts = instant from cache, refreshed quietly in the background.
const V='metrolabs-gravity-2';
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
const keep=(req,res)=>{if(res&&res.ok&&new URL(req.url).origin===location.origin){const c=res.clone();caches.open(V).then(x=>x.put(req,c))}return res};
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET')return;
  const page=r.mode==='navigate'||(r.headers.get('accept')||'').includes('text/html');
  if(page){e.respondWith(fetch(r).then(x=>keep(r,x)).catch(()=>caches.match(r)));return}
  e.respondWith(caches.match(r).then(hit=>{const net=fetch(r).then(x=>keep(r,x)).catch(()=>hit);return hit||net}));
});
