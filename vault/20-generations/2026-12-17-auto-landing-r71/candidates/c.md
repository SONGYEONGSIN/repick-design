# Candidate c

**repick — Rank the deals your way.** A drag-to-reorder priority stack: four fixed criteria chips (Price, Condition Grade, Seller Trust, Shipping Speed) that the visitor drags into their own most-important-first order, inside the hero itself. A fixed five-listing pool is scored with a transparent 4-3-2-1 weighted sum over whichever order the chips are currently in, re-sorting live as the drag happens — no apply step — and the same order plus its resulting top match survive, unchanged in data source, all the way to the closing CTA.

## 브리프에 없던 것

### Accent contrast (sky), computed by script (sRGB → linear → WCAG relative luminance)

Two tones of one sky hue — never a second hue, and never carried over from the canonical purple's numbers without re-checking:

- `ACCENT_FILL` `#0EA5E9` (fills: chip-index text, rank badge, bars, buttons)
  - vs dark ink `#0B0B0F` (this page's bg token): **7.09:1** — clears the large-text/UI floor (≥3:1) with room to spare, and in fact also clears small-text AA (≥4.5) directly on the canvas.
  - vs white `#FFFFFF`: **2.77:1** — the number that matters for text *on* this fill. White text on `#0EA5E9` **fails even the large-text floor**, the opposite of the canonical purple's answer ("white on fill"). Sky-500 is a much lighter-toned hue than the purple default's fill, so the assumption doesn't carry over.
  - Dark ink `#0B0B0F` **as the on-fill text color instead of white**: **7.09:1** (same pair, read the other way) — passes AA small text easily. Every accent fill on this page carries dark ink text, never white, for exactly this reason — computed, not assumed, per the brief's explicit warning for this case.
- `ACCENT_TEXT` `#7DD3FC` (small text/icons/focus ring, directly on the dark canvas)
  - vs dark ink `#0B0B0F`: **11.78:1** — clears AAA for small text.
  - vs white `#FFFFFF`: **1.67:1** — fails outright; never used on a light surface, and the page has none (true dark throughout).
- `MUTED` (zinc-400-equivalent) `#A1A1AA`: **7.66:1** on bg `#0B0B0F` — well clear of the dark-surface zinc-400 floor.
- No giant ghost numeral anywhere on the page — used the brief's verified alternative instead: a small top-right folio line (`01 / repick`, `02 / catalog`, …) per section, set in `MUTED` (`#A1A1AA`, 7.66:1), so it clears the contrast floor by construction rather than needing a de-emphasis dance (size/weight/tracking) down from a much bigger starting point.

### Body line-length (0.44em average character advance, not `ch`)

Computed against the actual rendered size each column uses, not a round number picked after the fact:

- Hero subhead, `max-w-[460px]`, renders at 16.5px from `sm` up (15.5px below it, which only shortens the line further): `460 / (0.44 × 16.5) = 63.4` real characters at the larger size.
- Catalog intro / closing-CTA supporting line, `max-w-[440px]`, both render at 15px: `440 / (0.44 × 15) = 66.7` characters.

Both land in the lower half of the 65–75 target band, margin kept on purpose per the brief's "leave margin, target ~70 not exactly 75." No `ch` unit anywhere — both are literal `max-w-[…px]` tokens in `tokens.ts` (`SUBHEAD_WIDTH`, `PROSE_WIDTH`/`CTA_LINE_WIDTH`). Value-card and testimonial body copy have no separate width token: each already sits inside a grid cell narrow enough (roughly 380–420px at the breakpoints where it's multi-column) to land in the same band without one.

### Scoring function (the device's actual mechanism)

- Rank-to-weight is linear and even: whichever criterion sits first in the stack gets weight 4, then 3, 2, 1 (sum 10) — so moving one chip past another always changes the weight split by the same fixed amount, regardless of which two chips swapped.
- Each listing gets one 0–100 subscore per criterion: price and shipping are min/max-normalized *against the five listings currently in the pool* (cheapest always scores 100, slowest always scores 0, independent of the raw dollar/day figures); condition maps a grade rank (Good/Excellent/Mint) onto 0/50/100; seller trust is read directly from a stored 0–100 composite field.
- `score = Σ (subscore_criterion × weight_criterion) / 10` across all four criteria, for every listing, every render — `rankListings(pool, order)` in `scoring.ts` is a pure function of the fixed pool and the current order array, called fresh by the hero, the full catalog grid, and the closing CTA alike, so none of the three can drift out of sync with the others.
- Transparency: every `ListingCard` (outside the compact hero strip) has a "show the math" disclosure that renders the same four numbers the sort used — subscore, weight, and the resulting points — as a small bar per criterion, in the listing's current priority order. This is the brief's "ideally traceable" bar met directly: the bars aren't a separate illustration, they read the same `contributions` array the sort consumed.
- Verified by hand before relying on it: ran the exact scoring arithmetic against the five fixed listings outside the app (Node) and tuned two listings' trust scores (`air-dawn-23` down to 58/unverified, `aeron-remastered` to 68/unverified) specifically so a real example of the brief's required behavior exists in the data — `air-dawn-23` (second-cheapest, lower trust) is the #1 match when Price leads the order, and drops to #2 the moment Seller Trust leads, while `bolide-mini` (pricier, highest trust) takes over #1. Without that tuning the dataset's naturally-correlated listings never actually demonstrated a rank flip, which would have made the "manipulation = felt value" bar true in the formula but not visibly true on screen.

