# auto-native-r71 — SCORES

Freeze hash: `573f2a4ad9ef31564cc3875b5ee3f1dcdc92b351` (unchanged pre/post-gate).

## Hard gate (`node scripts/gate.mjs --target native --screens evolve-r71-a evolve-r71-b evolve-r71-c`)

| candidate | tsc | export | render | iframe |
|---|---|---|---|---|
| a (InstallmentPaymentPlanScreen) | pass | pass | pass | pass |
| b (SellerBetaProgramOptInScreen) | pass | pass | pass | pass |
| c (MergeDuplicateAccountsScreen) | pass | pass | pass | pass |

**12/12 pass on first attempt. `violations: []`. No 1-fix loop needed.**

## Judge panel (1st / 2nd / 3rd)

| lens | 1st | 2nd | 3rd |
|---|---|---|---|
| lens1 (DNA/brief compliance) | c | a | b |
| lens2 (mobile completeness) | a | b | c |
| lens3 (differentiation/anti-duplication) | b | c | a — **DISQUALIFIED (confirmed domain-duplicate of `evolve-r42-c`)** |

Complete 3-way tie on raw 1st-place votes (c/a/b, one each), with a additionally disqualified. See `DECISION.md` §4-1 for the winner-determination methodology (eligible-only recomputation → **b wins 2-1**, lens2 and lens3 both prefer b over c once a is excluded).

## Screenshots

`shots/{a,b,c}-{390,768}.png` — 6 frames, all verified non-blank by the orchestrator before judging.
