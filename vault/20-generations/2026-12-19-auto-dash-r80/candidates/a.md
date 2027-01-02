# Candidate A — Arbiter (AI match-model monitoring console)

**Concept in one line:** Arbiter is repick's internal console for the ML Platform team to watch every live AI match-scoring model variant at once — a fixed watchlist rail of model versions drives a shared calibration/distribution chart, while an independently-scoped decision feed in the right pane can highlight one bucket of that chart on its own, without ever touching which model is pinned.

**Brand / product:** **Arbiter** — repick's AI match-scoring team's model-monitoring console (not customer-facing; an internal ops tool for the ML Platform squad that owns the buyer/listing match-score model repick's marketplace runs on).

## Why this domain for the 3-pane market bucket

repick's product context explicitly names "AI match-scoring" as a real subsystem. A marketplace that ships several live model variants at once (a production model, an A/B holdout, a canary, a frozen legacy baseline kept for audit, and a few category-tuned fine-tunes) has exactly the shape a 3-pane trading-terminal skeleton is good at: **many comparable entities** (8 model variants) that benefit from a persistent watchlist, **one shared dominant chart** that means something different depending on which entity is selected, and **a contextual right-hand feed** of the raw events (individual match decisions) behind whichever entity is selected. It is not a pricing/comps tool, not a network graph, not a candlestick terminal, not an incident console — it is model-quality monitoring, which I did not find anywhere else in the catalog (see dedup check below).

## Stack of components / interactions used

**App shell**
- `chrome-sidebar.tsx` — brand lockup (Scale icon + "Arbiter" wordmark, `--font-display-mono`), a workspace switcher (dropdown, 2 fixed workspaces), 5 nav sections with lucide icons + active pill (only "Console" is built; the other four open an honest "not part of this prototype" placeholder with a working "Back to Console" button — never a dead-looking link), and a static bottom user identity block. Mobile = full drawer with its own backdrop-close button and header close button.
- `chrome-topbar.tsx` — 44px-tall controls throughout: a ⌘K search button, a primary "New shadow variant" action (real effect — see below), a notifications bell with a real unread-count popover, and a separate avatar/account-menu dropdown (Profile / Preferences / Sign out).
- `command-palette.tsx` — ⌘K modal, searches model variants by name/scope and offers two quick view-switch actions, all wired to real state.

**Component system (all separated local files under `ui/`)**
- `ui/card.tsx` (Card/CardHeader — used by the right pane's "Model info" tab)
- `ui/badge.tsx` (StatusBadge for model lifecycle state, OutcomeBadge for decision outcome — icon+text+color, never color alone)
- `ui/segmented.tsx` (chart view toggle, outcome filter, mobile pane switcher)
- `ui/dropdown.tsx` (workspace switcher, notifications, account menu — `useOutsideClose` hook returns only a ref, deliberately not bundled with the open/close boolean, see Build notes)
- `ui/progress.tsx` (traffic-share bar per model in the rail)
- `ui/sparkline.tsx` (7-day mean-score trend per model in the rail)
- `ui/tabs.tsx` (Decisions / Model info in the right pane)

**The 3 panes**
- `model-rail.tsx` — fixed-width left rail (228px at `lg`, 272px at `2xl`), a scrollable watchlist of all 8 model variants with status badge, 7-day sparkline, traffic-share progress bar, and delta-vs-baseline.
- `model-chart.tsx` — the single dominant visualization. Two view modes read the **same** per-bucket dataset two genuinely different ways: "Distribution" (stacked accepted/declined/disputed counts per predicted-score decile, as bars) and "Calibration" (actual accept-rate per decile plotted as a line against the y=x ideal diagonal) — different y-axis unit entirely, not a rescale. Always-visible stat strip (mean score, calibration error, accept rate, delta vs. baseline) sits above the chart so key numbers are readable before any hover, including on the line/scatter view. Hover/focus a bar or point for an exact crosshair tooltip (keyboard-accessible, `tabIndex`+`onFocus`/`onBlur` mirroring mouse).
- `decision-panel.tsx` — fixed-width right pane (320px at `lg`, 380px at `2xl`), two tabs: a real sortable (time/score, `aria-sort`)/filterable (outcome segmented control) semantic `<table>` of recent match decisions with avatar cells (next/image, fixed Unsplash IDs), and a "Model info" tab (owner, deploy date, ensemble description).

**Interactions (5 real + 1 bonus, all `'use client'`)**
1. Chart hover/focus crosshair tooltip — keyboard-accessible.
2. Real table sort (Time/Score, `aria-sort`) + outcome filter on the decision feed.
3. Chart view toggle (Distribution ⇄ Calibration) — a real period/view switch over the same data.
4. **Selection → synced multi-widget update, multi-axis:** see below.
5. "New shadow variant" primary action — not a dead CTA: clicking it actually appends a real, deterministic preset model (`tuned-collectibles-v1`) to the rail's live `models` state (lifted to `arbiter-console.tsx`, not a static import), with its own stats, sparkline, and 2 feed decisions, then disables itself ("Shadow variant queued").
6. (Bonus) ⌘K command palette — jump to any model or switch chart view.

## Multi-axis selection-sync — traced, not just claimed

Two separate state variables, each touching a **different** subset of widgets, neither threaded through the other:

- **Axis A — `pinnedId`** (string model id), owned by `arbiter-console.tsx`, written only by `ModelRail`'s row `onClick`. It is read by `ModelChart` (`model` prop — swaps the entire dataset/stats) and by `DecisionPanel` (`modelId` prop — swaps the entire feed). This is the broad "which model am I looking at" navigation.
- **Axis B — `highlightedBucket`** (`number | null`), also owned by `arbiter-console.tsx`, but written only by `DecisionPanel`'s `onRowFocus` callback — fired on a feed row's `onMouseEnter`/`onFocus` and cleared on `onMouseLeave`/`onBlur`. It is read only by `ModelChart`'s `highlightedBucket` prop, where it paints a ring directly on that one bucket's own bar/marker element (never a floating sibling shape). It never changes `pinnedId`, never re-sorts or re-filters the feed, and clears itself to `null` the moment the pointer/focus leaves the row.
- A third, even narrower axis — `hovered` inside `ModelChart` itself (plain local `useState`, never lifted to the parent) — drives only the chart's own crosshair tooltip when a bar/point is hovered or focused directly. It never escapes the component.

Axis A and Axis B are different variable types (a model id vs. a bucket index), set by different gestures (click vs. hover/focus), touching different-sized subsets of the page (A: chart dataset + feed dataset; B: one bar's highlight ring only). Verified by reading `arbiter-console.tsx`, `model-rail.tsx`, `decision-panel.tsx`, and `model-chart.tsx` end to end just now — this is not one shared id renamed across props.

## Theme, accent, type

- **Theme:** dark (required this round) — `zinc-950`/`zinc-900` surfaces, `border-white/10`, `zinc-50`/`zinc-400` text. No glow/scanline/grain.
- **Accent hue:** rose. Exact hex and both AA directions, computed by hand (sRGB → linearized → WCAG relative luminance → contrast ratio):
  - Page/base surface: `#09090b` (zinc-950), relative luminance L ≈ 0.00278.
  - **Accent fill `#f43f5e` (rose-500)**, L ≈ 0.2359.
    - White (`#ffffff`, L=1) **on** this fill: (1.0+0.05)/(0.2359+0.05) ≈ **3.67:1** — fails AA for normal text (passes only the 3:1 large-text/UI-component floor).
    - Dark ink (`#09090b`, L≈0.0028) **on** this fill: (0.2359+0.05)/(0.0028+0.05) ≈ **5.42:1** — **passes AA** comfortably.
    - → Everywhere rose-500 is used as a solid fill with text on top (the active segmented-control pill), the text is **dark ink** (`text-zinc-950`), never white, per this math.
  - **Accent text `#fb7185` (rose-400)** directly on the `#09090b` base (active nav label, links, calibration-line stroke used as a legible on-dark mark), L ≈ 0.3402: (0.3402+0.05)/(0.00278+0.05) ≈ **7.39:1** — passes AAA.
  - A stronger fill, **rose-600 `#e11d48`**, L ≈ 0.1737, was checked too: white-on-fill ≈ **4.70:1** (passes AA) while dark-ink-on-fill ≈ **4.33:1** (just misses AA) — the mirror image of rose-500's result, confirming the general rule used throughout the page: lighter accent fills pair with dark ink text, darker accent fills pair with white text, and I only ever use rose-500 with ink text and rose-400 as text-on-dark, so no fill/text pairing on the page falls below AA.
  - Dark-surface text floor: **zinc-400 only**, enforced by hand — an earlier draft had `text-zinc-500`/`fill-zinc-500`/`fill-zinc-600` (SVG axis labels use `fill`, not `text`, for their color, which the first pass missed) on several muted labels; `text-zinc-500` on `#09090b` computes to **4.12:1**, below the 4.5 floor, so every one of those was changed to `zinc-400` (7.76:1) before finishing.
- **Display face:** `--font-display-mono` on the wordmark ("Arbiter") and the page h1 only, matching this round's assigned whitelist pick (a monospace display face reads naturally as a "console/terminal" product mark, which fits the domain). Body/Korean/everything else stays on Pretendard. Exactly 3 rendered weights: 400 (default), `font-medium`/500, `font-semibold`/600 — no 4th weight anywhere, SVG text excluded from the count per the rule but kept inside the same budget anyway.

## Layout / width

- Macro-bucket: genuine 3-pane market skeleton — a fixed-width entity rail, a flexible dominant-chart center, and a fixed-width detail/feed pane, each independently scrollable, none collapsing into a 2-pane master-detail (the rail pins; the feed's own hover is a second, unrelated axis; nothing about this is "list drives one pane").
- No `max-w` cap anywhere on the shell — it fills the viewport edge-to-edge like a real trading console (sidebar flush-left, feed pane flush-right, each with only its own 1px hairline border), so at 1920px the gap between content and the viewport edge is **0px** by construction, not a computed threshold: there is no centered content column to leave a gap, trivially satisfying the "≤40px page-padding-only" rule.
- Responsive widths for the two fixed rails step down at the `lg`→`2xl` boundary (228px/320px at `lg`, 272px/380px at `2xl`) specifically so the flexible center chart keeps enough room at 1280–1366px (the previous fixed 272/380 pairing left the chart pane only ~348px wide there, scaling its SVG text down to an illegible ~5px) — this was caught and fixed by hand-tracing the arithmetic at each of the 6 required widths, not just eyeballed.
- The chart pane's own stat strip uses a **container query** (`@container` / `@min-[560px]:col-span-3`), not a viewport breakpoint, because that strip lives inside the flexible middle pane whose rendered width has nothing to do with the browser viewport width — a `sm:` breakpoint there would have 4-up'd the strip whenever the *window* was wide even if the *pane* itself was still narrow.
- Mobile (<`lg`): the chrome sidebar becomes a drawer; the 3 content panes collapse to one visible pane at a time via a segmented "Models / Chart / Feed" switcher (not 3 squeezed columns, and not a silent drop to 2-pane). The decisions table hides its avatar/buyer column below `md` and uses `table-fixed` + `<colgroup>` percentages so it never needs horizontal scroll at any width; no `overflow-x-auto` exists anywhere on the page.
- All numeric/date columns `whitespace-nowrap`, all numbers `tabular-nums`, single `h1`, `scope`/`caption`/`aria-sort` on the one real table, skip-link to `#main-content`, every focusable element (including the chart's focusable SVG hit-rects, painted with the indicator on the hit-rect itself, never a sibling shape) uses the verified `focus-visible:outline-2 outline-offset-2 outline-rose-400` idiom with no `outline-none` anywhere.

## Data

Deterministic throughout — no `Math.random`/`Date.now`/`new Date`. Every rate/mean/calibration-error number in `data.ts` is computed once, via `computeModelStats`, from hand-authored per-bucket `{count, accepted, disputed}` triples (declined is always `count - accepted - disputed`, so it can never drift from its total); the decision feed is a separate, smaller, explicitly-labelled "representative sample" of named decisions, not required to sum to the aggregate bucket counts, which is realistic (a feed shows recent events; a histogram shows the full period) and stated as such in code comments.

## Dedup check

Grepped `app/src/app/dash-evolve`, `app/src/app/dash` and `vault/20-generations` for brand-name collisions and domain-concept duplication before locking anything in:

- `grep -ri "assay"` → **found** two prior **landing** candidates (r12/b, r17/b) already named "Assay" for repick's grading/certification concept — close enough to my grading-adjacent domain that I dropped "Assay" as a candidate brand name entirely, even though it would have been for a different page type.
- `grep -ri "caliper"` → found a prior landing candidate (r29/a) using "Caliper" — also dropped.
- `grep -ri "pricing desk\|price desk"` → found `app/src/app/dash-evolve/r29/a` (candlestick/OHLC pricing-desk trading terminal) — confirmed why "trading/candlestick terminals" is banned this round, and ruled out any "desk" naming for my own candidate to avoid echoing it.
- **Most important finding:** `grep -n "price band\|pricing intelligence"` on `app/src/app/dash` turned up **`app/src/app/dash/d52/page.tsx`** — already in the production gallery, titled "Floorline — Comp Terminal," described as "Internal pricing-intelligence terminal for repick's pricing ops team: repick avg, external market comps, and floor price bands per tracked model." This was almost exactly the domain I was about to build (a repick pricing-comps desk across tracked product models) — I pivoted away from it entirely to the ML match-model-monitoring domain instead, which is a different subsystem (model quality/calibration, not price comps) and a different entity set (model variants, not product models).
- `grep -ri "match score\|match-score\|calibration\|model drift\|model monitoring\|experiment variant\|scoring model"` across `dash-evolve` + `dash` + `vault` → all hits were either **landing-page copy** (product-page "match score" UI mentions, unrelated to a dashboard) or one unrelated field-service "thermostat calibration" job record (`r64/b/data.ts`) — no prior **dashboard** about AI match-model monitoring, calibration curves, or model-variant watchlists found anywhere in the catalog.
- `grep -ri "Verdict"` / `"Verity"` returned large counts but on inspection were false positives (substring matches inside unrelated words like "severity"), so they were not real collisions — still dropped both as candidate names out of caution before landing on **Arbiter**, which returned **zero** hits anywhere in the repo.
- `grep -ri "trading terminal\|candlestick"` confirmed the prior trading-terminal dash rounds (r20/b, r29/a, r35/a, r41/a, r42/a) are all literal OHLC/candlestick finance terminals — structurally the closest precedent to a 3-pane market layout, but Arbiter's dominant visualization is a bucketed bar/line calibration chart, never a candlestick, and the domain (ML model quality) is unrelated.
- `grep -ri "3-pane\|three.pane\|left rail.*center.*right"` across all `*auto-dash*` candidate notes → only non-dash hits (product-detail/other page types), confirming no dash round in r1–r79 is recorded as having built a genuine 3-pane market skeleton, consistent with the brief's own note that this bucket hasn't appeared in r75–r79.
