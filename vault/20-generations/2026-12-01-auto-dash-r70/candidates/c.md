# Candidate c — Thresh

**Thresh** is an internal talent-acquisition console for a recruiting/ATS team. A five-column
kanban pipeline board (Sourced → Screened → Interview → Offer → Hired) is the page's main
character; above it, a header strip carries the dominant visualization — a generative-SVG hiring
funnel whose stage counts and conversion rates are printed as permanent text, never hover-only.

Route: `app/src/app/dash-evolve/r70/c/page.tsx` (+ `ThreshClient.tsx`, `components/*`, `lib/data.ts`
in the same folder).

## Macro layout

- **App shell**: left sidebar (brand lockup + workspace switcher + 5-item nav with an active pill +
  bottom user menu) and a sticky top bar (⌘K search button, "Add candidate" primary action,
  notifications popover, avatar menu). Mobile collapses the sidebar into a drawer. All header
  controls are 44px (`h-11`).
- **Header strip**: the Hiring Funnel card — an 8/4 split on `lg+` (chart + permanent labels on the
  left, a single drill-down inspector panel on the right), stacked on narrower viewports.
- **Filter bar**: free-text search + department chips + recruiter chips, one shared filter feeding
  the funnel, the board and the list view identically.
- **Pipeline section**: an h2 + a Board/List segmented-control toggle, then either the kanban board
  or the sortable table — only one is ever mounted at a time.
- **Layout is fluid** (`min-w-0` throughout, no forced wrapping) with a `max-w-[1660px]` outer cap.
  That number is not a guess: this shell's sidebar is 256px (`w-64`) and the main content's own
  horizontal padding is `lg:px-8` (32px each side), so at 1920px viewport width the available
  content width is `1920 − 256 − 64 = 1600px`. A cap of 1660px sits above that, so it never actually
  engages at 1920px — the flex content simply fills its natural 1600px, leaving only the page's own
  padding as margin, exactly the "≤40px of slack beyond padding" rule asks for. (This is the same
  sidebar/padding shell dash-brief-v3 uses for its own worked example, so the same number applies.)
- Kanban columns never create a second page-level horizontal scroller: they wrap in
  `grid-cols-1 sm:grid-cols-2 xl:grid-cols-5` and each column scrolls its own card list vertically
  (`max-h-[...] overflow-y-auto`). The list view's table has zero horizontal scrollbar on desktop
  (`table-fixed` + `<colgroup>` percentages that sum to 100, with `min-w-[760px]` on the `<table>`
  element itself, never on a `<td>`); only at narrow widths does its wrapper scroll, and since board
  and list are mutually exclusive in the DOM, the page is never carrying two wide scrollers at once.

## Domain & data

44 deterministic candidates (hand-written names, no `Math.random`/`Date.now`/`new Date`), cycling
through 5 departments, 4 recruiters and 4 sources via plain modulo arithmetic. Snapshot counts by
current stage: Sourced 20 · Screened 12 · Interview 7 · Offer 3 · Hired 2 (sums to 44, matching the
board's own column counts by construction).

The funnel does **not** reuse those snapshot counts directly — it shows the classic recruiting-funnel
semantic, "reached this stage or further," computed as a running sum of the snapshot counts from
each stage onward: Sourced 44 · Screened 24 · Interview 12 · Offer 5 · Hired 2. Conversion
stage-over-stage: 55% (Screened/Sourced), 50% (Interview/Screened), 42% (Offer/Interview), 40%
(Hired/Offer); overall Sourced→Hired conversion is 5%. Both numbers come from one function,
`computeFunnel`, that reads the exact same candidate array the board renders — there is no second,
hand-maintained total anywhere that the funnel and the board could drift apart from.

A candidate is flagged **stalled** when their days-in-current-stage exceeds a per-stage ceiling
(Sourced 12d, Screened 9d, Interview 8d, Offer 5d, Hired has no ceiling). 7 of 44 seed candidates
cross their threshold, so the flag has real cards to land on in both views.

## Interactions (6 real, `'use client'`)

1. **Stage-advance action** — an explicit "Advance to [stage]" button per card (board) or an
   icon-only button per row (list), never drag-and-drop. Advancing briefly fades the card out of its
   old column (`opacity-0 scale-95`, CSS transition, `motion-reduce:transition-none`), then it
   re-renders in its new column with a short rose highlight that clears after ~1.1s. All timers are
   cleaned up on unmount.
2. **Board/List view toggle** — a `SegmentedControl` (`role="group"`, `aria-pressed`), conditionally
   rendering exactly one of the two views so the page never carries two DOM trees worth of overflow
   containers at once.
3. **Funnel crosshair** — the permanent per-stage label buttons under the SVG double as the chart's
   interactive surface: hovering or focusing one highlights that trapezoid, draws a dashed vertical
   guide line, and updates the single `FunnelInspector` panel to that stage's drill-down (reached
   count, currently-in-stage count, % of sourced, % from previous, drop-off count). There is no
   per-segment floating tooltip — one shared panel, in normal layout flow, is the only thing that
   changes, and it's reachable by keyboard (real `<button>`s, no SVG-level focus).
