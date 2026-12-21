# AZC.KR Project History

> 프로젝트 연속 작업을 위한 이력 초안  
> 작성 기준일: 2026-12-20 (KST)  
> 상태: Draft. 이 문서의 상태 정보는 작성 시점 기준이며, GitHub 및 배포 현황은 재개 시 확인해야 합니다.

## 1. 프로젝트 개요

- **프로젝트:** AZC.KR
- **웹사이트:** https://www.azc.kr
- **GitHub 저장소:** https://github.com/inuto0/AZC.KR
- **목표:** AZC I(AI·웹/자동화 서비스) 및 AZC X(주식·ETF 데이터 분석 서비스)를 소개하는 웹사이트를 안정적으로 개발·운영
- **개발 방식:** VS Code + GitHub Copilot Cloud를 활용한 AI 보조 개발, 변경사항 검토 후 Pull Request(PR) 병합

## 2. 개발·배포 환경

| 구성 요소 | 현재까지 확인된 내용 |
|---|---|
| 코드 저장소 | `inuto0/AZC.KR` |
| 웹 기술 | 정적 HTML, CSS, JavaScript |
| 주요 파일 | `index.html`, `styles.css`, `script.js`, `assets/`, `AGENTS.md` |
| 편집·AI | VS Code, GitHub Copilot Cloud |
| 배포 | GitHub Pages, `main` 브랜치의 저장소 루트 사용(이전 Copilot 확인 결과) |
| 도메인/DNS | Cloudflare 사용 |
| Cloudflare Workers Builds | 중복 자동 빌드 비활성화 설정 수행 |
| 로컬 미리 보기 | Python HTTP 서버, `127.0.0.1:8765` |

**주의:** Cloudflare의 Workers 자동 빌드 비활성화는 Worker 삭제 또는 DNS 해제를 뜻하지 않습니다. 실제 도메인이 어떤 호스팅에 연결되는지는 배포 변경 시 다시 확인합니다.

## 3. 주요 진행 이력

### A. GitHub 및 VS Code 연결

1. GitHub 저장소 `inuto0/AZC.KR` 확인.
2. VS Code에서 저장소 파일과 Copilot Cloud 작업 세션 확인.
3. Windows에 Git for Windows 설치 및 `git --version` 정상 실행 확인.
4. 로컬 기본 저장소 경로 확인: `C:\Users\chohyu\.copilot\repos\AZC.KR`.
5. Copilot 작업 폴더들이 `C:\Users\chohyu\.copilot\repos\copilot-worktrees\AZC.KR` 아래에 별도로 존재함을 확인.

### B. Cloudflare 배포 오류 진단

- 이전 Cloudflare 실패 로그: `npx wrangler preview` 실행 중 `previews` 블록 누락 오류.
- Copilot 분석: 정적 사이트의 GitHub Pages 배포와 Cloudflare Workers 빌드 설정이 혼재.
- GitHub Pages를 유지하고 Cloudflare Workers의 중복 자동 빌드를 비활성화.
- 이후 사용자가 `www.azc.kr` 접속 정상이라고 확인.
- 이전 로그의 `wrangler preview`와 나중 설정 화면의 `wrangler deploy`가 달랐음. 설정 변경 이력은 미확인.

### C. 모바일 반응형 개선

- 대상: 375px 모바일, 768px 태블릿, 1440px 데스크톱.
- 서비스 카드 간격·높이, 버튼 터치 영역, 가격표 레이아웃, 가독성 개선.
- 모바일 한글 설명에서 `데이터` 단어가 나뉘는 문제를 검토하고 `word-break: keep-all` 등으로 개선.
- 모바일 375px에서 `인사이트로` 앞에 줄바꿈을 적용하고 태블릿/데스크톱에서는 숨기도록 `index.html` 및 `styles.css` 수정.
- 사용자가 Copilot 미리 보기 화면에서 모바일 표시를 확인함.
- Copilot 보고: 기존 링크 31개 유지, 모바일 메뉴 확인, 375/768/1440px에서 가로 넘침 없음, `git diff --check` 통과. 이는 Copilot 보고이며 별도 자동 CI 검사는 등록되지 않았음.

### D. 로컬 미리 보기 문제 해결

