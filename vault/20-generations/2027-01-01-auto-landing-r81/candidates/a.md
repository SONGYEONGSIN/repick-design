# Candidate a — "repick — The Diff Ledger": a 3-way claim comparator where switching WHICH two columns are diffed rewrites the discrepancy, the flag count, and the closing offer

A single `PairId` state (`integrity` = seller's claim vs. AI-verified / `value` = AI-verified vs. 90-day market average / `exposure` = seller's claim vs. market, i.e. what a buyer sees with no AI in the loop) drives a five-row ledger for one listing (an Omega Seamaster 300M). Every row carries a real value in each of the three columns (seller/AI/market) and a per-pair status (flagged/match/improved/n-a); switching the pair doesn't hide or reveal rows, it recomputes which cells light up, the signed `$` price gap (`PRICE[left]-PRICE[right]`), and the `flagged/applicable` count, all via pure functions in `data.ts` (`priceDelta`, `flaggedCount`, `headlineFor`). This is structurally distinct from the catalog's banned archetypes: it is not a before/after slider reveal (three discrete comparison *pairs*, not one continuous reveal axis), not a redline/track-changes document (no inserted/struck text, a genuine 3-column table with a status column), and not a verification-badge grid (badges are per-card tags elsewhere on the page; the mechanism itself is the ledger's changed-fields highlighting). The same state threads from the hero's compact stat through the full ledger to the closing CTA's headline and quoted sentence.

## Things not specified in the brief

1. **Product/category.** Brief said "secondhand marketplace," not which item. Decided on a luxury mechanical watch (Omega Seamaster 300M) because authenticity/condition verification is a real, well-known pain point for watches specifically (counterfeit risk, box/papers completeness, serial cross-checks) — it makes the "seller claim vs. AI-verified vs. market" ledger read as a genuine product need rather than an arbitrary demo, and it's a different category from this round's sibling candidates and from the camera/bike items used in the immediately preceding rounds.

2. **Accent hue.** Brief's base `#6E56CF` is free to swap; catalog flags amber/teal as most-saturated (avoid) and orange/violet/lime/green as under-used. Picked a desaturated rust/terracotta **`#A8430F`** — falls in the "orange" bucket but deliberately darker/less saturated than a typical marketing-orange, so it reads as editorial/masthead ink rather than a sale sticker (this is a light theme, see below, so the usual "orange = hype" association is muted by the lower saturation). Contrast computed by hand (sRGB → linearized → WCAG relative luminance):
   - L(`#A8430F`) ≈ 0.1237, L(white/page bg `#FAF8F4`) ≈ 1.0 (using pure white as the conservative floor).
   - **Accent vs. page/card bg**: (1.0+0.05)/(0.1237+0.05) ≈ **6.04:1** — clears AA at *every* text size, small included. Because the theme is light (not dark, unlike the brief's worked example), the base accent hex already has enough headroom on its own; I did not need a separate brighter "small-text" tint the way a dark-background theme would — the same `#A8430F` is used for fills, borders, small text, icons, and the focus ring.
   - **White text on the `#A8430F` fill**: same luminance pair, same **6.04:1** — passes AA small text. Used for every filled-accent surface (CTA buttons, active toggle state, filled badges).
   - **Dark ink `#15140F` on the `#A8430F` fill**: (0.1237+0.05)/(0.0069+0.05) ≈ **3.05:1** — only clears the ≥3:1 large-text/non-text floor, fails small body text (needs 4.5:1). Decided to never use dark ink as text on a filled accent surface anywhere in this candidate — always white — to avoid having two different rules depending on font size.
   - `MUTED` was picked fresh rather than reusing the brief's literal dark-theme `#A1A1AA` (which would compute to a low ratio against a near-white bg). Used `#55524C` instead: (1.0+0.05)/(0.0847+0.05) ≈ **7.80:1**. A second, explicitly-labeled-decorative-only tone `#9C968C` exists for large/non-text use but is never applied to body-size text (verified by grep across the folder — the one place it could have leaked, the ledger's "N/A" status label, was caught and changed to the safe `#55524C`).
   - Status colors (flagged `#B91C1C` ≈ 6.47:1, improved/match `#15803D` ≈ 5.01:1, both vs. white/off-white) are semantic, not the brand accent, and are always paired with an icon + text label, never color alone.

3. **Display typeface.** Brief allows grotesk/wide/mono once each, or none; catalog usage (pretendard 29, mono 13, grotesk 12, wide 11) makes grotesk one of the less-used options. Picked `--font-display-grotesk` for `h1`/`h2` headline text only — body and captions stay on `--font-sans`, never mixed with another display variable.

4. **Theme.** Catalog was dark:36/light:29 at write time; brief asks to lean light unless the concept demands dark. A paper-ledger/comparison-table concept reads as editorial authority on a bright surface, so went light: bg `#FAF8F4`, card `#FFFFFF`, ink `#15140F`.

5. **Body line-length math** (formula: chars = container-px ÷ (0.44 × font-size-px), never `ch`, per the brief's verified constant):
   - Hero sub: 500px @ 17px → 500/(0.44×17) = 500/7.48 ≈ **66.8 chars**.
   - Section intros (Product Preview, Value section): 460px @ 15–16px → 460/6.6 ≈ **69.7 chars** / 460/7.04 ≈ **65.3 chars**.
   - Ledger proof sentence, testimonial blockquotes: 430px @ 14–15px → 430/6.16 ≈ **69.8 chars** / 430/6.6 ≈ **65.2 chars**.
   - Caught and fixed one real mismatch mid-build: the value-section's computed headline sentence was first set to `max-w-[560px]` at `text-[15px]` → 560/6.6 ≈ **84.8 chars**, past the 75-char ceiling. Fixed by switching that container to the already-computed `PROSE_460` token (→ 69.7 chars) instead of widening the font.
   - Closing CTA's echo paragraph was first `max-w-[500px]` at `text-[15px]` → 500/6.6 ≈ **75.75 chars**, just over the ceiling. Fixed by moving it to `PROSE_460`/`text-[16px]` → 460/7.04 ≈ **65.3 chars**.

6. **The comparison mechanism's exact shape.** Assigned direction was "a comparison/diff mechanism" with the concrete framing left open. Decided the two "things" being diffed are columns of the *same* listing (seller's self-report / AI's verification / real market data) rather than two different listings, because repick's actual product claim is "AI checks the seller's claim against reality," not "compare listing A to listing B" — a 3-way column model lets the same five rows (condition, price, accessories, authenticity, flaws) answer three different questions depending on which two columns are selected, which is what makes the toggle a genuine re-diff rather than a re-filter.

7. **Product-preview interaction.** Brief requires rich listing cards but didn't mandate an interaction there. Added a category filter (All / Watches / Cameras / Bags) over three cards so Product Preview contributes its own distinct interaction toward the ≥4 minimum (the others: the hero/ledger's shared diff toggle, the scroll-triggered `Reveal`, and the closing email-capture form).

## Focus-ring audit

Two shared constants carry all focus-visible styling: `FOCUS_RING` (`focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A8430F]`) for controls on a light/white surface, and `FOCUS_RING_ON_ACCENT` (`focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white`) for controls that already sit on a filled-accent surface (so the ring doesn't disappear against its own fill). Audited every import of both across the folder:

- `Header.tsx` — logo link, 3 nav links (`FOCUS_RING`), primary CTA (`FOCUS_RING_ON_ACCENT`).
- `Hero.tsx` — "See the full diff ledger" CTA (`FOCUS_RING`); the compact `DiffControl` instance it renders carries its own ring per button (see `DiffControl.tsx` below).
- `DiffControl.tsx` (shared by Hero + ValueSection) — each of the 3 toggle buttons: `FOCUS_RING_ON_ACCENT` when active (on its own accent fill), `FOCUS_RING` when inactive (on white).
- `ProductPreview.tsx` — 4 category-filter buttons, same active/inactive split as `DiffControl`.
- `ValueSection.tsx` — reuses `DiffControl` (already audited); the table itself has no interactive controls.
- `ClosingCTA.tsx` — primary CTA anchor (`FOCUS_RING_ON_ACCENT`), email `<input>` and "Send" `<button>` (`FOCUS_RING`).
- `Client.tsx` — skip-to-content link, sitting on its own accent fill, uses `FOCUS_RING_ON_ACCENT`.

Confirmed by grep across every `.tsx` file in the folder: zero occurrences of `outline-none`, bare `ring-`, or `ring-offset` anywhere — every focus style is the explicit `outline-2`/`outline-offset-2`/`outline-[color]` form, and no element pairs `outline-none` upstream of a `focus-visible:outline-*`.
