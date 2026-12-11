// Service worker: caches the app shell on install and each environment's art the first time it is
// used, so the game works offline. Bump VERSION on every release (see README).
const VERSION = 'htt-v0.3.0';
const SHELL = [
  './', './index.html', './style.css', './manifest.json',
  './js/main.js', './js/ui.js', './js/hunt.js', './js/scene.js', './js/generator.js', './js/util.js',
  './js/data.js', './js/speech.js', './js/audio.js', './js/progress.js',
  './data/objects.json', './data/colors.json', './data/art-manifest.json', './levels/index.json',
  './lang/en.json', './lang/zh.json', './lang/ja.json', './fonts/fredoka-latin-400-normal.woff2', './fonts/fredoka-latin-600-normal.woff2',
  './art/ui/xiaoli.svg', './art/ui/xiaoli-sleep.svg', './art/objects/coin.svg', './art/ui/chest.svg', './art/ui/chest-open.svg', './art/ui/lantern.svg', './art/ui/grain.png',
  './icons/icon.svg', './icons/apple-touch-icon.png',
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  e.respondWith((async () => {
    const cache = await caches.open(VERSION);
    const hit = await cache.match(req, { ignoreSearch: true });
    if (hit) return hit;
    try {
      const res = await fetch(req);
      if (res.ok) cache.put(req, res.clone()); // lazily cache art, levels, other languages
      return res;
    } catch (err) {
      if (req.mode === 'navigate') return (await cache.match('./index.html')) || Response.error();
      throw err;
    }
  })());
});
