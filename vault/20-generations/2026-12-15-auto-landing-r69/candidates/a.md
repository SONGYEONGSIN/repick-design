# r69/a — Switchback

## 개념

**Switchback** is a resale marketplace for technical outdoor gear. The vertical is split into four
category tabs — **Packs, Insulation, Shells, Sleep Systems** — each backed by three real,
named products (e.g. Osprey Exos Pro 55, Arc'teryx Beta AR, Western Mountaineering UltraLite,
Therm-a-Rest NeoAir XLite). The device is a `role="tablist"` segmented control (1-of-N, arrow-key
navigable, automatic activation) sitting inside the hero component itself. Switching a tab swaps
the entire three-card proof trio (different products, different match%/condition-grade/
verification/discount per card) **and** recomputes a `CategorySummary` (average AI match, average
condition score, average discount, total savings, verified-listing count) via one `useMemo` in
`LandingClient.tsx`. That single summary object is threaded as props into the value-split panels
and the closing-CTA manifest panel, so nothing downstream re-derives its own numbers and nothing
downstream can drift out of sync with the hero. A secondary "Best match / Lowest price" sort
toggle reorders the trio without touching the aggregate numbers, and a disclosure button per card
("Why this match") expands three AI-matching-reason tags plus the inspection note.

## Accent + contrast

Accent: **`#1D4ED8`** (a saturated royal blue), luminance 0.1067.

