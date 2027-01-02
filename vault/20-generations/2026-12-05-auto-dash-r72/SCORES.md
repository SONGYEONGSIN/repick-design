# auto-dash-r72 — SCORES

freeze hash (pre-gate, all candidates): `759138ade086b64650dfe9fdcab070acb45f944c`

## candidate a — "Pathlight" (dark/amber/grotesk, reassigned from reassign-queue #28)

| gate | result |
|---|---|
| route | pass — 1개 라우트 응답 OK |
| types | pass — 에러 0 |
| static | pass — 위반 0 |
| lint | pass — 위반 0 |
| weights | pass — 3종 (렌더 실측) |
| sweep | pass — 전 폭 오버플로 0 |
| focus | pass — 포커스 표시 0건 누락 |
| console | pass — 메시지 26건 · 결함 0 |
| a11y | pass — 100 |
| perf | pass — 98 |

**1차 게이트 10/10 클린 — 1-fix 불필요.**

## candidate b — "Byline" (light/lime/wide, calendar/board-centric content-ops console)

| gate | result |
|---|---|
| route | pass |
| types | pass — 에러 0 |
| static | pass — 위반 0 |
| lint | pass — 위반 0 |
| weights | pass — 3종 (렌더 실측) |
| sweep | pass — 전 폭 오버플로 0 |
| focus | pass — 포커스 표시 0건 누락 |
| console | pass — 메시지 26건 · 결함 0 |
| a11y | pass — 100 |
| perf | pass — 95 |

**1차 게이트 10/10 클린 — 1-fix 불필요.**

## candidate c — "Baseload" (light/sky/pretendard-only, independent 3-pane market terminal)

| gate | result |
|---|---|
| route | pass |
| types | pass — 에러 0 |
| static | pass — 위반 0 |
| lint | pass — 위반 0 |
| weights | pass — 4종 (400,500,600,700) — 기록만, 하드페일 아님 |
| sweep | pass — 전 폭 오버플로 0 |
| focus | pass — 포커스 표시 0건 누락 |
| console | pass — 메시지 13건 · 결함 0 |
| a11y | pass — 100 |
| perf | pass — 98 |

**1차 게이트 10/10 클린 — 1-fix 불필요.**

→ 생존 3후보 전원 (a, b, c). §4 JUDGE PANEL로 진행.

## §4 JUDGE 패널 집계

| 렌즈 | 1위 | 2위 | 3위 |
|---|---|---|---|
| 렌즈1 (브리프/프로파일 준수) | a | c | b |
| 렌즈2 (상용 완성도) | a | b | c |
| 렌즈3 (아키타입 차별성) | c | a | b |

1위 표: a=2(렌즈1·렌즈2) · c=1(렌즈3). 3위 표: b=3(전원 일치, 사유는 부분적으로 상이 — 상세는 DECISION.md §5 delta 참조).

**승자: a ("Pathlight"), 2:1.** no-winner 아님(no-winner 표 0건). 전체 판정 전문은 `DECISION.md` §4 참조.
