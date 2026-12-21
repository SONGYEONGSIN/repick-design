# b — Regional

A flat hexagon cluster of seven fixed service regions you select with a real radiogroup of
buttons (click, tap, or arrow keys) to recompute that region's average resale price, days-to-sell,
and demand index — the same numbers the closing CTA quotes back verbatim.

## 브리프에 없던 것

- ① Accent hue and its contrast math: the brief gives the method, not the number. ② I chose rose
  `#BE123C` (Tailwind rose-700). Contrast: **white text on accent fill** `#FFFFFF` vs `#BE123C` =
  **6.29:1** (clears body-text AA 4.5:1, so white is safe at every size on this fill). **Dark ink
  on accent fill** `#18181B` vs `#BE123C` = **2.82:1** — this fails even the large-text 3:1 floor,
  so unlike the brief's generic guidance ("dark ink is safe at ≥24px/≥19px-bold"), for my specific
  hue dark ink is **never** safe on the accent fill, at any size — I only ever put white text on a
  rose-700 fill. **Accent on bg** (rose-700 vs white) = **6.29:1**, and rose-700 vs zinc-50 =
  6.02:1 — both clear the 3:1 large-fill floor by a wide margin, so rose-700 is used directly for
  large fills (buttons, the selected hexagon) *and* reused for small text/icons/focus rings
  without deriving a second brighter tint, since it independently clears 4.5:1 on white (4.83:1 is
  the zinc-500 muted-text floor for comparison, so 6.29:1 is comfortably above the small-text
  bar too) — the brief explicitly allows reusing the large-fill value at small sizes when it
  clears 4.5:1 on its own, which this hue does. One accent color, three roles, no second tint
  needed. Why rose: it's a hue none of the duplicate-avoidance list's recent candidates were
  described as using, and it reads as a clean, non-alarming "selected" state against the near-
  monochrome ink/paper palette.
- ① Which representative item category the per-region numbers are for. ② "Running shoes,
  mid-tier resale" — a single fixed category so all seven regions' numbers are genuinely
  comparable against each other, not an average across mixed categories that would make the
  region-to-region spread meaningless. ③ A device built to prove "price depends on region" needed
  one constant variable (category) so region was the only thing changing.
- ① Body-measure container widths. ② Hero and closing-CTA body paragraphs: `max-w-[32rem]` (512px)
  at 17px → 512 ÷ (0.44 × 17) = **68.4 chars/line**. Region-table intro paragraph: `max-w-[30rem]`
  (480px) at 16px → 480 ÷ (0.44 × 16) = **68.2 chars/line**. Both land just under the ~70-char
  target, comfortably clear of the 75-char upper bound. ③ Picked widths by solving the formula
  backward from a 68-char target rather than guessing a `max-w` class and checking after.
- ① The exact fixed dataset (7 regions × price/days/demand/items-sold). ② Center Exchange $142/4
  days/92 demand/312 sold; Harborline $118/7/68/194; Northgate $136/5/81/268; Summit Terrace
  $97/11/42/101; Westfield Commons $109/8/59/177; Riverside Flats $88/13/35/89; Old Mill Row
  $124/6/74/236 — all distinct, hand-typed in `data.ts`. The 1,377 total (field-notes stat) and
  7.7-day average (hero panel) are both `reduce()`-derived from these rows at module load, not
  separately typed round numbers. ③ Needed values spread enough to make the map's recompute
  visibly meaningful (price alone spans $88–$142, a 61% swing) without any value looking like a
  placeholder.
- ① How to make the hexagons real interactive elements without clipping the focus ring. ②
  Each region is a plain `<button role="radio">` sized to the hexagon's own bounding box, carrying
  the `focus-visible:outline` itself; the actual hex *shape* (fill, border) is a separate
  `aria-hidden` `clip-path` layer nested inside the button. ③ Applying `clip-path` straight to the
  focusable element risks clipping the outline at the hexagon's edges too, which would read as
  "focus-visible with no visible indicator" under a real Tab-press check — keeping the clip on an
  inner decorative layer sidesteps that entirely.
