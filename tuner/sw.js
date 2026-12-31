/* 피아노조율사 v1.3.3 service worker — 앱 셸만 경량 캐시, HTML 문서는 network-first (오프라인 폴백) */
const CACHE_NAME = "azc-tuner-v1.3.3";
const SCOPE_PATH = "/tuner/";
const SHELL = [
  "/tuner/",
  "/tuner/index.html",
  "/tuner/manifest.webmanifest",
  "/tuner/icon-192.png",
  "/tuner/icon-512.png",
  "/tuner/icon-maskable-512.png",
  "/tuner/apple-touch-icon.png",
  "/tuner/haeba-helper.png",
  "/tuner/azc-logo.jpg"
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
            .filter((key) => key.indexOf("azc-tuner-") === 0 && key !== CACHE_NAME)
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
  // 외부 요청은 캐시하지 않고 네트워크로 그대로 통과
  if (url.origin !== self.location.origin) return;
  if (url.pathname.indexOf(SCOPE_PATH) !== 0) return;

  // HTML 문서(내비게이션)는 network-first: 항상 새 버전을 먼저 받고, 오프라인일 때만 캐시 앱 셸로 폴백
  if (req.mode === "navigate") {
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res && res.ok) {
            const copy = res.clone();
            caches
              .open(CACHE_NAME)
              .then((cache) => cache.put("/tuner/index.html", copy))
              .catch(() => {});
          }
          return res;
        })
        .catch(() =>
          caches
            .match("/tuner/index.html")
            .then((cached) => cached || caches.match("/tuner/"))
        )
    );
    return;
  }

  // 정적 앱 셸(아이콘·매니페스트·이미지)은 cache-first + 백그라운드 갱신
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
