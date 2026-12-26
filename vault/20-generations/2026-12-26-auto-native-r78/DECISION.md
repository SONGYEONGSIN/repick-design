# auto-native-r78 — DECISION

## S0 — round budget / target

Round 2 of this scheduled session's (`repick-dash-evolve-nightly`) 2 requested consecutive rounds. Round 1 was `auto-landing-r78` (landing, winner b "The Trail"), already committed+pushed (`c73f8f3e`).

`node scripts/round-budget.mjs --explain 2` → **N=1** again (0 unfilled `PAGE_TYPES`). Per this scheduled session's established house precedent, each round of the 2 requested runs the full skill as an independent invocation; round 2 excludes `landing` (already generated this execution) from its target draw.

Agent-tool availability confirmed (not self-judged): 3 independent `general-purpose` subagents dispatched for GENERATE, 1 additional subagent dispatched for the 1-fix, 3 independent `general-purpose` subagents dispatched for JUDGE.

Target draw: random over `{dash, native}` (landing excluded) → **native**. Not Monday UTC (Saturday) → native weekly-cadence force does not apply here either (moot — native was already drawn organically).

`native/` npm install run fresh this session (first native round this execution).

Round number: `auto-native-r78` (max existing native round + 1, per `vault/30-ledger/auto-ledger.jsonl`).

**Native variety note**: `tokens.ts` fixes theme/accent/face (pure white bg + single indigo accent + no display-face choice) regardless of round — `catalog-variety.mjs` does not apply to native (no color/typeface diversity axis exists to track). The `variety` ledger field below records the fixed token values, not an orchestration choice.

## S1 — RETRIEVE

- BRIEF: `native/GENERATION.md` (full) + `native/src/tokens.ts` (DNA tokens) — read in full.
- `vault/20-catalog/ux-guidelines.catalog.md` Native/Mobile section — consumed into designer prompts (touch-target floor, a11y idioms).
- `reassign-queue.md` "대기 중" — **0 native items pending**. All 3 candidates free exploration.
- `native-deltas-provisional.jsonl` — last ~12 entries read in full; distilled into designer directives: the 3-4 documented band-forms and when each applies; `accessibilityRole="alert"` must key to genuine semantic transitions, not every re-render, and must not be omitted at a real transition; never `accessible={true}` on a wrapper with nested interactive children; `hitSlop` must actually close the gap to 44×44, not just be present; `accessibilityHint` must never promise an unperformed action; `tokens.color.accentBg` is selection/emphasis-only, never a flood background (repeatedly, independently violated in prior rounds despite being documented inline); prefer hand-rolled digit-grouping over `.toLocaleString` (Hermes Intl inconsistency); verify any discrete preset/shortcut values are genuinely distinct by computing them, not assuming; **code-surface convergence is now L2** — designers must full-archive-grep their domain AND their own magic-number constants/helper names/disclaimer copy against the *entire* `native/src/evolve/` archive, not just recent rounds or their nearest self-identified comparator.
- Dedup: designers were given 3 starting-point domains (Price-Match Adjustment / Notification Preferences / Trust & Safety Score) with explicit instructions to self-grep the full archive and pivot if a true duplicate existed — all 3 did find and report a collision at their *exact* starting domain and pivoted (see S2).

## S2 — GENERATE

3 independent, mutually-blind `general-purpose` subagents, each given GENERATION.md's full rules, tokens.ts, the accumulated delta directives above, and a starting domain:

