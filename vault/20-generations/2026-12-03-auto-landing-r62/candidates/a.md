# Candidate a — "Priority Stack"

A light, near-monochrome landing page for repick built around a single new input axis: a
5-item permutation control. The viewer drags Price, Speed of sale, Condition-grade match,
Seller trust and Sustainability into whatever order matters to them (or reorders with visible
up/down buttons), and that order becomes a deterministic weighting — rank 1 worth 5 points down
to rank 5 worth 1 — that is applied live to a fixed pool of 4 listings. A stacked weight bar
animates (via `transform` only) to show the new weight distribution, and the hero's "Top Pick"
product card swaps to whichever listing scores highest under the current weighting, carrying all
four required proof badges (match %, condition grade, verified-seller, discount %). Every number
quoted anywhere on the page — the hero's cited stat line, the weight-bar figures, the full
live-rankings list below the fold, and the closing CTA — is read from the one pure function,
`deriveRanking(order)`, so dragging the stack is never decorative.

## 브리프에 없던 것

1. **① Exact weighting formula.** The brief says "rank 1 = weight 5 ... or any deterministic
   monotonic weighting scheme." **② Decided:** linear, `weight = 6 - rank` (rank 1→5, rank 2→4,
   rank 3→3, rank 4→2, rank 5→1), total weight 15. **③ Why:** linear decay is the simplest
   possible monotonic scheme and the one the brief itself used as its example — picking anything
   fancier (exponential, Fibonacci) would have obscured the mechanism rather than clarified it,
   and this is exactly the scheme already demonstrated to work (and hand-verified) in this
   catalog's weight-panel candidates (e.g. r24/c).

2. **① Listing pool size and per-factor scores.** The brief asks for "3-5 listings" with
   "hardcoded per-factor scores you pick," with no values given. **② Decided:** 4 listings
   (iPhone 13 Pro, MacBook Air M1, Galaxy S22, Sony WH-1000XM4 — reused from this catalog's r61/b
   pool, since those photo IDs and prices are already proven-valid), each scored 1–10 on all five
   factors by a simple persona logic (e.g. the Galaxy is the cheap, fast-shipping, lower-condition
   phone; the MacBook is the slow-selling but highly trusted, high trade-in-credit laptop). **③
   Why:** reusing the existing catalog pool's photo IDs removes one whole class of risk (unproven
   remote image IDs); the scores themselves were hand-picked and then hand-verified by computing
   the weighted sum under three different orderings by hand before writing any code, confirming
   three *different* listings each win under a different ordering (iPhone wins the default order;
   MacBook wins when Sustainability is ranked first; Galaxy wins when Price is ranked first) — so
   the swap mechanism is load-bearing, not decorative, well past the brief's 2-winner bar.

3. **① Default (un-touched) order.** Nothing in the brief specifies a starting order. **②
   Decided:** Price, Condition match, Seller trust, Speed of sale, Sustainability. **③ Why:**
   this is simply "what a buyer typically checks first" in plain language, not an arbitrary or
   alphabetical seed — it's also the order that makes the default Top Pick (iPhone 13 Pro, 75%
   match) land on a *different* listing than the catalog's own default order used in r61/b's
   front-row cards, so the two sibling candidates don't accidentally echo one another.

4. **① Match % formula.** The brief asks for a match % badge but doesn't say whether it's a
   fixed listing attribute or a live number. **② Decided:** live — `matchPct = round(score /
   maxPossibleScore * 100)`, where `maxPossibleScore = 10 × 15 = 150`. **③ Why:** this turns a
   fourth badge type into a second live-recalculated figure (on top of the swap itself), which
   makes the "manipulation persists to CTA" rule easy to satisfy honestly: the same percentage
   that appears on the card is literally the number the headline, rankings list, and closing CTA
   all cite, because they all call the one function rather than three independent formulas that
   could silently drift apart.

5. **① Weight-bar implementation technique.** The brief mandates "animated via transform/opacity
   only," which rules out animating `width`. **② Decided:** every segment is a full-track,
   absolutely-positioned layer with `transform: translateX(cumulative%) scaleX(fraction)` and
   `transform-origin: 0% 50%`. **③ Why:** worked through the matrix math by hand first (`scaleX`
   applies to the point before `translateX`, and `translateX`'s percentage always resolves
   against the element's own unscaled layout box) to confirm this lands each segment's left edge
   at exactly its cumulative start and its right edge at `start + fraction`, with zero drift
   between segments — verified against the "no `top`/`left`/`width` animation" rule and the
   "round SVG/coordinate math to 2 decimals" rule at once (all percentages/scales are
   `.toFixed(2)`).

6. **① Weight-bar color scheme.** Not specified. **② Decided:** near-monochrome grey scale
   (ink → light grey) across the 5 segments, with the accent color spent *only* on the rank-1
   segment. **③ Why:** directly satisfies "color does hierarchy work only via a tiny amount of
   accent" — the one place color appears in the bar is also the one place it's informative (which
   factor currently dominates).

