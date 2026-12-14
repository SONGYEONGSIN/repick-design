# auto-native-r71 — DECISION

## 0. Round budget + target determination

- Scheduled session (`repick-dash-evolve-nightly`, 2026-12-14) requested 2 consecutive `/dash-evolve` rounds (§0-7, full skill, twice). `node scripts/round-budget.mjs --explain "2"` returned **N=1** (0 unfilled `PAGE_TYPES` — `works.ts` has all 18 types filled) — per skill §0-0-1, a caller-requested N≥2 that the script reduces to 1 means *this call* only runs one round, logged here as required. Per this session's established precedent (prior scheduled-session ledger notes, e.g. `auto-dash-r73`/`auto-native-r69`, `auto-dash-r74`/`auto-native-r70`), "2 consecutive rounds" for this kind of session means running the full §0-7 skill twice **sequentially**, each as its own independent N=1 pass — not passing N=2 into one invocation. This is **round 1 of 2**.
- UTC day-of-week check: `new Date().getUTCDay()` → 1 (Monday), 2026-12-14. Per skill §0: "N이 2 이상인 실행에서 월요일이면 첫 라운드의 타깃을 무조건 native로... N=1이면 그날은 native 한 라운드만 돈다." → **target forced to `native`** for this round (fixed weekly native cadence), overriding the unfilled-queue/random-fallback draw (which would otherwise have landed on `dash` — verified: unfilled PAGE_TYPES is empty, so the fallback script drew `dash` from the `{dash,landing,native}` random, but the Monday native-cadence rule takes priority and is checked first per skill ordering).
- `reassign-queue.md` "대기 중" checked for a `target: native` entry — **none found**. All 3 candidates are free exploration this round.
- Round number: `vault/30-ledger/auto-ledger.jsonl` max `auto-native-r*` is r70 → this round is **r71**.

## 1. RETRIEVE

Read in full: `native/GENERATION.md`, `native/src/tokens.ts`, `vault/00-principles/curation-criteria.md`, the Native/Mobile section of `vault/20-catalog/ux-guidelines.catalog.md`, the last 3 native ledger entries (r68/r69/r70), the last ~8 `native-deltas-provisional.jsonl` entries, and the open `questions-queue.md` items tagged `target: native` (Q81, Q84, Q85, Q87 — all directly relevant to this round, see §4 below). No native item was pending in `reassign-queue.md`.

Domain assignment (orchestrator GENERATE stage): dumped the full `native/screens.json` (163 entries) and grepped for keyword overlaps before assigning. **This check was too shallow** — see §4/§6, this is the round's main finding.

- **a** — "Make a Payment Plan": buyer installment/split-pay plan picker for a single checkout item, blocked-workflow state-machine band (pick a plan + acknowledge terms before confirm).
- **b** — "Early Access Program" / "AI-assisted listing descriptions": seller opt-in to an experimental beta feature, bandless form (single direct reversible action, no blocked workflow).
- **c** — "Merge Duplicate Accounts": seller merges an old duplicate account into their current one, destructive-confirmation form (band becomes Cancel/Confirm, irreversible).

Each of the three was given the full assembled brief text directly (RN idioms, tokens.ts contents, DNA/band-form rules including the literal banned StyleSheet-key list from Q84, accessibility rules, determinism, Native/Mobile catalog table, English-only copy requirement) rather than pointers to read themselves — per this skill's GENERATE-stage lesson (§2, `auto-landing-r11` budget-blowup precedent).

## 2. GENERATE

Three independent blind general-purpose Agent-tool subagents dispatched directly by this session (no custom `designer`/`comparator` agent types were registered in this container this run — used `general-purpose` for all three, explicitly instructed not to use Bash for `tsc`/gate/validate and not to touch shared registration files). None read each other's files; none read the others' `candidates/*.md`. All three completed and reported real, working interaction logic (no decorative/dead controls found by either judge lens that checked).

Freeze hash (`cat native/src/evolve/r71/*/*.tsx native/src/evolve/r71/*/*.ts | shasum`) at gate time: `573f2a4ad9ef31564cc3875b5ee3f1dcdc92b351` — unchanged after gating (re-verified), confirming gate/screenshots/judges all saw the same bytes.

