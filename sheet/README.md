# AZC 악보집 — 독립 PWA 패키지

`azc.kr`에 바로 올려서 쓰는 **독립 PWA(Progressive Web App)** 웹앱입니다.
피클(Pickle) 미니앱 런타임 없이 일반 웹 브라우저에서 단독으로 동작하며, 홈 화면에 설치하면 앱처럼(standalone) 열립니다.

## 구성 파일

| 파일 | 설명 |
|---|---|
| `index.html` | AZC 악보집 본체 (단일 파일, 인라인 CSS·JS·SVG 아이콘 포함) |
| `azc-logo.jpg` | 상단 로고 이미지 (원본 그대로) |
| `icon-192.png` | 192×192 PWA 아이콘 (네이비·골드 피아노 음표 엠블럼, v1.1.4~) |
| `icon-512.png` | 512×512 PWA 아이콘 (네이비·골드 피아노 음표 엠블럼, v1.1.4~) |
| `icon-maskable-512.png` | 512×512 maskable 아이콘 (네이비 배경 + 중앙 70% 안전 영역 · 여백 15%) |
| `apple-touch-icon.png` | 180×180 iOS 홈 화면 아이콘 |
| `favicon.png` | 64×64 파비콘 |
| `manifest.json` | PWA 매니페스트 (`name`/`short_name`: AZC 악보집, `display`: standalone, 테마 `#0B2149`) |
| `sw.js` | 서비스 워커 (네트워크 우선 + 캐시 폴백, 캐시 키 `azc-sheet-v1.1.4`) |
| `README.md` | 이 안내 문서 |

> `azc-sheet-pwa.zip` 압축 파일에는 위 7개 파일이 **폴더 없이 루트에 바로** 들어 있습니다. 압축을 풀어 사이트 폴더에 그대로 올리면 됩니다.

## 1. 업로드 방법

모든 경로가 상대경로(`./`, `manifest.json`, `icon-192.png` 등)라서 **어느 주소·하위 폴더 아래에서도 그대로 동작**합니다.
단, 서비스 워커(오프라인·홈 화면 설치)는 **HTTPS에서만** 동작합니다(`localhost`는 예외).

> ⚠️ **폴더명은 반드시 소문자 `sheet`로 만드세요.**
> GitHub Pages 같은 호스팅은 URL 경로의 **대소문자를 구분**합니다. 폴더를 `Sheet/`·`SHEET/`로 만들면 `https://www.azc.kr/sheet/` 주소가 404가 됩니다.
> 파일명도 소문자·대소문자를 정확히 유지하세요(`index.html`, `manifest.json`, `sw.js`, `icon-192.png`, `icon-512.png`, `azc-logo.jpg`).

### 방법 A. 기존 azc.kr 웹호스팅에 `sheet/` 폴더로 올리기 (가장 간단)

1. `azc-sheet-pwa.zip` 압축을 풉니다.
2. 기존 `azc.kr` 웹호스팅(또는 서버)의 공개 폴더(예: `public_html`, `www`) 안에 **소문자** `sheet` 폴더를 만들고, 그 안에 `index.html`, `azc-logo.jpg`, `icon-192.png`, `icon-512.png`, `manifest.json`, `sw.js`를 업로드합니다.
3. 브라우저에서 `https://www.azc.kr/sheet/` 를 열어 확인합니다.
   - `https://www.azc.kr/sheet/manifest.json` → 200 OK (JSON)
   - `https://www.azc.kr/sheet/sw.js` → 200 OK (`Content-Type: application/javascript` 또는 `text/javascript`)
4. `azc.kr`이 `www.azc.kr`로 리다이렉트되는 구성이면 `https://azc.kr/sheet/` → `https://www.azc.kr/sheet/`로 자연스럽게 이어지도록 그대로 두면 됩니다.

> FTP/파일 관리자 업로드 순서는 상관없지만, `manifest.json`·`sw.js`의 파일명은 대소문자까지 정확히 유지하세요.

### 방법 B. GitHub Pages에 `sheet/` 폴더로 올리기

