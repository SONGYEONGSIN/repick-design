# auto-native-r67 — DECISION

## §0 세션 편차 고지

이 라운드는 스케줄 세션이 요청한 2회 연속 라운드 중 **2번째**다(1번째는 같은 세션의 `auto-dash-r72`, 완료·커밋됨). `node scripts/round-budget.mjs --explain "2"` → **`1` — 미채움 0종**, 재확인해도 동일(§0-0-1 규율대로 매 라운드 재확인). UTC 토요일(`getUTCDay()===6`) → 월요일 아님 → native 주기 강제 불발동. 타깃 결정: 미채움 0종 → 기존 3종 균등 난수, **단 이번 세션이 이번 실행에서 이미 생성한 `dash`는 제외**(스킬 "연속 라운드" 절) → `{landing, native}` 중 추첨 → **`native`**.

환경 부트스트랩: `native/` npm 의존성이 이 세션에서 한 번도 설치된 적 없어 `cd native && npm install` 선행(환경 고유, 스킬 무변경). Playwright/Lighthouse는 1라운드(`auto-dash-r72`)와 동일하게 `PW_CHROMIUM_PATH=/opt/pw-browsers/chromium`로 해결.

Agent 도구 가용성 확인(§0-0): 가용 — designer 3개·judge 3개 전부 독립 `general-purpose` 서브에이전트 실제 디스패치. **self_judged 아님.**

라운드 번호: `auto-native-r67` (native 타깃 최대 라운드 66 + 1).

**오케스트레이션 결정(스킬 미명시, 환경 고유)**: designer 3개를 병렬 디스패치하면서 `native/src/screens.ts`·`native/screens.json`(공유 레지스트리 파일)은 **designer가 직접 편집하지 않고 세 designer 전원 완료 후 오케스트레이터가 일괄 등록**했다 — 3개 병렬 에이전트가 동시에 같은 두 파일을 쓰면 레이스/덮어쓰기로 파손될 위험이 실재해, 스킬이 "각 후보가 등재한다"고 적은 절차를 안전하게 순차화했다(내용·결과는 스킬 의도와 동일 — 세 후보 모두 slug `evolve-r67-<v>`로 정상 등재).

## §1 RETRIEVE 범위 고지

`native-deltas-provisional.jsonl` 91건 중 최신 10건(r58~r66, 상태 provisional)을 조립한 브리프에 지시로 옮겼다. `reassign-queue.md`에 `target:native` 대기 항목 없음(전원 자유 탐색). `native/GENERATION.md` 7절·`native/src/tokens.ts` 전문을 디자이너 브리프에 그대로 발췌. `vault/20-catalog/ux-guidelines.catalog.md`의 Native/Mobile 섹션 + Plat=both 공통 항목을 반영.

**중복금지 — 전체 아카이브 기준 강제 (Q63/Q78/Q81/r66 교훈 직접 반영)**: 이 레포가 반복해서 배운 교훈 — "최근 N라운드만 보는 dedup은 구조적 간극이고, 확정 중복이 2:1 다수결로 이긴 사례(`auto-native-r63`)까지 냈다" — 를 세 designer 프롬프트 전원에 **명시 의무화**했다: (1) 도메인 키워드를 `native/src/evolve/` 전체(~151개) + production 화면(~25개) 전체에 grep, (2) 작성 후 자신의 특징적 식별자(스타일 키·콜백명·고유 문구) 15~20개를 전체 아카이브에 grep해 충돌 0건 확인, (3) 가장 근접한 기존 화면을 실제로 열어 **메커니즘 수준**(제목 수준이 아니라)에서 비교. 세 designer 전원이 이 절차를 실행했고 자체 보고서(`candidates/*.md`)에 결과를 남겼다 — 단, **아래 §4 렌즈3이 c의 자체 dedup이 메커니즘은 맞게 검증했으나 부수 블록 하나를 놓쳤음을 발견**했다(상세 §4·§5).

타깃 파라미터(native): BRIEF=`native/GENERATION.md`+`tokens.ts`, DELTAS=`native-deltas-provisional.jsonl`, ROUTES(코드)=`native/src/evolve/r67/{a,b,c}/`, 게이트 slug=`evolve-r67-a evolve-r67-b evolve-r67-c`.

