const CACHE_NAME = 'mira-pwa-v1';
const urlsToCache = [
  '/',
  '/offline.html',
  '/manifest.webmanifest',
  '/wp-content/plugins/mira-pwa/icons/icon-192.png',
  '/wp-content/plugins/mira-pwa/icons/icon-512.png',
  '/wp-content/plugins/mira-pwa/icons/maskable-512.png'
];

// Enable Navigation Preload
self.addEventListener('activate', event => {
  event.waitUntil(
    (async () => {
      // Enable navigation preload if supported
      if ('navigationPreload' in self.registration) {
        await self.registration.navigationPreload.enable();
      }
      
      // Clean up old caches
      const cacheNames = await caches.keys();
      await Promise.all(
        cacheNames
          .filter(cacheName => cacheName !== CACHE_NAME)
          .map(cacheName => caches.delete(cacheName))
      );
      
      // Take control of all clients
      return self.clients.claim();
    })()
  );
});

// Install event - precache resources
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(urlsToCache))
      .then(() => self.skipWaiting())
  );
});

// Fetch event - Network First with cache fallback
self.addEventListener('fetch', event => {
  const request = event.request;
  
  // Only handle GET requests
  if (request.method !== 'GET') {
    return;
  }
  
  // Skip non-same-origin requests
  if (!request.url.startsWith(self.location.origin)) {
    return;
  }
  
  // Exclude WordPress admin and API endpoints
  if (request.url.includes('/wp-admin/') || 
      request.url.includes('/wp-login.php') || 
      request.url.includes('/wp-json/')) {
    return;
  }
  
  // Handle navigation requests
  if (request.mode === 'navigate') {
    event.respondWith(
      (async () => {
        try {
          // Try navigation preload first
          const preloadResponse = await event.preloadResponse;
          if (preloadResponse) {
            return preloadResponse;
          }
          
          // Fallback to regular network fetch
          const networkResponse = await fetch(request);
          
          // Cache successful responses
          if (networkResponse && networkResponse.ok) {
            const cache = await caches.open(CACHE_NAME);
            cache.put(request, networkResponse.clone());
          }
          
          return networkResponse;
        } catch (error) {
          // Network failed, try cache
          const cachedResponse = await caches.match(request);
          if (cachedResponse) {
            return cachedResponse;
          }
          
          // Ultimate fallback - offline page
          return caches.match('/offline.html');
        }
      })()
    );
    return;
  }
  
  // Handle other requests (assets, etc.)
  event.respondWith(
    (async () => {
      try {
        const networkResponse = await fetch(request);
        
        // Cache successful responses
        if (networkResponse && networkResponse.ok) {
          const cache = await caches.open(CACHE_NAME);
          cache.put(request, networkResponse.clone());
        }
        
        return networkResponse;
      } catch (error) {
        // Network failed, try cache
        const cachedResponse = await caches.match(request);
        return cachedResponse || new Response('Network error happened', {
          status: 408,
          headers: { 'Content-Type': 'text/plain' }
        });
      }
    })()
  );
});

// Handle messages from main thread
self.addEventListener('message', event => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});