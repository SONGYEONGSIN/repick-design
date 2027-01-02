# SCORES — auto-native-r83

Freeze hash (candidate sources, `cat */*.tsx */*.ts | shasum`): `344871873709e1d9d13ae99af185d22c89cada2d` (confirmed unchanged after gate run).

Gate command: `PW_CHROMIUM_PATH=/opt/pw-browsers/chromium PW_NO_SANDBOX=1 node scripts/gate.mjs --target native --screens evolve-r83-a evolve-r83-b evolve-r83-c`

| slug | component | tsc | export | render | iframe |
|---|---|---|---|---|---|
| evolve-r83-a | ShopPauseSchedulerScreen | ✅ | ✅ | ✅ | ✅ |
| evolve-r83-b | TransitDamageClaimScreen | ✅ | ✅ | ✅ | ✅ |
| evolve-r83-c | CustomsDocumentStatusScreen | ✅ | ✅ | ✅ | ✅ |

1st attempt: all 3 candidates × 4 gates = 12/12 clean. No 1-fix loop needed. `violations: []`.

(Non-fatal: 9 `cdp.expo.dev` proxy-blocked telemetry connection attempts during `expo export` — network policy, not a gate failure; `pass:true` overall.)
