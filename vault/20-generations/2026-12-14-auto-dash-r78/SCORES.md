# auto-dash-r78 — SCORES

## Hard gate (`node scripts/gate.mjs --target web --routes /dash-evolve/r78/<v>`)

| candidate | types | static | lint | weights | sweep | focus | console | a11y | perf |
|---|---|---|---|---|---|---|---|---|---|
| a (Ridgeline) | pass | pass | **fail→1-fix→pass** | 3종 | pass | pass | pass | **94→1-fix→100** | 86 |
| b (Tessera) | pass | pass | **fail→1-fix→pass** | 3종 | pass | pass | pass | 100 | 88 |
| c (Kestrel) | pass | pass | **fail→1-fix→pass** | 3종 | pass | pass | pass | 100 | 80 |

All 3 independently hit `react-hooks/set-state-in-effect` on first attempt (non-discriminating — all 3 hit it). a additionally failed `a11y` (`button-name`, topbar toggle label `hidden sm:inline`). 1-fix resolved all; re-gate 9/9 clean for all three.

## Judge panel (1st / 2nd / 3rd)

| lens | 1st | 2nd | 3rd |
|---|---|---|---|
| lens1 (brief/DNA compliance) | b | a | c |
| lens2 (commercial completeness) | a | c | b |
| lens3 (differentiation/anti-duplication) | c | a | **b** |

Complete 3-way tie on raw 1st-place votes. Lens3 ranked lens1's pick (b) dead last → tie-break exception fires → lens1's preference among the remaining {a, c} applies → **winner: a**.

## Key non-gate findings (judge-discovered, not hard-gate-caught)

- **a**: brand name "Ridgeline" collides verbatim with 2 prior catalog entries (`r28/b`, `r30/a`) — cosmetic naming collision, not structural. Left unfixed (not a rule violation).
- **b**: primary "New alert rule" CTA has no `onClick` handler at all (orchestrator-verified) — a real dead control. Mobile Grid view truncates to ~5 of 24 hour columns with no scroll affordance. Brand name "Tessera" collides with `/dash/d35`. Close recency echo vs `r76/c` ("Keel").
- **c**: topbar controls are not uniformly 44px (`h-14`/`h-10`/`h-9`/~33px/~32px), violating the brief's explicit requirement — not caught by the hard gate (sizing isn't a gate check).

## Screenshots

`shots/{a,b,c}-{390,1280,1440,1920}[-s35|-s70|-s100].png` — 48 frames total, all verified non-blank (`capture-shots.mjs` reported `blanks: []`, `errors: []` for all three).
