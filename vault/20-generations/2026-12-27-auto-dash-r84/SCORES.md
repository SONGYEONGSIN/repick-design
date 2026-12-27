# SCORES — auto-dash-r84

Frozen source hashes (before gate, all files under each route concatenated + shasum):
- a: `af090c205fdfdb18f8f42bc313aa1558a357654e`
- b: `9f387daacd40f7ff06278d7ce77488f004b736ff`
- c: `8073acb4c8d69bdd8a2b3ab1f2f1adc1cf3d83dc`

## Candidate a — "Backstop" (feed-centric trust & safety console)

1st attempt: **fail** — `sweep` page-overflow 53px@390 (Topbar search button used `w-full max-w-xs` instead of `flex-1 min-w-0`, so it didn't shrink in the flex row and pushed the bell/account-menu cluster off-screen) + `cell-overlap` 2px@1264 (QueueRail "Breach"↔"Avg hrs" header buttons bled into each other at the narrowest card width) + `a11y` 96 `target-size` (Sparkline's 14 per-day hit-target buttons were 14px×40px, far under the 24×24 minimum, with zero spacing between them).

**1-fix** (orchestrator-diagnosed and fixed directly): Topbar search button → `flex-1 min-w-0` (+ `sm:max-w-xs` cap). QueueRail header buttons → `min-h-6 flex-wrap` (drops the sort icon to a second line instead of bleeding sideways) + rebalanced colgroup (28/20/26/26%). Sparkline → replaced the 14 tiny per-point buttons with one full-width pointer+keyboard-driven hit region (`onPointerMove` computes nearest index; `ArrowLeft`/`ArrowRight` for keyboard), preserving the same crosshair-tooltip interaction with a single, comfortably-sized (≫24×24) target.

Re-gate: **pass** — a11y 100, perf 95, all 10 gates clean, 0 violations.

## Candidate b — "Benchlight" (calendar-centric capacity console) — ELIMINATED

1st attempt: **fail** — `lint` `react-hooks/refs` (`hooks.ts:38`, `handler.current = onTrigger` assigned during render) + `sweep` `table-overflow` 1280→1440px (9px→1px, `table#0` = RosterTable; `scrollWidth > clientWidth` on the table itself because "Authentication"/"Photography" stage labels and "Afternoon" shift labels didn't actually fit their allotted `colgroup` percentage at this card's real width, ~268px, despite `overflow-hidden`+`text-ellipsis` on the `<td>`) + `a11y` 100 `label-content-name-mismatch` (Topbar account-menu button, visible "JL" vs `aria-label="Account menu, Jordan Lee"` — not a literal substring).

**1-fix** (orchestrator-diagnosed and fixed directly): `hooks.ts` ref assignment moved into its own `useEffect`. RosterTable → added short-form stage/shift labels (already half-present as an unused `STAGE_META[...].short` field) rendered `aria-hidden` + `sr-only` full label + `title` tooltip, and rebalanced colgroup (34/24/24/18%). Account-menu `aria-label` → `"JL, account menu for Jordan Lee"`.

Re-gate: **fail again, same named audit** — `lint` and `sweep` fully resolved, but `a11y` `label-content-name-mismatch` **re-failed** on a different, pervasive instance never surfaced by the original diagnosis: `StatusChip`'s `· {STATUS_META[status].label}` span (visible at `md:` breakpoint and up) renders a literal "·" bullet that isn't present in `DayCell`'s `aria-label` string, failing the audit on essentially every one of the 31 day cells at desktop widths (plus a second, separate instance on the Topbar search button, whose `aria-label="Search or jump to a day…"` omits the visible `⌘K` kbd hint). Per §3 ("재실패 시 탈락") and this repo's own established precedent (e.g. `auto-dash-r82/a`, `auto-dash-r80/a`), a re-failure of the same named audit after the one allowed fix attempt is elimination, regardless of whether the specific failing node differs from the first attempt. **ELIMINATED — judge panel not entered.**

Both newly-diagnosed root causes (the `·` separator in `StatusChip` not mirrored into `DayCell`'s `aria-label`, and the search button's missing `⌘K` substring) are precisely identified; queued to `reassign-queue.md` with both fixes specified.

## Candidate c — "Baleworks" (master-detail vendor console)

1st attempt: **fail** — `a11y` 98, `label-content-name-mismatch` (Topbar account-menu button, visible "HC" vs `aria-label="Account menu, Hana Cho"` — same defect class as b's, same component shape, independently reproduced in a third mutually-blind designer instance this round) + `landmark-one-main` (non-promoted, recorded-only).

**1-fix**: `aria-label` → `"HC, account menu for Hana Cho"`.

Re-gate: **pass** — a11y 98 (`landmark-one-main` remains, not in the promoted hard-fail list — recorded only, matches `page-brief-core` §1's explicit design), perf 95, 0 violations.

## Hard-gate table (post-fix state for survivors)

| gate | a | c |
|---|---|---|
| route/types/static/lint | pass | pass |
| weights | 4종 (기록) | 3종 (기록) |
| sweep | pass (오버플로 0) | pass (오버플로 0) |
| focus | pass | pass |
| console | pass | pass |
| a11y | 100 | 98 (landmark-one-main, 기록전용) |
| perf | 95 (기록) | 95 (기록) |

2 생존 후보(a, c) → 전체 3렌즈 judge 패널 진입.

## 타깃 파라미터
target: dash · BRIEF: dash-brief-v3.md · variety: theme=dark(전원, light 2주 연속 사용으로 금지) / accent a=orange b=rose c=indigo(전원 상이) / face a=`--font-display-wide` b=`--font-display-grotesk`(elim) c=none(mono 전회 사용으로 제외)
