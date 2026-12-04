# DECISION — auto-dash-r69

## 0. 편차 고지 · 라운드 수 확정

- 이 실행은 예약된 무인 작업(scheduled task)이 `/dash-evolve 2`에 해당하는 동작을 요청했다. `node scripts/round-budget.mjs "2"` → **`1`**, `node scripts/round-budget.mjs --explain "2"` → `미채움 0종 — N≥2 의 근거(커버리지)가 없다`. `app/src/lib/works.ts`의 `PAGE_TYPES` 18종이 전부 카탈로그에 1건 이상 등재돼 있어 미채움 큐가 0종이므로, 스킬 §0-0-1 규칙에 따라 **이번 실행은 1라운드만 완주한다.** 호출 측 프롬프트가 "2라운드 순차 실행"을 요청했음을 첫 절에 명시한다 — 둘째 라운드는 이 스킬 실행 범위 밖이다(이 프롬프트는 타깃 결정 로직을 스킬에 위임하도록 설계돼 있고, 스킬이 N=1을 반환하면 그대로 따른다).
- **오케스트레이션 주체**: 이 라운드는 최상위(비-fork) 세션이 직접 §1~§7을 수행했다. 중간에 "포크(fork) 서브에이전트"와 "범용(general-purpose) 서브에이전트에게 라운드 전체를 위임"하는 두 가지 위임을 시도했으나 둘 다 **Agent 도구로 더 깊은 서브에이전트(designer/judge)를 추가로 디스패치할 수 없다는 환경 제약**에 부딪혀 중단했다(포크는 Agent 호출 자체가 금지돼 있었고, 범용 위임 에이전트는 자신의 도구 목록에 Agent/Task류 디스패치 도구가 전혀 없었다 — 중첩 에이전트 디스패치가 이 환경에서 비활성화돼 있는 것으로 보인다). 이 사실을 확인한 뒤 **최상위 세션이 직접** designer 3개·judge 3개를 `Agent` 도구로 디스패치했다 — §0-0의 "블라인드·독립 판정" 전제(세 designer와 세 judge가 서로를 모르는 별도 에이전트)는 그대로 유지됐다. `self_judged` 플래그는 불필요하다 — 생성과 판정 모두 독립 서브에이전트가 수행했고, 오케스트레이터(최상위 세션)는 조립·중계·집계만 했다.
- **native 주기**: 오늘(2026-11-29, UTC 일요일, `getUTCDay()===0`)은 월요일이 아니므로 native 주기 강제 불발동.
- **타깃 결정**: §0 스크립트(`unfilled.length`가 0이므로 `base=['dash','landing','native']` 균등 난수) → `dash` 확정.
- **라운드 번호**: `auto-ledger.jsonl`에서 `dash` 타깃 최대 라운드 = 68 → 이번 라운드 = **69**.
- **다양성 금지 축**: `scripts/catalog-variety.mjs`의 `banList()`를 최근 dash 승자 3건(r68 dark/violet/mono, r67 light/lime/grotesk, r66 dark/indigo/wide)에 돌린 결과 **빈 금지축**(`{theme:[],accent:[],face:[]}`) — window=3 안에 테마·액센트·활자 어느 것도 2회 이상 반복되지 않았다. 카탈로그 전체 분포(65작품)는 amber·teal 각 8, violet-hex 7, pretendard 활자 29/65로 치우쳐 있음을 designer 프롬프트에 "회피 권장(강제 아님)"으로 전달했다.
- **재배정 큐**: `reassign-queue.md` "대기 중"에 dash 타깃 항목 #27("Relay" — r68/b, min-w-0 누락으로 탈락)이 있어 후보 a에 배정, 탈락 사유를 지시문에 그대로 포함했다.

## 1. RETRIEVE 요약

읽은 정본: `dash-brief-v3.md`(98줄 전문) · `page-brief-core.md`(125줄 전문) · `page-brief-repo.md`(59줄 전문) · `reassign-queue.md` #27 전문 · `curation-criteria.md`(135줄 전문) · 카탈로그 4종(`charts`·`colors`·`motion`·`ux-guidelines`) 전문 · `dash-deltas-provisional.jsonl` 108개 중 최근 ~20개(r51~r68) 전문 발췌(이전 라운드들이 이미 브리프 본문에 편입된 구 delta는 브리프 재읽기로 커버) · `auto-ledger.jsonl` dash 최근 6개(r63~r68) · r64~r68 candidates/*.md 1~3행 발췌(매크로버킷·제품명 중복 회피용).

