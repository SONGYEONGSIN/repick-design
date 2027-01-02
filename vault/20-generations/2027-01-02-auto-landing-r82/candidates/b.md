# Candidate b — "Triple Check"

One line: a light, lime-accented landing page whose proof surface is an actual three-circle Venn
diagram — condition-verified / fair-price / ships-in-48h — with 16 real listings placed, by a
deterministic point-in-circle search against the drawn circles, at the exact geometric region their
real boolean data puts them in; toggling any circle on/off recomputes which listings count as a
match, live, from Hero through the closing CTA.

Route: `app/src/app/landing-evolve/r82/b/page.tsx` (+ `Client.tsx`, `Header.tsx`, `Hero.tsx`,
`ProductPreview.tsx`, `ValueSection.tsx`, `SocialProof.tsx`, `ClosingCTA.tsx`, `VennDevice.tsx`,
`venn-geometry.ts`, `data.ts`, `tokens.ts`, `Reveal.tsx`, `useMotionSafe.ts`).

## Dedup check (done before writing any component)

Grepped all of `app/src/app/landing-evolve/` for Venn/set-diagram mechanism keywords (`venn`,
`overlap`, `lens`, `triple.?overlap`, `region.?count`, `setDiagram`, plus the r73–r81 unpromoted-
round brand names and device keywords listed in the brief). The only real hit was
`landing-evolve/r65/c/venn.ts` + `VennDiagram.tsx` — a genuine Venn diagram, but a **different
mechanism**: r65/c draws exactly two circles whose center-distance is solved by bisection so the
drawn circles' geometric Jaccard index matches a live two-set comparison of arbitrary multi-facet
tag selections (the circles are aggregate blobs sized/positioned by a count ratio, and only two of
them — no third circle, no individual dots). My assignment requires three FIXED circles with every
individual listing's dot position independently verified against real point-in-circle geometry, so
I deliberately used a different algorithm end to end rather than reskinning theirs:
- r65/c: 2 circles, circle SIZE (radius from sqrt(count)) and DISTANCE are the solved unknowns
  (bisection targeting a Jaccard ratio), no individual dots at all — the lens itself, rendered via
  SVG clipPath, IS the entire proof.
- This candidate: 3 circles, FIXED equal radius and a static symmetric (equilateral-triangle)
  layout — nothing is solved for size/distance. The real-geometry claim instead rests on a
  deterministic grid search (`findRegionAnchor` in `venn-geometry.ts`) that samples the actual
  circle equations to find a genuinely-inside point for each of the 8 regions, plus a fixed offset
  lattice (`OFFSET_LATTICE`) that packs multiple listings into one region, each candidate
  re-validated against the same circle equations before acceptance. No clipPath, no
  bisection/bisolved distance, no aggregate blob — every one of the 16 dots is an individually
  placed, independently verified point.
No other round (v6–v26 gallery, r73–r81 unpromoted) contains a set/Venn diagram of any kind; the
rest of that list is drag-reveal sliders, dials, pins, node graphs, reorder lists, toggle
pipelines, ledgers, timelines, budget sliders, appraisal ranges, negotiation transcripts,
tracked-changes documents, renormalizing radars, order books, scatter plots, exploded stacks, and
histograms — none overlapping this device.

## Things not specified in the brief

**1. Accent hue + contrast math (lime, light theme — the hardest case the brief warns about).**
I had to pick an exact lime hex and verify both directions of the white-vs-dark-ink-on-accent
question myself, because lime is a *light* hue and inverts the brief's own worked example (which
assumes a darker accent on a dark page). I computed relative luminance by hand (sRGB → linearize →
WCAG formula) for every pairing actually used on the page:
- `L(white)=1.0`, `L(ink #0B0B0F)=0.00335`, `L(accent fill #65A30D)=0.2901`,
  `L(accent text #3F6212)=0.0984`, `L(muted #52525B)=0.0521`, `L(accent-soft #ECFCCB)=0.9179`.
- Accent fill `#65A30D` vs white page bg: `(1+.05)/(0.2901+.05)=3.09:1` → clears the ≥3:1
  large-text/non-text floor only, so it's used for fills/borders/bars/large(≥24px or ≥19px bold)
  text, never body copy.
- **White text on the `#65A30D` accent fill: `(1+.05)/(0.2901+.05)=3.09:1`** — large-text-only,
  fails small body text.
- **Dark ink `#0B0B0F` text on the `#65A30D` accent fill: `(0.2901+.05)/(0.00335+.05)=6.37:1`** —
  clears AA at every size. This is the inverse of the brief's own default-violet example (where
  dark ink only clears the large-text floor and white is the safe small-text choice) — confirming
  the rule is hue-direction-dependent, not a fixed lookup. I used dark ink on every filled-accent
  surface as a result (toggle active state, match% badge, header logo chip, skip link).
