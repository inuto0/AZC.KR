/* AZC 악보집 v1.6.2 service worker — network-first with safe cache fallback (offline shell). */
const CACHE_NAME = "azc-sheet-v1.6.2";
const PRECACHE = [
  "./",
  "./index.html",
  "./manifest.json",
  "./azc-logo.jpg",
  "./haeba-helper.png",
  "./icon-192.png",
  "./icon-512.png",
  "./icon-maskable-512.png",
  "./apple-touch-icon.png",
  "./favicon.png"
];

/* v1.6.1: 캐시·네트워크가 모두 없을 때도 반드시 진짜 Response 를 돌려줘
   respondWith(undefined) → Chromium ERR_FAILED ("This site can't be reached") 를 원천 차단한다. */
function offlineResponse() {
  return new Response("오프라인 상태입니다. 잠시 후 다시 시도해 주세요.", {
    status: 503,
    headers: { "Content-Type": "text/plain; charset=utf-8" }
  });
}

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
  if (url.origin !== self.location.origin) return;

  // v1.6.1: HTML 문서(내비게이션)는 network-first — 항상 network 의 최신본을 먼저 받고,
  // 실패(오프라인)일 때만 캐시한 앱 셸로 폴백한다.
  // ⚠️ navigate 요청을 new Request(req.url, {...}) 로 재구성하지 않는다 (Chromium ERR_FAILED 원인).
  //    chat/sw.js · pro/sw.js 와 동일하게 fetch(req) 를 그대로 쓴다.
  const accept = (req.headers && req.headers.get) ? (req.headers.get("accept") || "") : "";
  const isNav = req.mode === "navigate" || accept.indexOf("text/html") === 0;

  // 🔄 최신 버전 새로고침의 캐시버스터(_v=) 주소는 캐시 키에서만 제거해 캐시가 불어나지 않게 한다.
  //    (네트워크 요청 주소는 그대로 두고, URL 문자열만 정규화)
  let cacheKey = req.url;
  if (isNav) {
    const clean = new URL(url.toString());
    if (clean.searchParams.has("_v")) clean.searchParams.delete("_v");
    cacheKey = clean.toString();
  }

  // Network first: always try fresh content, then fall back to the cached shell.
  event.respondWith(
    fetch(req)
      .then((res) => {
        if (res && res.ok) {
          const copy = res.clone();
          caches
            .open(CACHE_NAME)
            .then((cache) => cache.put(cacheKey, copy))
            .catch(() => {});
        }
        return res;
      })
      .catch(() =>
        caches
          .match(cacheKey, isNav ? { ignoreSearch: true } : undefined)
          .then((cached) => cached || (isNav ? caches.match("./index.html", { ignoreSearch: true }) : null))
          .then((cached) => cached || (isNav ? caches.match("./") : null))
          .then((cached) => cached || offlineResponse())
          .catch(() => offlineResponse())
      )
      .catch(() => offlineResponse())
  );
});

/* 전체 업데이터(/azc-updater.js)의 SKIP_WAITING 요청 — 새 SW 즉시 활성화 */
self.addEventListener("message", (event) => {
  const d = event.data;
  if (d && (d.type === "SKIP_WAITING" || d === "SKIP_WAITING")) self.skipWaiting();
});
