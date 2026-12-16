# auto-landing-r70 — DECISION

Round 2 of this scheduled session's 2 requested consecutive rounds (round 1 = `auto-dash-r79`, dash, winner a "Muster", already committed and pushed). `round-budget.mjs --explain "2"` → **N=1** again (0 unfilled PAGE_TYPES). Target via unfilled-queue-empty random draw over `{landing, native}` (dash excluded, already generated this execution) → **landing**.

**Agent availability**: confirmed (Agent tool present) — not a self-judged round. All 6 designer/judge agents are independent, mutually blind `general-purpose` Agent-tool subagents.

**Reassign-queue**: checked `vault/00-principles/reassign-queue.md` "대기 중" at RETRIEVE time — empty for landing (all prior numbered entries archived; only historical commentary blocks). All 3 candidates got free exploration this round.

**catalog-variety.mjs banList** (window=3, last-3 landing winners r67/r68/r69): `theme=[]`, `accent=[]`, `face=[]` — no axis banned (r69 light/blue/grotesk, r68 dark/amber/mono, r67 dark/rose/wide — all three axes vary enough in that window).

**Device-mechanism avoidance**: surveyed r65–r69 hero devices (comparison-matrix chips, urgency+insurance slider, Venn-diagram chips, 3-slider priority-weight radar, checkbox-checklist receipt, 4-category tablist drill-down, dual-handle price-band histogram, compare-tray builder, horizontal scrub-handle, free-text search ranking, trust-dial balance-scale, vertical condition-floor stepper+radar, category-tab recompute, buy-new/buy-it-here toggle, reassigned condition-ledger stepper+radar). Assigned 3 genuinely new top-level devices: **draggable before/after photo-reveal wipe** (a), **generative geographic pickup-hub selector** (b), **sequential narrowing quiz wizard** (c).

