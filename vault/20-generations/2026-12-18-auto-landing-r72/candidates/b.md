# Candidate b — "Rerun the rules": a dealbreaker exclude-toggle for sneaker resale

One-line concept: a fixed pool of 10 resale sneaker listings that a visitor prunes with six hard dealbreaker toggles, with the surviving count, average price, and average discount computed once and threaded unchanged into the closing CTA, plus a near-miss panel naming the single rule that knocked each almost-survivor out.

## Brief gaps

① Exact accent hex + both contrast calcs
② Accent = indigo-700 `#4338ca` for large fills/buttons, indigo-600 `#4f46e5` for small text/icons/links/focus rings. Indigo-700 vs white text: relative luminance 0.0828 vs 1.0 → contrast **7.91:1**. Indigo-600 vs white: luminance 0.1170 vs 1.0 → contrast **6.29:1**. Both chosen ink/accent text colors sit on `zinc-950`/`zinc-600`+, so accent-on-ink was not needed anywhere; accent is only ever set as text on white/near-white or as white text on accent fill.
③ Arbitrary within the assigned indigo hue, picked because indigo-700 already cleared 7:1+ for white-on-fill (CTA buttons, closing-CTA band) and indigo-600 already cleared AA on its own for small text, so no separate tint had to be invented.

① Exact container px for the 70-char line-length target + arithmetic
② `max-w-[492px]` applied to every body paragraph (16px/1rem, line-height 1.6).
③ chars-per-line = container_px ÷ (0.44 × font-size_px) → target 70 chars → container_px = 70 × 0.44 × 16 = **492.8px**, rounded down to 492px. Used consistently instead of any `ch` unit per the brief's warning about Pretendard's wide `ch`.

① Specific dealbreaker criteria names
② Six toggles: "No visible scratches" (hasScratches), "Original box included" (hasOriginalBox), "Ships in 3 days" (shipDays ≤ 3), "Seller rated 4.8+" (sellerRating ≥ 4.8), "Authentication verified" (verified), "Priced under $300" (price ≤ 300).
③ Arbitrary but domain-appropriate for resale sneakers; chosen as a mix of condition, trust, logistics and price axes so toggling produces varied near-miss patterns (hand-checked against the 10-item pool so at least two listings fail exactly one rule each).

① Specific product domain/items
② Pre-owned sneaker resale ("Repick · resale sneakers"), 10 fictional listings across 4 fictional brands (Halcyon, Kestrel, Ridge, Fenwick, Ambre, Velar, Ortho) rather than real trademarked sneaker names, to avoid any brand-impersonation risk in a generated mockup.
③ Arbitrary — invented brand names read as plausible sneaker labels without naming a real company or model.

① Exact copy (headline, CTA, section labels, social-proof voice)
② Hero h1: "Nothing ships until it survives your rules."; primary CTA: "Shop the survivors"; device section h2: "Flip what you won't accept."; closing h2: "Your shortlist is already built."; closing CTA label: "Rerun the rules"; social-proof eyebrow: "Buyer log"; social-proof h2: "Six rules, never the same combination twice."; product-preview disclosure label: "View match logic".
③ Written fresh to avoid every banned shape in the brief (no "[Buyers] who…" opener, no "Social proof" eyebrow, no "Three X that…"/"One X is doing more than…", no "Why this matched", no "What moves…" eyebrow).

① Whether the hero's "device interaction" literally lives in the Hero component
② The dealbreaker device itself sits in section 3 per the skeleton's "Value section" placement; the Hero's own interactive element is its CTA, which smooth-scroll-anchors down to `#dealbreakers`. The 4 required interaction types are: (1) dealbreaker toggle chips with real filtering logic, (2) the near-miss disclosure panel's expand/collapse, (3) each product-preview card's "View match logic" expand, and (4) scroll-triggered (`whileInView`) reveals in the social-proof and closing sections.
③ The brief's skeleton explicitly assigns the device to the Value section (#3), not the Hero, so the "hero device interaction" example in the interaction-count list was treated as illustrative rather than a literal requirement to duplicate the device inside Hero.

① No-JS / pre-hydration visibility for framer-motion entrances
② All entrance `initial`/`whileInView` states animate only a `y` translate, never `opacity` — so server-rendered and pre-hydration markup is always fully opaque, and a no-JS or reduced-motion visitor never sees stuck-invisible content.
③ Direct application of the repo's own documented pattern in `globals.css` (the `rise` keyframe comment) adapted to framer-motion props instead of a CSS keyframe.

## Files written
- `app/src/app/landing-evolve/r72/b/page.tsx`
- `app/src/app/landing-evolve/r72/b/landing-client.tsx`
- `app/src/app/landing-evolve/r72/b/data.ts`
- `app/src/app/landing-evolve/r72/b/hero.tsx`
- `app/src/app/landing-evolve/r72/b/product-preview.tsx`
- `app/src/app/landing-evolve/r72/b/dealbreaker-panel.tsx`
- `app/src/app/landing-evolve/r72/b/social-proof.tsx`
- `app/src/app/landing-evolve/r72/b/closing-cta.tsx`
