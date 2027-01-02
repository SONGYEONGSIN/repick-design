# auto-native-r80 — SCORES

Target: `native`. Frozen source hash (pre-gate, `cat native/src/evolve/r80/*/*.tsx native/src/evolve/r80/*/*.ts | shasum`): `88069461b022ed6291d1bbfdf1de92edd8295083` (unchanged after gate; the post-judgment `accentBg` fix to candidate b was applied *after* this hash was taken and after judging completed, per §3-1 — re-gated separately below).

## Hard gate (`node scripts/gate.mjs --target native --screens evolve-r80-a evolve-r80-b evolve-r80-c`)

| screen | tsc | export | render | iframe |
|---|---|---|---|---|
| evolve-r80-a (BulkListingImportScreen) | pass | pass | pass | pass |
| evolve-r80-b (FxRateLockCheckoutScreen) | pass | pass | pass | pass |
| evolve-r80-c (BulkOfferTriageInboxScreen) | pass | pass | pass | pass |

No 1-fix loop needed — all 12 gate steps passed on first attempt. `violations: []`.

Re-gate of evolve-r80-b after the post-judgment accentBg fix (§3-1 — see DECISION): tsc/export/render/iframe all pass again.

## Judge panel (3 lenses, each blind to `candidates/*.md`, given screenshots + source)

| Lens | 1st | 2nd | 3rd |
|---|---|---|---|
| Lens 1 — DNA/a11y compliance | a | b | c |
| Lens 2 — mobile completeness | b | a | c |
| Lens 3 — screen-type differentiation | b | a | c |

Majority: **b** (2 of 3 first-place votes) — a normal 2-1 split per curation-criteria ("2-1이 정상 결과다"), not a 3-way tie, so no tie-break rule applies.

### Key findings per lens (full text in DECISION.md)
- **Lens 1**: a cleanest (exemplary live-region discipline, honest hints, compliant touch targets) but a narrow function-name collision (`bandSentenceFor`) with r78/a. b: same live-region rigor, but a direct `accentBg`-flood violation on `infoCard` (fixed post-judgment). c: correct band-form choice but a near-verbatim reused `StyleSheet` block (key names + values) matching `evolve/r52/b/FeaturedSelectionBar.tsx` — judged most severe.
- **Lens 2**: b's math/causal-consistency hand-verified clean, best idiom fluency (press feedback on every Pressable), honest hints. a: math/logic clean but zero `Pressable` press-feedback anywhere, plus an unguarded duplicate-column-mapping edge case. c: math flawless and has a real empty-state, but a concrete FlatList-missing-`style={{flex:1}}` layout bug that likely makes its own bottom-bar action buttons unreachable once the list scrolls — functionally significant, not cosmetic.
- **Lens 3**: b and a both pass full-archive domain/mechanism dedup cleanly. c structurally collides with at least 4 existing screens' selection-bar band form (control-flow level), a pattern `GENERATION.md` already documents as disqualifying (r18/c, r19/b precedent) — logged as questions-queue Q91 (band form 3 saturation).

## Variety axes (native — fixed by tokens.ts, recorded per convention)
`variety: {theme: "fixed-white", accent: "indigo-600", face: "n/a (native has no display-face axis)"}`
