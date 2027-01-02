# Candidate a — "Compare before you commit"

A comparison-matrix landing page for repick's resale marketplace: the visitor picks 2–4 real
camera listings from a fixed pool of six via chips inside the hero, and a live spec/diff table
(price, AI match %, condition grade, seller verification, discount, shipping) adds or drops a
column in real time, with a per-row "best value" marker that recomputes for whatever subset is
selected — the same derived "top match" then reappears, still live, in the value section and in
the closing CTA's headline.

## 브리프에 없던 것

1. **Accent hex + computed contrast.** Decided on `#0F766E` (teal-700 territory). Computed by
   hand with the real WCAG relative-luminance formula: `contrast(#0F766E, #FFFFFF) = 5.47:1`.
   That single value already clears every threshold the brief lists (≥3:1 large fill, ≥4.5:1
   small text/icons on white) without needing a separate lighter/darker variant, so I used one
   hex everywhere except where dark ink sits directly on the accent fill. There I computed
   `contrast(#18181B on #0F766E) = 3.24:1` — clears the 3:1 large-text/UI threshold but not full
   4.5:1 body AA, so dark ink on an accent fill never carries small text on this page; any text on
   an accent-filled surface (CTA buttons, selected chips, "Best" pill, selected filter pill) is
   white, where `contrast(white, #0F766E) = 5.47:1` holds. Also checked `zinc-500 (#71717A)` vs
   white = `4.83:1` (used as the muted-text floor on white/zinc-50 surfaces per the brief's
   "near-white" rule) and `zinc-400 (#A1A1AA)` vs white = `2.56:1` (fails the 3:1 non-text floor,
   so I replaced an initially-planned zinc-400 icon stroke with zinc-500 on the "Unverified"
   shield icon in the comparison table).

2. **Container widths for the 65–75-char line-length rule, computed from the 0.44em constant.**
   Hero subhead: `max-w-[30rem]` (480px) at 15px body → `480 / (0.44×15) = 480/6.6 ≈ 72.7` chars.
   Closing-CTA paragraph: `max-w-[29rem]` (464px) at 15px → `464/6.6 ≈ 70.3` chars. Both land in
   the 65–75 band, near 70 as instructed. Card/testimonial copy (product-preview blurbs, value
   pillars, testimonial quotes) is short-form caption text constrained by a 3-up grid column
   (~300–340px), not a flowing paragraph — I didn't force those to the 65–75 band since the
   brief's line-length rule reads as aimed at body paragraphs, and stretching short captions to
   70 characters would mean padding them with filler.

3. **The six listings and their attributes, and the three product-preview "AI match reasons."**
   Fixture camera-gear listings (Leica Q2, Fujifilm X100V, Sony A7 III, Canon EOS R6, Fujifilm
   X-T4, Sony A6400) with hand-picked price/retail/match/grade/verified/shipping values chosen so
   every row's "best value" marker lands on a different item across different selections (no row
   always has the same winner regardless of who's selected) — this was deliberate, to make the
   recomputation visibly meaningful rather than static-looking. Match-reason strings per featured
   listing are invented but written to each listing's actual specs (viewfinder type, IBIS,
   shutter count, seller tenure) rather than generic phrasing.

4. **Default selection.** Defaulted to `["leica-q2", "fuji-xt4"]` — two items where the highest
   AI match (Leica Q2, 96%) is NOT the cheapest, so the hero's "Right now: X leads" line and the
   closing CTA visibly demonstrate that match-ranking isn't just restating price order.

5. **Mobile device shape: horizontally-scrolling real `<table>` instead of brief-suggested
   stacked cards.** The brief explicitly leaves this choice open ("your call, just keep it inside
   the Hero and keep proof visible without scrolling"). I chose a scrollable table with a sticky
   label column over stacking 2–4 full attribute cards vertically, because stacking would consume
   far more hero vertical budget on a 390px screen (each stacked card needs ~6 rows of its own),
   risking the proof-above-the-fold requirement. A horizontal strip keeps total hero height to
   roughly header + headline + subhead + CTA + chip row + one compact table block, independent of
   how many columns (2–4) are selected — selecting more items adds table *width*, not height.

6. **Shipping row made mobile-collapsible, price/match/grade/verified/discount always visible.**
   The brief names match%, grade, verified and discount explicitly as the four proof badges that
   must stay visible without scrolling; shipping is my own sixth attribute, so I let it hide
   behind a small "Show shipping too" toggle to protect the hero-fold budget without dropping any
   brief-mandated badge.

7. **Typography base face.** The brief's generic Typography section says "Headings/Body: Inter,"
   but this repo's actual, enforced convention (`AGENTS.md`'s instruction to read Next's own docs
   plus the `globals.css` comments and the Repo Conventions section banning `next/font` imports)
   is that `--font-sans` is Pretendard everywhere, with exactly three whitelisted display vars for
   large Latin headline text. I treated the repo convention as authoritative over the brief's
   generic "Inter" mention (no Inter font exists in this repo's token set) and used the default
   `--font-sans` (Pretendard) for everything except the hero `<h1>` and the closing-CTA `<h2>`,
   both set via `style={{ fontFamily: "var(--font-display-grotesk)" }}` per the known-trap warning
   about Tailwind's bracket syntax compiling to `font-weight` instead of `font-family`.

8. **Forced light theme regardless of OS color scheme.** `globals.css`'s `--background`/
   `--foreground` tokens flip under `prefers-color-scheme: dark`. Since this candidate's
   assignment is light-only, I avoided those variables entirely and used literal Tailwind
   `white`/`zinc-*` utilities throughout, so a visitor with a dark-mode OS still sees the intended
   light canvas rather than an unintended, uncomputed dark variant.

9. **Three rendered weights, mapped explicitly.** 400 (default/body, numbers, quotes), 500
   (`font-medium` — eyebrows, captions, chip/toggle labels, `dt` terms), 700 (`font-bold` —
   headings, CTA labels, prices/stats, the "Best" marker). No `font-semibold`/`font-extrabold`/
   `font-light` anywhere in the route; verified by grepping the five component files.
