# DECISION — auto-native-r83 (native)

Scheduled unattended run (`repick-dash-evolve-nightly`), round 1 of 2 requested consecutive rounds for this execution. `round-budget.mjs --explain 2` -> `1\t미채움 0종 — N≥2 의 근거(커버리지)가 없다` (0 unfilled `PAGE_TYPES`; all 18 types already have at least one catalog entry). The scheduled task's own prompt separately requires 2 full sequential §0-7 passes regardless of round-budget's per-call cap — this round is pass 1 of that 2.

Day check: `new Date().getUTCDay()` = 6 (Saturday) -> not the Monday native-day trigger. Target was decided purely by the §0 unfilled-PAGE_TYPES-first / random-fallback script: unfilled = `[]` -> random draw over `['dash','landing','native']` -> **native**.

Round number: max existing `auto-native-r*` + 1 = **r83**.

Subagent availability (§0-0): `Agent` tool confirmed available before starting — round proceeds (not self-judged).

reassign-queue.md: 0 native items pending (checked full "대기 중" section — only dash/landing numbered entries present). No reassignment this round.

## Targets (3 fresh domains, dedup-checked against 25 existing non-evolve screens + 64 unique native-evolve archetypes r23-r82, full archive grepped)

- **a — ShopPauseSchedulerScreen** ("Pause Your Shop"): seller vacation-mode/shop-pause scheduler, immediate-vs-future-dated pause via start-mode chips + a 21-day dual-tap calendar grid, always-visible buyer-facing listing preview. Band form assigned: destructive Cancel/Confirm row (triggered when effective start = today) / inline non-fixed announcement for future schedules.
- **b — TransitDamageClaimScreen** ("Report transit damage"): buyer damage-claim INTAKE wizard (non-linear 4-slot photo checklist -> category + description -> review), ending in a claim reference. Band form assigned: blocked-workflow state machine ("dock").
- **c — CustomsDocumentStatusScreen** ("Customs Paperwork"): seller customs-document checklist (commercial invoice / certificate of origin / HS code / conditional battery disclosure / packing list), per-row missing/uploaded/verified status, multi-select batch download/resend. Band form assigned: selection-count-derived contextual bar.

Macro-skeletons and interaction vocabularies deliberately assigned distinct (vertical settings-form+grid / multi-step wizard / FlatList+selection-bar) per Q7/Q21 curation-criteria precedent, to avoid a 2-of-3 bucket collision.

Open-delta directives (12 items distilled from the tail of `native-deltas-provisional.jsonl`, the last ~12 entries not yet folded into `GENERATION.md`) were given to all three designers verbatim as binding directives, not background reading — covering: fake-virtualization FlatList, flex:1-parent FlatList sizing, the height:0/undefined collapse bug, opacity-on-row-with-text contrast bug, `accentBg` flood misuse, nested `onLayout` offset accumulation, capacity-guard write-back, UI-state-vs-data-truth, per-row timeout-clear race, preset-collision checking, full-archive-grep-with-broad-terms, and (for c specifically) not overwriting native list ARIA/role semantics.

## §2 GENERATE

3 independent blind general-purpose designer subagents, each given the fully assembled brief (`native/GENERATION.md` full text + `native/src/tokens.ts` full text + UX-guidelines Native/Mobile + both-platform rows + the 12 open-delta directives above + repo conventions) directly in the prompt body — no designer was given a bare path to go read. Each designer was instructed not to touch `native/screens.ts`/`native/screens.json` (orchestrator registers centrally to avoid 3-way edit races) and not to run Bash/tsc/gate.

Designer self-reported "브리프에 없던 것" sections were written to `candidates/{a,b,c}.md` (not read by any judge — blind).

## §2 freeze + hash

Freeze hash (`cat r83/*/*.tsx r83/*/*.ts | shasum`): `344871873709e1d9d13ae99af185d22c89cada2d` — confirmed identical before and after the gate run (no mid-judgment drift).

## §3 HARD GATE

`PW_CHROMIUM_PATH=/opt/pw-browsers/chromium PW_NO_SANDBOX=1 node scripts/gate.mjs --target native --screens evolve-r83-a evolve-r83-b evolve-r83-c`

