**Concept**: repick / "True Frame" — a draggable before/after inspection-photo wipe for secondhand camera gear (35mm rangefinder bodies, lenses, medium-format, cases). Dragging the handle moves between the seller's listing photo and repick's own inspection photo of the same item, and the condition grade + price recompute live as a continuous function of the drag position — not a cosmetic image crossfade.

Output: `app/src/app/landing-evolve/r70/a/{page.tsx,ui.tsx,RevealWipe.tsx,data.ts}`

## Brief gaps

① **Accent contrast math (rose, required calculation)**

Chosen rose family, two shades:

- **Base** `#E11D48` (rose-600) — fills, borders, bars, and large/bold text directly on the dark page background.
- **Tint** `#FDA4AF` (rose-300) — small text, icons, the focus ring.

Computed with the standard WCAG relative-luminance formula (sRGB → linearize → `0.2126R+0.7152G+0.0722B` → `(L1+0.05)/(L2+0.05)`):

| Pair | Ratio | Floor it must clear | Clears? |
|---|---|---|---|
| `#E11D48` vs white `#FFFFFF` | 4.70 | small text 4.5:1 | ✅ (barely — this is the pair that matters, see below) |
| `#E11D48` vs dark ink `#0B0B0F` (page bg) | 4.18 | large text 3:1 | ✅ — not 4.5:1, so `#E11D48` is only used as text at ≥24px/≥19px-bold sizes directly on the page bg, never as small body text |
| `#FDA4AF` vs dark ink `#0B0B0F` | 10.39 | small text 4.5:1 | ✅ comfortably |
| `#FDA4AF` vs white `#FFFFFF` | 1.89 | — | not used; this page has no light surfaces |
| `#A1A1AA` (given muted token) vs `#0B0B0F` | 7.66 | small text 4.5:1 | ✅ |

**Usage rule I derived from that math**: `#E11D48` is the fill color on every rose button/border/progress-bar, and the brief's own rule ("on a filled accent background, small text must be white, not dark ink") checks out for this exact shade — white-on-`#E11D48` is 4.70, which clears the small-text 4.5:1 floor (margin is thin, ~0.2, so I kept button labels at 14–16px/600-weight rather than anything lighter-weight or smaller). For everywhere else that needs rose at small sizes — icons, bullet dots, eyebrows, the focus ring, badge highlights — I used the lighter tint `#FDA4AF`, which is the brief's "go lighter on a dark surface" branch (the "go darker" branch is for light surfaces, and this page deliberately has none — every card, badge and form field sits on the dark bg or the slightly-lifted dark surface `#131318`, never on a white/light chip).