밴드 폼 배정(화면유형이 폼을 정한다는 §3 규율에 따라): a=영속 설정화면→dirty-diff Save/Reset 밴드(라이브리전 영속마운트 교훈 명시 반영, 과거 `r58/a` 실패 재발 방지 지시) · b=진행중 작업(스케줄링)→blocked-workflow 상태기계(시간슬롯+최소아이템수 이중게이트, 라이브 재계산 명시 요구) · c=일회성 제출→blocked-workflow에서 terminal 전체뷰 교체(frozen-snapshot 확인뷰, 과거 `r64/b` 실패 재발 방지 지시).

## §2 GENERATE

Designer 3개 독립 `general-purpose` 서브에이전트 병렬 디스패치, 조립한 브리프 전문 전달.

- **a** — "Manage Spending Limits for a Teen Account": 보호자가 10대 구매자 계정의 일일 한도·건당 승인 임계값·카테고리 제한을 관리하는 설정화면. dirty-diff Save/Reset 밴드(라이브리전 컨테이너 영속 마운트, 내부 콘텐츠만 조건부 — 과거 `r58/a` 실패 패턴을 명시 회피 지시받아 정확히 회피).
- **b** — "Schedule a Live Selling Stream": 판매자가 라이브 판매 방송 시간 슬롯을 고르고 재고에서 최소 개수 이상 아이템을 라인업에 추가해야 스케줄이 풀리는 blocked-workflow. 게이팅은 매 렌더 라이브 재계산(`missingCount`/`hasSlot`/`blocked` plain const).
- **c** — "Appeal a Suspended Seller Account": 사유 선택 + 40자 이상 진술 + 증거 의향 토글로 게이팅된 제출 폼, 제출 시 전체 뷰가 frozen-snapshot 읽기전용 확인 화면으로 스왑.

세 designer 완료 확인 후, 오케스트레이터가 `native/src/screens.ts`(import 3개 + `COMPONENTS` 엔트리 3개)·`native/screens.json`(check 문자열 3개)을 일괄 등록, `cd native && npx tsc --noEmit` 전역 재확인(클린) → §3 진행.

## §3 HARD GATE

`node scripts/gate.mjs --target native --screens evolve-r67-a evolve-r67-b evolve-r67-c` (env: `PW_CHROMIUM_PATH=/opt/pw-browsers/chromium PW_NO_SANDBOX=1`) → **12/12 클린 (전원 1차)** — 1-fix 루프 불필요. dash r72에 이어 이 세션 **2라운드 연속 전원-1차-클린**.

| 후보 | tsc | export | render | iframe |
|---|---|---|---|---|
| a | ✅ | ✅ | ✅ | ✅ |
| b | ✅ | ✅ | ✅ | ✅ |
| c | ✅ | ✅ | ✅ | ✅ |

생존 3후보(a, b, c) → §4 JUDGE PANEL.

## §3-1 판정 후 수정

해당 없음 — 세 후보 전원 1차 게이트 클린.

## §4 JUDGE 패널

스크린샷: Expo Web export(`EXPO_PUBLIC_SCREEN=evolve-r67-<v>`) → `npx serve` → `scripts/shot-native.mjs`로 390×844·768×1024 각 1장(native 표준 — 스크롤 변형 없음) × 3후보 = 6프레임, blank 0건(오케스트레이터가 직접 6장 전부 육안 확인). judge 공통 입력: 두 프레임 + 자기 소스 경로(다른 후보 파일 열람 금지).

judge 3개 독립 `general-purpose` 서브에이전트 블라인드 병렬 디스패치. 렌즈는 native 타깃 파라미터 표(렌즈1=DNA/a11y 준수, 렌즈2=모바일 상용완성도, 렌즈3=화면유형/코드표면 차별성)를 따름.

### 렌즈1 (DNA/a11y) — 1위 b · 2위 a · 3위 c

핵심 근거: b는 라이브리전 컨테이너가 전 생애주기 단일·영속 마운트(`:309`)이고 `phaseJustChanged` ref비교로 카테고리 전환시에만 `alert` 부여하는, 브리프 요구를 넘어서는 정교한 구현. 게이팅 라이브재계산도 직접 추적 확인(아이템 제거→즉시 재차단). a는 과거 `r58/a` 실패(라이브리전 컨테이너가 콘텐츠와 같은 조건문에 묶임)를 정확히 회피(`:318` 컨테이너 무조건, `:319-358` 내용만 조건부). **c는 blocked-form 상태의 라이브리전(`:333`)은 영속적이나, 제출 후 confirmation 분기가 별도의 early-return(`:125`)으로 **자신만의 새 라이브리전 컨테이너(`:132`)를 그 콘텐츠와 같은 조건(제출 여부)에 묶어 마운트**한다 — "두 라이브리전이 동시에 존재하지 않는다"는 c 자신의 주석 주장은 사실이지만, 그것이 "영속 마운트" 요건을 충족시키진 못한다(서로 다른 두 요건을 섞어 읽은 것). 화면에서 가장 중요한 단일 알림("Appeal submitted")이 바로 이 취약한 패턴 위에 있다는 점이 3위 사유.

