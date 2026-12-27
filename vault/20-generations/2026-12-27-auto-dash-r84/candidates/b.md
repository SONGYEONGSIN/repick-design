# Candidate B — Benchlight

**One-line concept**: A calendar-dominant capacity console for repick's photography/grading/QA ops team — a true 7-column October 2026 month grid where every cell carries a visible scheduled/target ratio and status icon, a stage filter recolors the whole grid by processing stage, and clicking a day resolves its full staffing breakdown + roster into a side panel, without ever collapsing into the sidebar+topbar+KPI-band+split+trailing-table shell this catalog has been warned off.

Route: `/dash-evolve/r84/b`
Files: `app/src/app/dash-evolve/r84/b/{page.tsx,CapacityConsole.tsx,data.ts,hooks.ts,ui.tsx,Sidebar.tsx,Topbar.tsx,StatStrip.tsx,Sparkline.tsx,StageFilter.tsx,CalendarGrid.tsx,DayCell.tsx,DayDetailPanel.tsx,RosterTable.tsx,CommandPalette.tsx}`

## Structure

- Sidebar (brand lockup "Benchlight" + workspace switcher + nav with lucide icons + active rose pill + bottom user) + topbar (⌘K search trigger, primary CTA, notifications, avatar menu) — standard app chrome, but nothing below it matches the banned shape.
- Compact stat strip: 3 small tiles (scheduled staff-days, understaffed-day count, overstaffed-day count) + one wider tile holding a 5-point weekly sparkline. Modest height, not a full KPI band.
- 12-col grid: calendar card (`xl:col-span-8`, dominant, true 7×5 October grid with weekday header) + day-detail panel (`xl:col-span-4`) beside it on desktop, stacked below it under `xl`. The day-detail panel contains the per-stage `<dl>` breakdown AND the roster table — there is no separate trailing full-width table section.
- ⌘K command palette overlay (global, mounted only while open).

## Interactions (5, all wired)

1. **Sparkline crosshair tooltip** (`Sparkline.tsx`) — 5 weekly buttons beneath a decorative SVG line; hover or focus on any week shows the same tooltip (range + scheduled/target), keyboard-reachable via Tab.
2. **Roster sort/filter** (`RosterTable.tsx`) — real column sort (Name/Stage/Shift/Hrs) with `aria-sort` + a live text filter, inside the day-detail panel.
3. **Stage filter → recolors calendar** (`StageFilter.tsx`) — segmented `radiogroup` (All/Intake/Authentication/Grading/Photography) with roving tabindex + arrow-key navigation; changes what ratio/status each day cell shows.
4. **Selection fan-out** — see axes below.
5. **⌘K command palette** (`CommandPalette.tsx`) — jump to specific notable dates or set the stage filter; arrow-key + Enter navigation, `combobox`/`listbox`/`option` pattern, focus moves to the input on open and returns to the trigger on close via an effect whose only body is a ref read + `.focus()` calls (no state in the effect, see below).

### Selection fan-out axes (as required)
- **Axis 1 — raw id**: `selectedDate: number` in `CapacityConsole`, threaded only into `CalendarGrid`/`DayCell` for self-highlighting (`aria-pressed` + rose ring).
- **Axis 2 — resolved object**: `selectedDay = findDay(selectedDate)` resolved once in `CapacityConsole`, passed only to `DayDetailPanel` (the only component holding the full `DayPlan` + its roster).
- **Axis 3 — independent**: `activeStage: Stage | "all"` in `StageFilter`. It never reads or writes `selectedDate`; it only changes how `DayCell`/`DayDetailPanel` render their ratios, and the command palette can set it too (a third entry point into the same independent axis, never touching selection).

## Visual / font

- Dark theme throughout (zinc-950/900 surfaces, white/10 borders, zinc-50/300/400 text).
- Single accent: rose (`rose-500`/`rose-600`), used only for: the primary CTA, the active nav pill, the selected day cell, the "understaffed" status chip, and chart accents. Overstaffed/balanced/closed states stay zinc + a distinct icon shape (never color alone).
- `--font-display-grotesk` applied in exactly one place: the page's `<h1>` "Capacity Planning" (inline `style`, matching this repo's established convention for this unregistered CSS-var font). Nowhere else — not the sidebar wordmark, not day numbers, not stat values, not badges.

## 브리프에 없던 것

