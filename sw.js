const V='compras-v2',CORE=['./','config.js','fb.js','manifest.webmanifest','icon-192.png','icon-512.png','apple-touch-icon.png','fonts/fraunces.woff2','fonts/figtree.woff2'];
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
 // página e configuração: rede primeiro (3 s), para pegar atualização; o resto: guardado primeiro
 const fresh=e.request.mode==='navigate'||/config\.js$/.test(u.pathname);
 e.respondWith((async()=>{const c=await caches.open(V),hit=await c.match(e.request,{ignoreSearch:true});
  const net=fetch(e.request).then(r=>{if(r.ok)c.put(e.request,r.clone());return r});
  if(!fresh)return hit||net;
  if(!hit)return net;
  try{return await Promise.race([net,new Promise((_,j)=>setTimeout(j,3000))])}catch{return hit}})())});
