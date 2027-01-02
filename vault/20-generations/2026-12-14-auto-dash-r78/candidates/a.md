# Candidate A — Ridgeline (feed-centric activation dashboard)

**Ridgeline** — a customer-activation feed for PLG/customer-success teams: a chronological stream of activation milestone events (new signup, first feature used, invited teammate, hit usage threshold, went quiet/churn-risk) flanked by a cohort activation funnel and a ranked "top blockers this week" list. The feed is the dominant surface — no KPI-row-then-chart-then-table.

**Interactions implemented (5 real + 1 bonus, all `'use client'`):**
1. Funnel stage hover/focus tooltip (`FunnelCard`) — keyboard-accessible via `onFocus`/`onBlur`, announced through a `role="status"` live region; fully local/ephemeral state, touches nothing else.
2. Event-type filter chips (`FeedToolbar` → `EventFeed`) — real filter, removes non-matching rows from the DOM.
3. Period segmented control (Today / This week / This month) — real filter on a second, independent axis.
4. Blocker → feed selection sync (`BlockersCard` click → `EventFeed` highlight) — independently scoped: highlights/tags matching rows without removing any row and without touching the funnel.
5. Blockers sort toggle (Most affected / Fastest growing) — real re-sort, local to `BlockersCard`.
6. (Bonus) ⌘K command palette with working commands (change period, set a type filter, jump to blockers, pin a blocker, clear all).

Fan-out doctrine documented in a code comment at the top of `components/DashboardClient.tsx`, verified against the actual `useState`/prop-read sites.

**Typography:** body/Korean stays on Pretendard (untouched). Latin display text uses `font-[family-name:var(--font-display-wide)]` (Archivo Display) only for the sidebar wordmark "Ridgeline" and the page `<h1>` "Activation feed" — no other display face, no serif, no extra `next/font` import. All counts/percents use `tabular-nums`.

**Theme:** light = white/zinc-50 canvas, white cards with `border-zinc-200`/`shadow-sm`, single blue accent (blue-600/700/800 for interactive/active states), everything else zinc. Muted text pinned to zinc-600 globally (see Brief gaps).

**Completeness vs. a real commercial product (Intercom/Pendo/Amplitude-tier):**
- No real-time/websocket indicator or "live" pulse on the feed head — a production activation feed would show a connection/staleness state; this build is a static snapshot.
- No per-account drill-in (clicking a company in the feed does nothing beyond the blocker-pin highlight) — a real product would open an account timeline/profile, which this intentionally omits to stay feed-centric and avoid drifting into a master-detail layout (explicitly out of scope per the brief).

## Brief gaps
- **Muted-text floor:** the brief gives a surface-conditional floor (zinc-500 on near-white, zinc-600 on tinted). Rather than switching color per surface, every muted text class in this candidate is pinned to `zinc-600` uniformly. Decision: arbitrary simplification — zinc-600 clears both floors, so tracking per-surface shade was unnecessary complexity. Documented in `lib/theme.ts`.
- **Avatars:** the brief's asset rule (`next/image`, fixed Unsplash IDs) only applies "if you use any real photos." Decided to skip photographic avatars entirely and use deterministic initials badges (hash of company name → one of 5 fixed blue/zinc tint pairs) instead. Reference: avoids photo-licensing/hotlink risk and keeps the feed near-monochrome; convention also matches this catalog's existing initials-avatar pattern (e.g. sidebar user badge in prior candidates).
- **"Went quiet" blocker attribution:** the brief lists "went-quiet/churn-risk-flagged" as one event type but the funnel/blockers model needs 4 distinct stall points. Decided that every blocker maps to a subset of `quiet`-type feed events via a `stalledAtStage` field (rather than inventing new event types), since the brief's 5 types are meant to be exhaustive. Arbitrary but internally consistent — lets the blocker→feed highlight sync work against real feed rows.
- **No table used:** the brief says "a real sortable/filterable data element somewhere… doesn't have to be the hero." Decided to satisfy this with the already-required blockers list's sort toggle rather than adding a semantic `<table>`, to avoid the `table-fixed`/overflow pitfalls called out in the machine-checked rules for no added value (there's no inherently tabular dataset otherwise). Convention: brief explicitly sanctions this substitution.
