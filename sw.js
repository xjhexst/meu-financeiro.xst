const CACHE="jhennifer-financeiro-v25";
const ASSETS=["./","./index.html","./css/style.css","./js/config.js","./js/perfis.js","./js/extras.js","./js/app.js","./js/sync.js","./js/fx.js","./js/ui.js","./manifest.json","./assets/icon.svg"];
// install: baixa tudo direto do servidor (ignora o cache do navegador)
self.addEventListener("install",e=>e.waitUntil(caches.open(CACHE).then(c=>Promise.all(ASSETS.map(u=>fetch(new Request(u,{cache:"reload"})).then(r=>r.ok?c.put(u,r):null)))).then(()=>self.skipWaiting())));
self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==CACHE).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
// arquivos do app: sempre confere com o servidor (no-cache); sem internet usa a cópia guardada
self.addEventListener("fetch",e=>{
  if(e.request.method!=="GET")return;
  if(new URL(e.request.url).origin!==location.origin)return;
  e.respondWith(fetch(new Request(e.request.url,{cache:"no-cache"})).then(r=>{if(r.ok){const c=r.clone();caches.open(CACHE).then(x=>x.put(e.request,c))}return r}).catch(()=>caches.match(e.request,{ignoreSearch:true}).then(r=>r||caches.match("./index.html"))));
});
