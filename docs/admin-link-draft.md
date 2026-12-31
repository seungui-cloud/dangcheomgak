# admin 링크 → 자동 초안 (이벤트 + 자동응모) 설계

admin에서 **이벤트 링크를 붙이면 그 링크를 읽어 이벤트 정보 + 자동응모(`auto.recipe`) 초안을 자동 작성**하고, 사람이 점검·승인한 뒤 발행하는 기능의 설계 문서.

> 수집 크롤러(소스에서 링크 자동 발굴)는 이 기능 위에 얹는 **이후 선택 단계(P4)**. 이 문서의 1차 범위는 "사람이 링크를 붙이는" 반자동 흐름.

## 원칙 (안전)
- **무인 발행 금지.** 초안 → 에뮬레이터 점검 → 사람 승인 → 발행. 자동응모 초안은 **점검 통과 전 승인 불가.**
- **우회 금지.** 캡차·로그인·운영자 차단은 감지해서 **'수동'으로 자동 분류**(우회 설계를 넣지 않음).
- **읽기만.** 드래프트 중 제출·개인정보 입력 없음. 네이버 걷기도 '첫 보기 클릭'으로 넘기기만, 사용자 PII를 읽는 사이트로 보내지 않음.
- **중복 차단.** `applyUrl`/제목으로 기존 CATALOG 대조.

## 확정 결정
1. **실행 위치:** 리더·헤드리스·LLM 호출은 **로컬 워커**(지금 `scripts/preview-event.mjs`·에뮬레이터가 도는 자리)에서 실행. admin(웹)은 결과만 받아 표시. → 점검 환경과 같아 연동이 깔끔.
2. **LLM:** **Anthropic API 직접**(`ANTHROPIC_API_KEY`, 로컬 워커 `.env`, 커밋 금지). 모델 = **Haiku 기본(추출·분류 최저가)**, 구조가 애매한 어려운 폼만 **Sonnet 승격**. (빌드 시 최신 버전으로: 현재 Haiku 5.5 / Sonnet 5.6.) 토큰량 적어 이벤트당 센트 단위.
3. **점검:** 1차는 **수동 '점검' 버튼**(에뮬레이터 제출 직전 확인), 이후 자동 점검으로 확장.
4. **드래프트 저장:** DB 테이블 **`event_drafts`**(여러 링크를 큐로 쌓아 검토).

## 사용자 흐름
```
admin → [링크 붙여넣기] → (로컬 워커가 읽는 중…) → 초안(이벤트+레시피+경고) 표시
      → 칸 수정(admin-draft의 parseValue/formatValue 재사용)
      → [에뮬레이터 점검] → 통과/스크린샷 확인
      → [승인·발행] → DB (source="admin")
```

## 구성요소 (실제 경로)

### 백엔드 라우트
`src/app/api/admin/draft-from-link/route.ts` — `checkAdmin`(src/server/admin.ts)로 보호.
- 입력 `{ url }` → 로컬 워커에 작업 의뢰(큐/직접 호출) → 결과 `{ event, recipe, kind, warnings[], confidence, status }`를 `event_drafts`에 저장하고 반환.
- 네이버 걷기는 느리니 **비동기 잡**(admin "읽는 중…" 폴링). google·html은 인라인 가능.

### 로컬 워커 (리더 호스트)
`scripts/draft-from-link.mjs` (신규) — preview와 같은 로컬 환경에서 실행. 분류기 → 리더 → 이벤트 필드 추출(Anthropic) → `checkEvent`(형식) → 초안 반환.

### 분류기
호스트·패턴 + 가벼운 fetch로 종류 판정:
- `docs.google.com/forms`·`forms.gle` → **google**
- `form.naver.com`·`naver.me` → **naver**
- 그 외 fetch: `<form>`+입력칸 → **html** / reCAPTCHA·로그인 리다이렉트 → **차단(수동)** / 없음 → **unknown**

### 리더 4종 (`src/server/readers/` 또는 워커 모듈)
| 리더 | 방식 | 산출 |
|---|---|---|
| `google-form` | fetch → 페이지 내 `FB_PUBLIC_LOAD_DATA_` JSON 파싱(질문·보기·필수 포함), `/closedform` 마감 감지 | `auto.questions` + recipe(`entry.*` 타깃) |
| `naver-form` | **playwright-core**(이미 의존성)로 렌더 → 페이지별(`#nsv_page_control_next`) 진행 `N/M`·질문 legend·보기 label·응모칸(`...respondent_input`)·동의 id(`...personal-info-agree-v2-N-0`)·제출(`#nsv_page_control_submit`) 추출. 필수칸은 첫 보기 눌러 넘김. 로그인(`nid.naver.com`) 감지 시 수동 | `recipe.pages[]` + `auto.questions`(보기) |
| `html-form` | fetch(또는 JS면 playwright) → `<form>` 입력칸을 이름/placeholder/label로 내 정보(name/phone/email)·주관식·동의에 매핑 | recipe + fields |
| `event-fields` | 안내 페이지 텍스트 → **Anthropic(Haiku)**가 제목·주최·상품·마감·마감시각·발표·방식·대상 추출(필드별 신뢰도) | CatalogEvent 필드 |

