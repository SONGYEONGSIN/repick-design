# Candidate b — round auto-landing-r77

## Concept

**repick · taste calibration** — the hero is a six-card swipe-decision deck (`Raw Selvedge
Straight-Leg Jean`, `Shearling-Collar Wool Coat`, `Cable-Knit Wool Cardigan`, `Structured Leather
Tote`, `Suede Chelsea Boots`, `Bias-Cut Slip Midi Dress`), framed as teaching repick's matching
model your taste in one minute flat. Each card shows match%, condition grade, seller/authentication
verification and the discount off retail, plus a "why the AI picked this" disclosure. Dragging the
card (framer-motion `useMotionValue`/`useTransform` drag-follow with rotation + threshold-triggered
fly-off, spring back under threshold) or pressing the two always-visible **Reject** / **Accept**
buttons, or focusing the deck and pressing the **left/right arrow keys**, all funnel into one
`onDecide` callback — so drag, click and keyboard produce byte-identical state changes. The taste
profile is computed from six literals with zero randomness: accepted-category / price-tier / era
mode (first-to-reach-max tie-break, deterministic), plus average match%, rendered as a sentence in
the same shape as the brief's own example — *"Mostly vintage denim · mid-range price · 94% avg.
match."* That panel sits inside Hero's own JSX (not a sibling section), is visible at rest (shows a
"0 accepted · 0 rejected" zero-state before any swipe, never hover-gated), and the identical
`TasteProfile` object is threaded down as a prop to the showcase's filter-chip default, the value
section's third pillar body copy, and the closing section's headline + email-capture success
message — nothing downstream re-derives its own guess at the numbers.

**Font/weight/accent:** `--font-display-grotesk` on headline-scale text only (h1 in Hero; h2 in
Showcase/ValueProps/SocialProof/Closing), never on small or repeated text, never alongside a second
display face. Exactly three rendered weights: 400 (`font-normal`), 600 (`font-semibold`), 800
(`font-extrabold`) — grepped the whole route for `font-bold`/`font-medium`/`font-light`/bare
`<strong>` and found none in actual markup (one hit was inside a comment). Accent hue: **rose**
(`#E11D48`, Tailwind rose-600), not amber/teal/sky/indigo. Computed via WCAG relative luminance
(sRGB → linearize → `L = 0.2126R + 0.7152G + 0.0722B` → `ratio = (Lmax+0.05)/(Lmin+0.05)`), exact
hexes, not guessed:

- `#E11D48` (ACCENT) vs white `#FFFFFF` = **4.697:1** — clears the 4.5:1 *small*-text floor, not
  just the 3:1 large-text floor, so this one shade doubles as fills/borders/bars/large text *and*
  small text/icons/focus rings on white.
- `#E11D48` vs the neutral alternating-section bg `#FAFAFA` (zinc-50) = **4.500:1** — right at the
  floor, verified not assumed; used there too.
- `#E11D48` vs ink `#15131A` = **3.922:1** — only the 3:1 large-text floor; never used as
  rose-on-ink running text.
- White text on an `#E11D48` fill (every filled CTA button label) = **4.697:1** — passes AA for
  small text. This is the color used on every filled button on the route.
- Ink text on an `#E11D48` fill = **3.922:1** — only the large-text floor; not used anywhere on
  this route (documented so the omission is a verified choice, not an oversight).
- **The one reversal**: the taste-profile panel is filled with the route's single color-tinted
  surface, rose-50 (`#FFF1F2`). `#E11D48` set as small text directly on *that* tint measures only
  **4.276:1** — fails the 4.5 floor it clears everywhere else, because rose-50 is lighter than
  plain white. `#BE123C` (rose-700, ACCENT_DEEP) on that same tint measures **5.721:1** and clears
  it, so small rose-colored text/icons on the tinted panel use rose-700, everywhere else they use
  rose-600.
