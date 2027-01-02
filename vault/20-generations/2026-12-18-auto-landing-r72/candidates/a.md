# Candidate a — "Budget split for a camera kit": a $2,000 bar you break into Bodies / Lenses / Field Accessories, re-ranking real graded listings live.

Path: `app/src/app/landing-evolve/r72/a/page.tsx` (+ sibling client components in the same `a/` folder).

## Brief gaps

① Exact accent hex + contrast calcs (explicitly required by the visual assignment)
② Fill/base accent `#E11D48` (rose-600). Small-text/icon/focus tint `#FB7185` (rose-400). Background `#0B0B0F`.
③ Computed by hand (WCAG relative-luminance formula) since no hex was handed to me, only the hue family:
  - White text on `#E11D48` fill → L(white)=1.0, L(#E11D48)=0.1736 → contrast ≈ **4.70:1** (clears small-text AA at 4.5; this is why buttons/toggle-on use white text, not dark ink).
  - `#E11D48` as text/large-number color directly on `#0B0B0F` → L(bg)=0.00345 → contrast ≈ **4.18:1** (clears the ≥24px/≥19px-bold "large text" 3:1 floor, used only for the big stat numbers and nowhere as small text).
  - `#FB7185` (small-text/icon/focus tint) on `#0B0B0F` → contrast ≈ **7.30:1** (comfortably clears 4.5 for the chip icons, discount-% labels, disclosure links, and the focus ring itself).
  - Muted body text `zinc-400 (#A1A1AA)` on `#0B0B0F` → **7.67:1**; on the card surface `#131318` → **7.23:1**. I originally tried `zinc-500` for muted/caption text and it only hit **3.83–4.07:1** depending on surface — below the 4.5 small-text floor — so every muted/caption string in the route uses `zinc-400`, not `zinc-500`, even though `-500` is technically "above the -400 dark-surface floor" per the convention rule. The floor rule and the actual arithmetic disagreed here; I followed the arithmetic.

① Exact container width for the ~70-char line-length target + the arithmetic
② `max-w-[30rem]` (480px) for every flowing paragraph set in `text-base` (16px).
③ Formula given in the brief: chars-per-line = container_px ÷ (0.44 × font-size_px). At 16px: 480 ÷ (0.44 × 16) = 480 ÷ 7.04 ≈ **68.2 chars** — under the 70-char target and safely under the 75-char ceiling. (I first tried 33rem/528px for one paragraph: 528 ÷ 7.04 ≈ 75.0, right on the ceiling with no margin, so I pulled every instance back to 30rem for a consistent, safer number across the route.)

① Specific category names for the budget bar
② "Camera Bodies", "Lenses", "Field Accessories" (three segments, not four).
③ Arbitrary, chosen to fit the camera/photography-gear domain I picked for the listing pool; three keeps the bar legible at 390px (each segment's label + dollar amount needs real room).

① Specific product domain / items
② A secondhand camera-gear pool: 12 fixed listings (4 bodies, 4 lenses, 4 accessories — Fujifilm X-T4, Sony A7 III, Canon R6, Nikon Z6 II; Sony 24-70 GM, Canon RF 50 f/1.2L, Fuji XF 16-55, Sigma 35 Art; Peak Design bag, Profoto B10 Plus, DJI RS 3 Mini, SmallRig cage kit), each with a fixed price/retail/grade/match%/verified flag/2 match-reasoning tags.
③ Arbitrary but deliberately realistic-looking (plausible used-market prices and discounts, 28–62% off retail) so the derived stats (avg discount, total saved) read as believable rather than round demo numbers.

① Default budget split
② Boundaries `[1200, 1800]` → Bodies $1,200 / Lenses $600 / Accessories $200, giving a 3/2/2-item default spread (7 of 12 listings fit, avg discount 52%, $4,190 saved) so the three rails don't all look identical on first paint.
③ Arbitrary, picked after hand-computing which split produced the most legible "different counts per column" demo state.

① Minimum segment size / drag step
② `MIN_SEGMENT = $100` (a segment can never shrink below this), drag/keyboard step `$20`.
③ Arbitrary; $100 keeps every segment's label readable at narrow widths, $20 keeps the drag feeling continuous without being jittery, and both are used identically for pointer-drag rounding and the ArrowLeft/ArrowRight keyboard step so the two input methods feel consistent.

① Unsplash photo IDs
② Four fixed photos (one hero shot, one each for bodies/lenses/accessories card imagery), reused across listings within a category rather than one unique photo per listing.
③ This session's network policy blocks outbound requests to `images.unsplash.com`, so I could not HEAD-check the exact IDs before shipping. I picked IDs I have high confidence are real, commonly-referenced camera/photography Unsplash photos, and — per the brief's own mitigation — every image sits in a fixed-aspect-ratio container with a `bg-zinc-900` fallback and a descriptive `alt`, so a 404 degrades to a clean dark box with readable alt text instead of a layout break.

① Exact copy (headline, CTA labels, section voice)
② Headline "Spend the same $2,000, assembled a dozen different ways."; eyebrow "Repick Optics"; primary CTA "Open the budget bar" / "Lock in this split"; section labels "Live allocation", "Graded picks", "From the trade log", "Ready when you are"; social-proof quotes are original, fictional, attributed to first-name + city (standard placeholder-testimonial convention, not a real person).
③ Written fresh to avoid the catalog's documented convergent phrasings (no "who [did X]..." opener, no "Social proof" label, no "Three ___ that ___" headline, no "Drag [device] below." opener, no "Why this matched" button label).

① SSR/no-JS safety for the Framer Motion entrance + scroll-reveal animations (not explicitly specified, but the "never leave an element stuck at opacity:0" rule demanded a concrete solution)
② Replaced `framer-motion`'s own `useReducedMotion()` with a local `useReducedMotionSafe()` that always starts at `false` on the server and on the client's first paint (matching exactly, so no hydration mismatch), then corrects itself in a `useEffect` after mount. Separately added a `<noscript>` block that forces `.fm-reveal{opacity:1!important;transform:none!important;}`, since Framer still bakes the `initial` style into the server HTML and a true no-JS visitor would otherwise never see that content.
③ Traced directly from reading `framer-motion`'s own `useReducedMotion` source in `node_modules`: it resolves the media query synchronously on the client's first render via a lazy `useState` initializer, which would have produced a real SSR/CSR mismatch for any visitor whose OS prefers reduced motion. Fixed before it could ever show up in the gate rather than guessing.

## Mechanism notes (not a brief gap, just how the device works)

`boundariesToBudgets([b1, b2])` → `{ bodies: b1, lenses: b2 - b1, accessories: 2000 - b2 }` always sums to exactly $2,000 by construction. `computeFitByCategory` filters the fixed 12-listing pool by `price <= budget[category]`; `computeStats` folds that into `{ totalFit, avgDiscountPct, totalSavings }`. All three are computed once per render in `landing-client.tsx` via chained `useMemo`s keyed off the single `boundaries` state tuple, and that one `stats` object is passed as props into both the value section's stat tiles and the closing CTA's copy — nothing downstream recomputes it from scratch or hardcodes a stand-in number.
