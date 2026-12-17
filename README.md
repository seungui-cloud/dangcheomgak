# 당첨각

이벤트 응모 폼에 내 정보를 채워 주고, 마감일과 당첨 발표일을 관리하는 서비스입니다.

## 실행

```bash
npm install
npm run dev      # http://localhost:3210
```

Chrome에서 `chrome://extensions` → 개발자 모드 → "압축해제된 확장 프로그램을 로드합니다" → `extension` 폴더를 선택합니다.

## 구조

| 위치 | 역할 |
|---|---|
| `src/data/events.ts` | **운영자가 관리하는 이벤트 목록.** 여기에 추가하고 배포하면 사용자에게 알림이 감 |
| `src/` | 웹 (이벤트 목록, 응모 기록, 내 정보) |
| `extension/autofill.js` | 자동 입력 엔진. 확장 프로그램 API와 무관해 앱 WebView에서도 쓸 수 있음 |
| `extension/background.js` | 한 시간마다 `/events.json`을 읽어 새 이벤트를 알림 |
| `extension/popup.*`, `bridge.js` | 확장 프로그램 화면, 사이트와의 정보 동기화 |

내 정보와 응모 기록은 브라우저에만 저장하며 서버로 보내지 않습니다.
동의 체크, 캡차, 인증번호, 제출은 자동으로 처리하지 않습니다.

## 검증

```bash
npm run lint && npm test          # 설치된 Chrome 필요
npm run build && npm start        # 다른 터미널에서 ↓
npm run test:e2e
```

## 배포

`main`에 푸시하면 Vercel이 https://dangcheomgak.vercel.app 에 배포합니다.

`extension/`은 개발용(localhost)이고, 사용자가 받는 파일은 `public/dangcheomgak-extension.zip`입니다.
`extension/`을 고쳤다면 푸시하기 전에 다시 묶어야 합니다.

```bash
npm run pack:extension
SITE_URL=https://새주소 npm run pack:extension   # 주소가 바뀐 경우
```