- Derived a separate, *darker* tint `#3F6212` for small accent-colored text/icons/focus rings
  (the opposite derivation direction from the brief's dark-theme example, which brightens instead):
  `(1+.05)/(0.0984+.05)=7.08:1`, clears AA at every size.
I decided to follow the brief's optional recommended direction and keep the primary CTA
neutral ink-black with white text rather than accent-filled, reserving lime for
toggles/badges/borders/focus rings — this read as the more disciplined near-monochrome choice and
sidesteps the white-on-lime failure case entirely for the highest-stakes button on the page.

**2. Body-copy line-length arithmetic (px, not `ch`).** The brief explicitly bans using the CSS
`ch` unit for this and requires the 0.44em-per-character constant computed by hand. I used three
sizes across the page and picked widths against `charsPerLine = widthPx / (0.44 × fontSizePx)`:
480px @ 16px → `480/(0.44×16) = 480/7.04 = 68.2 chars` (section intros, closing CTA body);
490px @ 18px → `490/(0.44×18) = 490/7.92 = 61.9 chars` (hero subhead, the largest body text on the
page); 400px @ 14px → `400/(0.44×14) = 400/6.16 = 64.9 chars` (testimonial quotes). All three land
comfortably under the ~70-char target with real margin, nowhere near the 75-char ceiling — the
math is recorded inline as a comment next to each usage in `tokens.ts` and the components that
consume it.

**3. What "toggling a circle off" actually *means* functionally (the brief states the visible
effect but not the underlying rule).** I defined it as AND-across-active-filters: a listing counts
as a current match only if it satisfies every filter that is currently switched ON; switching a
filter OFF removes its constraint (never adds one), so turning checks off can only reveal *more*
matches, never fewer — which is the exact behavior the brief's own illustrative quote ("flip off
ships-in-48h to see N more") describes. I surfaced the single best available "drop this check to
see N more" suggestion live (computed by re-running the same count function with one active filter
flipped off and diffing), in both the compact Hero device and the full Value-section device, so the
suggestion itself is derived data, never hand-written copy.

**4. Region→dot placement algorithm, since "real, not random" positions for potentially more than
one listing per region is not itself specified.** Rather than hand-placing coordinates (which the
brief explicitly distrusts — "not randomly placed... the geometry must be real"), `venn-geometry.ts`
computes, at module load, a deterministic grid search (step 2px over the whole 320×290 viewBox) that
samples the real three-circle equations to find a genuinely-inside anchor point for each of the 8
possible boolean regions, then packs additional listings into the same region using a fixed
concentric offset lattice, re-testing each candidate offset against the same real circle equations
(and a minimum-separation check against already-placed dots) before accepting it. Nothing is
hand-picked or randomized; every dot's position is the output of an actual membership test against
the same circles that are drawn.

**5. Data roster and photo sourcing.** I needed 16 concrete listings with a believable 2-per-region
distribution across all 8 boolean combinations (8 regions × 2 = 16) — the brief names the device
shape but not the catalog. I built a secondhand-marketplace roster (bags, watches, outerwear,
accessories, footwear, tech) and, since I could not fetch or verify new image URLs myself (no
network tool), sourced all 16 `images.unsplash.com/photo-<id>` IDs from photos *already in use
elsewhere in this repo* with a known, verified real subject (taken from existing `alt` text in
`r65/c`, `r81/b`, etc.), then matched each id's real depicted subject to an appropriately-renamed
listing, rather than inventing an item/photo pairing I couldn't confirm was truthful — every
`STATS` claim that reads like an aggregate count (`"16"`, `"3"`) is checked against
`LISTINGS.length` (16) and `FILTER_KEYS.length` (3) respectively, and `soloCount`/`countForActive`/
`regionCounts`/`dropGains` are all computed functions over the literal `LISTINGS` array, never
hand-typed numbers, so no copy claim can drift from the data.

**6. Hero-fold rule — explicitly re-checked.** Re-read the Hero section of the brief before
finalizing: `Hero.tsx` itself renders the compact `VennDevice` (three toggle buttons + the live SVG
diagram, the device's primary interactive mechanism, not an illustrative teaser of it) **and** a
fully-tagged real listing card (match%, grade, verified/self-reported, before/after discount%) in
the same component's own JSX, both driven from the same lifted `active` state as the larger device
rendered later in `ValueSection`. The spotlight listing card re-selects live as filters are toggled
(highest-`matchPct` listing currently satisfying every active filter), so it's the same real
derivation surfaced at two sizes, not a frozen teaser — satisfying both confirmed failure patterns
called out in the brief (richest device inside Hero's own markup; a real listing card present even
though the device's natural surface is a diagram, not a card).

**7. Four distinct interaction types.** (1) Hero/Value device — three independent toggle buttons
(`aria-pressed`) driving the Venn diagram's fade/highlight state, the live count, and the spotlight
card. (2) Scroll reveal — `Reveal`/framer-motion `whileInView` on every section, gated by
`prefers-reduced-motion` and mount-state via `useMotionSafe.ts`. (3) Product-preview tabs — three
`role="tablist"` lanes (`Top matches` / `Budget finds under $150` / `Verified only`) recomputing
which curated cards render. (4) Closing-CTA lead-capture form — a controlled email input + submit
button whose confirmation message echoes the live derived count *at the moment of submission*
(captured into state, not re-read from a static string), so the form itself participates in the
causal chain rather than being decorative.
