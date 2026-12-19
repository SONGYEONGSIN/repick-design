# auto-landing-r72 — SCORES

frozen source hash (post 1-fix): `3094bc1c7b8564bb1d423cdc08182990eb918457`

## candidate a — "segmented budget-allocation bar" (camera-gear), dark/rose/no-display-face

| gate | 1차 | 1-fix | 2차 |
|---|---|---|---|
| route | pass | - | pass |
| types | pass | - | pass |
| static | pass | - | pass |
| lint | **fail** (`react-hooks/set-state-in-effect`, `use-reduced-motion-safe.ts:16`) | matchMedia effect → `useSyncExternalStore` (subscribe/getSnapshot/getServerSnapshot), no setState in effect body | pass |
| weights | pass (3종) | - | pass |
| sweep | pass | - | pass |
| focus | pass | - | pass |
| console | pass (80건·결함0) | - | pass |
| a11y | 100 | - | 100 |
| perf | 70 | - | 70 |

**verdict: pass (1-fix)**

## candidate b — "dealbreaker exclude-toggle panel" (sneaker resale), light/indigo/display-wide

| gate | 1차 |
|---|---|
| route/types/static/lint/weights/sweep/focus/console | all pass (3종 weights, console 92건·결함0) |
| a11y | 100 |
| perf | 97 |

**verdict: pass (clean, no 1-fix). WINNER (post-judgment fix applied — see DECISION.md §3-1: duplicated brand/name text in product-preview.tsx, dealbreaker-panel.tsx, and two alt strings; re-gated 10/10 clean, a11y 100, perf 96.)**

## candidate c — "dual independent quantity-stepper trade-in ledger", dark/lime/display-grotesk

| gate | 1차 |
|---|---|
| route/types/static/lint/weights/sweep/focus/console | all pass (3종 weights, console 104건·결함0) |
| a11y | 100 |
| perf | 71 |

**verdict: pass (clean, no 1-fix)**

All 3 candidates survive to JUDGE.
