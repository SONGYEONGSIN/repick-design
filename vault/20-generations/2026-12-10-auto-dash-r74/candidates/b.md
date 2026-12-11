# Candidate b — Portline Freight load board

## Concept

**Portline** is a freight-brokerage dispatch desk: a dense, spreadsheet-like load board tracking
every active and recent shipment a brokerage is moving for its shippers. The macro-skeleton is a
single dominant data grid (12 columns at full width: select, Load ID + inline expand, Shipper,
Lane, Carrier, Mode, Status, ETA, Miles, Rate, Margin, Dispatcher) sitting directly under a thin
KPI strip, with no secondary chart or detail pane competing for the viewport — a lightweight app
shell (left nav + topbar with ⌘K) frames it. Theme is true-white/zinc-50 light, with a single
emerald-700 accent used only for the brand mark, active nav pill, primary button, focus outline,
and selection/batch-bar tint. Display face is `--font-display-grotesk`, used only for the
"Portline" wordmark, the page `<h1>`, and the four KPI numbers; everything else (body, table,
badges, nav) stays on Pretendard/`--font-sans`. Exactly three rendered weights are used throughout:
`font-normal` (400, body/cell text), `font-medium` (500, labels/buttons/nav-active/badges), and
`font-semibold` (600, wordmark/headings/KPI numbers/avatar initials) — every `<th>`/`<button>` that
carries direct text has one of these set explicitly so none fall back to a browser's bold default.

Six interactions, each independently scoped:
1. **Real column sort** (`sortKey`/`sortDir`, local to `ShipmentsTable`) on ETA, Miles, Rate and
   Margin, each header pairing `aria-sort` with a visible Arrow/ArrowUpDown icon. Read only by the
   table's own render order.
2. **Real status filter** (`checkedStatuses` in `DashboardClient`, a `Set<LoadStatus>`, toggled via
   a checkbox popover) debounced 260ms into `appliedStatuses`, during which a skeleton row set
   renders instead of freezing the UI. `appliedStatuses` drives `filteredRows`, the ONE array
   passed to both `KpiStrip` and `ShipmentsTable`, so KPI sums (reduced from that same array) can
   never disagree with what the grid shows.
3. **Row selection** (`selectedIds: Set<string>`, local to `ShipmentsTable`) whose only two readers
   are the floating batch-action bar (count, "Copy load IDs" via `navigator.clipboard`, "Clear")
   and the header "select all" checkbox state — it never touches sort, filter, density, columns or
   expand.
4. **Row expand-in-place** (`expandedId: string | null`, lifted one level to `DashboardClient` only
   so the command palette can also set it when jumping to a result) toggled per-row via a chevron
   next to the Load ID; reveals a `dl`-based detail block (pickup date, commodity, equipment,
   weight, carrier cost, gross margin $, dispatch note). Independent of selection — selecting rows
   never expands them and vice versa.
5. **Density toggle** (`density: "comfortable" | "compact"`, local to `ShipmentsTable`) only swaps
   row vertical padding; it never changes row membership, order, or selection.
6. **Column-visibility toggle** (`visibleOptional: Set<"mode"|"miles"|"dispatcher">`, local to
   `ShipmentsTable`) plus a **⌘K command palette** (`paletteOpen`/internal `query`, fully
   self-contained, native `<dialog>` for focus-trap/Escape) that searches loads by id/shipper/
   carrier/lane and calls `onJumpTo` to set `expandedId` and `scrollIntoView` the matching row.

Column widths are computed, not hand-tuned: `computeColWidths()` takes the currently-visible
column list, subtracts `columns × 24px` cell padding from a 992px budget (the narrowest gated
desktop width, 1280px, minus a 240px sidebar and 48px of shell padding), allocates the remainder by
per-column weight, adds the padding back, converts to a percentage of 992px, and corrects rounding
drift onto the last column so the row always sums to exactly 100% — this re-runs live whenever a
column is toggled, so the grid never overflows or leaves a gap regardless of which optional columns
are showing. Mobile (<768px, `md:hidden`) replaces the table entirely with a card list (same
sort/filter/selection/expand state), not a shrunk table.

## Brief gaps

- **① Shell dimensions for the colgroup "available width" calculation.** The brief says to budget
  colgroup percentages against `container width − per-cell padding` but doesn't say what the
  container width actually is at 1280px (sidebar width, shell padding aren't specified).
  **② Decided:** 240px fixed sidebar + 24px padding each side (`p-6` on `<main>`), giving a 992px
  basis. **③ Why:** arbitrary but conservative — a 240px sidebar is a common dashboard convention
  (matches `w-60` in Tailwind), and choosing the narrowest gated width (1280px) as the basis means
  the table can only ever have *more* breathing room at 1366–1920px, never less, since the table is
  `w-full` and percentages are relative regardless of actual rendered width.

- **② Which non-brand colors are allowed for status semantics.** The brief fixes exactly one accent
  color (green) "used sparingly" but a load board needs several *semantic* status colors (transit/
  at-risk/delayed/delivered/cancelled) that are conceptually distinct from the interactive brand
  accent. **② Decided:** kept emerald-700 as the only *interactive/brand* color (buttons, active
  nav, focus ring, selection tint, "healthy margin" tag) and used blue/amber/red/zinc strictly for
  status badges and the margin health tags, each always paired with a distinct icon so no meaning
  rests on color alone. **③ Why:** convention from the repo's other grid-heavy candidates (e.g.
  r55/b's severity badges) and the explicit "never color alone" rule implies status needs its own
  small semantic palette separate from the one brand accent.

- **① Whether a cancelled load's margin/rate should still compute normally.** One seed row is
  `Cancelled` with `cost: 0`, which would make a naive `(rate-cost)/rate` formula read as a
  misleading 100% margin on a load that never actually shipped. **② Decided:** special-cased
  `Cancelled` rows to show "n/a" (zinc-600 + a neutral icon, never a bare color) for both the grid's
  Margin cell and the expand panel's cost/margin fields, and `line-through` + muted zinc-100 badge
  for the status itself (never a blanket row `opacity-*`, per the explicit rule against that).
  **③ Why:** correct-arithmetic requirement implies the number must mean what it claims; a
  cancelled load's "margin" isn't a real figure, so showing it would be worse than omitting it.

- **① What triggers the required loading-skeleton moment.** The brief suggests "e.g. filter apply"
  but doesn't require a specific mechanism. **② Decided:** a 260ms `setTimeout` debounce between
  the filter popover's "checked" state and the "applied" state that actually drives the rendered
  rows, showing animated skeleton rows/cards during the gap. **③ Why:** arbitrary short duration
  chosen to feel like a real async filter without being sluggish; implemented with plain
  `setTimeout`/`clearTimeout` (no `Date.now()`/`new Date()`) to stay inside the determinism rule.

- **① How many/which optional columns to make toggleable.** The brief asks for "column visibility
  toggle" as one of the interaction options but not which columns. **② Decided:** Mode, Miles, and
  Dispatcher are optional (hideable); Load ID, Shipper, Lane, Carrier, Status, ETA, Rate and Margin
  are core and always shown. **③ Why:** arbitrary judgment call — those three are the least
  decision-critical columns for a dispatcher scanning the board at a glance, so hiding them loses
  the least information.
