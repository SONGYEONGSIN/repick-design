# auto-dash-r81 — SCORES

Frozen-state SHA-1 (post-1-fix, pre-judge): `0fbe15b57dcf8d47c3609d07120629172cf75d73`

## candidate a — "Calibrate" (ML match-scoring variant monitoring, 3-pane market — reassignment of `reassign-queue.md` #32 "Arbiter")

| gate | 1st pass | after 1-fix |
|---|---|---|
| route/types/static/lint/weights/sweep/focus/console/perf | pass | pass |
| a11y | **fail** (97 · color-contrast) | pass (100) |

**verdict: pass (1-fix: 2 real sub-AA text/background combinations, color-token swaps only). Judge panel: 2nd/3rd/2nd — not promoted. Gate-clean, lost on judge-panel competition.**
- lens1: real violation — header/sidebar control heights are 36px, not the brief's stated 44px (internally consistent, but numerically off-spec). Display face (`--font-display-mono`) bleeds onto small repeated rail-row and command-palette labels, not just headline-scale text.
- lens2: all three derived stats (mean score, calibration error, uphold rate) hand-verified exactly correct; rail→chart/panel sync genuinely reactive. Docked only for a shared-across-columns low-content-density feel at full viewport height and the least-featured command palette of the three — no bugs found.
- lens3: **initial pass mis-flagged as "severe, likely-disqualifying convergence" against r80/a "Arbiter"** — the reassignment context (same domain/shape intentionally preserved per `reassign-queue.md` convention) was missing from this lens's prompt, an orchestrator error. Corrected via follow-up message to the same agent; revised verdict: 2nd, with the r80/a lineage explained as sanctioned reuse, docked only for its rail+dominant-pane+side-panel shape recurring at similar frequency to other archive shapes (non-disqualifying).

## candidate b — "Sendrail" (multi-channel campaign send-scheduling + deliverability console, Gantt/timeline-dominant)

| gate | 1st pass | after 1-fix |
|---|---|---|
| route/types/static/weights/sweep/focus/console/a11y/perf | pass | pass |
| lint | **fail** (1 error · 1 warning) | pass (0) |

**verdict: pass (1-fix: unused import removed, `react-hooks/set-state-in-effect` fixed via render-time state-adjustment pattern). Judge panel: 1st/1st/3rd — WINNER (clean 2-1 majority, lens1+lens2 vs lens3).**
- lens1: cleanest of the three — uniform 44px control heights, display face (`--font-display-wide`) confined to exactly one true h1, textbook two-independently-scoped-widget sync pattern (pin→detail panel only, hover/spotlight→deliverability strip only, never crossing).
- lens2: Gantt bar geometry hand-verified exact against date ranges (incl. a window-clipping edge case); deliverability-strip aggregation hand-verified exact and genuinely window-dependent; real working CSV export; most deliberate keyboard/pointer-disambiguation logic found in any candidate (click vs. keyboard-Enter focus handling).
- lens3: campaign-scheduling domain is clean (no brand/code collision), but Gantt-with-today-marker is one of the catalog's more recycled chart genres (5 instances archive-wide incl. gallery `dash/d50` "Cadence," which shares b's exact two-independent-sync-scopes idiom structurally — though zero shared code/constants found).

## candidate c — "Northlight" (customer-account-health narrative review console, report-style single-column scroll)

| gate | 1st pass | after 1-fix |
|---|---|---|
| route/types/static/weights/sweep/focus/console/a11y/perf | pass | pass |
| lint | **fail** (4 errors) | pass (0) |

**verdict: pass (1-fix: `react-hooks/set-state-in-effect` fixed via render-time pattern, 3× `react/no-unescaped-entities` fixed). Judge panel: 3rd/2nd/1st — not promoted. Gate-clean, lost on judge-panel competition.**
- lens1: weakest sync tier of the three — single full-recompute axis only (account switch), no second independently-scoped axis anywhere on the page. Display face (`--font-display-grotesk`) is the most-violated of the three, bleeding onto per-row ARR-impact figures and account-rail scores (plainly tabular data, not headline text). 4 different control heights in one topbar (44/36/unset/32px).
- lens2: composite health-score formula and all cross-widget derived values hand-verified exact and consistently wired off one single source of truth (no partial staleness possible by construction). One data-plausibility nit, not a bug — an account's `arrAtRisk` coincidentally equals its full `arr`.
- lens3: **1st place** — the one candidate whose dominant macro-archetype (continuous single-column narrative, no stat band, no central split, no trailing table) doesn't echo any recurring dashboard shape elsewhere in the 80-round archive, despite sharing the ARR-at-risk/health-score *concept* (not mechanism) with `r47/c`.

## Orchestration note (tooling, not a candidate defect)
`capture-shots.mjs`'s "page shorter than viewport → skip scroll frames" detection (via `document.body.scrollHeight`) silently produced 0 scroll frames for candidate c even though its real content is ~3× the viewport height — its content scrolls inside an inner `<main class="overflow-y-auto">` while the outer shell reports a `body.scrollHeight` exactly equal to the viewport. Caught by the orchestrator (truncated text visible at the bottom of `c-1440.png`), confirmed via a direct Playwright probe, and worked around by manually scrolling the real inner container to capture `c-*-s35/s70/s100` frames before dispatching judges — the round's judging was not affected, but the script itself should learn to check the widest/deepest `overflow-y-auto` descendant, not just `body`/`documentElement`, before this recurs on a future report-style or similarly-shelled candidate.