### 렌즈2 (모바일 상용완성도) — 1위 c · 2위 b · 3위 a

핵심 근거: c는 frozen-snapshot이 진짜로 분리된 객체(`submittedAppeal`)이고, 증거-의향 토글의 카피가 "첨부/업로드"를 주장하지 않고 "공유 의향 수"로 정직하게 프레이밍됨(체크박스 라벨 "to attach"와 그 아래 비활성 문구 사이 경미한 긴장은 있으나 비활성 문구가 모호성을 해소). b는 인벤토리·슬롯 UI가 실제 라이브커머스 제품(Whatnot/TikTok Shop급) 수준의 맥락 정보(슬롯별 "Highest average viewers" 등)를 제공하나, scheduled 확인 텍스트가 라이브 상태를 재읽음(단 `isScheduled` 가드로 안전은 함, c의 구조적 스냅샷보다는 덜 견고). **a는 구체적 데이터 비정합을 발견**했다 — 일일 한도 `KRW 30,000`인데 "최근 승인대기 구매" 목록의 개별 건당 금액이 `KRW 42,000`·`KRW 38,500`·`KRW 55,000`로 그 한도를 전부 초과(`data.ts:33-56` vs `:72`) — 정책과 화면 내 숫자가 서로 모순되는데 화면 어디에도 설명이 없어 3위.

### 렌즈3 (화면유형/코드표면 차별성) — 1위 a · 2위 b · 3위 c

핵심 근거: a·b는 독립 실측 grep(각 15·18개 식별자)으로 전체 아카이브 대비 **충돌 0건** 확인, 밴드 폼도 화면유형에 적합(a=설정화면 dirty-diff, b=진행중 작업 blocked-workflow). **c에서 렌즈3이 c 자신의 dedup 보고서가 놓친 실제 문자적 중복을 확정 발견했다**: `native/src/evolve/r28/a/AccountAppealScreen.tsx`와 (1) 부제 문장이 26단어 중 1단어("repick"→"seller")만 다른 사실상 동일 문장(`c:184-186` vs `r28/a:255-257`), (2) 스타일 키 4개 이름·역할 동일(`noticeCard`/`noticeRow`/`noticeLabel`/`noticeValue`), (3) 라벨 문자열 2개 동일("Suspended on"/"Policy cited"), (4) 데이터 필드명 2개 동일(`suspendedOnLabel`/`policyCited`), (5) 더미 값 1개 완전 동일("Prohibited Items Policy, Section 4.2"). **범위는 국한적**이다 — "정지 안내 카드" 서브블록 하나이고, 상태기계·사유목록·증거모델·terminal 전환 로직은 렌즈3이 `r28/a`·`r66/b` 양쪽을 직접 열어 검증한 결과 **실제로 다르다**(`r28/a`는 편집 시 비terminal로 되돌아가는 `deriveLane()`, `r66/b`는 같은 폼을 비활성화만 하는 방식 — c의 frozen-snapshot 전체뷰교체는 둘과 다름, c 보고서의 메커니즘 주장 자체는 정확). **c의 자체 dedup이 "가장 가까운 이웃"을 정확히 지목하고 메커니즘 차이는 검증했지만, 그 이웃의 부수적 UI 서브블록(안내 카드)을 글자 그대로 재사용한 것은 놓쳤다** — §5 LEARN 대상.

### 집계

1위 표: **b=1(렌즈1) · c=1(렌즈2) · a=1(렌즈3) — 완전 3파전 동률.**

