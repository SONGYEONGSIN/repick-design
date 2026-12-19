# DECISION — auto-native-r70

## 0. Round-budget disposition

Round 2 of this scheduled session's 2 requested sequential `/dash-evolve` rounds (round 1 was `auto-dash-r74`, no-winner, same session). `round-budget.mjs --explain "2"` returned N=1 again (0 unfilled `PAGE_TYPES`) — per the established sequential-rounds precedent, this session runs the full §0–§7 skill a second, independent time.

## 1. Target selection

UTC Thursday → native-cadence rule not triggered (only fires Monday). Unfilled `PAGE_TYPES` queue: still 0. Fallback random draw over `{dash, landing, native}` → **native** (dash is not excluded from re-draw — the exclusion only applies when a target comes from the unfilled-queue path, which was empty both times this session). `reassign-queue.md` had no pending native item.

## 2. Environment bootstrap

`native/` had no `node_modules` yet this session — ran `npm install` (503 packages). No other environment deviation beyond the chromium-headless-shell symlink fix already made for round 1 (which carries over, since `native/scripts/validate.sh` also uses the root `playwright` package).

## 3. Generation — 3 fresh domains, 3 different band-forms

`Agent` tool confirmed available. 3 independent, blind `general-purpose` subagents dispatched directly by this session; none read sibling folders. Not self-judged.

- **a — "Warranty Claim Submission"**: a buyer filing a warranty claim (item eligibility confirmation → issue category → photo evidence → written note). Assigned the **state-machine blocked-workflow** band form (`GENERATION.md` §3) since this is a genuine multi-step gated submission.
- **b — "Gift Card Redemption"**: a buyer checking a gift-card code's balance and applying it to their account. Deliberately assigned to let the designer choose between a persistent action-bar-with-its-own-state-machine or **no band at all** — the designer chose band-less, a form `GENERATION.md` §3 explicitly sanctions ("밴드가 아예 없는 것도 유효한 선택이다").
- **c — "Bundle Deal Builder"** (screen heading: "Build a Bundle Offer"): a seller combining 2+ of their own listings into one discounted bundle. Assigned the **selection-count-derived contextual bar** form (3rd documented form), gated on `selectedIds.size >= MIN_ITEMS_FOR_BUNDLE`.

**Domain-overlap discovery (see questions-queue Q87 for the full write-up)**: both a's and c's designers, following the skill's mandated full-archive grep (not just the recent-rounds window this session's assignment prompt had checked), independently discovered their assigned domain concepts already existed deeper in the archive:
- a vs. `native/src/evolve/r26/a/WarrantyClaimScreen.tsx` — same domain, same general control architecture (a blocker-function + scroll-to-first-incomplete-step band + freeze-on-submit). Renamed file/export/style-keys (`WarrantyClaimScreen`→`WarrantyClaimSubmissionScreen`, evidence-tile keys → `shot*` namespace) and genuinely altered the step composition (no remedy/refund-amount step, no coverage-percentage bar, row-list category picker instead of a 2-column defect grid).
- c vs. `native/src/evolve/r37/c/BundleDealBuilderScreen.tsx` — same domain, same sanctioned form. Renamed file/export/callback/constant names (`BundleDealBuilderScreen`→`ListingBundleOfferScreen`, `MIN_BUNDLE_SIZE`→`MIN_ITEMS_FOR_BUNDLE`, etc.) and genuinely altered the mechanics (full tray-content withholding below 2 selected vs. r37/c's bar-from-1-selected with a disabled-style prompt; terminal row-locking vs. r37/c's unlimited-repeat draft tool with no locking; single-column list vs. 2-column grid).

Both were caught by the *designer-stage* grep, not by any pre-assignment check this session's GENERATE prompt performed (which only checked the last ~10 rounds + production catalog). This is filed as questions-queue Q87 — a new, more specific instance in the Q63/Q78/Q81/Q85 lineage, this time locating the gap at the orchestrator's own domain-assignment step.

Freeze hash (pre-gate): `6940c193a9028ddccfc595ca6f5b2a80445982f9`.

## 4. Hard gate

First gate run (`node scripts/gate.mjs --target native --screens evolve-r70-a evolve-r70-b evolve-r70-c`): candidate a failed `tsc` with `TS2307` (`import { tokens } from "../../tokens"` — wrong relative depth, needed 3 `../` segments from `native/src/evolve/r70/a/` to reach `native/src/tokens.ts`, not 2). Native's global `tsc` run correctly `blockedBy`-attributed b's and c's export/render/iframe failures to a's error without consuming their own 1-fix budget (`gate.mjs` reported this explicitly per-step).

1-fix: sent to candidate a's designer subagent via `SendMessage` (resuming the same agent, not a fresh dispatch) with the exact line/fix. Confirmed in one tool call. Re-gate: **12/12 clean** for all three candidates, no other violations surfaced.

## 5. Screenshot capture

Expo-web export + static serve + Playwright screenshot at 390px and 768px for each candidate (6 frames total), one candidate at a time (export/serve/screenshot/teardown per candidate to avoid the shared `dist` directory being overwritten mid-sequence). All 6 visually spot-checked — no blanks, no error pages, all render as expected for their default/initial state.

