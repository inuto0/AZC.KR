# AZC.KR GitHub Pages — Red / Blue Brand Revision

새 AZC 로고의 Navy · Blue · Red를 기준으로 전체 디자인 시스템을 재구성한 정적 웹사이트입니다.

## 주요 변경 사항

- 새 AZC 로고 교체 및 흰 배경 제거
  - `assets/azc-logo-header.png`: Header 전용 가로 로고
  - `assets/azc-logo-full.png`: Hero · Footer용 URL 포함 로고
  - `assets/favicon.png`: 심볼 전용 Favicon
- 전체 CSS 컬러 토큰 변경
  - Main: `#F7F9FC`
  - Alternate: `#EEF3F8`
  - Corporate Navy: `#073568`
  - AZC I Blue: `#1670E8`
  - AZC X Red: `#F32020`
- White / Light Blue Gray 중심의 Hero, Header, Footer 재설계
- 모바일 메뉴, 현재 메뉴 표시, 스크롤 Reveal, 문의 폼 검증, AZC X Beta 모달 유지
- 반응형, 키보드 탐색, reduced-motion 대응

## 파일 구성

```text
azc-kr-revised/
├── index.html
├── styles.css
├── script.js
├── README.md
├── .nojekyll
└── assets/
    ├── azc-logo-header.png
    ├── azc-logo-full.png
    └── favicon.png
```

## GitHub Pages 배포

1. 이 폴더 안의 파일을 GitHub 저장소 최상위에 업로드합니다.
2. 저장소의 **Settings → Pages**로 이동합니다.
3. **Deploy from a branch**를 선택합니다.
4. Branch는 `main`, Folder는 `/(root)`로 설정합니다.
5. 기존 사이트를 교체할 때는 `index.html`, `styles.css`, `script.js`, `assets/`를 함께 덮어씁니다.

## 운영 전 연결할 항목

현재 문의 및 Beta 신청 Form은 프런트엔드 검증 데모입니다. 운영 전 아래 중 하나와 연결하세요.

- Google Forms / Google Sheets
- Formspree
- 자체 API / Serverless Function

`index.html`의 `contact@azc.kr`은 실제 수신 주소가 확정되면 변경하세요.

## 로컬 확인

```bash
python3 -m http.server 8000
```

브라우저에서 `http://localhost:8000`을 엽니다.
