# Candidate b — "Dispatch Plan" (Fulfillment Timeline Recompute)

A dark, blue-accented repick landing page whose hero crosses one continuous urgency slider
("How fast do you need it") with one insured-shipping toggle to drive a live Inspect →
(Protect) → Pack → Ship → Deliver stage bar: every stage's hours, the total ETA ("Dec N, in
N days"), and the dispatch fee recompute on every drag/tap of either control — the same live
price and ETA are then quoted again, unhardcoded, in the Value section and the closing CTA.

## 브리프에 없던 것

1. **Accent hex + computed contrast.**
   Decided: base accent `#3366FF` for large fills (buttons, bars, borders); a lighter tint
   `#6690FF` for small text/icons/focus rings, per the brief's "lighten on dark canvas" rule.
   Computed with the real WCAG relative-luminance formula (sRGB → linear, `L =
   0.2126R+0.7152G+0.0722B`, contrast `(L1+.05)/(L2+.05)`):
   - `#3366FF` vs canvas `#0B0B0F`: L≈0.1743 vs L≈0.00345 → **4.20:1** (clears the 3:1 large-fill
     floor — used for button backgrounds, toggle track, timeline bars, borders, never for small
     text).
   - `#3366FF` vs white `#FFFFFF`: **4.68:1**.
   - White text on `#3366FF` fill (the CTA button label): **4.68:1** — clears 4.5:1 AA for small
     text, so white-on-accent is the button's text color.
   - `#6690FF` vs canvas `#0B0B0F`: L≈0.300 vs L≈0.00345 → **6.55:1** — clears 4.5:1 comfortably,
     so this tint is what's used for every small accent-colored label, icon, and the
     `focus-visible` outline color.
   - "Darkest ink" on this (dark) canvas has no separate color from the canvas itself, so it's
     reported as the canvas figure above.
   Why: the brief requires computing real numbers, not eyeballing a Tailwind palette entry; two
   accent variants (base + tint) were necessary because the single base hex clears 3:1 but not
   4.5:1, exactly the trap the brief warns about.

2. **Muted-text floor.** Replaced every `zinc-500` *text* usage with `zinc-400` after noticing
   `zinc-500` (`#71717A`) on the `#0B0B0F` canvas measures only **~4.06:1** — under this round's
   explicit dark-canvas floor of "never below zinc-400." `zinc-500` was kept only on two purely
   decorative icons (an unfilled `Shield`, a `BadgeCheck`) that sit beside their own text label,
   since icon/non-text contrast only needs 3:1 (zinc-500 clears it at ~4.06:1).

3. **Line-length container widths (no `ch`).** Using the repo's stated constant
   (`chars ≈ width_px / (0.44 × font_px)`): hero/section subheads use `max-width: 29rem–30rem`
   (464–480px) at 15px body text → `464/(0.44×15) ≈ 70.3` and `480/(0.44×15) ≈ 72.7` characters —
   both inside the 65–75 target, centered near 70.

4. **Stage durations, fees, and the "today" fixture.** Invented in `lib/timeline.ts`, all plain
   arithmetic, no `Date`:
   - Base (urgency = 0) vs rush (urgency = 100) hours per stage: Inspect 18→4, Pack 10→3,
     Ship 46→11, Deliver 14→4. Linear interpolation on `t = urgency/100`.
   - Protect (insured-only) stage: fixed 6h regardless of urgency — insurance paperwork and
     reinforced packaging don't compress, which is also the point made in the Value section copy.
   - Rush fee: `round(t × $42)`, i.e. $0–$42. Insurance fee: flat `$9`.
   - "Today" fixture: `Dec 8` (matches the session's real date, but is hardcoded as a plain
     number, never read from a clock) — `arrivalDate = "Dec " + (8 + totalDays)`. Stage totals
     never exceed ~4 days, so no month-rollover logic was needed; documenting that limitation
     rather than building unused calendar math for it.
   - Why these specific numbers: chosen so the slider produces a visibly different total-hours
     figure on nearly every tick (continuous recompute) while the *day-bucket* ETA label still
     only changes a few times across the full 0–100 range — mirroring how real shipping ETAs
     behave, and giving the Value section's "longest stage" callout (Ship, almost always) real
     variation to report.