중복 금지 목록으로 designer에게 전달한 것: 최근 제품명/도메인(Weir·Jobline·Vigil·Tracewave·Harborwatch·Fulcrum·Gridwell·Siteframe·Spendmesh·Tendril·Tarn·Ledgerflow), 최근 과포화 매크로버킷(3-페인 마켓: r65/a·r66/a·r68/a 3회 연속, hero+인라인스탯: r65/c·r68/c 2회 연속).

## 2. GENERATE

3 designer를 `Agent` 도구(subagent_type: general-purpose)로 병렬 디스패치, 조립한 브리프 전문(경로가 아니라 본문)을 각자 프롬프트에 포함:
- **후보 a**: 재배정 큐 #27 소비 — "Relay" 형태(feed-centric, light/blue/`--font-display-wide`)를 그대로, 지정된 `min-w-0` 수정을 포함해 재구현. Designer가 "Patchbay"(워크플로 자동화 실행 콘솔)로 명명.
- **후보 b**: 자유 탐색, 매크로스켈레톤=master-detail 배정(dark/rose/`--font-display-mono`). Designer가 "Shelfpoint"(SKU 재고 관리 콘솔)로 명명.
- **후보 c**: 자유 탐색, 매크로스켈레톤=calendar/board-centric 배정(light/emerald/`--font-display-grotesk`) — 이 버킷은 r64/b 이후 미사용. Designer가 "Tideline"(콘텐츠 캘린더/발행 큐)으로 명명.

세 designer 모두 완료 확인(각자 SubagentHandback으로 파일 목록·인터랙션·폰트/웨이트 확인을 명시 보고) 후 §3로 진행.

**동결 해시 (GENERATE 직후, 1-fix 전)**: `9b8b79e15f9873c45ba15e691f216b04e8efc4eb`
(이 값은 컴파일 깨짐 수정 — b의 `LocationTable.tsx`가 `./ui`에서 `FOCUS_RING_INSET`을 잘못 import해 b·c 라우트가 전부 500을 반환한 것을 `./focus`로 정정한 뒤의 값이다. 이 수정은 §3 게이트 실행 **이전**, "게이트할 수 있는 상태로 만드는" 전제 조건 교정이라 1-fix 예산을 소모하지 않았다.)

## 3. HARD GATE

### 3-1. 1차 게이트 (해시 `9b8b79e...`)

| 후보 | 결과 | 주요 위반 |
|---|---|---|
| a | **FAIL** | static `img-needs-alt`(1·오탐), lint 경고 1(미사용 import), sweep `table-overflow` 4건(1536·1664px) |
| b | **FAIL** | lint 에러 1(`react-hooks/set-state-in-effect`), lint 경고 1(미사용 prop) |
| c | **FAIL** | lint 에러 1(`react-hooks/set-state-in-effect`) |

**후보 a 상세**: `ui.tsx:129`의 주석 "no `<img>`, no stock photography"가 문자 그대로 `<img>`를 포함해, `dash-static-check.mjs`의 소스 레벨 `img-needs-alt` 스캐너(블록 주석만 스트립하고 `//` 라인 주석은 스트립하지 않음)가 이를 진짜 미완성 `<img>` 태그로 오인했다 — **실결함이 아니다**(정제 조치 절 참조). sweep 실결함은 Playwright 직접 측정으로 "Last run" 셀의 `whitespace-nowrap` 텍스트("3h 14m ago")와 "Success" 헤더(아이콘+대문자+자간)가 `table-fixed`+`colgroup%` 배분폭보다 근소하게(10px·11px) 넓었던 것 — Workflow·Status 컬럼은 이미 폭 여유가 0이라 퍼센트 재분배로는 해결 불가, 콘텐츠 자체를 줄이는 것이 유일한 해법이었다.

