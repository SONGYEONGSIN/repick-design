# Candidate A — Compline (r86)

## Product / brand

**Compline** is repick's internal pricing & comps desk. repick is a resale/consignment
marketplace that grades item condition before resale; Compline is the tool its pricing
analysts use to set a defensible floor price for a category before a lot goes up for
sale, by benchmarking live external resale listings ("comps") against repick's own
A–D condition-grading scale. The working lot in this build is the **Outerwear —
Technical Fleece & Shells** category, with 31 hand-authored comps spanning six resale
channels (StockX, GOAT, Grailed, Poshmark, eBay, The RealReal).

## Composition

Standard app shell — left sidebar (brand lockup "Compline" + workspace/category
switcher + 5-item nav + analyst identity footer), topbar (⌘K search button, "Add comp"
primary action, notifications bell, account menu) — wrapping a **3-pane trading-terminal
body**, which is the entire page content (no KPI tile row, no trailing table):

- **Left rail (320px fixed)** — `CompRail`: a real, client-side sortable/filterable
  list of comps (channel + grade badges, title, SKU, price, days-on-market), with a
  search field, grade-chip filter, and a Price/Days/Grade sort toggle. It receives only
  `comps` and an `onPin` callback — no pin-related prop at all, so it can never
  highlight the pinned row.
- **Center pane (flex-1)** — `ScatterChart`: a generative SVG scatter of price (y) vs.
  days-on-market (x). Grade tiers are told apart by **marker shape** (circle / square /
  diamond / triangle), not color alone, tinted by grade. The pricing floor is drawn as
  a persistent dashed line + label ("Floor · $…"), and two outliers — the stalest
  premium-grade listing and the fastest high-price sale — are called out with
  persistent on-chart text, not hover-only.
- **Right pane (320px fixed)** — `Inspector`: the single consumer of the fully-resolved
  pinned comp object (title, SKU, grade/channel badges, price with floor delta, a
  `dl` of days-on-market/channel/seller-rating meter, condition notes, a category
  price-trend sparkline, and the exclude/restore action).

Below `xl` (1280px), the three panes collapse into a tri-tab segmented switcher
(Comps / Chart / Detail) instead of stacking vertically, so nothing overflows at
390px; at `xl`+ all three render side by side with no page-level scroll (each pane
scrolls internally). No width cap is applied anywhere — the row is fluid flex, so it
fills the viewport from 1280px up through 1920px+ without a guessed max-width.

## Selection architecture (as specified)

- Clicking a rail row **or** a scatter point calls the same `pinComp(id)`.
- `ScatterChart` receives only the raw `pinnedId` string, used solely to draw a ring
  around the matching point.
- The fully-resolved `Comp` object is passed to exactly one place: `Inspector`.
- `CompRail` receives `comps` and `onPin` only — never `pinnedId`, never the resolved
  object — so it stays independently sorted/filtered and never highlights the pinned
  row.
- Hovering a scatter point sets a local, component-internal `hoveredId` that drives an
  ephemeral crosshair + tooltip; it never calls `onPin` or touches `pinnedCompId`.

## Interactions implemented (6, all real `'use client'` state, `motion-reduce`-gated transitions)

1. **Scatter hover crosshair + tooltip** — dashed crosshair lines and an HTML tooltip
   keyed off local `hoveredId`. Each point is a keyboard-focusable `<g tabIndex={0}
   role="button">` with a descriptive `aria-label`; `onFocus`/`onBlur` drive the same
   tooltip as `onMouseEnter`/`onMouseLeave`, so it's reachable without a mouse, not
   just mouse-hover.
2. **Rail sort/filter** — live search (title/SKU), grade-chip multi-filter, and a
   Price/Days/Grade sort toggle with direction flip, all recomputed via `useMemo` over
   the real comp array.
