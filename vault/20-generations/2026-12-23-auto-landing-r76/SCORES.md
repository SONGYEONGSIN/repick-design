# auto-landing-r76 — SCORES

Target: landing (N forced to 1 by `round-budget.mjs` — unfilled PAGE_TYPES queue is empty; see DECISION.md §0).
Frozen source hash (post 1-fix, all three candidates): see DECISION.md.

| Candidate | brand | route | static | lint | types | weights | sweep | focus | console | a11y | perf | 1-fix |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| a | Three Bins (Triage) | /landing-evolve/r76/a | pass | pass (after fix) | pass | 3종 | pass | pass | 26·0 결함 | 100 | 89 | `react/no-unescaped-entities` ×4 (hero.tsx:50, value-section.tsx:26-28) → `&apos;` escape |
| b | Latchwell (Webtrust) | /landing-evolve/r76/b | pass | pass | pass | 4종(기록만) | pass (after fix) | pass | 26·0 결함 | 100 | 96 | `sweep cell-overlap` ×5 @390px (trust-ledger.tsx table, Checks/Match columns bleeding) → wrapped table in `overflow-x-auto` + `min-w-[560px]` (mobile-local-scroll pattern, precedented in this repo) |
| c | Tierline | /landing-evolve/r76/c | pass | pass | pass | 3종 | pass | pass (after fix) | 13·0 결함 | 100 | 90 | `focus-invisible` on bid input#2 @1440 default state → removed `outline-none` (was the documented Tailwind v4 self-cancelling idiom when paired with `focus-visible:outline`), replaced with `focus-visible:shadow-[0_0_0_2px_#FF4D83]` (independent of outline/ring machinery) |

All three candidates survived to judging (no `blockedBy`, no `self_judged`). 1 fix cycle each, all mechanical rule-violation fixes per §3-1 scope (no copy/value/ranking-relevant changes).
