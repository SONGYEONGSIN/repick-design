# auto-landing-r62 — SCORES

Target: landing. round-budget.mjs `--explain "2"` → `1` (0 unfilled PAGE_TYPES — see DECISION §0).
Target draw: `works.ts` PAGE_TYPES all 18 filled → uniform random over [dash, landing, native] → `landing`.
Diversity ban-list (`catalog-variety.mjs` banList, last 3 winners incl. cross-target): theme `dark` banned
(2 consecutive dark winners), face `mono` banned (2 of last 3), accent unconstrained. All 3 candidates
assigned **light** theme; faces assigned grotesk/wide/none(Pretendard-only) — none use mono.

Freeze hashes (source concatenation SHA-1, candidate's own `.tsx`+`.ts` files):
- a (post 1-fix): `2edd37f82ddbd137a429475c10b2be7c1414e1c9`
- b: `3530c7b4f742cae8072dc2cc728def28756ba561`
- c: `acd2c8956a592283f6de879613f56558c121c554`

## Candidate a — "Priority Stack" (light / emerald / `--font-display-grotesk`)
Drag-to-reorder 5-factor priority ranking (framer-motion `Reorder.Group`, + independent keyboard
up/down buttons) → linear weight derivation (`weight = 6 - rank`) → resizing 5-segment stacked weight
bar (transform-only) + a "Top pick" product card that actually swaps winning listing across the fixed
4-listing pool as weights change (hand-verified 3 distinct winners across 3 orderings).

| gate | 1st attempt | 1-fix | final |
|---|---|---|---|
| route/types/static/weights/sweep/focus/console/a11y/perf | pass | — | pass |
| lint | **fail** — `react-hooks/immutability`, `WeightBar.tsx:27` (`cumulative += frac` reassigned a render-scope variable after render) | orchestrator 1-fix: replaced the `let cumulative` mutation loop with a pure `Array.reduce` building a new array per iteration (no render-scope reassignment) | pass |

a11y 100 · perf 87 (1st attempt perf 84, pre-fix — unrelated to the fix). Final: **10/10 clean.**

## Candidate b — "Range Finder" (light / rose / `--font-display-wide`)
Two independent continuous dual-handle interval brushes (price ceiling + battery-health floor) → one
shared `deriveMatchState()` → reshaping 8-bar histogram (ghost "full pool" layer + rose "matching"
fill layer, fixed shared max so shrink is visually legible) + live match-count string + deterministic
top-2 preview strip (tie-break: match% desc → price asc → id asc).

| gate | result |
|---|---|
| route/types/static/lint/weights/sweep/focus/console/a11y/perf | **all pass, 1st attempt** |

a11y 100 · perf 93. **10/10 clean, no 1-fix needed.**

## Candidate c — "Condition Blend" (light / violet / Pretendard-only, no display face)
Single continuous 0–100 slider interpolating between named reference states ("Like New" / "Heavy
Wear") via one shared `getConditionBlend()` → continuous price lerp + 4-bucket graduated condition
label + deterministic SVG wear-overlay (scratch marks + corner-wear) opacity ramp, all from the same
function reaching the closing CTA.

| gate | result |
|---|---|
| route/types/static/lint/weights/sweep/focus/console/a11y/perf | **all pass, 1st attempt** |

a11y 100 · perf 94. **10/10 clean, no 1-fix needed.**

## Summary
All 3 candidates survive the hard gate clean (10/10 each) — a needed exactly 1 mechanical fix
(immutability violation, orchestrator-applied, re-gated clean). No `blank` frames expected (verified
visually in screenshot step next). Proceeding to §4 JUDGE panel with all 3 candidates (not 1 or 2).
