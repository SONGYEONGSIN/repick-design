# Candidate b — "Verification Ratchet"

## Concept

**repick** sells the resale pipeline itself as the trust mechanic: the hero carries one
`<input type="range">` scrub across a fixed six-stage pipeline (Intake Scan → Diagnostics →
Parts Replaced → Grading → Photography → Listed, thresholds 0/20/40/60/80/100), defaulted to
position 45 so the fold opens with three stages already earned and a live 68% price-confidence
score rather than an empty device. Dragging forward past a new threshold locks that stage's badge
on permanently for the session and briefly pulses it (a CSS `@keyframes` pop, `prefers-reduced-
motion`-gated, scoped to this route only); dragging back never un-earns a badge or drops the
score, because a dedicated `maxPositionReached` high-water-mark state (in `useVerificationRatchet.ts`)
— not the live scrub value — is the only thing badges and the confidence score ever read from.
That same derived state (`earnedCount`, `confidenceScore`) is threaded by prop, not re-computed or
hand-typed, into the three-way Value Split and the Closing CTA, so the number a visitor sees at the
bottom of the page is traceably the same number the scrub produced at the top. Four product-proof
cards (AI-match % + reasoning, condition grade, verified-seller badge, before/after discount) carry
this through the whole page — two compact ones inside the Hero itself, four richer ones in the
Product Preview section below — on a near-monochrome dark surface with a single indigo accent used
only for fills, borders and the device's own pulse.

## Accent contrast math (indigo, `#4F46E5` on bg `#0B0B0F`)

Computed with the WCAG relative-luminance formula (`sRGB → linear`, `L = 0.2126R + 0.7152G +
0.0722B`, `ratio = (L1+0.05)/(L2+0.05)`):

| pair | ratio | verdict |
|---|---|---|
| `#4F46E5` accent on `#0B0B0F` bg | **3.12:1** | passes large-text/UI (≥3:1); fails body AA (4.5:1) — same profile as the DNA's default `#6E56CF` (3.73:1), as expected for an indigo at this background luminance |
| white `#FFFFFF` on `#4F46E5` fill | **6.29:1** | clears AA at every text size — used for all small text/icons on a filled accent chip |
| dark ink `#0B0B0F` on `#4F46E5` fill | **3.12:1** | large-text/non-text only, same number as the bg pair (symmetric luminance pair) — not used for small text anywhere in this build |
| bright tint `#A5B4FC` on `#0B0B0F` bg | **9.86:1** | used for everything under 24px that needs the accent hue: icons, the "PRICE CONFIDENCE" stat label, focus-ring outline color |
| `zinc-400` `#A1A1AA` on `#0B0B0F` bg (contrast floor) | **7.66:1** | used for all "unearned" badge text/icon color |
| ghost-number `zinc-500` `#71717A` on `#0B0B0F` bg | **4.07:1** | used for the aria-hidden "02" section number — clears the 3:1 large-text floor with margin |

Resolution: base accent `#4F46E5` is used only for button/chip fills, the filled discount badge,
borders, and the range input's `accent-color` (native thumb/track) — never for small standalone
text. Anything under 24px that needs the accent hue (icons on neutral chips, the confidence stat
label, the focus outline) uses the brighter tint `#A5B4FC` instead. White, not dark ink, is used
for small text on the filled accent (6.29:1 vs 3.12:1 — checked both, white wins outright here).

## Body-width character count

Constant per the DNA doc: Pretendard mixed-body average glyph width ≈ `0.44em`;
`charsPerLine = containerWidthPx / (0.44 × fontSizePx)`.

- Hero subhead: `max-w-[500px]` — 16px (mobile) → `500/(0.44×16) ≈ 71 chars/line`; 18px
  (`sm:text-lg`, desktop) → `500/(0.44×18) ≈ 63 chars/line`. Both clear the 75-char ceiling.
