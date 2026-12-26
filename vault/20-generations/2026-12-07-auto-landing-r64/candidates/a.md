# r64 / a — Trust Checklist Tap-Reveal

Concept: a vertical, order-independent 5-item trust checklist where tapping any row reveals one
concrete proof line and adds a fixed 20 points to a live trust score, which in turn determines how
many of five real listings (one in the Hero, four in a Product Preview grid) currently qualify for
buyer protection — a functional, not cosmetic, link carried through to the closing CTA.

## Duplication check

`Glob` over `(marketing)/v6`–`v26` and `landing-evolve/r1`–`r63` and a keyword grep for
`trust score|checklist|verif` turned up several prior "trust/verification" mechanics that are
close in spirit, most notably:

- **r47/b** (`checkpoint-data.ts`, `TrustTally.tsx`): a 4-card **flip-to-confirm/flag** deck (not a
  checklist) with a default *non-empty* state (2 of 4 pre-confirmed) and a derived price-range
  tally, not a product-eligibility switch.
- **r37/b** (`VerificationWalk.tsx`, `TrustScoreCard.tsx`): a **horizontal 4-step chain**,
  click-to-inspect, single-open-at-a-time accordion, where inspecting never regresses the score.
- **r59/a** (`GradeLadder.tsx`) and **r50/c** (`SellerTierLadder.tsx`): sequential **tier ladders**,
  not independent toggles.
- **r35/a** (`certificate.tsx`): a certificate-accumulation mechanic, different shape again.

None of these is a *vertical*, *5-item*, *independently toggleable* checklist with a flat
20-points-per-check score that unlocks a **staircase of product thresholds** (20/40/60/80/100,
one listing per step). This candidate is written independently (own data shapes in `data.ts`,
own scoring in `model.ts`, own copy, own component tree) and is closest in family to r47/b and
r37/b, but deliberately differs in layout (vertical list vs. horizontal chain/cards), in toggle
semantics (any row opens AND closes independently, no confirm/flag duality, no forced default
non-zero state), and in what the score actually gates (which of 5 real listings count as
buyer-protected, not a price range or a single card's own tally).

## Brief gaps

**Accent color** — kept the brief's default `#6E56CF` (violet) rather than switching hue, to avoid
adding a third accent family to this round's blind set without a concept-specific reason. Computed
contrast by hand (sRGB → linear → relative luminance) since the split rule applies regardless of
whether the hue changed: base `#6E56CF` vs. bg `#0B0B0F` = 3.65:1 (clears 3:1 large-text/UI, fails
4.5:1 body text) → used only for fills/borders/large text, per the brief's split. Derived a lighter
tint `#A996F0` (same hue) = 7.77:1 vs. bg → used for all small text/icons/focus rings. White on the
accent fill = 5.39:1 (passes 4.5:1) → used for all badge/button text sitting on an accent fill; dark
ink on the accent fill only clears 3.65:1, so it's never used here (every filled badge uses white
instead, which is comfortably safe). Full numbers are in `tokens.ts`'s header comment.

**Body width** — computed per-context using the brief's 0.44em/char formula (not `ch`): hero
subhead 17px/500px→66.8 chars, checklist revealed-proof line 14px/380px→61.7 chars, product-card
body copy 12.5px/260px→47.3 chars, testimonial quotes 14.5px/400px→62.7 chars, closing-CTA subhead
16px/480px→68.2 chars. All sit under the 70-char target with margin before the 75-char ceiling;
worked arithmetic is in `tokens.ts`.

**Trust-score mechanic** — fixed at exactly 20 points per checkpoint (5 × 20 = 100), scored as
`revealed.size * 20` so it's inherently order-independent (a `Set<CheckpointId>`, not an array or
step index). Tapping an open row closes it again (symmetric toggle) rather than being
write-once — chosen because it keeps the mechanic fully reversible/explorable while still
satisfying "tap increases the score," and because a write-once ratchet wasn't required by the
brief. Five products carry unlock thresholds at every 20-point step (20/40/60/80/100) so each
single tap unlocks exactly one more listing regardless of which checkpoint was tapped.

**Product domain** — a general secondhand assortment (jacket, watch, bag, camera, second jacket)
rather than one category, to read as a general marketplace rather than a single-vertical shop.
Photo IDs were reused from already-verified-working `images.unsplash.com/photo-<id>` references
already present elsewhere in this catalog (e.g. r57/a, r47/b) for the same generic subjects
(jacket, watch, tote, camera), so the fixed-ID/controlled-subject requirement holds without
introducing an unverified ID; all copy, pricing, grades and reason tags are freshly written for
this candidate.

**Typography** — no display face loaded (Inter/system `--font-sans` carries the headline too),
which the brief calls out as an equally valid, previously-rewarded choice; this also avoids a
dependency on the CDN-hosted display fonts for a page whose only real visual device is the
checklist interaction, not type texture. Exactly three weights used throughout: 400/600/800.

**Theme** — dark (`#0B0B0F`), consistent with the DNA's default and with most of this candidate's
nearby catalog neighbors; no attempt made to diversify away from dark since the brief notes either
is fine and this concept (a checklist of verification proof) reads naturally as a trustworthy-dark
surface.

## Files

- `app/src/app/landing-evolve/r64/a/page.tsx` — metadata + default export
- `Client.tsx` — holds the one piece of state (`Set<CheckpointId>`) and composes all sections
- `Hero.tsx` — h1, subhead, single CTA, and the flagship product card (4 required badges) — all in
  one component, visible without scrolling at 390px
- `TrustChecklist.tsx` — the 5-row tap-to-reveal mechanic
- `TrustMeter.tsx` — live score, 5-segment bar, qualifying-listing count
- `ValueSplit.tsx` — composes the checklist + meter into the manipulation section
- `ProductPreview.tsx` — 4 more listings, same badges, live protection status
- `ProductCard.tsx` — shared card (compact/full), badges below the photo, never overlaid
- `SocialProof.tsx` — fixed testimonials
- `ClosingCta.tsx` — cites the live score and qualifying count, never a hardcoded number
- `data.ts`, `model.ts`, `tokens.ts`, `Reveal.tsx` — data, pure scoring functions, design tokens,
  motion wrapper
