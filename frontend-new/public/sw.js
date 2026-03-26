const CACHE_NAME = 'nutrifit-cache-v1';
const urlsToCache = [
    '/',
    '/manifest.json'
];

self.addEventListener('install', (event) => {
    event.waitUntil(
        caches.open(CACHE_NAME)
            .then((cache) => {
                // Using a more robust addAll that doesn't fail the whole promise if one file fails
                return Promise.allSettled(
                    urlsToCache.map(url => cache.add(url))
                );
            })
    );
});

self.addEventListener('fetch', (event) => {
    // Basic network-first strategy for dynamic Next.js content
    event.respondWith(
        fetch(event.request)
            .catch(() => {
                return caches.match(event.request);
            })
    );
});
