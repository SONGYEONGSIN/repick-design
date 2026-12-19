**Concept**: repick / "True Frame" — a draggable before/after inspection-photo wipe for secondhand camera gear (35mm rangefinder bodies, lenses, medium-format, cases). Dragging the handle moves between the seller's listing photo and repick's own inspection photo of the same item, and the condition grade + price recompute live as a continuous function of the drag position — not a cosmetic image crossfade.

Output: `app/src/app/landing-evolve/r71/a/{page.tsx,LandingClient.tsx,Header.tsx,Hero.tsx,ProductShowcase.tsx,ValueSplit.tsx,SocialProof.tsx,ClosingCta.tsx,Footer.tsx,data.ts,styles.ts}`

**This is the reassignment of `auto-landing-r70/a`**, rebuilt fresh (own file split, own variable names, own copy) specifically to fix the §3 `focus` hard-gate failure that dropped the original — see `## Focus-ring audit` below for the fix and the full audit it was supposed to get the first time.

## 브리프에 없던 것

① **Accent contrast math (rose, required calculation)**

- **Base** `#E11D48` (rose-600) — fills, borders, bars, large text (≥24px or ≥19px bold) directly on the page background.
- **Tint** `#FDA4AF` (rose-300) — focus rings, small text, icons.

Computed with the standard WCAG relative-luminance formula (sRGB → linearize → `0.2126R+0.7152G+0.0722B` → `(L1+0.05)/(L2+0.05)`), verified with a small throwaway Node script rather than eyeballed:

| Pair | Ratio | Floor it must clear | Clears? |
|---|---|---|---|
| `#E11D48` vs dark ink `#0B0B0F` (page bg) | 4.18 | large-text 3:1 | ✅ — not 4.5:1, so `#E11D48` is never used as small body text directly on the page bg, only ≥24px/≥19px-bold text, fills, bars, borders |
| `#E11D48` vs white `#FFFFFF` | 4.70 | small-text 4.5:1 | ✅ (the pair that matters: every button label on an `#E11D48` fill is white, never dark ink) |
| `#E11D48` vs black ink `#000000` | 4.47 | small-text 4.5:1 | ❌ just under — this is why dark ink is never used as text on the fill, only white, exactly as the brief's rule anticipates |
| `#FDA4AF` vs page bg `#0B0B0F` | 10.39 | small-text 4.5:1 | ✅ comfortably — this is the pair actually used for focus rings/icons/small text |
| `#A1A1AA` (muted token, used as the dark-mode zinc-400 floor) vs page bg | 7.66 | small-text 4.5:1 | ✅ |

**Usage rule that follows from the math**: `#E11D48` fills every rose button/pill/toggle-on state and border, always paired with white text per the brief's "small text on a filled accent must be white" rule (confirmed above: white clears 4.70, black ink does not clear 4.47). `#FDA4AF` is the only rose used at small sizes on the bare page background — focus-ring color, the eyebrow label, stat highlights, icon tints. No light/tinted surfaces exist on this page (no white cards, no light chips), so the "go darker on a light surface" branch of the brief's rule never applies here.

② **Body line-length (required calculation, 0.44em constant, no `ch`)**

- Primary body copy (hero subhead, Value-section paragraph, Closing-CTA paragraph) is `text-lg`/`text-base` (18px/16px) inside a shared `PROSE_MEASURE = max-w-[488px]` constant in `styles.ts`. At the smaller 16px size: `488 / (0.44 × 16) = 488 / 7.04 ≈ 69.3 characters/line` — under the 75-char hard cap and close to the ~70 target with a small margin, not sitting on the knife's edge. At 18px the same 488px column runs narrower still (`488 / 7.92 ≈ 61.6 chars`), which is on the short side of the target but that's the safe direction per the brief (shorter is fine, only the upper bound is a defect).
- Card-level copy (product-grid descriptions, testimonial quotes, FAQ answers) deliberately uses a narrower column (`max-w-[1180px]` grid cells divided 3-up, each ≈ 360px) at `text-sm` (14px): `360 / (0.44 × 14) ≈ 58.4 chars` — well under the cap, appropriate for secondary/supporting copy rather than the primary read.
- `ch` is never used anywhere in this candidate's CSS, including for the one place it would have been tempting (the footer tagline) — that one is a fixed `max-w-[140px]` instead, derived the same way (`22 target chars × 0.44 × 14px ≈ 135.5px`, rounded up).

