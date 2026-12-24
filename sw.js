// Service worker Tower Defense — jaringan dulu, cache cadangan saat offline.
// Naikkan CACHE setiap rilis.
const CACHE = 'tower-defense-v4';
const CORE = ['./', './index.html', './manifest.webmanifest', './brand/logo-kecil-gelap.svg',
  './brand/ikon-192.png', './brand/favicon-32.png',
  './sprites/enemy_grunt.png', './sprites/enemy_runner.png', './sprites/enemy_tank.png', './sprites/enemy_boss.png',
  './sprites/tower_rapid_0.png', './sprites/tower_rapid_1.png', './sprites/tower_rapid_2.png', './sprites/tower_rapid_3.png',
  './sprites/tower_spread_0.png', './sprites/tower_spread_1.png', './sprites/tower_spread_2.png', './sprites/tower_spread_3.png',
  './sprites/tower_bomb_0.png', './sprites/tower_bomb_1.png', './sprites/tower_bomb_2.png', './sprites/tower_bomb_3.png',
  './sprites/tower_arrow_0.png', './sprites/tower_arrow_1.png', './sprites/tower_arrow_2.png', './sprites/tower_arrow_3.png',
  './sprites/tower_frost_0.png', './sprites/tower_frost_1.png', './sprites/tower_frost_2.png', './sprites/tower_frost_3.png',
  './sprites/tower_venom_0.png', './sprites/tower_venom_1.png', './sprites/tower_venom_2.png', './sprites/tower_venom_3.png',
  './sprites/tower_bolt_0.png', './sprites/tower_bolt_1.png', './sprites/tower_bolt_2.png', './sprites/tower_bolt_3.png',
  './sprites/tower_sniper_0.png', './sprites/tower_sniper_1.png', './sprites/tower_sniper_2.png', './sprites/tower_sniper_3.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE)).catch(() => {}).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  e.respondWith(
    fetch(req).then(res => {
      if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
      return res;
    }).catch(() => caches.match(req, { ignoreSearch: true })
      .then(hit => hit || (req.mode === 'navigate' ? caches.match('./index.html') : Response.error())))
  );
});
