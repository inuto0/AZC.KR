/* AZC 악보집 v1.5.4 service worker — network-first with cache fallback (offline shell). */
const CACHE_NAME = "azc-sheet-v1.5.4";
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

  // v1.5.1: HTML 문서(내비게이션)는 브라우저 HTTP 캐시까지 건너뛰고(network-only) 항상
  // 네트워크의 최신본을 먼저 시도한다. 오프라인이면 캐시한 앱 셸로 폴백한다.
  const accept = (req.headers && req.headers.get) ? (req.headers.get("accept") || "") : "";
  const isNav = req.mode === "navigate" || accept.indexOf("text/html") === 0;

  let netReq = req;
  if (isNav && url.searchParams.has("_v")) {
    // 🔄 최신 버전 새로고침의 캐시버스터(_v=) 주소는 주소창만 새로 받게 하고,
    // 캐시 키는 원래 주소(./index.html)로 정규화해 캐시가 불어나지 않게 한다.
    url.searchParams.delete("_v");
  }

  let fetchReq = req;
  if (isNav) {
    try {
      fetchReq = new Request(req.url, {
        cache: "no-store",
        credentials: "same-origin",
        headers: { accept: accept || "text/html" }
      });
    } catch (e) {
      fetchReq = req;
    }
  }

  // Network first: always try fresh content, then fall back to the cached shell.
  event.respondWith(
    fetch(fetchReq)
      .then((res) => {
        if (res && res.ok) {
          const copy = res.clone();
          const cacheKey = isNav ? url.toString() : req.url;
          caches
            .open(CACHE_NAME)
            .then((cache) => cache.put(cacheKey, copy))
            .catch(() => {});
        }
        return res;
      })
      .catch(() =>
        caches
          .match(isNav ? url.toString() : req, isNav ? { ignoreSearch: true } : undefined)
          .then((cached) => {
            if (cached) return cached;
            if (isNav) {
              return caches.match("./index.html", { ignoreSearch: true }).then((shell) => shell || caches.match("./"));
            }
            return undefined;
          })
      )
  );
});