- Copilot Cloud의 `127.0.0.1:8765`와 VS Code Browser가 다른 실행 환경이어서 `ERR_CONNECTION_REFUSED` 발생.
- VS Code Ports의 8765 전달도 실패.
- Windows PowerShell에서 로컬 저장소로 이동하여 다음 명령 실행:

```powershell
cd "C:\Users\chohyu\.copilot\repos\AZC.KR"
py -m http.server 8765 --bind 127.0.0.1
```

- Windows Edge/Chrome에서 `http://127.0.0.1:8765/` 접속 정상 확인.
- **주의:** Copilot Cloud 세션의 미반영 변경사항이 Windows 로컬 폴더에 자동 반영된다고 가정하지 말 것.

## 4. Pull Request 이력 및 마지막 상태

### PR #3: Improve AZC.KR Mobile Responsive Layout

- **URL:** https://github.com/inuto0/AZC.KR/pull/3
- **소스 브랜치:** `feature/mobile-responsive-layout`
- **대상 브랜치:** `main`
- **포함 파일:** `index.html`, `styles.css` (PR 화면에서 2개 파일 확인)
- **요약:** 모바일·태블릿 레이아웃 조정 및 모바일 한글 줄바꿈 개선.
- **GitHub 화면 확인:** PR Open, 커밋 1개, 충돌 없음, 자동 병합 가능, Checks 0개, 해당 브랜치 미배포.
- **마지막 확인 시점:** 사용자가 GitHub의 **Confirm merge** 버튼이 표시된 화면을 공유함.
- **중요:** **Confirm merge를 실제로 클릭했는지, PR이 Merged가 되었는지, GitHub Pages 배포가 성공했는지는 아직 확인되지 않음.**

기존 PR #2는 이전 작업에서 병합 완료된 것으로 확인되었으나, 세부 변경 이력은 이 문서에 별도로 검증하지 않았습니다.

## 5. 다음 작업 체크리스트

1. [ ] GitHub에서 PR #3의 최신 상태 확인: Open / Merged / Closed.
2. [ ] 아직 Open이면 `Files changed`와 병합 가능 여부 재확인 후 사용자 승인하에 병합.
3. [ ] GitHub Actions/Pages 배포 완료 여부 확인. **Checks 0개는 통과를 의미하지 않음.**
4. [ ] 실제 `https://www.azc.kr`에서 모바일 375px 줄바꿈 및 AZC I/AZC X 버튼 확인.
5. [ ] 768px·1440px 화면과 링크·메뉴 동작 점검.
6. [ ] 필요한 경우 프로젝트 이력과 `AGENTS.md` 개발 지침 갱신.
7. [ ] 이후 SEO, 성능, 접근성, 고객 문의·베타 신청 동선 개선을 우선순위에 따라 진행.

## 6. 작업 원칙

- 기존 브랜드, 색상, 콘텐츠, 링크, 도메인/CNAME 설정 보존.
- 변경 전 파일과 브랜치 확인, 관련 없는 파일 수정 금지.
- AI의 테스트 보고와 실제 브라우저·CI 결과 구분.
- 운영 변경은 **분석 → 수정 → 미리 보기 → diff 검토 → PR → 병합 → 배포 확인** 순서.
- PR 생성과 병합은 서로 다른 단계. 사용자 승인 없이 운영 사이트 변경 금지.
- AZC X의 핵심 분석 로직·비밀키·민감한 설정은 공개 GitHub Pages 저장소에 포함하지 않기.
- 한 번에 한 단계씩 진행하고 필요하면 화면 캡처로 확인.

## 7. 새 대화에서 재개할 때 사용할 문구

> AZC.KR 프로젝트 이어서 진행하자. `PROJECT_HISTORY.md`를 기준으로 작업 이력을 확인하고, 먼저 GitHub PR #3의 실제 병합 상태와 GitHub Pages 배포 상태를 확인해 줘. 기존 사이트를 임의로 수정하지 말고 한 단계씩 안내해 줘.

---

Please verify that the generated content or code is accurate and double-check it before saving or finalized output.

---

## 2026-12-21 — SEO 최적화 작업 (AZC.KR 홈페이지)

### 목표
기존 디자인·모바일 반응형·JavaScript 기능은 변경하지 않고, 검색엔진 노출을 위한 SEO 설정만 추가한다.

### 완료한 작업