**Display-face/theme/accent assignment**: a=dark/rose/`--font-display-wide`, b=light/teal/`--font-display-grotesk`, c=dark/indigo/`--font-display-mono` — all distinct, each designer required to compute and document actual WCAG contrast math for their assigned non-default hue (per `design-principles.md`'s "accent hue is free, math is the condition" rule) rather than copy the brief's worked example for violet.

**Brand-name dedup**: grepped ~90 historical landing candidate names before assignment, gave designers a ~35-name avoid-list. Final names (True Frame/a, unbranded "repick" feature/b, "Camera Intake"/c) checked post-generation against the historical corpus — no collisions.

## GENERATE

3 independent blind `general-purpose` designer subagents, each given the full assembled canon (`design-principles.md` + `page-brief-core` + `page-brief-repo` §1 + open landing-deltas-provisional entries including the verified `0.44em` line-length constant and the WCAG tint-direction rule + repo conventions) inlined in-prompt, plus a distinct device/theme/accent/face assignment and the mandatory accent-contrast-calculation requirement.

- **a — "True Frame"** (drag before/after inspection-photo wipe → live inspection-confidence%/price/grade, dark/rose/wide)
- **b — "repick" pickup-hub selector** (click a generative SVG hub pin → live shipping/stock/discount recompute, light/teal/grotesk)
- **c — "Camera Intake"** (4-step narrowing quiz with a persistent live match-count panel beside the active question, dark/indigo/mono)

All three designers reported "Brief gaps" sections in `candidates/*.md` including their required accent-contrast math and line-length calculations (orchestrator-only, not shown to judges).

## HARD GATE (`gate.mjs --target web`, per-candidate isolated routes)

**1st attempt**: all 3 failed.
- a: `lint` FAIL (12 errors, `react/no-unescaped-entities`), `focus` FAIL (12/12 interactive elements focus-invisible — systemic).
- b: `lint` FAIL (3 errors, unescaped entities), `a11y` FAIL (93 — `definition-list`/`dlitem`, promoted hard-fails, from an icon nested one level too deep alongside `dt`/`dd`).
- c: `static` FAIL (2 violations, `no-unlisted-font` — inline `style={{fontFamily: DISPLAY_FONT}}` used a JS variable the static scanner can't resolve to the literal `var(--font-...)` string it requires), `lint` FAIL (2 errors, unescaped entities).

**1-fix**:
- a: escaped all 12 apostrophes. Diagnosed the focus bug as a CSS-transition timing issue on the shared `focusRing` constant and removed it. **Re-gate: 8/12 still fail** — candidate **eliminated** (re-failed after its one allowed fix). Root cause, confirmed by the orchestrator via direct Tailwind v4 compilation (not guessed): `CTA_PRIMARY`/`CTA_GHOST`/`NAV_LINK` each wrap the (now-fixed) `focusRing` with their OWN `transition-colors duration-150` for hover effects, and this Tailwind v4 install's `transition-colors` utility transitions `outline-color` among other properties — reintroducing the identical mid-fade focus-sampling bug through a completely different, seemingly-unrelated class the designer's fix never touched. **Queued to `reassign-queue.md` #31** with the full diagnosis and fix instruction (form: True Frame, dark/rose/wide) — this is a clean, singly-diagnosed gate-mechanical cause, not a judging loss.
- b: escaped all 3 apostrophes. Fixed `definition-list`/`dlitem` by moving the icon inside `<dt>` itself in both `Stat()`/`MiniStat()`. **Re-gate: PASS clean.**
- c: replaced the JS-variable `fontFamily` reference with the literal `var(--font-display-mono)` string in both files. Escaped both apostrophes. **Re-gate: PASS clean.**

**2 survivors (b, c) proceed to the judge panel** per skill §4 (≥2 survivors = normal panel).

Full gate detail and the Tailwind-mechanism root-cause writeup: `SCORES.md`.

## JUDGE PANEL

3 independent blind `general-purpose` judge subagents (lens1=brief/DNA, lens2=commercial completeness, lens3=differentiation + mandatory copy-convergence check), judging only the 2 survivors, 5 curated frames each (1440 scroll-0/35%/70%, 390 scroll-0/100%) + full source, withheld from `candidates/*.md`, `SCORES.md`, and each other.

**TALLY**: b=2 (lens2, lens3) · c=1 (lens1). **Clean 2-1 majority for b** — not a tie.

- **lens1 (brief/DNA)**: c > b. Decided mainly by b's hub-diagram device reading close to the brief's explicitly-forbidden "line-art/blueprint" decoration (a decorative `aria-hidden` SVG of connector lines + nodes, with real accessible affordance living in invisible overlay buttons) versus c's hero front-loading genuine editorial density (a contrast-verified ghost numeral + mono display headline) instead. **Found a real, citable rule violation on BOTH survivors**: at 390px scroll-0, neither candidate's hero fully shows product+proof without scrolling — c's crop is worse (only a bare label peeks) than b's (product name/thumbnail visible, badges/stats cut).
- **lens2 (commercial completeness)**: b > c. Hand-verified arithmetic/logic for both (b's per-hub shipping/stock/discount math reconciles across 2 sampled hubs + the full aggregate; c's filter logic correctly reconciles across the default state, a 1-match path, and a hand-traced 0-match edge case with a graceful empty state). Ranked b 1st mainly because the screenshots in evidence show a fully "realized" closing-CTA payoff for b (a concrete selected-hub number), while c's evidence only shows the generic unanswered-default closing state (the code supports a real payoff once answered, but that's not what was captured).
- **lens3 (differentiation + mandatory copy-convergence)**: b > c (narrow). Performed the required sentence-by-sentence copy comparison and found **real, material convergence** despite the two devices (geographic hub-click vs. sequential quiz) being genuinely different at the top level: a near-identical value-section heading template (both eyebrows open with "What moves...", both h2s follow "Three numbers that ___"), a byte-for-byte identical disclosure-button label ("Why this matched") on both candidates' product cards, and the same disclosure markup idiom (identical `useId()` variable name `panelId`, same `ChevronDown`+`rotate-180` treatment) — plus matching section-template composition (hero skeleton shape, product-card field order, 3-testimonial + 3-stat social-proof structure, closing-panel shape). Ranked b 1st on the top-level device being less generic (a generative spatial selector vs. a widely-common quiz-wizard pattern), while explicitly noting both candidates are "carrying substantial, near-identical lower-layer convergence that should weigh heavily in the orchestrator's final aggregation."

## WINNER: b ("repick" pickup-hub selector)

Clean 2-1 majority, no tie-break invoked.

**§3-1 post-judgment fix applied** (narrow, rule-violation-resolution only, no re-ranking): lens1's hero-fold finding on the winner (390px scroll-0, proof card's badges/stat-grid cut below the fold) is a citable violation of this brief's single most load-bearing rule. Dispatched a scoped fix (mobile-only spacing/sizing reductions in `hero.tsx` + a new `compact` prop on `hub-diagram.tsx`, every change paired with an explicit `sm:`/`lg:` override restoring the prior desktop/tablet value exactly) — re-gated clean (all 10 gates pass, 0 violations), and the 390px screenshot was re-captured and visually confirmed: the full proof card (name, grade badge, verification badge, and all 4 stats) now renders without scrolling. Ranking is NOT recalculated per §3-1 (b remains the round's winner regardless of whether this fix would have changed lens1's framing) — recorded here as the required "정제 조치" note.

