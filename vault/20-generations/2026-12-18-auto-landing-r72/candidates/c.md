# Candidate c — Dual-stepper trade-in ledger, dark / lime

One-line concept: two independent +/- counters ("trading in" / "buying") each pull the next fixed item from a payout pool and a buy pool into a live, itemized ledger table whose running net total is computed once and threaded unchanged through the value section into the closing CTA.

Route: `app/src/app/landing-evolve/r72/c/page.tsx` (+ `LandingClient.tsx`, `Hero.tsx`, `Stepper.tsx`, `ProductPreview.tsx`, `ValueSection.tsx`, `SocialProof.tsx`, `ClosingCTA.tsx`, `data.ts`, `tokens.ts`, all in the same `c/` folder).

## Brief gaps

① Exact accent hex and both contrast directions (lime caveat)
② Chose lime-400 `#A3E635`. On bg `#0B0B0F`: `(0.6463+0.05)/(0.00345+0.05) = 13.03:1` — passes AAA as text at any size, directly, no separate tint needed. As a FILL with WHITE text: `(1.0+0.05)/(0.6463+0.05) = 1.51:1` — fails outright. As a FILL with INK `#0B0B0F` text: `13.03:1` — passes. So every accent fill carries dark ink text, never white; accent-as-text-on-dark-bg uses the same `#A3E635` directly.
③ Required by the brief's lime-contrast callout; math run by hand (sRGB → linearize → WCAG luminance → ratio formula), recorded in full in `tokens.ts`.

① Container px for the ~70-char line-length target + arithmetic
② Hero subhead: `max-w-[460px]`, text is 98 characters, renders 15px under `sm:` and 16px from `sm:` up. 15px: `460/(0.44*15) = 69.7` chars/line → `98/69.7 = 1.41` → 2 lines. 16px: `460/(0.44*16) = 65.3` chars/line → `98/65.3 = 1.50` → still 2 lines. Both inside the 65-75 band with margin under the ceiling, never using `ch`.
③ Brief gives the formula and the 70-char target but not a container width; picked 460px to land mid-band with margin, same convention as prior sky-accent candidates in this catalog.

① Specific product domain / items
② Secondhand apparel: a fixed 6-item trade-in payout pool (jackets, coat, blouse, tote, sweater — grades Like New/Excellent/Good, payouts $19–$85) and a fixed 6-item buy pool (jacket, blazer, boots, scarf, shirt, bag — match 85–96%, price $24–$72 against $60–$180 retail, i.e. 55–60% off).
③ Arbitrary but concrete choice that lets "closet pays for your next pick" read literally; reuses image IDs already verified live elsewhere in this catalog (`images.unsplash.com/photo-1495121605193-b116b5b09a56` and five others) to avoid a broken-image risk.

① Exact copy (headline, CTA labels, section headings, social proof)
② Hero h1: "Your closet pays for what you pick next." Hero CTA: "See the full math" (anchors to the value section). Value-section heading: "Every count you set rewrites this line." Product-preview heading: "Six pieces, priced against what they're actually worth." Social-proof eyebrow: "From the trade window"; heading: "Real trades, logged exactly like yours will be." — three named-individual anecdotes (Maya/Devon/Priya), none in the banned "[people] who [did X]..." shape. Closing heading: "Lock in {n} out, {n} in."; CTA: "Start this trade" (anchors back to the hero steppers).
③ Written fresh to avoid every banned phrase/shape listed in the brief's copy-convergence warning; verified none of the banned strings appear verbatim.

① Default stepper values
② tradeInCount = 1, buyCount = 1 (net total: +$14, "repick pays you").
③ Arbitrary, but deliberately small: keeps the hero's live ledger to exactly one trade-in row + one buy row by default, which is what the brief requires to be visible at 390px without scrolling, and keeps mobile hero height compact (default state rows and compact stepper sizing were specifically tuned for the 390px no-scroll requirement).

① Ledger-anchor navigation targets for the two CTAs (since there's no real checkout)
② Hero primary CTA scrolls down to `#ledger-math` (the value section); closing CTA scrolls back up to `#hero-ledger` (the steppers), labelled "Start this trade."
③ No backend exists for this mockup; real in-page anchor scrolling was chosen over a dead `href="#"` or a link to a non-existent route, so both CTAs stay genuinely functional.

① Whether buy-pool items need a verification badge on every card
② All six buy-pool items are marked verified ("Verified seller" badge on every Product Preview card).
③ Brief requires all 4 badge types (match%, grade, verification, discount) present on the proof cards; keeping verification uniformly true avoids any card missing a required badge type.
