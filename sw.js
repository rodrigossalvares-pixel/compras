// Mudou qualquer arquivo publicado? Suba o número do V. É isso que faz aparecer "Tem versão nova" nos celulares.
const V='compras-v12',CORE=['./','config.js','fb.js','manifest.webmanifest','icon-192.png','icon-512.png','apple-touch-icon.png','fonts/fraunces.woff2','fonts/figtree.woff2'];
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(CORE.map(u=>new Request(u,{cache:'reload'}))))));
// a versão nova espera o toque em Atualizar, ou o app ser fechado e aberto de novo
self.addEventListener('message',e=>{if(e.data==='atualizar')self.skipWaiting()});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('compras-')&&x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
 // tudo sai do que está guardado nesta versão; o que não estiver, vem da rede
 const home=new URL('./',location).pathname,app=e.request.mode==='navigate'&&(u.pathname===home||u.pathname===home+'index.html');
 e.respondWith(caches.open(V).then(c=>c.match(app?'./':e.request,{ignoreSearch:true})).then(hit=>hit||fetch(e.request)))});