4. **Department/recruiter filter** — chip toggles plus free text, recomputing the funnel, the board
   groupings and the list rows from the same filtered array in one `useMemo`.
5. **Selection → detail drawer** — clicking a candidate (board card or table row) opens a
   right-side drawer with a `dl` of their attributes, a time-in-stage progress bar against their
   stage's ceiling, and its own Advance button.
6. **⌘K command palette** — switch view, jump to the funnel, reset filters, or open the first
   currently-stalled candidate.

**Why two independent axes, not one.** The funnel's hover/focus state (`activeId`) lives entirely
inside `FunnelChart` and is ephemeral — it's never read anywhere else and resets on blur. The
candidate-detail selection (`selectedId`) lives in `ThreshClient`, is persisted until explicitly
closed, and never touches the funnel. Neither axis recomputes the other's widget. This mirrors the
catalog's own documented lesson that a single shared `selectedId` threaded through every widget
reads as interchangeable with plain master-detail, while two separately-scoped axes — one ephemeral
chart-local, one persisted and page-level — is the stronger, more differentiated pattern.

## Theme & accent

Dark only: `zinc-950`/`zinc-900` surfaces, `white/10` borders, text `zinc-50`/`zinc-400`. Accent is
**rose-400** (`#fb7185`). Contrast check against the darkest surface in use, `zinc-950` (`#09090b`),
by the WCAG relative-luminance formula: `L(rose-400) ≈ 0.340`, `L(zinc-950) ≈ 0.0028`, giving a
contrast ratio of **≈ 7.4:1** — comfortably over the 4.5:1 AA floor for body text (and over the 7:1
AAA floor too). The same ratio holds in reverse for `zinc-950` text on a solid `rose-400` button
background. Secondary text never drops below `text-zinc-400` (checked at ≈ 7.8:1 on `zinc-950`);
the one near-miss found during a manual sweep — a `placeholder:text-zinc-500` input (~4.1:1, under
the 4.5:1 floor) — was caught before shipping and raised to `zinc-400`.

## Why no display face

The assignment is Pretendard-only as deliberate restraint, not an oversight: no
`--font-display-grotesk`/`-wide`/`-mono` anywhere, including the "Thresh" wordmark and the funnel's
big headline numbers, which all render in the same Pretendard body face as everything else. The
route also avoids `font-mono`/`--font-mono` entirely (even though several sibling routes in this
catalog use it for plain counts) — nothing on this page is actually code-like data (no hashes, no
IDs, no literal code), so reserving mono strictly for that case and keeping every number in
Pretendard + `tabular-nums` is the more disciplined reading of the font rule. Exactly three rendered
weights are used throughout: 400 (body/captions/data), 500 (labels/nav/badges), 600 (headings,
headline numbers, primary buttons) — never 700.

## Completeness points (aimed at Mercury/Asana/Cycle-grade finish)

- Card, a real sortable data table (`aria-sort` + a visible chevron per column, not just the
  attribute), a segmented control doing double duty as the view-tab switch, popovers/dropdowns
  (workspace switcher, notifications, account menu), badges, and a progress bar — all as separated
  files under `components/`, not inline soup.
- Every number is `tabular-nums` and right-aligned where it's a table column; field labels are 11px
  uppercase tracked consistently.
- Semantic structure: a single `h1`, no skipped heading levels, two correctly-nested `<dl>`s (direct
  `dt`/`dd` children only, no `dl > div > (dt, dd)` wrapping), a `<caption className="sr-only">` on
  the data table, and a skip link as the very first focusable element.
- Focus is a real `focus-visible:outline` (never `ring-*`/`ring-offset-*`, never paired with a bare
  `outline-none`) on every control, including ones only reachable after opening the command palette
  or the detail drawer.
- Status is never color-only: the "stalled" flag is always a `Badge` with an `AlertTriangle` icon and
  the word "Stuck" — in the board card, in the list's Stage cell, and in the detail drawer — with a
  border/background tint as a secondary reinforcement, never the sole signal.
- Initials-based avatars (no `next/image`, no external host, no `Math.random` selection) remove an
  entire class of image-host risk outright.

## 브리프에 없던 것

**① Funnel semantics: cumulative "reached stage" counts, not current-stage snapshot counts**
① The funnel's bars and headline numbers show how many candidates *reached* each stage or further
(a running sum of snapshot counts from that stage onward), not how many are *currently sitting* in
each stage.
② Implemented as one function, `computeFunnel`, that sums the board's own per-stage snapshot counts
for stage *i* and every later stage, and exposes both the cumulative count and the raw snapshot
count on the same `FunnelStat` object.
③ The brief says "funnel stage counts must be internally consistent with board column counts" but
doesn't define what a recruiting funnel's stage-by-stage conversion actually counts. A snapshot-only
funnel (just today's column sizes) can't show a monotonically-decreasing conversion curve — Hired
being smaller than Offer only because fewer people happen to be "currently sitting" there today is a
coincidence of timing, not a conversion story. The cumulative reading is the one every real ATS/CRM
funnel chart uses, and deriving it from the board's own snapshot counts (rather than hand-writing a
second number) is what makes "internally consistent" airtight rather than just coincidentally equal.

