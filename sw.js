const CACHE_NAME = 'agyat-astrology-v2.5.15';
const OFFLINE_URL = '/offline.html';
const ASSETS_TO_CACHE = [
  '/',
  OFFLINE_URL,
  '/js/main.js',
  '/css/style.css', // Update with your actual CSS path
  '/images/aa_logo_transparent.png',
  'https://fonts.googleapis.com/css2?family=Inter:wght@400;700&display=swap'
];

// Install Event: Cache core assets
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(ASSETS_TO_CACHE);
    })
  );
  self.skipWaiting();
});

// Activate Event: Clean up old caches
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cache) => {
          if (cache !== CACHE_NAME) {
            return caches.delete(cache);
          }
        })
      );
    })
  );
});

// Fetch Event
self.addEventListener('fetch', (event) => {
  // Only handle GET requests
  if (event.request.method !== 'GET') return;

  const url = new URL(event.request.url);

  // Strategy: Network First, falling back to Cache for HTML/Pages
  // This ensures research-backed data is always fresh if a connection exists
  if (event.request.mode === 'navigate') {
    event.respondWith(
      fetch(event.request)
        .then((response) => {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
          return response;
        })
        .catch(() => caches.match(event.request) || caches.match('/offline.html'))
    );
    return;
  }

  // Strategy: Cache First for Images, Scripts, and Styles
  event.respondWith(
    caches.match(event.request).then((response) => {
      return response || fetch(event.request).then((networkResponse) => {
        return caches.open(CACHE_NAME).then((cache) => {
          cache.put(event.request, networkResponse.clone());
          return networkResponse;
        });
      });
    })
  );
});