5. **Default control state.** Urgency defaults to 35 (lands in the "Priority" tier) and insured
   defaults to off, so the hero shows a fully computed, non-trivial plan at rest — satisfying
   "the proof is visible by default, manipulation strengthens it."

6. **Product fixtures and Unsplash photo IDs.** Four fixed items (`lib/products.ts`) with
   invented match/grade/price numbers. Photo IDs (`1551028719-00167b16eac5` jacket,
   `1484704849700-f032a568e944` headphones, `1542291026-7eec264c27ff` sneakers,
   `1516035069371-29a1b244cc32` camera) were chosen as specific, well-known Unsplash photo IDs
   rather than a random/seeded feed — see the honesty note below on why these specific IDs carry
   some uncertainty.

7. **Hero fold compactness, mobile.** No measurement tool was available to this role, so the
   hero was hand-budgeted stage-by-stage (headline 2 lines with no forced `<br>`, a one-line
   trimmed subhead, badges as a fixed 2×2 grid instead of unpredictable flex-wrap, the reassurance
   microcopy hidden below `sm:`, and the device panel's internal margins tightened) to a rough
   total of ~590px at 390px width — under a typical ~650–700px usable fold. This is an estimate,
   not a measurement; flagged as a risk below.

8. **Folio numbers instead of ghost numerals.** The brief explicitly offers this as the safer
   alternative to a large faint watermark numeral, so the Value section's three tiles use a
   small `01 / 02 / 03` corner label at normal small-text size/color (`zinc-400` on the card's
   near-canvas background) rather than an oversized faint numeral, sidestepping the contrast trap
   entirely rather than computing around it.

9. **Focus-visible mechanism.** Every focusable element uses `focus-visible:[outline:2px_solid_#6690ff] focus-visible:[outline-offset:2px]` — a single Tailwind v4 arbitrary-property
   declaration for the whole `outline` shorthand — instead of separate `outline-2` /
   `outline-offset-2` / `outline-[#6690ff]` utilities, to avoid any ambiguity about whether
   `outline-style` ends up set. No `outline-none` is used anywhere in this route, so there's no
   `--tw-outline-style` cancellation risk.

## Self-disclosed risk (for the review step)

- **Hero-fold math is estimated, not measured.** I could not run the dev server or a screenshot
  tool in this role. The ~590px mobile estimate in point 7 above could be off if actual rendered
  line-heights, the variable Pretendard font's real metrics, or the Archivo Display headline
  face's real cap-height differ meaningfully from my assumptions. This is the single biggest risk
  in this submission.
- **Unsplash photo IDs are my best specific recollection, not verified over the network.** If any
  of the four IDs doesn't resolve, the fixed `aspect-[4/3]`/`bg-zinc-800` container and required
  `alt` text mean layout won't break and nothing will collide with a badge (badges are always in
  their own row below the photo, never overlaid) — but the image itself may 404.
  `images.unsplash.com` is confirmed present in this app's `next.config` `remotePatterns`, so the
  domain itself is allowed.
  - [IMAGE_NOT_VERIFIED]
- **`aria-live="polite"` on the hero readout** updates on every slider drag tick. Browsers
  typically coalesce rapid "polite" announcements, and the range input's own `aria-valuetext`
  (read on demand) is the primary screen-reader channel, but a reviewer with strict views on
  live-region hygiene during continuous drag may want that `aria-live` removed in favor of
  `aria-valuetext` alone.
- **Clamp-based headline sizing** was computed by hand (`clamp(2rem, 0.95rem + 5vw, 4.25rem)` for
  the H1, similar for H2s) rather than verified in a browser; the end points were chosen so the
  mobile minimum and desktop maximum both look intentional, but the exact crossover width wasn't
  tested.