Registered post-hoc (to avoid the shared-file race documented in prior rounds, e.g. `auto-native-r69`'s note) in `native/src/screens.ts` + `native/screens.json`: `evolve-r71-a` → "Make a Payment Plan", `evolve-r71-b` → "AI-assisted listing descriptions", `evolve-r71-c` → "Merge duplicate accounts".

## 3. HARD GATE

`node scripts/gate.mjs --target native --screens evolve-r71-a evolve-r71-b evolve-r71-c` — **12/12 pass on first attempt**, `violations: []`. No 1-fix loop needed for any candidate (tsc/export/render/iframe all clean for a/b/c).

## 4. JUDGE PANEL

Screenshots: Expo-web export + serve + Playwright at 390px/768px per candidate (6 frames total, native convention — no scroll-point captures, that's web-only). All 6 visually verified non-blank by the orchestrator before dispatching judges.

3 independent blind general-purpose Agent-tool subagents dispatched (lens1 = DNA/brief compliance, lens2 = commercial mobile-app completeness, lens3 = screen-type differentiation/anti-duplication). None read the `candidates/*.md` concept notes (kept blind to designer rationale/order).

**Lens1 ranking: c > a > b.** Key findings: all three clean on hard-gate basics (tokens-only colors, determinism, no Korean/emoji, single live region with permanently-mounted alert text in a/c). c most precisely matched the destructive-confirmation doctrine (fully non-conditional alert-Text mounting, snapshot-before-clear receipt, accurate hints throughout, defensive hand-rolled currency formatting citing Hermes/Intl portability — see new LEARN delta below). a was a close 2nd (equally precise blocked-workflow execution, correct `radio`/`checkbox` accessibility roles, accurate hints) but used `.toLocaleString` instead of a hand-rolled formatter. b's decisive flaw: the enroll/leave toggle is accessibility-asymmetric — "leave" transitions to a plain `Text` with no `accessibilityRole="alert"`, while "join" does get the alert role, meaning the *reverse* state transition goes accessibility-silent (GENERATION.md §4 requires both directions to announce, not just one).

**Lens2 ranking: a > b > c.** All three arithmetically/internally self-consistent, no decorative/dead controls anywhere (every handler hand-traced). a ranked highest on richness/defensiveness of its state machine and snapshot-freeze pattern (though its 3 fee tiers all divide evenly, so the remainder-absorption code path, while correct, is never visibly exercised — a data-design gap, not a bug). c ranked last specifically for a large unaddressed dead-space region at 768px (roughly a third of the canvas, because the screen has only 2 duplicate-account rows and no responsive/breakpoint handling) — noted as a flaw shared by all three candidates (none do real width-based layout adaptation) but most visibly consequential for c.

**Lens3 ranking: b > c > a (DISQUALIFIED).** This is the round's central finding. Candidate **a is a confirmed domain-level duplicate of an existing catalog screen, `native/src/evolve/r42/c/SplitPayPlanSelectorScreen.tsx`** ("Choose How You'll Pay", registered in `screens.json` 29 rounds earlier) — both are buyer-facing installment/split-pay plan pickers for a single checkout item: item-summary card (title/seller/price), 2-3 fixed radio-card plan options with cadence/per-installment amount/fee/total, a confirm action, band-driven confirmation. The orchestrator independently re-verified this by reading `r42/c/SplitPayPlanSelectorScreen.tsx` and `data.ts` directly (see quoted excerpt below) — the overlap is real and substantive, not a shallow title-match artifact. Per this repo's established doctrine (`curation-criteria.md` Q78/Q81, `questions-queue.md` Q87), **domain-level reuse is an independent disqualifying axis regardless of mechanism/code-surface novelty** — a's blocked-workflow-state-machine mechanism genuinely differs from r42/c's simpler selection-derived band, but that does not rescue the domain overlap. b and c both cleared all three duplication layers (domain-concept, code-surface literal-identifier reuse, sub-block reuse) with grep evidence shown in the full judge report; lens3 explicitly confirmed c's shared `bandButton*`/`rowTopLine` key-family reuse is established repo-wide "band vocabulary" convention (14+ files already use it), not a one-off literal copy, so it does not count as a collision per the brief's own carve-out.

From `r42/c/SplitPayPlanSelectorScreen.tsx`'s own header comment (quoted verbatim, confirming it is indeed the same financing-schedule domain a was independently assigned):
> "Buyer-facing payment-TIMING picker shown before checkout on a single item purchase: pay the full price today, or split it into 4 biweekly or 12 monthly installments. This is strictly about WHEN money leaves the buyer's account..."

**Orchestrator's own domain-check failure**: before assigning a's domain, this session grepped `native/screens.json` only for the literal strings "install", "beta", "merge" (the keywords in the 3 planned candidate *names*) and got zero hits — it never grepped for "pay"/"plan"/"financing"/"installment", the actual domain-concept vocabulary, despite having the full 163-title dump in context and "Choose How You'll Pay" (`evolve-r42-c`) being plainly visible in it. This is the **same root-cause failure Q87 already flagged** (`auto-native-r70`: "오케스트레이터의 GENERATE 배정 단계 자체가 최근 라운드만 보고 전체 아카이브를 안 본 것이 이 문제의 근원인가") — except this round shows the gap isn't only "checked recent rounds only," it's "checked too few/too literal keywords even when the full archive was in hand." Not filing as a new question (Q87 already covers "orchestrator assignment-stage dedup is insufficient" at the right level of generality) — recorded here as a second, slightly different-angled reproduction, strengthening the case for Q87's eventual resolution (likely: the orchestrator should read a few of the nearest-sounding existing titles in full before assigning a domain, not just grep the title list for its own planned keywords).

## 4-1. Winner determination (complete 3-way tie + 1 disqualification)

Raw 1st-place votes: lens1→c, lens2→a, lens3→b — a **complete 3-way tie** (each candidate got exactly one 1st-place vote), with **a additionally confirmed-disqualified** by lens3.

This exact combination (complete tie + one tied candidate independently disqualified) is not mechanically covered by the existing tie-break rule as written (`curation-criteria.md` "주간 반증 판정 기준 ②": on a complete tie, default to lens1's pick *unless* lens3 ranked that pick last) — that rule was designed to arbitrate among three otherwise-legitimate contenders, not to patch a hole left by a disqualification. `questions-queue.md` Q81 asks essentially this question (whether confirmed severe duplication should override an independent 1st-place vote) and is explicitly still open/unanswered pending human judgment — this round does not resolve Q81, but provides a fresh worked data point for it, noted here rather than filed as a new question.

Resolution applied this round (orchestrator judgment call, not a Q81 answer): since each lens rendered a **complete** ranking (not just a 1st-place vote), a's votes are not simply discarded — each lens's preference is recomputed over the two *eligible* candidates only, since their full ranking already implies an eligible-only order:
- lens1 full order c > a > b → eligible-only: **c > b**
- lens2 full order a > b > c → eligible-only: **b > c**
- lens3 full order b > c > a(disqualified) → eligible-only: **b > c**

Recomputed majority: **b wins 2-1** (lens2, lens3 both prefer b over c once a is removed; only lens1 prefers c over b). This is a genuine majority, not a tie requiring the brief-lens-default mechanism at all.

**WINNER: b — "AI-assisted listing descriptions" (SellerBetaProgramOptInScreen).**

Candidate a is dropped (confirmed domain-duplicate — not reassign-queue eligible, since reassign-queue is scoped to rule-violation drops with a salvageable form; here the *form itself* is the problem, there's nothing to reassign). Its registration in `screens.ts`/`screens.json` is left in place per this repo's standing convention that all generated candidates (winner and non-winners alike) stay in the dev/gate registry regardless of outcome — promotion/removal from the production catalog is a `/dash-falsify` decision, not a per-round one.

## 5. LEARN

One L1 delta appended to `native-deltas-provisional.jsonl` (round `auto-native-r71`, variant `c`): prefer a hand-rolled digit-grouping currency formatter over `.toLocaleString("en-US")` for cross-Hermes-version determinism/portability, extending GENERATION.md §5's determinism doctrine from random/Date sources to formatting-engine dependence. `confidence: low` (single-instance, soft finding, not independently re-verified by the orchestrator against actual Hermes version history — flagging it as worth future reproduction, not asserting it as settled).

## 6. Refinement gate

Checked the new delta against existing `native-deltas-provisional.jsonl` entries — no conflicting pairs, no reproduction yet (single instance), so no L1→L2 promotion this round. No new `questions-queue.md` entry filed — this round's two notable findings (orchestrator domain-check gap; tie+disqualification winner-determination methodology) both land on **already-open** questions (Q87 and Q81 respectively) at the right level of generality; filing near-duplicates would violate the "동일 유형 중복 금지" rule. Both are cross-referenced above instead.

## 7. Canon / invariants

`vault/00-principles/dash-brief-v3.md`, `vault/00-principles/design-principles.md`, `native/GENERATION.md`, `native/src/tokens.ts`, `/dash` gallery, `/v1-v5` — **all unchanged**. `native-deltas-provisional.jsonl` — append-only (1 new entry). `reassign-queue.md` — unchanged (no eligible drop this round). `questions-queue.md` — unchanged (no new entry, see §6). `native/src/screens.ts` + `native/screens.json` — edited (3 new registrations, evolve/dash only). No commits to `main` — all work on `evolve/dash`, including interim WIP checkpoint commits per this repo's stop-hook convention.

This is round 1 of this scheduled session's 2 requested sequential rounds. Round 2 (target TBD — unfilled-queue still 0, native already generated this execution, so the random fallback excludes `native` and draws between `{dash, landing}`) follows as a separate round in this same session, reading this round's appended delta and the native-cadence-already-satisfied state.