1. `azc.kr` 사이트를 배포하는 GitHub 저장소(예: `azc.kr` 또는 `username.github.io` 저장소)에 **소문자 `sheet`** 폴더를 만듭니다.
2. 그 폴더 안에 압축을 푼 7개 파일을 그대로 업로드(커밋·푸시)합니다. 경로 예: `sheet/index.html`, `sheet/manifest.json`, `sheet/sw.js`, `sheet/icon-192.png`, `sheet/icon-512.png`, `sheet/azc-logo.jpg`.
3. 저장소 설정 → **Pages**에서 배포 브랜치/폴더(`/ (root)` 또는 `/docs`)와 커스텀 도메인 `www.azc.kr`을 확인합니다. (저장소 루트에 `CNAME` 파일이 `www.azc.kr`로 되어 있어야 합니다.)
4. 배포가 끝나면 `https://www.azc.kr/sheet/` 를 열어 확인합니다.
   - **주의**: GitHub Pages는 폴더명의 대소문자를 구분합니다. `Sheet/`로 올리면 `https://www.azc.kr/sheet/`로는 열리지 않으니 반드시 소문자 `sheet`로 만드세요.
   - `_platform/` 같은 숨김 폴더 참조는 이 패키지에 없으므로 별도 설정이 필요 없습니다.
5. GitHub Pages에서 `sw.js`·`manifest.json`이 올바른 타입으로 제공되지 않으면(Jekyll 비활성화 등) 저장소 루트에 `.nojekyll` 빈 파일을 추가하세요.

### 방법 C. Cloudflare Pages / Netlify

