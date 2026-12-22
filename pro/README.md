# AZC X PRO — 독립 PWA 패키지

`azc.kr`에 바로 올려서 쓰는 **독립 PWA(Progressive Web App)** 웹앱입니다.
피클(Pickle) 미니앱 런타임 없이 일반 웹 브라우저에서 단독으로 동작하며, 홈 화면에 설치하면 앱처럼(standalone) 열립니다.

## 구성 파일

| 파일 | 설명 |
|---|---|
| `index.html` | AZC X PRO 본체 (단일 파일, 인라인 CSS·JS·SVG 아이콘 포함) |
| `azc-logo.jpg` | 상단 로고 이미지 (원본 그대로) |
| `icon-192.png` | 192×192 PWA 아이콘 (흰 배경, 로고 중앙 패딩) |
| `icon-512.png` | 512×512 PWA 아이콘 (흰 배경, 로고 중앙 패딩) |
| `manifest.json` | PWA 매니페스트 (`name`/`short_name`: AZC X PRO, `display`: standalone, 테마 `#0B2149`) |
| `sw.js` | 서비스 워커 (네트워크 우선 + 캐시 폴백, 캐시 키 `azcx-pro-v1`) |
| `README.md` | 이 안내 문서 |

> `azc-x-pro-pwa.zip` 압축 파일에는 위 파일들이 **폴더 없이 루트에 바로** 들어 있습니다. 압축을 풀어 사이트 폴더에 그대로 올리면 됩니다.

## 1. 업로드 방법

앱의 매니페스트, 아이콘, 로고, 서비스 워커 경로와 설치 범위는 `/pro/`로 고정되어 있습니다. 파일을 사이트의 `/pro/` 디렉터리에 배치하면 `https://www.azc.kr/pro/`에서 동작합니다.
단, 서비스 워커(오프라인·홈 화면 설치)는 **HTTPS에서만** 동작합니다(`localhost`는 예외).

### 방법 A. 기존 azc.kr 웹호스팅에 `azc.kr/pro`로 올리기 (가장 간단)

1. `azc-x-pro-pwa.zip` 압축을 풉니다.
2. 기존 `azc.kr` 웹호스팅(또는 서버)의 공개 폴더(예: `public_html`, `www`) 안에 `pro` 폴더를 만들고, 그 안에 `index.html`, `azc-logo.jpg`, `icon-192.png`, `icon-512.png`, `manifest.json`, `sw.js`를 업로드합니다.
3. 브라우저에서 `https://www.azc.kr/pro/` 를 열어 확인합니다.
   - `https://www.azc.kr/pro/manifest.json` → 200 OK (JSON)
   - `https://www.azc.kr/pro/sw.js` → 200 OK (`Content-Type: application/javascript` 또는 `text/javascript`)
4. `azc.kr`이 `www.azc.kr`로 리다이렉트되는 구성이면 `https://azc.kr/pro/` → `https://www.azc.kr/pro/`로 자연스럽게 이어지도록 그대로 두면 됩니다.

> FTP/파일 관리자 업로드 순서는 상관없지만, `manifest.json`·`sw.js`의 파일명은 대소문자까지 정확히 유지하세요.

### 방법 B. Cloudflare Pages

> 이 패키지는 `/pro/` 경로에 고정되어 있습니다. 서브도메인 루트(`https://pro.azc.kr/`)에 그대로 올리려면 파일을 `/pro/` 아래에 배치하거나 앱의 경로 설정을 별도로 변경해야 합니다.

1. Cloudflare 대시보드 → **Workers & Pages → Create → Pages → Direct Upload(직접 업로드)**.
2. 프로젝트 이름을 `azc-x-pro`로 짓고, `azc-x-pro-pwa` 폴더(또는 `azc-x-pro-pwa.zip`)를 끌어다 놓아 배포합니다.
3. 배포되면 `https://azc-x-pro.pages.dev` 같은 주소가 나옵니다.
4. **Custom domains** 탭에서 `pro.azc.kr`을 연결하면 `https://pro.azc.kr/`로 쓸 수 있습니다.
   - Cloudflare Pages는 도메인 **하위 경로(`azc.kr/pro`)** 가 아니라 도메인/서브도메인 단위로 연결됩니다. `azc.kr/pro` 경로를 유지하고 싶으면 방법 A(기존 호스팅)나 Cloudflare Worker 라우팅을 쓰세요.
   - 기존 DNS가 다른 곳에 있으면 Cloudflare가 안내하는 CNAME 레코드(`pro` → `azc-x-pro.pages.dev`)를 추가합니다.
5. `_headers` 같은 별도 설정 없이도 `manifest.json`, `sw.js`가 올바른 타입으로 제공됩니다.

### 방법 C. Netlify

> 이 패키지는 `/pro/` 경로에 고정되어 있습니다. 서브도메인 루트에 그대로 올리려면 파일을 `/pro/` 아래에 배치하거나 앱의 경로 설정을 별도로 변경해야 합니다.

