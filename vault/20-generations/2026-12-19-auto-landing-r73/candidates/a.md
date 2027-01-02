# Candidate a — r73

One-line concept: a scrubbable 72-hour price-decay slider for a fixed 24-unit resale lot, where the tier you leave it on is the exact number that rides with you to the closing CTA.

## 브리프에 없던 것

- ① Decide the exact accent hex pair (fill + small-text tint) for the amber family, since the brief only assigns the hue and says to compute contrast myself.
  ② Fill/large-text/borders = `#B45309` (Tailwind `amber-700`); small-text/icon/focus-ring tint = `#FBBF24` (Tailwind `amber-400`).
  ③ Arbitrary within the amber family, but load-bearing math behind it: relative luminance of bg `#0B0B0F` is `L_bg ≈ 0.00345` (sRGB-linearized: R=G≈0.00335, B≈0.00478). `#B45309` linearizes to R≈0.6938, G≈0.1845, B≈0.00182 → `L_accent ≈ 0.2126·0.6938 + 0.7152·0.1845 + 0.0722·0.00182 ≈ 0.1591`. Contrast vs bg = `(0.1591+0.05)/(0.00345+0.05) ≈ 3.91` — clears the 3:1 large-text/non-text floor, misses the 4.5:1 small-text floor, exactly the shape the design doc describes for the default violet. That's why small text/icons/focus rings use `#FBBF24` instead: its luminance is `≈0.5788`, giving `(0.5788+0.05)/0.05345 ≈ 11.76`, clearing both floors with margin.

- ① Decide what color to render TEXT ON TOP OF the accent fill (buttons, chips, selected tabs) — the brief explicitly warns not to assume dark ink is safe and to compute both options.
  ② White text on the `#B45309` fill.
  ③ Computed both, in the opposite direction from what you'd guess for a bright hue: white-on-fill = `(1+0.05)/(0.1591+0.05) ≈ 5.02` (clears 4.5 AA small-text). Ink-on-fill, using the page's own near-black (`#0B0B0F`, L≈0.00345) as the "dark ink": `(0.1591+0.05)/(0.00345+0.05) ≈ 3.91` — only clears the 3:1 large-text floor, not 4.5:1 small-text AA, which is the exact failure mode the brief flags from a past round. White wins and is used everywhere text sits on an accent fill. (This also forced a fix mid-build: the first hover color I picked, `amber-600`, lightens the fill to `L≈0.2796`, dropping white-on-fill contrast to `≈3.19` — below AA for 14px/600-weight button text. Switched hover to `amber-800` (`L≈0.0981`, white contrast `≈7.09`) instead, since darkening the fill on hover raises contrast rather than lowering it.)

- ① Pick the body-paragraph container width in px, since the brief bans `ch` and requires deriving it from the 65–75 char/line target using Pretendard's `0.44em` glyph-width constant.
  ② `493px`, applied as `max-w-[493px]` on every long-form paragraph (hero subhead, section intros, testimonial quote, closing-CTA copy) at a 16px (`text-base`) body size.
  ③ Arithmetic, aiming near 70 rather than flush against 75: `chars_per_line = container_px ÷ (0.44 × font_size_px)`. Solving for container at 70 chars and 16px: `container_px = 70 × 0.44 × 16 = 492.8px`, rounded up to `493px`. Check: `493 ÷ (0.44 × 16) = 493 ÷ 7.04 ≈ 70.03` chars/line — on target, comfortably clear of the 75-char ceiling (unlike e.g. `62ch`, which the brief notes actually renders ~84 characters in Pretendard).

