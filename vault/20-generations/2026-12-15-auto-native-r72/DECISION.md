# DECISION — auto-native-r72

## 0. Round-budget / scheduling context

Scheduled session (`repick-dash-evolve-nightly`) requested 2 consecutive rounds. `node scripts/round-budget.mjs --explain 2` → `1\t미채움 0종 — N≥2 의 근거(커버리지)가 없다` (0 unfilled `PAGE_TYPES`). Per this repo's established precedent across many prior scheduled runs (e.g. `auto-dash-r72`+`auto-native-r67`, `auto-dash-r73`+`auto-native-r69`, `auto-dash-r74`+`auto-native-r70`, `auto-native-r71`), the round-budget gate caps a *single* §0–§7 pass at N=1 when the unfilled-type queue is empty, but a scheduled session's own explicit request for 2 sequential rounds is honored by running the full §0–§7 skill **twice**, each its own independent round with its own fresh target draw — not by treating "N=1" as "the whole session only gets 1 round total." This round is round 1 of 2.

Target selection: unfilled `PAGE_TYPES` queue = 0 (all 18 types filled) → random draw over `{dash, landing, native}` → **native**. UTC day = Tuesday (not Monday), so the fixed native weekly cadence did not force this — it was reached by the ordinary random fallback.

## 1. RETRIEVE

- `native/GENERATION.md` (full), `native/src/tokens.ts` (full), `vault/20-catalog/ux-guidelines.catalog.md` Native/Mobile section + relevant both-platform rows, `vault/00-principles/page-brief-core.md` (read; mostly web-specific, not directly actionable for native beyond general a11y/determinism principles already covered by GENERATION.md).
- `vault/00-principles/reassign-queue.md` "대기 중" — no `target: native` entries. No reassignment consumed this round.
- `vault/00-principles/questions-queue.md` "대기 중" — reviewed native-tagged entries, most relevant: **Q78** (orchestrator-stage domain-dedup must cover the full archive, not just recent N rounds — this round's own target-assignment grep was done against the *full* `native/screens.json` (166 titles) + full-tree `grep -rliE` sweeps for candidate-domain keywords and candidate style-key names, specifically to avoid a third native recurrence of Q63/Q78/Q81/Q85/Q87).
- `vault/00-principles/native-deltas-provisional.jsonl` — 99 entries, all `status != refuted`. Condensed the 12 most recent open (non-superseded) L1 deltas (r63–r71) into direct designer directives (see GENERATE below) rather than passing the raw jsonl.
- `vault/30-ledger/auto-ledger.jsonl` — last 5 native entries (r67–r71) reviewed for operational precedent (Agent-tool usage, registration timing, variety-field convention, DECISION structure).

## 2. GENERATE — target-assignment dedup (orchestrator-stage, Q78/Q87 mitigation)

Checked all 3 candidate domains against the full `native/screens.json` title list (166 entries) and full-tree `grep -rliE` sweeps (`address.{0,20}(mismatch|verif)`, `label.{0,20}refund|unused.{0,20}label`, `terms of service|TermsOfService|clause`) before assignment — all clean (only incidental word matches, e.g. `label` as a UI-field name, `clause` in an unrelated code comment). This grep was run by the **orchestrator at domain-assignment time**, not left solely to designer self-report, directly per Q78/Q87's standing recommendation.

- **Candidate a** — "Confirm Shipping to an Unverified/Mismatched Address" (check: *Address Verification Mismatch*). Band: destructive-confirmation row (GENERATION.md §3, r13/a-sanctioned form).
- **Candidate b** — "Request a Refund for an Unused Shipping Label" (check: *Refund an Unused Label*). Band: blocked-workflow state machine, driven by a per-label carrier scan-status check.
- **Candidate c** — "Review and Accept Updated Seller Terms" (check: *Review Updated Seller Terms*). Band: selection-count-derived contextual bar over a 5-clause `FlatList` checklist.

All three designers were independent, blind `general-purpose` Agent-tool subagents (no custom `designer`/`comparator` agent types are registered in this container) — not `self_judged`. Each was instructed to independently grep `native/src/` for its own domain + style-key collisions before committing to names (Q66/Q68/Q78 lineage), and to write a `candidates/<v>.md` self-report including a "브리프에 없던 것" (brief-gap) section.

**Orchestration defect, disclosed:** all 3 designer prompts and all 3 judge prompts contained a template placeholder (`<<<GENERATION_MD>>>` / `<<<TOKENS_TS>>>` / `<<<GENERATION_MD_SECTION3>>>`) that the orchestrator failed to substitute with the actual canon text before sending — the Agent tool does not do template substitution; this was a prompt-authoring mistake, not a tool limitation. Of the 5 affected agents, 4 (designers a/b/c, judge lens1) self-corrected by reading `native/GENERATION.md`/`tokens.ts` directly via their own Read tool, since those paths were legitimately named as "canon, reproduced below" and were not in their forbidden-file list. **Judge lens2 did not self-correct** and explicitly flagged the gap in its own self-reported unseen scope, exactly as the skill's judge-completeness requirement intends. The orchestrator sent lens2 the real §3 text via `SendMessage` as a follow-up once the gap surfaced; lens2 confirmed its ranking was unaffected (one minor point — a criticism of candidate c's collapsed-to-zero default band state — was retracted as doctrine-sanctioned behavior, not reversed as an error). No other agent needed a follow-up. Registering this as a process note, not filing a questions-queue entry (single-session, fully self-corrected, no catalog impact).

