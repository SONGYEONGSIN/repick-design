# Candidate b — Veridex

**One line:** Veridex is repick's condition-grading QA console — a hero + inline-stat workbench where the single north-star figure, **grade match rate** (94.2%), leads the page with its supporting counts woven directly into the same band, above one dominant "where overrides land" delta-distribution chart and a sortable review queue.

**Brand:** Veridex (an internal repick tool — workspace switcher reads "repick Grading QA / repick Authentication / repick Trust & Safety").

**Domain:** repick's condition-grading QA ops team monitors how often the AI's initial condition grade for a resold item (electronics, apparel, bags & accessories, watches & jewelry) matches the human QA reviewer's final verified grade. The north-star KPI is **Grade Match Rate** — matched / resolved reviews, with no override needed. This is distinct from a pricing/comp terminal (repick already has one, `/dash/d52` "Floorline", which uses AI grading *confidence* as an input to price comps) — Veridex is about the AI-vs-human grading agreement itself, for the QA/ops team, not pricing.

## Stack of components / interactions

- **App shell**: `NavRail.tsx` (sidebar — brand lockup, workspace switcher popover, icon nav with active pill + badge, user footer) + `HeaderBar.tsx` (topbar — ⌘K search button, primary action, notifications popover, account popover, all controls `h-11` / 44px) + mobile drawer (`role="dialog"`, backdrop click + Escape to close).
- **Component system** (`kit.tsx`): `Panel`/`PanelHeader`, `Eyebrow`, `Pill`/`StatusPill` (own status icon map), `SegmentedTabs`, `MeterBar`, `TrendLine` (sparkline SVG, trig coords rounded via `round2`), `PersonAvatar` (`next/image`, fixed Unsplash photo ids), `useClickAway`.
- **Hero band** (`HeroStrip.tsx`): big `94.2%` north-star figure + 14-day sparkline, four inline stat chips (resolved / pending / overridden / total graded) woven into the same band — explicitly not a separate 4-card KPI row — plus a pinned-item status chip.
- **Dominant visualization** (`DeltaChart.tsx`): a grade-delta distribution chart (−2/−1/+1/+2 buckets: "major/minor under-grade", "minor/major over-grade"), deliberately excluding the Δ0 "matched" bar (it would dwarf the others on a linear scale) — that count is instead always printed as persistent text in a callout above the bars. Each bar has a persistent count + % label beside it (visible before any hover). Hovering/focusing a bar draws a horizontal crosshair guideline across the plot plus a tooltip with the bucket's definition — keyboard-accessible via native button focus. Bar hit-targets are the full 196px plot height (not just the thin visual fill), so low-count buckets keep a ≥24×24px click/focus target.
- **Supporting panel** (`CategoryBoard.tsx`): per-category match rate with a meter bar + 7-day trend sparkline + pending badge, sharing the chart's category scope.
- **Review queue table** (`QueueTable.tsx`): sortable (`aria-sort` on Submitted / AI grade / SLA, with a hand-built grade-rank map so "A-" sorts correctly relative to "A"/"B+"), status-filterable (segmented chips), avatar cells, `table-fixed` + `<colgroup>` % widths (no `min-w` anywhere), a separate stacked card list below `md` instead of a second `overflow-x-auto` scroller.
- **Command palette** (`QuickFind.tsx`): ⌘K, searchable across nav / categories / queue items, arrow-key + Enter navigation via `aria-activedescendant` (option buttons are `tabIndex={-1}`, not separately tabbable), Escape/backdrop to close, visible focus on the input itself (no `outline-none` anywhere).
- **Interactions implemented** (5 of the 5 listed): ① chart hover crosshair tooltip, keyboard-accessible via focus ② real table sort + status filter ③ category segmented toggle (shared by chart + category panel) ④ selection → synced multi-widget update (see below) ⑤ ⌘K command palette.
- **Primary action**: "Review next escalation" in the topbar is wired to pin the item furthest past SLA (`RPK-48271`, 18h over) and scroll the queue into view — not a dead CTA.

## Multi-axis selection-sync, traced

Two **independently-scoped** state slices, verified by reading the actual wiring in `AppFrame.tsx` / `DeltaChart.tsx`, not just asserted:

1. **Pin (persisting, click-driven)** — `pinnedId` lives in `AppFrame.tsx`, written only by `QueueTable`'s row-pin button (or the topbar's primary action, or the palette's item command). Its only reader is `HeroStrip`'s pinned-item chip. It is a `string | null` keyed by queue-item id.
2. **Hover/focus crosshair (ephemeral)** — `hoveredBucket` is declared with `useState` **inside `DeltaChart.tsx` itself** and never passed as a prop to or from any parent. It is a `DeltaBucket | null` (one of `-2|-1|1|2`), written only by that bar's own `onMouseEnter/Leave/Focus/Blur`, and read only by that same chart's own tooltip/guideline. It cannot be confused with the pin: different component, different type, never lifted.