- ① Decide which 3 font weights are "the" 3, since the brief mandates exactly three rendered weights but not which.
  ② 400 (inherited Tailwind-preflight default, used for every body paragraph), 600/`font-semibold` (eyebrows, captions, badges, buttons, tab labels, card titles), 800/`font-extrabold` (the h1, the two big display-styled h2s, and the large numerals: hero/preview prices, the decay panel's price and remaining-count readouts, stat values).
  ③ Arbitrary choice of which three, but deliberately conservative: avoided `font-bold` (700) and `font-medium` (500) everywhere so `getComputedStyle` never reports a 4th value, and kept the one display face (`--font-display-grotesk`) restricted to the two places large latin headline text actually appears (hero h1, closing h2) — at 800 weight the variable face's registered range (300–700) clamps rather than adding a distinct computed weight, so it doesn't count as a 4th either.

- ① Decide what the "small fixed pool of resale listings" actually is — brief gives the device shape, not the product, price, or pool size.
  ② A single flagship SKU (`ThinkPad X1 Carbon Gen 10`, new price `$1,249`) sold as 24 graded units under one lot ("Lot 014"), decaying over a fixed 72-hour window in 5 steps.
  ③ Arbitrary but internally consistent arithmetic, shown in `data.ts`: `price = round(1249 × multiplier)` for multipliers `0.78/0.69/0.61/0.53/0.46` → `$974/$862/$762/$662/$575`, with `discountPct` set to match (`22/31/39/47/54`, i.e. `round((1−multiplier)×100)`) and `remaining` hand-authored as a plausible depleting curve (`24→18→11→5→2`) rather than a formula, since the brief only requires it to shrink, not follow a specific function.

- ① Decide how the control's state actually threads through the page, since the brief requires the causal chain but not the implementation shape.
  ② One `useState<number>` (`tierIndex`, 0–4) lives in `landing-client.tsx`, one level above every section; `ValueDecay` reads/writes it, `ClosingCTA` reads the same `DECAY_TIERS[tierIndex]` object — no section computes its own copy.
  ③ Direct application of the brief's "unbroken causal chain, not a hardcoded CTA number" rule — lifting state one level up is the simplest way to make the closing summary provably the same object, not a convention borrowed from elsewhere.

- ① Decide what replaces product photography, since the brief bans random/seeded image hosts and raw `<img>`, and real Unsplash photo IDs felt like dead weight for three unrelated SKUs.
  ② Generic category glyphs (`lucide-react` `Laptop`/`Camera`/`Armchair`) centered in a fixed `aspect-[4/3]` `bg-zinc-900` frame, standing in for a product photo.
  ③ No network dependency at all beats a "real, deliberately-chosen fixed" Unsplash ID for a prototype candidate, and it sidesteps the exact badge-over-photo collision the brief warns about (alt text flowing into absolutely-positioned badges on a 404) by construction — there's no `<img>` to 404.

- ① Decide how to make the social-proof tabs fully keyboard-reachable, since roving `tabIndex={-1}` on inactive tabs (needed for the APG tabs pattern) removes them from the Tab order.
  ② Added arrow-key (Left/Right/Up/Down, Home/End) navigation on the tablist that moves focus and activates the tab, matching the APG pattern instead of leaving it half-implemented.
  ③ The brief's "full keyboard path to everything" is a named hard-fail category; a tabs widget with only `onClick` and no arrow-key handling silently strands two of the three testimonials from keyboard users, which isn't caught by a DOM-structure scan but is exactly the kind of non-default-state gap the brief tells me to self-audit.

- ① Decide ghost-numeral color/weight, since the brief allows them only if they clear 3:1 at actual size and prefers killing hierarchy via size/weight over color once color is at its floor.
  ② `text-zinc-400` (the same muted token used everywhere else), `font-normal` (400, not a new weight), rendered large (`text-[4rem]`/`text-[5rem]`, hidden below `sm`) — recessive through size/weight context next to a bold white heading, not through a fainter color.
  ③ Zinc-400 against `#0B0B0F` computes to `≈7.66:1` (well past the 3:1 floor even at this large size), confirmed before using it; a tempting lower option, `zinc-700`, computes to only `≈1.88:1` and would have failed outright, which is why it isn't used as a muted-text color anywhere on this route.

- ① Decide whether to swap the suggested device for something else, since the brief allows it with a named reason.
  ② Kept the price-decay countdown as given — slider over a 72h window, recomputing price + shrinking a fixed pool, carried to the CTA.
  ③ It doesn't overlap any entry on the do-not-reproduce list (it's neither a stepper/gauge, a toggle, a swipe deck, a drag-reorder stack, a budget-split bar, a dealbreaker-toggle pool, nor a ledger), and a single scrub control that visibly recomputes two independent, visually distinct outputs (price panel + inventory grid) from one input is a cleaner demonstration of the "manipulation = perceived value" requirement than most alternatives I considered (e.g. a grade-vs-price trade-off dial, which reduces to a relabeled stepper+gauge already on the banned list).