**Ghost number** (the "03" watermark behind the Value section): rendered as `text-white/40` over the page bg. Alpha-composited by hand (40% white over `#0B0B0F` → linearized), the resulting contrast is **3.78:1**, which clears the 3:1 large-text floor (it's rendered at `9rem`–`13rem`, nowhere near small text) with real margin rather than sitting on the edge of 3.0.

② **Body line-length (required calculation, 0.44em constant, no `ch`)**

- Hero subhead + closing-CTA paragraph: container `max-w-[30rem]` = **480px**, set in `text-base` = **16px**. `480 / (0.44 × 16) = 480 / 7.04 ≈ 68 characters/line` — under the 75 cap, close to the ~70 target without being a knife's edge.
- Value-section column body: three columns inside the `max-w-[1120px]` content width with `lg:gap-8` (32px) between them → each column ≈ `(1120 − 2×32) / 3 ≈ 352px`, set in `text-[15px]`. `352 / (0.44 × 15) = 352 / 6.6 ≈ 53 characters/line` — well under the cap (narrower is fine per the brief; these are short supporting paragraphs, not the primary read).

③ **Other judgment calls**

- **Device → real recompute, and it survives to the end.** `reveal` (0–100) is a single `useState` lifted in `ui.tsx` (the top-level client component). Three pure functions in `data.ts` — `confidenceAt`, `priceAt`, `gradeAt` — turn it into an inspection-confidence %, a dollar price, and a grade label/detail. The *same* `confidence`/`price` values (not hardcoded restatements) are read again in the Value section's third column and in the Closing CTA's headline, paragraph and progress reasoning — dragging the hero handle and then scrolling straight to the bottom shows the identical number.
- **Mobile fold.** First pass had the device+proof card ~600px down the page on a 390px frame once the full subhead/CTA/stats sat above it — technically "inside Hero's JSX" but not visible without scrolling. Fixed by splitting Hero into three sibling grid items (headline / device+proof / subhead+CTA+stats) with `order-1/2/3` on the `<lg` single column and explicit `grid-column`/`grid-row` placement at `lg+` to rebuild the original two-column reading. The stats row is also `hidden lg:grid` (decorative supporting data, not load-bearing on mobile). Net effect: on a 390×844 frame the device image renders fully within the first screen, right after a compact one-line eyebrow + two-line headline.
- **Focus ring.** Wrote this from scratch rather than ring+ring-offset or `outline-none`+`focus-visible:outline`: the ring sets `outline-style: solid` *unconditionally* (`[outline-style:solid] outline-2 outline-offset-2`) and only ever toggles `outline-color` between `transparent` and `#FDA4AF` on `:focus-visible`. Since `outline-style` is never set to `none` anywhere, there's nothing for a later same-specificity rule to cancel, and the only thing that changes on focus is the one property (color) that Tailwind's variant ordering has always handled reliably.
- **3 rendered weights.** Audited: only `font-semibold` (600, used for eyebrows/captions/button labels/tab labels) and `font-extrabold` (800, used for all headings/display numerals/stat figures) are ever applied; everything else (body copy, captions, footnotes) is unstyled 400. No `font-bold`, `font-medium`, or `font-black` anywhere in the three files.
- **4 real interactions.** (1) the hero drag-wipe, pointer + full keyboard (`role="slider"`, arrow/Home/End) + click-to-set on the track; (2) scroll-triggered `whileInView` reveals on the product grid, the value columns, and the testimonials, all `motion-reduce`-safe (variants collapse to `opacity:1` with no `y` offset when `prefers-reduced-motion` is set, so nothing is ever stuck at `opacity:0`); (3) the product-preview sort tablist (Best match / Lowest price / Highest grade), roving-tabindex + arrow-key accessible, that deterministically re-sorts the four cards; (4) the email-capture form in the Closing CTA, with real client-side validation (regex + an error message tied via `aria-describedby`) rather than a decorative input.
- **Badge placement.** Product-card match%/grade/verification/discount badges live in their own row directly under the photo (separated by a border), never overlaid on the image, per the rule about overlay badges colliding with broken-image alt text.
- **Handle vs. overflow-hidden.** The drag handle is centered exactly on the seam, so at `value = 0` or `100` it sits half outside the image area by design. It's rendered as a sibling of the `overflow-hidden` image-clip wrapper (not a child of it) specifically so the rounded photo corners never slice the handle off at the extremes.
- **Numbers reconcile.** Hero item: seller lists at $680, repick's fully-inspected floor is $512 (spread $168). `priceAt`/`confidenceAt` interpolate linearly between those across `reveal` 0–100 (confidence 58→98%). The same camera's *settled* listing in the product grid shows the end-state numbers (Good (B), 94% match, $512, −25%, computed as `round((680−512)/680×100)`), which is deliberately a different, static snapshot from the hero's live in-progress number — the hero is the process demo, the grid card is the finished listing.
- **Domain.** Secondhand film-camera gear (rangefinder body, 50mm lens, medium-format body, half-case) — chosen because visible cosmetic wear (brassing, seal condition, haze) is exactly the kind of thing a seller's flattering listing photo omits and an inspection photo makes legible, which is what the drag device needs to be meaningful rather than decorative.
- **No disclosure pattern.** Deliberately didn't add an expand/collapse "why AI chose this" control (flagged as a convergence risk in the brief) — reasoning tags are just always-visible chips on each card, which also kept the required-interaction count achievable without reaching for that idiom.
