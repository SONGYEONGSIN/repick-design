# r74/b — Floorline

## 개념

**Floorline** is a resale marketplace for professional camera/audio/lighting gear whose entire
hero device is a single rotary knob (0–100, drag or arrow-keys, `role="slider"`) that sets a
minimum-trust **floor**: it is a hard pass/fail cut line over a real `<table>` of 10 named
sellers, not a weighted blend — every seller keeps its fixed trust-sorted rank forever, and
moving the dial only flips each row's status between "Clears floor" (icon + text, amber-tinted)
and "Below floor" (icon + text + strikethrough on the name), with a persistent `aria-live` badge
("`{n} of 10 sellers clear a {threshold} floor`") computed by one `useMemo` in the top-level
client component and threaded as props into both the hero badge and the closing-CTA paragraph, so
the two numbers can never drift apart.

## Accent + contrast (amber, dark theme)

Two amber values, each doing one job, calculated against `#0B0B0F` (page) / `#121218` (proof-card
surface) and against white, using the standard WCAG relative-luminance formula:

- **Full-strength — `#B45309` (amber-700)**, luminance `L = 0.1591`.
  - Fill background + **white** text (CTA button, hover unchanged hue): `(1.05)/(0.1591+0.05) =
    5.02:1` — clears AA for body-size white text.
  - As a border / large-text color directly on the page bg `#0B0B0F` (`L = 0.00345`):
    `(0.1591+0.05)/(0.00345+0.05) = 3.91:1` — clears the 3:1 large-text / non-text floor.
  - Against the lighter card surface `#121218` (`L = 0.0063`, used for the badge chip border at
    70% alpha): `3.71:1` — still clears 3:1.
  - **Hover state uses `#92400E` (amber-800)**, not amber-600: I first tried amber-600
    (`L = 0.2796`) for the CTA hover and it only gives white text `1.05/(0.2796+0.05) = 3.19:1` —
    fails AA. Amber-800 gives white text `1.05/(0.09809+0.05) = 7.09:1`, so hover darkens instead
    of lightens.
- **Tint — `#FBBF24` (amber-400)**, luminance `L = 0.5792`, for small text / icons / the custom
  focus ring: `(0.5792+0.05)/(0.00345+0.05) = 11.77:1` against the page bg — well clear of the
  4.5:1 small-text floor, used for the "Clears floor" label, the eyebrow text, the badge text and
  the knob's focus-visible outline color.
- **Muted text floor — `#A1A1AA` (zinc-400)**: `7.66:1` against page bg, `7.27:1` against the
  card surface — this is the only shade used for any readable secondary/dim text anywhere on the
  page (see brief-gap #2 for why zinc-500 was rejected for that role).
- **Ghost "100" background numeral — `#71717A` (zinc-500)**: `4.07:1` against the page bg — large
  text only (font-size ≥ 8rem), clears the 3:1 large-text floor; used nowhere as small text.

## Body-text width math

Per the repo's real-glyph-advance rule: `chars_per_line = container_px / (0.44 × font_size_px)`,
not the CSS `ch` unit.

- Hero subhead + closing-CTA paragraph: `max-w-[30rem]` (480px) at `text-base` (16px) →
  `480 / (0.44 × 16) = 480 / 7.04 ≈ 68 chars`.
- Proof-card helper paragraph (bounded by its flex cell, not an explicit `max-w`): at a 1280px
  viewport the right-hand hero column is roughly `max-w-6xl × 7/12 ≈ 640px`; minus card padding
  (48px), the 176px knob and its 28px gap leaves ≈ 388px at `text-sm` (14px) →
  `388 / (0.44 × 14) = 388 / 6.16 ≈ 63 chars`.
- "How the floor holds" `dd` copy: `max-w-[18rem]` (288px) at `text-sm` (14px) →
  `288 / 6.16 ≈ 47 chars`.

All three sit at or under ~68 chars — none approach the 75-char cap.

## 브리프에 없던 것

1. **What**: the hero spec says the leaderboard "re-sorts live," but the duplicate-avoidance note
   explicitly warns my device must stay a **hard threshold filter**, not `/v22`'s weighted
   re-rank, and the sellers' trust order never actually needs to change under a pure cutoff.
   **Decided**: the table is permanently sorted by trust score (`aria-sort="descending"` is
   always true, never toggled), and the threshold only flips each row's qualify/drop status in
   place — no row ever changes position.
   **Why**: reordering rows to "feel" more live would have reintroduced exactly the weighted-
   reorder mechanic the brief says to stay clear of; treating "re-sorts live" as the qualify/drop
   partitioning (not a position permutation) is the reading that keeps this device honestly
   distinct from `/v21`/`/v22`.

2. **What**: "make the drop-out legible" (dim+strike) conflicts with AA contrast if "dim" means
   lowering text opacity — I calculated that blending `zinc-400` text at 55% opacity over the
   page bg yields `L ≈ 0.112`, contrast `≈ 3.03:1`, which fails the 4.5:1 body-text floor.
   **Decided**: dropped-out rows keep their text at full-opacity `zinc-400` (7.66:1) and signal
   the state through **strikethrough + an icon/label swap** (`XCircle` + "Below floor") plus a
   near-imperceptible `bg-white/[0.015]` row wash (a background change, not a text-opacity
   change), with the swap crossfading via `AnimatePresence` (gated on `useReducedMotion`).
   **Why**: this keeps the "legible, not instant" requirement and the dim+strike *feel* without
   ever putting a real content text node below AA.

3. **What**: the repo's own history flags amber-700 as "barely 4.5:1, too close" and names
   amber-800 the safer full-strength pick — but amber-800 is the one that actually fails here.
   **Decided**: recalculated for this dark theme's three required full-strength roles (fill +
   white text, border, large-text-on-bg) and picked amber-700, because amber-800 only clears the
   fill-with-white-text role (7.09:1) and fails border/large-text-on-bg at `2.77:1` (under 3:1),
   while amber-700 clears all three (5.02 / 3.91 / 3.91).
   **Why**: the earlier "amber-700 barely passes" note was evidently scoped to a different
   surface pairing; recomputing per-role rather than reusing a prior shade choice verbatim is
   what the brief explicitly asks for ("don't eyeball it, calculate the real ratio for whatever
   shade you pick").

4. **What**: the brief allows admitting defeat on wiring one shared live count through real
   state if it can't be done on one page — it can be done here, so I want to state that plainly
   rather than leave it ambiguous.
   **Decided**: `threshold` lives in one `useState` in `LandingClient.tsx`; `qualifying` is one
   `useMemo` derived from it; both `Hero` and `ClosingCta` receive `qualifying`/`threshold` only
   as props, never recomputing their own copy.
   **Why**: this is the real, non-hardcoded wiring the brief asks for when it's achievable — no
   brief-gap needed for the mechanism itself, only for documenting that it *is* real.

5. **What**: fitting 10 real table rows plus the knob inside the hero's above-the-fold viewport
   at common desktop heights (~800–900px) while keeping every seller as genuine, inspectable
   proof.
   **Decided**: the table body scrolls internally (`max-h-[248px] overflow-auto`, sticky header
   row) inside the proof card, rather than either shrinking the hero's own page scroll budget or
   silently dropping sellers from the DOM.
   **Why**: the "no full-bleed pitch-deck section" rule is about the *page* not scrolling past
   the hero to see the device — it says nothing against a bounded internal scroll region, which
   keeps all 10 sellers real and keeps the knob+badge+table combo visible without scrolling the
   page itself.
