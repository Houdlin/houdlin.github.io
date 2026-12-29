/* ============================================================
   houdlin 站点 Service Worker
   提供基础离线缓存支持
   ============================================================ */
const CACHE_NAME = "houdlin-v1";
const ASSETS = [
  "/",
  "/index.html",
  "/hot-sites.html",
  "/works.html",
  "/ip.html",
  "/contact.html",
  "/common.css",
  "/manifest.json"
];

self.addEventListener("install", (event) => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS))
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener("fetch", (event) => {
  event.respondWith(
    caches.match(event.request).then((response) => {
      return response || fetch(event.request).catch(() => caches.match("/"));
    })
  );
});