1. [Netlify Drop](https://app.netlify.com/drop)에 `azc-x-pro-pwa` 폴더(또는 `azc-x-pro-pwa.zip`)를 끌어다 놓습니다. (또는 Git 저장소의 Publish directory를 폴더 루트로 지정)
2. 배포 주소가 나오면 **Domain management → Add a domain**에서 `pro.azc.kr` 같은 서브도메인을 연결하거나, 기존 사이트가 있다면 그 사이트의 배포 폴더에 이 파일들을 넣습니다.
3. Netlify 역시 하위 경로(`azc.kr/pro`) 단위 호스팅은 지원하지 않으므로, `azc.kr/pro`를 유지하려면 기존 호스팅(방법 A)이나 리다이렉트/프록시 규칙을 사용하세요.

### 방법 D. 기존 사이트(azc.kr) 안에 `pro/` 폴더로 배포

예: Git 저장소·정적 사이트 생성기를 쓰고 있다면 저장소에 `pro/` 폴더를 만들고 이 파일들을 넣어 `https://www.azc.kr/pro/`로 배포하면 됩니다. (별도 빌드 설정 불필요)

## 2. 홈 화면 설치 테스트

1. **Android Chrome**: 사이트를 연 뒤 메뉴(⋮) → **앱 설치** 또는 **홈 화면에 추가** → 설치 후 홈 화면 아이콘으로 열면 주소창 없이 standalone으로 열립니다.
2. **iPhone Safari**: 사이트를 연 뒤 공유(↑) → **홈 화면에 추가** → 홈 화면 아이콘으로 열면 standalone으로 열립니다(상태 표시줄 black-translucent).
3. **PC Chrome/Edge**: 주소창 오른쪽 **설치** 아이콘을 누르거나 DevTools → Application → Manifest에서 `AZC X PRO` 이름·아이콘 192/512·`standalone` 표시를 확인합니다.
4. **오프라인 확인**: 한 번 연 뒤 비행기 모드로 바꾸고 다시 열면(또는 새로고침) 캐시된 셸이 뜹니다. DevTools → Application → Service Workers에서 `sw.js`가 **activated and is running**인지, Cache Storage에 `azcx-pro-v1`이 있는지 확인합니다.
5. **Lighthouse PWA 점검(선택)**: Chrome DevTools → Lighthouse → Progressive Web App 카테고리에서 설치 가능(installable) 여부를 확인합니다.

> 설치는 HTTPS에서만 가능합니다. `http://`에서는 화면은 열리지만 서비스 워커 등록·설치 배너가 나타나지 않습니다.

## 3. 동작·데이터 주의사항

- **개인 데이터는 서버로 전송되지 않습니다.** 보유종목, 거래 내역, 메모, 별표, 언어·통화·배당세 설정은 모두 **방문자의 브라우저 `localStorage`에만** 저장됩니다. 서버·DB·계정 기능은 없습니다.
- **기기·브라우저마다 따로 저장**됩니다. 다른 기기·다른 브라우저와 자동 동기화되지 않으니, 개인 기록은 중요한 내용을 별도로 백업해 두세요.
- **브라우저 데이터를 지우면(사이트 데이터 삭제) 내용이 초기화**되고, 처음 방문한 것처럼 **예시 20종목**과 예시 위험요인·2027 플랜이 다시 채워집니다.
- **첫 화면은 예시 데이터로 채워져 있습니다.** 최초 방문 시 `localStorage`가 비어 있으면 샘플 20종목(NVDA, 삼성전자, SK하이닉스, MSFT 등), 예시 위험요인·플랜, 예시 거래 1건(엔비디아 매수)이 자동으로 들어갑니다. 방문자는 자유롭게 수정·삭제·추가할 수 있습니다.
- **예시 종목의 점수·공정가·모멘텀은 고정된 참고용 샘플**이며 실시간 시세가 아닙니다. 모든 투자 판단의 책임은 사용자에게 있습니다.
- **피클 전용 기능은 정리했습니다.** "전일 종가 갱신하기", "AZCx_Master 시트 열기/최신 시트 기준 갱신 요청", "종목 최신 리포트 다시 돌리기", 신규 종목 자동 계산 요청(`prompt:` 링크)은 독립 웹에서 동작하지 않으므로 제거하거나 `www.azc.kr` 안내·일반 토스트/직접 추가 안내로 바꿨습니다.
- **유지한 웹 기능**: `www.azc.kr` 로고 링크, 3개국어(한국어·English·日本語) 전환, `+`·`⋮` 메뉴, 사용 가이드, 위험요인·2027 플랜 탭, 종목 상세·보유 현황/거래 내역 시트, Google Form **피드백 보내기**·**제휴 문의** 링크.
- **업데이트 배포 시**: `index.html`·`sw.js`를 바꿔 올릴 때는 `sw.js`의 `CACHE_NAME`을 `azcx-pro-v1` → `azcx-pro-v2`처럼 버전을 올려 주세요. 서비스 워커는 네트워크 우선 전략이라 온라인 상태에서 새로고침하면 바로 최신 파일을 받고, 오프라인일 때만 캐시를 씁니다.
- **업로드 zip 안에 zip을 넣지 마세요.** 압축 파일을 서버에 올리면 안 되고, 반드시 압축을 풀어 파일을 배치합니다.

## 4. 자주 겪는 문제

| 증상 | 확인할 점 |
|---|---|
| 홈 화면 설치 버튼이 안 보임 | HTTPS인지, `manifest.json`·`icon-192.png`·`icon-512.png`가 200인지, `sw.js`가 200인지 확인 |
| 오프라인에서 안 열림 | 한 번 온라인으로 연 뒤 다시 시도. DevTools Application → Cache Storage에 `azcx-pro-v1`이 있는지 확인 |
| 아이콘이 안 바뀜 | 브라우저 캐시·설치된 앱 삭제 후 재설치, `sw.js` 캐시 버전 올리기 |
| 예시 종목으로 되돌리고 싶음 | 브라우저 사이트 데이터 삭제(= localStorage 초기화) 후 새로고침 |
| 언어·통화가 안 바뀜 | `⋮` 메뉴에서 변경 후 새로고침. 값은 해당 브라우저에만 저장됨 |
