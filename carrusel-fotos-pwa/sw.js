const CACHE_NAME = 'app-v1';

self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(CACHE_NAME).then(cache => {
      return cache.addAll([
        './',
        './index.html',
        './app.js',
        './styles/style.css'
      ]);
    })
  );
});

self.addEventListener('fetch', e => {
  if (e.request.url.includes('googleapis.com')) return;

  e.respondWith(
    caches.match(e.request).then(res => res || fetch(e.request))
  );
});