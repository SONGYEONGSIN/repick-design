# auto-native-r78 — SCORES

Post-fix frozen-state SHA-1 (all 3 candidates, after candidate c's 1-fix, all re-gated clean): `4de4d642dae093d397b33b7ddd2ddd6bc65b398b`

| candidate | screen | tsc | export | render | iframe | pass |
|---|---|---|---|---|---|---|
| a | TakedownFeeWaiverRequestScreen | ✅ | ✅ | ✅ | ✅ | ✅ |
| b | ProfileVisibilityScreen | ✅ | ✅ | ✅ | ✅ | ✅ |
| c | TrustSafetyScoreScreen | ✅ (1-fix) | ✅ | ✅ | ✅ | ✅ |

**1st attempt**: a/tsc and b/tsc passed clean (0 errors each). c/tsc failed with 5 real errors (TS2769 `fontVariant` prop misuse on `<Text>`, TS2367 ×4 from a narrow-literal-type const compared against multiple literal values). Because native shares one global `tsc` pass across all 3 candidates, c's genuine failure caused a's and b's export/render/iframe steps to report `blockedBy: "다른 후보(evolve-r78-c)의 tsc 에러"` — per the skill's native `blockedBy` exception, this does **not** consume a's or b's 1-fix budget (their own tsc was clean).

**1-fix (c only)**: widened `DISPUTES_RESOLVED_AGAINST_USER` from inferred literal type `2` to an explicit `: number` annotation, and moved `fontVariant={["tabular-nums"]}` from a standalone `<Text>` prop into the `style` array. No copy/logic/data/a11y/styling changes beyond these two type-level fixes (confirmed by the designer's own fix report).

**Re-gate**: all 12 gate cells (3 candidates × 4 steps) pass clean. All 3 survive to the judge panel.

No reassign-queue action for native (0 pending at RETRIEVE, no gate-mechanical eliminations this round — c's tsc failure was resolved within its 1-fix, not an elimination).
