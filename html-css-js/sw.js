const CACHE_NAME = 'sunshine-ayurveda-v1';

const APP_SHELL_URLS = [
  './',
  './index.html',
  './style.css',
  './data.js',
  './dhanvantari.js',
  './firebase-client.js',
  './script.js',
  './manifest.webmanifest',
  './favicon.ico',
  './favicon.png',
  './favicon-32x32.png',
  './apple-touch-icon.png',
  './pwa-192x192.png',
  './pwa-512x512.png',
  './pwa-maskable-512x512.png',
  './assets/logo-light.webp',
  './assets/herbs.webp',
  './assets/pulse.webp',
  './assets/care.webp',
  './assets/diabetes-care.webp',
  './assets/acidity-care.webp',
  './assets/chandrika-team.webp',
  './assets/feni-team.webp',
  './assets/chandrika-card.webp',
  './assets/feni-mavani-card.webp',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) =>
        Promise.allSettled(
          APP_SHELL_URLS.map((url) =>
            cache.add(new Request(url, { cache: 'reload' })).catch(() => null)
          )
        )
      )
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys.map((key) => (key !== CACHE_NAME ? caches.delete(key) : Promise.resolve()))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) {
    return;
  }

  // Network-first so GitHub Pages updates apply right away while still opening offline
  event.respondWith(
    fetch(request)
      .then((response) => {
        if (response && response.status === 200 && response.type === 'basic') {
          const clone = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(request, clone)).catch(() => {});
        }
        return response;
      })
      .catch(async () => {
        const cached = await caches.match(request);
        if (cached) return cached;
        if (request.mode === 'navigate') {
          return (await caches.match('./index.html')) || (await caches.match('./'));
        }
        return new Response('Offline', { status: 503, statusText: 'Offline' });
      })
  );
});
