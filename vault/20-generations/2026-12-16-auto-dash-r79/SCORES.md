# auto-dash-r79 — Hard Gate Scores

Frozen-state SHA-1 (concatenated candidate sources, post-1-fix): `3ef9be7189aa54517e38e0df00eaf855fec2075d`

## 1st attempt

| Candidate | route | types | static | lint | weights | sweep | focus | console | a11y | perf |
|---|---|---|---|---|---|---|---|---|---|---|
| a (Muster) | pass | **FAIL** (TS2459 x3, `data.ts` didn't re-export `IncidentStatus`/`Severity`) | pass | **FAIL** (1 warning, unused eslint-disable) | 3 faces | pass | pass | pass (113 msgs, 0 defects) | pass (100) | pass (94) |
| b (Headwater) | pass | pass | pass | **FAIL** (1 error, `react-hooks/set-state-in-effect` in CommandPalette.tsx:38) | 3 faces | pass | pass | pass (104 msgs, 0 defects) | **FAIL** (97 — `color-contrast`, `td-has-header`) | pass (93) |
| c (Crewdeck) | pass | pass | pass | pass | 3 faces | pass | pass | pass (263 msgs, 0 defects) | **FAIL** (100, but `label-content-name-mismatch` is a promoted hard-fail regardless of score) | pass (84) |

## 1-fix (all three dispatched one fix pass each, scoped strictly to cited violations)

- **a**: exported `IncidentStatus`/`Severity` from `data.ts`; removed stale unused eslint-disable in `CommandPalette.tsx`.
- **b**: removed the effect that synchronously set state on its own dependency change (`CommandPalette.tsx`), folded the reset into the query-change handler instead; fixed one genuine color-contrast violation (white-on-`teal-600` Export-snapshot button in `Topbar.tsx`, ~3.74:1 → moved to `teal-700`, ~5.47:1).
- **c**: removed a paraphrased `aria-label` on `ScheduleBlock` (ScheduleGrid.tsx) that didn't contain its own visible text as a substring; accessible name now derives from visible content + a supplementary `sr-only` span.

## 2nd attempt (re-gate, all 3 survive)

| Candidate | route | types | static | lint | weights | sweep | focus | console | a11y | perf | **verdict** |
|---|---|---|---|---|---|---|---|---|---|---|---|
| a (Muster) | pass | pass | pass | pass | 3 faces | pass | pass | pass (113, 0) | pass (100) | pass (97) | **PASS** |
| b (Headwater) | pass | pass | pass | pass | 3 faces | pass | pass | pass (100, 0) | pass (100, record-only `td-has-header`) | pass (90) | **PASS** |
| c (Crewdeck) | pass | pass | pass | pass | 3 faces | pass | pass | pass (263, 0) | pass (100) | pass (88) | **PASS** |

All three candidates survive the hard gate on the 1-fix re-gate. No candidate used its 1-fix allowance for more than the cited violation (no `blockedBy` cross-candidate failures this round — web routes are isolated per-candidate, unlike native's shared `tsc`).

Note: `b`'s `td-has-header` audit is **record-only** (not on the promoted hard-fail list: `heading-order`/`definition-list`/`target-size`/`skip-link`/`color-contrast`/`button-name`/`label-content-name-mismatch`), so it doesn't affect pass/fail — logged here for completeness, candidate for a future promotion review if it reproduces.
