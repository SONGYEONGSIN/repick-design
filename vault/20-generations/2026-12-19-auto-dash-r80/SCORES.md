# SCORES — auto-dash-r80

## candidate a — "Arbiter" ML match-scoring model monitoring console (3-pane market, rose/dark/mono)

| gate | result | detail |
|---|---|---|
| route/types/static/lint/weights | pass | 전부 0 |
| sweep | **1차 FAIL → 1-fix → 재FAIL → 탈락** | 1차: `table-overflow` 12건(1264~1920px, `decision-panel.tsx` 결정 테이블). 1-fix: colgroup 18/42/20/20→14/38/16/32 재배분. 재게이트: `table-overflow` 해소됐으나 `cell-overlap`("Score"↔"Outcome", 4px) 신규 재실패 — §3 "1회 수정, 재실패 시 탈락" 적용. 진단: `OutcomeBadge` 아이콘+텍스트 pill이 어떤 colgroup 배분에도 좀처럼 안 들어감. reassign-queue #32 등재. |
| a11y/focus/console/perf | pass(1차) | a11y 100 · perf 92 |

**판정 패널 미진입.**

## candidate b — "Veridex" AI-vs-human grading-agreement QA console (hero+inline-stat workbench, teal/dark/none) — WINNER

| gate | result | detail |
|---|---|---|
| route/types/static/lint/weights/sweep/focus/console/perf | pass(1차) | sweep 전 폭 오버플로 0(1차부터) · perf 91~92 |
| a11y | **1차 FAIL → 1-fix → pass** | 1차: `label-content-name-mismatch`(큐 테이블의 Pin 버튼 9개 — 커스텀 `aria-label`이 두 줄 가시 텍스트를 리터럴로 포함하지 않음). 수정: 커스텀 `aria-label` 제거 + `sr-only`, 로 콘텐츠-자체-이름 패턴으로 전환. 재게이트 a11y 100, 9건 전부 해소. |

**생존 → 단독 심사(§4, 생존 1후보).**

## candidate c — "Gradeline" bento-grid ops mosaic (sky/dark/grotesk)

| gate | result | detail |
|---|---|---|
| route/types/static/lint/weights/console/perf | pass | 전부 0 |
| a11y | **1차 FAIL → 1-fix → pass** | 1차: `button-name`(Topbar "New batch" 버튼, `hidden sm:inline` 라벨이 390px 아래서 비어 접근 이름 없음). 수정: `sr-only sm:not-sr-only`. 재게이트 a11y 100. |
| sweep | **1차 FAIL(복합) → 1-fix → 부분 재FAIL → 탈락** | 1차: `cell-overlap`("Queue"↔"Min/item", 390px, 6px) + `page-overflow`(390px, 10px). 1-fix: `AuthQueueCard.tsx` colgroup 재배분(46/22/16/16→40/18/20/22) + 라벨 축약("Min/item"→"Min/ea") + 패딩 축소 → `cell-overlap` 완전 해소. **`page-overflow` 10px는 수정 전후 동일 수치로 재실패** — 테이블이 원인이라는 추정이 틀렸고 진짜 원인 미특정. §3 "재실패 시 탈락" 적용. 단일 결함으로 안 좁혀져 reassign-queue 미등재(아카이브 노트로만 기록).

**판정 패널 미진입.**

## 생존 후보

b만 생존 → §4 "1개면 단독 심사로 승자/no-winner만 판정" 적용.

## 단독 심사 (3렌즈, b 단독 — 비교 대상 없음)

| 렌즈 | 평결 | 핵심 근거 |
|---|---|---|
| 렌즈1 (브리프/DNA) | **WINNER** | 히어로+인라인스탯 아키타입 정확히 구현(4-KPI 카드 아님 확인) · 단일지배시각화 상시텍스트 확인 · multi-axis 선택 파급 코드 직접 추적해 진짜임을 확인 |
| 렌즈2 (상용 완성도) | **WINNER** | North-star 94.2%(16,634/17,650) 및 카테고리별 세부 산술 전부 손검증 일치 · 델타차트 인과사슬(Δ0 숨김+상시텍스트) 코드로 확인 · 인터랙션 5종(크로스헤어·정렬/필터·선택동기화·⌘K·핀 3경로) 전부 실배선 |
| 렌즈3 (차별성 + 의무 전수 중복검사) | **NO-WINNER** | 브랜드/도메인 중복 없음(그렙 전수 확인) — 다만 **매크로-셸이 `auto-dash-r76` delta가 명명 지목한 4단 셸(사이드바+워크스페이스스위처+⌘K탑바+전폭히어로스탯밴드+[지배시각화+사이드페인]분할+전폭정렬테이블)과 단계별로 정확히 일치** — `r79`가 이미 그 셸을 서베이해 회피했는데 두 라운드 뒤 다른 도메인에서 그대로 재발. 구조적 비차별성으로 NO-WINNER 판정(실행 품질 문제 아님). |

**집계**: WINNER 2(렌즈1,2) · NO-WINNER 1(렌즈3) — **no-winner 표 2개 미만이므로 라운드 no-winner 강제 조건 미충족.** 2:1 다수결로 **WINNER: b**. 렌즈3의 구조적 수렴 발견은 기각하지 않고 LEARN delta로 적재(아래 DECISION 참조) — 이 카탈로그의 기존 선례(`auto-dash-r79`: 3후보 전원 셸 수렴에도 다수결 변경 없이 delta만 적재)와 동형 처리.