**후보 b·c 상세**: 둘 다 동일한 `auto-dash-r56` 계보 결함("prop 변경 시 상태 리셋을 `useEffect`로 하면 `set-state-in-effect`에 걸린다")을 독립적으로 재현했다 — b는 `CommandPalette.tsx`(검색어 변경 시 `activeIndex` 리셋), c는 `PinPanel.tsx`(아이템 변경 시 `detailTab` 리셋).

### 3-2. 1-fix 적용

- **a**: (1) `ui.tsx:129` 주석을 `<img>` 리터럴을 피하도록 재서술(`dash-static-check.mjs`의 알려진 사각 — 아래 §6 참조). (2) `WorkflowTable.tsx`에서 미사용 `FOCUS_RING` import 제거. (3) `data.ts`의 `formatRelativeMinutes`에서 중복 접미사 " ago" 제거 + `WorkflowTable.tsx`의 "Success" 정렬 헤더 레이블을 "Rate"로 축약 — 두 변경 모두 셀/헤더의 필요 폭을 줄여 1536·1664px 폭 부족을 해소.
- **b**: `auto-dash-r56` delta가 이미 적어 둔 안전한 처방(ref/tick 우회가 아니라 effect 자체를 없애는 쪽)을 따랐다 — `activeIndex` 리셋을 검색 입력의 `onChange` 핸들러로 이동(`handleQueryChange`), 별도 effect 삭제. 미사용 `onPin` prop을 `SkuDetailFilled` 시그니처와 호출부에서 제거.
- **c**: 같은 계보, "마운트/언마운트로 신선한 초기 상태를 얻는다" 쪽 처방을 적용 — `<ItemDetail>` 호출부에 `key={item.id}`를 추가해 핀 변경 시 컴포넌트가 리마운트되며 `detailTab` 상태가 자연히 초기화되게 하고, 리셋 effect와 이제 미사용인 `useEffect` import를 제거.

**동결 해시 (1-fix 후)**: `b2dbdc828f1e25129a6b8b0f987e59897d1efa17`

### 3-3. 재게이트

| 후보 | route | types | static | lint | weights | sweep | focus | console | a11y | perf |
|---|---|---|---|---|---|---|---|---|---|---|
| a | ✅ | ✅ | ✅ | ✅ | ✅ 3종 | ✅ | ✅ | ✅ | 100 | 87 |
| b | ✅ | ✅ | ✅ | ✅ | ✅ 3종 | ✅ | ✅ | ✅ | 100 | 92 |
| c | ✅ | ✅ | ✅ | ✅ | ✅ 3종 | ✅ | ✅ | ✅ | 100 | 94 |

전원 **PASS**. 3후보 모두 §4 JUDGE로 진행. (상세: `SCORES.md`)

## 4. JUDGE

스크린샷: `capture-shots.mjs`를 세 후보에 각각 실행 — 전부 **단일 스크롤 프레임**(1280/1440/1920/390, scroll=0)만 생성됐다. 원인은 결함이 아니라 설계: 세 대시보드 모두 `lg:h-screen`류 뷰포트 락 앱셸(사이드바+고정 높이 패널, 내부 스크롤)을 써서 페이지 자체의 세로 길이가 뷰포트 높이를 넘지 않는다 — `scrollPlan()`이 `max(0, pageHeight-viewportHeight)=0`을 내 네 스크롤 분수가 전부 0으로 축약된다. blank 프레임 0건(세 후보 모두).

judge에게는 1440·1920·390 3프레임/후보(프레임 예산 준수)를 줬다. 3 judge를 `Agent` 도구로 병렬 디스패치, 블라인드(컨셉 노트·DECISION·SCORES 비공개, 소스 경로만 공개) — 각 judge에 타깃 파라미터 표의 렌즈 하나씩 배정.

### 렌즈1 (브리프/프로파일 준수) — 1위 **a** · 2위 c · 3위 b

핵심 근거: a는 라이트 테마·포커스 가시성·활자 규율을 전부 깨끗이 지켰고, 유일하게 사진/스톡이미지 노출이 0이며, 유일하게 정렬 방향을 **아이콘으로도** 보여줌(`WorkflowTable.tsx:4,201` — 다른 두 후보는 `aria-sort`만 있고 시각적 화살표가 없거나(b), 있음(c)). c는 전체적으로 깨끗했으나 모바일(390px)에서 캘린더 셀의 이벤트 제목이 1글자로 잘림(`CalendarView.tsx:88`의 `truncate`가 54px 셀에서 사실상 읽을 수 없는 수준). b는 그 외에도 유일하게 정렬 테이블에 시각적 화살표가 전혀 없음(`LocationTable.tsx:61-78` — `aria-sort`만).

