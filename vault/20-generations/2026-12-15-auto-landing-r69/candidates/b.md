# Candidate b — verified outdoor gear, buy-new vs. buy-it-here bridge

## 1. Concept

A single route (`landing-evolve/r69/b`) for repick's **verified outdoor gear** vertical, anchored
on three named products: the Arc'teryx Beta AR Jacket, the Osprey Atmos AG 65 pack, and the Salomon
Speedcross 6 trail shoe. The input axis is a binary **"Buy new" / "Buy it here" switch** (`role="switch"`,
not a slider or multi-select). Flipping it drives a **per-item bridge-bar**: each product gets a
horizontal track scaled to its new-retail price, with an accent-filled bar that animates its width
between the new-price position and the resale-price position. The shrunken gap is labelled live
("−$335 back today") only when resale is active. Those same per-item prices roll up into a single
`DerivedTotals` object (`computeTotals(isResale)` in `data.ts`) — total price now, total dollars
saved, and kg CO2e of avoided production — computed once in the shared client wrapper
(`landing-client.tsx`) via `useMemo` and threaded as props into both the `ValueSplit` section (three
live pillars with editorial "ghost" numerals) and the `ClosingCTA` (whose heading number is the same
live `totalSaved` value, not a frozen string). A page-level `aria-live="polite"` region also
announces the new totals in words whenever the switch flips.

## 2. Accent + contrast

Theme: light (bg `#FFFFFF`, ink `#0E1412`). Accent: teal `#0C7C72`, tint `#6EC9BE`.

- `#0C7C72` vs white `#FFFFFF`: **5.08:1** → clears body-text AA directly (unlike the dark-theme
  default accent, which only hits 3.73:1). Used directly for small text, icons, borders and fills on
  the white/pale surfaces.
- `#0C7C72` vs ink `#0E1412`: **3.67:1** → large-text/UI floor only. On the dark closing-CTA band,
  `#0C7C72` is reserved for the fill/border/large-text roles (the CTA button background), never for
  small text directly on that background.
- `#6EC9BE` (tint) vs ink `#0E1412`: **9.54:1** → the token actually used for small text/icons/the
  eyebrow label sitting directly on the dark closing-CTA band.
- White text **on** the `#0C7C72` fill: **5.08:1** → every filled accent surface (the CTA button)
  uses white text, never dark ink (ink-on-accent is only 3.67:1, large-text-only).
- Ghost/decorative numerals in `ValueSplit`: solid `zinc-600`/`zinc-500`-family — the large aria-hidden
  numeral specifically uses `zinc-500`, **4.83:1 vs white**, clearing the 3:1 large-text floor with
  margin even though it is `aria-hidden`.
- Muted body text: `zinc-600` (not `zinc-500`) — **10.72:1 vs white**, **9.96:1** vs the `#F3F6F5`
  "muted-tone" surface used in the verification section — both exceed their respective floors.

Full arithmetic (sRGB → linear → WCAG luminance, channel-by-channel) is written out as code comments
in `tokens.ts`.

## 3. Body-width / character math

Constant used throughout: **0.44em** average glyph advance (not CSS `ch`, which over-estimates on
Pretendard by ~35%). Formula: chars-per-line = container-px ÷ (0.44 × font-size-px).

- Hero subhead, 16px, `max-w-[460px]` → 460 ÷ 7.04 = **65.3 chars** (under the 75 ceiling).
- ValueSplit intro line, 15px, `max-w-[460px]` → 460 ÷ 6.6 = **69.7 chars** (near the ~70 target).
- ValueSplit pillar context, 13px, no explicit max-w — narrowed by the 3-column grid itself
  (~300–320px desktop) → ≈56 chars; narrow by layout, not a risk.
- Verification pull-quote, 24–30px responsive, `max-w-[460px]` → 34.8–43.6 chars at either size.
- Closing-CTA subhead, 16px, `max-w-[480px]` → 480 ÷ 7.04 = **68.2 chars**.
- Footer line, 12px, `max-w-[370px]` → 370 ÷ 5.28 = **70.1 chars**.

All under the 75-char ceiling; full reasoning lives in `tokens.ts`.

## 4. 브리프에 없던 것

1. **What**: the closing-CTA number's typographic treatment (display face, block-level `<h2>`
   numeral, not an inline `font-mono` span).
   **Decision**: render it as `--font-display-wide` at `text-4xl`/`text-5xl`, inside the section's
   own `<h2>`, with the sentence wrapping around it rather than a small inline mono echo.
   **Why**: the catalog's #1 most-reproduced closing-CTA pattern is exactly the font-mono inline
   span; using the display face at heading scale is both a genuinely different typographic register
   and reuses the one allowed display face consistently with the hero/section headings, instead of
   introducing a second (mono) face for just that one number.

