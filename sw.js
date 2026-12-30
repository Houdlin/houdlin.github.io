/* ============================================================
   houdlin 站点 Service Worker
   优先联网获取最新页面，缓存静态资源兜底
   ============================================================ */
const CACHE_NAME = "houdlin-v1.1.5";
const ASSETS = [
  "/",
  "/index.html",
  "/hot-sites.html",
  "/works.html",
  "/ip.html",
  "/contact.html",
  "/blog.html",
  "/friends.html",
  "/tools.html",
  "/weather.html",
  "/calendar.html",
  "/common.css",
  "/common.js",
  "/theme-init.js",
  "/bg-particles.js",
  "/lunar.js",
  "/manifest.json"
];

self.addEventListener("install", (event) => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS))
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((names) =>
      Promise.all(
        names
          .filter((name) => name !== CACHE_NAME)
          .map((name) => caches.delete(name))
      )
    ).then(() => self.clients.claim())
  );
});

/* 静态资源：优先缓存，后台更新 */
function cacheFirst(request) {
  return caches.match(request).then((response) => {
    if (response) return response;
    return fetch(request).then((networkResponse) => {
      if (!networkResponse || networkResponse.status !== 200) return networkResponse;
      const clone = networkResponse.clone();
      caches.open(CACHE_NAME).then((cache) => cache.put(request, clone));
      return networkResponse;
    });
  });
}

/* HTML 页面：优先网络，离线时回退缓存 */
function networkFirst(request) {
  return fetch(request)
    .then((networkResponse) => {
      if (networkResponse && networkResponse.status === 200) {
        const clone = networkResponse.clone();
        caches.open(CACHE_NAME).then((cache) => cache.put(request, clone));
      }
      return networkResponse;
    })
    .catch(() => caches.match(request));
}

self.addEventListener("fetch", (event) => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== "GET") return;

  if (url.pathname.endsWith(".html") || url.pathname === "/") {
    event.respondWith(networkFirst(request));
  } else {
    event.respondWith(cacheFirst(request));
  }
});
