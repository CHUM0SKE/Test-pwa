// CineMax Service Worker v1.0
const CACHE = 'cinemax-v1';

const PRECACHE = [
  '/',
  '/index.html',
  '/manifest.json',
];

// Install — кэшируем основные файлы
self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(CACHE).then(cache => cache.addAll(PRECACHE))
  );
  self.skipWaiting();
});

// Activate — удаляем старые кэши
self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))
    )
  );
  self.clients.claim();
});

// Fetch — network first, cache fallback
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);

  // Не кэшируем API запросы и видео
  if (url.hostname.includes('tmdb.org') ||
      url.hostname.includes('voidboost') ||
      url.hostname.includes('kodik') ||
      e.request.method !== 'GET') {
    return;
  }

  e.respondWith(
    fetch(e.request)
      .then(res => {
        // Кэшируем статику
        if (res.ok && (url.hostname === location.hostname || url.hostname.includes('fonts.googleapis'))) {
          const clone = res.clone();
          caches.open(CACHE).then(cache => cache.put(e.request, clone));
        }
        return res;
      })
      .catch(() => caches.match(e.request).then(r => r || caches.match('/index.html')))
  );
});
