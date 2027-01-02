# Candidate b

**Concept:** repick (verified secondhand furniture) — hero device is a generative, invented-geography
hub diagram (six stylized pickup/inspection hubs around a central "grading lab" node); clicking a hub
pin live-recomputes shipping estimate, verified-stock count, local pickup discount %, and distance for
a fixed pool of four furniture listings (sectional sofa, dining table, lounge chair, record cabinet).

## Brief gaps

① **Accent hue + required contrast math.** Chose two shades of one teal hue rather than a single flat
value, because the brief's large-text/small-text split needs both ends covered and both have to be
documented with real numbers, not picked by eye. Used a throwaway Node script (sRGB → linear →
`L = 0.2126R + 0.7152G + 0.0722B`, ratio `(Lmax+0.05)/(Lmin+0.05)`) rather than hand arithmetic, since
the brief calls out this exact kind of math as previously gotten backwards.

- `ACCENT` `#0E7A70` (darker shade) vs white `#FFFFFF`: **5.203:1** — clears both the 3:1 large-text
  floor and the 4.5:1 small-text floor. Used for small text, icons, focus rings, and fills, anywhere
  on white or the pale `zinc-50` surface.
- `ACCENT` `#0E7A70` vs ink `#111827`: **3.410:1** — only the 3:1 floor. Never used as teal text sitting
  directly on the ink color (not applicable here since the whole route is light, no dark ink
  background exists, but computed anyway per the brief's required math).
- `ACCENT_LARGE` `#14978A` (lighter shade) vs white: **3.606:1** — clears only the 3:1 large-text floor
  (≥24px or ≥19px bold). Used only for the big hub-stat figures in the "Value, in 3 parts" section
  (26–30px, qualifies as large text) — never for small text or icons.
- `ACCENT_LARGE` `#14978A` vs ink `#111827`: **4.919:1** — clears both floors (unused pairing on this
  light-only page, computed anyway per the brief).
- Confirmed direction: the **darker** shade is the one that clears 4.5:1 on a white canvas; the lighter
  shade only clears 3:1. Going lighter moves away from the dark foreground it has to contrast against,
  not toward it — verified by the numbers above rather than assumed from a dark-theme rule of thumb.
- Surface-tone-conditional muted text: `zinc-500` (`#71717A`) vs white = **4.833:1**, used everywhere
  on the near-white page background. The hub result panel in the hero (`hub-diagram.tsx` + its stats)
  sits on one deliberately tinted surface, `SURFACE_TEAL` `#EFF4F3` — there, secondary text steps up to
  `zinc-600` (`#52525B`): **7.730:1** vs white / **6.745:1** vs that tinted surface, per the rule that a
  tinted card raises the floor from zinc-500 to zinc-600.

② **Exactly 3 rendered weights, including the display face's real ceiling.** Chose 400 / 600 / 800
(Pretendard: `font-normal` / `font-semibold` / `font-extrabold`) as the whole-route weight budget. The
h1 uses `--font-display-grotesk` (Space Grotesk Display), whose `@font-face` in `globals.css` only
declares the variable axis **300–700**. Requesting `fontWeight: 800` on it would silently clamp to a
rendered 700 — a 4th distinct weight hiding next to the Pretendard trio, invisible to anyone just
reading the className list. Set the h1 to `fontWeight: 600` instead (inside the declared range, so it
renders exactly as requested), reusing the same bucket as the eyebrows rather than adding one. Caught
this by reading the actual `@font-face` weight range in `globals.css` before writing the inline style,
not by assuming the variable face supports the full axis.

③ **Line-length math, this repo's `0.44em/char` constant, not `ch`.** Formula:
`charsPerLine = containerPx / (0.44 × fontSizePx)`. Computed per actual container+font-size pairing
used in the shipped markup (not a generic estimate):
- Hero subhead, 16px, `max-w-[440px]` → 440/(0.44×16) = **62.5 chars**.
- Value-section intro, 16px, `max-w-[480px]` → **68.2 chars**.
- Value pillar body, 14px, `max-w-[280px]` → **45.5 chars** (explicit max-w, not just grid-narrowed).
- Social-proof quote, 15px, `max-w-[460px]` → **69.7 chars**.
- Closing-CTA subhead, 16px, `max-w-[460px]` → **65.3 chars**.
- Footer line, 12px, `max-w-[340px]` → **64.4 chars**.
All sit under the ~70-char target and comfortably under the 75-char hard ceiling; full derivation with
margins is in `tokens.ts`.

④ **Domain choice: furniture, not outdoor gear/bikes/appliances.** Furniture is bulky enough that
freight is a real, large line item, so "skip the truck, pick it up at a hub" is a believable number
rather than a gesture — large items (sofa, dining table) get a 3-point bigger local-pickup discount
than medium items (chair, cabinet) in the data model, reconciling the domain logic with the numbers
shown on screen.

⑤ **Device implementation: real `<button>` pins over a decorative `aria-hidden` SVG, not a focusable
SVG node.** The brief names a specific failure mode — a sibling-rendered focus ring is invisible to the
focus-checker because it only inspects the focused element and its own ancestors/descendants. Rather
than making `<circle>`/`<g>` elements focusable and layering a ring near them, the pins are plain HTML
`<button>`s positioned absolutely over the (fully `aria-hidden`) SVG background. Each button sets
`outline` as an inline style driven by its own `onFocus`/`onBlur` state, directly on itself — never a
sibling. Selection state is dual-encoded (filled teal dot + check icon + bold teal label + `sr-only`
", selected" suffix), not color alone.

⑥ **Manipulated-state survival to the closing CTA.** `hubTotals(selectedHub, PRODUCTS)` is computed
once in `landing-client.tsx` and passed as the same object to `ValueSplit` and `ClosingCta` — the
closing headline restates `totalStock` and `totalSavings` as live template values
(`${totalStock} verified pieces … worth ${formatUsd(totalSavings)} more`), never a second hand-typed
number. Switching hubs changes the hero card, the four product cards, the three value pillars, and
this closing line together, from the one shared computation.

⑦ **Hub geography is fully invented, on purpose.** Six fixed, deterministic coordinate pairs on a 0–100
abstract plane and six invented place names (Millhaven, Coldwater Row, Port Elden, Ashgrove,
Stonebridge, Red Fern) — not a real map projection, not placed to resemble any real region's outline,
so there's no ambiguity about whether this is cartography. No `Math.random`/`Date.now`/`new Date()`
anywhere in `data.ts`; every per-hub, per-product number is a pure function of literal data, checked by
hand with a throwaway script before writing the final copy (e.g. the default hub, Millhaven, shows 25
verified units in stock and $487 of local-pickup savings across the four-item pool — those exact
figures recur in the shipped copy only where they come from the live computation, never elsewhere as a
second hardcoded figure).

⑧ **Next.js 16 API check.** Read `node_modules/next/dist/docs` before writing image code, per
`AGENTS.md`'s warning that this isn't the Next.js from training data. `priority` is deprecated in
Next 16 in favor of `preload`; the hero's above-the-fold proof photo uses `preload` (boolean), not
`priority`. All four Unsplash photo IDs and three avatar IDs are fixed, hand-picked literal
`images.unsplash.com/photo-<id>` URLs (already an allow-listed remote pattern in `next.config.ts`) —
this sandbox's network policy blocks outbound requests to `images.unsplash.com`, so the exact IDs could
not be fetch-verified from here; they're deterministic either way, never a random/source-style URL.
