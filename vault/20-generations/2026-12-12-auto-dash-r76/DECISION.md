# DECISION — auto-dash-r76

## 0. 라운드 수 확정 (스케줄 세션 2회 요청 대응)

스케줄 세션이 `/dash-evolve 2`(연속 2라운드)를 요청했다. `node scripts/round-budget.mjs --explain 2` → **N=1**(사유: "미채움 0종 — N≥2 의 근거(커버리지)가 없다" — `app/src/lib/works.ts` `PAGE_TYPES` 18종 전부 카탈로그에 등재됨). 스크립트가 1을 낸 그대로 이번 호출에서는 **1라운드만** 돈다 — 과거 세션들의 다수 선례(`auto-dash-r72`+`auto-native-r67` 2026-12-05, `auto-dash-r73`+`auto-native-r69` 2026-12-09, `auto-landing-r66`+`auto-dash-r75` 2026-12-11)와 동일하게, **스케줄 세션 전체는 §0~§7을 두 번 순차 수행**하고 각 수행마다 round-budget.mjs를 독립적으로 재호출한다(0종이 유지되면 매번 N=1을 반환하는 것이 정상 동작이며 버그가 아니다). 이번은 그 2회 중 **1회차**다.

## 0-0. 서브에이전트 가용성

`Agent` 도구 가용 확인됨 — designer 3개·judge 3개 모두 독립 `general-purpose` 서브에이전트로 직접 디스패치(이 세션이 블라인드 생성/판정을 만들지 않음, `self_judged: false`).

## 타깃 결정

