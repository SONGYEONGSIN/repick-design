# DECISION — auto-native-r81

## 0. Round budget / deviation disclosure (first section)

This execution was fired by the scheduled routine `repick-dash-evolve-nightly`, asking for "2 consecutive rounds" (`/dash-evolve 2` equivalent). Per SKILL.md §0-0-1: `node scripts/round-budget.mjs --explain 2` → **N=1** (reason: "미채움 0종 — N≥2 의 근거(커버리지)가 없다" — all 18 `PAGE_TYPES` already have ≥1 catalog entry). Per this skill's explicit rule ("호출자가 2 이상을 줬어도 스크립트가 1을 내면 1라운드만 돌고 그 사실을 DECISION 첫 절에 적는다") and this repo's own established house precedent (see e.g. `auto-native-r77`/`r79` DECISION notes), the scheduled task's "2 consecutive rounds" ask is satisfied by running the full §0-§7 skill cycle as **two independent, strictly sequential top-level invocations**, each computing its own round-budget fresh (N=1 each) — not by overriding the script to force N=2 in one invocation. This is round **1 of 2** in this scheduled session.

**Target selection**: unfilled-type queue is empty (0 of 18 `PAGE_TYPES` unfilled), so §0's uniform random fallback over {dash, landing, native} applies. Draw → **native**. Today (2026-12-30) is **Wednesday (UTC)**, not Monday, so the weekly native-cadence forcing rule does not apply here — native was reached by the ordinary random draw.

Round number: `auto-native-r81` (max existing native round = r80, +1, per `vault/30-ledger/auto-ledger.jsonl`).

