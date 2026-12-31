/* ============================================================================
   AZC 패밀리 자동 최신화 · 원클릭 전체 업데이트 (/azc-updater.js)  v1.0.0
   · 앱 실행 시 + 포그라운드 복귀(visibilitychange, 60초 스로틀) 때
     /versions.json?t={Date.now()} (cache: 'no-store') 를 확인한다.
   · <script src="/azc-updater.js" data-azc-app="pro" data-azc-version="v3.10.1"> —
     현재 페이지 버전과 versions.json 의 최신 버전을 SemVer 비교한다.
   · 새 버전이면 하단 1줄 슬림 배너:
       🆕 새 버전(vX.Y.Z)이 나왔어요 · [전체 업데이트] · ×
   · [전체 업데이트] 1회 클릭 →
       1) azc.kr 도메인(이 origin)의 모든 패밀리 앱 SW 캐시 삭제
       2) 등록된 모든 Service Worker registration.update() + SKIP_WAITING
       3) location.reload() — 현재 화면 즉시 최신 버전
   · localStorage · IndexedDB · sessionStorage 는 절대 읽지도 쓰지도 지우지도
     않는다 (사용자 데이터 100% 보존).
   · 피클 미니앱 WebView · 비 azc.kr 호스트 · SW 미지원 · 오프라인에서는
     아무 것도 하지 않고 조용히 종료한다 (에러 0).
============================================================================ */
(function () {
  "use strict";
  if (window.__AZC_UPDATER_INIT__) return;

  /* ---------- 안전 가드: 피클 미니앱 WebView / 비지원 환경 ---------- */
  function isBlockedEnv() {
    try {
      if (!/^https?:$/.test(location.protocol)) return true;
      if (window.AZC_MINI_APP === true || window.__AZC_MINI_APP__ === true) return true;
      if (window.Pickle || window.pickle || window.pickleApp || window.PickleBridge) return true;
      var ua = String(navigator.userAgent || "");
      if (/pickle/i.test(ua)) return true;        // 피클 미니앱 WebView UA
      if (/;\s*wv\)/i.test(ua)) return true;      // Android WebView
      var h = String(location.hostname || "").toLowerCase();
      var okHost = h === "azc.kr" || /\.azc\.kr$/.test(h) || h === "localhost" || h === "127.0.0.1";
      if (!okHost) return true;
      if (typeof fetch !== "function" || typeof Promise === "undefined") return true;
      return false;
    } catch (e) { return true; }
  }
  if (isBlockedEnv()) return;
  window.__AZC_UPDATER_INIT__ = true;

  /* ---------- 현재 앱 키 · 현재 버전 ---------- */
  var scriptEl = document.currentScript;
  if (!scriptEl || !scriptEl.getAttribute) {
    var list = document.querySelectorAll('script[src*="azc-updater.js"]');
    scriptEl = list.length ? list[list.length - 1] : null;
  }
  var APP = scriptEl ? String(scriptEl.getAttribute("data-azc-app") || "") : "";
  var CURRENT = scriptEl ? String(scriptEl.getAttribute("data-azc-version") || "") : "";
  if (!APP || !CURRENT) {
    var tag = document.querySelector("[data-azc-app][data-azc-version]");
    if (tag) {
      if (!APP) APP = String(tag.getAttribute("data-azc-app") || "");
      if (!CURRENT) CURRENT = String(tag.getAttribute("data-azc-version") || "");
    }
  }
  if (!APP) return;
  if (!CURRENT) {
    try {
      if (APP === "pro" && window.AZCX_APP_VERSION) CURRENT = String(window.AZCX_APP_VERSION);
      else if (APP === "sheet" && window.PS_APP_VERSION) CURRENT = String(window.PS_APP_VERSION);
      else if (window.APP_VERSION) CURRENT = String(window.APP_VERSION);
    } catch (e) {}
  }

  /* ---------- SemVer 비교 ---------- */
  function parseVer(v) {
    var m = String(v || "").match(/v?(\d+)\.(\d+)\.(\d+)/i);
    if (!m) return null;
    return [parseInt(m[1], 10), parseInt(m[2], 10), parseInt(m[3], 10)];
  }
  function cmpVer(a, b) {
    for (var i = 0; i < 3; i++) {
      if (a[i] !== b[i]) return a[i] > b[i] ? 1 : -1;
    }
    return 0;
  }

  /* ---------- 문구 (KO / EN / JA) ---------- */
  var T = {
    ko: { msg: "🆕 새 버전({v})이 나왔어요", btn: "전체 업데이트", busy: "업데이트 중…", close: "닫기" },
    en: { msg: "🆕 New version ({v}) is available", btn: "Update all", busy: "Updating…", close: "Close" },
    ja: { msg: "🆕 新バージョン({v})が公開されました", btn: "すべて更新", busy: "更新中…", close: "閉じる" }
  };
  function curLang() {
    var l = "";
    try { l = String(document.documentElement.lang || "ko").toLowerCase().slice(0, 2); } catch (e) {}
    return T[l] ? l : "ko";
  }
  function t(k) { return (T[curLang()] || T.ko)[k] || T.ko[k]; }

  /* ---------- 상태 ---------- */
  var latestVersion = "";
  var dismissed = false;
  var updating = false;
  var banner = null;
  var THROTTLE = 60000;
  var lastCheck = 0;
  var checking = false;

  /* ---------- 배너 DOM (필요할 때 1회 생성) ---------- */
  function ensureStyle() {
    if (document.getElementById("azcUpdStyle")) return;
    var st = document.createElement("style");
    st.id = "azcUpdStyle";
    st.textContent =
      "#azcUpdBanner{position:fixed;left:50%;bottom:calc(14px + env(safe-area-inset-bottom,0px));transform:translateX(-50%);" +
      "z-index:2147483000;display:flex;align-items:center;gap:8px;max-width:calc(100vw - 16px);box-sizing:border-box;" +
      "padding:8px 8px 8px 14px;border-radius:999px;background:#17181C;color:#FFFFFF;border:1px solid rgba(245,197,66,.6);" +
      "box-shadow:0 8px 24px rgba(0,0,0,.30);font:600 13px/1.25 system-ui,-apple-system,'Apple SD Gothic Neo','Malgun Gothic','Segoe UI',sans-serif;" +
      "letter-spacing:-0.01em;text-align:left;}" +
      "#azcUpdBanner[hidden]{display:none!important;}" +
      "#azcUpdMsg{min-width:0;flex:0 1 auto;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}" +
      "#azcUpdBtn{flex:0 0 auto;white-space:nowrap;border:0;border-radius:999px;background:#F5C542;color:#1B1B1F;" +
      "font:800 12.5px/1 system-ui,-apple-system,'Apple SD Gothic Neo','Malgun Gothic','Segoe UI',sans-serif;padding:8px 12px;cursor:pointer;}" +
      "#azcUpdBtn:active{filter:brightness(.95);}" +
      "#azcUpdBtn[disabled]{opacity:.75;cursor:default;}" +
      "#azcUpdClose{flex:0 0 auto;width:24px;height:24px;padding:0;border:0;border-radius:999px;background:transparent;color:#C9CBD3;" +
      "font:400 18px/1 system-ui,sans-serif;cursor:pointer;}" +
      "@media (max-width:400px){#azcUpdBanner{gap:6px;padding:7px 6px 7px 11px;font-size:11.5px;}" +
      "#azcUpdBtn{font-size:11px;padding:7px 9px;}#azcUpdClose{width:22px;height:22px;font-size:16px;}}";
    (document.head || document.documentElement).appendChild(st);
  }
  function ensureBanner() {
    if (banner && banner.parentNode) return banner;
    ensureStyle();
    var el = document.createElement("div");
    el.id = "azcUpdBanner";
    el.setAttribute("role", "status");
    el.setAttribute("aria-live", "polite");
    el.hidden = true;
    var msg = document.createElement("span");
    msg.id = "azcUpdMsg";
    var btn = document.createElement("button");
    btn.id = "azcUpdBtn";
    btn.type = "button";
    btn.addEventListener("click", function () { updateAll(); });
    var x = document.createElement("button");
    x.id = "azcUpdClose";
    x.type = "button";
    x.textContent = "×";
    x.addEventListener("click", function () { dismissed = true; if (banner) banner.hidden = true; });
    el.appendChild(msg);
    el.appendChild(btn);
    el.appendChild(x);
    (document.body || document.documentElement).appendChild(el);
    banner = el;
    return banner;
  }
  function paint() {
    if (!banner) return;
    var msg = document.getElementById("azcUpdMsg");
    var btn = document.getElementById("azcUpdBtn");
    var x = document.getElementById("azcUpdClose");
    if (msg) msg.textContent = t("msg").replace("{v}", latestVersion);
    if (btn) { btn.textContent = updating ? t("busy") : t("btn"); btn.disabled = updating; }
    if (x) { x.setAttribute("aria-label", t("close")); x.hidden = updating; }
  }
  function show() {
    if (dismissed || updating || !latestVersion) return;
    var el = ensureBanner();
    paint();
    el.hidden = false;
  }
  function hide() { if (banner) banner.hidden = true; }

  /* ---------- 전체 업데이트: 전 앱 캐시 삭제 → 모든 SW 갱신 → 리로드 ---------- */
  function updateAll() {
    if (updating) return;
    updating = true;
    paint();
    var steps = [];

    /* 1) 이 origin(azc.kr)의 모든 패밀리 앱 SW 캐시 삭제 — localStorage/IndexedDB 는 무접촉 */
    try {
      if (typeof caches !== "undefined" && caches && typeof caches.keys === "function") {
        steps.push(
          caches.keys().then(function (keys) {
            return Promise.all(keys.map(function (k) {
              return Promise.resolve(caches.delete(k)).catch(function () { return false; });
            }));
          }).catch(function () {})
        );
      }
    } catch (e) {}

    /* 2) 등록된 모든 Service Worker 에 registration.update() · SKIP_WAITING */
    try {
      if ("serviceWorker" in navigator && navigator.serviceWorker && typeof navigator.serviceWorker.getRegistrations === "function") {
        steps.push(
          navigator.serviceWorker.getRegistrations().then(function (regs) {
            return Promise.all(regs.map(function (reg) {
              return Promise.resolve()
                .then(function () { return reg.update(); })
                .catch(function () {})
                .then(function () {
                  try {
                    var w = reg.waiting || reg.installing;
                    if (w && typeof w.postMessage === "function") w.postMessage({ type: "SKIP_WAITING" });
                  } catch (e) {}
                });
            }));
          }).catch(function () {})
        );
      }
    } catch (e) {}

    /* 3) 현재 화면을 최신 버전으로 즉시 전환 */
    var reload = function () { try { location.reload(); } catch (e) {} };
    var all = Promise.all(steps).catch(function () {});
    Promise.race([all, new Promise(function (res) { setTimeout(res, 1500); })])
      .then(function () { setTimeout(reload, 40); });
  }

  /* ---------- versions.json 확인 ---------- */
  function check(force) {
    if (updating) return;
    var now = Date.now();
    if (!force && lastCheck && now - lastCheck < THROTTLE) return;
    lastCheck = now;
    if (checking) return;
    checking = true;
    try { if (navigator.onLine === false) { checking = false; return; } } catch (e) {}
    var a = parseVer(CURRENT);
    if (!a) { checking = false; return; }
    try {
      fetch("/versions.json?t=" + Date.now(), { cache: "no-store" })
        .then(function (res) { return res && res.ok ? res.json() : null; })
        .then(function (data) {
          checking = false;
          if (!data || typeof data !== "object") return;
          var latest = data[APP];
          if (typeof latest !== "string") return;
          var b = parseVer(latest);
          if (!b) return;
          if (cmpVer(b, a) > 0) { latestVersion = latest; show(); }
          else { latestVersion = ""; hide(); }
        })
        .catch(function () { checking = false; });
    } catch (e) { checking = false; }
  }

  /* ---------- 언어 전환 시 배너 문구 갱신 ---------- */
  function observeLang() {
    try {
      if (typeof MutationObserver === "undefined") return;
      var mo = new MutationObserver(function () { if (banner && !banner.hidden) paint(); });
      mo.observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
    } catch (e) {}
  }

  /* ---------- 트리거: 앱 실행 시 + 포그라운드 복귀(60초 스로틀) ---------- */
  function boot() {
    observeLang();
    setTimeout(function () { check(true); }, 0);
  }
  try {
    document.addEventListener("visibilitychange", function () {
      if (document.visibilityState === "visible") check(false);
    });
    window.addEventListener("focus", function () { check(false); });
    window.addEventListener("online", function () { check(false); });
  } catch (e) {}

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();

  /* QA/디버그용 읽기 전용 핸들 (사용자 데이터 무접촉) */
  try {
    window.AZCUpdater = {
      app: APP,
      current: CURRENT,
      check: function () { check(true); },
      latest: function () { return latestVersion; }
    };
  } catch (e) {}
})();
