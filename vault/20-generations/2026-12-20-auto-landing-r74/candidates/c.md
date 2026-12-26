# Candidate c — self-report

## 1. One-line concept

Rareform's hero holds a 3-way persona tablist (First drop / Collector / Reseller) over a fixed
grid of 4 graded sneaker listings; switching persona runs one deterministic weight×score function
that re-sorts each card's 3 "why this matched" tags and its single accent-filled badge, a live
"Optimized for: …" readout, and the closing CTA's sentence all update from that same lifted state
— the listings and their underlying data never change, only which axes get argued first.

## 2. Accent hue + contrast math

Assigned hue: rose. Tailwind v4 defines its palette in `oklch()`, not the hex people remember from
v3, so I converted each rose/zinc shade myself (OKLCH → linear sRGB via the standard Oklab/LMS
matrices → gamma-encoded sRGB → WCAG relative luminance `L = 0.2126R+0.7152G+0.0722B` →
`contrast = (L_light+0.05)/(L_dark+0.05)`) rather than trust a remembered v3 hex:

- `rose-500` → `#ff2056`, contrast vs. white **3.76:1**
- `rose-600` → `#ec003f`, contrast vs. white **4.51:1** (the exact borderline shade the brief
  warns about — right at the 4.5 floor with ~0.01 margin)
- `rose-700` → `#c70036`, contrast vs. white **6.06:1**
- `rose-800` → `#a50036`, contrast vs. white **7.92:1**

These numbers reproduce the brief's own historical figures almost exactly (3.75/4.53/6.03),
confirming the conversion is correct. **Picked rose-700 (`#c70036`)** as the single accent shade,
used for every role:

- **Fill / border / large-text role** (button + CTA fill, active-tab fill, badge-pill fill,
  eyebrow at 11px, ghost-number-adjacent elements are a separate neutral, see below):
  rose-700 vs. white bg = **6.06:1** — clears the 3:1 non-text/large-text floor with a 2× margin,
  not a borderline shave.
- **White text on the rose-700 fill** (button label, active-tab label, badge-pill label, all
  ≤16px, non-bold): `(1.0+0.05)/(0.1234+0.05) = 6.06:1` — clears 4.5:1 small-text AA comfortably.
- **Ink (zinc-900, `#18181b`) text on the rose-700 fill** — computed and explicitly rejected:
  `(0.1234+0.05)/(0.0092+0.05) = 2.93:1`. This **fails even the 3:1 large-text/non-text floor**,
  not just small-text AA — stronger than the brief's own warning, which only flagged dark-on-fill
  as risky at body size. Because of this, every accent fill on this page carries white text only,
  with no large/bold exception; I did not find a safe case for ink-on-fill at all at this shade.
- **Small text / icon / focus-ring role**: the brief suggests deriving a *lighter* tint for this
  role, but every lighter rose shade that still reads as the same hue fails as a *text* color on a
  light background (rose-500 3.76, rose-600 4.51 — both under or at the 4.5 floor). Rather than
  introduce a shade that fails, I reused rose-700 itself here too: as text-sized content (the
  eyebrow, the focus ring, the "Optimized for" target icon) it already clears 4.5:1 with real
  margin (6.06:1), so a second, weaker tint would only add risk for no benefit. Documented as a
  deliberate deviation from "derive a lighter tint," not an oversight.
- **Non-text soft tint**: `rose-100` (`#ffe4e6`, lum 0.8235) used only as a background fill behind
  the two non-badge reasoning chips, always paired with zinc-900 ink text on top:
  `(0.8235+0.05)/(0.0092+0.05) = 14.75:1` — enormous margin, and never used as a text color itself.
- **Re-checked against the page's actual surfaces, not just pure white**: rose-700 vs. `zinc-50`
  (the one alternate section background, `#fafafa`, lum 0.9557) = `(0.9557+.05)/(0.1234+.05) =
  5.80:1` — still clears 4.5:1 even on the slightly dimmer surface.

