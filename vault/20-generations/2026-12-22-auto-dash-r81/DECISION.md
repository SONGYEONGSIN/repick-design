# auto-dash-r81 — DECISION

## 0. 라운드 예산 / 타깃 결정
- `node scripts/round-budget.mjs --explain 1` → `1` (미채움 0종 — N≥2 근거인 커버리지가 없음, 2026-09-12 정책). 이 세션은 상위 지시로 §0~§7 전체를 **2회 연속 실행**(각 실행은 독립적으로 round-budget을 다시 평가)하는 방식으로 "2라운드 연속"을 확보한다. 이번이 그 2회차(최종)다. 1회차 = `auto-native-r77`(native, 승자 a).
- 타깃: 미채움 큐 조회(0종) → 기존 3종 균등 난수, 단 **이번 실행에서 이미 생성한 `native` 제외** → {dash, landing} 중 추첨 → **dash**.
- run id: `auto-dash-r81` (auto-ledger.jsonl 기준 dash 타깃 최대 라운드 80 + 1).

## 0-0. 서브에이전트 가용성
- `Agent` 도구 실제 사용 가능 확인 완료(일반 `general-purpose` 서브에이전트 스폰 가능). `self_judged` 아님. 1회차(native)와 동일하게 최상위(비중첩) 오케스트레이팅 세션이 직접 §1~§7을 수행한다.

