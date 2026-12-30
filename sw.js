/* TripCut sin conexión: la app se guarda en el móvil; los mapas que ya has visto, también */
const APP='tc-app-v1',MAP='tc-map-v1',MAPS=/^(tiles\.maps\.eox\.at|tiles\.openfreemap\.org|s3\.amazonaws\.com)$/,MAX=2500;let puts=0;
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(APP).then(c=>Promise.all(['./','aeropuertos.json','icon.png'].map(u=>c.add(u).catch(()=>{})))))});
self.addEventListener('activate',e=>e.waitUntil(clients.claim()));
async function trim(c){const k=await c.keys();if(k.length>MAX)await Promise.all(k.slice(0,k.length-MAX+200).map(r=>c.delete(r)))}
async function fresh(req,name,key){const c=await caches.open(name),ctl=new AbortController(),t=setTimeout(()=>ctl.abort(),5000);
  try{const r=await fetch(req,{signal:ctl.signal,cache:'no-cache'});if(r.ok)c.put(key,r.clone()).catch(()=>{});return r}
  catch(e){const hit=await c.match(key);if(hit)return hit;return fetch(req)}finally{clearTimeout(t)}}
async function kept(req){const c=await caches.open(MAP),hit=await c.match(req);if(hit)return hit;const r=await fetch(req);if(r.ok){c.put(req,r.clone()).catch(()=>{});if(++puts%200===0)trim(c)}return r}
self.addEventListener('fetch',e=>{const q=e.request;if(q.method!=='GET')return;const u=new URL(q.url);
  if(u.origin===location.origin){const key=q.mode==='navigate'?new URL('./',registration.scope).href:u.origin+u.pathname;e.respondWith(fresh(q.url,APP,key))}
  else if(u.pathname==='/planet'&&u.hostname==='tiles.openfreemap.org')e.respondWith(fresh(q,MAP,u.href));
  else if(MAPS.test(u.hostname))e.respondWith(kept(q))});
