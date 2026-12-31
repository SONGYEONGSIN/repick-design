# SCORES — auto-dash-r86

Target: dash. Round budget: N=1 (round-budget.mjs — unfilled PAGE_TYPES queue is empty, see DECISION §0).

## Candidate a — "Compline" (3-pane pricing/comps desk, light/indigo/mono) — ELIMINATED

1st gate (pre-fix): `pass:false` — lint 1 error (`react-hooks/set-state-in-effect`, Inspector.tsx:22), focus 1 miss (search input `outline-none` with no visible focus-visible style), a11y `label-content-name-mismatch` (account-menu button: visible "PD" initials not contained in aria-label "Account menu for Priyanka Deshmukh").

1-fix applied: reset-on-id-change via "adjust state during render" instead of effect; replaced bare `outline-none` on the search input with `focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500`; added `aria-hidden` to the initials glyph (incorrectly assumed this exempts it from `label-content-name-mismatch` — it does not, see DECISION; the rule is a Voice-Control-user check and does not exempt `aria-hidden` content).

Re-gate: lint/focus now pass; `a11y` still fails the same audit (a11y 100, 0 other failing audits) — confirmed via direct Lighthouse run that the failing node is unchanged (the account-menu button). Per the skill's one-fix rule, **a is eliminated** — not sent to the judge panel. (A corrective edit — changing the aria-label to literally include "PD" — was prepared afterward purely for the record/delta, but was not re-gated or admitted, since the one-fix budget was already spent.)

Hash at elimination: not frozen (did not reach the judge panel).

## Candidate b — "Driftwork" (refurb kanban board, dark/amber/grotesk) — SURVIVED

1st gate (pre-fix): `pass:false` — lint 2 errors (`react-hooks/immutability` mutable `running` accumulator in CostChart.tsx; `react-hooks/set-state-in-effect` in useMediaQuery.ts), `sweep` 12 `table-overflow` failures across all 6 desktop test widths × jitter (board's 5 fixed-width `sm:w-72` columns + gaps exceeded available content width at every desktop width, worst case 578–922px over at 1264–1350px), a11y `label-content-name-mismatch` (same initials-avatar pattern as candidate a, "PN"/"Priya Natarajan").

1-fix applied: `CostChart` running-total rewritten as an immutable `reduce`; `useMediaQuery` rewritten on `useSyncExternalStore` instead of effect+setState; board columns changed from fixed `sm:w-72` to `sm:flex-1 sm:basis-0` so the 5 columns divide available width exactly (board no longer needs to internally overflow at desktop widths — it was never meant to, per the catalog's existing "viewport-locked board, per-column scroll" convention); account-menu `aria-label` changed to literally include the visible initials (`"PN — Account menu for …"`).

Re-gate: **pass:true**, 0 violations (route/types/static/lint/weights/sweep/focus/console/a11y/perf all pass; a11y 100, perf 89).

Hash at freeze: `7aecc69d738aa3cbd1c2348064c5db09bd8841b2`

## Candidate c — "Floodmark" (payout-anomaly console, dark/rose/no-display-face) — SURVIVED

1st gate (pre-fix): `pass:false` — a11y `label-content-name-mismatch`, **two** distinct nodes: (1) same initials-avatar account-menu pattern ("LM"/"Lena Marsh"); (2) a sort-toggle button whose visible text shows the *current* sort state ("Most recent") while its `aria-label` described the *next* state it would switch to ("Sort by largest delta") — entirely disjoint strings, not just a missing-substring case. Everything else (lint/sweep/focus/etc.) passed on the first attempt.

1-fix applied: account-menu `aria-label` changed to include the visible initials literally; sort-toggle `aria-label` rewritten to lead with the current visible state (`"Sort: Most recent — activate to sort by largest delta instead"`) so the rendered text is a literal substring of the accessible name.

Re-gate: **pass:true**, 0 violations (a11y 100, perf 88).

Hash at freeze: `3541f79b591392a1986fd3ba046f96629f622c06`

## Cross-candidate observation (fed to LEARN)

All three independently-generated designer instances built an "InitialsAvatar inside an aria-labelled account-menu button" pattern, and all three failed `label-content-name-mismatch` on it — the account-menu button's visible initials glyph were not literal substrings of the custom `aria-label`, even where the glyph itself carried `aria-hidden="true"` (candidate b already had this, and still failed — `aria-hidden` does not exempt this audit, confirming the existing r84 Benchlight delta's finding generalizes beyond date-cell labels to any small decorative-but-visible text inside a custom-labelled interactive element). 3-for-3 in one round, stronger than the usual 2-round reproduction threshold for this delta class.
