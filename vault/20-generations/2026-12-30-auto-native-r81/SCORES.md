# SCORES — auto-native-r81

Pre-gate freeze hash (all 3 candidates' source concatenated): `ee1e4b861ad65192090562d00ec933ff65ec2d33`
Gate command: `node scripts/gate.mjs --target native --screens evolve-r81-a evolve-r81-b evolve-r81-c`

Environment note: 1st gate attempt failed with a mass of unrelated `TS17004`/`TS7006`/`TS7031` errors in `src/auction/LiveAuctionScreen.tsx` and other pre-existing production files — this was the documented `native/node_modules` missing bootstrap gap (same as prior rounds' DECISION notes), not a candidate defect. Fixed via `cd native && npm install` (503 packages). Re-ran gate — no candidate code was touched between attempts, so the pre-gate freeze hash above still holds.

| Candidate | tsc | export | render | iframe |
|---|---|---|---|---|
| evolve-r81-a (VideoAuthenticationCallScreen) | pass | pass | pass | pass |
| evolve-r81-b (CoSellerListingApprovalScreen) | pass | pass | pass | pass |
| evolve-r81-c (BulkyItemPickupScreen) | pass | pass | pass | pass |

12/12 pass, 0 violations, 0 1-fix loops needed.

## Screenshots
Expo-web export (distinct ports 8091/8092/8093 per candidate, verified distinct JS bundle hashes before capture to avoid the documented server-port-reuse bug) + Playwright, default/initial-render state:
- `shots/a-390.png`, `shots/a-768.png`
- `shots/b-390.png`, `shots/b-768.png`
- `shots/c-390.png`, `shots/c-768.png`

6 frames total, 0 blanks (orchestrator visually confirmed all 6 via Read before dispatching judges).

## Judge tally

| Lens | 1st | 2nd | 3rd |
|---|---|---|---|
| lens1 (DNA/a11y) | a | b | c |
| lens2 (mobile completeness) | b | a | c |
| lens3 (differentiation) | c | a | b |

Complete 3-way first-place split → tie-break rule applied (lens1 pick wins unless lens3 ranked it last; lens3 ranked a 2nd, not last) → **WINNER: a**. Full reasoning in `DECISION.md`.

## Post-judgment fix (§3-1)

Lens3 found a confirmed GENERATION.md §3 code-surface collision on winner a (`slotRow`/`slotRowPressed` identical to `evolve/r67/b/ScheduleLiveStreamScreen.tsx`). Fixed via pure rename (`slotRow`→`callSlotRow` etc., no logic/visual change). Re-gated: 12/12 pass, 0 violations, unchanged.

Post-fix freeze hash: `6962df05801ed859d72c841b3efbdd4f8f9c4e67`
