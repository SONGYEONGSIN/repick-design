# SCORES — auto-dash-r75

Freeze hash (all candidate `.tsx`/`.ts` concatenated, SHA-1), post-fix:
`4e8a6a99fe821cb2062fb5b1665d1b759eff8c26`

Dev server: `cd app && npm run dev` on :3100. Gate: `PW_CHROMIUM_PATH=/opt/pw-browsers/chromium
PW_NO_SANDBOX=1 node scripts/gate.mjs --target web --routes /dash-evolve/r75/<v>`.

## Candidate a — "Delta" (light / indigo / no display face) — REASSIGNED from [[reassign-queue]] #29

**1st gate run — PASS, clean.**

| gate | pass | detail |
|---|---|---|
| route | ✓ | 1개 라우트 응답 OK |
| types | ✓ | 에러 0 |
| static | ✓ | 위반 0 |
| lint | ✓ | 위반 0 |
| weights | ✓ | 3종 (렌더 실측) |
| sweep | ✓ | 전 폭 오버플로 0 |
| focus | ✓ | 포커스 표시 0건 누락 |
| console | ✓ | 메시지 13건 · 결함 0 |
| a11y | ✓ | 100 |
| perf | ✓ | 88 |

No 1-fix needed. The designer agent proactively audited and fixed the `label-content-name-mismatch`
pattern that caused the original rejection (reassign-queue #29) before this gate run — account-menu
`aria-label` now literally contains the visible initials ("MR, account menu for Mina Reyes"), plus
a second same-root-cause instance found in the new experiment-log table's row-select button (an
`aria-hidden` initials badge nested inside the interactive button's accessible name) was fixed by
moving that badge outside the button entirely. **Reassignment resolved on the first attempt.**

## Candidate b — "Harbor" (dark / emerald / grotesk, master-detail)

**1st gate run — FAIL.**

| gate | pass | detail |
|---|---|---|
| route | ✓ | 1개 라우트 응답 OK |
| types | ✓ | 에러 0 |
| static | ✓ | 위반 0 |
| lint | ✓ | 위반 0 |
| weights | ✓ | 3종 (렌더 실측) |
| sweep | ✓ | 전 폭 오버플로 0 |
| focus | ✓ | 포커스 표시 0건 누락 |
| console | ✓ | 메시지 26건 · 결함 0 |
| **a11y** | **✗** | **98 · 실패 감사 `landmark-one-main`** |
| perf | ✓ | 97 |

`landmark-one-main` is not on the promoted hard-fail audit list ([[page-brief-core]] §1), so the
dispatcher's `pass` was actually already `true` at this point — but a missing `<main>` landmark is
a real, cheap-to-fix defect, so it was fixed before freeze rather than left in a judged artifact:
the content wrapper `<div id="main-content">` became `<main id="main-content">` (its matching
closing tag too). No other change.

**Re-run after the fix — PASS, clean.**

| gate | pass | detail |
|---|---|---|
| a11y | ✓ | 100 |
| perf | ✓ | 98 |
(all other gates unchanged — ✓)

## Candidate c — "Tideline" (dark / teal / wide, calendar/board)

**1st gate run — FAIL.**

| gate | pass | detail |
|---|---|---|
| route | ✓ | 1개 라우트 응답 OK |
| types | ✓ | 에러 0 |
| static | ✓ | 위반 0 |
| lint | ✓ | 위반 0 |
| weights | ✓ | 3종 (렌더 실측) |
| sweep | ✓ | 전 폭 오버플로 0 |
| focus | ✓ | 포커스 표시 0건 누락 |
| console | ✓ | 메시지 26건 · 결함 0 |
| **a11y** | **✗** | **91 · 실패 감사 `aria-prohibited-attr` · `color-contrast`** |
| perf | ✓ | 95 |

Violation detail (direct Lighthouse re-run): (1) `color-contrast` — 7 nodes used `text-zinc-500`
(#71717b) on this candidate's dark surfaces; this catalog's established dark-surface floor for
muted/secondary text is `zinc-400`, not `zinc-500` (same class of mistake independently made by
`auto-landing-r66/a` and multiple earlier dash rounds — designer habit defaults to the light-theme
floor). (2) `aria-prohibited-attr` — the `InitialsBadge` component put `aria-label` on a plain
`<span>` with no ARIA role; a `<span>`'s implicit role (`generic`) prohibits `aria-label`/
`aria-labelledby` per the ARIA-in-HTML spec, so axe flags it regardless of the label's content.

**1-fix**: replaced all 7 `text-zinc-500` occurrences (across `FilterBar.tsx`, `BoardView.tsx`,
`CalendarView.tsx`, `DetailPanel.tsx`) with `text-zinc-400`. Added `role="img"` to `InitialsBadge`'s
`<span>` in `ui.tsx` so the existing `aria-label` is now permitted (an avatar/initials badge is a
reasonable `img`-role element).

**2nd gate run — PASS, clean.**

| gate | pass | detail |
|---|---|---|
| a11y | ✓ | 100 |
| perf | ✓ | 95 |
(all other gates unchanged — ✓)

## 생존 요약

3/3 candidates survive the hard gate (a11y 100/100/100, perf 88/98/95). a needed no 1-fix
(reassignment resolved cleanly on the first attempt); b and c each used their one 1-fix.

**§4 JUDGE result** (see DECISION.md for full transcripts): complete 3-way tie (lens1→c,
lens2→b, lens3→a). Resolved via curation-criteria's tie-break exception (lens3 ranked lens1's
pick, c, dead last) → **winner: b ("Harbor")**.