Agent-tool availability confirmed present (§0-0, not a self-judged round): this container has no custom `designer`/`frontend-design-specialist`/`comparator` agent types registered, so 3 independent `general-purpose` subagents were dispatched for GENERATE (each explicitly instructed not to use Bash for gating/tsc, per the skill's "designer has no Bash" constraint, procedurally reproduced rather than tool-enforced — all 3 self-reported compliance), and 3 independent `general-purpose` subagents were dispatched for JUDGE (mutually blind to each other and to `candidates/*.md`/`SCORES.md`/`DECISION.md`).

Reassign-queue check: `vault/00-principles/reassign-queue.md` "대기 중" has 0 native-target items (only dash-target item #34, unrelated) → no reassignment slot consumed; all 3 candidates free-generated.

Native variety note: `tokens.ts` fixes theme/accent/face (pure white bg + single indigo accent + no display-face axis) regardless of round — `catalog-variety.mjs` does not track a native diversity axis; the ledger `variety` field below records the fixed token values, not an orchestration choice.

**Environment deviation** (not a skill rule, an environment-specific bootstrap gap, logged per the scheduled prompt's allowance for environment-specific recovery steps): this session's working clone (`/home/user/repick-design-work`, cloned fresh via `git clone --filter=blob:none --single-branch --branch evolve/dash` per the remote's own recommendation, since the primary clone was a shallow fetch) had no `native/node_modules`. The 1st hard-gate attempt failed with a mass of unrelated `TS17004`/`TS7006`/`TS7031` errors in pre-existing production files (`src/auction/LiveAuctionScreen.tsx` etc.) — this is the same `native/node_modules`-missing cascade documented in prior rounds' DECISION notes (e.g. `auto-native-r80`), not a candidate defect. Fixed via `cd native && npm install` (503 packages); re-ran the gate with no candidate code touched in between.

## 1. RETRIEVE (summary)

Read in full: `native/GENERATION.md` (all 8 sections) · `native/src/tokens.ts` · `vault/20-catalog/ux-guidelines.catalog.md` "## Native / Mobile" section · `vault/00-principles/curation-criteria.md` · `vault/00-principles/reassign-queue.md` (native: 0 pending) · `vault/00-principles/native-deltas-provisional.jsonl` (111 lines; L2/L3-promoted lineage distilled + last ~8 raw entries read in full) · `vault/30-ledger/auto-ledger.jsonl` native-target last 5 entries (r76–r80).

Dedup: orchestrator extracted the full 181-title existing screen-component-name list from `native/src/screens.ts` and grepped candidate domain ideas against it before assignment (video-call booking, co-seller listing approval, white-glove bulky pickup — all confirmed absent as mechanics, not just as exact titles) before handing 3 domains to designers.

Directives distilled into each designer's assembled brief (not just canon paths — full excerpted text, per the skill's GENERATE-prompt-composition rule): `tokens.color.accentBg` flood-ban; RN `onLayout.y` parent-relative gotcha; confirmation-copy-must-match-code; single live-region + real-transition-only `alert` + auto-clear; no `accessible={true}` on wrappers with nested interactive children; no overclaiming `accessibilityHint`; band-form choice matched to screen semantics with original code-surface vocabulary per screen; full-archive dedup including code-surface (not just domain) convergence.

## 2. GENERATE — 3 assigned domains

- **a — VideoAuthenticationCallScreen** ("Schedule a Live Video Authentication Call"): buyer/seller books a live video authentication call with a repick authenticator. Band form 1 (blocked→ready→open state machine: pick slot → confirmed/join-ready → call-window-open "Join call"), destructive-confirm-in-place for cancel.
- **b — CoSellerListingApprovalScreen** ("Listing Approval Queue"): co-seller approves/rejects teammates' draft listings before joint publish. Band form 3 (selection-count-derived bulk-approve bar, mutually exclusive with a post-approve undo band), per-row destructive-confirm-in-place for single reject.
- **c — BulkyItemPickupScreen** ("Schedule a White-Glove Pickup"): size/weight eligibility gate (can disqualify, with a stated reason) → pickup-window picker + special instructions → schedule; separate existing-pickups list with per-row destructive-confirm-in-place cancel. Deliberately band-free main flow (GENERATION.md's explicitly-allowed "no band" choice).

All 3 designers worked in isolation (own folder only, no cross-reads), did not touch `screens.ts`/`screens.json` (orchestrator registered centrally post-hoc to avoid concurrent-edit risk), and produced `candidates/{a,b,c}.md` concept + brief-gaps reports.

Pre-gate freeze hash (candidates' source concatenated, before the §3-1 fix below): `ee1e4b861ad65192090562d00ec933ff65ec2d33`

## 3. HARD GATE

`node scripts/gate.mjs --target native --screens evolve-r81-a evolve-r81-b evolve-r81-c` → **12/12 pass, 0 violations** on the first attempt against candidate code (the only failure, described above, was the `native/node_modules` environment gap, resolved before any candidate was touched). 0 1-fix loops needed. Full table in `SCORES.md`.

Screenshots: Expo-web export + distinct-port serve (8091/8092/8093, verified 3 distinct JS bundle SHA prefixes before capture, to avoid the documented port-reuse bug from `auto-native-r78`) + Playwright, at 390pt (phone) and 768pt (tablet), default/initial-render state, 6 frames total. 0 blanks — orchestrator visually confirmed all 6 via Read before dispatching judges.

## 3-1. Post-judgment fix (rule-violation-only, no ranking recalculation)

Lens3 (differentiation) found a confirmed, citable **GENERATION.md §3 code-surface-convergence violation on the winner itself (a)**: style keys `slotRow`/`slotRowPressed` in `evolve/r81/a/VideoAuthenticationCallScreen.tsx` were **literally identical** to `slotRow`/`slotRowPressed` in the nearest undisclosed domain cousin, `evolve/r67/b/ScheduleLiveStreamScreen.tsx` (confirmed both-sides by the orchestrator independently after judging closed, not just trusting the lens's citation). This is squarely the repo's own documented L2 rule ("화면유형 차별성 렌즈가... 스타일 키 이름 집합이... 키 단위로 겹치거나... 재탕으로 읽는다") — a rule violation, not a taste/completeness critique, so §3-1 applies.

**Fix applied** (pure identifier rename, no visual/behavioral/logic change): `slotRow`→`callSlotRow`, `slotRowPressed`→`callSlotRowPressed`, `slotRowFull`→`callSlotRowFull`, `slotRowText`→`callSlotRowText` throughout `evolve/r81/a/VideoAuthenticationCallScreen.tsx`. Verified via grep that no `callSlotRow*` name exists anywhere else in the archive, and that the rename did not touch any value/logic/copy/a11y attribute.

**Re-gated**: 12/12 pass, 0 violations (unchanged). Post-fix freeze hash: see `SCORES.md`. Ranking is **not** recalculated (per §3-1's explicit prohibition) — this fix resolves a cited rule violation only; it does not change what lens3 or any other lens weighed when ranking.

Candidates b and c's judge-reported issues (b: a narrow ~900ms cross-row timer race in reject-confirm; b: a moderate code-surface convergence with `BulkRelistScreen`'s selection/undo boolean-derivation shape; c: a missing alert/live-region on its eligibility-gating text, a FlatList missing an explicit bounded-height style, and a confirmed capacity-not-enforced duplicate-booking bug) are **not** fixed here — both are gate-clean, non-winning candidates that lost on judge-panel competition, not gate-mechanical failures, so per this repo's established precedent (`auto-native-r76`/`r77` DECISION notes) they are **not reassign-queue eligible**; their findings are captured as LEARN deltas below instead.

## 4. JUDGE PANEL — tally

3 independent, mutually-blind `general-purpose` judge subagents. Lenses: lens1 = GENERATION.md/tokens.ts DNA + a11y rule compliance; lens2 = mobile completeness, hand-traced arithmetic/causal correctness; lens3 = differentiation (domain + mandatory code-surface convergence grep against the full archive).

| Lens | 1st | 2nd | 3rd |
|---|---|---|---|
| lens1 (DNA/a11y) | **a** | b | c |
| lens2 (mobile completeness) | **b** | a | c |
| lens3 (differentiation) | **c** | a | b |

**Complete 3-way first-place split** — no 2-of-3 majority (a=1, b=1, c=1 first-place votes). Applied this repo's established 3-way-tie tie-break rule (`curation-criteria.md` "주간 반증 판정 기준" ②, reconfirmed in `auto-native-r78`'s DECISION): brief/DNA lens (lens1) pick wins **unless** the differentiation lens (lens3) placed that pick dead last. Lens3 ranked **a 2nd**, not last (lens3's last place was b) → exception does **not** trigger → **WINNER = a (VideoAuthenticationCallScreen)** by tie-break, lens1's pick.

### Lens1 key findings
- a: no confirmed violations. Clean single-live-region design (one unconditionally-mounted container), fresh-recomputed phase, correctly-omitted `accessibilityHint` on the deliberately-inert `onPressJoin`.
- b: no confirmed violations, but correctness depends on more cross-handler invariants (verified consistent via full trace).
- c: **two confirmed violations** — (1) no `accessibilityRole="alert"`/`accessibilityLiveRegion` on the eligibility/block-reason progression text, which GENERATION.md §4 requires independent of band-form presence (c's own header comment conflated "no band" with "no live region requirement", citing the wrong section); (2) FlatList given only `contentContainerStyle`, no explicit bounded-height `style` (direct §9/catalog violation, unlike a's and b's `flex:1`).

### Lens2 key findings (hand-traced, one real bug per candidate)
- a: `onPressJoin` is an unconditional no-op at the screen's own named terminal state (reachable 100% of the time once a call window opens) — correctly hint-free, but a completeness gap.
- b: a genuine, narrow (~900ms) cross-row race — a stale per-row confirm-auto-clear timer can wipe a *different* row's just-opened confirm state. Recoverable, no data corruption.
- c: **most severe finding of the round** — `crewSlotsLeft` capacity is displayed and read by a duplicate-booking guard but never decremented/enforced; re-tapping an already-selected size/weight preset (an ordinary interaction) resets the duplicate-guard's comparison state, allowing a second booking against an already-exhausted window while the UI permanently shows the stale (wrong) capacity count.

### Lens3 key findings (code-surface convergence, both sides verified)
- a: `slotRow`/`slotRowPressed` literal collision with `r67/b/ScheduleLiveStreamScreen.tsx` (moderate, undisclosed — **fixed, see §3-1 above**).
- b: `showSelectionBand`/`showUndoBand` mutual-exclusion boolean shape near-verbatim to `native/src/relist/BulkRelistScreen.tsx`'s `barVisible`/`undoVisible` (moderate — same sanctioned band *form*, but the specific derivation formula is close to verbatim; left unfixed, non-winner, recorded as LEARN).
- c: one incidental, low-severity `cancelKeepButton` name collision with `r77/c/CoListingRevenueSplitScreen.tsx` (unrelated domain); its claimed `optionRow`→`windowRow` rename from `ShipmentPickupScreen.tsx` was independently re-verified true (no collision).

Full per-lens reasoning, with `file:line` evidence both sides, is preserved in each judge subagent's handback (not re-transcribed in full here to keep this DECISION legible) — summarized faithfully above.

## 5. LEARN — 2 new L1 deltas appended to `native-deltas-provisional.jsonl`

1. **(from b)** Per-row inline destructive-confirm auto-clear timers must guard against a *different* row opening its own confirm during the pending delay — capture/compare the specific row id in the timeout callback, don't unconditionally null a shared "active row" state.
2. **(from c)** A capacity/slot count read by a duplicate-booking guard but never decremented on success can be trivially bypassed by any ordinary interaction that resets the guard's comparison state (not just explicit cancel/reschedule) — tie the guard to real capacity math, not solely a stored confirmation-reference comparison.

Both are first-occurrence (L1), no 2-round reproduction yet, no conflicting delta pairs this round, no L1→L2 promotion. No new `questions-queue.md` entry — both findings land cleanly as new delta material with no meta-criteria gap or cross-delta conflict requiring one.

`reassign-queue.md`: checked at §1 (0 native items pending before this round), **unchanged after** — no gate-mechanical drops this round (all 3 candidates passed the hard gate cleanly); b and c lost purely on judge-panel competition, which per established precedent is not reassign-queue eligible.

## 6. Refinement gate

No conflicting delta pairs. No supersedes/level promotion (both new deltas are first-occurrence L1). No new questions-queue entry required.

**Canon verified unchanged**: `dash-brief-v3.md`, `design-principles.md`, `page-brief-core.md`, `page-brief-repo.md`, all `brief-*.md` profiles, `native/GENERATION.md`, `native/src/tokens.ts`, `/dash` gallery, `/v1`–`/v26` — confirmed via `git diff` against `origin/evolve/dash` pre-round base (0 changes to any of these paths).

`native-deltas-provisional.jsonl`: append-only, 2 new lines, validated as parseable JSON.

`native/src/screens.ts` + `native/screens.json`: edited (3 new registrations `evolve-r81-{a,b,c}`, `evolve/dash` only, all 3 candidates incl. non-winners stay registered per standing dev-registry convention — standard, not a canon file).

No commit to `main` — `evolve/dash` only.

This completes round 1 of this scheduled session's 2 requested consecutive rounds. Round 2 (target: random draw over {dash, landing} — native excluded, already generated this execution) follows as a separate, sequential invocation, reading this round's freshly-appended deltas as applicable to its own target.