**12/12 clean on the first attempt** (3 candidates x {tsc, export, render, iframe}). No 1-fix loop invoked. `violations: []`. (9 non-fatal `cdp.expo.dev` telemetry connections were blocked by this environment's network policy during `expo export` — does not affect `pass:true`.) Full table in `SCORES.md`.

## §4 JUDGE PANEL

Screenshots: `capture-shots` equivalent via `scripts/shot-native.mjs` per candidate at 390x844 and 768x844 (native's 2-width convention — no scroll-depth axis on native, per skill §4). All 6 frames visually spot-checked by the orchestrator before dispatch — none blank, all show the expected default/idle UI state.

3 independent blind general-purpose judge subagents (lens1=DNA/profile compliance, lens2=commercial mobile-app completeness, lens3=screen-type/structural differentiation), each given full source of all 3 candidates + both frames per candidate, blind to `candidates/*.md`, `SCORES.md`, and each other.

**TALLY: lens1=c, lens2=c, lens3=a — 2:1 majority, WINNER = c (CustomsDocumentStatusScreen).**

- **Lens1 (DNA compliance)**: ranked c > b > a. All three passed the hard DNA checklist cleanly (zero hex, zero Math.random/Date.now/bare-new-Date, zero Korean/emoji, `accentBg` never flooded, none of the 6 known-bad patterns reproduced). Differentiators were band-form execution quality and live-region discipline; c scored cleanest on live-region discipline (exactly one container-polite + one alert-sentence at all times) and explicit avoidance comments for the directive list.
- **Lens2 (commercial completeness)**: ranked c > b > a. **Found a confirmed reachable logic bug in a** (not a gate violation, a judge-panel finding): re-tapping an already-selected start-mode chip while `phase==="confirming"` nulls `resumeIndex` without resetting `phase`; neither the Confirm button nor `handleConfirmPause` re-validates the precondition at commit time, so Confirm still pauses the whole shop with no resume date ever committed — a real app could not ship this. b's gap: no in-flight/loading state on "File claim" (synchronous, no simulated latency/failure path) — completeness gap, not a logic bug. c: strongest on this lens — explicit in-flight lockout during batch actions, mixed-eligibility batch handling with truthful narrowing result copy, conditionally-required item handled correctly, disabled buttons carry explanatory hints. One minor nit: `traceText` uses accent color for informational (non-CTA) metadata — cosmetic, not functional.
- **Lens3 (differentiation, dissenting)**: ranked a > c > b. Did real archive comparisons: confirmed **a** is a genuine structural departure from its nearest analog `r39/b/VacationModeScreen` (toggle+cycling-preset+dirty-band vs a's chip+grid+destructive-confirm — disjoint style-key surfaces, no shared code). Flagged **b** as a near-1:1 architecture-skeleton match to `r70/a/WarrantyClaimSubmissionScreen` (same `StepId`/`STEP_ORDER`/`Blocker`/`SectionItem`/`FlatList`-ref/`blocker`-memo/`goToFirstIncompleteStep`≈`focusNextUnresolved`/`frozenSummary`≈`filedSnapshot` shape, only nouns changed — band→dock, submitted→filed) despite genuinely new photo-checklist/category content. Flagged **c**'s `ROW_HINT` ("Adds or removes this document from your current batch selection.") as a near-verbatim copy of `r80/c`'s `SELECT_HINT` ("...this offer...") and its eligibility-narrowing batch-action device as 3-rounds-deep precedent (`r33/b` -> `r80/c`/`r82/c` -> c) — c's actual novelty is the document-status-per-row + conditional-requirement domain content, narrower than its own header comment claims. Cross-candidate check: a is a pure ScrollView form, structurally distinct from b/c; b and c both use the sanctioned "FlatList + fixed band + one live region" macro-skeleton (expected, not itself disqualifying per GENERATION.md) — the disqualifying layer lens3 found is code-idiom-level copying (b vs r70/a specifically, c vs r80/c specifically), not macro-visual convergence.

**Why the majority stands**: lens3's findings are differentiation-axis concerns (code-surface idiom reuse), not confirmed DNA/hard-rule violations — lens1 (DNA compliance, the lens whose job is exactly to catch brief/profile violations) found **zero** disqualifying violations on c. Per [[curation-criteria]] precedent ("렌즈 불일치는 브리프 문구의 반증이 아니다", Q32/Q46 — a minority lens's dissent is the judging system working as designed, 2:1 is the modal outcome historically, not evidence any lens is wrong) and the dash-r87/auto-landing-r80 precedent that a judge-lens-caught defect on a *losing* candidate (here: lens2's logic-bug finding on **a**, not the winner) does not make that candidate reassign-queue-eligible (reassign-queue is for hard-gate rule-violation dropouts specifically, not judge-panel competitive losses) — **no reassign-queue entry for a**.

## §3-1 Post-judgment fix check

**Not invoked.** No lens found a confirmed hard rule/DNA violation *on the winner* (c). Lens2's nit on c (accent color used for informational metadata) and lens3's differentiation concerns on c (hint-copy near-duplication, reused eligibility-narrowing device) are judgment/competitive-axis findings, not rule violations eligible for §3-1's narrow post-judgment-fix allowance — they are carried forward as delta/observation material instead (see below), not as code changes to the frozen, already-judged winner.

## §5 LEARN

One L1 delta appended to `native-deltas-provisional.jsonl` (from lens2's finding on **a**, the most novel/general reusable pattern not already covered by the round's 12 input directives): a destructive-confirm phase must lock every upstream control feeding its own precondition, or an ordinary re-tap can invalidate the precondition while the phase stays "confirming" and Confirm commits anyway. Judge votes recorded: `{lens1:'c', lens2:'c', lens3:'a'}`.

(Lens3's two differentiation-layer findings — hint-copy near-duplication pattern and the eligibility-narrowing-device lineage — are valuable but are observations about *dedup-grep thoroughness needing to include literal hint-copy/devicey-level string comparison, not just domain/mechanism-level comparison*, which doesn't cleanly fit the native-deltas schema (design defect format) without forcing it; not appended this round to avoid diluting the "one delta, the most reusable one" discipline. Worth a questions-queue entry if it recurs.)

## §6 Refinement gate

Full `native-deltas-provisional.jsonl` reviewed (116 entries post-append). No conflicting-pair delta found against this round's new entry. No delta in this round's batch claims reproduction of a prior entry's mechanism ("같은 결함이다" language absent), so no L1->L2 promotion triggered by this round. No cross-target conflict (nothing here touches dash/landing canon). No new questions-queue entry forced by this round's findings (lens disagreement here is the expected 2:1 modal pattern per curation-criteria precedent, not a novel conflict needing a question).

## §7 Invariants confirmed

- Canon unchanged: `dash-brief-v3.md`, `design-principles.md`, `page-brief-core.md`, `native/GENERATION.md`, `native/src/tokens.ts` — not modified this round (only `native/screens.ts` + `native/screens.json` were edited, which are registration/index files, not canon/brief documents).
- `/dash` gallery and `/v1-v5` untouched.
- `native-deltas-provisional.jsonl` append-only (1 new line).
- No commit to `main` — `evolve/dash` only.
- No-winner was permitted but not needed — clean 2:1 majority.
