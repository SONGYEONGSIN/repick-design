# auto-native-r76 — SCORES

## candidate a — "Submit Seller Tax Withholding Information" (blocked-workflow state machine)

| gate | result |
|---|---|
| evolve-r76-a/tsc | pass |
| evolve-r76-a/export | pass |
| evolve-r76-a/render | pass |
| evolve-r76-a/iframe | pass |

**verdict: pass (clean, 1차부터). Judge panel: 3rd/3rd/3rd (lens1,lens2,lens3) — not promoted.**
- lens1: real violation — static one-directional `accessibilityHint` on the two-way certification checkbox (`a/...tsx:432`), never describes the uncheck direction.
- lens2: real bug — `jumpToField`'s `onLayout`-captured `y` is parent-relative, not ScrollView-relative; undershoots once content exists above the form wrapper, undercutting its own scroll-hint's promise.
- lens3: tight code-surface convergence — `HIGHLIGHT_DURATION_MS=1600` + identical clear-ref/set/timeout-clear control flow matches `r34/a`/`r45/b` exactly, with no evidence of comparator-reading (not in this candidate's own nearest-neighbor citations).

## candidate b — "Recover a Failed Payout Transfer" (blocked-workflow state machine)

| gate | result |
|---|---|
| evolve-r76-b/tsc | pass |
| evolve-r76-b/export | pass |
| evolve-r76-b/render | pass |
| evolve-r76-b/iframe | pass |

**verdict: pass (clean, 1차부터). Judge panel: 1st/2nd/1st — WINNER (2-1 majority, lens1+lens3 vs lens2). No post-judgment fix (no rule violation cited against the winner — see DECISION.md §3-1).**
- lens2 noted a real completeness critique (large unexplained blank region in the default-state frame at both 390/768px) but this is not an enumerated GENERATION.md rule violation, so it is recorded only, not fixed.

## candidate c — "Enroll in Purchase Round-Up for Charity" (no band — enrollment control + read-only ledger)

| gate | result |
|---|---|
| evolve-r76-c/tsc | pass |
| evolve-r76-c/export | pass |
| evolve-r76-c/render | pass |
| evolve-r76-c/iframe | pass |

**verdict: pass (clean, 1차부터). Judge panel: 2nd/1st/2nd — not promoted (2-1 majority went to b).**
- lens2 ranked c 1st: arithmetic/state hand-verified exact, no dead-space, cleanest mount-time alert discipline of the three.

All 3 candidates survived to JUDGE — no 1-fix loop needed this round (global shared `tsc` had zero cross-candidate blocking). Frozen-state SHA-1 (pre-gate): `2e817eb5a5f28978a521f3660ad4e1241b8b6377`.