1. **Cloudflare Pages**: 대시보드 → **Workers & Pages → Create → Pages → Direct Upload**에서 `azc-sheet-pwa.zip`(또는 폴더)을 올려 배포하고, **Custom domains**에서 `www.azc.kr`에 연결합니다. 또는 기존 `azc.kr` 사이트의 배포 폴더에 `sheet/` 폴더로 넣습니다.
2. **Netlify**: [Netlify Drop](https://app.netlify.com/drop)에 폴더/zip을 끌어다 놓거나, 기존 사이트의 배포 폴더에 `sheet/` 폴더로 넣어 `https://www.azc.kr/sheet/`로 엽니다.
3. Cloudflare Pages·Netlify는 도메인/서브도메인 단위 연결이 기본이므로, `azc.kr/sheet` **하위 경로**를 그대로 유지하려면 방법 A/B(기존 호스팅·GitHub Pages)나 라우팅 규칙을 쓰세요.

## 2. 홈 화면 설치 테스트

1. **Android Chrome**: 사이트를 연 뒤 메뉴(⋮) → **앱 설치** 또는 **홈 화면에 추가** → 설치 후 홈 화면 아이콘으로 열면 주소창 없이 standalone으로 열립니다.
2. **iPhone Safari**: 사이트를 연 뒤 공유(↑) → **홈 화면에 추가** → 홈 화면 아이콘으로 열면 standalone으로 열립니다(상태 표시줄 black-translucent).
3. **PC Chrome/Edge**: 주소창 오른쪽 **설치** 아이콘을 누르거나 DevTools → Application → Manifest에서 `AZC 악보집` 이름·아이콘 192/512·`standalone` 표시를 확인합니다.
4. **오프라인 확인**: 한 번 연 뒤 비행기 모드로 바꾸고 다시 열면(또는 새로고침) 캐시된 셸이 뜹니다. DevTools → Application → Service Workers에서 `sw.js`가 **activated and is running**인지, Cache Storage에 `azc-sheet-v1`이 있는지 확인합니다.
5. **Lighthouse PWA 점검(선택)**: Chrome DevTools → Lighthouse → Progressive Web App 카테고리에서 설치 가능(installable) 여부를 확인합니다.

> 설치는 HTTPS에서만 가능합니다. `http://`에서는 화면은 열리지만 서비스 워커 등록·설치 배너가 나타나지 않습니다.

## 3. 동작·데이터 주의사항

- **개인 데이터는 서버로 전송되지 않습니다.** 악보별 연습 상태(미연습·연습중·완곡), 난이도, 누적 연습 횟수(`+1 오늘 연습`), BPM·마디 메모, 직접 추가한 악보 목록, 악보장 제목, 언어 설정은 모두 **방문자의 브라우저 `localStorage`에만** 저장됩니다. 서버·DB·계정 기능은 없습니다.
- **기기·브라우저마다 따로 저장**됩니다. 다른 기기·다른 브라우저와 자동 동기화되지 않으니, 중요한 연습 기록은 별도로 백업해 두세요.
- **브라우저 데이터를 지우면(사이트 데이터 삭제) 내용이 초기화**되고, 기본 24곡 목록과 기본 난이도·미연습 상태로 돌아갑니다.
- **기본 악보 24곡은 앱에 내장**되어 있으며, 각 곡의 Google Drive 열기 버튼·본문 링크는 고정된 `drive.google.com` 주소입니다. 악보 파일 자체는 Google Drive에 그대로 있으며 이 앱은 링크만 엽니다.
- **악보 사진 불러오기**는 방문자의 기기에서 고른 이미지 파일을 브라우저 안에서만 미리보기로 띄웁니다(서버 업로드 없음).
- **연습 진행 모드의 메트로놈 소리**는 브라우저 오디오 기능으로 기기에서 바로 재생됩니다.
- **피클 전용 기능은 정리했습니다.** "Google Drive 악보 동기화 요청"(`prompt:` 링크)은 독립 웹에서 동작하지 않으므로 제거하고, `⋮` 메뉴의 **빠른 연결**에 "Google Drive 열기" 링크와 안내 문구(새 악보는 `+` 버튼으로 직접 추가)로 바꿨습니다. 피클 호스트 아이콘(`#glyph-*`)은 인라인 SVG `<symbol>` 스프라이트로 직접 정의했고, 히어로 배경(`_platform/backdrops/d3.jpg`)은 그라데이션 배색으로 대체했습니다.
- **유지한 웹 기능**: 24곡 악보 목록, Google Drive 열기 파란색 버튼과 정적 링크, 초급·중급·고급 난이도 필터/배지/선택기, 피아노스쿨 스타일 반응형 전자악보 연습 모드(악보 사진 불러오기, 빨간 세로 커서선, A-B 주황 반복, 메트로놈, 양손/오른손/왼손, BPM, 건반 토글, 파랑/빨강 표시, 5등급 성적표), 3개국어(한국어·English·日本語) 전환, `+`·`⋮` 메뉴, 4탭 사용 가이드, Google Form **피드백 보내기**·**제휴 문의** 링크, `https://www.azc.kr` 로고 링크.
- **업데이트 배포 시**: `index.html`·`sw.js`를 바꿔 올릴 때는 `sw.js`의 `CACHE_NAME`을 `azc-sheet-v1` → `azc-sheet-v2`처럼 버전을 올려 주세요. 서비스 워커는 네트워크 우선 전략이라 온라인 상태에서 새로고침하면 바로 최신 파일을 받고, 오프라인일 때만 캐시를 씁니다.
- **업로드 zip 안에 zip을 넣지 마세요.** 압축 파일을 서버에 올리면 안 되고, 반드시 압축을 풀어 파일을 배치합니다.

## 4. 자주 겪는 문제

| 증상 | 확인할 점 |
|---|---|
| `https://www.azc.kr/sheet/` 가 404 | 폴더명·URL이 **소문자 `sheet`**인지 확인(GitHub Pages는 대소문자 구분), 7개 파일이 `sheet/` 폴더 루트에 있는지 확인 |
| 홈 화면 설치 버튼이 안 보임 | HTTPS인지, `manifest.json`·`icon-192.png`·`icon-512.png`가 200인지, `sw.js`가 200인지 확인 |
| 오프라인에서 안 열림 | 한 번 온라인으로 연 뒤 다시 시도. DevTools Application → Cache Storage에 `azc-sheet-v1`이 있는지 확인 |
| 아이콘이 안 바뀜 | 브라우저 캐시·설치된 앱 삭제 후 재설치, `sw.js` 캐시 버전 올리기 |
| 연습 기록이 사라짐 | 브라우저 사이트 데이터 삭제 또는 다른 기기·브라우저로 접속한 경우(localStorage는 기기·브라우저별 저장) |
| 언어가 안 바뀜 | `⋮` 메뉴에서 변경 후 새로고침. 값은 해당 브라우저에만 저장됨 |
| 악보가 열리지 않음 | 해당 Google Drive 파일의 공유 권한 확인, 상세창의 원본 주소(`dUrlFallback`) 확인 |

## 2026-12-23 업데이트 — PD 100곡 + 4단계 난이도 아이콘 배지 + 메트로놈·조율

- **PD 100곡(퍼블릭 도메인, Sheet Pro)**: 작곡가 사망 1955년 이전 원곡 100곡(입문 25 · 초급 25 · 중급 25 · 고급 25)을 기본 수록. 카드 배지 및 필터 칩은 `🌱 입문 · 📘 초급 · 🔥 중급 · 👑 고급`. 곡을 누르면 작곡가·사망 연도·출처(Mutopia CC0 / CC-BY-SA / IMSLP / 자체 편곡)·라이선스 안내와 Mutopia·IMSLP 링크를 보여 줍니다.
- **상단 전환 탭**: `내 악보 (24)` | `PD 100곡`.
- **메트로놈 강화**: BPM 30~240 슬라이더·±1/±5 스텝, 탭 템포, 박자 2/4·3/4·4/4·6/8, 첫 박 강세, 시각 박자 LED.
- **조율 기준음 · A키**: 440/442/432/415Hz 선택 + ±1Hz(400~460Hz), A2·A3·A4·A5·C4 사인/트라이앵글 톤(페이드 인·아웃), 정지 및 30초 자동 정지.
- **캐시 키**: `azc-sheet-v2`.
