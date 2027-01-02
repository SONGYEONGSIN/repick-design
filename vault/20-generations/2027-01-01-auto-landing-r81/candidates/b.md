# Candidate b — "repick — The Valuation Memo": an AI inspection memo that rewrites itself, line by line, as you flag wear

Three independent wear selectors (Optics & sensor / Shutter & body / Included kit), each a three-way segmented control, drive a single lifted `InspectionState` object. Every number on the page (grade, list price, discount vs. retail, buyer-match %) and every sentence of generated memo text (one template fragment per category per wear level, plus a reassembled closing verdict paragraph) is a pure function of that one object — no dialogue, no turn-taking, no free text, and nothing struck through as an edit. This is structurally distinct from the catalog's conversational (chat-intake) and redline/track-changes precedents: it reads as a standing document (an AI inspection memo/valuation report) whose line items and conclusion swap in whole sentences wholesale, the assigned "document/report-style textual output" direction.

## Things not specified in the brief

1. **Item/category to value.** Brief said "secondhand marketplace," not which item. Decided: a Canon EOS R6 Mark II + RF 24-105mm camera kit, framed as an "inspection memo." Why: camera gear gives three naturally distinct, specific wear axes (optics, shutter/body, included kit) that map cleanly to a 3-way value split and read as a real inspection vocabulary, and it's a different product category from the bike-resale sibling already in this round's `r80/b`.

2. **Accent hue.** Brief's base #6E56CF is free to swap; catalog counts flagged amber/teal as most-saturated (avoid) and orange/violet/lime/green as under-used. Picked **lime `#84CC16`** (catalog count 2, least-used along with green, and green was just used by the sibling r80/b candidate, so lime keeps hue diversity up). Contrast computed from first principles (WCAG relative luminance):
   - L(#84CC16) = 0.4813, L(#0B0B0F) = 0.00345.
   - **Accent on page bg** (small text/icons directly on `#0B0B0F`): (0.4813+0.05)/(0.00345+0.05) = **9.94:1** — clears AA at every size, so unlike the brief's default-hue example, no brighter tint is needed anywhere for small accent-colored labels/icons sitting on the dark background.
   - **Dark ink (`#0B0B0F`) on accent fill**: same luminance pair, same ratio = **9.94:1** — passes AA at every size. Used as `ACCENT_INK` for all filled-accent surfaces (match-score badge fill, selected segmented-control pill, selected tab, primary CTA buttons).
   - **White on accent fill**: (1+0.05)/(0.4813+0.05) = **1.98:1** — fails AA outright. Lime is a *light*, high-luminance hue (unlike the brief's default violet), so the failure direction is reversed from the brief's worked example: here it's white that fails and dark ink that passes, not the other way round. Never used white text on the accent fill anywhere in this candidate.
   - Reused the repo's existing `MUTED #A1A1AA` floor; confirmed ≈7.2–7.7:1 against both `#0B0B0F` and the slightly lighter `#141419` panel (hand-computed), comfortably over AA.

3. **Display typeface.** Brief allowed wide/mono/grotesk, sibling leaning grotesk/wide. Picked **`--font-display-mono`** (JetBrains Mono Display) for all `h1`/`h2` headline text — deliberately thematic: a monospaced display face reads like a printed audit/inspection report header, reinforcing the "memo" concept. Body and the memo's line-item `h3`s stay on `--font-sans`.

4. **Body line-length math** (formula: chars = width-px ÷ (0.44 × font-size-px), never `ch`):
   - Hero sub paragraph: 520px @ 17px → 520/(0.44×17) = 520/7.48 ≈ **69.5 chars**.
   - Memo section intro paragraph: 480px @ 16px → 480/7.04 ≈ **68.2 chars**.
   - Memo line-item generated sentence: capped at 440px @ 14px → 440/6.16 ≈ **71.4 chars** (this one needed an explicit cap added mid-build — the line-item flex column would otherwise have stretched to the full ~930px card width at desktop, which would have put ~151 chars on a line; added `max-w-[440px]` to fix it).
   - Memo verdict paragraph: 480px @ 15px → 480/6.6 ≈ **72.7 chars**.
   - Closing CTA paragraph: 480px @ 16px → same as above, 68.2 chars.
   - Testimonial card blockquote: card content column ≈ ((1180−80)/3)−48 ≈ 318px @ 15px → 318/6.6 ≈ 48 chars (well under the cap — short captions are fine per the brief, only the ceiling is a failure).
   All computed against the verified 0.44em constant, not `ch` units.

5. **The manipulation mechanism's exact shape.** Brief mandated "document/report-style" output but left the concrete widget open. Decided on three independent 3-way segmented controls (not a slider, not a toggle list) feeding one shared `InspectionState`, rendered twice — compact in the hero, full-size (with the generated sentence + deduction) in the memo section — both wired to the *same* lifted state in `Client.tsx` so either copy updates the other and the closing CTA. Chose segmented buttons over a slider because "wear level" is categorical (three discrete, named states: Pristine / Light wear / Visible wear), not a continuous scalar, and a continuous slider would have been closer to the explicitly-banned "raw slider values" and "price-cap slider" archetypes.

6. **Product-preview interaction.** Brief requires rich listing cards but didn't mandate an interaction there. Added a two-lane tab switcher (Cameras / Audio gear) so the product-preview section itself satisfies one of the "≥4 distinct interactions" (the others: hero's wear controls, scroll-triggered Reveal, and the memo's own wear controls / re-rendering document).

## Focus-ring audit

Every interactive element in this candidate uses the shared `FOCUS` constant from `tokens.ts`:
```
export const FOCUS =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#84CC16]";
```
Explicit `outline-*` utilities only — never `outline-none`, never bare `ring`/`ring-offset`. Audited every component that imports `FOCUS`:
- `Header.tsx` — logo link, 3 nav links, "List an item" CTA (5 elements).
- `Hero.tsx` — "Read the full memo" CTA anchor.
- `SegmentedControl.tsx` — all 3 wear-option buttons per instance (shared by both the hero's compact row and the memo's full row, scoped separately via the new `scope` prop to avoid duplicate-id collisions between the two simultaneous instances of each category's control).
- `ProductPreview.tsx` — both lane-tab buttons.
- `ClosingCTA.tsx` — "List at $…" CTA anchor.
Grep-verified: no `outline-none`, no `ring-2`/`ring-offset` anywhere in the folder. `aria-describedby` (not `aria-label`) is used on the segmented-control buttons so the accessible name stays the visible option text — no label/visible-text mismatch risk.

Other self-checks performed: single `h1` (Hero only) with no heading-level skips (h2 sections → h3 memo line items); no `role` placed on any `<ul>`/`<ol>`; `tabular-nums` applied to every rendered price/percent/grade figure; all `next/image` uses with fixed `alt`, reserved `aspect-[4/3]` + background-color containers, badges always in a row below the photo (never overlaid); no `Math.random`/`Date.now`/`new Date` anywhere (grep-confirmed); exactly 3 rendered font weights (400 default body, `font-semibold` 600, `font-bold` 700 — grep-confirmed no `font-medium`/`font-extrabold` anywhere); `Reveal.tsx` and `useMotionSafe.ts` mount-gate every `whileInView` animation via `useSyncExternalStore`-based `useMounted()` + real `prefers-reduced-motion` media-query subscription, so SSR/no-JS always ships fully-visible markup, audited across every section that imports `Reveal` (ProductPreview, ValueSection, SocialProof, ClosingCTA — 4 call sites, all consistent).