## 1. RETRIEVE
- BRIEF: `vault/00-principles/dash-brief-v3.md`(전문) 읽음.
- `vault/00-principles/page-brief-core.md`·`page-brief-repo.md` 전문 읽음(웹 타깃이라 항상 적용).
- `reassign-queue.md` "대기 중" 확인 — **dash 타깃 항목 1건**(#32, `auto-dash-r80/a` "Arbiter" ML match-scoring 콘솔, 3-pane market, OutcomeBadge/컬럼폭 겹침으로 탈락). 후보 a에 배정, 탈락 사유와 지시를 배정문에 그대로 포함.
- DELTAS: `dash-deltas-provisional.jsonl` 최근 5건을 디자이너 브리프에 지시문으로 변환 — 브랜드/제품명 카탈로그 충돌 체크(r78), SVG 요소 자신에 인라인 outline 스타일 직접 적용(r77), sr-only+aria-hidden은 label-content-name-mismatch 안 고침(r74), 셸 프리미티브 독립 수렴 인지(r79), 매크로-셸 수렴 경고 — 4단계 셸(사이드바→상단바→전폭히어로/스탯밴드→split→전폭테이블)이 r76·r80 두 차례 독립 재현(가장 중요, 이번 라운드 3후보 전원에게 각자 배정된 매크로 골격이 이 셸과 구조적으로 겹치지 않도록 명시).
- 참조 카탈로그: `charts.catalog.md`·`colors.catalog.md`·`ux-guidelines.catalog.md`(Plat=web/both)·`motion.catalog.md`(dash 열)을 디자이너 브리프에 발췌 포함.
- `catalog-variety.mjs`의 `banList()` 함수를 최근 dash 승자 5개(r76~r80)로 직접 호출 — **theme: ["dark"]**(r79·r80 연속 2회 dark) · accent: [] · face: []. → **이번 라운드 전 후보 theme=light 강제**, accent/face는 자유(단 라운드 내 서로 다르게 배정: a=rose/mono, b=emerald/wide, c=violet/grotesk).
- 매크로-버킷 회피(최근 5라운드, r76~r80 전수 확인): log-search 콘솔·radar/bar 비교 콕핏·latency-grid+inspector·table-dominant 정산콘솔·node-link 의존성그래프·단일포커스 카드스택 triage·feed중심 활성화대시보드·cluster×hour 히트맵·설정페이지·master-detail 인시던트·hero+단일 Sankey·캘린더/보드 디스패치·3-페인 마켓·hero+인라인스탯 워크벤치·bento-grid 모자이크 — 전부 최근에 쓰임. a는 재배정 규약상 3-페인 마켓 그대로 유지(형태 보존이 재배정의 목적), b="Gantt/타임라인 지배형"(최근 창에서 미사용, 신규 배정), c="리포트형 단일컬럼 스크롤"(역시 미사용, 신규 배정) — 두 신규 골격 모두 4단계 셸과 구조적으로 겹치지 않음.

## 2. GENERATE
- designer 3개 병렬(general-purpose Agent-tool 서브에이전트, Bash 자가검증 허용 — r80 선례와 동일) 완료 확인.
  - **a** — "Calibrate"(재배정, 원래 "Arbiter"에서 개명). `app/src/app/dash-evolve/r81/a/`. 3-페인 마켓: variant-rail(워치리스트) + score-chart(중앙 칼리브레이션 차트) + verdict-panel(우측 룰링 테이블, `VerdictMark` 아이콘전용+sr-only로 재설계). light/rose/mono.
  - **b** — "Sendrail". `app/src/app/dash-evolve/r81/b/`. Gantt/타임라인 지배형: 92일 결정론 캘린더, This month/Next month/Quarter 창 토글, 2축 독립 스코프(pin→상세패널 / hover·focus→딜리버러빌리티 스트립). light/emerald/wide.
  - **c** — "Northlight". `app/src/app/dash-evolve/r81/c/`. 리포트형 단일컬럼 스크롤: 계정요약→헬스&리스크(인라인 게이지)→최근시그널 타임라인→리스크팩터 리스트→권장조치, 내부 `<main overflow-y-auto>` 스크롤 셸(사이드바/상단바는 유지). light/violet/grotesk.
- 세 보고 전원 "빌드/lint/tsc/게이트 미실행, 다른 폴더 미접촉" 확인.
- **상태 동결 해시**(1-fix 후, 게이트 직전): `find app/src/app/dash-evolve/r81 -type f \( -name "*.tsx" -o -name "*.ts" \) | sort | xargs cat | shasum` = `0fbe15b57dcf8d47c3609d07120629172cf75d73`.

## 3. HARD GATE + 1-FIX
- `node scripts/gate.mjs --target web --routes /dash-evolve/r81/<a|b|c>` (dev 서버 3100, 이 라운드가 기동, 라운드 종료 시 유지하지 않고 종료).
- **1차**: a는 `a11y` 하드페일(97, `color-contrast` — 승격 감사, 점수 무관 하드페일). b는 `lint` 하드페일(error 1 · warning 1 — 미사용 import + `react-hooks/set-state-in-effect`). c는 `lint` 하드페일(error 4 — `react-hooks/set-state-in-effect` + `react/no-unescaped-entities` ×3).
- **1-fix**: 각 후보에게 자기 위반만 전달(다른 후보 위반 비공개), 1회 수정 요청.
  - a: `variant-rail.tsx`·`score-chart.tsx`의 `text-emerald-600`→`-700`, `text-rose-600`→`-700`(두 색 모두 자체 배경·틴트 배경에서 4.5:1 미달 확인 후 수정), muted 라벨은 포커스 행(틴트 배경) 여부로 zinc-500/600 분기.
  - b: 미사용 `Campaign` import 제거 + `CommandPalette.tsx`의 `setActiveIndex(0)` 이펙트를 "렌더 중 상태 조정" 패턴(React 공식 패턴)으로 교체.
  - c: `CommandPalette.tsx`의 `setQuery("")` 이펙트를 동일 패턴으로 교체 + 3곳의 raw apostrophe를 `&apos;`로 이스케이프.
- **재게이트 — 3후보 전원 클린**(a: a11y 100, b/c: lint 위반 0). violations 전부 해소, 더 이상의 1-fix 불요.

## 3-1. 판정 후 수정 — 해당 없음
승자 b에 대해 어떤 렌즈도 정본/하드게이트 규칙 위반을 지적하지 않았다(렌즈3의 "Gantt 장르 재사용" 관측은 차별성 판단이지 열거된 규칙 위반이 아님) — 수정할 것이 없다. a·c의 발견(통제높이·디스플레이활자 범위 위반 등)은 비승자 소속이고 게이트는 전원 클린 통과했으므로 재배정 큐 대상도 아니다(judge 경쟁 패배, 게이트-기계적 탈락 아님).

## 4. JUDGE 패널
3개 독립 블라인드 general-purpose Agent-tool 서브에이전트, 각자 전체 소스 + 2~4 프레임 읽음, candidates/*.md·SCORES/DECISION 비공개, 서로의 산출물 비공개.

- **렌즈1(브리프/DNA 준수)**: 1위 **b** · 2위 a · 3위 c. b는 44px 컨트롤 통일·디스플레이 활자 범위(h1 단독)·2축 독립 스코프 동기화 모두 가장 깨끗. a는 컨트롤 높이 36px(브리프 44px 명시 위반) + 디스플레이 활자가 레일/팔레트의 작은 반복 라벨까지 번짐. c는 동기화가 전면재계산 단일축뿐(최하위 서열)이고 디스플레이 활자가 테이블형 데이터 숫자(ARR·점수)까지 가장 많이 번짐 + 상단바 컨트롤 높이 4종 혼재.
- **렌즈2(상용 완성도)**: 1위 **b** · 2위 c · 3위 a. 셋 다 손계산 전수 검증 통과(버그 0건) — b는 간트 기하·딜리버러빌리티 집계 정확 + 실동작 CSV 내보내기 + 가장 정교한 클릭/키보드 포커스 구분 로직. c는 컴포짓 헬스스코어·계정전환 전체 위젯 일관성 정확(단일 진실원), arrAtRisk=arr 우연의 일치는 데이터 사실성 흠(버그 아님). a는 세 통계 전부 정확하고 레일↔차트/패널 동기 실동작하나, 전체 높이에서 콘텐츠 밀도가 가장 낮고 커맨드팔레트가 가장 단순.
- **렌즈3(아키타입 차별성)**: 1위 **c** · 2위 a(정정 후) · 3위 b. **최초 패스에서 a를 r80/a "Arbiter"와의 수렴을 이유로 "실격급 심각한 수렴"으로 오판정** — a가 재배정 후보(동일 도메인/형태 유지가 재배정 규약의 목적)라는 맥락이 이 렌즈의 프롬프트에만 누락됐던 오케스트레이터 실수. SendMessage로 같은 에이전트에 맥락을 보강(재디스패치 아님)하고 a만 재평가 요청 → a는 "제재된 재사용"으로 정정되어 2위로 복귀(단, 레일+지배패널+사이드패널 3분할 형태 자체는 아카이브 전역에서 비슷한 빈도로 재현되는 일반적 형태라는 비(非)실격성 관측은 유지). c는 1위 — 연속 단일컬럼 내러티브(스탯밴드·중앙split·전폭테이블 전무)가 아카이브 어디에도 없는 유일한 매크로 아키타입(단, `r47/c`와 ARR-at-risk/헬스스코어 **개념**은 공유 — 메커니즘은 다름, 확인됨). b는 도메인 자체는 클린하나 Gantt+today-marker 장르가 아카이브에서 가장 재활용되는 차트 장르 중 하나(5개 인스턴스, 프로덕션 갤러리 `dash/d50` "Cadence" 포함 — 단 코드/상수 공유는 0건).
- **집계**: 1위표 b=2(렌즈1·2) · c=1(렌즈3) · a=0. 완전동률 아님 — **b 2:1 다수결 승자**(tie-break 불요). **WINNER: b ("Sendrail")**.

## 5. LEARN — 격리 적재
1건 append (`vault/00-principles/dash-deltas-provisional.jsonl`):
- **신규 L1** — 디스플레이 활자 화이트리스트 규칙("헤드라인급 텍스트에만")이 하드게이트 수준(파일 1종·웨이트 3종)에서는 통과하면서도 정신을 어긴 사례: 이번 라운드 3후보 중 2개(a, c)가 독립적으로 자신의 배정 디스플레이 활자를 작고 반복되는 행 단위 데이터 텍스트(레일 라벨, 팔레트 결과, ARR 수치, 계정 점수)에까지 적용했다. 어떤 하드게이트도 이를 못 잡는다(웨이트 게이트는 웨이트 종수만 세지 폰트패밀리 전환 스케일은 안 봄) — judge 렌즈가 사용처별로 "진짜 헤드라인급인가"를 분류해서만 발견됨. b만 유일하게 활자를 단일 h1에만 한정.

## 6. 지식 정제 게이트
- 충돌 쌍: 없음(신규 delta가 기존 delta와 비충돌).
- 레벨 재책정: 이번 delta는 2후보(a, c) 독립 재현(같은 라운드 내)이나, 기계검증 가능(디스플레이 활자 하드게이트)은 아니고 이 특정 하위패턴의 최초 관측 — **L1 유지**(일반 디스플레이 활자 화이트리스트 규칙 자체는 이미 정본에 있음, 이번 delta는 그 규칙의 "범위" 하위조항).
- 질문 강제 생성: 충돌 쌍 없음. **`capture-shots.mjs` 툴링 간극**(내부 `overflow-y-auto` 셸에서 `body.scrollHeight`가 뷰포트와 동일하게 보고돼 스크롤 프레임이 누락되는 문제, SCORES.md "오케스트레이션 노트" 참조)은 원인과 해결방향이 이미 파악됐으므로 열린 질문이 아니라고 판단 — `questions-queue.md` 등재 없음, 본 DECISION과 ledger note에만 기록.
- `reassign-queue.md`: #32 소진 처리(아카이브로 이동, 결과와 무관하게 — 사유는 완전히 해소됨).

## 7. 기록 + 커밋
- `auto-ledger.jsonl` append: target=dash, round=auto-dash-r81, winner=b, no_winner=false, judges={lens1:b, lens2:b, lens3:c}, variety={theme:light, accent:emerald, face:wide}.
- `vault/index.md` "세대 기록"에 `[[20-generations/2026-12-22-auto-dash-r81/DECISION|auto-dash-r81]]` 등재.
- 정본(dash-brief-v3.md·design-principles.md·page-brief-core.md·page-brief-repo.md·brief-*.md·native/GENERATION.md·native/src/tokens.ts·`/dash`갤러리·`/v1`-`/v5`) 전부 무변경 — `git diff origin/evolve/dash` 대조 확인.
- jsonl 전부 append-only(dash-deltas-provisional.jsonl +1줄, auto-ledger.jsonl +1줄). `reassign-queue.md` 편집(#32 대기중→아카이브 이동 — 이 파일 자체의 설계된 큐 워크플로우이지 jsonl append-only 불변식과는 별개).
- main 커밋 없음, `evolve/dash`만. 웹 dev 서버(3100, 이 라운드가 기동) 라운드 종료 시 정지.
- **이 세션의 2회 요청 중 2회차(최종)** — 1회차 `auto-native-r77`(native, 승자 a "Request Early Escrow Release")와 함께 이 세션의 2라운드 요청이 모두 완료됐다.