2. **What**: `react-hooks/set-state-in-effect` and the newer `react-hooks/refs` lint rules firing on
   the first draft of `AnimatedNumber`'s reduced-motion snap path.
   **Decision**: moved the "snap immediately" behavior out of the Effect entirely into a
   render-phase `if (reducedMotion && value !== snappedValue) { setSnappedValue(value); setDisplay(value); }`
   block (React's documented "adjust state during rendering" recipe), and moved the only ref write
   (`animatedFrom.current = ...`) so it happens exclusively inside the Effect, never during render.
   **Why**: the brief doesn't mention these specific lint rules, but they are enforced by this repo's
   ESLint config (confirmed by running `npx eslint` against the route before finishing) and the fix
   changes the hook's internal control flow, not just styling, so it's worth recording as a real
   decision rather than a cosmetic one.

3. **What**: whether the three product photos are thematically "correct" for their invented brand
   names.
   **Decision**: reused three `images.unsplash.com/photo-<id>` IDs already load-bearing elsewhere in
   this catalog (`1551028719-00167b16eac5` — repeatedly described as a jacket laid flat;
   `1553062407-98eeb64c6a62` — repeatedly described as a backpack; `1549298916-b41d501d3772` —
   repeatedly described as a low-top shoe), and wrote each `alt` to truthfully describe what the
   photo actually shows (a generic shell jacket / backpack / pair of shoes) rather than overclaiming
   the specific brand in the alt text.
   **Why**: no browsing tool was available to verify a brand-matched photo from scratch, and reusing
   IDs this catalog has already rendered successfully (rather than guessing a new one) avoids a
   broken-image risk at the hard gate while keeping the alt text honest about the image's real
   content — the brand/model name lives in the visible caption text, not in the alt string.

4. **What**: whether the toggle group's two labels needed their own `aria-live` announcement on top
   of the page-level one.
   **Decision**: added a single `aria-live="polite"` sr-only region at the page root
   (`landing-client.tsx`) that announces the new totals in a full sentence on every flip, instead of
   per-row or per-pillar live regions.
   **Why**: the switch's own `aria-checked` state change already tells an AT user which mode is
   active; a single page-level summary avoids redundant, noisy per-element announcements while still
   surfacing the live recomputation in words, not just visually.

## 5. Avoidance-list confirmation

**Macro-device**: the input is a plain two-state `role="switch"` (no slider, no multi-select, no
drag-reorder, no free-text, no category tabs — a sibling candidate this round owns tabs). The output
it drives — a per-item track-and-fill bridge bar scaled to each product's own new price, with a live
dollar-gap label — is not a histogram (it's two overlaid categorical bars per row, not a
distribution), not a dual-range slider, not a node-graph, not a 2D coordinate plot, and not a
timeline scrub. It is a new combination for this catalog.

**Copy/template**: headline is "Flip it. The price moves — the gear doesn't." (not "Set your X.
Watch the Y verb."). Subhead explains the grading claim without "Buyers trust the X..." phrasing.
Footer is a plain factual sentence about who assigns grades, not a tagline mad-lib. The ValueSplit
heading is "One switch, three live numbers." — not the "Three ___ ... listing" template. CTA text is
"Open today's graded picks" (not "List your first item" / "Browse verified listings"). No disclosure
button exists anywhere on the page (no `aria-expanded` + `aria-controls` + `useId` + rotating
Chevron combo). The hero is headline + subhead + toggle + single CTA on the left, and a *connected
ledger* (dashed rail joining three bridge-bars) on the right — not a generic row of three cards. The
closing CTA's live number is a display-face `<h2>` numeral, not an inline `font-mono` span. Social
proof is a two-column editorial pull-quote + verification ledger, not a logo row or repeated
testimonial-card grid.

## Files

- `app/src/app/landing-evolve/r69/b/page.tsx`
- `app/src/app/landing-evolve/r69/b/landing-client.tsx`
- `app/src/app/landing-evolve/r69/b/hero.tsx`
- `app/src/app/landing-evolve/r69/b/buy-toggle.tsx`
- `app/src/app/landing-evolve/r69/b/bridge-row.tsx`
- `app/src/app/landing-evolve/r69/b/value-split.tsx`
- `app/src/app/landing-evolve/r69/b/verification-feed.tsx`
- `app/src/app/landing-evolve/r69/b/closing-cta.tsx`
- `app/src/app/landing-evolve/r69/b/animated-number.tsx`
- `app/src/app/landing-evolve/r69/b/data.ts`
- `app/src/app/landing-evolve/r69/b/format.ts`
- `app/src/app/landing-evolve/r69/b/tokens.ts`

Self-verified in this session: `npx tsc --noEmit` and `npx eslint` scoped to this route both pass
clean; `npx next dev -p 3100` served `/landing-evolve/r69/b` with HTTP 200, the rendered HTML
contains the expected headline/CTA text with correctly-encoded apostrophes (no literal `&apos;`
leaking into the DOM), and images route through `_next/image`. Dev server was stopped afterward.