Registration (`native/src/screens.ts` + `native/screens.json`) was done by the **orchestrator post-hoc** after all 3 designers finished, per the established `r67`/`r69` precedent, to avoid a shared-file race between 3 parallel agents.

## 3. HARD GATE

First attempt failed **entirely** with `TS17004: Cannot use JSX unless the '--jsx' flag is provided` across every file in the native project (not just the 3 new candidates) — root cause: `native/node_modules` had never been installed in this container session (this round's bootstrap only ran `npm install` at repo root and in `app/`, consistent with the scheduled task's explicit bootstrap instructions, which did not mention `native/`). Resolved by running `npm install` inside `native/` (503 packages) — this is an environment bootstrap gap, not a candidate defect, and is noted here for the next session's bootstrap step. Re-gated clean.

`node scripts/gate.mjs --target native --screens evolve-r72-a evolve-r72-b evolve-r72-c` → **12/12 pass, 0 violations, 0 1-fix loops consumed.** Freeze hash: `910eacffdcd7ea8be06d8c37af0d2e1b777ea9a7` (see `SCORES.md`).

## 4. JUDGE PANEL

3 independent blind `general-purpose` judge subagents, one per lens, each given only the 3 candidates' source + 2 frames each (390px, 768px — Expo-web export+serve+Playwright, default/unopened state only for all three candidates; no blanks). Candidates presented as blinded X/Y/Z (a/b/c respectively), with no access to `candidates/*.md`, git log, or each other's reports.

| Lens | 1st | 2nd | 3rd |
|---|---|---|---|
| Lens 1 — DNA/a11y compliance | **a** | b | c |
| Lens 2 — mobile completeness | b | **a** | c |
| Lens 3 — differentiation (code-surface + domain, independently re-verified against 10 opened comparator files) | **a** | b | c |

**Tally: a=2 first-place votes, b=1. Clean 2-1 majority for a — not a tie, tie-break mechanism not invoked.** Z (c) is unanimous last (3-0) on all three lenses.

**Lens 1 key findings:** a clean on every actively-checked rule (one-of-a-kind frozen-snapshot correctness, correct destructive-confirm-row form, honest hints, exceeds touch-target minimums). b has a real, concrete violation: `accessibilityRole="alert"` fires on every `renderStrip()` re-render including mere row-browsing (`setSelectedId` on tap, `ShippingLabelRefundScreen.tsx:171,197,226,252,279,347`), over-announcing beyond genuine progress-possible/impossible transitions (GENERATION.md §4). c has a real violation: `accessibilityHint` on "Accept and Continue" promises "returns you to selling" (`SellerTermsUpdateScreen.tsx:152`) but `handleAcceptUpdatedTerms` never navigates — the exact `r14/c`-named anti-pattern from GENERATION.md §4 ("돈지 않을 일을 약속하지 마라").

