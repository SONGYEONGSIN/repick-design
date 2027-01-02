# Candidate B — Latchwell

**Concept pitch:** A pre-owned watch marketplace renders one seller's listings as a small trust
network — a center "seller" node wired to five watch nodes by edges whose thickness and color
weight literally are that listing's trust score, so picking a node opens a fully badged detail
panel and the closing pitch always quotes back whatever node is live.

**Brand name:** Latchwell (invented, English — "latch" for something that locks closed/secure,
"well" for a clean bill of health; no real-world marketplace of this name as far as I know).

**Device:** Webtrust — a deterministic, hand-placed pentagon node-link graph (SVG edges +
decorative node fills, all `aria-hidden`) with real `<button>` overlays at matching percentage
coordinates for every satellite node. Default-selected node on first paint is the seller's
highest-trust listing (Heritage Diver 200, trust weight 96/100), so the first screen a visitor
sees is a complete graph with a fully badged detail panel already open, not an empty state.

## 브리프에 없던 것

1. **Decision: how to encode "trust weight" as a number buyers would actually believe.**
   I decided trust weight is a 0–100 score that's a direct function of how many items are in that
   listing's verification checklist (photo match → third-party authentication → seller history),
   not an arbitrary dial. Why: the brief asked for edge thickness/opacity to "encode a trust-weight
   value... based on verification steps passed" — tying the number visibly to a checklist length
   (1 item ≈ 52, 2 items ≈ 65–74, 3 items ≈ 90–96 in my five listings) makes the encoding legible
   and falsifiable by the buyer instead of a black box.

2. **Decision: accent hex and its contrast math (required reporting item).**
   I used two indigo shades instead of one: `#6E56CF` (the brief's own default) for larger fills
   like the primary CTA button background, and a darker `#4338CA` for all small text, icons, and
   focus rings. Measured against my canvas bg `#FAFAF9` (WCAG relative-luminance formula):
   - `#6E56CF` vs `#FAFAF9` bg → **5.16:1** (clears AA for both normal and large text)
   - `#6E56CF` vs white text → **5.39:1** (clears AA for the white CTA label on this fill)
   - `#4338CA` vs `#FAFAF9` bg → **7.57:1** (clears AAA, safe for the smallest labels/icons)
   - `#4338CA` vs white text → **7.90:1** (clears AAA, used on the selected node's dark fill)
   I chose `#4338CA` specifically for anything small (eyebrows, focus outlines, checklist check
   icons, verification badge text) because it has the larger margin, and reserved the lighter
   `#6E56CF` only for big filled surfaces (the pill CTA) where 5.16–5.39:1 is already comfortably
   past the 4.5:1 floor.

3. **Decision: which direction to shade the indigo on a light canvas (required reporting item).**
   The brief flags that on a light canvas, lightening a hue reduces contrast rather than raising
   it. I verified this directly instead of assuming it: `#6E56CF` → `#FAFAF9` is 5.16:1, and
   darkening to `#4338CA` raises it to 7.57:1; I also checked an even lighter indigo tint
   (`#9484DE`-ish) hypothetically and it would drop well under 3:1 against this bg. So I went
   **darker** for every small-text/icon/focus-ring use, confirming the rule empirically rather
   than taking it on faith, and kept the lighter `#6E56CF` only where it still clears the floor
   (large fills with white text).

4. **Decision: what "edge dimming" looks like without any node disappearing.**
   The brief requires other nodes to "dim/recede, not vanish." I decided non-selected edges keep
   their true trust-weight-derived opacity but get it multiplied by 0.55 and switch from indigo to
   neutral zinc-400, while non-selected node circles stay plain white-fill/zinc-outline at a
   smaller radius than the selected node. The selected node gets both a size increase (5.4u → 7.6u
   radius) and a color change (white/zinc → solid `#4338CA` fill), satisfying "color+size change,
   not color alone." I picked the 0.55 multiplier by eye-checking that even the dimmest resting
   edge (trust weight 52, base opacity 0.62 × 0.55 ≈ 0.34) is still clearly visible as a line, not
   gone.

5. **Decision: where the "manipulation = felt value" thread runs besides the hero panel.**
   The brief wants the selection state to reach the closing CTA. I extended that to a second
   independent input (the trust ledger table, modeled on a resorting-table pattern but reused here
   for pure selection, not resorting) so that either the graph or the table can drive the same
   piece of state, and the closing CTA's headline, badge grid, and both CTA button labels all
   interpolate the live selection — e.g. the button reads "Claim the {listing.name}", never a
   static "Claim your watch."

6. **Decision: line-length math for body paragraphs (required self-check).**
   I sized body paragraphs in rem, not `ch`, using the brief's constant of 0.44em per character at
   ~70 characters per line: `70 × 0.44 × 17px ≈ 524.6px`, so the 17px hero/CTA paragraphs use
   `max-w-[33rem]` (528px) and the 16px ledger paragraph uses `max-w-[30rem]` (480px, for
   `70 × 0.44 × 16 ≈ 492.8px`, rounded down slightly tighter on purpose).
