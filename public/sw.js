// Rede primeiro, sempre revalidando (o Cloudflare guarda JS por 4 h); sem internet, usa a cópia guardada.
const C='mao-firme-7',A=['./','fonte.css','archivo.woff2','icon.svg','icon-192.png','manifest.webmanifest','estilo.css','js/escala.js','js/bases.js','js/ritmos.js','js/estado.js','js/audio.js','js/braco.js','js/sequenciador.js','js/app.js','js/movimento.js','js/acordes.js','js/exemplos.js','js/harmonia.js','js/instrumentos.js','js/vendor/motion.js'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(A.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('mao-firme-')&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;
e.respondWith(fetch(e.request,{cache:'no-cache'}).then(r=>{if(r.ok){const k=r.clone();e.waitUntil(caches.open(C).then(c=>c.put(e.request,k)))}return r}).catch(()=>caches.match(e.request).then(r=>r||Response.error())))});
