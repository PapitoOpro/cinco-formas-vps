// Rede primeiro, sempre revalidando (o Cloudflare guarda JS por 4 h); sem internet, usa a cópia guardada.
const C='mao-firme-13',A=['js/amostras.js','js/groove.js','js/palco.js','./','fonte.css','archivo.woff2','icon.svg','logo.svg','icon-192.png','manifest.webmanifest','estilo.css','estilo-estudio.css','js/escala.js','js/bases.js','js/ritmos.js','js/rotinas.js','js/estado.js','js/audio.js','js/corda.js','js/braco.js','js/sequenciador.js','js/app.js','js/movimento.js','js/acordes.js','js/exemplos.js','js/harmonia.js','js/conducao.js','js/instrumentos.js','js/teclado.js','js/vendor/motion.js'];
// amostras: guardadas se possível; se falhar, o app usa o som sintetizado
const amostras=c=>fetch('samples/manifesto.json',{cache:'reload'}).then(r=>r.json()).then(m=>Promise.all(['manifesto.json',...Object.values(m.baixo),...Object.values(m.bateria).flat(2)].map(f=>c.add(new Request('samples/'+f,{cache:'reload'}))))).catch(()=>{});
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(A.map(u=>new Request(u,{cache:'reload'}))).then(()=>amostras(c))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('mao-firme-')&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
// sem internet: tenta o endereço exato e depois sem o ?v=<hash>, que é como a lista A é guardada
self.addEventListener('fetch',e=>{if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;
e.respondWith(fetch(e.request,{cache:'no-cache'}).then(r=>{if(r.ok){const k=r.clone();e.waitUntil(caches.open(C).then(c=>c.put(e.request,k)))}return r}).catch(()=>caches.match(e.request).then(r=>r||caches.match(e.request,{ignoreSearch:true})).then(r=>r||Response.error())))});
