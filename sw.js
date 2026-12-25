// Service worker Amajing Defender — jaringan dulu, cache cadangan saat offline.
// Naikkan CACHE setiap rilis.
const CACHE = 'tower-defense-v29';
const CORE = ['./', './index.html', './manifest.webmanifest', './brand/logo-kecil-gelap.svg',
  './brand/ikon-192.png', './brand/favicon-32.png', './brand/ikon-512.png', './brand/pembuka-tegak.jpg', './brand/pembuka-lebar.jpg',
  './js/main.js', './js/data.js', './js/peta.js', './js/monster.js', './js/hias.js', './js/statistik.js', './js/logic.js', './js/models.js', './js/figur.js', './js/menara.js', './js/world.js', './js/fx.js', './js/ui.js', './js/audio.js', './js/musik.js', './js/musik-kerja.js', './js/skins.js', './js/scores.js',
  './vendor/three.module.min.js'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE.map(u => new Request(u, { cache: 'reload' })))).catch(() => {}).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  // Cache Storage dipakai bersama semua aplikasi di origin ini: hapus hanya cache lama milik sendiri
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => /^tower-defense-v\d+$/.test(k) && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  // no-cache = selalu tanya server dulu, supaya rilis baru tidak tertahan simpanan browser (GitHub Pages: 10 menit)
  e.respondWith(
    fetch(req.url, { cache: 'no-cache' }).then(res => {
      if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
      return res;
    }).catch(() => caches.match(req, { ignoreSearch: true, cacheName: CACHE })
      .then(hit => hit || (req.mode === 'navigate' ? caches.match('./index.html', { cacheName: CACHE }) : Response.error())))
  );
});