c's hero-fold violation (worse than b's pre-fix state) is left unfixed — it's on the non-winning candidate, which passed the hard gate clean (judge-found, not gate-mechanical), consistent with this repo's standing scope for both §3-1 (winner-only, in practice) and `reassign-queue` (gate-mechanical eliminations only, not judge-panel losses on gate-clean candidates).

## LEARN

1 new L1 delta appended to `landing-deltas-provisional.jsonl` (below) — the copy/markup/section-template convergence finding from lens3, chosen over the Tailwind `transition-colors`/`outline-color` CSS mechanism (already fully captured in `reassign-queue.md` #31's diagnosis, so a second delta slot on the same finding would be redundant) and over the hero-fold-on-both-survivors finding (a reproduction of this catalog's already-extensively-documented hero-fold doctrine, not new knowledge). The copy-convergence finding is chosen because it's genuinely novel at this specific granularity (two candidates assigned deliberately different TOP-LEVEL devices — one spatial/map-based, one sequential/quiz-based — still converged on value-section heading templates, an identical disclosure-button label, and matching section composition) and extends the existing device-vs-copy-layer convergence lineage (already L3 per `design-principles.md` history) with a fresh instance one layer more specific than previously documented (component-level field-order/structure convergence, not just phrase-level).

## Refinement gate

- Loaded open landing-deltas-provisional entries (r52–r69) — no conflicting pairs; additive to the existing device-vs-copy-layer lineage, not contradictory.
- No L1→L2 promotion this round (the general copy/structure-convergence-survives-device-variation principle is already L3; this specific instance — value-section heading template + "Why this matched" label — is a single-round observation at this granularity, doesn't yet meet the 2-round reproduction bar on its own).
- No new `questions-queue` entry — lands on the already-tracked copy-convergence lineage (referenced in the delta), not a new axis.
- `reassign-queue.md` edited (standard queue operation — added #31 for candidate a's eliminated form).
- No cross-target conflicts with dash/native canon.

## Invariants verified
- Canon (`dash-brief-v3.md`, `design-principles.md`, `page-brief-core.md`, `page-brief-repo.md`, all `brief-*.md` profiles, `native/GENERATION.md`, `native/src/tokens.ts`, `/dash` gallery, `/v6-v26`) fully unchanged — verified via `git diff` against `origin/evolve/dash` pre-round base.
- `landing-deltas-provisional.jsonl` append-only (1 new line).
- `reassign-queue.md` edited (standard queue operation, not canon) — added #31.
- `questions-queue.md` unchanged.
- Dev server: already running from round 1 (dash) of this session, reused — stopped at the end of this round since this is the session's final round.
- No commits to `main` — all on `evolve/dash` (plus WIP checkpoint commits during generation/1-fix/post-judgment-fix per this repo's stop-hook convention).
- A stray diagnostic scratch file (`app/tw-build-test.mjs`, left behind by candidate b's own font-weight-axis investigation during GENERATE) was removed before this round's final commit — it was outside any candidate folder and not part of any deliverable.

**This completes both of this scheduled session's 2 requested rounds** — round 1 (`auto-dash-r79`, dash, winner a "Muster") and round 2 (`auto-landing-r70`, landing, winner b, "repick" pickup-hub selector), run fully sequentially.
