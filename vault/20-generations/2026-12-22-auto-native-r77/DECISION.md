# auto-native-r77 — DECISION

## 0. 라운드 예산 / 타깃 결정
- `node scripts/round-budget.mjs 1` → `1` (미채움 0종 — N≥2 근거인 커버리지가 없음, 2026-09-12 정책). 이 세션은 상위 지시로 §0~§7 전체를 **2회 연속 실행**(각 실행은 독립적으로 round-budget을 다시 평가)하는 방식으로 "2라운드 연속"을 확보한다 — round-budget을 억지로 2로 만드는 것이 아니라, 각 실행이 정말로 N=1이고 그런 실행이 두 번 있는 것. 이번이 그 1회차.
- 오늘(2026-12-22)은 UTC **화요일**(`getUTCDay()===2`) — native 주기 고정 규칙(월요일 강제)이 적용되지 않는 날. 미채움 큐 조회(`PAGE_TYPES` 18종 전부 `works.ts`에 등재됨, 미채움 0종) → 기존 3종(dash/landing/native) 균등 난수 → **native**.
- run id: `auto-native-r77` (auto-ledger.jsonl 기준 native 타깃 최대 라운드 76 + 1).

## 0-0. 서브에이전트 가용성 + 오케스트레이션 메모
- `Agent` 도구 실제 사용 가능 확인 완료(일반 `general-purpose` 서브에이전트 스폰 가능 — 이 컨테이너엔 전용 `designer`/`comparator` 에이전트 타입이 등록돼 있지 않음, 선례와 동일). `self_judged` 아님.
- **메모**: 이번 세션은 처음에 라운드 전체를 fork 서브에이전트에 위임했는데, 그 fork가 §0-0 자가점검에서 **스스로 중단**했다 — fork가 스폰한 서브에이전트는 `Agent` 도구로 더 아래를 스폰할 수 없다는 중첩 제한(depth 1 of 1)에 부딪혀, 3인 블라인드 designer/judge를 못 띄우는 상태에서 진행하면 자기확인(self-judge)이 되므로 §0-0 규칙대로 no-round로 멈추고 완료된 RETRIEVE 결과(도메인 3건, 중복검증, 반영할 delta 목록)만 반환했다 — 올바른 판단이다. **최상위(비중첩) 오케스트레이팅 세션**(이 세션)은 실제 Agent 디스패치 권한이 있으므로 그 RETRIEVE 산출물을 재사용해 §1~§7을 직접 수행했다.

## 환경 부트스트랩
- 루트 `npm install`, `app/ npm install`, `native/ npm install`(503 패키지) 모두 완료 — `native/node_modules`는 r74·r75가 지적한 반복 간극이라 이번엔 어떤 게이트 실행보다도 먼저 선제 설치해 TS17004 전역실패 재발을 피했다.
- Playwright: 컨테이너 사전설치 Chromium으로 `chromium.launch()`가 옵션 없이 동작 확인(launched OK). 환경 지시에 따라 `npx playwright install`은 재실행하지 않음(다른 버전을 설치하면 사전설치 바이너리를 못 찾게 된다는 경고) — 목적은 이미 충족.

## 1. RETRIEVE
- BRIEF: `native/GENERATION.md`(전문 8절) + `native/src/tokens.ts`(전문) 읽음.
- `page-brief-core.md`/`page-brief-repo.md`는 **native 타깃이라 적용 제외**(웹 전용 항목 — native는 `GENERATION.md`가 카피언어 영문전용 규칙을 자체적으로 담고 있어 공백 없음, 선례 r74~r76과 동일 판단).
- `reassign-queue.md` "대기 중" 확인 — native 타깃 항목 **0건**. 재배정 없음, 3후보 전원 자유 탐색.
- DELTAS: `native-deltas-provisional.jsonl` 전체(이제 106건) 중 최근 10건을 디자이너 브리프에 지시문으로 변환해 전달 — alert 과다/과소발화 정확한 전이점(r70·r72), hitSlop 44pt 실측(r70), accentBg 플러드 금지(r75), `accessible={true}` 래퍼 금지(canon §4 L2), `accessibilityHint` 거짓약속 금지(r76/r14), `onLayout.y` 부모기준(r76), 코드표면 수렴 계보 L2(r73·r74·r76), 통화 포맷 수기 자리콤마(r71), ₩/KRW 글리프 처리(canon §1).
- `curation-criteria.md` 전문 읽음(judge/정제 전용, 디자이너에게는 미전달 — 스킬 원칙).
- 참조 카탈로그: `ux-guidelines.catalog.md` Native/Mobile 섹션 + Plat=both 공통 행을 디자이너 브리프에 포함.
- 다양성 축(`catalog-variety.mjs`)은 **native 적용 대상 아님**(테마/액센트/활자가 토큰에 고정 — 선례 r61~r76과 동일 전제).
- auto-ledger.jsonl 최근 5개 native entry 확인(r72~r76) — r72(b)·r73(c)·r74(a)·r75(a)·r76(b). 중복 금지 목록 = `native/screens.json` check 문자열 전체(181건, r77 등재 전 기준) + 기존 베이스 화면.
- 중복 회피 사전검증(키워드 grep, r77 제외 전체 아카이브 대상): `escrow`/`early release`/`countdown` — 0건. `multi-currency`/`pricing preview`/`unsaved·dirty·save bar` — 0건(최근접: Price History/Price Drop Alerts/Price Match Request/Bulk Price Drop, 전부 다른 메커니즘). `co-list`/`revenue split`/`partner accept` — 0건. 세 도메인 모두 실질 중복 없음 확인(이후 judge 렌즈3이 코드표면 수준까지 재검증).

