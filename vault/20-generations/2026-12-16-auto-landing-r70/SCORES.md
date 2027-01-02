# auto-landing-r70 — Hard Gate Scores

## 1st attempt

| Candidate | route | types | static | lint | weights | sweep | focus | console | a11y | perf |
|---|---|---|---|---|---|---|---|---|---|---|
| a (True Frame) | pass | pass | pass | **FAIL** (12 errors, `react/no-unescaped-entities`) | 3 faces | pass | **FAIL** (12/12 interactive elements focus-invisible — systemic) | pass (141, 0) | pass (100) | pass (68) |
| b (repick hub diagram) | pass | pass | pass | **FAIL** (3 errors, unescaped entities) | 3 faces | pass | pass | pass (134, 0) | **FAIL** (93 — `definition-list`/`dlitem`, promoted hard-fail) | pass (91) |
| c (Camera Intake) | pass | pass | **FAIL** (2 violations, `no-unlisted-font` — inline `style={{fontFamily: DISPLAY_FONT}}` used a JS variable reference the static scanner can't resolve to a literal `var(--font-...)` string) | **FAIL** (2 errors, unescaped entities) | 3 faces | pass | pass | pass (183, 0) | pass (100) | pass (95) |

## 1-fix

- **a**: escaped all 12 apostrophes. Diagnosed and fixed the focus-invisible bug as a CSS-transition timing issue (`transition-[outline-color]` on the shared `focusRing` constant caused the gate's immediate post-Tab `getComputedStyle` read to sample mid-fade) — removed the transition from `focusRing`. **Re-gate: 8/12 elements still fail** (down from 12, but not resolved). Root cause (confirmed by the orchestrator via direct Tailwind v4 compilation, not guessed): `CTA_PRIMARY`, `CTA_GHOST`, and `NAV_LINK` each independently wrap the (now-fixed) `focusRing` constant with their OWN `transition-colors duration-150` class for hover-color transitions — and Tailwind v4's `transition-colors` utility transitions `color, background-color, border-color, outline-color, text-decoration-color, fill, stroke, ...` (verified by compiling `.probe { @apply transition-colors; }` directly against this project's installed Tailwind and reading the emitted `transition-property` list). So the exact same mid-transition-sampling bug reappears through a completely different, seemingly-unrelated utility class that the designer's fix never touched. **Candidate a is eliminated** per the 1-fix rule (re-failed after its one allowed fix).
- **b**: escaped all 3 apostrophes. Fixed `definition-list`/`dlitem` by moving the icon inside `<dt>` itself in both `Stat()` (hero.tsx) and `MiniStat()` (product-grid.tsx), so `dt`/`dd` are direct children of `dl`/`dl > div` with no intervening wrapper. **Re-gate: PASS clean.**
- **c**: replaced `style={{fontFamily: DISPLAY_FONT}}` with the literal `style={{fontFamily: 'var(--font-display-mono)'}}` in both files (static scanner requires the literal string, not a resolved JS reference). Escaped both apostrophes. **Re-gate: PASS clean.**

## 2nd attempt (re-gate)

| Candidate | route | types | static | lint | weights | sweep | focus | console | a11y | perf | **verdict** |
|---|---|---|---|---|---|---|---|---|---|---|---|
| a (True Frame) | pass | pass | pass | pass | 3 faces | pass | **FAIL** (8/12, down from 12) | pass | pass (100) | pass (63) | **ELIMINATED** |
| b (repick hub diagram) | pass | pass | pass | pass | 3 faces | pass | pass | pass (137, 0) | pass (100) | pass (90) | **PASS** |
| c (Camera Intake) | pass | pass | pass | pass | 3 faces | pass | pass | pass (183, 0) | pass (100) | pass (96) | **PASS** |

**2 survivors (b, c) proceed to the judge panel** per skill §4 (≥2 survivors = normal panel, not solo review).

Candidate a's elimination is a clean, singly-diagnosed gate-mechanical cause (one Tailwind v4 behavior — `transition-colors` quietly including `outline-color` — reproduced independently across 3 separate style constants in the same file, confirmed by the orchestrator directly compiling Tailwind v4 rather than guessed). Per this repo's standing reassign-queue scope (gate-mechanical eliminations with a single clean diagnosis, not judge-panel losses), it is queued to `vault/00-principles/reassign-queue.md` as item #31 with the root-cause diagnosis and fix instruction carried forward verbatim, so a future round can retry the "True Frame" form (photo-reveal wipe, dark/rose/wide) without repeating the same partial fix. The underlying CSS mechanism is also captured as this round's LEARN delta (below), since it's a reusable catalog-wide lesson independent of which future candidate rediscovers it.
