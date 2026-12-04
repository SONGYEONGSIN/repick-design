# auto-native-r66 — SCORES

Frozen-state SHA-1 (pre-gate, concatenated per-screen `.ts`/`.tsx`): `e777259cf80467482779cac3a78c3f766c8bf397`

## Hard gate — `node scripts/gate.mjs --target native --screens evolve-r66-a evolve-r66-b evolve-r66-c` (`PW_CHROMIUM_PATH=/opt/pw-browsers/chromium` substitution)

**12/12 clean on the first attempt for all three candidates — no 1-fix needed.**

| candidate | tsc | export | render | iframe |
|---|---|---|---|---|
| a — Accessibility Settings | 통과 | 통과 | 통과 | 통과 |
| b — Report a Suspicious Message | 통과 | 통과 | 통과 | 통과 |
| c — Donate Unsold Items to Charity | 통과 | 통과 | 통과 | 통과 |

`violations: []`. Global shared `tsc` run found zero errors, so no `blockedBy` cross-candidate attribution was needed.

## Candidates

- **a — "Accessibility Settings"** (`AccessibilitySettingsScreen.tsx`): text-size 4-step radio chip group + live preview + one polite/alert status line, Reduce Motion / Haptic Feedback hand-built switch rows. Band: **none** (instant-apply screen, no band needed — explicitly sanctioned by GENERATION.md §3).
- **b — "Report a Suspicious Message"** (`ReportSuspiciousMessageScreen.tsx`): read-only quoted message (danger-token card) + 4-option radiogroup + optional 300-char note + blocked-workflow band (live-recomputed gate, terminal snapshot freeze on submit).
- **c — "Donate Unsold Items to Charity"** (`DonateUnsoldItemsScreen.tsx`): FlatList of 9 fixed unsold listings (94–203 days, swatch thumbnails) + per-row checkbox + selection-count-derived contextual bar (absent at 0, live count + subtotal, donate transitions items out of the list + transient confirmation banner).

All three: English-only copy, token-only colors, no `Math.random`/`Date.now`/bare `new Date()`, no `accessible={true}` on wrappers, no live-region doubling, 44×44pt touch targets computed/secured explicitly, no color-only state signaling.
