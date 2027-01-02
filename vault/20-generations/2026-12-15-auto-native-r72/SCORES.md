# SCORES — auto-native-r72

Freeze hash (cat native/src/evolve/r72/*/*.tsx native/src/evolve/r72/*/*.ts | shasum): `910eacffdcd7ea8be06d8c37af0d2e1b777ea9a7`

## Hard gate — `node scripts/gate.mjs --target native --screens evolve-r72-a evolve-r72-b evolve-r72-c`

| screen | tsc | export | render | iframe |
|---|---|---|---|---|
| evolve-r72-a (Confirm Shipping to an Unverified Address) | pass | pass | pass | pass |
| evolve-r72-b (Refund an Unused Shipping Label) | pass | pass | pass | pass |
| evolve-r72-c (Review Updated Seller Terms) | pass | pass | pass | pass |

12/12 pass on first attempt. 0 1-fix loops consumed. violations: [] (after installing missing `native/node_modules` — first native gate run this session; initial attempt failed with TS17004/`--jsx` flag errors repo-wide, a missing-dependency artifact, not a candidate defect, resolved by `npm install` in `native/` before re-gating).
