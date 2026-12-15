# r69/c — "Union CB-3 Cargo" condition ledger

Reassigned form (originally `auto-landing-r68/c`, dropped only for a mobile `sweep` hard-gate
failure, not a design issue). Rebuilt with the diagnosed root cause fixed from the start.

## 1. Concept

**Union Cycles** is an invented resale brand for decommissioned delivery-fleet cargo e-bikes. The
product is the **CB-3 Cargo**, and the device is a 4-step condition-grade stepper — Battery cycle
health, Frame & weld integrity, Drivetrain & motor wear, Brake & electrical harness — where each
step is simultaneously one axis of a 4-axis radar chart. The radar always draws two polygons on
the same axes: a fixed, dashed **batch average** polygon (the fleet's current listed-unit average
for this batch, `BATCH_BASELINE` in `lib/data.ts`) and a solid, filled **your unit** polygon that
starts coincident with the baseline (ungraded axes default to the baseline value) and peels away
from it as the visitor picks an actual A–D grade per axis. The same pricing function
(`lib/pricing.ts`) that recomputes the radar also drives an estimated resale price and a stylized
percentile-vs-batch, both threaded from one `useMemo` owner (`_components/LandingExperience.tsx`)
into the hero readout, the value section's live summary bar, and the closing CTA's stat card — so
the number is identical and live in all three places, never hardcoded in any of them.

## 2. The two mobile-bug fixes, confirmed

**(a) Outer Hero panel is single-column below `sm:`.** The `[stepper | radar]` panel in
`_components/Hero.tsx` is the actual grid that was still 2-column at 390px in the dropped round.
Here its class list is:

```
grid grid-cols-1 gap-8 rounded-2xl border border-zinc-800 bg-zinc-950/60 p-5 sm:grid-cols-2 sm:gap-10 sm:p-8
```

`grid-cols-1` is the unqualified (mobile) value; `sm:grid-cols-2` only applies at 640px and up.
Both direct children carry `min-w-0` so neither the stepper list nor the radar column can push the
track wider than its column. Measured with Playwright at this candidate's two previously-failing
widths after the fix: **390px → overflow 0px, 1264px → overflow 0px** (also checked 1280/1920,
both 0px). The legend (`RadarLegend.tsx`) also keeps its own `min-w-0` + `flex-wrap` safety as a
second layer, but the panel-level `grid-cols-1` is the actual fix.

**(b) Radar SVG is percentage-sized, not fixed-pixel.** `_components/RadarChart.tsx` renders:

```tsx
<svg viewBox="0 0 300 300" preserveAspectRatio="xMidYMid meet" className="h-auto w-full" ... />
```

inside a `div className="aspect-square w-full min-w-0"` wrapper — no `width={320} height={320}`
anywhere. It is always exactly 100% of whatever column it sits in, so at 390px (single column,
~310px of usable width after the panel's padding) it simply renders at that width instead of
forcing an overflow. Verified by screenshot at 390px (stepper stacked above, radar below, both
full-width, no horizontal scroll) in addition to the 0px overflow measurement above.

## 3. Accent + contrast

Accent = **`#10B981`** (emerald-500), focus/hover tint **`#34D399`** (emerald-400). Against the
page background `#0B0B0F`:

- Accent text/strokes directly on `#0B0B0F`: **7.75:1** (passes AA for any size, large or small).
- White text on an accent-filled surface: **2.54:1** — fails AA, so filled surfaces (grade chips,
  the active step number, primary CTA button) do **not** use white text.
- Dark-ink (`zinc-950`, ≈`#09090b`) text on an accent-filled surface: **≈7.7–8.3:1** — passes
  comfortably. Every filled-accent surface in this candidate uses `text-zinc-950`, not white.

This is the opposite of the brief's worked example for the default purple (`#6E56CF`, where white
small text on the fill was the verified-passing choice) — see §5.

## 4. Body width / character count

Primary constant per the brief: Pretendard average glyph width **0.44em**, chars/line =
container-px ÷ (0.44 × font-size-px).

- Hero subhead: `max-w-[34rem]` (544px) at `text-lg` (18px) → 544 / (0.44 × 18) = 544 / 7.92 ≈
  **68.7 chars**.
- Section intros / card bodies: `max-w-[31rem]` (496px) at base 16px → 496 / (0.44 × 16) = 496 /
  7.04 ≈ **70.5 chars**.
