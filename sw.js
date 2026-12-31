/* ============================================================================
   AZC 루트 서비스워커 — www.azc.kr 메인(/) PWA 설치 지원 (2026-12-27)
   · 하위 앱(/pro/ · /sheet/ · /chat/ · /dividend/ · /10m/ · /boss/ · /tuner/ · /piano/ · /find/ · /changgo/)은
     각자 자기 서비스워커(scope: /{app}/)를 쓰므로 여기서는 절대 가로채지 않는다.
   · network-first: 온라인이면 항상 최신 index.html·board/posts.json·notices.json 을 그대로 받는다.
   · 오프라인일 때만 마지막으로 받아 둔 메인 페이지(/)로 폴백한다.
============================================================================ */
const CACHE = 'azc-root-v2';
const SUBAPP_PREFIXES = ['/pro/', '/sheet/', '/chat/', '/dividend/', '/10m/', '/boss/', '/tuner/', '/piano/', '/find/', '/changgo/'];

self.addEventListener('install', () => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys.filter((k) => k.indexOf('azc-root-') === 0 && k !== CACHE).map((k) => caches.delete(k))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  let url;
  try { url = new URL(req.url); } catch (e) { return; }
  if (url.origin !== self.location.origin) return;                       // GA4 · 외부 도메인은 손대지 않음
  if (SUBAPP_PREFIXES.some((p) => url.pathname.indexOf(p) === 0)) return; // 하위 앱 SW에 맡김

  // 메인 내비게이션만 network-first 로 처리(항상 최신 HTML 우선, 오프라인일 때만 캐시 폴백).
  // 그 외 자산·JSON(posts.json · notices.json 포함)은 가로채지 않아 브라우저가 항상 네트워크에서 최신본을 받는다.
  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res && res.ok && (url.pathname === '/' || url.pathname === '/index.html')) {
            const copy = res.clone();
            caches.open(CACHE).then((cache) => cache.put('/index.html', copy)).catch(() => {});
          }
          return res;
        })
        .catch(() => {
          if (url.pathname !== '/' && url.pathname !== '/index.html') return Response.error();
          return caches.open(CACHE)
            .then((cache) => cache.match('/index.html'))
            .then((hit) => hit || Response.error());
        })
    );
  }
});

/* 전체 업데이터(/azc-updater.js)의 SKIP_WAITING 요청 — 새 SW 즉시 활성화 */
self.addEventListener("message", (event) => {
  const d = event.data;
  if (d && (d.type === "SKIP_WAITING" || d === "SKIP_WAITING")) self.skipWaiting();
});