③ **Other judgment calls**

- **Device → real recompute, and it survives to the end.** `heroDepth` (0–100) is a single `useState` lifted in `LandingClient.tsx`. `lerp()` + `gradeForScore()` in `data.ts` turn it into a condition score → letter grade and a certified price, recomputed inline in `Hero.tsx` on every render (not a discrete crossfade swap at a breakpoint). The *same* `heroDepth` value is passed down again to `ClosingCta.tsx`, which re-runs the identical `lerp`/`gradeForScore` calls to show "your grade/your price" at the bottom of the page — dragging the handle and then jumping straight to the closing section shows the same numbers, not a hardcoded restatement.
- **Second manipulation, same discipline.** `ValueSplit.tsx`'s inspection toggle (`inspectionIncluded`, also lifted in `LandingClient.tsx`) drives `catalogStats()` — three stat tiles (avg. verified condition, avg. price adjustment, certified-listings count) all recompute from the same boolean. That boolean is *also* threaded into `ClosingCta.tsx`, which reports the live catalog-average saving and changes its own copy depending on whether the toggle is on. Both manipulations from earlier sections are still live at the bottom of the page, independently.
- **Hero fold check.** `Hero.tsx`'s own `export default function Hero()` return statement contains: the h1 + subhead + single primary CTA, the full drag-wipe device (image pair + seam + slider handle + live grade/price/depth readout), and two additional compact "companion" product proof cards (image + match% + grade + verified badge + discount%) defined via a `CompanionCard` helper *in the same file*. Nothing proof-bearing is imported from a sibling section — `ProductShowcase.tsx` is a separate, later section with its own additional six-item grid, not where the fold's proof lives.
- **Mobile fold, specifically.** First pass had the DOM order headline → CTA → companion cards → device, which on a narrow single-column stack put the actual manipulation (and most of its proof) past ~780px before it even started rendering — the same failure mode `r70/a`'s own note flagged for itself. Fixed the same way: the hero's single two-column grid became three grid children (headline / device+readout / CTA+companions) with `order-1/2/3` on `<lg` and explicit `lg:col-start`/`lg:row-start`/`lg:row-span-2` placement at `lg+` to rebuild the original side-by-side read. On mobile the device (with grade, price, inspection-depth, match% and a "repick-inspected" verification line all in its own readout) now renders directly under a two-line headline and a two-line subhead, so it alone already satisfies "product + proof" before a viewer ever reaches the companion cards below it. Also trimmed the device frame to `aspect-[16/10]` (from 4/3) and the header's mobile padding, both purely to buy fold margin.
- **Badge placement.** Every match%/grade/verification/discount indicator — in the hero's companion cards and in the full `ProductShowcase` grid — renders in a row below the photo, separated by a border, never as an absolute overlay on the image itself. The only thing that sits on top of a photo is the wipe seam/handle, which is the mechanism, not a proof badge.
- **4+ real interactions.** (1) the hero drag-wipe — pointer drag via `pointermove`/`pointerup` on `window` while dragging, plus full keyboard support (`role="slider"`, Arrow keys ±5, Shift+Arrow ±20, Home/End) and click-anywhere-on-track-to-jump; (2) scroll-triggered `whileInView` reveals (product grid, value tiles, testimonials), all gated by `useReducedMotion()` so the reduced-motion branch renders straight into its final `opacity:1` state instead of ever parking at `opacity:0`; (3) the product-preview category filter (`All`/`Rangefinders`/`Lenses`/`Medium Format`/`Cases`), which both filters the visible cards and recomputes the "avg grade / avg savings" line above the grid from exactly that filtered subset; (4) the Value section's inspection on/off toggle, recomputing three stat tiles simultaneously; (5) the closing email-capture form, with real client-side validation (`includes("@")` + length check) and an `aria-describedby`-linked error message, not a decorative input.
- **Grade/price model.** Each of the 6 catalog items carries a `sellerScore`/`repickScore` pair (seller's self-reported condition vs. repick's own inspection score) and a `listingPrice`/`verifiedPrice` pair. The hero interpolates between the first item's pair as a function of `heroDepth`; the showcase grid and Value-section aggregates always use the *settled* `repickScore`/`verifiedPrice` end state (these are listings that have already been inspected, not mid-drag). The FAQ copy is scoped honestly to match what the page actually shows: "on this page, every unit was photographed at its best angle, so inspection only ever finds more" rather than a universal claim the on-page data doesn't back up.
- **Domain.** Secondhand film-camera gear (rangefinder body, two primes, two medium-format bodies, a hard case) across 4 categories — chosen because visible cosmetic wear (haze, light-seal wear, shutter count) is exactly what a flattering listing photo omits and a macro inspection photo makes legible, which is what makes the wipe device meaningful rather than decorative.
- **No convergence idiom.** No expand/collapse "why AI chose this" disclosure pattern — the match-reasoning tags are always-visible chips on every card, consistent with "proof shown by default, manipulation strengthens it rather than gating it."

