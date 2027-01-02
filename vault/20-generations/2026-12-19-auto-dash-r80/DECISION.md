# DECISION — auto-dash-r80

라운드 수 확정: 이 라운드는 이 세션(repick-dash-evolve-nightly)의 2회 연속 요청 중 **2번째**(1번째 = `auto-landing-r73`, landing, 승자 c, 이미 커밋 5ccf2b1f). `round-budget.mjs --explain 2` → 1회차 때와 동일하게 `1 미채움 0종` — 이번 호출도 독립적으로 N=1.

Agent 도구 가용성: 있음 — 3 designer + 3 judge(단독 심사이므로 1 생존 후보에 대해 3렌즈) 서브에이전트를 top-level에서 디스패치. self_judged 아님.

타깃 결정: 미채움 0종 → `{dash,native}`(landing은 이번 실행에서 이미 생성해 제외) 균등 난수 → **dash**.

Round number: `auto-dash-r80`(dash 최대 라운드 79 + 1).

## 0. 준비

- reassign-queue.md dash "대기 중": 0건(그 자리의 target:dash 언급은 전부 아카이브 섹션). 3후보 전원 자유 탐색.
- catalog-variety.mjs `banList`(최근 3 dash 승자: r77=light/green/none, r78=light/blue/wide, r79=dark/amber/grotesk) → `{theme:["light"], accent:[], face:[]}` — theme=light 금지, 3후보 전원 dark 강제.
- 디스플레이 활자: 직전 2라운드 승자(r78=wide, r79=grotesk) 제외 → mono/none만 허용 — a=mono, b=none, c=mono.
- accent: 최근 4승자(green/blue/amber/...)와 구분 — a=rose, b=teal, c=sky.
- 매크로-버킷 회피: 최근 5라운드(r75~r79)가 쓴 벤더비교cockpit/table-dominant/node-link그래프/sequential카드스택/feed-centric/heatmap-dominant/conventional-settings/master-detail(r79 승자)/hero+Sankey/calendar-board 를 피해 **3-pane market**(a) · **hero+인라인스탯 워크벤치**(b) · **bento-grid 모자이크**(c) 3종 배정 — 전부 r75~r79 미사용.
- 도메인 사전 덤덤 체크: 3개 designer 모두에게 브랜드명+도메인 키워드 전수 grep을 명시 지시(`auto-dash-r78` Q88 교훈 — 브랜드명 충돌은 별도 레이어). candidate a 는 실제로 자가 그렙에서 `/dash/d52`("Floorline" comp terminal)와의 유사 위험을 사전에 발견해 도메인을 ML 모델 모니터링으로 피벗했다(설계 단계에서 작동한 선례).

## 2. GENERATE

3개 독립 블라인드 general-purpose 서브에이전트, Bash 자가검증 허용(자가 dedup 그렙·tsc·eslint 포함).

- **a** — "Arbiter": repick ML 매치스코어링 모델 모니터링 콘솔(watchlist rail + calibration chart + decision feed). dark/rose(`#f43f5e` fill·`#fb7185` tint)/mono.
- **b** — "Veridex": repick 컨디션그레이딩 QA 콘솔(AI grade vs 사람 QA grade 일치율, 북스타 지표 94.2%). dark/teal(`#14B8A6` fill·ink-on-fill 7.99:1)/no-display-face.
- **c** — "Gradeline": repick 처리허브(인증·등급·사진·출품·반품) 벤토그리드 모자이크 운영 콘솔, 12타일 — 단일 지배 시각화 없음(도메인상 타당한 이유 명시). dark/sky(`#0EA5E9` fill·ink-on-fill 7.18:1)/mono.

## 3. HARD GATE

프리즈 해시: `cat app/src/app/dash-evolve/r80/*/*.tsx app/src/app/dash-evolve/r80/*/*.ts app/src/app/dash-evolve/r80/*/ui/*.tsx | shasum` → `f764bbea294d223fbd5919e118dc492e1e9c62bb`.

