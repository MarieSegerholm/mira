const VERSION = self.__MIRA_BUILD__ || "mira-v1";
const ASSETS = [
  "/", "/offline.html", "/manifest.webmanifest",
  "/icons/icon-192.png", "/icons/icon-512.png", "/icons/maskable-512.png"
];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(ASSETS)));
});

self.addEventListener("activate", (e) => {
  e.waitUntil((async () => {
    // Enable Navigation Preload for faster first render
    if ("navigationPreload" in self.registration) {
      try { await self.registration.navigationPreload.enable(); } catch {}
    }
    const keys = await caches.keys();
    await Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k)));
    await self.clients.claim();
  })());
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;

  const sameOrigin = new URL(req.url).origin === self.location.origin;

  // NAVIGATIONS
  if (req.mode === "navigate") {
    event.respondWith((async () => {
      try {
        // Try preload (faster with SW)
        const preload = await event.preloadResponse;
        if (preload) {
          if (sameOrigin && preload.ok && !/no-store/i.test(preload.headers.get("Cache-Control")||"")) {
            const copy = preload.clone();
            caches.open(VERSION).then(c => c.put(req, copy)).catch(()=>{});
          }
          return preload;
        }
        const net = await fetch(req);
        if (sameOrigin && net.ok && !/no-store/i.test(net.headers.get("Cache-Control")||"")) {
          const copy = net.clone();
          caches.open(VERSION).then(c => c.put(req, copy)).catch(()=>{});
        }
        return net;
      } catch {
        // Fallback: route cache(req) → cache("/") → offline
        const cached = await caches.match(req) || await caches.match("/");
        return cached || caches.match("/offline.html");
      }
    })());
    return;
  }

  // ÖVRIGA GET (JS/CSS/img) SAME-ORIGIN
  if (sameOrigin) {
    event.respondWith((async () => {
      try {
        const net = await fetch(req);
        if (net.ok && !/no-store/i.test(net.headers.get("Cache-Control")||"")) {
          const copy = net.clone();
          caches.open(VERSION).then(c => c.put(req, copy)).catch(()=>{});
        }
        return net;
      } catch {
        const cached = await caches.match(req);
        if (cached) return cached;
        throw new Error("Network and cache miss");
      }
    })());
  }
});

self.addEventListener("message", (e) => {
  if (e.data === "SKIP_WAITING") self.skipWaiting();
});