# auto-native-r79 — SCORES

Freeze hash (pre-gate, source of all 3 candidates concatenated): `7ce6142f6dd4222feb684fb6afd8e54e574ce630`

## 1st gate attempt

`node scripts/gate.mjs --target native --screens evolve-r79-a evolve-r79-b evolve-r79-c`

| screen | tsc | export | render | iframe |
|---|---|---|---|---|
| evolve-r79-a | pass (0 errors) | blockedBy evolve-r79-b tsc error | blockedBy | blockedBy |
| evolve-r79-b | **fail** — `src/evolve/r79/b/data.ts:68,76` `TS2741`: `connectOutcome` missing on two `isCompatible:false` device literals (required in `NearbyDevice` but only meaningful for compatible devices) | blockedBy own tsc fail | blockedBy | blockedBy |
| evolve-r79-c | pass (0 errors) | blockedBy evolve-r79-b tsc error | blockedBy | blockedBy |

Per SKILL.md §3 `blockedBy` rule: a·c's blocked steps do not consume their 1-fix budget (global `tsc` failure was attributable solely to b). Only b's own tsc error counts as its 1-fix.

## 1-fix applied

`native/src/evolve/r79/b/data.ts`: widened `connectOutcome` from required to optional (`connectOutcome?: ConnectOutcome`) on the `NearbyDevice` type — it was already only ever read/used behind an `isCompatible`-gated branch (`device.connectOutcome === "success"` at `PairBarcodeScannerScreen.tsx:138`), so the two non-scanner accessory devices (`dev-speaker`, `dev-earbuds`) that have no connect outcome (they're `isCompatible: false` and never enter the connect flow) no longer need to fabricate one. No ranking-relevant behavior changed — pure type-narrowing fix.

## 2nd gate attempt (final)

`node scripts/gate.mjs --target native --screens evolve-r79-a evolve-r79-b evolve-r79-c` → **12/12 pass**, 0 violations.

| screen | tsc | export | render | iframe |
|---|---|---|---|---|
| evolve-r79-a | pass | pass | pass | pass |
| evolve-r79-b | pass | pass | pass | pass |
| evolve-r79-c | pass | pass | pass | pass |

All 3 candidates survive to JUDGE.
