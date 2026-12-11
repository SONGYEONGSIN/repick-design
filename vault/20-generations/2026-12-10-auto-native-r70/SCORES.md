# SCORES — auto-native-r70

Freeze hash (pre-gate, post-registration): `6940c193a9028ddccfc595ca6f5b2a80445982f9`

## Hard gate

| screen | tsc (1st) | tsc (re-gate) | export | render | iframe |
|---|---|---|---|---|---|
| evolve-r70-a | **fail** — TS2307 `../../tokens` wrong relative path (2 levels, needs 3) | pass | blockedBy → pass | blockedBy → pass | blockedBy → pass |
| evolve-r70-b | pass (blockedBy on a's tsc error for export/render/iframe only — not a's fault, not counted against b) | pass | pass | pass | pass |
| evolve-r70-c | pass (same blockedBy note) | pass | pass | pass | pass |

1-fix: a's import path corrected (`../../../tokens`), confirmed by designer, re-gate 12/12 clean for all three. b and c never needed a fix of their own (`blockedBy` entries don't consume fix budget per `GENERATION.md`/`SKILL.md`'s native-specific rule).

## Judge panel (complete 3-way tie)

| lens | 1st | 2nd | 3rd |
|---|---|---|---|
| lens1 (DNA/a11y compliance) | **c** | b | a |
| lens2 (mobile completeness) | **a** | c | b |
| lens3 (differentiation) | **b** | c | a |

One 1st-place vote each — a complete 3-way tie. Resolved via `curation-criteria`'s documented tie-break rule: brief-lens (lens1) priority stands unless the archetype/differentiation lens (lens3) ranked that pick last. Lens3 ranked lens1's pick (c) **2nd**, not last — exclusion does not fire.

**Winner: c — "Build a Bundle Offer" (`ListingBundleOfferScreen`)**

### Lens1 key findings
- c: clean on every checked axis (live-region permanence via `height:0`/`fontSize:0` collapse rather than conditional unmount; `Set`-derived `selectedCount`, not a boolean; correct terminal-action freezing + row-locking; token-only colors; no `accessible={true}` misuse; `KRW ` prefix handling).
- a: two concrete rule violations — missing `accessibilityRole="alert"` on the blocked→ready band transition specifically (the designer's own comment reasoned static string content means no new announcement is needed — lens1 judged this incorrect per `GENERATION.md`'s semantic-transition framing); an undersized 36×36pt effective touch target (20×20 visual `Pressable` + 8pt `hitSlop` falls 8pt short of the 44×44 floor per axis).
- b: compliant; one soft interpretive note (band-less choice isn't one of the 3 explicitly named forms, though nothing forbids it).

### Lens2 key findings
- Hand-verified internal arithmetic for all three (all checked out — see DECISION.md for the worked numbers).
- a: richest "ready to ship" feel (case reference, review ETA, literal per-field blocked-state sentences).
- c: excellent threshold implementation, but the discount-tier schedule (10/15/20% at 2/3/4+ items) is never disclosed to the seller before they select 2 items.
- b: functionally correct but thinner — expired/not-found collapse to the same visual tone, and the default state reads visually sparse.

### Lens3 key findings
- Independently re-opened `r26/a/WarrantyClaimScreen.tsx` and `r37/c/BundleDealBuilderScreen.tsx`; confirmed both a's and c's self-reported structural differences are real and substantive, not superficial relabeling.
- Weighted domain-level reuse against differentiation regardless (more heavily against a, whose control architecture — blocker/scroll-to-step/freeze-on-submit — is closer to r26/a's; less heavily against c, whose terminal-lock-vs-repeatable-draft behavior is a more consequential change from r37/c).
- Found c's selection-bar form is now a 5th catalog instance (also r16/b, r19/b, r30/c, r37/c) — legitimate form reuse, a mild novelty ding, not a violation.
- b ranked 1st: least duplicated of the three (verified via targeted grep), band-less choice judged legitimate given a genuine single precondition, not a dodge.

## Outcome

Winner: **c**. No §3-1 post-judgment fixes applied (lens1 found zero violations in c). Neither a nor b is `reassign-queue`-eligible (both passed the hard gate clean; their issues were judge-found, not gate-mechanical).