## 6. Judge panel — complete 3-way tie

3 independent blind `general-purpose` judge subagents (lens1 = DNA/a11y compliance, lens2 = mobile completeness, lens3 = differentiation). Lens3 was specifically briefed to independently re-open `r26/a` and `r37/c` rather than trust the designers' self-reports.

**Result: one 1st-place vote each** — lens1→c, lens2→a, lens3→b. A complete 3-way tie.

**Tie-break**: per `curation-criteria`'s documented rule ("완전 동률 시 brief 렌즈 우선을 유지하되, archetype 렌즈가 그 후보를 최하위로 명시 판정했으면 동률 우승서 제외하고 나머지 중 brief 1위 재적용"): brief-lens (lens1) priority applies by default on a complete tie. Checking the exclusion condition: did lens3 (the archetype/differentiation lens) rank lens1's pick (c) last? **No — lens3 ranked c 2nd**, with b 1st and a 3rd. The exclusion does not fire, so lens1's pick stands without needing to fall back to any other lens.

**Winner: c ("Build a Bundle Offer" / `ListingBundleOfferScreen`).**

Full per-lens findings are in `SCORES.md`. Headline points: lens1 found c clean on every DNA/a11y axis checked, and found two concrete, citable rule violations in a (a missing `accessibilityRole="alert"` on the band's semantic blocked→ready transition specifically — reasoned incorrectly by the designer as unnecessary since the string literal doesn't change across renders; and a touch target that computes to 36×36pt effective area against the 44×44pt floor, because an 8pt `hitSlop` on a 20×20 visual element isn't enough to close that gap). Lens2 ranked a 1st on completeness/polish, independently hand-verifying all three candidates' internal arithmetic (all checked out), with c's gap being that its discount-tier schedule is never disclosed to the seller before they commit to 2 selections. Lens3 independently confirmed the a/r26 and c/r37 overlaps are real but that the self-reported differences are also real and substantive, and still weighted domain-level reuse against both (more heavily against a).

## 7. §3-1 post-judgment fixes

None applied — lens1 (the only lens that found rule violations at all) found zero in the winner c. a's and b's issues are on non-winning candidates and are left as-is, documented for the record (standard practice, e.g. `auto-dash-r73`'s precedent).

## 8. Reassign-queue disposition

Neither a nor b is eligible. Both passed the hard gate completely clean (12/12 after the one tsc fix, which was a's own mechanical error, not a's final gate-failure state). Their respective issues (a's two lens1-found rule violations; b's lens2/lens3-found completeness/novelty gaps) were found during judging, by reading code — not by gate-mechanical 1-fix-exhausted elimination, which is what `reassign-queue` is scoped to (per its own stated entry condition and this catalog's established practice of distinguishing "lost the judge panel" from "failed the gate twice").

## 9. LEARN

4 entries appended to `native-deltas-provisional.jsonl` (see ledger `note` for the short form; full text and evidence in the deltas themselves):
1. Winner c's live-region-permanence-via-layout-collapse mechanism (the `height:0`/`fontSize:0` technique for making a selection-derived bar feel genuinely absent below threshold while keeping the live-region container permanently mounted).
2. a's missing-`alert`-on-semantic-transition finding (the rule is keyed to the transition, not to whether the literal string changed).
3. a's hitSlop-sizing-arithmetic finding (hitSlop must be sized to actually close the gap to 44×44, not just be present).
4. The orchestrator-stage domain-assignment gap (questions-queue Q87's underlying observation, filed as its own delta too since it's a reusable process lesson, not just an open question).

## 10. Refinement gate

1 new questions-queue entry (Q87 — the domain-level-reuse-as-a-third-axis question, and whether the orchestrator's own GENERATE-assignment stage needs its own full-archive check rather than relying on the designer-stage grep as the sole safety net). No conflicting delta pairs. No L1→L2 promotions this round (all four new deltas are single-round observations; none meet the 2-round-reproduction or immediate-machine-verification bar this round).

## 11. Invariants confirmed

Canon (`native/GENERATION.md`, `native/src/tokens.ts`, `dash-brief-v3.md`, `design-principles.md`, `page-brief-core.md`, `page-brief-repo.md`, all `brief-*.md` profiles, `/dash` gallery, `/v1`–`/v5`) fully unchanged. `native-deltas-provisional.jsonl` append-only (4 new entries). `questions-queue.md` edited (standard queue operation — added Q87, not a canon edit). `native/src/screens.ts` + `native/screens.json` edited (standard registration for all 3 candidates). No commit to `main` — all on `evolve/dash` (including several WIP checkpoint commits during generation/1-fix per this repo's stop-hook convention observed this session).

**This completes both of this scheduled session's 2 requested sequential rounds**: round 1 (`auto-dash-r74`, dash, no-winner — all 3 eliminated after 1-fix) and round 2 (`auto-native-r70`, native, winner c "Build a Bundle Offer" — a complete 3-way tie resolved via brief-lens priority), run fully sequentially, round 2 reading round 1's appended state per the skill's own sequential-rounds requirement.