- Pull quote: also `max-w-[31rem]` at `text-lg` (18px) → 496 / 7.92 ≈ **62.6 chars** (slightly
  under 65, acceptable per the brief's "65자 미만은 정상" allowance).

No `ch` units used anywhere.

## 5. 브리프에 없던 것

- **Accent needs the opposite ink rule from the default purple.** The brief's worked example says
  white small text on the accent fill passes AA for `#6E56CF`; for this lighter emerald it's the
  reverse (white fails at 2.54:1, dark ink passes at ~7.7:1). Every filled-accent surface here uses
  `text-zinc-950`, documented above — not a default I could copy, had to compute it.
- **Reused the existing global `marquee` keyframe for the proof ledger ticker** (`globals.css`,
  already shared by other works) rather than defining a new one, to avoid touching a shared file
  while still getting a deterministic, CSS-only scroll loop with `motion-reduce:animate-none` and a
  `group-hover:[animation-play-state:paused]` pause-on-hover.
- **No hot-linked product photo.** Given this sandbox's outbound proxy has previously been observed
  blocking `images.unsplash.com` outright (documented in `vault/00-principles/questions-queue.md`),
  and per `design-principles.md`'s explicit allowance for "생성형 SVG/CSS 표현적으로," the product
  preview card uses a small generative line-art SVG of the cargo e-bike instead of a real photo —
  sidesteps both the hotlink-availability risk and the `next/image` requirement entirely (there is
  no raster image on the page to misuse).
- **Ghost figure number is `hidden` below `sm:`.** First pass placed the decorative "014" absolutely
  behind the §3 headline and it crowded the headline at 390px (not a hard-gate overflow — contained
  by the section's own `overflow-hidden` — but visually cramped). Rebuilt it as a flex sibling next
  to the heading, shown only at `sm:` and up, rather than fight absolute-position collision math on
  the narrowest column.

## 6. Copy-template avoidance

- Headline is **"The grade you set is the price the batch pays back"** — not "Set your X. Watch the
  Y verb."
- No "Buyers trust the X..." proof subhead; the hero subhead instead describes the mechanism
  ("Union runs every decommissioned CB-3 Cargo through the same four checks before it lists...").
- Footer has no tagline at all — two plain factual lines, brand + a data-illustration disclaimer,
  specifically to avoid any line that reads like a filled-in template.
- Value section is titled **"What moves when you move the stepper"**, not a "Three ___ ... listing"
  construction; its three cards are titled "Four checks, scored apart" / "Weighed against the
  batch, live" / "The number moves before you commit."
- Primary CTA: **"Grade your unit now"**. Secondary CTA: **"View the live batch ledger"**. Neither
  matches the banned "List your first item" / "Browse verified listings" pair.
- No `aria-expanded` + `aria-controls` + `useId` + rotating-chevron disclosure anywhere — the
  stepper's active step is shown via `aria-current="step"` plus a left-border/fill treatment, and
  clicking any step header jumps straight to it (no expand/collapse icon at all).
- No hero skeleton of "headline → device → 3 proof cards" in that bare order: the device
  (stepper+radar) lives inside the hero itself per the brief's structural rule, the product preview
  is a distinct rich card section (not a 3-card proof row), and the 3-card value section comes after
  it with its own live summary bar.
- Closing CTA's live number is a bordered stat block (label above, `text-4xl font-extrabold
  tabular-nums` value below) — not an inline `font-mono` `<span>` echoing a number.
- Social proof is a hover-pausable ticker of past clearance units (`Recently cleared from batch
  014`) plus one pull-quote with an editorial opening-quote glyph — not a logo row + testimonial
  grid.

## Self-verification done

- `npx eslint` on the whole route: 0 errors.
- `npx tsc --noEmit`: 0 errors attributable to this route.
- Playwright-measured `document.documentElement.scrollWidth` vs `clientWidth` at 390 / 1264 / 1280
  / 1920px: **0px overflow at every width**, including the two widths that failed before (390,
  1264).
- Tab-focus check on a stepper button: real painted outline confirmed (`outline-style: solid`,
  `outline-width: 2px`, `outline-color: rgb(52, 211, 153)`), not a no-op `outline-none` +
  `focus-visible:outline` pair.
- Single `<h1>` on the page; heading levels never skip (h1→h2→h3, h3 only nested under an h2, no
  h2→h4 jumps).
- Fixed exactly 3 rendered font weights across all components: `font-normal` (400), `font-semibold`
  (600), `font-extrabold` (800) — audited by grep, no `font-bold`/`font-medium`/`font-black` in the
  route. SVG-internal `<text>` labels on the radar chart are excluded per the brief's own carve-out.
- Grepped for `text-zinc-500`/`text-zinc-600` and `outline-none` across the route: none remain (an
  earlier pass used `text-zinc-500` for captions, which computes to ~4.07:1 against `#0B0B0F` —
  under the 4.5:1 AA floor for small text — and was replaced everywhere with `text-zinc-400`
  (~7.67:1), matching the repo's stated zinc-400 floor for dark secondary text).
- Dev server was started only for this verification and stopped again before finishing.