- Muted-text floor, surface-tone-conditional: zinc-500 vs white = **4.833:1** (pass, used); zinc-500
  vs zinc-50 = **4.630:1** (pass, zinc-50 is achromatic so it doesn't need to raise to zinc-600);
  zinc-500 vs rose-50 = **4.399:1** (fails — this is why the tinted panel's secondary text uses
  zinc-600, measuring **7.036:1** on that tint, instead).

**Line length (0.44em constant, not `ch`):** chars/line = container-px / (0.44 × font-size-px).
Hero subhead, 16px, `max-w-[480px]`: `480 / (0.44×16=7.04) = 68.2` chars. Social-proof quote, 17px,
`max-w-[480px]`: `480 / 7.48 = 64.2`. Closing subhead, 16px, `max-w-[460px]`: `460 / 7.04 = 65.3`.
Footer, 12px, `max-w-[360px]`: `360 / 5.28 = 68.2`. Value-pillar body, 15px, `max-w-[300px]`:
`300 / 6.6 = 45.5` (short by design — a narrow 3-up column, not a reading column). All five sit at
or under ~70, clear of the 75 ceiling, and each width is the literal Tailwind `max-w-[…]` class
actually shipped in the component, not a number computed after the fact and left to drift.

**Completeness vs. Linear/Stripe/Vercel-level references:** persistent header with working anchor
nav and CTA; one real swipe-decision device with a full keyboard path and verified focus handling
on deck completion; a second, independent non-swipe interaction (category filter chips that
default-follow the live profile until manually overridden); scroll reveals gated on
`prefers-reduced-motion` everywhere; a working client-side-validated email capture form with error
and success states; social proof with quotes + stats; a closing section whose headline and
email-success copy are both literally templated from the same live `TasteProfile`, not hardcoded.
Short of real backend wiring and real photography (blocked in this sandbox only, per the brief's
own note), this is feature-complete for a production marketing route.

## 브리프에 없던 것

- **① Exact product category/price-tier/era taxonomy for the deck.** ② Invented six categories
  (Denim, Outerwear, Knitwear, Bags, Footwear, Dresses), two eras (Vintage/Modern), three price
  tiers (Budget/Mid/Premium) spread one-each-ish across the six cards. ③ The brief's own worked
  example ("mostly vintage denim, mid-range price") implies exactly this shape of taxonomy; a flat
  deck (all one category/tier) would make the mode-based taste profile deterministic regardless of
  which cards got accepted, which would undercut the "real derived state" requirement.

- **① Tie-break rule for the mode-based profile fields.** ② First-to-reach-the-current-max wins,
  i.e. whichever qualifying category was accepted earliest; implemented as a strict `count >
  bestCount` update inside a single forward pass over `liked`, so no `Math.random`, no object-key
  iteration-order coincidence. ③ The brief requires determinism ("no Math.random, no Date.now");
  mode-of-a-small-sample ties are common with only six cards, so a tie-break rule had to be chosen
  explicitly rather than left to whatever a `Map`/`Object` happens to iterate last.

- **① Whether the non-swipe showcase's filter state is sticky once the visitor picks one manually,
  or keeps auto-following the live profile forever.** ② Sticky: the first manual chip click sets
  `manualCategory` and the filter stops auto-following until the visitor clicks "Follow my taste
  profile" to clear it back to `null`. ③ Auto-following forever would silently discard an explicit
  user choice every time they swiped one more card, which reads as a bug, not a feature; a one-way
  "take over, then offer to hand back" pattern is the common, expected UX for this kind of
  default-then-override filter.

- **① Section-index motif, given the brief's explicit convergence-risk warning about oversized
  ghost numerals.** ② Small inline figure-style captions ("01 / 05", "02 / 05" …) at 13px,
  tracking-[0.16em], in the same `CAPTION` tracking tier as other captions — never a large
  low-contrast background numeral. ③ The brief names this exact failure mode from a prior round by
  description; the safest way to avoid repeating it was to not use an oversized ghost numeral at
  all rather than try to tune one to be "just contrasty enough."

- **① The exact eyebrow/caption CSS idiom**, given the brief's second convergence-risk warning
  about three designers converging on `text-xs + font-semibold + uppercase`. ② Eyebrow set bigger
  and heavier than that idiom (13px, `font-extrabold` i.e. 800, uppercase, tracking-[0.28em]);
  caption set in sentence case rather than uppercase (13px, `font-normal`, tracking-[0.16em]). ③ A
  deliberate choice to differ in both size and weight from the "default" combo the brief warns
  about, while still using the three literal tracking values the brief actually mandates.

- **① Badge-placement style**: scrim bar vs. separate row (the brief allows either). ② Match% and
  condition grade sit in a solid `rgba(21,19,26,0.72)` bar fixed to the photo frame's bottom edge
  (not a gradient); verification and discount sit in a separate chip row below the photo. ③ Splits
  the four required badges across both of the brief's explicitly-allowed patterns rather than
  picking one and cramming all four into it, and a flat-opacity bar (not a gradient) sidesteps the
  "no meaningless gradients" ban while still giving the match%/grade text a legible backdrop over
  an arbitrary photo.

- **① Whether "Accept"/"Reject" or "Keep"/"Pass" (or similar) is the exact button wording.**
  ② Used "Reject" / "Accept" literally, matching the brief's own suggested wording in the
  assignment text. ③ The brief offered this pairing as an explicit example ("clearer binary of your
  choosing, e.g. up/down" plus a named "Reject"/"Accept" example) — using it directly keeps the
  binary unambiguous for both sighted and keyboard/screen-reader users.

- **① Ink and surface hex values** (not specified beyond "near-white, not cream/sepia"). ② Ink
  `#15131A` (near-black, slightly warm to sit with the rose accent rather than true `#000000` or a
  cool slate); bg `#FFFFFF`; one neutral alternating surface `#FAFAFA` (zinc-50, still achromatic);
  one color-tinted surface `#FFF1F2` (rose-50), used only for the taste-profile panel, kept to "an
  extremely small quantity" per the brief. ③ True near-white (not cream) per the assignment, with
  exactly one small, deliberate color-tinted surface so the accent math's "tinted floor" rule in
  the brief had a real surface to apply to, rather than being theoretical.

- **① Collision self-check against the rest of the catalog.** ② Ran
  `grep -rliE "swipe.*stack|swipe.*card|swipe.*decision|taste.profile"` across
  `app/src/app/landing-evolve` and `app/src/app/(marketing)` before finalizing; found
  `landing-evolve/r71/b` already ships a swipe-decision deck (emerald accent, `--font-display-mono`
  headline, "shortlist"/Keep-Pass framing, price+savings+grade-average tray). Since the swipe-stack
  device is this round's *fixed assignment*, not a free choice, the response was to differentiate
  concretely rather than abandon the device: different hue (rose vs. emerald), different display
  face (grotesk vs. the now-banned mono), different derived signal (category/era/price-tier mode →
  a qualitative "taste profile" sentence, vs. r71/b's price/savings/letter-grade-average "tray"),
  different button copy (Reject/Accept vs. Pass/Keep), different badge placement (scrim bar vs. a
  plain badge row), a second non-swipe interaction tied to the live profile (category filter chips)
  that r71/b does not have, and a persistent `<header>` (also absent from r71/b).
