# SCORES — auto-landing-r65

Freeze hash (all candidate source, post-1-fix, used for screenshots + judging): `45a39253ca4f964674e598c4d80b357064b73603`

## Hard gate (`node scripts/gate.mjs --target web --routes /landing-evolve/r65/<v>`, `PW_NO_SANDBOX=1 PW_CHROMIUM_PATH=/opt/pw-browsers/chromium`)

| gate | a (Comparison Matrix) | b (Fulfillment Timeline Recompute) | c (Shared-Interest Overlap) 1st try | c after 1-fix |
|---|---|---|---|---|
| route | pass | pass | pass | pass |
| types | pass (에러 0) | pass (에러 0) | pass (에러 0) | pass |
| static | pass (위반 0) | pass (위반 0) | pass (위반 0) | pass |
| lint | pass (위반 0) | pass (위반 0) | pass (위반 0) | pass |
| weights | pass (3종) | pass (3종) | pass (3종) | pass |
| sweep | pass (오버플로 0) | pass (오버플로 0) | **FAIL** (table-overflow, `div#0`/`div#1`, ~885–906px excess scrollWidth at every desktop width 1264–1920, both `ChipGroup` rows) | pass (오버플로 0) |
| focus | pass (누락 0) | pass (누락 0) | pass (누락 0) | pass |
| console | pass (62건·결함 0) | pass (103건·결함 0) | pass (223건·결함 0) | pass (216건·결함 0) |
| a11y | pass (100) | pass (100) | pass (100) | pass (100) |
| perf | pass (88, 기록만) | pass (95, 기록만) | pass (90, 기록만) | pass (88, 기록만) |

**a, b: clean 10/10 on first attempt, 0 fixes used.**

**c: 1-fix used.** Root cause: `ChipGroup.tsx`'s tag row used `overflow-x-auto` unconditionally (intentional mobile-only horizontal scroll strip to keep the 390px hero-fold budget, per the component's own doc comment) but the scroll container stayed horizontally-scrollable at desktop widths too, where it overflowed by ~885–906px — violating `page-brief-core` §4 ("로컬 가로 스크롤은 모바일 전용" — local horizontal scroll is desktop-forbidden). Both chip groups ("Your filters" and "A friend's saved search") hit this identically (`div#0`, `div#1`).
Fix applied: added `sm:flex-wrap sm:overflow-x-visible sm:pb-0` so the row wraps across lines at `sm` (640px) and up, keeping the original horizontal-scroll-strip behavior only below `sm` where the vertical budget is actually tight. Re-gated clean 10/10, zero other changes.

