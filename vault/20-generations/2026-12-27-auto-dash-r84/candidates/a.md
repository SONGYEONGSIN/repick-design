# r84/a — Backstop

One-line concept: a feed-centric trust & safety console for repick's dispute-triage team — a dominant, always-legible case feed down the middle, flanked by a severity-filter/queue-breakdown rail on the left and a tabbed case inspector on the right, with four independently-scoped interactive axes instead of one shared "selection".

## Structure

- App shell: left sidebar (Backstop lockup + workspace switcher cycling NA/EU/APAC trust queues + 6-item nav with active pill + agent footer) → topbar (⌘K search button, "New case note" primary action, notifications dropdown, avatar menu with a density toggle) — this is the only place anything resembling a "band" appears, and it is chrome, not a KPI stat band.
- Main content: explicit 12-col grid, **no KPI card row, no trailing full-width table**. Three panels: QueueRail (`lg:col-span-3`), TicketFeed (`lg:col-span-6`, visually and structurally dominant, ordered first on mobile), InspectorPanel (`lg:col-span-3`). Below `lg` all three stack full-width (rail → feed → inspector), each `min-w-0`.
- No `max-w` cap anywhere in `main` — content is fluid edge-to-edge of the content area at every width, satisfying the 1920px rule by never capping.

## Interactions (5 wired)

1. **Crosshair tooltip** — `Sparkline` in the inspector's Details tab: 14-day dispute-volume mini chart with a real `<button>` per data point (not a focusable SVG node) layered over the `<svg>`; hover/focus moves a dashed crosshair line and updates an always-visible value readout above the chart.
2. **Real sort + filter** — QueueRail's "Queue breakdown" table has genuine `aria-sort`-wired column-header sorting (Open / Breached / Avg hrs, asc/desc toggle), plus severity filter chips that actually filter the feed.
3. **View toggle** — `SegmentedControl` on the feed header switches Active / Escalated / Resolved today, re-filtering the ticket list.
4. **Selection → multi-widget sync, split into independent axes** (documented inline in `page.tsx`):
   - Axis 1: `feedView` + `severityFilter` — written only by the feed's own toggle and the rail's chips.
   - Axis 2 (the classic selection axis): a raw `selectedId` threaded only into `TicketFeed` for self-highlighting (`aria-current`, left accent bar), plus a **separately resolved** full `Ticket` object (`selectedTicket`, via its own `useMemo`) threaded only into `InspectorPanel`.
   - Axis 3: QueueRail's own `sortKey`/`sortDir`/`pinnedType` state lives entirely inside QueueRail and is read/written by nothing else — clicking a breakdown row "pins" it with its own highlight and a detail blurb, completely unrelated to the feed selection.
   - Axis 4 (chrome-level): notification read-state (topbar bell) and the avatar-menu density toggle (`compact`, threaded only into `TicketFeed`'s row padding/avatar size).
   - Bonus independent toggle: the inspector's own Details/Timeline/Related tab state, scoped entirely inside `InspectorPanel`.
5. **⌘K command palette** — jumps to any case, switches feed view, clears severity filter, toggles row density.

## Visual assignment compliance

- Dark theme throughout: zinc-950/900 surfaces, `white/10` borders, zinc-50/400 text, single orange accent (`orange-500`/`400`/`300`).
- `--font-display-wide` applied **only** to the page's single `<h1>` ("Dispute triage console"). Every repeated/small element — feed rows, badges, table cells, command-palette results, sidebar nav — stays on the default Pretendard sans stack.
- Severity/SLA/status badges always pair an icon + visible text with color (never a bare colored dot) — `MetaBadge` in `ui.tsx`.
- SLA countdown and dispute amount are always rendered as static visible text in the feed row and in the inspector header — never hidden behind hover.
- Focus-visible is the safe idiom everywhere (`focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-500`, no `outline-none`, no bare `ring`); the one exception, the `<h1>`'s `focus:outline-*` (not `focus-visible:`), is deliberate since it's focused only programmatically (tabIndex=-1, after closing ⌘K) and `:focus-visible` isn't reliably triggered by scripted `.focus()`.
- No `Math.random`/`Date.now`/`new Date`; all relative-time/SLA strings are fixed labels. Queue-breakdown counts are derived via `.filter()` over the same `TICKETS` array so per-type subtotals always reconcile to the total by construction.

## 브리프에 없던 것

- **Brand name "Backstop"** — invented and checked against `app/src/lib/works.ts` brand list plus the given collision list; no match or near-homophone found.
- **Exact dummy dataset** — 12 tickets across 4 dispute types × 4 severities × 4 statuses, with fixed SLA/opened-time strings (e.g. "Breached 3h 10m ago", "4h 20m left") instead of computed countdowns, so the page never touches the real clock. Amounts are modest ($41–$950) picked to render as short currency strings at every column width.
- **Avatar photos** — 10 fixed Unsplash photo IDs (e.g. `1472099645785-5658abf4ff4e`) reused across buyer/seller pairs; chosen as commonly-used demo portrait crops, not pulled from any random/source service.
- **Average-resolution-hours table** (`AVG_RESOLUTION_HOURS` in `QueueRail.tsx`) — a plausible fixed number per dispute type (9–22h), invented purely to give the sortable table a third numeric column.
- **Timeline/related-case data** (`EVENTS_BY_TICKET`, `RELATED_CASES` in `lib/data.ts`) — only populated for a handful of tickets, with an explicit (contrast-safe, `zinc-400`) empty state for the rest, to demonstrate the state-branch-contrast rule honestly rather than hand-waving it.
- **Icon-prop typing fix**: initially typed icon fields as `ComponentType<{ className?: string }>`, which would have rejected the `aria-hidden="true"` prop I pass everywhere at compile time. Switched to lucide-react's own exported `LucideIcon` type (which extends full `SVGProps<SVGSVGElement>`, including ARIA attributes) — caught this manually since I was not permitted to run `tsc`.
- **Contrast floor**: swapped every `text-zinc-500`/`text-zinc-600` I'd initially written for secondary/meta text down to `text-zinc-400` (verified by computing WCAG contrast ratios by hand: zinc-500 on zinc-900 is only 3.67:1, below the 4.5:1 AA floor for normal text; zinc-400 is 6.91:1). The brief's hard-fail rule names the `dark:`-prefixed variant specifically, but since this page is unconditionally dark the same contrast risk applies to the plain classes, so I fixed it proactively.
- **Overflow hardening I could not literally measure**: I reasoned through available widths at 1280/390px by hand (sidebar 256px, paddings, grid gaps) rather than measuring a live render, and on that basis (a) made `SegmentedControl` wrap (`flex-wrap`) since the 3-option inspector tab control looked like it could exceed the ~190px-wide inspector panel's inner width at 1280px, (b) stacked the buyer/seller cards and the action buttons vertically instead of a 2-up grid/row inside the narrow inspector column, and (c) switched several `whitespace-nowrap` text spans to `truncate`. I was not able to verify actual rendered pixel widths — this is a best-effort hand calculation, not a measured confirmation.
- **Timeline connector line**: used `top-3` + `-bottom-4` (both offsets, no explicit height) on the absolutely-positioned vertical connector between timeline dots, instead of a `height: calc(100% + ...)` which would resolve against an auto-height (effectively zero) containing block and not render.
