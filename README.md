# 당첨각

이벤트 응모 폼에 내 정보를 채워 주고, 마감일과 당첨 발표일을 관리하는 서비스입니다.

## 실행

```bash
npm install
npm run dev      # http://localhost:3210
```

사이트의 기능(이벤트 목록, 응모, 내 정보)은 안드로이드 앱 안에서만 보입니다. 일반 브라우저로 열면 앱 소개·설치 페이지(`/install`)가 나옵니다(`src/proxy.ts`, User-Agent의 `DangcheomgakApp`으로 구분). 개인정보처리방침(`/privacy`)과 계정 삭제(`/account`)는 웹에서도 열립니다.
브라우저로 앱 화면을 보려면 User-Agent에 `DangcheomgakApp`을 덧붙입니다(테스트도 그렇게 합니다).

확장 프로그램(`extension/`)은 앱이 확인 화면과 입력 코드를 가져다 쓰므로 그대로 둡니다. 개발 중에 써 보려면 Chrome에서 `chrome://extensions` → 개발자 모드 → "압축해제된 확장 프로그램을 로드합니다" → `extension` 폴더를 선택합니다.

## 구조

| 위치 | 역할 |
|---|---|
| `src/data/events.ts` | **운영자가 관리하는 이벤트 목록.** 여기에 추가하고 배포하면 사용자에게 알림이 감 |
| `src/` | 웹 (이벤트 목록, 응모 기록, 내 정보) |
| `extension/autofill.js` | 자동 입력 엔진. 확장 프로그램 API와 무관해 앱 WebView에서도 쓸 수 있음 |
| `extension/background.js` | 한 시간마다 `/events.json`을 읽어 새 이벤트를 알림 |
| `extension/popup.*`, `bridge.js` | 확장 프로그램 화면, 사이트와의 정보 동기화 |

내 정보(이름, 전화번호 등)는 브라우저에만 저장하며 서버로 보내지 않습니다.
카카오 로그인을 하면 카카오 회원번호와 이벤트별 참여 상태만 서버에 저장합니다.
동의 체크, 캡차, 인증번호, 제출은 자동으로 처리하지 않습니다.

## 검증

```bash
npm run lint && npm test          # 설치된 Chrome 필요
npm run build && npm start        # 다른 터미널에서 ↓
npm run test:e2e
```

## 자동 응모

`src/data/events.ts`의 이벤트에 `auto`(설명서)를 넣으면 "자동 응모하기" 버튼이 나타납니다. 사용자가 확장 프로그램의 확인 화면에서 내용을 적고 동의하면 입력과 제출까지 진행합니다.

- 공고에 자동 참여 금지 문구가 없고, 본인인증이나 로그인이 없는 폼에만 넣습니다.
- 폼이 설명서와 다르면 제출하지 않고 멈춥니다.
- `npm run test:apply`는 가짜 폼으로 시험하며 실제 사이트에는 접속하지 않습니다.

## 안드로이드 앱

`android-app/`에 있습니다. 사이트를 보여 주면서 이벤트 페이지 열기, 자동 입력, 자동 응모, 새 이벤트 알림을 더합니다.
확인 화면과 입력 코드는 빌드할 때 `extension/`에서 가져오므로 한 곳만 고치면 됩니다.

```bash
cd android-app
./gradlew assembleSiteRelease   # 사이트용 APK: app/build/outputs/apk/site/release/app-site-release.apk
./gradlew bundlePlayRelease    # Play용 AAB(업로드 키 필요): app/build/outputs/bundle/playRelease/app-play-release.aab
```

지금은 시험용 키로 서명합니다. Play 스토어에 올리기 전에 전용 키로 바꿔야 하며, 키 파일은 저장소에 넣지 않습니다.

## 로그인 설정

아래 환경 변수가 모두 있어야 로그인 버튼이 나타납니다. 테이블은 배포할 때 자동으로 만들어집니다.

| 이름 | 내용 |
|---|---|
| `DATABASE_URL` | Postgres 접속 주소 (Vercel에서 Neon을 연결하면 자동 등록) |
| `KAKAO_CLIENT_ID` | 카카오 REST API 키 |
| `KAKAO_CLIENT_SECRET` | 카카오 클라이언트 시크릿 |
| `CONTACT_EMAIL` | 개인정보처리방침에 공개되는 문의 이메일 |

`npm run build && npm run test:login`은 가짜 카카오 서버와 임시 DB로 로그인 흐름을 검증합니다.

## 배포

`main`에 푸시하면 Vercel이 https://dangcheomgak.vercel.app 에 배포합니다.

`extension/`은 개발용(localhost)이고, 사용자가 받는 파일은 `public/dangcheomgak-extension.zip`입니다.
`extension/`을 고쳤다면 푸시하기 전에 다시 묶어야 합니다.

```bash
npm run pack:extension
SITE_URL=https://새주소 npm run pack:extension   # 주소가 바뀐 경우
```
