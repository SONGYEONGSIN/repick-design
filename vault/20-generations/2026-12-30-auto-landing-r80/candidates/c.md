# Candidate c — Verification Grid

A 6-card "verification scratch-off" grid sits inside the Hero itself: six real secondhand listings
render obscured (frosted scrim + lock icon + "Tap to verify"), and a visitor can reveal any of
them, in any order, any number of times. Each reveal is cumulative — every previously-revealed
card stays revealed as more are opened, so this is a multi-select accumulator, not a
single-current-item swap. A persistent aggregate panel above the grid reads a live `N of 6
verified`, an average grade across only the revealed cards, and a total potential payout summed
across only the revealed cards — all three numbers are `useMemo`-derived from the one `Set<string>`
of revealed ids and the fixed six-item data array (`buildAggregate` in `data.ts`), never a
separately-tracked counter. A single `echoSentence()` function builds one sentence from that same
aggregate and is reused, verbatim, in the Value section and the Closing CTA, so the numbers that
reach the bottom of the page are provably the same numbers the grid produced — including the
0-revealed case, which gets its own branch in both the aggregate (`averageGrade: null`, no
division) and the sentence builder (no "$0 potential payout" implying an empty set is worth
something).

Each card's photo is a deterministic SVG/CSS stand-in (a colored icon panel split into "Before"
— with a fixed set of scuff-mark line strokes — and "After" — clean), not a remote photo, so there
is no `no-random-image-host` risk and no load-failure/alt-text collision risk. The image area and
the info strip below it each reserve a fixed footprint in both states (aspect-[4/3] + a 212px-tall
info strip), so revealing a card changes only what is drawn inside those boxes, never their size.
Every card is a real `<button>` (never a div) in both states, and it never unmounts/remounts
between obscured and revealed, so a keyboard user never loses focus when they reveal one with
Enter/Space.

Theme is forced dark (`#0B0B0F`), accent is a hand-chosen blue (`#2A5FD9`, not a Tailwind blue
token), and exactly three font weights render throughout (400/600/800), with `--font-display-wide`
reserved for the two Latin headlines.

## 브리프에 없던 것

① **Accent hex and its contrast math.** I chose `#2A5FD9` (not a stock Tailwind blue) and had to
calculate, not guess, where it clears which floor. Method from design-principles.md §Color Tokens,
applied to my own hex instead of the default `#6E56CF`:
- `#2A5FD9` on bg `#0B0B0F` → **3.50:1** (clears the 3:1 floor for large text / fills / borders,
  with real headroom — not a "just barely" pass)
- `#2A5FD9` on card surface `#15151B` → **3.21:1** (still clears 3:1)
- `#FFFFFF` on `#2A5FD9` fill → **5.62:1** (small/body text on accent fill clears AA 4.5:1 with
  margin)
- `#0B0B0F` on `#2A5FD9` fill → **3.50:1** (dark ink on fill clears only the large-text floor —
  used only for large/bold text or non-text elements on fill, never body-size, per the same rule
  that applies to the default `#6E56CF`)
- Derived bright tint `#8FB7FF` on bg → **9.72:1** — this is what every small text, icon, and
  focus ring actually uses; base `#2A5FD9` is never used as a text color anywhere in the route
  (verified by grep: every `ACCENT` reference is a `backgroundColor` or `border`, never a text
  `color`).
All figures computed with the standard WCAG relative-luminance formula (script in scratchpad, not
eyeballed) — see `tokens.ts`'s header comment for the same numbers inline with the code that
depends on them.

② **Container widths for the 65–75 char line-length cap.** Using the repo's documented constant
(Pretendard mixed-body average advance = `0.44em`), I picked three containers instead of one and
had to catch my own first draft, which got this wrong in two places:
- `PROSE_LG` = `550px` at `text-lg` (18px): `550 / (0.44 × 18) ≈ 69.4` chars.
- `PROSE_MD` = `500px` at `text-base` (16px): `500 / (0.44 × 16) ≈ 71.0` chars.
- `PROSE_FOOTER` = `370px` at `text-xs` (12px): `370 / (0.44 × 12) ≈ 70.1` chars.
- First bug caught: I initially reused `PROSE_MD` (500px) on `text-sm` (14px) value-section body
  copy, which would be `500 / (0.44 × 14) ≈ 81.2` chars — over the cap. I removed the width class
  there once I confirmed the real constraint is the 3-column grid cell (~345px at that breakpoint,
  ~56 chars), which is narrower than 500px anyway and was the actual governing width the whole
  time; the class was inert, not wrong, but misleading, so I dropped it.