**② A presentational floor on the SVG's thinnest segment, never on the printed number**
① The Hired segment's trapezoid half-height is floored at 10 viewBox units (`MIN_HALF`), computed
*after* the real proportional height, never before.
② `buildFunnelGeometry` computes `(count / maxCount) * 86` first and only then takes
`Math.max(10, that)` — the floor only ever raises a value that would otherwise round to something
too thin to see or aim a pointer at (Hired is 2 of a cumulative 44, i.e. ~3.9 units unfloored).
③ The real count (2) and real percentage (5%) are printed as ordinary HTML text regardless of what
the SVG draws, so the floor never falsifies the data shown to the user — it only keeps the smallest
bar from visually disappearing or becoming an unreachable hover/focus target.

**③ Source labels shortened to fit the tightest layout, not the roomiest one**
① Candidate "source" values are `Referral` / `LinkedIn` / `Inbound` / `Agency` — all single words,
none longer than 8 characters.
② The original draft used "Inbound Application," which fits fine on a board card but has to clear a
narrow, fixed-percentage table column (11% of a 760px `table-fixed` table, minus cell padding) in
the list view without truncating badly or risking a cell-overlap-style visual collision.
③ The brief's own grid-craft notes flag "design an abbreviated label" as the fix for exactly this
shape of problem (a badge/label too long for its narrowest home) — picking the label once, sized for
its tightest consumer, is simpler and safer than having two different source vocabularies for the
two views.

**④ No `font-mono` anywhere, even for plain numeric data**
① Every number on the page — funnel counts, percentages, days-in-stage — renders in the same
Pretendard body face as surrounding text, with only `tabular-nums` for alignment.
② Confirmed by grep across every file in the route: zero `font-mono` className usage anywhere.
③ The canon brief's own phrasing reserves mono for "genuinely code-like data" (hashes, IDs,
checksums) and otherwise wants a single Pretendard voice. Nothing on this console is actually
code-shaped — headcounts, percentages and day-counts are ordinary business numbers — so the more
disciplined reading is to skip mono entirely rather than default to it the way several sibling dash
routes in this catalog do for plain counts.

**⑤ Two independently-scoped interaction axes instead of one shared `selectedId`**
① The funnel's hover/focus state and the candidate-detail selection are two separate pieces of
state in two different places, each read by exactly one widget.
② `activeId` (funnel segment) lives inside `FunnelChart.tsx`, resets on blur/mouse-leave, and is
never passed to any sibling component. `selectedId` (candidate) lives in `ThreshClient.tsx`, persists
until the drawer is explicitly closed, and is never read by `FunnelChart`.
③ The catalog's own documented lesson (dash-brief-v3, the "선택→다중 위젯 동기화" note) ranks a single
`selectedId` threaded identically through every widget as functionally equivalent to plain
master-detail regardless of how it's wired, while genuinely independent, differently-scoped axes
(one ephemeral and chart-local, one persisted and page-level) rank higher. Building two from the
start — rather than one axis and a later refactor — was a deliberate response to that note.

**⑥ A visible "stuck" badge added to the list view's Stage column, not just a color change**
① The list table's Stage cell renders the ordinary stage `Badge` (`Screened`, `Interview`, …) and,
only when the candidate is stalled, a second `Badge` reading "Stuck" with an `AlertTriangle` icon —
two separate badges, not one badge that silently swaps color.
② An earlier draft only switched the Stage badge's own `tone` to `amber` when stalled, with no
accompanying text or icon — color was the only signal that a given row's stage badge meant something
different from a non-stalled row's.
③ That is a direct instance of the page-brief-core rule "색만으로 의미 전달 금지 (색+텍스트/아이콘 병행)" — color
alone was carrying status information. Caught in a self-review of the list view specifically because
the hard a11y gate only ever sees the board (the default render); fixed by giving stalled rows the
same icon+text badge the board cards already use, so color is reinforcement, never the only channel.

**⑦ One manually-caught `color-contrast` near-miss: a placeholder, not body text**
① The search input's placeholder text was `placeholder:text-zinc-500` on a `zinc-950`-family
background; raised to `placeholder:text-zinc-400`.
② Computed by hand with the WCAG relative-luminance formula: `zinc-500` (`#71717a`) on `zinc-950`
(`#09090b`) measures **≈ 4.12:1** — under the 4.5:1 AA floor — while `zinc-400` (`#a1a1aa`) on the
same background measures **≈ 7.78:1**.
③ The static `no-dark-dim-text` check in this repo's gate matches the literal string
`dark:text-*-500/600`, and this route is dark-only with no `dark:` variant prefix anywhere, so that
specific violation shape wouldn't have tripped the pattern match even though the real rendered
contrast genuinely fails. Caught only by independently computing contrast for every color token
actually used on the page rather than relying on the static rule's naming pattern to catch it.
