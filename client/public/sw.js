const CACHE_NAME = 'mira-v1';
const urlsToCache = [
  '/',
  '/manifest.json'
];

// Install event - cache resources
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(urlsToCache))
      .then(() => self.skipWaiting())
  );
});

// Activate event - clean up old caches
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cacheName) => {
          if (cacheName !== CACHE_NAME) {
            return caches.delete(cacheName);
          }
        })
      );
    }).then(() => self.clients.claim())
  );
});

// Fetch event - serve from cache, fallback to network
self.addEventListener('fetch', (event) => {
  event.respondWith(
    caches.match(event.request)
      .then((response) => {
        // Return cached version or fetch from network
        return response || fetch(event.request).then((fetchResponse) => {
          // Don't cache non-GET requests or external resources
          if (event.request.method !== 'GET' || 
              !event.request.url.startsWith(self.location.origin)) {
            return fetchResponse;
          }

          const responseClone = fetchResponse.clone();
          caches.open(CACHE_NAME).then((cache) => {
            cache.put(event.request, responseClone);
          });

          return fetchResponse;
        });
      })
      .catch(() => {
        // Offline fallback for navigation requests
        if (event.request.destination === 'document') {
          return caches.match('/');
        }
      })
  );
});

// Handle background sync
self.addEventListener('sync', (event) => {
  if (event.tag === 'chat-sync') {
    event.waitUntil(syncChats());
  }
});

async function syncChats() {
  // Sync queued chats when back online
  try {
    const queuedChats = await getQueuedChats();
    if (queuedChats.length === 0) return;
    
    for (const chat of queuedChats) {
      try {
        const response = await fetch('/api/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(chat)
        });
        
        if (!response.ok) {
          throw new Error(`Sync failed: ${response.status}`);
        }
      } catch (error) {
        console.error('Individual chat sync failed:', error);
        // Continue with other chats
      }
    }
    await clearQueuedChats();
    console.log('Chat sync completed successfully');
  } catch (error) {
    console.error('Chat sync failed:', error);
  }
}

async function getQueuedChats() {
  try {
    // Use IndexedDB for proper offline storage
    const db = await openIndexedDB();
    const transaction = db.transaction(['queuedChats'], 'readonly');
    const store = transaction.objectStore('queuedChats');
    const chats = await store.getAll();
    return chats || [];
  } catch (error) {
    console.error('Failed to get queued chats:', error);
    return [];
  }
}

async function clearQueuedChats() {
  try {
    const db = await openIndexedDB();
    const transaction = db.transaction(['queuedChats'], 'readwrite');
    const store = transaction.objectStore('queuedChats');
    await store.clear();
  } catch (error) {
    console.error('Failed to clear queued chats:', error);
  }
}

async function openIndexedDB() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open('MiraOfflineDB', 1);
    
    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve(request.result);
    
    request.onupgradeneeded = (event) => {
      const db = event.target.result;
      if (!db.objectStoreNames.contains('queuedChats')) {
        db.createObjectStore('queuedChats', { keyPath: 'id', autoIncrement: true });
      }
    };
  });
}