- **a**: 1차 `sweep` `table-overflow` 12건(`decision-panel.tsx` 결정 테이블, 1264~1920px, 25px→13px). 오케스트레이터 직접 1-fix(colgroup 18/42/20/20→14/38/16/32) → 재게이트 `table-overflow`는 해소됐으나 **신규** `cell-overlap`("Score"↔"Outcome", 4px)로 재실패. §3 "재실패 시 탈락" 적용 — **탈락**. 진단: `ui/badge.tsx`의 `OutcomeBadge`(아이콘+11px 텍스트 pill, 최대 "Disputed" 8자)가 어떤 colgroup 배분에서도 폭이 빠듯해 열 재배분만으론 못 푼다 — reassign-queue #32에 등재(배지 자체를 좁은 폭에서 변형하라는 구체 지시 포함).
- **b**: 1차 `a11y` 100점 `label-content-name-mismatch`(큐 테이블 Pin 버튼 9개 — 커스텀 `aria-label`이 두 줄 가시 텍스트를 리터럴로 포함하지 않음, Lighthouse desktop preset에서 직접 노드 확인). 오케스트레이터 직접 1-fix(커스텀 aria-label 제거 + `sr-only` 접미사로 콘텐츠-자체-이름 패턴 전환) → 재게이트 10/10 클린, a11y 100. **생존.**
- **c**: 1차 복합 실패 — `a11y` `button-name`(Topbar "New batch" 버튼, `hidden sm:inline` 라벨이 390px 아래서 비어 접근 이름 없음) + `sweep`(`cell-overlap` "Queue"↔"Min/item" 390px 6px, `page-overflow` 390px 10px). 1-fix: `button-name`은 `sr-only sm:not-sr-only`로 정확히 해소, `cell-overlap`은 `AuthQueueCard.tsx` colgroup 재배분+라벨 축약+패딩 축소로 해소. **`page-overflow` 10px는 수정 전후 완전히 동일한 수치로 재실패** — 그 테이블이 원인이라는 오케스트레이터의 추정이 틀렸고 진짜 원인은 미특정. §3 "재실패 시 탈락" 적용 — **탈락**. 단일 결함으로 안 좁혀져(원인 미특정) reassign-queue에는 등재하지 않고 아카이브 노트로만 기록(다음에 재배정한다면 Playwright 바이너리서치로 진짜 원인부터 특정하라는 지시 포함).

**생존 1개(b)** → §4 "생존 후보 1개면 단독 심사로 승자/no-winner만 판정" 적용. a·c는 판정 패널에 들어가지 않는다.

상세: [[SCORES]].

## 4. JUDGE 패널 (단독 심사, b 1후보 — 비교 대상 없음)

스크린샷: 4폭×4스크롤 = 16프레임(b만), blank 0건.

3개 독립 블라인드 general-purpose 서브에이전트, 각자 WINNER/NO-WINNER 평결(순위 아님).

- **렌즈1(브리프/DNA) = WINNER.** 히어로+인라인스탯 아키타입이 실제로 4-KPI 카드 변장이 아님을 소스로 확인. 단일지배시각화(DeltaChart)가 Δ0(매치) 건수를 상시 텍스트로 병기. multi-axis 선택 파급(핀/호버버킷/카테고리선택 3축, 서로 다른 변수·타입·트리거) 을 자기 신고가 아니라 직접 소스 추적으로 검증.
- **렌즈2(상용 완성도) = WINNER.** North-star 94.2%(16,634/17,650) 및 4개 카테고리별 resolved=matched+overridden, bucket합=overridden 전부 손검증 일치. 델타차트 인과사슬(Δ0 바 제외+상시텍스트)을 코드로 확인. 인터랙션 5개 이상(크로스헤어 키보드접근·실정렬/필터·선택동기화·⌘K·핀 3경로) 전부 실배선 확인.
- **렌즈3(차별성+의무 전수 중복검사) = NO-WINNER.** 브랜드 "Veridex" 전수 그렙 무충돌, 도메인(AI-vs-human 그레이딩 일치율)도 전수 그렙+비교파일(`/dash/d52` Floorline) 직접 열람 후 무충돌 확인 — **여기까지는 클린.** 그러나 **매크로-셸이 `auto-dash-r76` delta(`dash-deltas-provisional.jsonl`)가 명시적으로 지목한 "사이드바(워크스페이스스위처+nav+계정)+탑바(⌘K+CTA+벨+아바타)+전폭히어로/스탯밴드+[지배시각화+사이드정보페인]분할+전폭정렬테이블" 4단 셸과 단계별로 정확히 일치**한다고 파일:라인 단위로 적시 — `r79`가 그 delta를 직접 서베이해 회피했음을 자신의 DECISION에 기록했음에도, 2라운드 뒤 전혀 다른 도메인(ML QA 콘솔)에서 그대로 재발했다는 것이 렌즈3의 핵심 발견.

