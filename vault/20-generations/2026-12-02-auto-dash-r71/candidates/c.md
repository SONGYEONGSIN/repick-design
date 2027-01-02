# Candidate c — Vetra (vendor security review workbench)

Vetra is a vendor security review workbench for a company's third-party risk team: a fixed 300px
review queue rail lists active vendor security reviews (compact rows, tier + status + days-open),
a wide central canvas carries the real visual center of gravity — KPI tiles, then a hand-built SVG
box plot comparing completed-review response-time distributions across four risk tiers (Critical/
High/Medium/Standard), each box's min/Q1/median/Q3/max permanently rendered as text, followed by a
sortable/filterable completed-reviews table reading the same underlying array the chart summarizes
— and a right-side inspector drawer that toggles fully open/closed (reclaiming canvas width when
closed) rather than sitting as a permanent third pane, showing the single active review a queue row
was clicked into (findings, SLA stage, assigned reviewer). Dark zinc-950/900 surfaces, a rose accent
or two exact semantic colors for status, and the JetBrains Mono Display face reserved for the
"VETRA" wordmark and KPI hero numbers only, give it the numeric, audit-desk feel the brief asked
for while keeping body copy and all data on Pretendard.

## 브리프에 없던 것

1. **What**: Exact SLA targets per risk tier (days).
   **Decided**: Critical 5d, High 10d, Medium 20d, Standard 30d.
   **Why**: Arbitrary but internally consistent escalation curve (roughly ×2 per tier down), chosen
   so at least one tier's median legitimately exceeds 100% of target (Critical, 120%) to exercise
   the brief's "ratio can exceed 100%" rule without clamping.

2. **What**: Which box-plot quantile method to use (no single standard definition exists).
   **Decided**: Nearest-rank, 1-based `ceil(p × n)`, documented inline in `lib/data.ts`.
   **Why**: Simplest deterministic method that needs no interpolation and is easy to hand-verify
   against the literal arrays, so the five-number summary is auditable by inspection.

3. **What**: What counts as a "statistical outlier" for the box plot's additive hover detail.
   **Decided**: Tukey's 1.5×IQR rule.
   **Why**: Standard, well-known convention for box plots; keeps the additive-only hover content
   (outlier vendor + value) principled rather than an arbitrary threshold.

4. **What**: The brief's "period/view toggle" interaction — what two things to toggle between.
   **Decided**: "Current quarter" vs "trailing 12 months", as two literal day-count fields on the
   same 36-record array (not two separate arrays), so both the chart and the table beneath it stay
   trivially consistent with each other by construction.
   **Why**: Satisfies the interaction requirement while minimizing risk of the two views disagreeing
   (the integrity rule the brief calls out as a past judging failure).

5. **What**: How the two independently-scoped selection states stay decoupled in practice.
   **Decided**: `focusedReviewId` + `drawerOpen` (queue row → drawer content, persists across
   drawer close/reopen) is fully separate from `hoveredTier` (local to `BoxPlotChart`, mouse/focus
   only, resets on blur, never reads or writes drawer state).
   **Why**: Directly implements the brief's fan-out guidance; verified by tracing that
   `BoxPlotChart` never imports or calls anything from `Workbench`'s drawer state.

6. **What**: Mobile collapse strategy for the three-way layout.
   **Decided**: A 2-tab segmented control ("Queue" / "Distribution") swaps which single panel
   renders full-width below `lg`; the inspector drawer becomes a full-screen fixed overlay with its
   own close button, reachable from either tab via selecting a queue row.
   **Why**: Brief requires "a way back" and a sane single-panel-at-a-time collapse; this was the
   simplest structure that reuses the same components rather than mobile-only duplicates.

7. **What**: Logged-in persona identity.
   **Decided**: "Dana Whitfield, Program Lead, Vendor Risk" — distinct from the five reviewers who
   staff individual reviews (Maya Oduya, Theo Lindqvist, Priya Nathan, Sam Okafor, Jules Varga).
   **Why**: Avoids implying the viewer is grading their own reviews; a program lead persona fits a
   workbench whose primary actor oversees the queue rather than works a single case.

8. **What**: How to satisfy "avatar cells via `next/image`" without remote image hosts (editing
   `next.config.ts` was out of scope — it's outside the assigned `c/` folder).
   **Decided**: Five solid-color 48×48 PNGs generated locally and statically imported from
   `c/assets/`, rendered through `next/image` with an initials overlay; `decorative` prop controls
   whether the `<img alt>` carries the reviewer's name (avatar-only table cell) or is empty
   (avatar sits next to visible name text, e.g. in the drawer).
   **Why**: Static `next/image` imports need no `remotePatterns` config and work regardless of
   what the host's `next.config.ts` allows, keeping every change inside the assigned folder.

9. **What**: Display-font deviation check (brief flags JetBrains Mono Display as a good fit but
   allows switching).
   **Decided**: Kept JetBrains Mono Display — used only for the "VETRA" wordmark and the four KPI
   tiles' big numbers, never for vendor names, body copy or table data.
   **Why**: The brief's own reasoning (numerically-flavored face fits a review/audit workbench)
   held up once the page was built; no reason to switch.

10. **What**: What to do when the box plot's SVG would render illegibly small text if scaled to an
    arbitrarily narrow container via `viewBox` stretching alone.
    **Decided**: Gave the chart its own fixed-pixel-width SVG (680px) inside a local
    `overflow-x-auto` wrapper with scroll-position-aware fade hints, kept as the page's only such
    container (the completed-reviews table was redesigned to need no horizontal scroll at all, per
    the "never two independent wide `overflow-x-auto` containers" rule).
    **Why**: A `width="100%"` SVG scaled down at mobile/narrow-canvas widths would shrink its text
    proportionally below a readable size; a fixed-width chart with contained scroll keeps every
    number legible at any container width.

11. **What**: Whether KPI tiles should reflow by viewport or by the canvas pane's actual width
    (relevant because the drawer narrows the canvas independently of viewport size).
    **Decided**: Used a Tailwind v4 `@container` query (`@min-[640px]:grid-cols-4`) on the canvas
    wrapper instead of a viewport breakpoint.
    **Why**: A viewport-based breakpoint can't see that the drawer just took 380px from the canvas;
    a container query can, which is exactly the "canvas re-measures/re-flows" behavior the brief
    asks to verify.
