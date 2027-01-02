# Candidate c — "repick Coverage Radar": a live distance-radius map that proves verified sellers are already near you

A single radius control (2 / 5 / 10 / 20 / 40 km, native range input) expands or contracts a coverage circle drawn over nine fixed sellers, each placed by a real distance-and-bearing from "you" (polar coordinates converted to SVG x/y, not two independent slider values plotted as raw x/y). Filtering the fixed seller set by `distanceKm <= radiusKm` re-derives three proof numbers live — sellers in range, average match score, average discount vs. retail — and that exact state (the chosen radius + its derived count/avg/avg) is quoted verbatim in the Closing CTA via a shared `echoRadarSentence()` function. This is structurally distinct from the catalog's banned 2D-coordinate-quadrant scatter (mine is a genuine map/radius metaphor with a center point and concentric rings, not two sliders read as x/y), from the N-row re-sorting ledger (there is no sortable list, only a map + three aggregate tiles + one "closest match" line), and from the verification-badge-grid and card-swap-hero archetypes (badges are per-card content, not the mechanism itself; the hero's own interaction is a single-card disclosure toggle, never a multi-card swap).

## Things not specified in the brief

1. **Theme.** Brief allows either; catalog was dark:36/light:29 at write time, light being rarer. Decided: light. Why: a coverage-radar/map concept reads cleanly as a "paper map" panel on a light surface, and there was no concept-driven reason to fight that by going dark just to match the dark-majority catalog.

2. **Accent hue.** Brief's base `#6E56CF` is free to swap; catalog flagged amber/teal as most-saturated (avoid) and orange/violet/lime/green as under-used (orange 3, violet 3, lime 2, green 1 at write time). Picked a custom **burnt orange `#B8490C`** — one of the least-used non-saturated families, and it also reads like a warm "radar sweep" hue that fits the spatial-coverage concept. Contrast computed by hand from the WCAG relative-luminance formula (not eyeballed):
   - L(`#B8490C`) ≈ 0.1499, L(`#FDFCFA`, page bg) ≈ 0.95 (near-white), L(`#14130F`, ink) ≈ 0.0034.
   - **Accent vs. page bg** (fills / borders / large text / icons-on-bg): (0.95+0.05)/(0.1499+0.05) ≈ **5.25:1** — clears the 3:1 non-text floor with real headroom, and is also strong enough to double as small accent text directly on the page background.
   - **White on accent fill** (small text on a filled accent background, e.g. the `-37%` discount chip, the primary CTA): same luminance pair as above (the ratio is symmetric between any two fixed colors) = **5.25:1** — clears AA body-text 4.5:1.
   - **Dark ink (`#14130F`) on accent fill**: (0.1499+0.05)/(0.0034+0.05) ≈ **3.74:1** — passes only for large/bold text (≥19px bold or ≥24px) or non-text elements, fails small body text. Never used dark ink as small text on the accent fill anywhere in this candidate; `ON_ACCENT_TEXT` is hard-set to white.
   - **`ACCENT_TEXT` (darker tint `#9A3D0A`) vs. page bg**: (0.95+0.05)/(0.1499... recomputed for the darker color, L≈0.1023) ≈ **6.90:1** — used for small text/icons/focus ring. Note the direction reversal vs. the brief's own dark-theme worked example: the brief's rule is "derive a *brighter* tint for small text" because that example is a dark theme (lightening increases contrast against a dark bg). This is a **light** theme, so lightening the accent would *reduce* contrast against the light page — the correct move here is a **darker** tint, which is what `ACCENT_TEXT` is. Documented in `tokens.ts` inline so the inversion isn't mistaken for an error later.
   - `MUTED` also had to be picked fresh rather than reused as-is: the brief's literal `#A1A1AA` value is dark-theme-appropriate (it only clears AA against a near-black bg). Against this candidate's white-ish `#FDFCFA` bg, `#A1A1AA` computes to only ≈2.59:1 (fails). Picked a warm dark gray `MUTED #5B5650` instead: (0.95+0.05)/(0.0948+0.05) ≈ **6.91:1**, comfortably passes.

3. **Display typeface.** Brief allows grotesk/wide/mono once each, or none. Sibling `r81/b` used mono (per its memo concept). Picked **`--font-display-grotesk`** (Space Grotesk Display) for `h1`/`h2` only — a clean geometric face that stays neutral/editorial rather than thematic, which suited "trustworthy minimal" better than mono's "printed document" connotation for a map-based concept. Body and captions stay on `--font-sans`.