> 구조 파싱은 결정적 코드(구글 임베디드·네이버 DOM)가 담당, **애매한 이벤트 필드만** LLM. 이것이 비용·정확도 최적.

### 검증·점검 게이트
- `checkEvent`(src/lib/event-check.ts)로 형식 검증 + 경고.
- 새 레시피 점검: 모든 field 값 해석 가능·선택자 비어있지 않음·캡차/로그인 플래그.
- **점검** = `scripts/preview-event.mjs`(에뮬레이터, 제출 직전) 재사용 → 통과·스크린샷 저장. **자동응모는 점검 통과 없이는 승인 불가.**

### 답변 모음 (`auto.questions[].pool`)
- 정답이 없는 필수 주관식(기대평·소감·후기·응원 한마디·보고 싶은 콘텐츠)에는 글 20개쯤을 `pool`에 넣는다. 말투·길이·내용을 서로 다르게 쓰고 칸 길이(`maxLength`)를 넘기지 않는다.
- 서버(`/api/answers`)가 응모하는 사람마다 선착순으로 하나씩 나눠 줘 같은 글이 두 번 나가지 않는다. 다 쓰면 앱이 직접 적게 한다. 글은 공개 목록에 나가지 않는다(`pooled`만).
- 쓰지 않는 칸: 보기가 있는 칸, 내 정보로 채우는 칸(`prefill`), 사람에 대한 사실(사는 곳·자격·이메일·계정·성별·연령, `personal`), 공공기관의 실제 수요·정책 조사, 정답이 있는 퀴즈, 본인 경험을 묻는 사연 공모. `checkEvent`가 앞의 셋은 막는다.

### 발행
승인 → source `"admin"`으로 DB 기록(기존 경로, `src/server/catalog.ts`). admin이 고친 건 `publish-events.mjs`가 덮어쓰지 않음(건너뜀).

## 데이터 모델 (신규)
```
event_drafts {
  id, url, kind,                 -- google|naver|html|blocked|unknown
  event_json, recipe_json,
  warnings text[],               -- 예: "마감일 못 찾음", "로그인 필요 → 수동"
  confidence,                    -- 필드/전체 신뢰도
  status,                        -- 초안 | 점검완료 | 수동 | 발행
  created_at
}
```
status가 admin 목록을 구동.

## 안전·개인정보 (재확인)
- 리더는 **읽기만**. 네이버는 네비게이션 클릭만, 제출·개인정보 입력 없음.
- 캡차·로그인·차단 감지 → status "수동" + 사유. 이벤트 필드는 그래도 초안화해 목록엔 올림.
- 운영자 차단 사이트는 우회 설계를 넣지 않음.
- `ANTHROPIC_API_KEY`는 로컬 워커 `.env`에만, 커밋 금지.

## 구현 순서 (전부 범위, 순서만)
- **P0** 뼈대: `event_drafts` 테이블 + admin '링크로 초안' 버튼 + 라우트 스켈레톤 + 분류기 + 초안 편집(admin-draft 재사용)
- **P1** `google`·`html` 리더 + `event-fields`(Haiku) — 헤드리스 불필요, 바로 실용
- **P2** `naver` 리더(playwright 걷기) + 로그인 감지
- **P3** 캡차/로그인/차단 분류 고도화 + 점검-게이트 강제 + 중복 차단
- **P4**(선택) 수집기(크롤러)가 드래프트 자동 공급

## 빌드 전 준비 (사람이 할 것)
- Anthropic Console에서 **API 키 발급**(Claude.ai 구독과 별개 과금) → 로컬 워커 `.env`에 `ANTHROPIC_API_KEY`.
- 어느 계정으로 할지 결정(대표 nahee.help@gmail.com 등).

## 기존 기반 (재사용)
- admin: `src/app/admin/page.tsx`, 인증 `src/server/admin.ts`
- 초안 도구: `src/lib/admin-draft.ts` (`newEvent`/`newAuto(kind)`/`parseValue`/`formatValue`/`EventSource`)
- 타입: `src/lib/types.ts` (`CatalogEvent`/`AutoApply`/`RecipeScreen`)
- 형식검증: `src/lib/event-check.ts`
- 점검: `scripts/preview-event.mjs` (에뮬레이터)
- 레시피 엔진: `extension/recipe-runner.js` (모르는 칸이면 안전 정지)
- 헤드리스: `playwright-core`(이미 의존성)
- DB: `src/server/{db,catalog}.ts` (Postgres)

> 빌드는 큰 작업이라 승인 + 대기 중인 앱 작업과 배포를 모아서 진행.
