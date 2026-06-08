const CACHE_NAME = 'cesekids-games-v1';
const ASSETS = [
  'index.html',
  'style.css',
  'manifest.json',
  'js/scores.js',
  'img/logo-cesekids.png',
  'img/logo-cese-br.png',
  
  // Game assets
  'img/jm-daniel.webp',
  'img/jm-davi.webp',
  'img/jm-ester.webp',
  'img/jm-jose.webp',
  'img/jm-miria.webp',
  'img/jm-raabe.webp',
  'img/jm-sansao.webp',
  'img/jm-sara.webp',
  
  // Jogo da Memória
  'memoria/index.html',
  'memoria/style.css',
  'memoria/script.js',
  'memoria/images/jm-daniel.webp',
  'memoria/images/jm-davi.webp',
  'memoria/images/jm-ester.webp',
  'memoria/images/jm-jose.webp',
  'memoria/images/jm-miria.webp',
  'memoria/images/jm-raabe.webp',
  'memoria/images/jm-sansao.webp',
  'memoria/images/jm-sara.webp',
  
  // Quem é Quem
  'queme/index.html',
  'queme/style.css',
  'queme/script.js',
  
  // Ordem Cronológica
  'ordem/index.html',
  'ordem/style.css',
  'ordem/script.js'
];

// Install Service Worker and cache all resources
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      console.log('[Service Worker] Pré-cacheando arquivos...');
      return cache.addAll(ASSETS).catch((err) => {
        console.error('[Service Worker] Falha ao pré-cachear alguns arquivos:', err);
      });
    })
  );
  self.skipWaiting();
});

// Activate Service Worker and clean old caches
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys.map((key) => {
          if (key !== CACHE_NAME) {
            console.log('[Service Worker] Deletando cache antigo:', key);
            return caches.delete(key);
          }
        })
      );
    })
  );
  self.clients.claim();
});

// Fetch handler - Cache first, network fallback
self.addEventListener('fetch', (event) => {
  // Only handle GET requests
  if (event.request.method !== 'GET') return;

  // Let browser-sync or development scripts pass directly
  if (event.request.url.includes('browser-sync') || event.request.url.includes('webpack') || event.request.url.includes('localhost')) {
    return;
  }

  event.respondWith(
    caches.match(event.request).then((cachedResponse) => {
      if (cachedResponse) {
        return cachedResponse;
      }

      // Fetch from network, and cache it if it's a dynamic font/style
      return fetch(event.request)
        .then((networkResponse) => {
          if (!networkResponse || networkResponse.status !== 200 || networkResponse.type !== 'basic') {
            return networkResponse;
          }

          // Cache fonts or stylesheets from external CDN
          const url = event.request.url;
          if (url.includes('fonts.googleapis.com') || url.includes('fonts.gstatic.com')) {
            const responseToCache = networkResponse.clone();
            caches.open(CACHE_NAME).then((cache) => {
              cache.put(event.request, responseToCache);
            });
          }

          return networkResponse;
        })
        .catch(() => {
          // If offline and request is an HTML page, we could return a fallback,
          // but our main games are pre-cached, so this is just a backup safety.
          if (event.request.headers.get('accept').includes('text/html')) {
            return caches.match('index.html');
          }
        });
    })
  );
});