4. **Body line-length math** (formula: chars = container-px ÷ (0.44 × font-size-px), never `ch`):
   - `PROSE_LG` 540px @ 18px (`text-lg`, hero sub + testimonial quote) → 540/(0.44×18) = 540/7.92 ≈ **68.2 chars**.
   - `PROSE_MD` 480px @ 16px (`text-base`, section intros, CTA echo sentence) → 480/7.04 ≈ **68.2 chars**.
   - `PROSE_SM` 340px @ 14px (`text-sm` captions) → 340/6.16 ≈ **55.2 chars**.
   - `PROSE_FOOTER` 360px @ 12px (`text-xs` footer disclosure) → 360/5.28 ≈ **68.2 chars**.
   - Caught and fixed one real mismatch mid-build: the Closing CTA's secondary paragraph was originally `text-sm` (14px) inside the 480px `PROSE_MD` container → 480/6.16 ≈ **77.9 chars**, over the 75-char ceiling. Switched that paragraph's container to `PROSE_SM` (340px) instead of widening the font, since the brief only flags the ceiling (shorter lines are fine).
   - Card body copy (title/kind/reasoning/price inside `ListingCard`) was left unwrapped in a `PROSE_*` class on purpose: its natural container is the card itself (≈270–300px inner width in the 4-up grid), already narrower than any `PROSE_*` token, so adding one would have been redundant.

5. **The spatial mechanism's exact shape.** Brief's assigned direction (spatial/geographic/network) left the concrete form open, explicitly suggesting "a radius slider with an expanding/contracting circle and a live count" as one valid framing. Took that framing literally: a discrete 5-step radius `<input type="range">` (not continuous, so screen-reader `aria-valuetext` stays a clean "N kilometers" rather than a jittery float) drives an SVG coverage circle plus nine seller nodes placed by `Math.cos`/`Math.sin` from a fixed `distanceKm`/`bearingDeg` pair per node, each rounded to 2 decimals at module-load time in `data.ts` (not recomputed per render, and never fed by `Math.random`/`Date.now`). In-range vs. out-of-range nodes are distinguished by fill/stroke **and** shape (filled solid circle vs. hollow ring), not color alone.

