# auto-native-r77 — SCORES

Frozen-state SHA-1 (pre-gate, pre-judge): `9100717b7541193254c6cedb3d297e3b7086bc37`

## candidate a — "Request Early Escrow Release" (destructive-confirm-in-place band)

| gate | result |
|---|---|
| evolve-r77-a/tsc | pass |
| evolve-r77-a/export | pass |
| evolve-r77-a/render | pass |
| evolve-r77-a/iframe | pass |

**verdict: pass (clean, 1차부터). Judge panel: 1st/1st/1st — WINNER (clean 3-0 unanimous, not even a 2-1 split).**
- lens1: zero violations found — single live region correctly scoped, `accessibilityRole="alert"` never mounted until a real idle→confirming/confirming→requested transition, hitSlop/tokens/determinism/copy all correct.
- lens2: hand-traced clean — countdown math (`110,538,000ms` = `1d 06:42:18`, matches both the source comment and the screenshot's one-tick decay) and expedite-fee arithmetic (`$211.28` net) both correct; 3-stage band fully reachable, no dead ends.
- lens3: domain and full code-surface (constants/helper names) grepped clean against the full 181-title pre-r77 archive — zero collisions, including correctly disclosing and then verifying non-overlap with the two adjacent comparator files its own header comment named (`payout/PayoutScreen.tsx`, `auction/LiveAuctionScreen.tsx`).

## candidate b — "Multi-Currency Pricing Preview" (dirty-state-derived save/discard band)

| gate | result |
|---|---|
| evolve-r77-b/tsc | pass |
| evolve-r77-b/export | pass |
| evolve-r77-b/render | pass |
| evolve-r77-b/iframe | pass |

**verdict: pass (clean, 1차부터). Judge panel: 2nd/3rd/3rd — not promoted. Gate-clean, lost on judge-panel competition (not reassign-queue-eligible).**
- lens2: real bug — the two alternate rounding-step presets per currency row collide (produce the identical value, or match the already-computed default/baseline) for 4 of its 5 currencies, making those preset chips silent no-ops; contradicts the screen's own data.ts comment claiming the presets are "deliberately distinct." → promoted to this round's LEARN delta.
- lens1: milder finding — the "Reset to computed default" `accessibilityHint` overstates what the handler does (queues a pending value, doesn't clear the saved override as implied).
- lens3: most code-surface-convergence hits of the three, though all individually weak/idiom-level (a character-for-character `roundToStep` helper match against `r65/c`, an `isDirty` name a prior screen had explicitly flagged avoiding, common 4000ms-constant idiom).

## candidate c — "Co-List & Split Revenue" (blocked-workflow state machine)

| gate | result |
|---|---|
| evolve-r77-c/tsc | pass |
| evolve-r77-c/export | pass |
| evolve-r77-c/render | pass |
| evolve-r77-c/iframe | pass |

**verdict: pass (clean, 1차부터). Judge panel: 3rd/2nd/2nd — not promoted. Gate-clean, lost on judge-panel competition (not reassign-queue-eligible).**
- lens1: real violation — `accessibilityRole="alert"` fires unconditionally from first mount (default split is already "blocked: no partner selected" at paint time) rather than only at a genuine transition — reproduces an established defect class (4+ prior independently-reproduced rounds).
- lens2: real bug — a hand-set `cancelConfirmOpen` UI flag is not reset when the primary FSM transition (`handleBandPress`) fires out from under it, producing a reachable self-contradictory render (stale cancel-confirmation box + new ready-to-publish content simultaneously).
- lens3: 4-stage band form is an uncited second instance of an existing blocked-workflow mechanic (`r36/a`) — implementation names are fully disjoint (no literal copy, form-reuse only, which this loop explicitly permits).