## 2. GENERATE
- designer 3개 병렬(general-purpose Agent-tool 서브에이전트) 완료 확인 — 세 보고 전부 요구 산출물(정확한 컴포넌트명·파일경로·check 문자열 소스·밴드형태 근거·no-touch 확인·candidates/*.md 작성) 포함, "완료처럼 보이는 부분 산출" 아님을 직접 확인.
  - **a** — `RequestEarlyEscrowReleaseScreen` (`native/src/evolve/r77/a/RequestEarlyEscrowReleaseScreen.tsx`), check: "Request Early Escrow Release". 밴드형태: 파괴적 확인 제자리전환(idle→confirming Cancel/Confirm→requested 종결, r13/a 형태).
  - **b** — `SellerMultiCurrencyPricingPreviewScreen` (`native/src/evolve/r77/b/SellerMultiCurrencyPricingPreviewScreen.tsx`), check: "Multi-Currency Pricing Preview". 밴드형태: **신규 4번째 형태** — dirty-state 파생 저장/취소 바(선택개수 바와 다른 축: "미저장 override 존재 여부"로 파생).
  - **c** — `CoListingRevenueSplitScreen` (`native/src/evolve/r77/c/CoListingRevenueSplitScreen.tsx`), check: "Co-List & Split Revenue". 밴드형태: 막힌 워크플로 상태기계(4단계: terms_incomplete → pending_partner_signoff → cleared_to_publish → listing_live).
  - 세 보고 전원 "빌드/타입체크/게이트 미실행, screens.ts·screens.json 미접촉" 확인. export 이름을 실제 파일 grep으로 재확인(보고와 일치).
- 오케스트레이터가 직접 `native/src/screens.ts`·`native/screens.json`에 3후보 등재(`evolve-r77-a/b/c`) — designer는 공유 파일 미접촉 확인됨.
- **상태 동결 해시**(게이트 직전): `cat native/src/evolve/r77/*/*.tsx native/src/evolve/r77/*/*.ts | shasum` = `9100717b7541193254c6cedb3d297e3b7086bc37`.

## 3. HARD GATE
- `node scripts/gate.mjs --target native --screens evolve-r77-a evolve-r77-b evolve-r77-c` → **12/12 clean, 1차 통과, violations 0건, 1-fix 불요**.
- agent-proxy가 `cdp.expo.dev:443`에 대한 연결 거부 9건을 보고했으나(이 환경 네트워크 정책상 차단) Expo CLI의 원격 텔레메트리 호출이고 게이트 자체(로컬 tsc/export/serve/iframe)와 무관 — 12/12 통과가 이를 증명한다.
- 스크린샷: `vault/20-generations/2026-12-22-auto-native-r77/shots/`에 후보당 390·768px 2프레임(기본/미조작 상태) 캡처 — 6프레임 전부 오케스트레이터가 직접 Read로 시각 확인, blank 0건, DNA(순백+단일 인디고 액센트) 일관 확인.

## 4. JUDGE 패널
3개 독립 블라인드 general-purpose Agent-tool 서브에이전트, 각자 6개 소스 파일 전문 + 6프레임 전부 읽음, candidates/*.md·SCORES/DECISION 비공개, 서로의 산출물 비공개.

- **렌즈1(DNA/규칙준수)**: 1위 **a** · 2위 b · 3위 c. a는 전 규칙 클린(라이브리전 1개, alert는 실제 전이시에만 마운트, hitSlop/토큰/결정론/카피 전부 정확). c에서 실제 위반 발견 — `accessibilityRole="alert"`가 마운트 즉시(파트너 미선택 상태가 이미 "blocked") 무조건 렌더되어, 전이시에만 발화해야 한다는 규칙(4+ 라운드 재현 기성 규칙)을 재위반. b는 `accessibilityHint`가 "override 삭제"를 암시하나 실제론 pending 값만 큐잉하는 과장 1건.
- **렌즈2(모바일 완성도)**: 1위 **a** · 2위 c · 3위 b. a는 손계산 전수 검증(카운트다운 110,538,000ms=1d 06:42:18 일치, expedite fee $211.28 정확) + 3단계 밴드 전 상태 도달가능, 데드엔드 없음. c는 split/파트너 로직 자체는 정확하나 `cancelConfirmOpen` 수기 플래그가 주 FSM 전이(`handleBandPress`)와 동기화되지 않아 취소확인 박스+새 ready 콘텐츠가 동시 렌더되는 재현가능한 모순 상태 발견. b는 통화변환·dirty-state 파생 로직 자체는 정확하나, 5개 통화 중 4개에서 두 보조 반올림 프리셋이 서로 또는 기본값과 값이 충돌해(동일 결과) 프리셋 버튼이 무음 no-op이 되는 버그 발견 — 스크린의 자체 주석("프리셋은 항상 서로 다른 값을 낸다")과 정면 모순.
- **렌즈3(차별성)**: 1위 **a** · 2위 c · 3위 b. 세 도메인 전부 카탈로그 전수 대조로 도메인 수준 중복 없음 확인. a는 코드표면(상수명/헬퍼명)까지 완전 클린, 자체 비교대상(payout/PayoutScreen.tsx·auction/LiveAuctionScreen.tsx) 비중복까지 직접 재검증. c는 4단계 밴드 형태가 기존 `r36/a`와 구조적으로 유사(단 구현 키/이름은 완전 별개 — 형태 재사용만, 금지 아님). b는 `roundToStep` 헬퍼가 `r65/c`와 글자 그대로 일치(사소한 1줄 함수) + 다른 화면이 명시적으로 피했다고 적어둔 `isDirty` 이름을 그대로 사용 + 범용 4000ms 관용구 — 전부 개별로는 약하지만 셋 중 가장 많은 수렴 히트.
- **집계**: 1위표 a=3(렌즈1·2·3) — **클린 3-0 만장일치**, 2-1 분할조차 아님. **WINNER: a**.

## 3-1. 판정 후 수정 — 해당 없음
승자 a에 대해 어떤 렌즈도 정본/하드게이트 규칙 위반을 지적하지 않았다 — 수정할 것이 없다. b·c의 발견은 비승자 소속이고 게이트는 전원 클린 통과했으므로 재배정 큐 대상도 아니다(게이트-기계적 탈락이 아니라 judge 다수결 경쟁 패배 — r76 선례와 동일 처리).

## 5. LEARN — 격리 적재
1건 append (`vault/00-principles/native-deltas-provisional.jsonl`):
- **신규 L1** — b의 반올림 프리셋 충돌: 화면이 "항상 서로 다른 결과를 낸다"고 자체 주석으로 명시한 두 보조 반올림 단계(step)가, 실제 데이터 범위(이 화면의 고정 환율·기준가)에서는 5개 통화 중 4개(EUR/GBP/CAD/JPY)에서 서로 또는 기본값과 동일한 값으로 충돌해 프리셋 버튼이 무음 no-op이 된다(렌즈2가 직접 산술 재계산으로 발견, 코드·스크린샷 열람만으로는 안 보임). 일반화: 이산적 수치 프리셋/단축값을 "서로 다른 step divisor를 쓰니 결과도 다를 것"이라고 가정하지 말고, 실제 입력 데이터 범위에 대해 계산해 구분됨을 확인해야 한다.

## 6. 지식 정제 게이트
- 충돌 쌍: 없음(신규 delta 1건이 기존 delta와 비충돌).
- 레벨 재책정: 이번 delta는 특정 후보(b) 1회 관측 — 재현 2라운드 미달, **L1 유지**(승격 없음). 기존 delta 중 이번 라운드가 추가로 재현시킨 것은 없음(렌즈1의 alert-on-mount 위반은 이미 canon(`GENERATION.md` §4)에 직접 편입된 기성 규칙의 재확인이지 새 delta 대상이 아님 — 비승자 소속 발견이라 기록만, 선례와 동일).
- 질문 강제 생성: 충돌 쌍 없음, meta-기준 정당화 불가 사례 없음 → `questions-queue.md` 신규 항목 없음.
- `reassign-queue.md`: 변경 없음(native 0건 유지 — 게이트-기계적 탈락 없음, b·c는 judge 경쟁 패배).

## 7. 기록 + 커밋
- `auto-ledger.jsonl` append: target=native, round=auto-native-r77, winner=a, no_winner=false, judges 전원 a, variety={theme:light, accent:indigo, face:none}(native 고정 토큰값, 선례 동일).
- `vault/index.md` "세대 기록"에 `[[20-generations/2026-12-22-auto-native-r77/DECISION|auto-native-r77]]` 등재.
- 정본(dash-brief-v3.md·design-principles.md·page-brief-core.md·page-brief-repo.md·brief-*.md·native/GENERATION.md·native/src/tokens.ts·`/dash`갤러리·`/v1`-`/v5`) 전부 무변경 — `git diff origin/evolve/dash` 대조 확인.
- jsonl 전부 append-only(native-deltas-provisional.jsonl +1줄, auto-ledger.jsonl +1줄). `native/src/screens.ts`+`native/screens.json` 편집(evolve-r77-a/b/c 등재, 비승자 포함 전원 등재 — 표준 관례).
- main 커밋 없음, `evolve/dash`만.
- 이 세션의 2회 연속 요청 중 **1회차**. 2회차는 native를 제외한 {dash, landing} 중 난수 재추첨으로 별도 라운드 진행.