**오판 1건 발견 (§6/Q83 참조)**: 렌즈1이 b·c의 `images.unsplash.com/photo-<id>` 사용(`next/image`로 고정 ID)을 "random-photo-service 위반"으로 지목했으나, `page-brief-core` §3은 고정 ID unsplash를 명시적으로 **허용**하고(§3: "images.unsplash.com/photo-<고정ID>처럼 사람이 고른 사진은 허용된다"), `dash-static-check.mjs`의 `no-random-image-host` 정규식도 `images.unsplash.com`을 금지 목록에 넣지 않았으며, 두 후보 모두 §3 `static` 게이트가 이미 "위반 0"으로 통과했다(§3-3 표). **이 오판은 순위에 영향을 주지 않는다** — b는 이 오판과 무관한 다른 사유(정렬 아이콘 부재)로 3위였고, c의 2위도 이 오판 하나로 바뀌지 않는다(렌즈1 자체가 두 번 같은 오판을 b와 c 모두에 적용해 상대적 순위를 바꾸지 않았다). 상세는 `questions-queue.md` Q83.

### 렌즈2 (상용 SaaS 완성도) — 1위 **a** · 2위 b · 3위 c

핵심 근거: a·b 둘 다 강하고 근소한 차이였으나, a가 1920px에서 실제 3열 그리드로 재배치되는 유일한 후보(b·c는 폭만 넓어지거나 max-w 캡 안에 머묾)이고, 지배 시각화(워크플로 테이블·심각도 불릿차트)가 호버 없이 항상 핵심 수치를 보여준다. c는 "이 프리뷰에서는 지원하지 않습니다" 류의 **자기-선언 미구현 스텁**이 4곳(`CalendarView.tsx:34,42`, `PinPanel.tsx:175,182`) 있고 파이프라인 패널의 기본 수치가 호버에 게이팅돼 있어(`PipelinePanel.tsx:86,115-127`) 상용 완성도 기준에서 가장 뒤처졌다.

### 렌즈3 (아키타입 차별성) — 1위 **c** · 2위 a · 3위 b

핵심 근거: c가 선택-파급 분리의 최고 티어(독립된 `pinned`/`hoveredChannel` 축, 2/3 패널이 공유 선택과 무관한 1차 콘텐츠 보유)를 가장 깨끗하게 구현했고, 캘린더↔보드 전환이라는 추가 구조적 축까지 갖췄다. a도 티어3(세 독립 상태: `workflowFilterId`/`pinnedRunId`/`peekRunId`)이지만 pin/peek이 "같은 종류 객체의 농도 다른 버전"이라 c보다 얕다고 판정. b는 기술적으로는 분리된 `useState` 두 개(`hoveredIndex`/`hoveredWarehouseId`)가 있지만 둘 다 핀 없이는 렌더되지 않는 단일 패널(`SkuDetail`) 안에 종속돼 있어, 사실상 "핀 + 흔한 차트 호버"로 읽혀 최하위.

### 집계

1위 표: **a 2표(렌즈1·렌즈2)**, c 1표(렌즈3), b 0표. no-winner 표 0건. **다수결 승자: a ("Patchbay")** — 억지 승자 아님, 명시적 2:1 다수결.

이것은 이 카탈로그가 이미 기록해 둔 "2-1이 정상 결과다"(`curation-criteria.md` Q32) 패턴의 재현이다 — 렌즈3이 홀로 반대한 경우로, 특이 사례가 아니다.

전문 판정은 세 judge의 `SubagentHandback` 원문(랭킹+사유+근거+미확인 범위 포함, 전부 4요건 충족)을 이 세션의 전달 내역에 보존했다 — 요약 위 3절에 반영.

## 4-1. no-winner 아님 — §3-1 정제 조치 불필요

a는 판정 후 추가로 발견된 규칙 위반이 없다(재게이트가 이미 전원 PASS였고 judge도 새 규칙 위반을 지목하지 않았다). §3-1 "판정 후 수정"은 적용하지 않는다.