**타이브레이크 적용**(`curation-criteria` "주간 반증 판정 기준 ②"): 완전 동률 시 brief 렌즈(이 타깃에선 렌즈1=DNA/a11y, dash의 "렌즈1=프로파일 준수"에 대응) 1위를 우선하되, archetype 렌즈(렌즈3)가 그 후보를 **최하위로 명시 판정했으면** 제외하고 나머지 중 brief 1위를 재적용한다. 렌즈1의 1위는 **b**. 렌즈3의 b 순위는 **2위**(최하위 아님 — 렌즈3 최하위는 c) → 제외 조건 미충족 → **타이브레이크 그대로 적용, 승자 = b.**

**no-winner 아님**(no-winner 표 0건) — 완전 동률이지만 타이브레이크 규율이 명확히 적용 가능했다.

**렌즈3의 c 확정 중복 발견이 결과에 영향을 주었는가**: 아니다. c는 애초에 1위 표를 1개(렌즈2)만 받았고 완전 동률의 세 후보 중 하나였을 뿐 — 중복 발견 전에도 c는 렌즈1·렌즈3에서 1위가 아니었다. 중복 발견은 **c가 이겼다면** 중대했을 것(`questions-queue` Q81 선례처럼)이나, 이번엔 c가 애초에 지는 쪽이라 승격 여부에 영향이 없다. 다만 **이 발견 자체는 Q63/Q78/Q81 계보에 새로운 데이터포인트다** — §5·§6에서 다룬다.

## §5 LEARN — 격리 적재

승자 b가 아닌, 이번 라운드에서 가장 재사용 가치가 높은 두 발견 중 **더 기계적으로 명확하고 일반화 가능한 쪽**(렌즈1의 terminal-swap 라이브리전 정밀 규칙)을 delta로 적재한다. 렌즈3의 중복 발견은 L1 delta가 아니라 §6에서 questions-queue 업데이트로 기록한다(이미 Q63/Q78/Q81이 다루는 질문의 연장이라 신규 delta보다 질문 갱신이 적절 — "렌즈 불일치는... delta와 같은 재현 임계를 받는다"는 기존 규율과 같은 처리).

```
node -e "import('./scripts/design-loop.mjs').then(m=>m.appendLedger({round:'auto-native-r67',variant:'c',delta:'<본문>',evidence:'<근거>',judge_votes:{lens1:'b',lens2:'c',lens3:'a'},confidence:'high',level:'L1',status:'provisional'},'vault/00-principles/native-deltas-provisional.jsonl'))"
```

**delta 본문**: GENERATION.md section 4's "exactly one live region, never two simultaneous" rule and its "the live-region container must be permanently mounted, not conditionally rendered with its content" rule are two SEPARATE requirements that a terminal full-view-swap screen (form ⟷ frozen confirmation, two mutually-exclusive top-level return branches) can satisfy the first of while failing the second — even though, read quickly, satisfying "never simultaneous" can look like it implies "permanent." A screen with two early-return branches, each instantiating its OWN `accessibilityLiveRegion="polite"` container, never has two live regions mounted at once (satisfying requirement 1) — but the confirmation branch's container is still freshly created in the same render/commit as the content it's meant to announce (failing requirement 2, the exact mechanism GENERATION.md already names for the dirty-diff-band case), because mounting a NEW top-level subtree via a branch switch is structurally identical to mounting a new conditionally-rendered View from a boolean flip. The fix generalizes what this catalog's dirty-diff-band precedent already established, but to the terminal-swap pattern specifically: the terminal/confirmation branch's live-region-carrying container needs its own permanence story (e.g., keep a single top-level `accessibilityLiveRegion="polite"` wrapper mounted across BOTH the form and confirmation states, with only the inner content swapped by the submitted flag, rather than returning two fully separate subtrees that each carry their own copy of the live-region prop).
**evidence**: lens1: "the component has two full top-level return branches...each instantiating its own accessibilityLiveRegion=\"polite\" container. The confirmation's live-region View (:132) is not permanently mounted from first render; it is created in the same commit as the \"Appeal submitted\" text it's meant to announce, gated by the exact same top-level condition...structurally identical to the brief's flagged anti-pattern...just expressed as an early-return instead of &&. The file's own header comment (:24-29) argues this is fine because 'exactly one live region is ever mounted at a time'...that claim is true...but it does not address the permanence rule." Source: `native/src/evolve/r67/c/SuspendedSellerAppealScreen.tsx:125,132,143-166` (confirmation branch) vs `:318,333` (a's correctly-permanent dirty-diff band, for contrast) and `:309` (b's correctly-permanent blocked-workflow band, for contrast).

## §6 지식 정제 게이트

