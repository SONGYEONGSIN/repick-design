# Candidate A — Triage

One-line pitch: a recommerce fund you sort with your own hands — drag six real listings between Pass, Consider and Buy, and watch each bin's match average, savings average and blended grade recompute the instant a card lands in it.

Brand name (made up for this concept): **Three Bins** — the internal name for the sorting feature itself, shown on the page under the existing `repick` site brand to stay consistent with the rest of the catalog's chrome.

Route: `/landing-evolve/r76/a`

## 브리프에 없던 것

1. **What counted as "the device" vs. decoration, and where it had to live.** The brief fixed the mechanism (drag-to-bucket with live per-bucket aggregates) but left open how literally to take "inside the Hero's own markup." I decided the Triage board had to be the single interactive instance in the whole route — Hero renders `<TriageBoard>` directly, and `ValueSection` only re-reads the same `assignment` state with `bucketStats()` for a bigger explainer, it never renders a second copy of the drag/drop UI. Reasoning: the brief explicitly penalizes a prior round for putting the badge-bearing cards in a sibling section "visually close" to Hero but not inside it — the safest reading is "the interactive thing itself, not just its data, lives in Hero," so I kept every other section as a read-only reflection of the same state instead of a second device.

2. **Accent hex and its contrast math.** The brief's default #6E56CF was explicitly allowed to be swapped for any violet as long as I compute the numbers myself, so I picked `#6F4FE8` (fill/border/large-text role) paired with a brighter tint `#B0A4F2` (small text/icon/focus-ring role) — distinct from both the catalog default and from the other violet already used in r75/a (`#8B5CF6`), to avoid cluster-matching another candidate's exact hex by chance. Measured (sRGB relative luminance, WCAG formula):
   - `#6F4FE8` on `#0B0B0F` bg → **3.70:1** (passes large-text/non-text 3:1, fails body-text AA — used only for fills, borders, and the ≥24px/bold headline-scale text, never for small body copy)
   - White text on `#6F4FE8` fill → **5.30:1** (passes body AA — this is why every filled accent chip/button in the route uses white text, never dark ink)
   - `#B0A4F2` on `#0B0B0F` bg → **8.83:1** (small labels, icons, `dt` icons, focus-ring color)
   - `#B0A4F2` on the card surface `#16161C` → **8.10:1** (same tint used inside cards, still comfortably safe against the slightly lighter card background)
   - Hover state on filled buttons uses `#7656E5` rather than a lighter catalog-default hover, specifically because the first hover tone I tried (`#8268EE`) only hit 4.07:1 with white text — recalculated until the hover state cleared 4.5:1 too (4.96:1), since a resting-state pass that regresses on `:hover` is still a real, if transient, failure.

3. **What the three bins mean and how they start.** The brief said "three buckets" but not their names, their starting distribution, or whether an "unsorted" pool was required. I named them Pass / Consider / Buy (triage vocabulary, not generic filter vocabulary) and seeded them 2/2/2 across the six listings rather than dumping all six into one holding bucket — reasoning: an even seed means all three footers show real, non-placeholder numbers on first paint (useful since Lighthouse/first-paint snapshots only see the default state), while still leaving every combination, including emptying a bucket to zero, fully reachable through normal use. The empty-bucket path (0 items) is still exercised by design any time a visitor drags a bin empty, so the zero-safe math in `bucketStats()` isn't a hypothetical.

4. **Letter-grade averaging.** The brief gave a condition-grade badge type but no mechanism for averaging letters like "S", "A-", "B+" across a bucket. I mapped each grade to a GPA-style numeric score (S=4.3 down to C+=2.3), averaged the scores per bucket, then snapped back to the nearest letter for display — rather than, say, showing a raw decimal like "3.4," because every other stat on the page (match %, savings %) is already a whole-number percentage, and a lone decimal would break the page's own visual rhythm.

5. **Imagery.** The brief allowed SVG/CSS illustration as an explicit way to dodge the sandboxed Unsplash block. Given six listings across six unrelated categories (bike frame, armchair, keyboard, ukulele, kettle, lamp), I used a flat icon tile (one lucide icon per category on a solid `#1C1C24` panel, no gradient) instead of photos everywhere, including inside the Hero's proof card — this removes the "broken image + colliding badge" failure mode entirely rather than mitigating it with badge placement alone.

## Self-check summary
- Accent contrast computed above (item 2).
- Body-text containers sized against the 0.44em/char rule, not `ch` — e.g. the Hero's `max-w-[32rem]` (512px) paragraph at `text-lg` (18px) → 512 / (0.44 × 18) ≈ 68.7 characters per line.
- Empty buckets render a zero-item state with a fixed `min-h` and an explicit "nothing here yet" message, never a 0%/NaN flash.
- Every card has three real `<button>` elements (Pass/Consider/Buy, `aria-pressed` on the active one) as the keyboard path; drag is the pointer path layered on top, not the only path.
- All four badge types (match %, grade, verification, discount) appear on every one of the six cards rendered inside `Hero` → `TriageBoard`, not in a later section.
- Closing CTA headline is built from `bucketStats(itemsInBucket(assignment, "buy"))` at render time, with its own empty-state sentence — no hardcoded number.
- `Reveal` gates its *mount* with `useSyncExternalStore`, not just `prefers-reduced-motion`, and is never used inside `Hero`.
- No `gradient(` calls anywhere in the route's own components (grepped before finishing).