**집계**: WINNER 2(렌즈1·렌즈2) · NO-WINNER 1(렌즈3). 스킬의 집계 규칙("no-winner 표 2개 이상이면 라운드 no-winner")은 **단독 심사에도 같은 임계로 적용**한다 — no-winner 표가 1개뿐이라 그 임계에 못 미친다. **2:1 다수결로 WINNER: b.** 렌즈3의 평결은 기각하지 않는다 — 억지 승자 방지 원칙은 "표가 갈리면 억지로 다수결을 만들지 말라"는 것이지 "소수 의견을 무시하라"는 것이 아니다: 그 구조적 발견을 아래 LEARN에서 delta로 적재해 기록을 남기되, 투표 결과 자체는 이 카탈로그의 기존 선례(`auto-dash-r79`: 3후보 전원이 셸에 수렴했을 때도 다수결을 바꾸지 않고 delta만 적재)와 동형으로 처리한다 — 셸/크롬 수렴은 이 카탈로그가 반복적으로 "판정에 반영하지 않고 관측·delta로만 기록"해 온 층위이지, `auto-native-r71`의 "확정된 도메인-레벨 중복"(판정과 무관하게 자동 실격)과는 다른 범주다.

## 3-1. 판정 후 수정

불요. 승자 b에 대해 렌즈1·렌즈2 어느 쪽도 citable 하드/정본 규칙 위반을 지적하지 않았다. 렌즈3의 매크로-셸 수렴 지적은 위에서 판정 결과를 바꾸지 않기로 한 바로 그 사유이므로, §3-1(규칙 위반 해소 한정)의 대상도 아니다 — 이것은 타입/코드 결함이 아니라 아키타입 선택 자체의 문제이고, 순위를 바꿀 만한 수정(셸을 통째로 다시 설계)은 §3-1이 금지하는 "재판정 사유"에 해당한다.

## 5. LEARN — 격리 적재

delta 1건 — 렌즈3의 발견(매크로-셸 재발)을 그대로 적재. `dash-deltas-provisional.jsonl` append 참조(아래 bash 커맨드로 기록).

## 6. 지식 정제 게이트

- 충돌 쌍 없음.
- **L1→L2 승격 후보로 플래그만 해둔다(이번엔 승격하지 않음)** — 이 delta는 이미 L2인 "매크로-셸 수렴은 도메인/테마/액센트 배정을 다르게 해도 재발한다"는 `r76` 원 delta의 **직접 재현**이다(같은 결함 클래스, 2라운드 이상 간격을 두고 재현 — L2 승격 기준에 형식상 부합). 다만 `r76` delta가 이미 L2이므로, 이번 재현은 그 L2를 **L3(일반 원칙: "한 라운드가 특정 셸을 서베이해 회피해도, 다른 라운드/다른 도메인에서 다시 수렴할 수 있다 — 회피는 라운드마다 다시 확인해야 하고 한 번 피했다고 영구히 안전해지는 것이 아니다")으로 승격할지 여부**를 다음 주간 반증에 맡긴다(이 라운드 혼자 결정하지 않음 — 판정 체계에 가까운 승격은 더 높은 재현 임계를 요구한다는 기존 규율).
- questions-queue 신규 항목: 없음(`r76`의 기존 계보에 귀속).

## 7. 기록 + 커밋

- `vault/30-ledger/auto-ledger.jsonl` append(target=dash, round=auto-dash-r80, winner=b).
- `vault/index.md` 세대 기록에 등재.
- `vault/00-principles/reassign-queue.md`에 #32(a) 등재 + c의 미등재 사유를 아카이브 노트로 기록.
- 정본(`dash-brief-v3.md`·`design-principles.md`·`page-brief-core.md`·`page-brief-repo.md`·전 `brief-*.md`·`native/GENERATION.md`·`native/src/tokens.ts`) 및 `/dash` 갤러리·`/v1~v5` 전부 미변경 — git diff로 확인.
- `dash-deltas-provisional.jsonl` append-only(1건 추가).
- `evolve/dash`에만 커밋, main 무변경.
- dev 서버: 1라운드부터 재사용(3100), 이 세션의 2라운드 모두 종료했으므로 세션 종료 시 정지.

이것으로 이 스케줄 실행(repick-dash-evolve-nightly)의 2라운드(`auto-landing-r73`, `auto-dash-r80`) 모두 순차 완료.
