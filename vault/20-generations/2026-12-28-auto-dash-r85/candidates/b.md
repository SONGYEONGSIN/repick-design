# Candidate b — Provenance

## Concept
Provenance is a compliance evidence console for SOC 2 / ISO 27001 audit prep: a single, dominant,
strictly reverse-chronological log of audit-relevant actions (policy acknowledgements, access
grants/revocations, data-retention deletions, control test results, config changes, policy
updates) that an auditor or compliance officer scrolls through and expands in place for evidence
detail. The shape genuinely differs from this catalog's recurring sidebar→topbar→KPI-band→
chart+side-pane→trailing-table skeleton: there is no KPI tile band (only small inline counts —
"Showing 42 of 48 events · 3 today" — woven into the filter bar), no dominant chart (the one
chart, a 7-bar events-per-day sparkline, lives inside the narrow filter rail and is deliberately
secondary), and no trailing full-width sortable table (there is no `<table>` on the page at all;
evidence detail renders as an inline `<dl>` directly under the clicked row). The main content
region is a left filter/facet rail (300px) + the timeline, with the timeline visually and
proportionally dominant, matching the brief's explicitly permitted two-column variant. It is also
deliberately distinct from two adjacent, easily-confused buckets: "Gantt/timeline-dominant" in the
dedup list is a *horizontal* time-bar chart (resources/tasks plotted against a time axis);
Provenance's timeline is a *vertical*, append-only chronological list of discrete log entries —
a different visual grammar and a different interaction model (click-to-expand-in-place, not
drag/resize bars). It is also distinct from "feed-centric" (no composer, no live-activity framing,
no two-flanking-panel layout) and from "report-style single-column-scroll" (this is a persistent
app-shell tool with facet filtering and an expand/collapse interaction model, not a narrative
scroll document).

Theme: forced light (true "pure white" per the brief's anti-fake-light correction — `bg-white` /
`zinc-50` canvas, `zinc-200` hairline borders, `shadow-sm` cards). Accent: a single restrained
`blue-600` (B2B Service / Analytics Dashboard family from the colors catalog — navy-adjacent
neutrals + one blue accent for links, active nav, primary actions, and focus rings), with
semantic action-type badges (emerald/red/amber/violet/blue/cyan/zinc) that always pair color with
a lucide icon *and* a visible text label, never color alone. Display face: `--font-display-grotesk`,
applied only to the sidebar wordmark ("Provenance") and the single page `<h1>` ("Audit trail") —
never to row text, timestamps, or the repeated per-row summary copy, which stay on Pretendard.

## Macro-bucket dedup check
Grepped `app/src/app/dash/` and `app/src/app/dash-evolve/` for every existing product-title string
(`grep -rhoE 'title: "[^"]+"' .../page.tsx`) to check "Provenance" and the audit/compliance concept
space weren't already used. Found two adjacent-but-distinct existing products — `Redoubt —
Security Audit Console` (`/dash/d51`, a live-feed + inspector-panel security console) and `Probity
— Expense audit console` — plus `Palisade — Roles & Permissions Console` (`/dash/d39`, a role×
permission matrix with its own audit trail as a *secondary* feature) and `Siftline — Review Queue`
(`/dash-evolve/r51/c`, a moderation queue between a summary rail and a report detail panel). None
of these put a chronological audit-trail timeline at the center as the single dominant surface —
Redoubt is feed+inspector (master-detail shaped), Palisade is a matrix, Siftline is a queue+detail-
panel — so the shape and the name are both clear of collision. "Provenance" itself returned zero
hits anywhere in the catalog. Also cross-checked the r76–r84 macro-bucket dedup list and the
`/dash/d48` "Parhelion" twin-panel-comparison shell — neither matches a left-filter-rail +
dominant-vertical-timeline shape.

## 브리프에 없던 것
1. **Facet-count scoping ambiguity for faceted filters.** The brief specifies real filters but not
   how per-facet counts should be scoped when multiple facets are active simultaneously (actor +
   action-type + date-range). I chose the simplest honest model — all facet counts reflect the
   *date-range*-filtered set only (ignoring the other two facets) — and documented that choice in
   code rather than implementing full cross-facet exclusion counts, to keep the component simpler
   and avoid a subtly-wrong implementation that looks more sophisticated than it is.
2. **"Small secondary sparkline" has no stated size/day-count ceiling, but target-size (24×24px
   minimum pointer target) does.** At a 300px rail width, a 14-day sparkline's per-bar hit target
   falls below 24px and fails Lighthouse's `target-size` audit (confirmed by running the gate
   myself). I resolved this by narrowing the sparkline's window to 7 days rather than widening the
   rail (which would have eaten into the timeline's dominant proportion) — a concrete three-way
   tension among "rail stays narrow," "sparkline stays small," and "every pointer target clears
   24px" that the brief doesn't anticipate.
3. **Broken-image alt-text overflow is a known failure mode (page-brief-core §3) but the fix
   pattern isn't spelled out for circular avatars specifically.** I wrapped every `<Image>` avatar
   in a fixed-size, `overflow-hidden`, color-reserved `<span>` so a failed remote photo load clips
   its alt text to the circle instead of spilling into the adjacent row text — verified by
   screenshotting the page with image loads blocked (this session's sandbox proxy couldn't reach
   `images.unsplash.com`), which is exactly the failure mode the brief warns about and a cheap way
   to catch it pre-submission.
4. **Self-auditing the gates before handoff surfaced three real a11y failures the brief's checklist
   didn't predict for this exact shape**: an icon-only Export button at the mobile breakpoint
   failing `button-name` (fixed with `sr-only sm:not-sr-only` per the brief's own documented
   pattern), one `text-zinc-400` caption on pure white failing `color-contrast` (bumped to the
   documented `zinc-500` floor), and the sparkline's `target-size` issue in point 2. All three were
   caught by running `node scripts/gate.mjs --target web` myself against the live dev server before
   reporting, rather than assuming compliance from reading the brief alone.