## 5. LEARN

delta 1건 append (`dash-deltas-provisional.jsonl`): 정렬 테이블의 **시각적 정렬 방향 아이콘**(`aria-sort`만으로는 부족, 기계 게이트는 못 잡지만 judge가 직접 감점) — 렌즈1이 a(아이콘 있음, 1위 근거 중 하나)와 b(아이콘 없음, 3위 근거 중 하나)를 직접 대조해 명시한 사유. level L1 · status provisional · judge_votes `{lens1:a, lens2:a, lens3:c}`.

## 6. 지식 정제 게이트

- **클러스터링**: 이번 라운드가 낸 신규 delta(정렬 아이콘)는 과거 delta와 재현 관계가 아니다(신규 관측). L2/L3 승격 대상 없음 — 이번 라운드는 승격을 발생시키지 않는다.
- **충돌/정당화 불가 사례 2건 기록**:
  1. **`dash-static-check.mjs`의 `img-needs-alt` 소스-레벨 스캐너가 `//` 라인 주석을 스트립하지 않는다** — §3-1에서 실측(후보 a의 `ui.tsx:129` 주석이 리터럴 `<img>`를 포함해 오탐을 냈다). 코드 내 주석 확인: `stripBlockComments()`는 `/* */`·`{/* */}`만 치환하고, §2(source-level img-needs-alt)는 그 결과(`clean`)만 스캔해 `//` 라인 주석 내용은 그대로 남는다. **이번 라운드는 체크 스크립트를 수정하지 않는다** — 1건의 오탐이고, 수정 비용(라인 주석도 스트립하도록 `checkSource`를 바꾸는 것)이 이 라운드의 권한 밖(스크립트 변경은 유지보수 세션 소관) — 대신 이 DECISION과 아래 관찰을 남겨 재발 시 참조하게 한다. 재발 패턴: 과거 `no-raw-img`(line-level 규칙)가 JSDoc 안에서 같은 식으로 오탐 낸 사례가 이미 `dash-static-check.mjs` 자체 주석에 적혀 있다("모션-파일럿 실측") — **같은 종류의 주석-오탐이 §2(source-level) 쪽에서는 아직 안 막혀 있었다**는 것이 이번에 새로 드러난 사실이다. `questions-queue.md`에 별도 질문을 올리지 않는다 — 이미 Q 형태로 쌓인 "계측이 조용히 틀린다"류(Q26·Q82)와 같은 종류이고, 표본 1건으로는 그 질문들에 새로 추가할 일반화가 없다(원인이 이미 명확히 특정됐다: 라인 주석 미스트립).
  2. **렌즈1이 이미 하드게이트로 확인된 사실(고정 ID unsplash 허용)을 위반으로 오판** — `questions-queue.md` Q83으로 등재(위 §4 렌즈1 절 참조). curation-criteria의 기존 원칙("주간 반증 판정 기준 ⑤")이 실제로 위반된 재발 사례이고, 판정 결과에는 영향이 없었다.

## 7. 기록

- `auto-ledger.jsonl` append: `{target:'dash', round:'auto-dash-r69', date:'2026-11-29', winner:'a', no_winner:false, hardgate:{static:'위반 0 (1-fix 후)', sweep:'오버플로 0 (1-fix 후)', lighthouse:'a11y 100 · perf 87'}, judges:{lens1:'a',lens2:'a',lens3:'c'}, refuted:null, variety:{theme:'light',accent:'blue',face:'wide'}}`.
- `vault/index.md` "세대 기록"에 `[[20-generations/2026-11-29-auto-dash-r69/DECISION|auto-dash-r69]]` 등재.
- `reassign-queue.md` 항목 #27을 "대기 중"에서 "아카이브"로 이동, 소진 결과(승자가 됨) 기록.
- dev 서버는 이 라운드가 기동했으므로 커밋 전 종료.
- 정본 2개(`dash-brief-v3.md`·`design-principles.md`)·`/dash` 갤러리·`/v1~v5` 무변경 확인.
- jsonl 파일(`dash-deltas-provisional.jsonl`·`auto-ledger.jsonl`)은 append만 수행, 기존 줄 무변경.
- main 브랜치 무커밋 — 전부 `evolve/dash`에서 수행.
