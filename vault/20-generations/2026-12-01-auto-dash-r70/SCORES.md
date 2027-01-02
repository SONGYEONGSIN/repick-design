# auto-dash-r70 — hard gate scores

Round-budget check: `node scripts/round-budget.mjs 2` → **N=1** (unfilled PAGE_TYPES queue is empty — all 18 types filled; see DECISION.md §0 for the `--explain` output). Target selection fell through to the dash/landing/native equal-random branch (not Monday, so no forced native day) → **dash** drawn.

Source hashes (post-1-fix, frozen before screenshots/judge):
- a: `0dd6ccd449956647b65d0ab9eb1c7a728594b2aa`
- b: `7851aa29ecee34c6764d891303813103589751c7`
- c: `7094722f482da21d9829e1b68603193590ed71e2`

Command (per candidate): `PW_CHROMIUM_PATH=/opt/pw-browsers/chromium CHROME_PATH=/opt/pw-browsers/chromium PW_NO_SANDBOX=1 node scripts/gate.mjs --target web --routes /dash-evolve/r70/<v>`

(Environment note: this session's sandbox has no system Chrome; Playwright's own download is blocked by the egress proxy allowlist. `PW_CHROMIUM_PATH`/`CHROME_PATH` point both the sweep/capture Playwright calls and Lighthouse's chrome-launcher at the pre-installed `/opt/pw-browsers/chromium` binary instead. `PW_NO_SANDBOX=1` adds `--no-sandbox` to Lighthouse's Chrome flags, required for a root-in-container launch.)

## Candidate a — "Probity" (expense-audit, master-detail, dark/cyan/mono)

| gate | first pass | after 1-fix |
|---|---|---|
| route | pass | — |
| types | pass | — |
| static | pass | — |
| lint | pass | — |
| weights | pass (3종) | — |
| sweep | pass | — |
| focus | pass | — |
| console | pass (155 msgs, 0 defects) | — |
| a11y | **100** | — |
| perf | 94 | — |

Clean on first attempt — no 1-fix needed. `pass: true`, violations: [].

## Candidate b — "Cumulus" (cloud-cost allocation, fixed-rail+treemap, light/emerald/grotesk)

| gate | first pass | after 1-fix |
|---|---|---|
| route/types/static/lint/weights/focus/console | pass | — |
| sweep | **FAIL** — page-overflow at 390px, by 82px | pass (0 overflow) |
| a11y | **FAIL** — 100 score but hard-fail audit `label-content-name-mismatch` | **100**, clean |
| perf | 85 | 86 |

1-fix applied: `min-w-0` added to `CostCenterRail`'s `<nav>` (was missing below `lg`, letting flex auto-min-size block shrink-to-fit on mobile and push the page wide) + hardened the same "fixed-width-sibling next to text, no `min-w-0`" pattern in `BreakdownTable`/`Treemap`/`AppShell` header search button as a preventive sweep; `aria-label="Account menu"` removed from the "NR"-initials button (visible text + non-matching aria-label = `label-content-name-mismatch`) in favor of visible "NR" + trailing `sr-only` detail span. Re-gate: `pass: true`, violations: [].

## Candidate c — "Thresh" (recruiting pipeline, kanban board + funnel, dark/rose/no-display-font)

| gate | first pass | after 1-fix |
|---|---|---|
| route/types/static/weights/sweep/focus/console | pass | — |
| lint | **FAIL** — 1 error (`react-hooks/set-state-in-effect`), 1 warning (`react-hooks/exhaustive-deps` on a ref in cleanup) | pass, 0 violations |
| a11y | **FAIL** — 100 score but hard-fail audit `label-content-name-mismatch` | **100**, clean |
| perf | 79 | 88 |

1-fix applied: removed a cosmetic `mounted` state + its `setState`-in-effect entirely (no `useSyncExternalStore` substitute needed — nothing else depended on it); captured `timeouts.current` into a local inside the effect body before using it in the cleanup closure (ref value never reassigned, only its array mutated, so this is a correct, non-stale fix, not a dependency-array workaround). `FunnelChart`'s per-stage label buttons had a custom `aria-label` worded differently from their own visible text (classic mismatch) — removed the `aria-label`, appended the same descriptive text as a trailing `sr-only` span instead so the accessible name now contains the visible text verbatim. Re-gate: `pass: true`, violations: [].

## Summary

All 3 candidates: **10/10 gates clean** after at most one fix round (a needed none; b and c each needed exactly one). No `blockedBy` cross-candidate failures (web routes are gated independently per route, unlike native's shared `tsc`). All three survive to the JUDGE panel.
