# Candidate b — Carbon-Offset Impact (r74/b)

**Concept:** "Track Your Carbon-Offset Impact" — a read-only lifetime record of
CO2 avoided across a seller's completed trades, with a per-trade `FlatList`,
per-category totals, a single "miles not driven" equivalence figure, and an
always-visible bottom action bar whose real action is a category filter that
genuinely re-filters the trade list (not a share action, to differentiate
from the near-duplicate found below).

**Representative heading text (for `validate.sh`):** `Track Your Carbon-Offset Impact`

Files:
- `native/src/evolve/r74/b/CarbonOffsetImpactScreen.tsx`
- `native/src/evolve/r74/b/data.ts`

## Full-archive grep

Searched `native/src/` and `native/screens.json` (case-insensitive) for:
`carbon|offset|impact|sustainab|footprint|emission`.

Found a genuine near-duplicate: **`native/src/evolve/r65/c/SustainabilityImpactScreen.tsx`**
("Your Resale Sustainability Impact", registered in `screens.json` as `check:
"Your Resale Sustainability Impact"`). It is the same mechanism band
(read-only record + always-visible bottom action bar) and the same general
domain (environmental impact of resale), with:
- category-aggregate breakdown only (6 categories as % bars), no per-trade
  list,
- stats: items resold, landfill-diversion count, liters of water saved,
  kg CO2 saved,
- action bar: a "Share your impact" button that copies a summary and shows a
  2.5s auto-reverting "Copied!" confirmation in a live region.

**What I changed to differentiate**, while keeping the same assigned
mechanism (read-only record, always-visible action bar, real action, not a
blocked-workflow gate):
1. **Domain framing**: r65/c is a broad "resale sustainability" rollup
   (water + landfill + CO2 + category share). This screen is scoped
   specifically to **carbon-offset tracking**: the only metric is CO2
   avoided, broken down per individual completed trade, not just per
   category.
2. **Per-trade granularity**: r65/c only shows category-level aggregates. This
   screen's main content is a genuine `FlatList` of the 8 individual
   completed trades, each with its own item name, category tag, and CO2
   figure — the thing the brief specifically asked for that r65/c does not
   have.
3. **Comparison unit**: r65/c converts to liters of water saved + a landfill
   item count. This screen converts the cumulative CO2 figure to a single
   different relatable unit — **miles not driven** (via a cited average
   vehicle-emissions-per-mile factor) — so the equivalence framing doesn't
   overlap.
4. **Real action**: r65/c's action is "Share your impact" (clipboard-copy
   framing, auto-reverting confirmation banner). This screen instead uses
   the brief's other suggested real action — a **category filter** over the
   per-trade list (chip row in the action bar) that actually changes which
   `FlatList` rows are shown, with a live-region status line reporting the
   current filtered count. No share action, no auto-revert timer.
5. **Code surface**: all new names — component `CarbonOffsetImpactScreen`,
   data module exports (`COMPLETED_TRADES`, `CATEGORY_TOTALS`,
   `milesNotDrivenEquivalent`, `totalCo2AvoidedKg`,
   `CATEGORY_FILTER_OPTIONS`), state vars (`activeCategory`,
   `filteredTrades`), and style keys (`root`, `listArea`, `headerBlock`,
   `totalCard`, `equivalenceStrip`, `categoryTotalsSection`, `tradeRow`,
   `actionBar`, `filterStatusZone`, `filterChip`, …) — none reused from
   r65/c's names (`screenRoot`, `savingsCard`, `breakdownRow`, `bandWrapper`,
   `shareButton`, `justSharedSummary`, …) or from any other screen found in
   the grep.

No other matches in the grep were close enough in domain to be duplicates
(the rest were unrelated screens that happened to share a word, e.g.
"impact" used generically, or payout/warranty/identity screens).

## Brief gaps

① Picked a **single comparison unit: "miles not driven"**, via
`KG_CO2_PER_AVG_VEHICLE_MILE = 0.404` (an EPA-style average passenger-vehicle
tailpipe emissions factor, kg CO2 per mile) applied to the fixed cumulative
total: `milesNotDrivenEquivalent = round(totalCo2AvoidedKg / 0.404)`.
② The brief allowed either a tree-months or miles-driven framing; miles was
chosen specifically to avoid overlapping with r65/c's water/landfill framing
found in the archive grep, while staying inside the CO2-specific domain this
screen was assigned.

① Picked **8 fixed completed trades** spanning 5 categories (Electronics,
Furniture, Clothing, Books & Media, Sporting Goods), each with a hand-set
`co2AvoidedKg` (9, 38, 14, 11, 27, 8, 3, 42 — total 152 kg).
② The brief asked for 6–10 trades with category + item + fixed CO2 value;
these specific items/values were chosen to be plausible secondhand-goods
examples with varied per-item impact (small electronics low, furniture/bike
high) so the per-category totals and the filter chips produce visibly
different, non-trivial list sizes per category.

① Chose the real action to be a **category filter** (not a share action).
② The brief explicitly offered both as valid; filter was picked because the
archive grep turned up r65/c already using the share-with-clipboard-copy
mechanism on a near-duplicate domain, so filter keeps this screen's action
substantively different in both framing and interaction model, not just in
copy.

① Filter chip `hitSlop = { top: 6, bottom: 6, left: 4, right: 4 }`.
② Computed from the chip's actual visual size: `paddingVertical:
tokens.space(2)` (8px) top and bottom plus ~17px of 13px-font text ≈ 33pt
visual height, 11pt short of the 44pt target, so 6pt is added top and
bottom (12pt total, rounding up from 5.5). Chips sit in a horizontal row
with an 8px (`tokens.space(2)`) gap between them, so only half that gap
(4pt) is added left/right, to extend the touch target without two adjacent
chips' hit areas overlapping each other.

① No icons/emojis, pure single-accent (indigo) + sparing `success` green
only on the cumulative total figure and the per-trade CO2 values, everything
else near-monochrome.
② Per DNA guidance: resist flooding an environmental-impact screen with
green; `tokens.color.success` is used only where the brief explicitly
sanctioned it (the headline positive-impact numbers), not as a background
theme.
