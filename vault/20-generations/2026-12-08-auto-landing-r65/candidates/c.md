# Candidate c — "Common Ground"

A shared-interest Venn-diagram landing page for repick: the visitor edits two independent, up-to-5
chip groups — "Your filters" and "A friend's saved search" — drawn from one fixed 14-tag taxonomy
(category × condition × price band × brand), and a live two-circle SVG diagram, geometrically
solved (not hand-placed) from the real intersection of the two filtered sets against a fixed
10-listing pool, shows unique-to-you / shared / unique-to-them counts with the top shared listing
previewed as the hero's required proof card; the same three live counts drive the value section's
three blocks and the closing CTA's headline number.

## 브리프에 없던 것

1. **Accent hex + computed contrast (light canvas, rose hue).** Picked `#BE123C` (rose-700
   territory) as the single working accent, computed by hand with the real WCAG relative-luminance
   formula rather than a rule-of-thumb lighter/darker split: `contrast(#BE123C, #FFFFFF) = 6.28:1`
   and `contrast(white, #BE123C fill) = 6.28:1` — both clear every threshold the brief lists
   (≥3:1 large fill, ≥4.5:1 small text/icons, white-on-fill AA) with real margin, so I didn't need
   a second, lighter "small-text" variant the way a dark canvas would. I additionally computed a
   brighter sibling, `#E11D48` (rose-600), purely to confirm the boundary case the brief warns
   about: `contrast(#E11D48, #FFFFFF) = 4.70:1` — clears 4.5 AA but with much less margin than
   `#BE123C`'s 6.28 — so I used `#BE123C` everywhere accent text/icons/focus-rings/fills appear,
   rather than cutting it close with the brighter hex. For the selected-chip wash I computed
   `contrast(#BE123C text, #FFE4E6 wash) = 5.24:1` (clears small-text AA on the tinted pill
   background) and `contrast(#BE123C, #FFF1F2 banner) ≈ 5.5:1+` for the proof-card/value-block
   rose banners (lighter wash than `#FFE4E6`, so strictly higher contrast, not separately solved
   bit-for-bit). Muted text: `contrast(#71717A, #FFFFFF) = 4.84:1` (near-white floor, per the
   brief) and `contrast(#52525B, #F4F4F5 zinc-100-class panel) ≈ 7.05:1` (tinted-surface floor) —
   I default to the stronger `#52525B` for any caption/label text that might sit on a tinted panel
   rather than tracking per-instance which background each one is actually on, since `#52525B`
   clears both floors with margin and `#71717A` only clears the near-white one (I caught and fixed
   one real instance of this: the chip group's "· up to 5" note was originally `#71717A` sitting on
   the `#FAFAFA`/`#F4F4F5` device panel, which measures `~4.03:1` there — below the 4.5 floor a
   tinted surface needs — before I moved it to `#52525B`).

2. **Container widths for the line-length rule, computed from the 0.44em constant, not `ch`.**
   Body paragraphs (hero subhead, value/testimonial copy) use `max-w-[480px]` at 16px:
   `480 / (0.44×16) = 480/7.04 ≈ 68.2` chars, and a 14px caption variant at `max-w-[430px]`:
   `430/(0.44×14) = 430/6.16 ≈ 69.8` chars — both land just under 70, inside the 65–75 band. I did
   not force the badge/dt micro-labels ("Match", "Grade", "Only you", etc.) or the testimonial
   byline lines into this band — they're fixed short labels/names, not flowing paragraphs, and the
   65–75-char target only makes sense applied to prose.

3. **The fixed 14-tag taxonomy and 10-listing pool, and the faceted AND/OR matching rule.** Brief
   names "category, condition grade, price band, brand" as example facets; I built exactly those
   four facets (5 categories, 2 condition grades, 3 price bands, 4 brands = 14 tags) and 10
   fixture listings, each carrying one tag per facet. The matching rule itself isn't specified by
   the brief, so I chose ordinary faceted-filter semantics: AND across any facet that has ≥1 tag
   picked, OR between multiple tags picked within the same facet, empty selection → empty set (a
   group with nothing picked has no filter to apply, so it's honestly empty rather than silently
   meaning "everything"). I checked this against a looser alternative (any-tag-anywhere OR) first
   and rejected it — with 3+ tags picked across different facets, loose OR matched 9 of 10
   listings by default, which made the diagram visually boring (one circle ≈ the whole universe)
   and didn't feel like a real "filter."

4. **Default selections, chosen to open on a real, non-trivial 3-region split.** `selectedA =
   [Footwear, Accessories, Under $100]`, `selectedB = [Footwear, Electronics, Grade A]`. Computed
   against the fixture pool: `setA = {Trail Runner Mid, Round Acetate Sunglasses, Low-Top Court
   Sneaker}` (3), `setB = {Trail Runner Mid, Rangefinder Camera Body, Compact Bluetooth Speaker}`
   (3), `overlap = {Trail Runner Mid}` (1), `uniqueA = {Round Acetate Sunglasses, Low-Top Court
   Sneaker}` (2), `uniqueB = {Rangefinder Camera Body, Compact Bluetooth Speaker}` (2). All three
   regions are non-zero on first paint (satisfying the "proof visible at rest" principle for this
   page's device, which doubles as the Value section's required interactive device) without the
   visitor having to click anything first.