- vs white (`#FFFFFF`): **6.70:1** — passes AA for all text sizes, including small/body.
- vs dark ink (`#0B0B0F`, the canon's reference dark-ink value): **2.93:1** — large-text-only
  (≥24px/19px-bold), fails body-size AA against a dark background.

Because this candidate is **light theme**, the risk direction the canon's accent clause documents
(dark bg, needs a *lighter* tint for small text) doesn't apply here — I had to re-derive it for a
light background instead; see "브리프에 없던 것" below. Usage:

- **Fill backgrounds** (primary CTA button, selected tab): `#1D4ED8` fill with **white** text —
  white-on-accent is 6.70:1, clears AA at any size.
- **Small text / icons / borders / focus rings directly on the white or zinc-50 page**: the same
  `#1D4ED8`, unlit — 6.70:1 on white, 6.42:1 on zinc-50 (`#FAFAFA`), both clear AA for small text,
  so no separate lighter tint was needed (see brief-gap #1).
- No second accent hue — single blue throughout, near-monochrome otherwise (ink = zinc-900, muted
  = zinc-600 everywhere, computed at 7.73:1 on white and 7.03:1 on zinc-100 — used as one uniform
  "safe" muted tone instead of switching between zinc-500/600 by surface).

## Body-text container width

Constant per `design-principles.md` §Spacing: **0.44em** average glyph width for Pretendard
mixed-latin body text; chars-per-line = container-px ÷ (0.44 × font-size-px). `ch` units were not
used (documented 35% overcount risk).

- Primary body paragraphs (hero subhead, section intros, field-log quotes): `max-w-[30rem]`
  (480px) or `max-w-[33rem]` (528px) at `text-[17px]` (17px).
  - 480px → 480 ÷ (0.44×17) = 480 ÷ 7.48 ≈ **64.2 chars**
  - 528px → 528 ÷ 7.48 ≈ **70.6 chars** (the field-log quote column; closest to the ~70-char
    target the canon recommends as a safety margin under the 75-char hard cap)
- Value-panel body copy (`text-[15px]`) is not given an explicit `max-w` — it is naturally bounded
  by the `sm:grid-cols-3` card width inside `max-w-6xl` (≈ 360–370px at any viewport ≥ the 6xl cap),
  which works out to ≈ 368 ÷ (0.44×15) = 368 ÷ 6.6 ≈ **55.8 chars**, comfortably under the cap at
  every width I checked (390/1280/1440/1920).

All measured values are at or under ~71 chars — none exceed 75, and most sit well under it (the
single wide case targets ~70 deliberately, matching the canon's "aim near 70, don't hug 75"
guidance).

## 브리프에 없던 것

1. **What**: the accent usage-tier rule in `design-principles.md` is written against the *default
   dark theme* (`#0B0B0F` bg), where a dark background makes small accent text/icons need a
   lighter derived tint to clear AA. My assignment is light theme, which inverts which direction
   is risky.
   **Decided**: I re-derived the same three usage tiers (fill-bg, small-text/icon-on-page,
   border/focus-ring) directly against a white/zinc-50 page background instead of against
   `#0B0B0F`, and picked an accent dark/saturated enough (`#1D4ED8`, luminance ≤ 0.183) that the
   *same* hex clears AA in both the "white text on accent fill" role and the "accent text directly
   on the light page" role — no second lighter tint needed.
   **Why**: the two roles share one constraint algebraically once the background is light
   (`contrast(white, L) ≥ 4.5` and `contrast(L, white) ≥ 4.5` are the same inequality), so a single
   accent value satisfies both without the two-tint system the dark-theme clause describes.

2. **What**: no rule specifies how to represent product imagery when no verified, content-correct
   photo asset is available and the random-image-host ban (`no-random-image-host`,
   `page-brief-core.md` §3) rules out anything I can't guarantee the content of.
   **Decided**: I used a deterministic illustrated panel — a fixed `aspect-[4/3]` tinted container
   (`bg-blue-50`) with a centered `lucide-react` silhouette icon keyed to the product's
   `silhouette` field (`Backpack` / `Shirt` / `CloudRain` / `Moon`) — instead of remote photos.
   **Why**: this is explicitly sanctioned ("생성형 SVG/CSS") in `design-principles.md`
   §에셋·인터랙션, and it sidesteps the entire "broken remote image + overlaid badge becomes
   unreadable" failure class in one move, since inline SVG cannot fail to load. It also meant the
   badge-overlay rule (§Landing 구조 기본형 item 2) became moot by construction rather than by
   discipline — I still kept all four proof badges in a separate row below the panel rather than
   overlaid on it, to match the pattern even though the specific photo-load-failure risk it guards
   against doesn't apply to inline SVG.

3. **What**: the disclosure-control avoidance item (list item 7) asks for the accessible contract
   (`aria-expanded` + `aria-controls`) but a *different* shape/icon/interaction than
   `useId` + rotating `ChevronDown`.
   **Decided**: ids are built deterministically from `categoryKey` + `product.id`
   (`why-match-${categoryKey}-${product.id}`) instead of `useId`, and the trigger swaps a
   `Plus`/`Minus` icon pair via an opacity crossfade (`AnimatePresence mode="wait"`) instead of
   rotating a single chevron; the panel reveals via a height/opacity tween rather than a CSS
   grid-rows trick.
   **Why**: the string-built id is simpler than `useId` here because the key space (category ×
   product) is already unique and stable, and it keeps the id human-readable in the DOM for
   debugging; the plus/minus crossfade reads as "add detail / remove detail" rather than
   "point down / point up," which is a different (and arguably more literal) semantic for this
   specific control.

4. **What**: no rule pins how many scroll-reveal entrance states get an explicit no-JS/
   reduced-motion fallback mechanism, only that stuck `opacity:0` is banned.
   **Decided**: I added one shared `.sb-reveal` class plus a single `<noscript><style>` override
   (forcing `opacity:1!important;transform:none!important`) in `LandingClient.tsx`, combined with
   `useReducedMotion()` setting `initial={false}` (skipping the offset entirely) whenever reduced
   motion is requested.
   **Why**: framer-motion's `initial` prop is applied synchronously at render time (including
   SSR), so a visitor whose JS never executes would otherwise see the pre-reveal (invisible) state
   permanently; the `<noscript>` rule is the one mechanism that reliably wins in exactly that case
   without touching any shared/global file. I verified against the repo's own `capture-shots.mjs`
   (which does a scroll-through pass specifically to fire `whileInView` reveals before screenshotting)
   that this does not fight the judge pipeline's own capture method.

## 회피 목록 확인

**Macro-device list** — used category tabs (1-of-N exclusive `tablist`), which is the assigned
device and is not on the ban list. No slider, toggle-chain, node-graph, map, swipe-deck, wizard,
chat transcript, redline view, renormalization dial, set-builder, 2D plot, layer-stack, histogram,
drag-reorder, multi-toggle gate, free-text search, trust-blend slider, stepper+radar, dual-range
histogram, compare-tray, or timeline scrub appears anywhere on the page.

**Copy/template list** — checked each item against the actual copy in `LandingClient.tsx`:

1. Headline is "Gear doesn't lose what made it good. It just changes hands." — not a "Set your X.
   Watch the Y verb." construction.
2. No "Buyers trust the X..." sentence anywhere; the proof-adjacent subhead is "Every number below
   moves when the category does — because the shelf behind it changes too."
3. Footer is two independent original sentences ("Built for people who already know what
   broken-in means." / "A design concept — no real inventory changes hands here."), not a
   mad-lib-shaped tagline.
4. No "Three ___ ... listing" heading; the value-split heading is "What the {label} shelf is
   actually measuring," a full sentence, and I deliberately dropped a draft that opened with
   "Three numbers move..." specifically to avoid the counted-noun cadence.
5. Primary CTA reads "Open the {label} shelf," not "List your first item."
6. Secondary CTA reads "See the grading rubric," not "Browse verified listings."
7. Disclosure built with a different id strategy and a Plus/Minus crossfade instead of
   `useId` + rotating `ChevronDown` (detail in 브리프에 없던 것 #3).
8. Hero is an asymmetric two-column grid (left: eyebrow/h1/subhead/tabs/sort-toggle/fig-caption;
   right: a 3-card trio with the middle card offset `sm:translate-y-6` for an editorial, non-grid
   baseline) rather than a stacked "headline → device → row of 3" skeleton with no structural
   choice of its own.
9. Closing-CTA live value is a `<dl>` "manifest" panel (four labeled stat blocks, `font-extrabold`
   ink-colored `tabular-nums`, `--font-sans`) — not a `font-mono` inline `<span>` echoing one number
   in a sentence.
10. Social proof is a single-column numbered ledger ("Notes from the last four pickups," 01–04,
    divider-separated rows with index/quote/name/location/verified-chip/category-tag) — not a logo
    row or a testimonial card grid.

## 접근성 / 완성도 확인

- Exactly 3 rendered font weights: 400 (implicit body/default), 600 (`font-semibold` — labels,
  tab text, card titles, dt labels), 800 (`font-extrabold` — h1/h2, brand wordmark, big numerals).
  No `font-bold`/`font-medium` anywhere; no raw `<strong>`/`<b>`.
- Display face: `--font-display-grotesk` only, applied via inline `style` to h1/h2/brand
  wordmark/big value-panel numerals — never to body copy, badges, or captions.
- Proof badges (match%/condition-grade/verification/discount) are inside the hero component
  itself (same `ProductCard`, same hero `<section>`), not a separate section.
- Mobile 390px: the 4 badges per card render as one `flex flex-wrap` row (wraps naturally, not a
  hardcoded 2-row split) — verified in a live render (see below).
- No raw `<img>` / no remote images at all for product art (inline lucide SVG + CSS instead), so
  the broken-image/overlay-badge failure mode cannot occur by construction.
- `node_modules/next/dist/docs/01-app/AGENTS.md` breaking-changes notice: read
  `01-getting-started/05-server-and-client-components.md` and
  `01-getting-started/14-metadata-and-og-images.md` before writing — this route has no dynamic
  segments, so the `params: Promise<...>` pattern documented there doesn't apply; `page.tsx` is a
  plain synchronous default export with a static `metadata` export, matching the doc's static
  pattern.

## Self-verification performed

- `node scripts/dash-static-check.mjs` (via direct import) on all 4 files: **0 violations** each.
- `npx eslint` scoped to the route: clean.
- `npx tsc --noEmit`: no errors in this route (pre-existing unrelated error in
  `dash-evolve/r71/c` only).
- Ran `next dev -p 3100`, fetched the route (200, no server error), and used Playwright to:
  - confirm zero horizontal overflow at 1440px and 390px,
  - scroll-through the full page (mirroring `capture-shots.mjs`'s own scroll pass) and screenshot
    it — all sections (value split, field log, closing CTA) render correctly once scrolled into
    view,
  - click a category tab (Packs → Shells) and confirm the value-panel numbers update live and
    match the hand-computed aggregate (Shells avgMatch 84% — matches `(92+83+76)/3 = 83.67 → 84`),
  - click the hero's "Why this match" disclosure and confirm it expands/relabels,
  - confirm the Packs closing-CTA manifest (52 / 88% / 37% / $431) matches the hand-computed
    aggregate from `data.ts`.
  Stopped the dev server afterward (it was one I started for this check).

## Files

- `app/src/app/landing-evolve/r69/a/page.tsx` — server component, metadata, renders `LandingClient`.
- `app/src/app/landing-evolve/r69/a/data.ts` — category/product data + pure aggregate math
  (`computeCategorySummary`, `discountPct`, `sortProducts`).
- `app/src/app/landing-evolve/r69/a/LandingClient.tsx` — client component: tab/sort state, the one
  `useMemo` that computes the live summary, hero/value-split/field-log/closing-CTA sections,
  scroll-reveal wrapper, skip link, `<noscript>` reveal fallback.
- `app/src/app/landing-evolve/r69/a/ProductCard.tsx` — client component: per-product proof card,
  badge row, disclosure control.