- 열린 delta 10건(§1 범위) 재검토: 신규 delta와 직접 충돌하는 기존 delta 없음. L1 그대로 적재(1회 관측, 재현 2라운드 미충족).
- **레벨 재책정**: 승격 대상 없음.
- **질문 강제 생성**:
  - ① 충돌 쌍 — 없음(렌즈 불일치는 완전 동률 + 명시된 타이브레이크 규율로 정상 해소, `curation-criteria` 기존 절차를 그대로 적용한 사례이지 모순이 아니다).
  - ② meta-기준 정당화 불가 — **있음.** 렌즈3이 확정한 c의 "정지 안내 카드" 서브블록 중복(부제 문장·스타일 키 4개·라벨 2개·데이터 필드명 2개·더미 값 1개가 `r28/a/AccountAppealScreen.tsx`와 문자적으로 동일)은, c 자신의 GENERATE 단계 dedup이 **정확히 가장 가까운 이웃을 지목하고 메커니즘 차이까지 검증**했음에도 **그 이웃의 부수적 UI 서브블록을 완전히 놓친** 사례다 — `questions-queue` Q63/Q78/Q81(RETRIEVE 단계 dedup이 전체 아카이브를 못 따라가거나, 도메인 레벨 dedup이 코드-표면 레벨 클론을 못 잡는 문제)의 **세 번째 층위**로 기록할 가치가 있다: 이번엔 전체 아카이브 조사도 했고 가장 가까운 이웃도 정확히 찾았는데, **그 이웃의 "주 메커니즘이 아닌 부수 블록"에 주의가 분산되지 못해** 놓쳤다. designer의 attention이 "이 이웃과 내 메커니즘이 다른가"에 쏠려 있는 동안, 그 이웃의 다른 문자열(부제·안내카드 라벨·스타일키)은 애초에 비교 대상으로 떠오르지 않은 것으로 보인다. `questions-queue.md`에 Q81의 연장으로 기록(아래 §7 참조, 새 Q번호로 등재 — 기존 Q81과 레이어가 달라 "업데이트"보다 "신규, 같은 계보"가 더 정확하다: Q81은 "코드표면 dedup 자체가 전혀 없었던" 경우였고, 이번은 "코드표면 dedup을 했는데도 부수 블록을 놓친" 경우다).
- 재배정 큐 해당 없음 — c는 하드게이트를 클린 통과했고 판정에서 진 것뿐이라(렌즈3의 중복 발견도 판정 사유이지 게이트 위반이 아니다) 재배정 큐 자격이 없다(기존 관례: "게이트 클린 통과 + 판정 패배"는 재배정 대상이 아니다).

## §7 기록 + 커밋

- `auto-ledger.jsonl` append: target=native, round=auto-native-r67, winner=b, no_winner=false(완전동률이나 타이브레이크로 확정), judges={lens1:b,lens2:c,lens3:a}, hardgate 4키 스키마(tsc/export/render/iframe), variety 필드 없음(native는 단일 DNA 토큰 고정이라 해당 없음).
- `vault/index.md` "세대 기록"에 `[[20-generations/2026-12-05-auto-native-r67/DECISION|auto-native-r67]]` 등재.
- `questions-queue.md`에 신규 질문 등재(Q85 — Q81 계보의 세 번째 층위, 코드표면 dedup을 했음에도 이웃의 부수 UI 서브블록을 놓친 사례).
- 정본(`native/GENERATION.md`·`native/src/tokens.ts`, 웹 전 정본) 무변경. `native-deltas-provisional.jsonl` append-only(1건). `native/src/screens.ts`·`native/screens.json` 편집(표준 등록, evolve/dash만). main 커밋 없음 — `evolve/dash`만.
- **이것으로 이 스케줄 세션이 요청한 2회 연속 라운드가 모두 완료됐다** — 1라운드 `auto-dash-r72`(dash, 승자 a "Pathlight" 2:1), 2라운드 `auto-native-r67`(native, 승자 b "Schedule a Live Selling Stream", 완전동률→타이브레이크). 두 라운드 모두 순차 수행(병렬 금지 규율 준수), 2라운드가 1라운드의 delta·reassign-queue 상태를 읽은 채로 시작했다(1라운드는 dash deltas/reassign-queue, 이번은 native deltas/reassign-queue라 직접 참조할 교차 항목은 없었으나 "이미 생성한 타입 제외" 규율은 타깃 추첨에 반영했다).
