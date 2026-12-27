/* 해바 물건찾기 v2.0.3 service worker — 앱 셸만 경량 캐시, HTML 문서는 network-first (오프라인 폴백) */
const CACHE_NAME = "azc-find-v2.0.3";
const SCOPE_PATH = "/find/";
const SHELL = [
  "/find/",
  "/find/index.html",
  "/find/manifest.json",
  "/find/icon-192.png",
  "/find/icon-512.png",
  "/find/icon-maskable-512.png",
  "/find/apple-touch-icon.png",
  "/find/azc-logo.jpg",
  "/find/haeba-helper.png"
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
            .filter((key) => key.indexOf("azc-find-") === 0 && key !== CACHE_NAME)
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
              .then((cache) => cache.put("/find/index.html", copy))
              .catch(() => {});
          }
          return res;
        })
        .catch(() =>
          caches
            .match("/find/index.html")
            .then((cached) => cached || caches.match("/find/"))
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
