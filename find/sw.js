/* /find/ → /changgo/ 이전 정리용 서비스워커 스텁 (해바창고 v2.1.0)
   · 이전 캐시(azc-find-*)를 모두 지우고 스스로 등록 해제한다.
   · 어떤 요청도 가로채 캐시로 응답하지 않는다(항상 네트워크). */
self.addEventListener("install", () => {
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key.indexOf("azc-find-") === 0)
            .map((key) => caches.delete(key))
        )
      )
      .then(() => self.clients.claim())
      .then(() => self.registration.unregister())
      .catch(() => {})
  );
});

/* 의도적으로 fetch 핸들러 없음 — 브라우저 기본 네트워크 요청을 그대로 사용 */
