// Beren'in Çizim Defteri — çevrimdışı önbellek
const CACHE = 'beren-defter-v18';
const AUDIO_CACHE = 'beren-audio-v1';
const FILES = ['./', './index.html', './styles.css', './app.js', './lessons.js', './phrases.js', './manifest.webmanifest',
  './audio/index.json', './icons/icon-192.png', './icons/icon-512.png', './icons/apple-touch-icon.png'];

// Ses dosyalarını arka planda önbelleğe al (biri eksik olsa da kurulum bozulmaz)
async function cacheAudio() {
  try {
    const list = await (await fetch('./audio/index.json', { cache: 'no-store' })).json();
    const c = await caches.open(AUDIO_CACHE);
    const have = new Set((await c.keys()).map((r) => new URL(r.url).pathname.split('/').pop()));
    const want = new Set(list.map((k) => k + '.m4a'));
    for (const r of await c.keys()) if (!want.has(new URL(r.url).pathname.split('/').pop())) await c.delete(r);
    const todo = [...want].filter((f) => !have.has(f));
    // 4 dosyayı aynı anda indir
    const worker = async () => { while (todo.length) { const f = todo.shift(); try { await c.add(new Request('./audio/' + f, { cache: 'reload' })); } catch {} } };
    await Promise.all([worker(), worker(), worker(), worker()]);
  } catch {}
}
// Sesleri indirmek uzun sürer: bunu "etkinleşme"nin içinde yapma, yoksa tarayıcı
// indirme bitene kadar uygulamanın bütün isteklerini bekletir ve uygulama açılmaz.
let audioJob = null;
const startAudio = () => (audioJob ||= cacheAudio().finally(() => { audioJob = null; }));
self.addEventListener('message', (e) => { if (e.data === 'cache-audio') e.waitUntil(startAudio()); });
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys()
    .then((ks) => Promise.all(ks.filter((k) => k !== CACHE && k !== AUDIO_CACHE).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  const isAudio = new URL(e.request.url).pathname.includes('/audio/') && e.request.url.endsWith('.m4a');
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then((r) => r || fetch(e.request).then((res) => {
    if (res.ok && res.status === 200) {
      const copy = res.clone();
      caches.open(isAudio ? AUDIO_CACHE : CACHE).then((c) => c.put(e.request, copy));
    }
    return res;
  })));
});
