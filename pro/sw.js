/* AZC X Pro v3.12.0 service worker — network-first with cache fallback (offline shell). */
const CACHE_NAME = "azc-x-pro-v3.12.0-live-icon2";
function offlineResponse() {
  return new Response("오프라인 상태입니다. 잠시 후 다시 시도해 주세요.", {
    status: 503,
    headers: { "Content-Type": "text/plain; charset=utf-8" }
  });
}
const PRECACHE = [
  "./",
  "./index.html",
  "./manifest.json",
  "./azc-logo.jpg",
  "./haeba-helper.png",
  "./favicon.png",
  "./icon-192.png",
  "./icon-512.png",
  "./icon-maskable-512.png",
  "./apple-touch-icon.png"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.addAll(PRECACHE))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key)))
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;

  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return; // live API calls go straight to the network

  // Network first: always try fresh content, then fall back to the cached shell.
  event.respondWith(
    fetch(req)
      .then((res) => {
        if (res && res.ok) {
          const copy = res.clone();
          caches
            .open(CACHE_NAME)
            .then((cache) => cache.put(req, copy))
            .catch(() => {});
        }
        return res;
      })
      .catch(() =>
        caches.match(req).then((cached) => {
          if (cached) return cached;
          if (req.mode === "navigate") {
            return caches.match("./index.html").then((shell) => shell || offlineResponse());
          }
          return offlineResponse();
        })
      )
  );
});

/* 전체 업데이터(/azc-updater.js)의 SKIP_WAITING 요청 — 새 SW 즉시 활성화 */
self.addEventListener("message", (event) => {
  const d = event.data;
  if (d && (d.type === "SKIP_WAITING" || d === "SKIP_WAITING")) self.skipWaiting();
});
