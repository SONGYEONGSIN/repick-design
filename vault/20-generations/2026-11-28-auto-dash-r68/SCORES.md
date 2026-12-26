# auto-dash-r68 — SCORES

Target: dash · N forced to 1 (round-budget.mjs: 0 unfilled PAGE_TYPES). Freeze hash (post-fix, 3 candidates' sources concatenated): see below.

## Candidate a — "Tendril" (reassignment #26 slot)
Vendor dependency / concentration-risk console. 3-ring radial node-link graph (38 nodes) + adjacency-table fallback. dark/violet/`--font-display-mono`.

| gate | 1차 | 1-fix | 2차 |
|---|---|---|---|
| route/types/static/lint/weights/sweep/focus/console | pass | — | pass |
| a11y | **fail** — `label-content-name-mismatch` (top-bar account-menu button: visible "PN" initials vs aria-label "Priya Nair account menu", no substring match) | removed aria-label, added `sr-only` span alongside visible initials | pass (100) |
| perf | 88 (기록만) | | 88 |

**Result: PASS (10/10 clean after 1-fix).**

## Candidate b — "Relay" (feed-centric, free exploration)
Workflow-automation run console. Feed hero + independent Severity/Workflow-table panels + independent QuickPeek/RunDetailInspector. light/blue/`--font-display-wide`.

| gate | 1차 | 1-fix | 2차 |
|---|---|---|---|
| route/types/static/lint/weights/console | pass | — | pass |
| a11y | **fail** (97) — `label-content-name-mismatch` (account menu "JK" vs aria-label) · `target-size` (table header sort buttons <24×24, desktop preset) | sr-only span pattern; `min-h-6 min-w-6 p-1` on sort buttons | pass (100) |
| sweep | **fail** — `table-overflow` 6~19px at 1280-1680px (WorkflowTable sort-label/sparkline bleed) · `page-overflow` 8px at 390px | rebalanced colgroup 32/16/16/13/23, truncated sort labels, shrank sparkline 30×16→20×14 | table-overflow fixed (0); **page-overflow still 8px — misdiagnosed, NOT fixed** |
| focus | **fail** — 6 command-palette list buttons, no visible focus indicator | added `focus-visible:outline` (ring was missing entirely, not a cascade cancel) | pass |

**Result: DROPPED after 1-fix — re-failed `sweep` page-overflow (390px, 8px) on second gate.** Orchestrator re-measured directly (Playwright `getBoundingClientRect` scan at 390px): actual source is `AppShell.tsx`'s header search button (`flex-1` with no `min-w-0`) — its content-based intrinsic width prevents it shrinking enough, pushing the right-side Bell+Account cluster (96px) to `right:398` (8px past the 390px viewport). The 1-fix agent's diagnosis (WorkflowTable bleed) was plausible but wrong — fixing it resolved `table-overflow` but not `page-overflow`, which was a second, independent overflow source. Per §3, a second hard-gate failure after the single fix opportunity drops the candidate from judging. Rule violation, not form rejection — registered to `reassign-queue.md` #27 with the correct diagnosis and exact fix (`min-w-0` on the header search button).

## Candidate c — "Tarn" (hero+inline-stat, free exploration — repeat of r52/b's underused bucket)
SRE/platform-reliability console. Hero composite SLO + 4 inline stat tiles + 8-card SLO bullet-gauge grid (no single dominant chart). dark/teal/`--font-display-grotesk`.

| gate | 1차 | 1-fix | 2차 |
|---|---|---|---|
| route/types/static/lint/weights/focus/console | pass | — | pass |
| sweep | **fail** — `cell-overlap` ×18 at 390px (ServiceDirectoryTable: Status/Uptime/Latency columns too narrow at mobile width, colgroup 24/16/12/16/16/16 unchanged across breakpoints) · `page-overflow` 39px at 390px | wrapped table in `overflow-x-auto sm:overflow-visible`, `min-w-[900px] sm:min-w-0` on `<table>` itself (not cells), colgroup percentages unchanged, desktop untouched | pass (0 violations) |
| a11y | 100 (clean from 1차) | — | 100 |
| perf | 87 | | 87 |

**Result: PASS (10/10 clean after 1-fix).**

## Freeze hash (post-fix, surviving candidates a + c only, concatenated)
Computed before capture/judging — see DECISION.md.
