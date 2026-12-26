# auto-dash-r82 — SCORES

Hash at freeze (pre-1-fix, all 3 candidates): `f81cf470c50515c4c40a8d61812044bea06b7ffb`
(`cat app/src/app/dash-evolve/r82/*/*.tsx app/src/app/dash-evolve/r82/*/*.ts | shasum`)

## Candidate a — "Routehive" (map-centric field-ops console, light/indigo/grotesk)

1st attempt: **FAIL** — a11y 92 (threshold 95): `definition-list` (`MapToolbar.tsx` `<dl>` had `div > span` children, not `dt`/`dd`), `landmark-one-main` (no `<main>` anywhere), `target-size` (several vehicle-marker buttons on the hex-grid map reporting as little as 8.7×15px unobstructed space, e.g. RH-101/RH-105/RH-108).

1-fix: added a single `<main>` wrapping the map+rail+detail grid in `RoutehiveConsole.tsx`; restructured the `<dl>` in `MapToolbar.tsx` into proper `<div><dt>…</dt><dd>…</dd></div>` groups; in `MapCanvas.tsx` enlarged each marker's own interactive footprint to a true `size-6 -m-1` (24×24, margin-cancelled so the visual dot doesn't move) and made the id/status label chip `aria-hidden` + `pointer-events-none` so it no longer counts as obstruction.

Re-gate: **FAIL (eliminated)** — a11y 97, down to a single remaining `target-size` violation: vehicle marker **RH-103** ("Elena Cho") still measures 24×12.6px of unobstructed space — vertically too close to a neighboring marker at the coordinates `geo.ts` placed it. The fix resolved the touch-target-size part of the defect (each button is now a true 24×24 box) but not the positional-density part (two markers' 24×24 zones genuinely overlap at these specific coordinates). Per the one-fix rule, **eliminated**. Queued to `reassign-queue.md` (form preserved: map-centric field-ops console; see entry for exact next-round diagnosis).

## Candidate b — "Hooksmith" (wizard/stepper config console, dark/rose/mono) — SURVIVED

1st attempt: **FAIL** — lint: `react-hooks/set-state-in-effect` ×2 in `CommandPalette.tsx` (lines 54, 62 — `setQuery`/`setActiveIndex` reset synchronously inside `useEffect`).

1-fix: split `CommandPalette` so the stateful inner body (`PaletteBody`) only renders while `open`, so `query`/`activeIndex` reset via fresh mount instead of an effect; removed the `query`-watching effect and moved the `activeIndex` reset into the input's `onChange` handler (a real user action) instead.

Re-gate: **PASS** — a11y 97 (fails only `aria-progressbar-name`, a non-promoted/record-only audit — not a hard-fail id), perf 93, all other gates clean.

## Candidate c — "Nucleus" (hub-and-spoke workspace home, light/sky/no-display-face) — SURVIVED

1st attempt: **FAIL** — a11y 92 (threshold 95): `aria-progressbar-name` (4+ unlabeled `role="progressbar"` divs in module cards), `button-name` (Topbar "Invite" button's text hidden via `hidden sm:inline` below `sm` breakpoint, leaving it nameless), `color-contrast` (white text on `bg-sky-600` = 4.10:1, below 4.5 AA floor — same Invite button), `label-content-name-mismatch` (account-menu button had `aria-label="Account menu"` that didn't include its own visible avatar-initials text).

1-fix: added a required contextual `label` prop to the `ProgressBar` component and passed real per-instance labels at all 4 call sites; changed the Invite button's text span from `hidden sm:inline` to `sr-only sm:not-sr-only` (name present at every width) and its background from `bg-sky-600`/`hover:bg-sky-700` to `bg-sky-700`/`hover:bg-sky-800` (white-on-sky-700 = 5.93:1, passes); removed the account-menu button's custom `aria-label` and added an `sr-only` prefix span alongside its visible initials instead.

Re-gate: **PASS** — a11y **100**, perf 95, all gates clean.

## Hard-gate summary (for ledger `hardgate` field)
- static: a/b/c 전원 위반 0 (both attempts)
- sweep: a/b/c 전 폭 오버플로 0 (both attempts) — no table/grid overflow issues in this round
- lighthouse: a — eliminated after 1-fix (a11y 97, target-size unresolved on 1 of ~14 markers); b — a11y 97 (perf 93); c — a11y 100 (perf 95)