### Keyboard-accessible reordering

Two independent inputs write to the same `onReorder` callback, so there's exactly one thing that ever changes the order, regardless of which input produced it:

1. **Pointer drag** — `framer-motion`'s `Reorder.Group`/`Reorder.Item` (`axis="y"`), a lifted chip scales to `1.03` while dragging and the rest of the stack animates to make room; both the scale and the transition duration collapse to instant under `useReducedMotion()`.
2. **Move-up / move-down buttons** — every chip carries its own pair of 24×24px icon buttons (`aria-label="Move {criterion} up/down, to priority N"`), fully Tab-reachable, disabled (not merely styled) at the boundaries, calling the identical `move()` helper that swaps two array entries and calls `onReorder`. This is the drag gesture's keyboard equivalent the brief requires, not a bolt-on: it is the *only* way a keyboard user can reorder the stack, and it is exercised by the same aria-live region (`role="status"`) that announces the resulting order after either input.

### Other judgment calls

1. **Domain and dataset.** Picked a general cross-category resale pool (watch, bag, sneakers, jacket, chair) rather than one narrow vertical, since the device is meant to work across the whole marketplace. Reused real, already-verified Unsplash photo ids for these exact items from an earlier round in this catalog (`landing-evolve/r50/b/data.ts`) rather than guessing fresh ones — this sandbox has no outbound network access to Unsplash to self-verify a new id, confirmed by testing the dev server's own `/_next/image` proxy against both a brand-new id and one of these reused ids: both returned 500 identically in this session, which is this environment's own network restriction (also hit on `r50/b`'s pre-existing, already-cataloged page), not evidence either id is bad.
2. **Where badges sit.** Every grade/verification/shipping badge and the rank pill render in a row directly under the photo, never layered on top of it — the brief's photo-overlay rule applies to the rank badge too, which is easy to default into an overlay since it is the one piece of "proof" generated by this specific device rather than carried statically in the data.
3. **Heading levels across two contexts.** The hero shows compact `ListingCard`s between the `h1` and any `h2`, while the catalog section shows the same component after its own `h2`. A listing name set as `h3` would be correct in the catalog and a level-skip in the hero. Rather than branch the heading level by context, the listing name is a styled paragraph, not a heading, in both places — the card's own `<article>` boundary and visible name are enough context without claiming a slot in the document outline.
4. **Font weights.** Exactly three rendered weights: 400 (default/body), 600 (`font-semibold` — badges, labels, the priority-stack text), 800 (`font-extrabold` — h1/h2, prices, stat figures). One `font-bold` (700) on the rank-badge pill was caught in a pass over every weight utility in the folder and replaced with 600.
5. **Compact vs. full card density.** The hero's top-3 strip uses the same `ListingCard` as the full catalog grid, toggled by a `compact` prop (shorter 16:9 image, one tag instead of three, plain score text instead of the interactive disclosure) rather than a second component — so the hero's proof badges (grade, verification, ships-today/lead time, discount%) are the exact same markup and data as the catalog's, not a simplified restatement of it, while still keeping the hero short enough that the manipulation and its first few results are the thing a visitor sees without the hero turning into five full rich cards stacked above the fold.

## Interactions (≥4 required)

1. **Drag-to-reorder** — the four priority chips, via `framer-motion`'s `Reorder` primitives, real drag physics (scale-on-drag, animated settle).
2. **Keyboard reordering** — move-up/move-down button pair on every chip, the pointer drag's required non-pointer equivalent.
3. **Scroll-triggered reveal** — `whileInView` fade/rise on the testimonial cards and the stat row in Social Proof, `viewport={{ once: true }}`, collapsing to an instant fully-visible mount under `useReducedMotion()`.
4. **"Show the math" disclosure** — per-listing `aria-expanded`/`aria-controls` panel in the full catalog cards, rendering the live per-criterion weight × subscore bars behind that card's current score.
