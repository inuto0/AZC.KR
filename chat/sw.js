/* 해바주식 v1.6.0 service worker — 앱 셸만 경량 캐시, /exec API 요청은 항상 network pass-through */
const CACHE_NAME = "haeba-v1.6.0";
const SHELL = [
  "/chat/",
  "/chat/index.html",
  "/chat/manifest.webmanifest",
  "/chat/icon-192.png",
  "/chat/icon-512.png",
  "/chat/icon-maskable-512.png",
  "/chat/apple-touch-icon.png",
  "/chat/haeba-helper.png",
  "/chat/azc-logo.jpg"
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
            .filter((key) => key.indexOf("haeba-") === 0 && key !== CACHE_NAME)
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

  // 외부 요청(Apps Script /exec API 포함)은 절대 캐시하지 않고 네트워크로 그대로 통과시킨다.
  if (url.origin !== self.location.origin) return;
  if (url.pathname.indexOf("/exec") !== -1) return;
  // v1.2.5 — 시장 지수(코스피·코스닥)는 항상 최신이어야 하므로 캐시하지 않고 네트워크로 통과
  if (url.pathname.indexOf("/chat/market.json") !== -1) return;
  if (url.pathname.indexOf("/chat/") !== 0) return;

  // HTML 문서(내비게이션)는 network-first: 항상 새 버전을 먼저 받고, 오프라인일 때만 캐시 앱 셸로 폴백
  if (req.mode === "navigate") {
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res && res.ok) {
            const copy = res.clone();
            caches
              .open(CACHE_NAME)
              .then((cache) => cache.put("/chat/index.html", copy))
              .catch(() => {});
          }
          return res;
        })
        .catch(() =>
          caches
            .match("/chat/index.html")
            .then((cached) => cached || caches.match("/chat/"))
        )
    );
    return;
  }

  // 정적 앱 셸(아이콘·매니페스트·로고)은 cache-first + 백그라운드 갱신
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