6. **Hero's own interaction vs. the assigned mechanism.** The brief's Hero bullet asks for "the manipulation/interaction control" inside the hero's own fold, read here as "the hero needs a real interaction of its own" (one of the four minimum interactions) rather than literally duplicating the radius slider above the fold. Decided the hero's interaction should be a "Why this match?" disclosure button on the single featured listing card — expands one extra sentence of AI reasoning, keyboard-operable via native `<button aria-expanded>`. This avoids re-creating a second copy of the radius mechanism in the hero (which would also have pushed the radar's own section into feeling redundant) and avoids the banned "card-swap hero" pattern, since it toggles detail on one fixed card rather than swapping between multiple cards.

7. **Product-preview interaction.** Not mandated to have one beyond the cards themselves, but added anyway to help clear the "≥4 distinct interactions" floor with a mechanism different from the radar: a 4-way category filter (All / Outerwear / Footwear / Tech) over the same `PREVIEW_LISTINGS` array used by the hero's featured card, so the grid re-renders a real subset rather than just hiding/showing DOM.

8. **Photo sourcing.** Brief allows either real photos (fixed `images.unsplash.com/photo-<id>`) or generated SVG/CSS art. Chose real photos for richness, reusing four specific, deliberately-picked photo IDs (denim jacket, trail sneaker, film camera, field watch) across the hero's featured card and the product-preview grid. Could not verify the exact IDs resolve over the network from this sandbox (DNS for `images.unsplash.com` is blocked in this environment) — the layout is resilient regardless (fixed `aspect-[4/3]` + background-color fallback on every image container, badges always in a separate row below the photo, never overlaid), so a slow/failed load degrades gracefully either way.

## Focus-ring audit

Every interactive element uses the one shared `FOCUS_RING` constant from `tokens.ts`:
```
export const FOCUS_RING =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9A3D0A]";
```
Explicit `outline-*` utilities only — never `outline-none` anywhere in the folder (grep-confirmed; the only `outline-none` text in the codebase is in a `tokens.ts` comment explaining why it's avoided), never a bare `ring`/`ring-offset`. Audited every file that imports `FOCUS_RING` (9 files, 21 total occurrences of the identifier including the one export):
- `Header.tsx` — logo link, 3 nav links, "List an item" CTA (5 elements, 1 import).
- `Hero.tsx` — "List your first item" CTA anchor (1 element, 1 import).
- `ListingCard.tsx` — the "Why this match?" disclosure button, present only when `featured` (1 element, 1 import; reused by both Hero and ProductPreview call sites).
- `ProductPreview.tsx` — the 4 category-filter buttons, all sharing one className template (1 import covers all rendered instances).
- `CoverageRadar.tsx` — the radius `<input type="range">` (1 element, 1 import); styled with `accentColor` for the native thumb/track plus the explicit focus-visible outline.
- `SocialProof.tsx` — the 3 category-tab buttons, one className template (1 import).
- `ClosingCta.tsx` — the "List your first item" CTA anchor (1 element, 1 import).
- `Client.tsx` — the "Skip to main content" sr-only link (1 element, 1 import).
- `tokens.ts` — the export itself.

## Other self-checks performed

- Single `h1` (Hero only); every other heading is `h2` (ProductPreview, CoverageRadar, SocialProof, ClosingCta) — no heading-level skips.
- No `role` placed on any `<ul>`/`<ol>` — this candidate doesn't use either element at all, so the risk doesn't arise.
- Exactly 3 rendered font weights, grep-verified across every `className`/`style` in the folder: `font-normal` (400), `font-semibold` (600, including one `style={{ fontWeight: 600 }}` inline on the active radius-tick label, same value as the class), `font-extrabold` (800). No `font-bold`/`font-medium`/`font-light` anywhere.
- `tabular-nums` applied to every rendered price, percent, grade-adjacent figure, and the radius readout.
- `next/image` used for every photo, each with a fixed `alt`, a reserved `aspect-[4/3]` + background-color container, no `unoptimized`, default `quality` (75, matching Next 16's new default). Badges always sit in their own row below the photo frame, never as an overlay on top of it.
- No `Math.random`/`Date.now`/`new Date` anywhere (grep-confirmed); the radar's seller coordinates are fixed literals run through `Math.cos`/`Math.sin` once at module load and rounded to 2 decimals, not randomized or time-based.
- `Reveal.tsx` + `useMotionSafe.ts` mount-gate every `whileInView` animation via a `useSyncExternalStore`-based `useMounted()` plus a real `prefers-reduced-motion` media-query subscription (`useCanAnimate`), so SSR and the first client paint always ship the plain, fully-visible markup — audited across every call site that imports `Reveal`: `ProductPreview.tsx`, `CoverageRadar.tsx`, `SocialProof.tsx`, `ClosingCta.tsx` (4 call sites, all consistent, none with a leftover bare `initial={{opacity:0}}` outside the gate).
- Manipulated-state audit: `radiusIndex` is lifted in `Client.tsx`, derives `radiusKm` and `aggregate` via `buildRadarAggregate`, and both are passed to `CoverageRadar` (map + 3-way stats + closest line) **and** to `ClosingCta`, which renders `echoRadarSentence(aggregate)` verbatim — the same function, the same aggregate object, not a second hand-typed copy of the numbers.
- Grid/flex children that sit in a multi-column layout carry `min-w-0` (`Hero.tsx`'s two columns, `CoverageRadar.tsx`'s two `Reveal`-wrapped columns, each card wrapper in `ProductPreview.tsx`'s grid, and `ListingCard.tsx`'s own root) to prevent mobile (390px) horizontal overflow.
- The Coverage Radar's SVG uses `viewBox`+`preserveAspectRatio="xMidYMid meet"` inside an `aspect-square` container sized by `w-full max-w-[420px]`, so it scales responsively rather than relying on fixed pixel dimensions.
- No emoji anywhere; all iconography is `lucide-react` (`Radar`, `ShieldCheck`, `Sparkles`, `ChevronDown`, `ArrowRight`, `Quote`, `MapPin`), always paired with visible text, never the sole signal.
- The Coverage Radar `<svg>` carries `role="img"` with a single dynamic `aria-label` summarizing the count/radius relationship (not per-node labels); no visible text duplicates or conflicts with it, so there's no label/visible-text mismatch risk. The radius `<input>` has no custom `aria-label` — its accessible name comes from the associated `<label htmlFor>`, with `aria-valuetext` supplying the human-readable "N kilometers" on top of the native numeric value.
