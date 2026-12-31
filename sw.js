// Mudou qualquer arquivo publicado? Suba o número do V. É isso que faz aparecer "Tem versão nova" nos celulares.
const V='compras-v16',CORE=['./','config.js','fb.js','manifest.webmanifest','icon-192.png','icon-512.png','apple-touch-icon.png','badge.png','fonts/onest.woff2'];
// No endereço antigo (GitHub Pages), esta versão só limpa: para os avisos, apaga o que estava guardado e sai.
const ANTIGO=/\.github\.io$/.test(location.hostname);
self.addEventListener('install',e=>ANTIGO||e.waitUntil(caches.open(V).then(c=>c.addAll(CORE.map(u=>new Request(u,{cache:'reload'}))))));
// a versão nova espera o toque em Atualizar, ou o app ser fechado e aberto de novo
self.addEventListener('message',e=>{if(e.data==='atualizar')self.skipWaiting();
 if(e.data?.avisa){const vai=()=>fetch(e.data.avisa,{method:'POST',headers:{'content-type':'text/plain'},body:JSON.stringify(e.data.d)});e.waitUntil(vai().catch(()=>new Promise(r=>setTimeout(r,4000)).then(vai)).catch(()=>{}))}});
// aviso que chega com o app fechado
self.addEventListener('push',e=>{let d={};try{d=e.data.json()}catch{}e.waitUntil(self.registration.showNotification(d.t||'Compraí',{body:d.b||'A lista mudou.',icon:'icon-192.png',badge:'badge.png',lang:'pt-BR'}))});
self.addEventListener('notificationclick',e=>{e.notification.close();e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(c=>{const w=c.find(x=>x.url.startsWith(self.registration.scope));return w?w.focus():self.clients.openWindow(self.registration.scope)}))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('compras-')&&(ANTIGO||x!==V)).map(x=>caches.delete(x)))).then(()=>ANTIGO?self.registration.pushManager?.getSubscription().then(s=>s?.unsubscribe()).catch(()=>{}).then(()=>self.registration.unregister()):self.clients.claim())));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(ANTIGO||e.request.method!=='GET'||u.origin!==location.origin)return;
 // tudo sai do que está guardado nesta versão; o que não estiver, vem da rede
 const home=new URL('./',location).pathname,app=e.request.mode==='navigate'&&(u.pathname===home||u.pathname===home+'index.html');
 e.respondWith(caches.open(V).then(c=>c.match(app?'./':e.request,{ignoreSearch:true})).then(hit=>hit||fetch(e.request)))});