**Lens 2 key findings (post-correction):** b ranked 1st on verified 4-item state-machine arithmetic (hand-traced every label's scan-status/window-day branch against `data.ts`) and fully-visible-by-default affordances; a 2nd on destructive-confirm correctness with a minor "too much empty space at 768px" cosmetic note; c 3rd primarily on its checkbox touch target landing at exactly 44×44pt (24+10+10) — the thinnest margin of the three (not a violation, but the least headroom) — after retracting an earlier, doctrine-uninformed criticism of c's collapsed default-state band (confirmed sanctioned by GENERATION.md §3's "선택 0에서 존재하지 않고" clause).

**Lens 3 key findings:** independently opened 10 comparator files across the catalog (not trusting any candidate's self-disclosed dedup). a: zero code-surface or domain overlap found against `SavedAddressesScreen` variants (r29/c, r34/b, r63/a) — structurally a one-off ship-time decision vs. CRUD address management. b: genuinely distinct from `ReturnShippingLabelScreen` (r38/c, buyer-side wizard), `ShippingRateCardsScreen` (r33/c, reference table), `ShippingProtectionClaimScreen` (r28/c, settled-claim action bar), `ShippingLabelScreen` (r46/a, purchase not refund) — but found one real partial key collision b's own dedup pass missed: `statusStrip`/`statusStripText` also appear in `r51/c/AuthenticatorReviewQueueScreen.tsx`, though structurally different (static banner vs. interactive panel) and not matching b's richer `statusStrip*` sub-family — docked b half a rank for this. c: zero compound-key overlap against the two living same-form precedents (`r23/c` `bar*`, `r25/c` `dock*`), but c picked the `gate*` root word that **b's own header flagged as catalog-contested** and that `r42/b/ReportBuyerScreen.tsx` (`gateBand*`) independently confirms is in use elsewhere (for a different band form) — no actual duplicate, but the weakest self-verification rigor of the three, which is why c ranks last on this lens specifically (not because of a confirmed collision).

## 3-1. Post-judgment fixes

None applied. Winner (a) had zero rule violations found by lens 1 (the only soft note — `.map()` over a fixed 5-field address card inside a `ScrollView` rather than `FlatList` — was explicitly read as defensible, not a violation, since it is not a browsable/growable list). b's and c's real violations (lens 1) are on non-winning candidates that passed the hard gate clean; per standing practice these are left as-is, not reassign-queue-eligible (found by judge lenses reading code post-gate, not by gate-mechanical 1-fix exhaustion — reassign-queue is scoped to the latter).

## 5. LEARN

Delta appended to `native-deltas-provisional.jsonl` (see below) — candidate b's lens-1-found over-firing `alert` on mere list-row-selection (not a genuine progress-possible/impossible transition) is a new, specific sub-case of the existing "alert belongs at the semantic transition point, not on every changing string" doctrine (GENERATION.md §4, previously evidenced by `r70/a`'s *missing*-alert case — this is the *mirror*: an *over*-applied alert on a list-selection re-render, not a missing one). Filed L1/provisional, confidence high (concrete, mechanically-traceable finding, single instance of this specific over-firing sub-shape).

## 6. 지식 정제 게이트

- Checked the new delta against existing open deltas for conflicts: none found (it extends, not contradicts, the r70/a missing-alert finding — opposite failure mode of the same underlying rule).
- No L1→L2 promotion this round (single instance of this specific over-firing sub-shape; the general "alert at semantic transition only" principle is already L2/canon via GENERATION.md §4 itself).
- No new questions-queue entry — the orchestration-side placeholder-substitution defect (§2 above) is process-level, self-corrected within this round, and does not represent an open design question for future rounds to re-litigate; recorded in this DECISION only.

## 7. Canon / invariants

Canon (`dash-brief-v3.md`, `design-principles.md`, `page-brief-core.md`, `page-brief-repo.md`, all `brief-*.md` profiles, `native/GENERATION.md`, `native/src/tokens.ts`, `/dash` gallery, `/v1-v5`) **fully unchanged**. `native-deltas-provisional.jsonl` append-only (1 new entry). `reassign-queue.md`, `questions-queue.md` unchanged this round. `native/src/screens.ts` + `native/screens.json` edited (3 new registrations, all 3 candidates incl. non-winners stay registered per standing dev-registry convention, `evolve/dash` only). No commits to `main`, all on `evolve/dash` (plus WIP checkpoint commits during generation/gating per this repo's stop-hook convention).

**No `variety` field on this round's ledger entry** — consistent with every prior native entry (r61–r71 included): native has a fixed white-bg/single-accent token system (`tokens.ts`) with no theme/accent/face axis to measure, unlike dash/landing. This round's success criteria (per the scheduling prompt that fired this session) asked for a `variety` field on every entry regardless of target; this is flagged here as a known, precedented discrepancy between that static instruction and the skill's own target-dependent ledger schema, not treated as an error to force around.

**WINNER: a — "Confirm Shipping to an Unverified/Mismatched Address" (`evolve-r72-a`, `ConfirmShippingAddressScreen`).**