A third, separate toggle — `selectedCategoryId` (`CategoryId | "all"`) — is shared only between `DeltaChart` and `CategoryBoard` (the view-toggle interaction, ③), and is itself independent of both axes above: selecting a queue row never changes it, and hovering a chart bar never touches it.

## Theme / typography

Dark only (zinc-950 app ground, zinc-900 panels, `border-white/10`, text floors at zinc-50/zinc-400 — confirmed no `-500`/`-600` anywhere via grep). No display typeface — `--font-sans` (Pretendard) everywhere, exactly three rendered weights (`font-normal`/`font-medium`/`font-semibold` only — confirmed via grep, no `font-bold` anywhere in the route).

**Accent: `#14B8A6` (teal).** Hand-computed WCAG contrast, both directions, against the fill:

| Pair | Ratio | AA (4.5:1 normal text) |
|---|---|---|
| white `#FFFFFF` text **on** `#14B8A6` fill | **2.49:1** | fails |
| ink `#09090B` text **on** `#14B8A6` fill | **7.99:1** | passes (AAA too) |
| `#14B8A6` used as text **on** `#09090B` bg | **7.99:1** | passes |
| zinc-400 `#A1A1AA` **on** `#09090B` bg (floor check) | **7.76:1** | passes |

Decision made from that math, not assumed: every solid teal fill in the route (the topbar's primary button, active `SegmentedTabs` state, the delta chart's bars) pairs with `#09090B` ink text/icons, never white — white-on-fill was computed and rejected outright, not by a hair. Verified by hand with the standard WCAG relative-luminance formula (and double-checked with a throwaway Node script during design, not left in the repo).

## 1920px cap math

Sidebar is a fixed `w-[272px]` (visible at `lg:` / 1024px+). Main content padding is `xl:px-8` (32px/side) from the `xl` breakpoint (1280px) upward, with no larger breakpoint override — so at 1920px viewport the padding is still 32px/side.

- Available content width at 1920px = `1920 − 272 (sidebar) − 32 − 32 (padding) = 1584px`.
- Cap: `max-w-[1680px]` on the content container — chosen because it **exceeds** that 1584px figure, so it doesn't engage at 1920px at all; the gap between content's right edge and the viewport at 1920px is exactly the 32px page padding (≤40px, as required).
- The cap only starts constraining content once `viewport − 272 − 64 > 1680`, i.e. past roughly **2016px** viewport width — a genuinely "ultra-wide" threshold, derived from this shell's own numbers rather than copied from another round.

## Dedup check

Grepped before locking the name/domain:

- **Brand name** — `grep -ril "Veridex" app/src/app/dash-evolve app/src/app/dash vault/20-generations` → **no hits** anywhere in the catalog (also checked "Gradeline", "Calibrae", "TrueGrade", "GradePulse", "Gradewell", "Veriscore" as backup candidates — all clean too, before settling on Veridex).
- **Domain concept** — `grep -ril` for `"grade match"`, `"grading accuracy"`, `"condition grading"`, `"grade delta"`, `"override rate"`, `"authentication pass rate"`, `"QA override"`, `"grading ops"`, `"condition QA"` across `app/src/app/dash-evolve`, `app/src/app/dash`, and `vault/20-generations`:
  - `"condition grading"` appears only in **landing-page** candidates (r29, r37, r38) — a different artifact type (marketing copy for the product), not a prior dashboard, so no overlap.
  - A broader grep for `grading|override` across dash concept notes surfaced several *unrelated* uses of those two generic words (r14 Harborline/support tickets, r20 Fathom/trading desk, r21 Flowline/inventory forecast, r23c repick pickup scheduling, r26 Auditlane/*supplier* defect-severity QA, r33c/r38b/r48b/r62c/r71c/r76c/r77a — incident, revenue-variance, editorial, call-intelligence, vendor-security, infra-latency, expense-reconciliation consoles). None of these are about AI-vs-human **condition-grading agreement** for resale items; "Auditlane" (r26) is the closest in spirit (a QA/defect console) but for *supplier manufacturing* defects, not resale-item condition grading, and has no north-star match-rate metric.
  - Checked `/dash/d52` ("Floorline") specifically since it also touches AI grading: it's a **comp-pricing terminal** that uses AI grading *confidence* as one input column to price comparisons — a different job (pricing) from Veridex's job (QA agreement monitoring), confirmed by reading `CenterTerminal.tsx`/`CompTable.tsx`.
  - **r21 Flowline** ("hero + inline-stat workbench" layout, no 4-KPI row) is the one prior use of this exact macro-bucket variant I found — but it's from r21, well outside the r75–r79 "last 5 rounds" exclusion window this round's brief sets, so it remains an allowed choice for r80.
- No literal brand-name or domain-concept collision found; proceeded with Veridex / Grade Match Rate.

## Files

All under `app/src/app/dash-evolve/r80/b/`: `page.tsx`, `AppFrame.tsx`, `NavRail.tsx`, `HeaderBar.tsx`, `QuickFind.tsx`, `HeroStrip.tsx`, `DeltaChart.tsx`, `CategoryBoard.tsx`, `QueueTable.tsx`, `kit.tsx`, `theme.ts`, `data.ts`.
