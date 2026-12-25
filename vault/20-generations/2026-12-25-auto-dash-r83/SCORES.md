# auto-dash-r83 — SCORES

Target: dash · N=1 (round-budget.mjs forced this — see DECISION.md §0). Source freeze hash (post-1-fix, all three candidates): `60a8e3407e13ac56dd3f4551188bfc5f779df0bd` — recomputed after fixes below; see note in DECISION.md on why the hash command was re-run post-fix rather than pre-fix.

## Candidate a — "Routehive" (reassignment of auto-dash-r82/a)

1차 게이트: **FAIL**
| gate | pass | detail |
|---|---|---|
| route | ✅ | 1개 라우트 응답 OK |
| types | ✅ | 에러 0 |
| static | ✅ | 위반 0 |
| lint | ❌ | error 0 · warning 1 (`data.ts:137` `TERRITORY_OF_VEHICLE` unused) |
| weights | ✅ | 3종 |
| sweep | ✅ | 전 폭 오버플로 0 |
| focus | ✅ | 0건 누락 |
| console | ✅ | 55건 · 결함 0 |
| a11y | ❌ | 97 · `target-size` (RH-103 vehicle marker pair overlap, mobile preset width=412) |
| perf | ✅ | 94 |

**1-fix (오케스트레이터가 직접 수정 — 재배정 결함이 재귀 패턴이라 즉시 Playwright 실측)**: Lighthouse의 "mobile" 프리셋이 390px가 아니라 **412px** 폭을 쓴다는 것, 그리고 `enforceMinSeparation`이 **유클리드 거리**로 분리를 강제했지만 axe의 `target-size`는 **축별(AABB) 겹침**을 본다는 것(두 24×24 박스는 유클리드 거리 31.5px여도 dx·dy가 둘 다 24px 미만이면 겹친다)을 Playwright 직접 측정으로 확인. `MARKER_MIN_SEPARATION`을 30→44 유닛(45도 최악각에서도 각 축 24px+ 확보)으로 올리고, `TERRITORY_OF_VEHICLE` 미사용 변수 제거.

2차 게이트: **PASS** (전 항목)

## Candidate b — "Slipway" (board/kanban-centric, dark/rose)

1차 게이트: **PASS** (전 항목, 1-fix 불요)
| gate | pass | detail |
|---|---|---|
| route·types·static·lint·weights·sweep·focus·console·a11y·perf | ✅ | 전부 통과 — a11y 100 · perf 88 |

## Candidate c — "Quantile" (box-plot grid feature-drift monitor, dark/cyan)

1차 게이트: **FAIL**
| gate | pass | detail |
|---|---|---|
| lint | ❌ | error 0 · warning 1 (`DetailPanel.tsx:15` `FOCUS_RING` unused import) |
| a11y | ❌ | 100 · `label-content-name-mismatch` (account-menu button: visible "PR" not a substring of aria-label "Account menu for Priya Raghunathan") |
| 나머지 8개 | ✅ | — |

**1-fix (오케스트레이터)**: aria-label을 `"PR, account menu for Priya Raghunathan"`로 교체(가시 텍스트를 리터럴 부분문자열로 포함) + 미사용 `FOCUS_RING` import 제거.

2차 게이트: **PASS** (전 항목 — a11y 100 · perf 96)

## 생존 후보

3개 전원 생존 (a, b, c) — §4 JUDGE 패널로 진행.