## Focus-ring audit

The original `auto-landing-r70/a` failed the real-Tab-press `focus` hard gate 12/12. The 1-fix removed a stray `transition-[outline-color]` from the shared ring constant and only fixed 4 of 12 — the remaining 8 were every element using the three derived button/link constants, each of which separately appended its own `transition-colors duration-150` for its hover color change, and Tailwind v4's `transition-colors` utility expands to a property list that **includes `outline-color`**, reintroducing the exact same fade-instead-of-snap bug on top of an already-fixed ring.

This candidate's `RING` constant (`styles.ts`) is built to make that bug structurally impossible rather than just absent today:

- It never sets `outline-style` to `"none"` (no `outline-none`, no `outline-hidden`) — `--tw-outline-style` is left at Tailwind's own base-layer default (`solid`) and is never touched again, so there is no stuck-at-`none` custom-property value for a later `focus-visible:outline-*` rule to inherit. (Verified by compiling this exact class combination through the project's installed Tailwind v4 via a throwaway `postcss` script and reading the generated CSS — `outline-style: var(--tw-outline-style)` only ever resolves against the one declaration that sets the variable, and that declaration is never `"none"` here.)
- It never uses `ring-*`/`ring-offset-*` (Tailwind v4's other documented dead idiom — `ring-offset-*` paints fully transparent).
- At rest it is `outline outline-2 outline-offset-2 outline-transparent` (a real, always-present solid-style outline that's simply invisible); on `:focus-visible` only `outline-color` changes, to `#FDA4AF`. Verified against the real compiled dev CSS for this route: `.focus-visible\:outline-\[\#FDA4AF\]:focus-visible { outline-color: #fda4af; }` — a single-property rule, nothing to fade.

Every constant in `styles.ts` that carries `RING`, and whether its own hover-transition property list excludes `outline-color`:

| Constant | Used by | Hover transition property list | Excludes `outline-color`? |
|---|---|---|---|
| `TOP_NAV_LINK` | Header nav links, logo link | `transition-[color]` | ✅ |
| `PRIMARY_BUTTON` | Hero CTA, Closing CTA submit button | `transition-[background-color]` | ✅ |
| `GHOST_BUTTON` | Hero secondary CTA, Header "Get started" | `transition-[border-color]` | ✅ |
| `FILTER_PILL` | Product-preview category pills | `transition-[color,background-color,border-color]` | ✅ |
| `TOGGLE_TRACK` | Value section's inspection switch | `transition-[background-color]` | ✅ |
| `INLINE_LINK` | Footer link list | `transition-[color]` | ✅ |
| `TEXT_INPUT` | Closing-CTA email input | `transition-[border-color,background-color]` | ✅ |
| `DRAG_HANDLE` | Hero wipe slider handle | `transition-[border-color,transform]` | ✅ (`transform` is unrelated to the color-transition family entirely) |
| `ICON_BUTTON` | Footer social icon links | `transition-[color,border-color]` | ✅ |
| `RING` (used bare, no extra hover transition attached) | FAQ `<summary>` elements, skip-to-content link | — (no hover-color transition on these elements at all) | ✅ trivially |

No constant in this file uses the blanket `transition-colors` or `transition-all` utilities anywhere (grepped the whole candidate folder to confirm zero occurrences outside of the explanatory comments describing the bug itself).
