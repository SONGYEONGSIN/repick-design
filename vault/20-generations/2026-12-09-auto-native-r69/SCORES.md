# SCORES — auto-native-r69

Target: native. Round: auto-native-r69. Round 2 of this scheduled session's 2 requested rounds (round 1 = `auto-dash-r73`, target dash, already committed to `evolve/dash`).

## Hard gate — attempt 1

| candidate | tsc | export/render/iframe | pass |
|---|---|---|---|
| a (Set up direct deposit) | pass (0 errors) | blocked by b's tsc failure (global tsc for native) | false |
| b (Annual transaction summary) | **4 errors (TS2769)** — `fontVariant={["tabular-nums"]}` passed as a standalone JSX prop on `<Text>` instead of inside the style object | blocked | false |
| c (Moderate flagged reviews) | pass (0 errors) | blocked by b's tsc failure | false |

Per skill §3 native rule: a's and c's `export`/`render`/`iframe` failures carry `blockedBy: "다른 후보(evolve-r69-b)의 tsc 에러"` — this does NOT consume their 1-fix attempt (global `tsc` is shared across all 3 native candidates; only the candidate that actually caused the compile break pays the cost). Only b received a 1-fix dispatch.

## Hard gate — attempt 2 (after b's 1-fix: moved `fontVariant` into the StyleSheet objects)

All 3 candidates: **12/12 clean** (`evolve-r69-{a,b,c}/{tsc,export,render,iframe}` all pass).

## Screenshots

Expo-web export + serve + Playwright capture at 390×844 and 768×844 per candidate (6 frames total, `vault/20-generations/2026-12-09-auto-native-r69/shots/{a,b,c}-{390,768}.png`). All 3 candidates' default (0-selected / not-yet-submitted / unopened) state only — none of the 3 candidates' "active band" states (a's submitted/locked state, b's scrolled-down months, c's selection bar / confirmation banner) were captured; all 3 judges independently self-reported this as unseen scope and based those specific claims on source reading rather than rendered pixels.

## Judge panel — full 3-way blind ranking (all 3 candidates survived the gate)

| lens | 1st | 2nd | 3rd | key findings |
|---|---|---|---|---|
| lens1 (DNA/a11y) | **a** | b | c | a: clean, no violations, exceeds requirements (freeze+lock both). b: **real violation** — hardcoded `rgba(255,255,255,0.14)` divider color bypassing the token system (`AnnualTransactionSummaryScreen.tsx:226`), should have reused an existing alpha token (`scrimDark`/`onInkMuted`). c: **real, severe violation** — `accessibilityHint="Keeps the review visible and clears the report"` on the Dismiss button is false; both Dismiss and Remove route through the identical `runModerationAction` filter that deletes the row regardless of `kind` — a screen-reader-dependent moderator is told the review stays visible while it is silently and permanently deleted. |
| lens2 (mobile completeness) | **b** | c | a | b: richest/most verified (hand-traced monthly arithmetic sums exactly, real `Share.share()` with truthful branching). c: realistic varied moderation copy, verified count/label consistency, but neither screenshot shows its defining band (zero-selection state only). a: sparsest visually, and 768px specifically shows input fields stretching edge-to-edge with no max-width guard — a real tablet-adaptation gap. |
| lens3 (differentiation) | **c** | a | b | c: zero identifier collisions anywhere in `native/src`, independently verified its one domain-adjacent analog (`r58/b`) is mechanism-distinct. a: zero domain-specific collisions, correctly avoided the catalog's banned `bandBlocked`/`bandReady` naming family (confirmed still live in 5 shipped production screens + several evolve rounds). b: same doctrine-level naming overlap tier as a, **plus a genuine conceptual/identity duplication** — the exact phrase "Annual Transaction Summary" and its sales/fees/net/issued-date shape already exists as a named document row inside `r38/b`'s `SellerAnnualTaxDocumentsScreen`, caught only by a full-catalog search (not a same-domain-only check). |

**Aggregate: complete 3-way tie — each candidate received exactly one 1st-place vote (a=lens1, b=lens2, c=lens3).**

**Tie-break applied** (per [[curation-criteria]] "주간 반증 판정 기준 ②"): on a complete 3-way tie, brief-lens (lens1) priority applies by default. The exception (exclude the brief-lens pick if the archetype lens (lens3) explicitly ranked it LAST) does not trigger here — lens3 ranked a 2nd, not last. So **lens1's 1st-place pick, candidate a, wins without needing the exclusion fallback.**

**Winner: a — "Set up direct deposit" (`DirectDepositSetupScreen`).**

## §3-1 post-judgment fix check

Winner a: lens1 (the only lens that checks rule-violation-level compliance in depth) found **zero violations**. No post-judgment fix needed or applied.

(For the record, not actioned since neither won: b's hardcoded-rgba token violation and c's false-accessibilityHint violation are both real, confirmed bugs on *losing* candidates — ordinary round losses, not reassign-queue-eligible since both passed the hard gate clean. Documented in DECISION for future reference.)
