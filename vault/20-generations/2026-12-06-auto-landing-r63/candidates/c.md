# Candidate c — 30-Day Price Heatmap

Three criteria switches recolor a 30-cell calendar heatmap of one listing's real daily price/condition record, and a live pass-rate stat + lowest-qualifying-price recompute with every flip, all the way to the closing CTA.

## 브리프에 없던 것

**Accent contrast math (lime, dark canvas).** Computed by hand (WCAG relative-luminance formula) against canvas `#0B0B0F`, white, and our darkest ink (`#0B0B0F`, same value — it's the colour we put as *text* on light-ish fills, never as its own panel bg):
- `accent` lime-500 `#84CC16`: vs bg `9.94:1`, vs white `1.98:1` (fails even 3:1), vs ink-as-text-on-fill `9.94:1`.
- `accentBright` lime-400 `#A3E635` (small text/icons/focus rings): vs bg `13.05:1`, vs white `1.51:1`.
- Decision this forces: **accent/accentBright fills always pair with dark-ink text/icons, never white** — white-on-lime fails even the 3:1 floor for large text, let alone 4.5:1 for small. Every accent-filled button, chip and discount pill in this folder uses `COLOR.ink` (`#0B0B0F`) for its foreground, confirmed ≥9.9:1 either way.
- `muted` `#A1A1AA` (zinc-400, the explicit gate floor) vs bg: `7.66:1` — used for every caption/eyebrow/ghost-numeral/day-number, comfortably clears both the 4.5:1 small-text and 3:1 large-graphic floors regardless of size.
- Full derivation is written as a comment block at the top of `theme.ts`.

**Line-length arithmetic (Pretendard, 0.44em average advance, ~70 char target / 75 ceiling).** chars = containerPx / (0.44 × fontPx).
- Body paragraphs: picked a `max-w-[27rem]` (432px) container. At `text-sm` (14px): 432 / (0.44×14) = 432/6.16 ≈ **70.1 chars** — right at target. At `sm:text-base` (16px, used on larger screens for the same class list): 432 / (0.44×16) = 432/7.04 ≈ **61.4 chars** — tightens further, still well under the 75 ceiling. Applied identically to every body `<p>` in Hero, ProductPreview, ValueSection and ClosingCTA so the rule is consistent rather than re-derived per section.

**The pass/fail recoloring function.** The brief specified the input (3 toggles) and medium (calendar heatmap) but not the actual rule. Decided: a day **passes** iff it satisfies *every currently-active* toggle's boolean (AND over the active set only); a toggle that's off is not checked at all, so switching everything off always reads 100% (no requirement, nothing to fail) rather than reading as broken or showing 0%/empty. `deriveHeatmap()` in `data.ts` is the one function computing this, and every number on the route (hero stat, cell colour, detail-panel pass/fail, closing CTA sentence) reads off its single return value.

**The 30-day dataset itself.** Brief says "a fixed listing's actual price history" but gives no numbers. Invented: one listing (iPhone 13 Pro, 128GB, graphite — matches the catalog's existing convention from r62), a hand-written 30-value price sequence (gentle decline, `518→428`, small day-to-day noise, no `Math.random`), and three per-day booleans derived from the day number by a documented deterministic rule (`verified = day % 3 !== 0`, `packaging = day % 2 === 0`, `wearFree = day % 5 !== 0 && day % 7 !== 0`) rather than 90 hand-typed booleans, to stay deterministic while avoiding transcription errors. Hand-verified the default toggle state (`verified: true, packaging: false, wear: true`) produces a non-trivial **43% pass rate** (13/30 days) at **$433** lowest qualifying price — confirmed by manual enumeration, not just trusting the formula, specifically so the page never loads showing a trivial 0% or 100% board.

**Default selected calendar day.** Brief doesn't say a cell must be pre-selected. Defaulted to day 17 (a passing day under the default toggles) so the day-detail `dl` shows a populated, interesting example on first paint instead of an empty state.

**"AI-match reasoning tag" exact copy.** Brief names the concept, not the words. Wrote one reasoning sentence per catalog listing (e.g. "Matched on verified history and no visible wear") as a wide labelled chip — deliberately NOT pill-shaped, to satisfy "visibility of all four [badges] matters, not uniform pill-shape" alongside the bare icon+text grade, the plain verification row, and the one actual pill (discount %).

**Layout proportions.** Hero asymmetric split chosen as `lg:col-span-5` (text/switches/CTA) vs `lg:col-span-7` (stat card + calendar) — the denser side (calendar grid + per-day detail `dl` + stat card) is intentionally the wider column, satisfying "content density asymmetry" without a literal unequal 12-col count elsewhere. Calendar padded to a full 5-row×7-col rectangle (2 leading + 3 trailing blank, aria-hidden, textless cells) so it reads as an actual calendar page rather than a bare 30-cell strip.

**Mobile proof-before-CTA ordering.** Brief requires proof inside the hero, not "pushed below" — interpreted strictly to also mean not pushed *past the CTA* in mobile reading order. DOM order was set to switches → stat/calendar device → CTA (device uses explicit `lg:` grid placement so the two-column desktop layout is unaffected by this DOM position).

**Weight budget (exactly 3, no display face).** Chose 400 (default/body, unstyled), 600 (`font-semibold` — UI labels, captions, buttons, grade/verification text), 800 (`font-extrabold` — h1, h2s, wordmark, the two stat numerals). Audited every `font-*`/`fontWeight` usage in the folder to confirm no 500/700/900 sneaks in via a `<strong>` or unstyled heading default.

**`dl` placement.** Used the required icon-in-`dt` / `dl > div > dt + dd` pattern twice, naturally rather than shoehorned: once for the three criteria switches (dt = icon + label, dd = caption + the switch control), once for the per-day detail readout (dt = criterion icon + label, dd = Pass/Fail word + icon).

**Fixed asset choice.** Reused the three Unsplash photo IDs already confirmed working in the shipped r62/a code (iPhone 13 Pro, MacBook Air M1, Sony WH-1000XM4) rather than guessing new unverified IDs, to avoid a broken-image risk; prices/grades/reasoning text for these three are original to this candidate.
