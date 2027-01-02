# Candidate b — Condition Compare Slider

A single native-range drag divider over a seller's listing photo and repick's own
inspection photo of the same jacket; the Condition Match score, grade badge, adjusted
price and label recompute live and continuously from the divider position (`conditionMatch.ts`
— one pure function, no stepped/fixed copies), and the closing CTA quotes back the exact
score the viewer left it at.

## Brief gaps

- **Duplication check**: Grepped `(marketing)/v*` and `landing-evolve/r*` for
  compare/slider/condition/drag. Closest prior art: `v6/Slider.tsx` (a before/after
  image-reveal slider, but framed as "typical listing vs. AI-curated match," with proof
  badges overlaid directly on the photo — the exact overlay pattern this brief's badge
  rule now forbids) and `r62/c/ConditionSlider.tsx` (a condition-blend slider, but driving
  an SVG device illustration with named wear-mark layers, not two real photos). This
  candidate is distinct from both: real seller-vs-inspection photo pair, trust/verification
  framing, badges in a non-overlaid row, and an independently-written scoring module with
  no shared code, names or thresholds with either precedent.
- **Accent/theme**: kept the default `#6E56CF` on dark `#0B0B0F` (no hue change), so no new
  contrast computation was required — reused the design-principles' own already-verified
  figures directly: `#6E56CF` on `#0B0B0F` = 3.73:1 (large text/fills only), tint `#B6A6F0`
  on `#0B0B0F` = 9.1:1 (small text/icons/focus rings), white on `#6E56CF` = 5.39:1 (small
  text on accent fill). Muted body/caption color `#A1A1AA` on `#0B0B0F` computed at ≈7.66:1
  (sRGB relative-luminance formula), safely above the 4.5:1 floor even on the slightly
  lighter `#13121a` card surface (≈7.25:1) and the `white/5`-tinted price row (≈6.4:1).
- **Body width**: Pretendard/Inter mixed-body average glyph advance 0.44em, chars = width ÷
  (0.44 × font-size). Hero/product-preview sub (15px) → `max-w-[460px]` ≈ 69.7 chars;
  value-split pillar body (14px) → `max-w-[430px]` ≈ 69.8 chars; closing-CTA summary (16px)
  → `max-w-[480px]` ≈ 68.2 chars. All under the 75-char ceiling with margin, no `ch` unit used.
- **Scoring function** (`conditionMatch.ts`): `t` (0–100) is the divider's left-edge reveal
  position. Match score lerps 100 → 61; adjusted price lerps $128 → $89.60 (30% max cut);
  grade/label are 4 gap-free buckets at t ≤ 20 / 50 / 80 / 100 ("matches description" →
  "minor wear" → "graded down 1 tier, price adjusted" → "graded down 2 tiers, refund
  issued"). Score and price are continuous; only the text label/grade is stepped (same
  pattern as prior rounds' condition-blend work), documented inline in the module.
- **Domain specifics invented**: item = a generic "quilted field jacket, size M" (no real
  brand, consistent with the catalog's existing generic-garment convention); seller asking
  price $128; three extra product-preview items (sneakers/bag/boots) with independently
  made-up match%/grade/retail/resale figures, reusing unsplash photo ids already verified
  working elsewhere in this catalog (`v7`–`v18`/`v6`) rather than guessing new ones.
- **Keyboard fallback**: implemented as the brief's suggested option directly — the drag
  divider *is* a native `<input type="range">` filling the whole photo frame (invisible
  thumb, decorative line+grip overlay driven by the same value), so native keyboard
  (Arrow/Home/End/PageUp/Down) and touch/mouse drag both come for free with zero lag
  between input value and image clip-path.
- **Extra interaction**: added a lightweight "Best match / Biggest discount" sort toggle
  on the product-preview grid (separate from the hero mechanism) to clear the DNA's
  4-interaction guidance (drag divider, scroll reveals, sort toggle, CTA anchors).
