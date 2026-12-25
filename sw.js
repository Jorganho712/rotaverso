// App abre mesmo com sinal ruim: arquivos do app rede-primeiro, bibliotecas e fontes cache-primeiro.
const V = 'rotaverso-2', APP = ['./', 'css/app.css', ...['app', 'themes', 'art', 'car', 'audio', 'mapstyle', 'nav', 'places', 'carscreen'].map(f => `js/${f}.js`)];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(V).then(c => c.addAll(APP))); });
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n !== V).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET') return; const lib = /cdn\.jsdelivr\.net|fonts\.g(oogleapis|static)\.com/.test(u.host); if (!lib && u.origin !== location.origin) return;
  const net = () => fetch(e.request).then(r => { if (r.ok || r.type === 'opaque') { const c = r.clone(); caches.open(V).then(k => k.put(e.request, c)); } return r; });
  e.respondWith(lib ? caches.match(e.request).then(r => r || net()) : net().catch(() => caches.match(e.request)));
});
