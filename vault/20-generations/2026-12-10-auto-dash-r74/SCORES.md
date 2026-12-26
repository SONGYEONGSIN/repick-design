# SCORES — auto-dash-r74

Freeze hashes:
- Pre-1-fix: `74d7e2befb508625c5b776fe679d8769157501c4` (commit `95b461d6`)
- Post-1-fix (final, re-gated): `fa0eaf0a645a81531c692133a116e3306b73af18` (commit `10388099`)

## Candidate a — "Flightline" (Gantt/timeline-centric, dark/orange/wide)

| gate | 1st pass | after 1-fix |
|---|---|---|
| route | pass | pass |
| types | pass | pass |
| static | pass | pass |
| lint | **fail** — 2 (`react/no-unescaped-entities` PinnedCard.tsx:33, `react-hooks/refs` page.tsx:123) | **fail** — 1 (`react-hooks/refs` page.tsx:124, same site, `useMemo` removal was not the trigger) |
| weights | pass (3종) | pass (3종) |
| sweep | pass | pass |
| focus | pass | pass |
| console | pass | pass |
| a11y | **fail** — 93 (`button-name`, `label-content-name-mismatch` ×11) | pass — 100 |
| perf | pass (77) | pass (84) |

**Verdict: eliminated at re-gate** (lint `react-hooks/refs` unresolved — true cause is passing a ref-reading closure as an argument into a render-time factory call (`buildNavItems`), not memoization).

## Candidate b — "Portline" (dense data-grid-centric, light/green/grotesk)

| gate | 1st pass | after 1-fix |
|---|---|---|
| route | pass | pass |
| types | pass | pass |
| static | pass | pass |
| lint | **fail** — 2 (`react-hooks/set-state-in-effect`, unused eslint-disable) | pass — 0 |
| weights | pass (3종) | pass (3종) |
| sweep | **fail** — table-overflow ×4 (1264px 11px, 1280px 10px, 1350px 5px, 1366px 3px) | **fail** — table-overflow ×4 (1264px 11px, 1280px 10px, 1350px 4px, 1366px 3px) — only 1350px improved by 1px |
| focus | **fail** — 60 (checkbox "Select load …" + "Expand details for load …", ~30 rows × 2) | **fail/worse** — 60, but now the SET widened to every interactive element on the page (sidebar nav, search, new-load, notifications, account menu, status/columns toggles, density toggle, select-all, sortable headers, plus the original 60) |
| console | pass | pass |
| a11y | 100 (but 2 audits failing per direct Lighthouse re-check below gate's summary) | pass — 100 |
| perf | pass (72) | pass (73) |

**Verdict: eliminated at re-gate** (sweep unchanged, focus regressed — the `FOCUS_RING` shared-constant fix still leaves `outline-style` computed as `none` even when `:focus-visible` matches, confirmed via direct Playwright `getComputedStyle` measurement).

## Candidate c — "Delta" (split/dual-comparison-centric, light/indigo/no-display-face)

| gate | 1st pass | after 1-fix |
|---|---|---|
| route | pass | pass |
| types | pass | pass |
| static | pass | pass |
| lint | pass | pass |
| weights | pass (3종) | pass (3종) |
| sweep | pass | pass |
| focus | pass | pass |
| console | pass | pass |
| a11y | **fail** — 94 (`button-name`, `label-content-name-mismatch`) | **fail** — 94/100 score but `label-content-name-mismatch` re-fails (`button-name` resolved) |
| perf | pass (89) | pass (87) |

**Verdict: eliminated at re-gate** (`label-content-name-mismatch` persists — the fix wrapped visible text in `aria-hidden`, which this axe audit ignores since it checks rendered-visible text independent of the accessibility tree; confirmed wrong by direct re-measurement and by contrast against a/b's correct fixes on the structurally identical button pattern in the same round).

## Outcome

**Zero survivors — no judge panel convened** (matches `auto-dash-r50`/`auto-dash-r55` zero-survivor precedent). See DECISION.md.
