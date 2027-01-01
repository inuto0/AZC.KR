/* 배당금월급계산기 v1.4.2 service worker — 앱 셸만 경량 캐시, HTML 문서는 network-first (오프라인 폴백) */
const CACHE_NAME = "azc-dividend-v1.4.2";
const SCOPE_PATH = "/dividend/";
const SHELL = [
  "/dividend/",
  "/dividend/index.html",
  "/dividend/manifest.webmanifest",
  "/dividend/icon-192.png",
  "/dividend/icon-512.png",
  "/dividend/icon-maskable-512.png",
  "/dividend/apple-touch-icon.png",
  "/dividend/azc-logo.jpg",
  "/dividend/haeba-helper.png"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.addAll(SHELL))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key.indexOf("azc-dividend-") === 0 && key !== CACHE_NAME)
            .map((key) => caches.delete(key))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;

  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.indexOf(SCOPE_PATH) !== 0) return;

  if (req.mode === "navigate") {
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res && res.ok) {
            const copy = res.clone();
            caches
              .open(CACHE_NAME)
              .then((cache) => cache.put("/dividend/index.html", copy))
              .catch(() => {});
          }
          return res;
        })
        .catch(() =>
          caches
            .match("/dividend/index.html")
            .then((cached) => cached || caches.match("/dividend/"))
        )
    );
    return;
  }

  event.respondWith(
    caches.match(req).then((cached) => {
      const network = fetch(req)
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
        .catch(() => cached);
      return cached || network;
    })
  );
});

/* 전체 업데이터(/azc-updater.js)의 SKIP_WAITING 요청 — 새 SW 즉시 활성화 */
self.addEventListener("message", (event) => {
  const d = event.data;
  if (d && (d.type === "SKIP_WAITING" || d === "SKIP_WAITING")) self.skipWaiting();
});
