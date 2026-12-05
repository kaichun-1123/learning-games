const CACHE_VERSION = 'kids-hub-__BUILD_VER__';
const AUDIO_CACHE = 'kids-hub-audio-v1';

const CORE_ASSETS = [
  './',
  './index.html',
  './style.css',
  './shared.js',
  './app.js',
  './manifest.json',
  './games/shop.js',
  './games/fruit-count.js',
  './games/zhuyin.js',
  './games/match-pattern-memory.js',
  './games/trace-strokes.js',
  './games/moe-zhuyin-strokes.js',
  './games/clock-trace-abc.js',
  './games/math-extra.js',
  './games/lang-extra.js',
  './games/logic-extra.js',
  './games/creative-life.js',
  './games/habits.js',
  './icons/apple-touch-icon.png',
  './icons/icon-192.png',
  './icons/icon-512.png'
];

self.addEventListener('install', (event) => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_VERSION).then((cache) =>
      cache.addAll(CORE_ASSETS).catch(() => {})
    )
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((k) => k !== CACHE_VERSION && k !== AUDIO_CACHE)
          .map((k) => caches.delete(k))
      )
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  // Cache-First for static Zhuyin audio & icons (fast & offline-ready)
  if (url.pathname.includes('/audio/zhuyin/') || url.pathname.includes('/icons/')) {
    event.respondWith(
      caches.open(AUDIO_CACHE).then((cache) =>
        cache.match(req).then((cached) => {
          if (cached) return cached;
          return fetch(req).then((res) => {
            if (res && res.ok) cache.put(req, res.clone());
            return res;
          });
        })
      )
    );
    return;
  }

  // Network-First for HTML / CSS / JS so new deployments appear immediately when online,
  // and fall back cleanly to offline cache when offline!
  event.respondWith(
    fetch(req)
      .then((res) => {
        if (res && res.ok) {
          const copy = res.clone();
          caches.open(CACHE_VERSION).then((cache) => cache.put(req, copy));
        }
        return res;
      })
      .catch(() =>
        caches.match(req, { ignoreSearch: true }).then((cached) => cached || caches.match('./index.html'))
      )
  );
});