- **a — TakedownFeeWaiverRequestScreen** ("Request a Takedown Fee Waiver"): found its assigned "Price-Match Adjustment" domain was an exact duplicate of `r39/a/PriceMatchRequestScreen.tsx`, pivoted to a seller disputing an automated moderation takedown and requesting the listing fee back. Genuine 3-precondition blocked-workflow state machine (case → reason → evidence ≥24 chars → submit).
- **b — ProfileVisibilityScreen** ("Profile Visibility & Discovery"): found its assigned "Notification Preferences" domain was an exact duplicate of `r41/c/NotificationPreferencesScreen.tsx`, pivoted to the inverse space — what other users can see about you (profile fields, live chat-activity status, storefront search discoverability). Dirty-diff Save/Reset band.
- **c — TrustSafetyScoreScreen** ("Your Trust & Safety Score"): grepped the archive, found no exact duplicate at submission time, kept the assigned domain. Read-only record screen, deliberately no bottom band (per GENERATION.md §3's "nothing to unblock" allowance), per-factor expandable breakdown.

All 3 designers self-registered in `native/screens.ts` + `native/screens.json` (concurrent edits from independent subagents landed correctly — verified no entries were lost or corrupted).

## S3 — HARD GATE

`node scripts/gate.mjs --target native --screens evolve-r78-a evolve-r78-b evolve-r78-c`.

**1st attempt**: a/tsc and b/tsc passed clean (0 errors). **c/tsc failed with 5 real errors** — TS2769 (`fontVariant` passed as a standalone `<Text>` prop instead of inside `style`) and TS2367 ×4 (a `const DISPUTES_RESOLVED_AGAINST_USER = 2` inferred as the narrow literal type `2`, flagging its own `=== 0`/`=== 1` comparisons as impossible). Because native shares one global `tsc` pass across all 3 candidates, c's genuine failure caused a's and b's export/render/iframe steps to report `blockedBy` — per the skill's native exception, this did **not** consume a's or b's 1-fix budget (their own tsc was clean, confirmed by the first-attempt gate output).

**1-fix (c only)**: continued the same designer-c subagent with exactly these two violations. Fixed: added an explicit `: number` annotation to `DISPUTES_RESOLVED_AGAINST_USER` (widening its type without changing its value), and moved `fontVariant={["tabular-nums"]}` into the `style` array. No copy/logic/data/a11y/visual changes beyond these two type-level fixes (confirmed by the designer's own fix report, and by diffing: only those two lines changed).

**Re-gate**: all 12 gate cells (3 candidates × 4 steps) pass clean. Post-fix frozen-state SHA-1: `4de4d642dae093d397b33b7ddd2ddd6bc65b398b`.

**Orchestration note — screenshot-capture bug caught and fixed before judging.** The first screenshot pass used a single port (8091) with sequential `serve` + `kill $PID`, but `npx serve`'s actual server process does not die when its wrapper PID is killed — candidate a's server silently kept running, and b's/c's `serve` instances fell back to random unused ports while the screenshot script still pointed at 8091. All 6 initial screenshots were (undetected at capture time) actually candidate a's build. Caught by noticing identical file sizes/hashes across all three candidates' same-width shots before dispatching judges; confirmed via the serve logs showing far more requests against port 8091 than the 2 expected per candidate. Fixed by using three distinct fixed ports (8091/8092/8093, one per candidate) and verifying three distinct JS bundle hashes were served before re-capturing. **No judge saw the incorrect frames** — this was caught and corrected before the judge panel was dispatched.

## S4 — JUDGE PANEL

Screenshots: mobile (390×844) and tablet (768×1024) per candidate, via `shot-native.mjs` against each candidate's own `expo export --platform web` + `serve` instance. 6 frames total, visually spot-checked by the orchestrator before dispatch (3 genuinely distinct screens confirmed).

3 independent blind `general-purpose` judge subagents — lens1 (DNA/a11y, source + screenshots only, no archive access), lens2 (mobile completeness, source + screenshots, hand-verified causal/arithmetic traces), lens3 (differentiation, **with full `native/src/evolve/` Grep access**, explicitly tasked with independently re-verifying each designer's self-reported dedup claims rather than trusting them).

| lens | 1st | 2nd | 3rd |
|---|---|---|---|
| lens1 (DNA/a11y) | **a** | b | c |
| lens2 (mobile completeness) | **c** | b | a |
| lens3 (differentiation) | **b** | a | c |

**Complete 3-way first-place split again** (a, b, c each got exactly one 1st-place vote). Per the same tie-break rule applied in this session's round 1 (`auto-landing-r78`): default to brief-lens (lens1) priority unless archetype-lens (lens3) ranked lens1's pick last.

- Lens1's 1st place: **a**.
- Lens3's ranking of a: **2nd** (not last — lens3 ranked **c** last).
- Exception does **not** trigger → tie-break resolves to lens1's pick.

**WINNER: a — TakedownFeeWaiverRequestScreen** ("Request a Takedown Fee Waiver").

### Why each lens landed where it did
- **lens1** ranked a 1st for the most rigorously correct band-state-machine implementation of the three (alert fires exactly on real phase crossings via a tracked previous-phase ref, never on incidental selection/typing within the same phase; correctly re-fires if evidence is deleted below threshold, dropping back to blocked). b 2nd (equally clean, one minor non-disqualifying note: a bare `<Switch>` with no explicit `hitSlop`, judged as a defensible exemption since `Switch` is a native OS control). c 3rd (correct but least structurally demanding — no band logic to get right, so less differentiation available on this lens, not a defect).
- **lens2** ranked c 1st on a hand-verified, fully traceable score derivation (every rendered number — 30+23.75+24.25+12=90 — traced to the raw factor constants, footer formula matches exactly) and a's **confirmed real defect**: `handleSubmit` only flips a boolean (`isSubmitted`) but never appends to or otherwise mutates `pastWaiverRequests` (the static imported history array), while the band's post-submit text explicitly and specifically promises "It now shows as awaiting review below" — a false, falsifiable claim about the screen's own behavior in exactly the trust-sensitive dispute flow this lens was asked to scrutinize hardest. b 2nd (clean dirty-diff diff logic, no dead controls, honest hints).
- **lens3** (with full archive access) independently re-verified all three designers' self-reported dedup pivots and found: a's pivot from `PriceMatchRequestScreen` (r39/a) was genuine at the domain level, but the resulting screen is at minimum the **6th occurrence of the same "reason + evidence, gated submit band, appeal/dispute history" class** (alongside r28/a, r32/c, r54/b, r67/c), and found a's `formatCentsAsDollars` shares its exact name **and** near-identical Hermes-Intl rationale comment with `r75/a`'s function of the same name (implementation details differ, not byte-for-byte, but the naming+rationale convergence matches this archive's L2-flagged pattern). b's pivot to "Profile Visibility & Discovery" was independently confirmed as genuinely novel at the domain level (no competing "who can see your profile" screen anywhere in the archive) and the most convincingly self-aware/independently-verified differentiation of the three. **c's most serious finding**: despite c's designer reporting "no true duplicate found," lens3 located `r54/c/SellerPerformanceBreakdownScreen.tsx` as a genuine, close structural+domain near-neighbor (same read-only-record-with-no-band doctrine citing the same GENERATION.md justification, same short-list-of-weighted-factors-with-per-row-expand shape, even one conceptually overlapping factor — c's "Response Rate" vs r54/c's "Average Response Time," same underlying signal, inverted framing) **24 rounds back, past where a designer would likely check**, and c's own header comments make no attempt to acknowledge or differentiate against it (only discuss why there's no band). No exact code-surface match was found (helper names/constants are all independently written), so this is a class/domain-level finding, not a literal duplication, but lens3 flagged it as this round's single biggest red flag.

### S3-1 (post-judgment fix) — not invoked
No lens cited an enumerated machine-gate rule violation against the winner a itself. lens2's confirmed "submit doesn't actually update the history it claims to" defect is a **runtime logic bug**, not caught by tsc/export/render/iframe — exactly the same category as round 1's (`auto-landing-r78`) "Air Max phantom product" finding, and handled the same way: **not silently patched**. Fixing it now would risk exactly the kind of ranking-relevant post-judgment change §3-1 prohibits (lens2 explicitly weighed it as the deciding reason a placed 3rd on that lens), and the fix (appending to or otherwise updating `pastWaiverRequests` on submit) is a logic change, not a mechanical rule-violation resolution. **Left as-is, flagged here and in the LEARN delta below.**

### Candidate c — reassign-queue consideration
c was gate-clean (not a hard-gate elimination) and lost purely on judge-panel competition — c won lens2 outright (1st) but placed 3rd on both lens1 and lens3, stemming from lens1's "least structurally demanding" observation (not a defect) and lens3's domain-proximity finding (a real but non-mechanical concern). Per the established "게이트 탈락은 형태 판정이 아니다" doctrine, reassignment is for **gate-mechanical eliminations**, not judge non-winners or archive-proximity findings. **No reassign-queue action for c.** The r54/c proximity finding is recorded in the LEARN delta below as a standing concern for any future weekly review, not auto-dropped here.

## S5 — LEARN

Two L1 deltas appended to `native-deltas-provisional.jsonl`:

1. **The winner's confirmed defect** — a screen's submit/completion handler can correctly update its own local UI-only state (a boolean flag driving the band's phase) while never mutating the data structure (a list/array) that its own confirmation copy explicitly claims will be updated — "it now shows as awaiting review below" when the below-the-fold history list is statically imported and never touched by the handler. None of tsc/lint/the native 4-gate pipeline catch this class (it's a runtime-logic-vs-copy mismatch, not a type/syntax/render-crash issue) — only a judge lens that hand-traces the submit handler against the list it claims to affect catches it. This is the native-target analogue of this same scheduled session's round-1 (`auto-landing-r78`) "Air Max phantom product" finding: machine gates verify a page *renders* and *type-checks*, not that its *claims about its own behavior* are true.
2. **Archive-depth domain/class saturation is still under-detected at 24+ rounds back** — despite c's designer performing a real, reported full-archive grep and finding no exact duplicate, lens3 (also with full archive access) found a genuine class/domain near-neighbor 24 rounds back (`r54/c`) that the designer's own search missed. This extends the existing Q63/Q78/r70 lineage (GENERATE-stage dedup surveys covering only recent rounds) one step further: even a designer who *does* perform a full-archive grep can still miss a structural/conceptual near-neighbor if their grep was keyword-based (the designer's own grep terms were domain-specific to "trust/safety/score," not to the broader class of "read-only weighted-factor record screen with per-row expand") — the miss is a *class-level* blind spot, not a failure to grep at all.

## S6 — Refinement gate

- Loaded `native-deltas-provisional.jsonl` in full (106+2 lines pre/post this round). No conflicting delta pairs. Delta 1 is a genuinely new failure-mode class (distinct from the existing alert-timing/hitSlop/accentBg-flood lineage — those are about *doing the UI mechanics right*, this one is about *the copy's claims matching what the handler actually does*). Delta 2 extends the existing archive-depth-dedup lineage (Q63/auto-native-r70 note) rather than restating it — the new, more specific point is that keyword-based full-archive greps can still miss class-level neighbors.
- **No L1→L2 promotion this round** for either delta — both are single-occurrence (delta 2 is adjacent to, but not a literal reproduction of, the r70 finding — that one was exact domain duplication a recent-rounds check missed; this one is a class-level neighbor a full-archive *keyword* grep missed, a narrower and more specific point). Stay L1/provisional pending a second independent reproduction of each specific mechanism.
- No new `questions-queue.md` entry — both observations have understood mechanisms and don't create a genuine tension against existing principles requiring adjudication.
- Canon (`native/GENERATION.md`, `native/src/tokens.ts`, `dash-brief-v3.md`, `design-principles.md`, `page-brief-core.md`, `page-brief-repo.md`, `/dash` gallery, `/v1`-`/v26`) verified unchanged via `git status`/`git diff` against the pre-round base. `reassign-queue.md` unchanged (0 native items pending both before and after this round — no gate-mechanical eliminations, all 3 candidates survived the hard gate within their fix budget).

## S7 — Record

- `auto-ledger.jsonl`: target=native, round=auto-native-r78, winner=a, no_winner=false, hardgate (4-key tsc/export/render/iframe schema)/judges/variety fields recorded.
- `vault/index.md` "세대 기록" updated with this run.
- Commit to `evolve/dash` (not main), push to origin.

## Scheduled-session context

This is round 2 (final) of this scheduled session's (`repick-dash-evolve-nightly`) 2 requested consecutive rounds. Round 1 = `auto-landing-r78` (landing, winner b, already committed+pushed `c73f8f3e`). Both rounds complete this session's request.