- Second bug caught: the footer disclaimer had no width cap at all and was sitting inside a
  `max-w-[1400px]` container — at a wide viewport that's `1400 / (0.44 × 12) ≈ 265` chars, wildly
  over. Added the dedicated `PROSE_FOOTER` (370px) constant for that one `text-xs` paragraph.
- Third check: the Hero subhead's actual column is `lg:col-span-5` of a 12-col/`gap-10` grid
  inside `max-w-[1400px]` — at the widest point that column is ~560px, which is *wider* than
  `PROSE_LG`'s 550px, so the cap genuinely binds there (not redundant) and keeps it at 69.4 chars
  instead of ~70.7.

③ **The 6-card grid's column breakpoints had to be tuned against the card content, not just the
viewport.** My first pass used `grid-cols-2 sm:grid-cols-3`, which put each card at ~145px wide at
mobile (390px) and, worse, at ~145px wide again right at the `lg` boundary (1024px) where the Hero
simultaneously splits into its 5/12 + 7/12 asymmetric columns — both too narrow to fit the
grade-badge + "Authenticated" row without wrapping. I recomputed the actual available width at
each breakpoint by hand (section padding → panel padding → grid gaps → card padding) instead of
guessing, and landed on `grid-cols-1 sm:grid-cols-2 xl:grid-cols-3` plus moving the payout onto
its own line (so the tightest row only needs ~148px, not ~184px). The narrowest case across every
breakpoint is now ~162px of content width at the `xl` boundary, which clears the ~148px requirement
with margin. I also sized the info strip's fixed height (212px) off the worst-case wrapped
authentication-note length at that same narrowest width, not off whatever the default content
happened to render at.

④ **Dedup check against the closest prior precedent** — I read `landing-evolve/r75/a` in full
before writing any code, as the brief asked. `r75/a` ("Proof Sheet") is a single-current-selection
device: one `selectedId` state swaps which of five fixed sample photos is shown, and a second,
independent `openRow` state is an accordion over that one selected item's deduction list — picking
a different sample photo replaces the result panel's contents rather than adding to an accumulating
set. My device's state is a `Set<string>` that only grows, every previously-revealed card keeps
rendering its revealed content simultaneously, and the headline mechanic is two aggregate functions
(mean of grade points, sum of payouts) over that growing set, not a single item's own numbers. I
also checked `r74/a` (a single-product multi-toggle defect tagger — toggles accumulate against *one*
item's price, not across six separate listings) and `r64/a` / `r59/c` (abstract multi-select
checklists/categories accumulating into a single trust score, no per-item photo cards). None of the
three share my combination of (a) a 6-up photo-card grid, (b) cumulative multi-reveal across
distinct listings, and (c) two different derived aggregates (an average and a sum) rather than one
score — so I'm confident the distinction holds, stated honestly rather than assumed.

⑤ **Why the progress bar animates `transform: scaleX()` instead of `width`.** My first draft used
`transition-[width]` on the aggregate panel's progress fill, which violates the motion catalog's
transform/opacity-only rule (width is a layout property, not compositor-only). Caught on review and
rewritten to a `scaleX()` transform with `transform-origin: left` on a full-width element inside an
`overflow-hidden` track — visually identical, but the animated property is now `transform` alone.
I also tightened the card reveal's own crossfade from 300ms to 200ms to sit inside the brief's
"<250ms-ish for the reveal itself" guidance (the slower 450ms scroll-entrance animations elsewhere
on the page are a different motion-catalog row — Scroll Reveal, not the reveal-itself — and keep
their own 400–600ms budget).
