# Candidate c — repick (persona toggle, light/amber, Pretendard-only)

## Concept

**repick** is a secondhand-electronics marketplace landing page built around one deliberately
trivial input — a two-state `role="switch"` toggle labelled "Buying" / "Selling" — whose entire
job is propagation breadth rather than input complexity: flipping it rewrites the Hero's
eyebrow/headline/subhead/CTA, the four required badge types on every product card (reframed from
"AI-matched for you" buyer language to "comparable listings" seller language without dropping any
badge type), the three value-split numbers (savings% vs. payout%, time-to-match vs.
time-to-first-offer, refund window vs. payout speed), the entire testimonial set in social proof,
and the closing CTA's headline/body/button label — five regions, one `useState<Persona>` lifted in
`page.tsx`, consumed everywhere else through pure lookup tables (`HERO_COPY`, `getBadges()`,
`VALUE_SPLIT`, `TESTIMONIALS`, `CLOSING_COPY`) so no region can drift out of sync with another. The
page is near-monochrome zinc-on-white with a single amber accent reserved for fills, borders, and
large text, set entirely in Pretendard (no display face, per this round's assignment), with the
Hero's device and its two compact, full-4-badge product-proof cards built into the Hero component
itself in a 2-column desktop grid that collapses to plain top-to-bottom mobile document order
(headline → subhead → toggle+CTA → proof cards), keeping both the headline and the complete
product proof inside the 390×900 first screen.

## Accent contrast calculations (amber)

Base accent: **`#D97706`** (amber-600). Small-text/icon/focus-ring tint: **`#B45309`** (amber-700).

- `#D97706` vs. white: **3.19:1** — vs. `zinc-50` (#FAFAFA): **3.05:1**. Clears the large-text/UI
  3:1 floor on both canvas surfaces, so it is used for: the toggle thumb fill, the primary CTA
  button fill, the `ValueSplit` stat-number color (24px/`text-4xl`, qualifies as large text), card
  borders, and the closing-CTA section background.
- **Fill-text decision (brief-required check, both colors tested):** on an amber-600 fill, white
  text measures **3.19:1** — fails small-text AA (4.5:1), passes only the large-text/UI 3:1 floor.
  Dark ink (`zinc-900` `#18181B`) on the same fill measures **5.56:1** — clears AA for text of any
  size. So every small (≤19px non-bold) label printed on an amber-600 fill (the toggle's active
  label, the primary/closing CTA button labels) uses dark ink, never white — confirming the brief's
  warning that white is not safe on amber.
- Tint `#B45309` (amber-700), used for the eyebrow label, "Why this match?" disclosure link, and
  quote-mark icon, directly on light page surfaces: **5.02:1** vs. white, **4.81:1** vs. `zinc-50`.
  Both clear 4.5:1 AA for small text/icons, which is what the base `#D97706` (3.19/3.05) cannot do.

## Body-width character calculation

Constant per DNA: `charsPerLine = containerWidthPx / (0.44 × fontSizePx)` (not `ch`).

- Hero subhead / Product Preview body: `max-w-[500px]` at `16px` (desktop `sm:text-base`) →
  `500 / (0.44 × 16) = 500 / 7.04 ≈ 71 chars`. (Mobile renders narrower than the 500px cap because
  the viewport itself constrains it, so 71 is the binding worst case, reached only at ≥640px.)
- Closing CTA body: `max-w-[490px]` at `16px` → `490 / 7.04 ≈ 70 chars` (deliberately tuned down
  from an initial `550px` draft, which would have computed to **78 chars** — over the 75-char
  ceiling — before this fix).
- Value-split column caption: `max-w-[280px]` at `14px` → `280 / (0.44 × 14) = 280 / 6.16 ≈ 45
  chars` — well under 65, acceptable since it's a short caption, not a running paragraph.
- Social-proof pull-quote: `max-w-[550px]` at `20px` (`sm:text-xl`, the size active once the
  container can actually reach 550px) → `550 / (0.44 × 20) = 550 / 8.8 ≈ 63 chars` — under the 70
  target but still inside the only hard limit (the 75-char ceiling), and acceptable for an
  editorial pull-quote treatment.

## 브리프에 없던 것

1. **Default persona + product set.** The brief leaves the default persona and the specific
   products/testimonials to the designer. ① Decided: default = "buying"; products = MacBook Air
   M2, iPhone 13 Pro, PS5, iPad Air 5 (2 in Hero, all 4 in Product Preview); testimonials are 3
   distinct quotes per persona. ② Why: "buying" reads as the more natural first-visit intent for a
   resale marketplace, and it lets the Hero's default state show the richest badge set (AI-match +
   grade + seller verification + discount) without needing invented seller-specific jargon to carry
   the first paint.

2. **Closing CTA surface color.** The brief's light-theme assignment doesn't say whether a closing
   CTA band may go dark. ① Decided: kept it light — a full-bleed `amber-600` band with white
   large-text heading and dark-ink (`zinc-900`) small body text, rather than a `zinc-900` dark
   banner. ② Why: a dark closing section would quietly reintroduce a second "theme" on a page
   explicitly assigned pure light/zinc-50, and it also doubles as the required accent-on-fill
   contrast demonstration (see calculations above) instead of adding an unrelated dark surface to
   audit.

3. **Second toggle instance in Value Split.** The brief specifies one lifted boolean but doesn't
   say whether the control itself may appear more than once. ① Decided: rendered a second, smaller
   `PersonaToggle` in the `ValueSplit` section header, wired to the exact same `persona`/`setPersona`
   passed down from `page.tsx` — not a second `useState`. ② Why: Value Split is scrolled to well
   after the Hero's toggle is out of view; giving the viewer a nearby way to flip it (without
   duplicating state) keeps the device usable mid-page instead of forcing a scroll back up, while
   still satisfying "single lifted state consumed via pure derivation."

4. **Per-card "Why this match?" disclosure.** The brief asks for 4+ real interactions and suggests
   a "hover-expand on a product card" as one option. ① Decided: implemented as a keyboard-operable
   `<button aria-expanded>` disclosure (not hover-only) that reveals one extra sentence of
   match/grading reasoning per card. ② Why: hover-only interaction isn't reliably reachable by
   keyboard/focus-visible, which the brief's own a11y section hard-requires for every Tab-reachable
   element — a real disclosure button satisfies both the interaction-count ask and the focus-visible
   requirement at once.

5. **Product images.** The brief requires `next/image` with a fixed URL but doesn't supply photos.
   ① Decided: four `images.unsplash.com` URLs (already an allow-listed remote pattern in
   `next.config.ts`) with fixed `w`/`h`/`fit=crop` query params, `fill` layout inside a
   reserved-aspect-ratio + `bg-zinc-100` container. ② Why: this satisfies "container reserves fixed
   aspect-ratio + background color" regardless of whether any individual photo URL resolves at
   render time — a failed image load never collapses the badge row or the card layout.

6. **Testimonial carousel reset on persona switch.** Not specified by the brief. ① Decided: the
   carousel's local `index` state resets to `0` via a `useEffect` keyed on `persona`. ② Why: without
   this, flipping the toggle while viewing e.g. testimonial index 2 would silently swap in whichever
   testimonial happens to sit at index 2 of the *other* persona's array — correct in that it's still
   reading the one lifted `persona`, but confusing for the viewer, who would see the quote change
   with no visual continuity. Resetting to 0 keeps the swap legible without adding a second source
   of truth for which persona is active.