Supporting neutrals, same conversion method:
- `zinc-900` (ink) vs. white = **17.73:1**.
- `zinc-500` (muted caption text) vs. white = **4.83:1**, vs. `zinc-50` = **4.62:1** — both clear
  4.5, so it's used only on white/zinc-50 surfaces (the brief's own "near-white" floor), per the
  `MUTED_CAPTION` token in `tokens.ts`.
- `zinc-600` (muted body text) vs. white = **7.73:1** — safe on every surface the page actually
  uses, so it's the only muted shade used for full paragraphs and for the one muted label that
  sits on a tinted (white-card-on-zinc-50) surface, per `MUTED_BODY`.
- Ghost/ornamental numbers ("01"/"02"/"03" in the grading-steps section, 64px): colored `zinc-500`
  (not decorative-only — checked for real): `4.83:1` at 64px, clears the ≥3:1 floor for ≥24px text
  with margin, and is `aria-hidden` only as a courtesy (the number is also repeated as the visible
  step order), never relied on to exempt it from the contrast check.

## 3. Body container width arithmetic

Used the brief's own constant (0.44em average glyph advance for this Pretendard-mixed font stack)
rather than `ch` or a guessed `max-w`:

- Target ~70 characters/line at the page's one body size, 16px (1rem): `container_px = 70 × 0.44 ×
  16 = 492.8px`.
- Rounded to a clean rem value: `31rem = 496px`.
- Verified the actual yield from that rounded number rather than trusting it: `chars_per_line =
  496 / (0.44 × 16) = 496 / 7.04 = 70.45` — inside the 65–75 band, close to the 70 target, and with
  real headroom under the 75-char *upper bound* (75 chars would need `75 × 7.04 = 528px`; 496px
  leaves a 32px / ~6% buffer under that ceiling).
- Declared once as `PROSE = "max-w-[31rem]"` in `tokens.ts` and reused for every body paragraph
  (hero subhead, the grading-steps pull-quote, the closing CTA line) instead of re-deriving a width
  per instance.
- The one place body text runs larger than 16px (the pull-quote, `text-lg`/18px, still inside the
  same `max-w-[31rem]` container) actually yields *fewer* characters/line (`496/(0.44×18) = 62.6`),
  which is fine since the failure mode the brief calls out is only the upper bound, not the lower.
- Never used `ch`: Pretendard's digit-`0` advance is wider than the 0.44em mixed-glyph average this
  constant is built on, so an equivalent `ch`-based container would have silently overshot 75 real
  characters/line while looking like a safe, round number.

## 브리프에 없던 것

① **Which resale category the device should run on, and what brand to invent.** The brief
specifies a persona-reweight mechanic in the abstract but not a product category.
② Chose **graded resale sneakers**, brand **Rareform**, with 6 concrete axes (condition, return
window, colorway rarity, provenance chain, resale margin, turnover speed) instead of a vaguer
"electronics" or "collectibles" framing.
③ Sneaker resale is the canonical domain where all three personas (first-time buyer, collector,
reseller) are real, distinct audiences with genuinely different concerns, and it gives every axis
a concrete, checkable number (a percentile, a day count, a step count) rather than a vague
adjective — which matters because the whole device depends on those numbers being real inputs to
one shared formula, not flavor text.

① **The actual weighting formula — how a persona's "lean" turns into a tag order.** The brief
specifies the *behavior* (reweight, not filter) but not the math.
② Built two small deterministic pieces in `data.ts`: `axisScores()` turns each listing's raw
fields into a 0–100 score per axis via a fixed clamp/ratio (e.g. `rarity = 100 − percentile`,
`turnover = (20 − days)/20 × 100`), and `rankAxesForPersona()` multiplies those scores by a fixed
per-persona weight vector, sorts descending, and breaks ties on a fixed axis-priority list so the
order is never ambiguous. The same two functions run for all 4 listings × 3 personas — 12 calls,
no per-card/per-persona special-casing anywhere.
③ Hand-verified the output (see the Python check I ran before writing any component) so I knew
*before* building the UI that switching persona on the same card produces genuinely different
top-3 orders — e.g. "Drift Two" leads with `condition → returns → provenance` under First drop,
`provenance → rarity → condition` under Collector, and `margin → turnover → provenance` under
Reseller — while also confirming it isn't a coincidence that would collapse to the same order
everywhere; a few other cards (e.g. "Fieldrunner SE" under First drop) swap their own top-2 order
too, which only happens because the scores are genuinely multiplied per listing, not pre-baked.

① **Whether the CTA's persona-reflection is "real" or just redecorated copy.** The brief allows
noting this as a gap if it can't be wired through real state.
② Wired it for real: `personaId` is `useState` in `landing-client.tsx`, passed down to `Hero` (the
tabs write to it) and to `ClosingCta` (which reads it and calls the exact same
`primaryAxisForPersona()` the hero's readout uses) — no second copy of the logic, no prop drilling
through context just to avoid two `useState` calls. This is not a gap.

① **How to satisfy "icon stays inside the dt itself" in the floor-metrics stat strip while still
needing a `div` per stat for the grid layout.** The brief bans a role on a plain `ul`/`ol` and
separately bans a div that isolates an icon from its `dt`, but grid-laying-out a `dl`'s rows
conventionally needs a wrapping element.
② Used the HTML5-legal `dl > div > (dt, dd)` grouping — one `div` per stat wraps a *complete*
`dt`+`dd` pair for grid placement — and put the icon literally inside the `dt` tag
(`<dt><Icon/>{label}</dt>`), never in a separate div of its own.
③ The ban is specifically about isolating the icon from its term, not about grouping a whole
dt/dd pair (which HTML5 and axe's `definition-list` rule both explicitly permit); conflating the
two would have forced either an invalid flat `dl` with six direct children in two interleaved
groups per stat, or ugly inline grid-column assignment with no wrapper at all.

① **Whether to add `outline-none` for a "clean" default focus state, matching how many Tailwind
projects reflexively pair it with `focus-visible:*`.** The brief flags this exact pairing as a
known silent-failure idiom in this repo.
② Dropped `outline-none` from every focusable element in this candidate (the two CTA buttons, the
persona tabs, the tabpanel wrapper) and rely solely on explicit `focus-visible:outline-2
focus-visible:outline-offset-2 focus-visible:outline-[#c70036]`.
③ The failure mode only exists if `outline-none` is present at all; removing it entirely removes
the risk instead of trying to get the ordering "right," and it matches the one focus pattern this
catalogue has already used without incident.

① **Whether the "Optimized for" readout and per-card badges need a non-color cue, since the brief
calls this out explicitly for "which persona tab is active."** Not fully specified beyond the tabs
themselves.
② Added a `Check` icon inside the selected tab (not just a fill-color change) and kept every
reasoning tag paired with its own lucide icon (`ShieldCheck`/`RotateCcw`/`Sparkles`/
`Fingerprint`/`TrendingUp`/`Zap`) so a card's leading reason is never conveyed by color or position
alone, and added an `aria-live="polite"` `sr-only` sentence per card (`"For the {persona} view,
{listing} leads with {tag}."`) so a screen-reader user gets the same reweight a sighted user sees
on tab switch, since the gate only audits the default-rendered state and this is exactly the kind
of state-dependent control the brief says to self-audit rather than assume clean.

① **Exactly which 3 font weights to allow, given the brief's heading range is "700–800."**
② Picked **400** (default Pretendard body, never an explicit class, always exactly the Tailwind
preflight default so it can't silently become a different weight), **600** (`font-semibold` — all
captions, eyebrows, tab/button/badge labels, card titles), and **800** (`font-extrabold` — `h1`,
every section `h2`, the ghost numbers, the stat values).
③ Audited every text node by grep for any `font-(thin|extralight|light|normal|medium|bold|black)`
or arbitrary `font-[...]`/`fontWeight` usage before finishing — none exist — so the 3-weight count
is a property of the actual classes used, not an assumption about what I intended to write.