3. **Click-to-pin** — from rail row or chart point, per the architecture above.
4. **Period toggle (30D/90D/All time) + grade-tier legend toggle** — both recompute
   the chart: the period filter changes which comps are plotted *and* re-derives the
   floor price and the two outlier callouts from the filtered set; the legend toggle
   (which doubles as the shape legend) hides/shows tiers without touching the floor
   calculation, since tier visibility is a display preference, not a pricing policy
   change.
5. **Exclude / restore a comp from the floor calculation** — a destructive-feeling
   action gated behind an inline confirm step in the Inspector ("Exclude this comp...
   Cancel / Exclude comp"); excluded comps move into a collapsible "Excluded from
   floor calc" section in the rail with a one-click Restore.
6. **Add comp listing** — the topbar's primary action opens a small popover form
   (title, grade, channel, price, days) with inline validation; submitting appends a
   new comp to the shared array, auto-pins it, and switches the mobile view to Detail.

## Typography

Pretendard (`--font-sans`) everywhere except two elements: the sidebar wordmark
"Compline" and the page's one `<h1>` ("Comp desk"), both set in
`font-[family-name:var(--font-display-mono)]`. Nothing else — not axis labels, not
rail rows, not per-comp figures — uses the display face. Exactly three rendered
Tailwind weights across the whole route (`font-normal` / `font-medium` /
`font-semibold`; verified by grep, zero `font-bold` anywhere). All numbers
(`$`, days, percentages) are Pretendard with `tabular-nums`; none are in
`--font-mono`. `--font-display-wide` is not referenced anywhere.

## Completeness vs. commercial SaaS references

- True-white canvas, `zinc-50`/`zinc-100` hairlines, single indigo accent — no
  secondary hue anywhere (grepped and confirmed; lower grades differentiate by shape +
  zinc tint, not a second color).
- Component system in separate files: `Card`, `GradeBadge`/`ChannelBadge`/
  `ExcludedBadge`, `Meter` (progress), `Sparkline`, segmented control (period toggle),
  tri-tab switcher (mobile panes, `role="tablist"`/`role="tab"`), dropdown/popovers
  (notifications, account, add-comp).
- Focus-visible only ever pairs with a real visible `outline-*` style, never a bare
  `ring-*`, and the one `outline-none` input is paired with a visible
  `focus-within:border` change on its wrapper, not a dueling `focus-visible:outline-*`
  on the same element.
- `dl > div > dt/dd` nesting is exactly one level in the Inspector; icons sit inside
  `dt` itself, never in a sibling wrapper.
- No `<table>` anywhere: the rail doubles as the chart's accessible tabular fallback
  (same price/grade/days/channel fields), per the chart decision-rule's suggestion —
  this also means the structurally-banned "trailing full-width sortable table" simply
  doesn't exist in this build.
- No raw `<img>`/`next/image` at all — avatars are initials badges, so the
  avatar-wrapper/broken-image pitfall doesn't apply.
- Deterministic data throughout (no `Math.random`/`Date.now`/`new Date()`); floor
  price and outlier picks are pure functions over the comp array, re-verified by hand
  for the 30D/90D/all periods to confirm they move sensibly.
- Contrast self-audited against the surface-tone-conditional floors (`zinc-500` on
  white/`zinc-50`, `zinc-600` on `zinc-100`+); one `text-zinc-400`-on-`zinc-50` legend
  chip and one `placeholder:text-zinc-400` were caught in self-review and bumped to
  `zinc-500`.
- All UI text, including every error/empty/confirm string, is English only.

## 브리프에 없던 것

- ① Exact rail/inspector pane widths (brief gives only the rail's 300–340px range).
  ② Rail = 320px (`w-80`), Inspector = 320px (`w-80`) for symmetry.
  ③ Arbitrary within the given range; picked the round Tailwind `w-80` step rather than
  the max (340px) to leave more room for the chart at 1280px (measured: sidebar 256 +
  rail 320 + inspector 320 + ~64px padding leaves ~320px for the chart at the 1280px
  floor, vs. ~280px at 340px panes).
- ① Whether the 3-pane row ever gets a max-width cap. ② No cap at all — the row stays
  pure fluid flex from 1280px to 1920px+. ③ The brief's own ultra-wide-cap guidance says
  "if you cap at all" and requires computing the cap from the shell's real available
  width; since this archetype's chart pane is explicitly meant to be the page's center
  of gravity and grow with the viewport, not capping it is the more defensible reading
  of "fluid content, no excessive max-w."
- ① Below which breakpoint the 3-pane layout should collapse to single-pane mobile
  view. ② Collapses below `xl` (1280px), not `lg` (1024px). ③ Arbitrary but
  load-bearing: at `lg` (1024px) sidebar(256)+rail(320)+inspector(320)+padding(~64)
  already consumes ~960px, leaving only ~64px for the chart — unusable. 1280px is also
  one of the brief's own required test widths, so gating there means the 3-pane layout
  is never tested below its own worst case.
- ① How the chart should stay legible at both 390px mobile and 1920px desktop without
  a fixed viewBox. ② Measured the chart's actual wrapper width via `ResizeObserver` and
  rebuild the SVG's `viewBox` to that pixel width every resize, instead of a fixed
  viewBox stretched by `width:100%`. ③ Convention from responsive-chart practice (D3/
  Observable-style "measure then draw"): a uniformly-scaled fixed viewBox would make
  axis text shrink illegibly small on mobile or balloon oversized on a 1920px pane: this
  keeps text a constant, legible pixel size at every width.
- ① Which two points count as "notable outliers" and how that's decided when the
  period/tier filters change which points are even visible. ② A pure function
  (`pickOutliers`) that re-derives the stalest premium-grade point and the
  fastest-selling high-price point from whatever's currently visible, rather than
  hardcoding two comp ids. ③ Arbitrary definition of "notable," but deliberately
  recomputed rather than hardcoded so the period toggle's "recomputes the chart"
  requirement is genuinely satisfied instead of cosmetic.
- ① What the floor-price formula actually is (brief says "set a defensible floor
  price" but not the statistic). ② 12th-percentile price among non-excluded grade-A/B
  comps within the active period. ③ Arbitrary choice of a low percentile over min/
  median — a plain minimum is too sensitive to one cheap outlier comp, a median
  ignores that a floor should sit near the cheap end of the "good condition" band; a
  low percentile is a common real-world pricing-floor convention that splits the
  difference.
- ① Whether excluding a comp should hide it from the rail or just visually flag it.
  ② Comps stay in the rail's main results when active; once excluded they move to a
  separate collapsible "Excluded from floor calc" section with a Restore button,
  rather than disappearing or staying inline with a badge. ③ Arbitrary, chosen to avoid
  nesting a second `<button>` (Restore) inside the row's own `<button>` (pin), which
  would be invalid interactive-in-interactive HTML.
- ① Whether the mobile single-pane switcher should be a full ARIA tabs widget
  (`role="tablist"`/`tab`/`tabpanel` with roving tabindex) or a simpler toggle.
  ② Implemented `role="tablist"`/`role="tab"` with `aria-selected`/`aria-controls` on
  the controls, but deliberately did **not** add `role="tabpanel"` to the content divs
  or `aria-labelledby` back-references. ③ Arbitrary engineering trade-off: the tab
  buttons are hidden (`xl:hidden`) at wide viewports, and an `aria-labelledby` pointing
  at a `display:none` element loses its accessible name in some browsers — simpler to
  give each pane its own always-present `<h2>` and skip the `tabpanel` back-reference
  than ship a width-dependent accessibility regression.
- ① Currency for this resale-marketplace product (repick's origin wasn't specified as
  US- or KR-market in this round, and all UI text must stay English-only regardless).
  ② USD (`$`) via `Intl.NumberFormat`. ③ Arbitrary, but avoids the brief's explicit
  "₩ must render in Pretendard, never mono" caveat entirely by not using ₩ at all,
  since the six comp channels listed (StockX, GOAT, Grailed, Poshmark, eBay, The
  RealReal) are all USD-denominated US resale marketplaces.