5. **Real circle-intersection geometry instead of a hand-placed approximation (`venn.ts`).** The
   brief requires the overlap region be "sized by the actual shared-tag intersection," which I
   read as a mandate to actually solve the geometry rather than eyeball two overlapping divs. I
   derived the exact lens-area formula for two circles (law-of-cosines-based `acos` terms) and
   bisect (40 iterations) for the center distance `d` whose *geometric* Jaccard index
   (lens / union of circle areas) matches the *real* Jaccard index of the two listing sets
   (overlap / |A∪B|). The painted overlap is then an SVG `clipPath` of circle A by circle B —
   the rendered shape is the literal geometric intersection of the two circles that distance
   produces, not a separately hand-drawn lens. Radii scale with `√count` (area-proportional, with
   a floor so a 0-match circle stays visible) via `radiusForCount`.

6. **Horizontal Venn orientation at every breakpoint, not "stacked on mobile" as the brief
   suggests.** The brief's stacking suggestion assumes width is the mobile-tight dimension; on
   this page it isn't — the hero collapses to one full-width column on mobile per the standard
   hero convention, so the device already gets the full viewport width there. Height is the real
   binding constraint (the whole hero-fold rule is about *vertical* space), and a side-by-side
   pair of circles is exactly half as tall as a stacked pair at equal area. I kept one orientation
   everywhere rather than building two separate layouts for a suggestion that would have actively
   worked against the actual constraint on this page.

7. **No numerals painted inside the SVG shapes.** I started with counts drawn as SVG `<text>`
   inside each circle, then caught a real edge case: when one group's matches are a strict subset
   of the other's, that group's *entire* circle becomes the solid clipped-overlap fill, and a
   label colored for the unfilled state would then sit on the solid fill with no contrast (e.g.
   rose-on-rose, unreadable). Rather than branch the label color per-geometry, I moved all three
   counts out to ordinary HTML text next to the diagram, on the page's plain surface — correct in
   every geometry the solver can produce, and also lets the live-region sentence and the HTML
   numbers share one accessible source of truth instead of a duplicate SVG-text copy.

8. **Mobile hero-fold height budget — the tightest constraint on this candidate, and I could not
   verify it with an actual screenshot** (this role has Write/Edit/Read/Grep/Glob only, no
   Bash/dev-server). I hand-budgeted every element at 390px width instead: chip groups forced to
   `grid-cols-2` at *every* breakpoint (not just `sm:`) so two groups cost one ~50px row instead of
   two stacked ~50px rows; the Venn+legend row kept `flex-row` (not `flex-col`) on mobile too, with
   the SVG capped at a 120–150px CSS width (scaled via `aspectRatio` from the real viewBox, not a
   literal pixel `height` attribute — which I initially wrote and then fixed, since a literal
   height alongside `width="100%"` would have let the rendered size drift from the container
   instead of scaling with it); and the proof card rebuilt from a full-width 16:10 photo-on-top
   layout (~210px tall alone on a 340px-wide column) to a fixed 72–84px square thumbnail beside the
   badges. Rough mobile total: left column (eyebrow+h1+subhead+CTA) ≈ 220px, device panel ≈ 170px,
   proof card ≈ 115px, section padding ≈ 55px → **≈ 560px**, versus a typical 390-width visible
   viewport of roughly 650–700px+ after browser UI. That margin is my reasoning, not a measurement
   — flagged again in the final summary as the one thing I'm not fully certain clears the fold at
   every real device.

9. **Three rendered weights, mapped explicitly.** 400 (body paragraphs, the Tailwind preflight
   default — never overridden with an explicit class), 600 (`font-semibold` — eyebrows, captions,
   dt labels, chip/button/badge text, the folio index), 800 (`font-extrabold` — h1/h2, the Venn
   legend numbers, stat values). No `font-medium` and no `font-bold` anywhere in the route;
   confirmed by grepping all nine component files plus `ui.tsx`/`data.ts`/`venn.ts`.

10. **Forced light canvas via literal hex/Tailwind-literal utilities, not the repo's
    `--background`/`--foreground` tokens.** Those tokens flip under `prefers-color-scheme: dark`
    in `globals.css`; since this candidate's assignment is light-only regardless of OS scheme, I
    used literal `bg-white`/`text-white`/explicit hex everywhere instead of the semantic
    background/foreground classes, so a visitor on a dark-mode OS still gets the intended light
    canvas rather than an accidental, uncomputed dark variant.

11. **Scroll-triggered interaction implemented as a comprehension aid, not a decorative parallax.**
    The brief asks for "hero device + scroll trigger + product-preview interaction + one more,"
    and warns decorative-only motion is a demerit. Rather than a scroll-linked parallax blob (which
    would be decorative), I built `LiveRecapBar`: a small fixed pill that appears once you scroll
    past the hero, keeps the *current* live overlap count visible, and links back to the device —
    so the one number the rest of the page keeps referencing (value section, closing CTA) doesn't
    disappear from view the moment you scroll past the hero that computed it.

12. **The brand/feature name itself ("Common Ground")** isn't specified by the brief; I named it to
    describe the actual mechanism (set overlap between two people's filters) rather than a generic
    "smart match" style name, per the copy-convergence warning.