1. **Brand name "Benchlight"** — invented combining "bench" (staffing bench/bench strength) with "light" (photo studio lighting). Checked against `app/src/lib/works.ts` brand list and the explicit collision list in the task; not present either as an exact or near-homophone match.
2. **Fixed month: October 2026.** Weekday-of-week for Oct 1, 2026 (Thursday) was derived by hand via modular arithmetic from a known anchor (Jan 1, 2026 = Thursday), then every date's weekday was hardcoded as a literal integer in `data.ts` — no `new Date()` anywhere. Chose October for an autumn "Fall Drop" surge narrative.
3. **Stage targets by weekday type** — invented: weekday Intake 4 / Auth 3 / Grading 5 / Photo 4 (total 16); Saturday roughly half; Sunday a 1–1–1 skeleton crew with Auth closed (target 0). These numbers don't exist in any brief and were picked to produce a believable, moderately uneven staffing pattern.
4. **All 31 days' exact scheduled counts and operational notes** — hand-authored literals in `data.ts`'s `RAW` array (e.g. Oct 12–16 "Fall Drop" surge with photography lagging; Oct 26 company all-hands; Oct 30 month-end push). Chosen deliberately so the aggregate "all stages" status sometimes looks fine while a single stage (photography, Oct 12–16) is quietly in trouble — to make the stage-filter toggle demonstrably useful rather than cosmetic.
5. **Status thresholds** — invented: `<90%` of target = understaffed, `>115%` = overstaffed, else balanced; target `0` (Sunday auth) = "closed" (low-volume, not treated as a problem). Not specified anywhere, chosen to be simple and to produce a believable mix (8 under days, 3 over days, rest balanced) across the month.
6. **Staff directory (24 names) and deterministic roster assignment** — invented a fixed name pool per stage (6 intake / 5 auth / 7 grading / 6 photo) and assign each day's roster via `pool[(day.date + offset) % pool.length]` — a plain modulo rotation, not `Math.random`, so it's fully deterministic yet varies day to day. Verified by construction that no stage's daily scheduled count ever exceeds its pool size, so no day double-books the same person for the same stage.
7. **Avatars as initials-in-a-circle, not photos.** The brief's "avatar cells" requirement and the hard rule about `next/image`/fixed Unsplash IDs pushed me to sidestep images entirely rather than pick arbitrary stock-photo IDs for 24 invented people — initials avoid any photo-licensing/ID-selection judgment call.
8. **Accent shade specifics**: `rose-500`/`rose-600` for solid fills (CTA, active pill, selected stage-filter), `rose-300`/`rose-400` for text/icons on translucent `rose-500/10` chips — not specified beyond "rose", chosen for AA contrast on zinc-950/900.
9. **Spacing/sizing numbers**: day-cell `min-h` 72px (base) / 88px (sm) / 104px (md+); 44px (`h-11`) control height sitewide per the brief; main content padding `p-4`/`sm:p-6`; 12-col grid split 8/4 at `xl` (1280px) only, full-width stacked below that. None of these exact pixel values were specified; chosen to keep the calendar legible at 390px without overflow while still reading as dominant at desktop.
10. **No width cap on main content** — the brief makes capping optional ("if you cap width at all..."); I left content fluid (`flex-1`, no `max-w`) rather than compute/verify an exact 1920px gap, since I can't render the page myself to confirm pixel gaps.
11. **Discovered mid-build and fixed**: the project's `eslint-config-next` ships `react-hooks/set-state-in-effect` as an **error**, which is broader than just the literal `useMounted` anti-pattern the brief called out — it flags *any* state setter called synchronously in a `useEffect` body, including conditional ones. The original `CommandPalette` reset `query`/`highlight` state inside an effect keyed on an `open` prop; I restructured it to be mounted by the parent only while open (so a fresh mount gives clean initial state for free) and reduced its one remaining effect to pure ref reads/`.focus()` calls (no state setters at all), with focus-restore-to-trigger implemented as that effect's cleanup function. I could not run `eslint`/`tsc` myself to confirm this empirically (the task forbids it) — this is based on reading the rule's bundled source/docs directly, not a live lint run.

## Things I could not verify myself

- **Actual rendered widths at 390px** for the calendar grid and the roster table specifically — I reasoned through the Tailwind classes (`table-fixed` + `<colgroup>` percentages for the table; `min-h` without fixed widths for day cells, so they compress via the 7-column grid's own track sizing) and believe there's no overflow, but I have no way to render/screenshot the page myself to confirm pixel-for-pixel.
- **Whether `react-hooks/set-state-in-effect`'s static analysis is fully satisfied** by my restructuring — reasoned from the rule's bundled source and the official "You Might Not Need an Effect" guidance it links to, not from an actual lint run (disallowed in this task).
- **Exact AA contrast ratios** for `rose-300`/`rose-400` text on `rose-500/10` chip backgrounds over the zinc-900 card backdrop — estimated from the hex values, not measured with a contrast tool.
