# auto-landing-r71 — SCORES

Freeze hash (post-1-fix, pre-screenshot): `1a21df4600263dab17a2aa511c0f7324922f4632`
(computed over `cat app/src/app/landing-evolve/r71/*/*.tsx app/src/app/landing-evolve/r71/*/*.ts | shasum`)

## Hard gate — attempt 1

| route | route | types | static | lint | weights | sweep | focus | console | a11y | perf |
|---|---|---|---|---|---|---|---|---|---|---|
| a (`/landing-evolve/r71/a`, reassign #31 "True Frame") | pass | pass | pass | pass | 3종 | pass | **pass** (the exact rule it was reassigned for) | pass | 100 | 71 |
| b (`/landing-evolve/r71/b`, "Shortstack" swipe deck) | pass | pass | pass | **FAIL** — `react/no-unescaped-entities` ×6 (raw `'` in JSX text, closing-cta.tsx:50, hero.tsx:144, value-split.tsx:27,31,38,39) | — | — | — | — | — | — |
| c (`/landing-evolve/r71/c`, drag-reorder priority stack) | pass | pass | pass | pass | 3종 | pass | pass | pass | 100 | 94 |

1-fix dispatched to b only: escape all 6 raw apostrophes (`&apos;`). No copy/structure change.

## Hard gate — attempt 2 (post 1-fix)

| route | all gates |
|---|---|
| b | **pass** — lint 0, a11y 100, perf 92 |

All 3 candidates pass clean, 0 violations. Screenshots: 4 widths × 4 scroll points × 3 candidates = 48 frames, 0 blanks.

## Judge panel (blind, 3× general-purpose Agent-tool subagents, not self_judged)

| lens | 1st | 2nd | 3rd |
|---|---|---|---|
| lens1 — brief/DNA compliance | b | a | c |
| lens2 — commercial completeness | a | b | c |
| lens3 — differentiation + copy-convergence (revised, see below) | b | a | c |

**Tally**: b=2 (lens1, lens3), a=1 (lens2), c=0. Clean majority, no tie-break needed.

**WINNER: b** ("Shortstack" — swipe-to-compare card deck with running aggregate tally tray).

### Mid-panel correction applied to lens3

Lens3's first pass flagged candidate **a** as "not independently constructed" (self-disclosed lineage from `r70/a`) and treated this as a differentiation defect. This was a factual observation but not a valid defect: candidate a is the sanctioned reassignment-retry of reassign-queue item #31 (a hard-gate-only loss, never judged before) — identical naming/lineage is expected by design. The orchestrator corrected lens3 on this point; lens3 revised its ranking from `a(worst)>c>b` to `b>a>c`, reconsidering a on its own archetype merits (still a moderately-saturated "drag-divider-over-photo" archetype family independent of the r70/a lineage — 2 more prior instances found: `r38/b/SplitDevice.tsx`, `r64/b/CompareSlider.tsx` — a real but non-disqualifying finding) while keeping its **independently-verified, far more serious finding on candidate c intact and strengthened**: c's "drag-to-reorder priority stack" device is a confirmed, non-sanctioned domain-level duplicate of two pre-existing catalog screens — `r62/a/Hero.tsx`+`PriorityStack.tsx` (identical file names, identical device: weighted-criteria drag-reorder → live re-ranked listings, top-pick card inside Hero) and `r51/b/PriorityLadder.tsx` (near-clause-identical design-rationale comment: drag + always-visible keyboard buttons calling the same shared pure reorder function). The orchestrator independently re-verified this by reading the actual r62/a and r51/b files — the collision is real. This is an orchestrator-side dedup-research gap (the pre-GENERATE device survey only checked r63-r70 concept notes, not the full `landing-evolve/` archive back to r51), not a designer error. See DECISION §2-notes and `questions-queue.md` Q87 (cross-target reproduction logged).

c's loss is therefore **not reassign-queue-eligible** (judge-found domain duplicate, not a gate-mechanical drop) — it does not get requeued.