| 순서 | 작업 | 결과 |
|---|---|---|
| 1 | 홈페이지 1차 SEO 진단 | Title이 브랜드 문구 중심(`AZC — Analyze. Build. Connect.`)이고 canonical, Open Graph, Twitter Card가 없음을 확인 |
| 2 | `index.html` `<head>` 메타태그 개선 | Title, Description, robots, canonical, Open Graph, Twitter Card 적용 (Commit `2f6f180`) |
| 3 | `sitemap.xml`, `robots.txt` 추가 | 저장소 최상위 폴더에 추가. 업로드 시 파일명이 `... 다운로드.xml/txt`로 저장되어 정상 이름으로 수정 |
| 4 | Google Search Console 등록 | `azc.kr` 도메인 속성 등록 및 소유권 확인 |
| 5 | Sitemap 제출 | `https://www.azc.kr/sitemap.xml` 상태 "성공", 발견된 페이지 1개 |
| 6 | URL 검사 및 색인 요청 | `https://www.azc.kr/` Google 등록 확인, 색인 생성 요청 완료 |
| 7 | JSON-LD 구조화 데이터 추가 | Organization, WebSite, WebPage, Service(AZC I), Service(AZC X) 5개 블록 (Commit `5834fd2`) |
| 8 | Schema.org Validator 검증 | 오류 0개, 경고 0개, 최상위 항목 3개(WebPage 1, Service 2) |

### 적용 값

- **Title**: `AZC | AI 자동화·웹사이트 제작·주식 및 ETF 분석`
- **Canonical**: `https://www.azc.kr/`
- **Open Graph / Twitter 이미지**: `https://www.azc.kr/assets/azc-logo-full.png`
- **Sitemap**: 홈페이지(`https://www.azc.kr/`) 1개 URL만 포함
- **robots.txt**: 전체 허용 + Sitemap 위치 안내
- **JSON-LD**: AZC X의 내부 알고리즘·계산식은 포함하지 않음

### 작업 중 발생한 문제와 교훈

1. **`<head>` / `<body>` 중복**: 기존 코드를 교체하지 않고 새 코드를 아래에 추가해 `<head>`가 두 번 생김. 교체 시 기존 범위를 먼저 삭제할 것.
2. **`<body>` 및 Header 누락**: 중복을 정리하다가 `<body>`와 Header가 빠짐. 저장 전에 `<head>`, `</head>`, `<body>` 개수를 확인할 것.
3. **JSON-LD 구문 오류**: 복사하는 과정에서 대괄호 `[`가 사라지거나 `"[https://...`로 변형됨. 이후 `index.html` 전체를 다시 만들어 교체하는 방식으로 해결.
4. **파일 업로드 이름 오류**: 다운로드한 파일명에 `다운로드`가 붙음. 업로드 후 GitHub에서 이름 확인 필요.
5. **Validator 표시 방식**: Organization과 WebSite는 다른 항목이 `@id`로 참조하므로 최상위에 별도로 나타나지 않음. 오류·경고 0개면 정상.

### 작업 원칙 (유지)

- 기존 디자인과 기능을 변경하지 않는다.
- GitHub 수정 시 **저장(Commit) 전에 화면 또는 전체 코드를 확인**한다.
- 큰 수정은 전체 파일을 다시 만들어 통째로 붙여넣는 방식을 우선한다.
- AZC X의 알고리즘·소스 데이터·수식·내부 프롬프트는 공개하지 않는다.

### 다음 작업 후보

- [x] JSON-LD 반영 후 Search Console에서 `https://www.azc.kr/` 색인 재요청 (2026-12-21 완료)
- [ ] 며칠 후 Search Console에서 색인 상태와 검색 실적(노출·클릭) 확인
- [ ] AZC I / AZC X 질문·답변(FAQ) 콘텐츠 추가 (GEO 대응)
- [ ] AZC I, AZC X 별도 페이지 구성 검토 (페이지 추가 시 sitemap.xml 갱신)
- [ ] 소셜 공유 이미지(1200x630 권장) 별도 제작 검토

### 참고

- 구조화 데이터와 SEO 설정이 검색 순위 상승이나 특별한 검색 결과 표시를 보장하지는 않는다.
- 이 기록은 대화에서 확인된 내용만 포함한다. 실제 배포 화면과 모바일 표시는 사용자가 확인한 범위만 반영했다.

Please verify that the generated content or code is accurate and double-check it before saving or finalized output.

