# Candidate C — Delta: Experiment Readout Console

## Concept

**Delta** is an A/B experimentation analytics product. The page is a comparison-centric console for
a single running experiment, chosen from a shared comparison-target selector (three experiments:
"Checkout Button Color", "Pricing Page Layout", "Onboarding Flow Length"). Below the selector, two
equal-weight panes sit side by side — **Control** (zinc, "Baseline") and **Treatment** (indigo,
"Variant B") — each a full analytical surface: its own 14-day line chart (toggleable between
conversion rate and revenue/visitor), its own permanent stat strip (visitors, conversions,
conversion rate, revenue/visitor), and its own device-breakdown mini-table (Desktop/Mobile/Tablet).
There is no dominant center visualization and no shared data rail — the Control/Treatment
comparison is the entire structure of the page.

**Theme/accent/face**: light theme on a true `bg-white` canvas with `zinc-200` hairline borders and
`shadow-sm` cards; indigo (`indigo-600`/`-700`) is the single accent, used only for the Treatment
side's identity dot, active-nav pill, and primary actions; Control is distinguished purely with
desaturated zinc tones, and that distinction is always paired with text ("Control"/"Treatment",
"Baseline"/"Variant B"), never color alone. No display face: every text leaf in the page is set in
Pretendard via `--font-sans`, with exactly three rendered weights — `font-normal` (400, the
unstyled default too), `font-medium` (500) and `font-bold` (700) — audited across every component.

**Interactions implemented (5, independence scoped per the brief):**

1. **Chart hover/focus crosshair**, on either pane's chart independently. Each pane owns its own
   `hoveredControl`/`hoveredTreatment` index state (declared once in `page.tsx`, commented at each
   `useState` as independent). `MiniChart` draws the crosshair as part of the SVG itself (a
   conditional `<line>` + `<circle>`) and exposes one visible `aria-live="polite"` status line per
   pane underneath the chart — never a floating per-point tooltip. Hit targets are 14 focusable
   `<button>`s stacked over the SVG with CSS grid (`grid-area: 1 / 1` on both layers), not
   `position: absolute`, so nothing here can inflate an ancestor's `scrollWidth`.
2. **Shared comparison-target selector** (segmented buttons in the header strip, `role="radiogroup"`).
   This is the only control that writes to both panes: it changes `selectedExperimentId`, and each
   `ComparisonPane` independently re-derives its own series/stats/table from the resulting
   `Variant` object it receives as a prop — neither pane reads the other pane's hover or metric
   state to do so.
3. **Per-pane metric/view toggle** ("Conv. rate" vs. "Revenue / visitor"). `metricControl` and
   `metricTreatment` are two separate `useState`s in `page.tsx`; toggling one only re-renders that
   one pane's `MiniChart` and chart label, never the sibling pane's.
4. **Highlight-the-delta toggle** (shared `showDelta` boolean). When on, it reveals a derived diff
   strip (conv. rate lift %, visitor/conversion/revenue deltas) computed once via `computeDelta()`
   in `lib/data.ts` directly from both variants' totals — never from either pane's local UI state —
   and a lift badge on the Treatment pane's header. The relative lift is always a labelled number
   (e.g. "+21.4%"), never a bar alone.
5. **⌘K command palette** (`CommandPalette.tsx`), opened via a global `keydown` listener, the
   topbar's search button, or the mobile search icon. Supports typeahead filtering, Arrow
   Up/Down/Enter/Escape keyboard navigation, and selecting an experiment writes to the same shared
   `selectedExperimentId`.

Supporting shell: sidebar with brand lockup, a wired workspace switcher (local dropdown state),
icon nav with an active pill (clicking sets `activeNav`, also reachable via the avatar menu's
"Settings" entry), and a bottom user block with a wired "Log out" that shows a full-screen
sign-out state with a working "Back to dashboard" button — reachable from both the sidebar and the
topbar avatar menu, both write to the same `signedOut` state. Topbar also has a wired "New
experiment" button (toggles a dismissible inline note) and a notifications dropdown. Mobile (<768px)
replaces the sidebar with a drawer (hamburger button, backdrop-to-close, Escape-free but
click-outside and explicit close button both wired).

All data is deterministic: every number in `lib/data.ts` comes from literals combined via
arithmetic, `Math.sin`/`Math.cos`, rounded with `round2`/`round4` — no `Math.random`, `Date.now`
or `new Date`. `compactFormatter` sets `trailingZeroDisplay: "stripIfInteger"`. All totals and
deltas are derived by reduction/subtraction at use sites, never separately hardcoded.

## Brief gaps

1. **What**: Whether the panes should use a photographic avatar/logo anywhere (the "no raw `<img>`,
   use `next/image`" rule implies images might be expected somewhere).
   **Decided**: No images at all — avatars are colored-circle initials (plain `<span>`/div), the
   brand mark is an inline icon, and all visuals are generative SVG.
   **Why**: The brief itself says "generative SVG/CSS is preferred for all visuals" and this is a
   data product with no legitimate photographic content; avoiding `<Image>` entirely also sidesteps
   `next.config.js` `remotePatterns`/`qualities` configuration this candidate has no access to
   touch (Next 16 requires explicit `qualities` config for non-default quality values).

2. **What**: Exact breakpoint at which the two panes go from stacked to side-by-side.
   **Decided**: `lg:` (1024px), so everything from 1024px up through the tested 1920px shows the
   two-column comparison, and everything below (including the mandated 390px) stacks to one column.
   **Why**: Arbitrary engineering choice; the brief only hard-specifies the two endpoints (390
   stacked, 1280+ side-by-side), so 1024 was picked as a round, comfortably-below-1280 threshold.

3. **What**: How to budget the shell's available width at 1920px so content reaches within ≤40px of
   the edge without a reader-hostile full-bleed layout.
   **Decided**: No `max-w-*` cap on `<main>` at all — it is `w-full flex-1` with only
   `px-4 sm:px-6 lg:px-8` gutters, so the two panes genuinely stretch to fill whatever width remains
   after the fixed 240px sidebar.
   **Why**: The brief explicitly forbids capping below the available width; for a two-pane
   comparison, more width also means more chart/table room, so an uncapped fluid layout serves the
   content rather than fighting it.

4. **What**: Whether the device-breakdown table needed to be sortable.
   **Decided**: No — it's a small, static 3-row breakdown.
   **Why**: The brief's sortable-table rules ("if any table, ...", "any sortable table must pair
   aria-sort...") are conditional on sortability; nothing mandates every table be sortable, and a
   3-row table gains little from sorting.

5. **What**: Exact product name/brand and the three experiments' names, hypotheses and numeric
   parameters (base rates, uplift factors, visitor counts, device split ratios).
   **Decided**: "Delta" as the brand; three plausible SaaS/e-commerce experiments with a range of
   outcomes (one clear win, one modest win, one roughly flat/inconclusive) so the page doesn't
   imply every test the console shows is a winner.
   **Why**: Arbitrary within the brief's "invent your own product/vertical" instruction; the mixed
   outcomes were a deliberate choice to reflect the brief's explicit tolerance for "no-winner"
   framing at the content level, not just the round level.

6. **What**: Which side gets which accent given the brief's "use indigo for side A and a neutral
   color for side B, or vice versa" framing.
   **Decided**: Treatment = indigo (the thing under test, "Variant B"), Control = neutral zinc
   (the baseline).
   **Why**: Narrative convention in A/B testing tooling — the accent color typically marks the new
   thing being evaluated, not the stable baseline.