- UTC 요일: 2026-12-12 토요일(`getUTCDay()===6`) → native 주기(월요일 고정) 불발동.
- 미채움 큐: `node -e "..."` 스크립트 실행 → `unfilled: []` (18종 전부 등재). → `['dash','landing','native']` 균등 난수 → **dash**.
- reassign-queue.md "대기 중": dash 항목 없음(#29는 2026-12-11 `auto-dash-r75/a`로 이미 소진). 후보 3개 전원 자유 탐색.
- 라운드 번호: ledger 최대 `auto-dash-r75` → **r76**.

## 다양성 금지 축 (`scripts/catalog-variety.mjs`)

최근 3라운드(r75/r73/r72) 승자 축: dark/emerald/grotesk · light/lime/mono · dark/amber/grotesk. `banList(window=3,themeRun=2)` → `{theme:[], accent:[], face:["grotesk"]}` (grotesk 2회 →금지). 테마·액센트는 무제약이나, 세 후보에 명시 배정(활자 서로 다른 것 + grotesk 회피):
- a: light / blue / `--font-display-wide`
- b: dark / violet(Tailwind 클래스, 역사적 hex 계열 아님) / `--font-display-mono`
- c: light / orange / 디스플레이 활자 없음(Pretendard 단독)

## 매크로-골격 선제 회피

최근 5라운드(r71~r75) 버킷 — feed-centric · PLG funnel+cohort(2회) · vendor-review toggle-drawer · editorial calendar+board · 3-pane capacity desk · bento-grid 8타일 · single-column pipeline workbench · map+ranked-list · gantt/timeline · dense datagrid load-board · split A/B comparison · master-detail ticket-rail · calendar/kanban toggle — 전부 배정 전 designer 프롬프트에 금지 목록으로 명시. 3후보에 서로 다른 도메인/지배시각화 배정: a=query-builder 로그검색 콘솔(시간버킷 히스토그램+결과표), b=레이더차트 벤더비교 콕핏(레이더↔바 토글+비교표), c=단일운영자 상태그리드 터미널(서비스×리전 레이턴시 그리드+알럿레일).

## 1. RETRIEVE

BRIEF(`dash-brief-v3.md`) · `page-brief-core.md` · `page-brief-repo.md` 전문 로드. `reassign-queue.md` "대기 중"(dash 없음). DELTAS(`dash-deltas-provisional.jsonl`, 119건 중 비-refuted·비-superseded 64건 — L2 9건 전문 + 최근 L1 12건(r64~r75))을 조립해 3 designer 프롬프트 본문에 지시문으로 옮겨 적음(경로 링크 아님). 참조 카탈로그 4종(`charts`·`colors`·`ux-guidelines`·`motion.catalog.md`) 전문 로드·반영. `curation-criteria.md` 전문 로드(meta-기준). `/dash` 갤러리(d29~d55) + dash-evolve 누적분 샘플링해 중복 금지 목록 작성.

## 2. GENERATE

3개 독립 `general-purpose` 서브에이전트 병렬 디스패치(각자 조립된 브리프 전문 수신, 정본 경로 미제공). 전원 완료 확인(파일 존재만으로 판단하지 않고 각 에이전트의 `SubagentHandback` 완료 보고를 기다림). 산출물:
- **a — Tracebase** (log-search console): query-builder pill bar + 24h histogram(8/12) + BucketDetailCard(4/12, pinnedHour=9 기본 비어있지 않음) + 전폭 ResultsTable. 인터랙션 6종.
- **b — Vantage** (vendor-benchmark cockpit): 3-vendor radar↔bar 토글 + weighting-profile 세그먼트 + leaderboard 카드 + 전폭 ComparisonTable. 인터랙션 7종.
- **c — Keel** (infra status terminal): 9서비스×6리전 레이턴시 그리드(table-fixed) + Cell Inspector(핀) + Alert rail(심각도 필터). 인터랙션 5종, 사이드바 없는 터미널형 크롬(브리프가 명시 허용한 예외, 단 계정메뉴 등 정체성 어포던스는 유지).

**게이트 직전 동결 해시**(`cat */*.tsx */*.ts .../_components/*.tsx .../lib/*.ts | shasum`): `763815c5dd35cce08f15c70b43c1e497375ed519`(1-fix 전) → 최종 `96fd5c4422e990a7464a04e28030fe65f123a22f`(1-fix 후, §3 참조).

## 3. HARD GATE

1차 게이트 결과(요약, 상세는 SCORES.md):
- a: sweep cell-overlap 2곳(390 Status↔Message 22px · 1264/1280 notifications-svc↔500 13/10px) + a11y `label-content-name-mismatch`(Account menu).
- b: lint 3건(`react-hooks/set-state-in-effect`×2 · `react-hooks/static-components`×1) + sweep cell-overlap(390 Lighthouse↔Fathom 8px) + a11y(`button-name`·`color-contrast`·`label-content-name-mismatch`).
- c: a11y `label-content-name-mismatch` 55건(Account menu 1 + 그리드 셀 버튼 54 — **단일 공통 컴포넌트 결함**, 55개 인스턴스가 아니라 1곳의 구조적 원인).

**1-fix 루프 — 정제 조치 (오케스트레이터 보고 불완전에 대한 보정, 2회분 모두 "같은 1회 기회"로 처리):**
- a: 1차 메시지에 sweep 2곳 + a11y 1건만 전달(`tail -80`으로 raw 게이트 출력을 받아 lint 섹션이 절삭되어 못 봄 — 오케스트레이터 실수). 디자이너가 그 3건을 고친 뒤 재게이트에서 **최초부터 존재했으나 한 번도 전달되지 않은** lint 6건(`CommandPalette.tsx`·`NewSearchModal.tsx`의 `set-state-in-effect` 3건 + `page.tsx`의 unescaped-entities 3건)과 sweep 잔존 3px(22px→3px, 완전 해소는 아니었음)가 추가로 드러났다. 이를 **같은 1회 수정 기회의 완결**(디자이너 코드의 재발 결함이 아니라 오케스트레이터 보고 결손이 원인)로 처리해 2차 보정 메시지를 보냈고, 디자이너가 전부 해소했다. 재게이트 **PASS**(a11y 97, `aria-progressbar-name` — 승격 하드페일 목록 밖이라 통과에 영향 없음).
- b: 1차 메시지에서 모든 1차 위반을 정확히 전달했고 디자이너가 6건 전부(lint 3·sweep 1·a11y 3) 해소했다. 재게이트에서 `button-name`·`label-content-name-mismatch`·lint·sweep은 전부 클린이었으나, `color-contrast`가 **데스크톱 Lighthouse 프리셋에서만** 재검출(`New comparison` 버튼, white-on-violet-500, 4.4:1 — 오케스트레이터가 최초 1차 확인 시 모바일 프리셋만 보고 데스크톱 프리셋을 안 돌려 놓침). 역시 같은 1회 기회의 완결로 보정 메시지 1건 전달, `bg-violet-600`으로 1단 교체해 해소. 재게이트 **PASS**(a11y 100).
- c: 1-fix 1건(그리드 셀 버튼 공통 컴포넌트 + Account menu 버튼, 각 1곳 — 55개를 개별 수정하지 않고 구조 원인 1곳만 수정)으로 완전 해소. 재게이트 **PASS**(a11y 100, 10/10).

3후보 전원 최종 **PASS**. §4로 진행.

**자진 신고(디자이너 c)**: Cell Inspector(핀 상태에서만 보이는 비-기본뷰)의 미니바 버튼 4개에 유사한 aria-label 패턴이 있을 수 있음 — 기본뷰 스캔 밖이라 하드게이트가 못 봄. lens1이 소스에서 위치를 특정(`c/page.tsx:842-876`)했으나 정적 추론만으로는 실제 결함 여부를 확정하지 못함(렌더/axe 실행 필요) — 미확정으로 기록.

## 4. JUDGE 패널 (3렌즈 블라인드, general-purpose 3개 독립 디스패치)

프레임 예산 준수: 후보당 4장(`<v>-1440` · `-1440-s35` · `-1440-s100` · `-390`). 컨셉 노트 비공개, 소스 경로만 제공.

### 렌즈1 (브리프/프로파일 준수) — **a > b > c**
전원 하드게이트 항목(영문 카피·결정론·이미지·포커스·테마·폰트규율·앱셸·중복없는 dead-control)을 소스 대조로 확인, 클린. 활자 3종 준수(a=wide, b=mono, c=없음, 전부 지정 범위 안에서 누출 없음). 테마 분리(a 라이트, b 다크 zinc-950/white-10, c 라이트) 확인. 갈림점: **c의 데이터 그리드 테이블에 `<caption>`이 없음**(scope는 있으나 caption 부재 — 하드게이트 축 밖이지만 page-brief-core §2 "시맨틱 테이블" 요구사항 위반, lens1이 직접 특정) — 이것이 c를 3위로 내린 결정 요인. 1위 a와 2위 b는 모두 caption/scope/aria-sort+가시 정렬아이콘을 갖춰 동급 준수. c의 미확정 Cell Inspector 캐비어트는 "비기본뷰 디자이너 자체감사" 요건의 정당한 관찰로 기록(확정 위반 아님).

### 렌즈2 (상용 SaaS 완성도) — **b > a > c**
b가 가장 완결: 레이더 기본상태 전원 채움(비어있지 않음), 가중치 평균 수계산까지 검증(84/83/80 일치), 가시 정렬아이콘, 모바일 반응형. a는 Bucket Detail 기본값 있음(pinnedHour=9)·모바일 컬럼-숨김 채택(스크롤 아님, 이 카탈로그가 선호하는 패턴)이 강점이나, **1440-s100 프레임에서 Source 컬럼 중간-단어 절단**("notificati...", "payment...")이 실제로 보임(그리드 크래프트 룰 "말줄임 최소화" 위반, 하드게이트 축 밖) + 사이드바 5개 중 4개가 플레이스홀더. c는 두 가지 이 카탈로그의 기명 결함을 동시에 가짐: ① Cell Inspector가 **핀 전 완전히 빈 상태**("Select a cell..." 안내만, 기본 선택 없음 — auto-dash-r40 계보의 "선제 선택 없는 빈 2차 패널" 정확히 재현) ② 모바일 그리드가 **스크롤 힌트 없는 수평스크롤**(컬럼-숨김 대신, a와 정반대 선택).

### 렌즈3 (구조 차별성) — **c > b > a**
**핵심 발견**: a와 b가 서로 다른 도메인/지배시각화를 배정받았음에도 **동일한 매크로-셸**로 독립 수렴했다 — 사이드바(워크스페이스스위처+네비+계정)+톱바(⌘K+CTA+벨+아바타) → 전폭 헤드라인/스탯밴드 → [지배시각화-페인+보조정보-페인] 분할 → 트레일링 전폭 정렬가능표. a(`page.tsx:286-313`)·b(`page.tsx:273-301`) 소스 구조가 이 4단 구성을 그대로 반복. c만 사이드바 없는 터미널 크롬으로 이 패턴을 탈피. 선택 파급축 서열(전면재계산<단일축부분재계산<다축독립스코프)로는 b가 가장 엄밀(3축 독립 스코프를 실제 read-site 추적으로 검증)하지만, a·b 공통의 셸 수렴 결함과 함께 b의 "헤드라인+랭크드엔티티카드+상세표" 구성이 이 카탈로그의 기존 "PLG funnel hero+cohort table"(2회 기록) 형태를 스킨만 바꿔 반복한다는 2차 지적도 있음. c는 그리드+Alert rail이 공유선택의 순수 소비자가 아니라 각자 1급 콘텐츠(독립 severity 필터·Locate 액션)를 가져 "3-pane 포화버킷"으로도 붕괴하지 않음 — 구조 차별성 1위.

### 집계 — 3파전 완전 동률, tie-break 적용

1위표: a=1(렌즈1) · b=1(렌즈2) · c=1(렌즈3) — 완전 동률. no-winner 표 0 → 억지 승자 금지 규칙은 저지되지 않으나, [[curation-criteria]] "3파전 동률 tie-break 예외"(2026-07-25, Q2 origin) 적용 조건을 확인: *"완전 동률 시 brief 렌즈(렌즈1) 우선을 유지하되, archetype 렌즈(렌즈3)가 그 brief-렌즈 1위 후보를 최하위로 명시 판정했으면 동률 우승서 제외하고 나머지 중 brief 1위 재적용."*

렌즈1의 1위 = **a**. 렌즈3의 순위 = c(1) > b(2) > **a(3, 최하위)** — 예외의 전제(브리프렌즈 1위를 archetype 렌즈가 명시적으로 최하위에 둠)가 **성립**한다(참고: Q48은 이 전제가 성립하지 않은 반례를 다뤘고, 여기서는 r75/auto-landing-r66과 같이 전제가 깨끗이 성립하는 전형적 사례다). → **a 제외**. 남은 {b, c} 중 렌즈1 선호(b>c, 2위>3위) 재적용 → **승자 = b (Vantage)**.

no-winner 아님. self_judged 아님(Agent 도구 사용, 독립 블라인드 디스패치).

## 3-1. 판정 후 수정

없음. b(승자)에 규칙 위반 지적 없음 — 렌즈1·2 전원 b를 2위/1위로 두고 지적한 결함도 "Vendor directory/Vendor insights" 라벨 불일치(렌즈2, 취향 수준) 뿐 — §3-1 범위(규칙 위반 해소)에 해당 안 함.

## 5. LEARN

delta 1건 적재(아래 §7 스크립트 호출 참조) — 렌즈3이 낸 **매크로-셸 수렴** 발견. 선정 이유: 가장 재사용 가능하고(향후 라운드의 배정 설계에 직접 적용 가능), 승자(b) 자신의 판정 사유(렌즈3의 2차 지적)에서 추출됨, 기존 [[curation-criteria]] Q14/Q22/Q30 "수렴은 배정으로 못 막는다"의 **한 층 더 낮은 구체 사례**(도메인/지배시각화를 갈라도 페이지 매크로-구성 자체가 수렴)로 명확히 자리매김.

## 6. 지식 정제 게이트

DELTAS(dash) 클러스터링 — 신규 delta는 기존 L2 9건과 충돌 없음(상호보완적 — 기존 L2들은 테이블/셀/포커스 등 하드게이트 인접 결함, 신규는 judge-레벨 구조 판단). 재현 임계: 이번이 **1회차 관측**(새로운 구체 축 — "매크로-셸 4단 구성"이라는 이전에 명시되지 않은 레벨) → **L1 유지**, 승격 보류. 레벨 재책정 대상 없음.

**질문 강제 생성 검토**: 충돌 쌍 없음. meta-기준으로 정당화 불가한 지점도 없음(기존 Q14/Q22/Q30 계보의 연장이라 새 질문보다는 그 계보에 누적되는 관찰로 충분 — 동일 유형 중복 방지 원칙에 따라 신규 질문 미등재. 다만 "매크로-셸(사이드바+톱바+스탯밴드+분할+표)도 명시적 회피 축으로 다음 GENERATE 선제체크 목록에 넣을 것인가"는 다음 라운드 이상 재현 시 재검토 대상으로 이 DECISION에 남긴다).

레벨1 (브리프 compliance) 에서 c가 지적받은 "`<caption>` 부재"는 기계 검증 가능하고(axe에 해당 전용 audit는 없으나 정적 grep으로 `<table>`마다 `<caption>` 존재 검사는 가능) 단일 후보 1회 관측이라 이번 라운드에서는 delta로 적재하지 않고 이 DECISION에만 기록 — 재현되면 L1 delta 대상.

## 7. 기록

- auto-ledger.jsonl append (하단 참조) — `target:'dash'`, `round:'auto-dash-r76'`, `winner:'b'`, `no_winner:false`, `variety:{theme:'dark',accent:'violet',face:'mono'}`.
- `vault/index.md` "세대 기록" 섹션에 `[[20-generations/2026-12-12-auto-dash-r76/DECISION|auto-dash-r76]]` 등재.
- 정본(`dash-brief-v3.md`·`design-principles.md`·`page-brief-core.md`·`page-brief-repo.md`·모든 `brief-*.md`·`/dash` 갤러리·`/v1~v5`·`native/GENERATION.md`+`tokens.ts`) **무변경**.
- `dash-deltas-provisional.jsonl` append-only(1건 추가).
- `reassign-queue.md` 무변경(이번 라운드 신규 재배정 대상 없음 — 전원 하드게이트 최종 통과).
- main 커밋 없음, `evolve/dash`만.
- 이 세션의 **2회 요청된 연속 라운드 중 1회차**. 2회차는 §0부터 재실행하여 별도 수행(이번 라운드가 append한 delta·DECISION을 읽은 상태로 시작, dash는 이번 실행에서 이미 생성했으므로 미채움 큐 재확인 후 다음 항목으로 — 큐가 계속 0종이면 다시 dash/landing/native 균등 난수).