7. **① Accent contrast calculations (emerald family, light theme — required for this round).**
   Computed by hand (WCAG relative-luminance formula, `L = 0.2126R + 0.7152G + 0.0722B` on
   linearised sRGB; `contrast = (L_light + 0.05) / (L_dark + 0.05)`), against the page background
   `#FFFFFF` (`L = 1.0`):
   - `accent` `#059669` (emerald-600) on `#FFFFFF` → **3.77:1** — used only for non-text fills
     (the rank-1 weight-bar segment, borders) and for text set at ≥24px regular / ≥19px (600)
     bold, which only needs the 3:1 "large text" floor.
   - `accentStrong` `#047857` (emerald-700) on `#FFFFFF` → **5.47:1** — used for every small
     text occurrence, every icon, and every focus ring. Also the fill color whenever small white
     text sits on a filled emerald badge or button: `#FFFFFF` on `#047857` is the same 5.47:1
     ratio (WCAG contrast is symmetric), clearing 4.5:1 AA with margin — `accent`'s own 3.77:1
     would *not* have cleared that bar for small white-on-fill text, which is why two shades
     exist rather than one.
   - `ink` `#0F0F11` on `#FFFFFF` → **19.6:1** (headings, primary text).
   - `fgSoft` `#3F3F46` (zinc-700) on `#FFFFFF` → **10.4:1** (body copy).
   - `muted` `#71717A` (zinc-500) on `#FFFFFF` → **4.83:1** — used for captions, tracked labels,
     and both the ghost numeral ("120") and the quote glyph. Deliberately *not* dimmed with
     `opacity`, since axe measures effective contrast after opacity blending and `aria-hidden`
     does not exempt either element from the color-contrast audit; 4.83:1 clears both the 4.5:1
     small-text floor and the 3:1 large-text/graphic floor the ghost numeral needs.

8. **① Reduced-motion strategy.** The brief requires gating all motion but leaves the mechanism
   open. **② Decided:** wrap the whole tree in framer-motion's `<MotionConfig reducedMotion="user">`
   (disables all framer-motion spring/layout animation when the OS preference is set) plus
   Tailwind's `motion-safe:` variant on the weight bar's CSS transition (so it snaps instantly
   under reduced motion instead of easing). **③ Why:** this is framer-motion's own documented,
   single-point mechanism for the Reorder drag/layout animation specifically, rather than threading
   a `useReducedMotion()` check through every component by hand.

## What was implemented

**Interactions (4+):**
1. Drag-to-reorder the 5-item Priority Stack (pointer, via framer-motion `Reorder.Group`/`Item`).
2. Up/down icon buttons on every row — an independent, fully keyboard-operable path to every one
   of the 120 reachable orderings, not a decorative fallback.
3. Live-recalculated stacked weight bar (5 segments, transform-only resize).
4. Live-swapping "Top Pick" product card (4 listings, 3 different winners hand-verified across
   3 orderings) with all 4 required badges (match %, grade, verified seller, discount %).
5. A live, fully-reranked 4-item list below the fold (same `deriveRanking` call), plus a closing
   CTA that cites the same winner object.

**Typography:** display face is `var(--font-display-grotesk)` on the wordmark, `h1`, and every
`h2`, Latin-only, as required; body/Korean path untouched (page has no Korean copy). Exactly 3
rendered font weights: 400 (default, inherited by all unstyled body text), 600 (`font-semibold` /
explicit `fontWeight: 600` on every `<strong>`, since the browser default for `<strong>` is 700
and was explicitly overridden), and 800 (`font-extrabold` / the `h1`'s inline `fontWeight: 800`).
No `font-bold` (700) anywhere in the final files — the two spots that initially used it (the rank
badge, the rankings-list match % figure) were switched to `font-extrabold` during review.

**Completeness notes:** page is a single `h1` (Hero) → three `h2` sections (Methodology,
Rankings, Closing CTA) with no level skip, a `h3` per ranked-listing title inside Rankings. A
skip-link jumps straight to the Priority Stack. Every numeric display carries `tabular-nums`.
Every focus-visible state is a real `outline` (not Tailwind's transparent-in-v4 `ring` utility),
set via `focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2` with an
explicit `outlineColor` and no `outline-none` anywhere to cancel it. All four remote photos reuse
fixed, already-proven Unsplash photo IDs from this catalog's own pool. No `Math.random`/`Date.now`/
`new Date` anywhere. `min-w-0` applied defensively at every grid/flex level that holds the
reorder rows, the weight-bar track, or the rankings rows.