- Closing CTA paragraph: `max-w-[430px]` at 14px (`text-sm`) → `430/(0.44×14) ≈ 70 chars/line`,
  landing on the ~70-char target rather than the ceiling.
- Value-split column body and the testimonial blockquotes are intentionally short captions
  (~45–52 chars/line at their card widths) — under 65 is explicitly fine per the DNA doc for
  card-level copy, only the ceiling is a failure direction.

## 브리프에 없던 것

1. **Exact stage set, thresholds and confidence curve.** The brief left stage naming/count (5 or
   6) and the shape of the confidence function open. I chose 6 stages at even thresholds
   (0/20/40/60/80/100) and an explicit lookup table `CONFIDENCE_BY_EARNED = [14,32,50,68,83,94,99]`
   (indexed by earned-count 0–6) rather than a formula, specifically so a reviewer can see the
   full input→output mapping at a glance instead of trusting an opaque multiplier. Default
   position 45 was chosen so exactly 3 of 6 stages are earned at load (confidence 68%), matching
   the "2–3 badges already earned" fold requirement precisely.
2. **How the mobile/desktop Hero reorders without duplicating markup.** The brief requires
   headline-first-but-device-near-top ordering on mobile and a 2-column layout on desktop. Rather
   than rendering two copies of the Hero content (one hidden per breakpoint) or fighting
   `flex-order`, I gave every Hero block an explicit `lg:col-start`/`lg:row-start` on a single grid,
   with the proof-card block spanning `lg:row-span-5` beside the text column. Below `lg:`, the
   grid collapses to one column and plain DOM order governs — so DOM order (wordmark → h1 →
   subhead → device → CTA → proof cards) is simultaneously the correct mobile order and the input
   to the desktop placement, with no duplicated nodes and no hidden/inert copies.
3. **Heading-skip fix on the Hero's compact product cards.** I originally gave the compact
   product-card titles an `<h3>` (matching the rich-card variant). Since the Hero (with only an
   `h1`) renders before the page's first `h2` (Product Preview), that `h3` would have skipped a
   level in the document's heading outline. Fixed by making only the compact-card title a `<p>`
   (visually identical, same weight/size) — the rich-card `<h3>` is kept, because it correctly
   follows Product Preview's `<h2>` later in the document.
4. **Badge-lock pulse implementation.** The brief asks for "a brief highlight animation on the
   moment a new badge locks in" without specifying technique. I used a scoped `<style>` tag
   (one `@keyframes`, rendered once in `LandingShell`) rather than editing the shared
   `globals.css`, both to avoid touching infrastructure other blind candidates also build against
   and because the effect only needs to exist on this route. It's gated directly in CSS via
   `@media (prefers-reduced-motion: reduce)` rather than a JS check, which also means it degrades
   safely if JS re-renders are interrupted.
5. **Focus ring implementation.** Per the DNA doc's own documented Tailwind v4 `ring-2`/
   `ring-offset-*` trap, I used `outline`/`outline-offset` utilities with an explicit
   `outlineColor` inline style (the bright tint `#A5B4FC`) on every interactive element (range
   input, both CTA links) instead of `ring-*`, sidestepping the trap entirely rather than working
   around it.
6. **Product photography.** The brief didn't supply real product photos. I used four fixed
   `images.unsplash.com` URLs (already allow-listed in `next.config.ts`) with explicit
   dimensions/`fill`+`sizes` and a reserved `surfaceAlt` background behind every image container,
   so a failed/slow load degrades to a filled neutral box rather than a layout shift — per the
   asset-discipline rule.
7. **`--font-display-wide` scope.** The brief restricts it to "headline/wordmark only." I read
   that as: don't apply it to every section `<h2>` (none of Product Preview / Value Split /
   Social Proof's headings use it — they use the default sans at weight 800), but the Closing
   CTA's large pull-statement ("Still on the scrub? …") is, functionally, a second headline
   moment, so it also carries the display face. If that reading is too liberal, reverting that
   one heading to the default sans is a one-line change.
