# DECISION — auto-native-r82

## §0 deviations (read first)

- **Round budget forced to N=1** (same as round 1 of this session): `round-budget.mjs --explain "2"` → `1`, 0 unfilled `PAGE_TYPES`. This is round 2 of this scheduled session's 2 requested invocations, each independently N=1.
- **Agent-roster deviation** (same as round 1): no `designer`/`comparator` custom agent types exist in this environment — `general-purpose` substituted for all 3 designers and all 3 judges, independently dispatched, no shared context.
- **Target**: unfilled-queue-empty random draw over `{dash,landing,native}` → **native** (the draw naturally avoided `dash`, this execution's round-1 target — no exclusion override was needed). UTC Thursday, not Monday — no forced native-cadence override (moot here since native was already drawn).
- **Environment bootstrap gap**: `native/node_modules` was missing (not covered by the scheduled task's own bootstrap steps, which named only root + `app/`) — `cd native && npm install` (503 packages) resolved it before gating, consistent with this same gap being found and fixed in several past native rounds.
- **Drafting error, caught and corrected before any files were produced**: the orchestrator's first message to designer c was sent with its closing sections (UX guidelines, repo conventions, final instruction) truncated. Caught immediately; a `SendMessage` follow-up (not a redispatch — the same agent instance, no lost context) delivered the missing sections before the agent had written any files. No impact on the final deliverable.
- **Reassign-queue**: 0 live entries for any target (same as round 1 — all 34 historical items resolved/archived).

## §0 target & round id
- Target: **native**.
- Round: **auto-native-r82** (max existing native round + 1).
- Run dir: `vault/20-generations/2026-12-31-auto-native-r82/`.
- Native has no theme/accent/face variety axis (single fixed indigo DNA, `native/src/tokens.ts`) — band-form was the diversification axis instead, deliberately choosing the two under-used forms (read-only record / no-band, and row-level destructive-confirm) plus the saturated-but-still-valid selection-count bar, specifically to break this catalog's recent run of "blocked-workflow state machine" winners (r78, r79, r81 winners all used that form).

## §2 GENERATE — assignments
| Candidate | Screen | Band-form |
|---|---|---|
| a | "Claim Timeline" — read-only resolved-claim history record | none / always-available action bar (not a blocked-workflow state machine) |
| b | "Connected Apps & Access" — revoke third-party app access | row-level destructive-confirm (row itself becomes Cancel/Confirm), no fixed bottom band |
| c | "Bulk Archive Listings" — multi-select stale listings, archive together | selection-count-derived contextual bar, mutually exclusive with an undo overlay |

Each was given the fully assembled `GENERATION.md` text + the relevant native/mobile UX-guideline rows + 11 directives distilled from `native-deltas-provisional.jsonl`'s recent entries, directly in the prompt body.

## §3 HARD GATE
`node scripts/gate.mjs --target native --screens evolve-r82-a evolve-r82-b evolve-r82-c` → **all 12 cells (tsc/export/render/iframe × 3) pass on the first attempt, 0 violations.** No 1-fix loop needed for any candidate. Registration (`native/src/screens.ts` imports + `COMPONENTS` map, `native/screens.json` check strings) done centrally by the orchestrator, since it's outside any single candidate's isolated folder.

Screenshot capture: Expo-web export per candidate into separate output dirs, served on 3 distinct ports (8091/8092/8093) — confirmed 3 distinct JS bundle hashes before capturing (avoiding this catalog's documented stale-port/stale-build bug) — then Playwright at 390×844 and 768×844. All 6 screenshots hashed distinct, no blanks.

## §4 JUDGE PANEL — blind, 3 independent lenses, full source + 2 frames each (390/768), concept writeups withheld

**Lens 1 (DNA/a11y compliance): a 1st, b 2nd, c 3rd.** All three pass the core checklist (no `accessible={true}` misuse, no accentBg flood, correct band-form delivered, no doubled live region, correct `.map()`-vs-`FlatList` choice for each). Separation came from rendered contrast: a has the cleanest, most persistent live region and no contrast failure (minor data-consistency nits noted, not DNA violations — see below); b mounts its live regions already-filled rather than updating in place, and — the decisive finding — its revoked-row `opacity:0.85` drops the "Access revoked" confirmation text below AA (~3.6:1, computed); c has every thumbnail stale-cause tag at **1:1 contrast** (`faint` text on `swatch3`, both `#71717a`) visible on first load, the only failure visible without interaction, plus a redundant doubled state announcement.

**Lens 2 (mobile completeness, hand-traced): b 1st, a 2nd, c 3rd.** Traced the revoke flow in b precisely: a single shared `pendingRevokeId` does not corrupt a different row's state when a second row's Revoke is tapped (each row's own Confirm uses that row's own id, not the shared one), no `setTimeout` exists so the catalog's known stale-auto-clear defect class cannot occur, Cancel restores exactly. For a: real support-button interaction (not dead), but a genuine data contradiction — claimed and approved amounts are both ₩128,000 while the copy calls it a "partial refund." For c: **the most severe finding of the round** — traced the actual react-native-web/styleq source to show `height: undefined` on the "open" dock variant is dropped entirely by the compiler, leaving the `height: 0` base style in effect; concluded the dock's Archive/Undo controls are likely unreachable in both the web build and (by inference) native. Also found the same `height:0`→`height:undefined` code shape via grep in 5 existing catalog files including the already-promoted `r80/c`.

**Lens 3 (differentiation, full-archive access): b 1st, c 2nd, a 3rd.** Read the actual archive, not just designers' self-reported dedup. Found **a is structurally and even scenario-level near-identical to the existing `evolve/r61/c/DisputeResolutionOutcomeScreen.tsx`** (same fact-row component shape with matching prop names, same timeline-row visual treatment, same one-way action-bar-to-success-box pattern, same underlying dispute scenario) — read in direct side-by-side detail. Found **c has literal style-key-name collisions with the already-promoted `r80/c`** (`screenSafe`, `listPad`, `emptyState*`, `swatch1/2/3`, and others, matching both key names and values) on top of a near-identical selection/bulk-action-with-undo shape already present in multiple other existing screens (`r32/a`, `r81/b`). Found b's domain (third-party app access/revoke) is genuinely new, though its row-transform interaction pattern itself recombines an established idiom from several existing screens (`r30/b`, `r65/b`, `r61/b`) — real but modest novelty, enough to lead the round.

**Aggregate: b = 2 first-place votes (lens2, lens3), a = 1 (lens1), c = 0 → Candidate b ("Connected Apps & Access") wins, 2-1 majority.** No no-winner votes; not a tie.

## Live verification of lens 2's severity claim on c (orchestrator, before finalizing)
Lens 2's claim about candidate c's dock was serious enough to verify directly rather than take on faith. Used Playwright against the actual exported web build: clicked the first row's checkbox, then measured the DOM ancestor chain of the "1 listing selected." text node. Confirmed exactly as lens 2 predicted — the immediate containing `<div>` measures **29px tall with `overflow:hidden`**, regardless of selection state; the Archive/Undo buttons and most of the status text are not visible in the rendered frame (screenshot taken, matches the measured box). This is a live-reproduced, not merely inferred, functional defect. It does not change the round's outcome (c was already last on 2 of 3 lenses before this check), but it substantially raises this finding's evidentiary weight and its priority for follow-up against the already-promoted `r80/c` (see `questions-queue` Q92, appended this round).

## §3-1 post-judgment fix applied to the winner (b)
Lens 1 found a confirmed, specific hard-rule violation (contrast AA floor) reachable only via interaction (not caught by the default-render hard gate): `appRowRevoked`'s `opacity: 0.85` composited the row's `faint`-colored confirmation text down to ~3.6:1 against its white background, below the 4.5:1 body-text floor. Verified the claim directly (read the exact style declarations), confirmed it was a pure cosmetic dimming effect unrelated to any logic any lens had cited as a ranking reason, and removed the one `opacity: 0.85` line from `appRowRevoked` — nothing else changed. Re-gated: **12/12 clean, unchanged.** Ranking not recalculated, per §3-1 (the fix resolves a rule violation only; it does not touch anything that was ranking-relevant).

## §5 LEARN — 2 deltas appended (see `native-deltas-provisional.jsonl`)
1. **(variant c)** The `height:0` (base) → `height:undefined` (open variant) collapse/expand idiom silently fails to expand under react-native-web's style compiler (the `undefined` value is dropped, the `0` rule remains in effect) — confirmed by live reproduction, not just source-reading. The same code shape was found, via grep, in 5 existing catalog screens including the already-promoted `r80/c`; only `r80/c`'s base-style structure was directly read and confirmed similar, live reproduction on the existing files was not performed this round (handed to `questions-queue` Q92).
2. **(variant b, the winner)** Applying a whole-row `opacity` multiplier to de-emphasize a post-interaction state can retroactively drop an already-marginal text color below the AA contrast floor, in a state the default-render hard gate never scans — generalizes the existing surface-tone-conditional contrast-floor principle to a new native-specific trigger (opacity compositing, not just darker token values). Resolved via the §3-1 fix above.

## §6 Refinement gate
- No L1→L2 promotion this round for either new delta (both first occurrence as *confirmed* defects; the height-collapse pattern's apparent presence in 5 other files is grep-level only, not yet independently reproduced live — exactly the distinction Q92 exists to resolve before any promotion).
- New `questions-queue` entry: **Q92** — whether the `height:0`→`height:undefined` collapse bug is live-reproducible in the already-promoted `r80/c` and the other 4 grep-matched files, and whether the idiom itself should become a documented anti-pattern (or a static check) in `GENERATION.md`. Not resolved this round; explicitly deferred to a future maintenance pass or weekly review, since modifying an already-promoted, already-committed prior round's file is outside this round's scope.
- No conflicting delta pairs.

## §7 Outcome
- Winner: **b ("Connected Apps & Access")**.
- No-winner: false.
- Candidates a and c: both gate-clean, lost purely on judge-panel competition (a's near-duplicate-of-`r61/c` finding and data contradiction; c's live-confirmed dock-unreachability bug and literal code-surface collision with `r80/c`) — neither is `reassign-queue` eligible (gate-clean, judged-form losses, not mechanical hard-gate eliminations).
- `native/src/screens.ts` + `native/screens.json` edited (3 new registrations `evolve-r82-a/b/c`; all 3 candidates, including non-winners, stay registered per this catalog's standing convention).
- Canon (`dash-brief-v3.md`, `design-principles.md`, `page-brief-core.md`, `page-brief-repo.md`, all `brief-*.md`, `native/GENERATION.md`, `native/src/tokens.ts`, `/dash` gallery, `/v1`-`/v26`) verified unchanged.
- No `main` commit, `evolve/dash` only.
- **This completes both of this scheduled session's 2 requested consecutive rounds** — round 1 (`auto-dash-r86`, dash, winner c "Floodmark") and round 2 (`auto-native-r82`, native, winner b "Connected Apps & Access"), run fully sequentially by the top-level orchestrating session directly (after an earlier fork-based delegation attempt correctly self-aborted at §0-0 on discovering it lacked non-nested Agent-tool dispatch capability — see `auto-dash-r86` DECISION §0 for that incident).
