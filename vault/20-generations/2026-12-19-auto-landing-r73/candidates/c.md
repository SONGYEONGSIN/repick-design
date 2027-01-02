# Candidate c — self-report

## 1. One-line concept

A five-listing checkbox fieldset drives which columns appear in a fixed-layout spec table (price,
range, battery, condition grade, seller verification, AI match score) for graded e-bikes, and a
"best value" bar chart at the bottom recomputes from the exact same checked set — then the
closing CTA states that same winner, discount, and score as a literal sentence, not a static one.

## 2. Accent hue + contrast math

Assigned hue family: sky. Picked `#026DA8` as the fill/border/large-text accent and derived
`#38BDF8` as the brighter small-text/icon/focus-ring tint — two different hexes for two different
jobs, per the brief's own default-hue pattern. Computed by hand (sRGB → linearized channel → WCAG
relative luminance `L = 0.2126R + 0.7152G + 0.0722B`), not assumed from a Tailwind swatch name:

- `L(#0B0B0F)` (bg) ≈ 0.0034, `L(#026DA8)` (fill) ≈ 0.1378, `L(#38BDF8)` (bright tint) ≈ 0.4402,
  `L(#FFFFFF)` = 1.0.
- **Fill vs. bg** (borders / chip fills / bar fills / chart bars / ≥24px headline text):
  `(0.1378+0.05) / (0.0034+0.05) = 0.1878 / 0.0534 = 3.52:1` — clears the 3:1 large-text/non-text
  floor with real margin (0.52 over the line, not a 0.0x shave).
- **White text on the fill** (button/chip label, which sits at 14–16px — small text, needs 4.5:1):
  `(1.0+0.05) / (0.1378+0.05) = 1.05 / 0.1878 = 5.59:1` — clears small-text AA.
- **Ink text on the fill** — defined "ink" as the same `#0B0B0F` bg token reused as the dark-text
  option, since that is the only near-black value this palette actually defines:
  `(0.1378+0.05) / (0.0034+0.05) = 0.1878 / 0.0534 = 3.52:1` — same number as the fill-vs-bg case
  above (ink and bg are the same luminance), clears only the 3:1 large-text floor and **misses**
  4.5:1 small-text AA by a wide margin. This is why every accent-filled surface on this page (the
  primary button, the checked-checkbox fill) carries **white** text, never ink — confirmed by
  computing both rather than assuming white "is usually safer," which the brief only hints at.
- **Bright tint vs. bg** (focus rings, `EYEBROW`, disclosure links, in-table "Verified" icon+text):
  `(0.4402+0.05) / (0.0034+0.05) = 0.4902 / 0.0534 = 9.18:1` — clears 4.5:1 with a large margin, so
  it is safe at any size, including the 10–11px captions this page actually uses it at.
- Re-checked both hexes against the card surface `#111116` (not just the page bg `#0B0B0F`), since
  most instances of both colors in this page sit on cards, not bare background:
  bright tint vs. `#111116` ≈ 8.79:1; the 15–20%-opacity accent-tinted cell background used to
  mark the table's "best value" column, alpha-blended toward `#111116`, still measures ≈7.8:1 for
  the bright-tint text sitting on it. All comfortably clear.

## 3. Body container width arithmetic

Used the required constant (Pretendard mixed-latin average glyph advance = `0.44em`) and solved
for a container width instead of picking a round `max-w` or an `80ch`-style number:

- Target ≈ 70 characters/line at the 16px (1rem) body size this page uses everywhere `PROSE` is
  applied: `container_px = 70 × 0.44 × 16 = 70 × 7.04 = 492.8px`.
- Rounded to a clean rem value, `31rem = 496px`, and verified the actual yield rather than trusting
  the round number: `chars_per_line = 496 / (0.44 × 16) = 496 / 7.04 = 70.45` — inside 65–75, close
  to 70, and **not** flush against the ceiling: 75 chars would need `75 × 7.04 = 528px`, so 496px
  leaves a 32px (≈6%) buffer under that line, the same kind of margin the brief's 16px-gutter rule
  asks for elsewhere.
- Declared this once as `PROSE` in `ui.ts` and reused it for every body paragraph (hero subhead,
  all four section intros, the closing CTA line) instead of re-deriving or eyeballing a width per
  instance, so the 70-char target actually holds everywhere prose appears, not just in the one
  place it was calculated.
- Never used `ch`: at this font, Pretendard's digit-`0` advance is wider than the 0.44em average
  the brief's constant is built on, so an `80ch` container would have silently rendered past 75
  real characters per line while looking like a safe round number.

## 브리프에 없던 것

① **Which secondhand-goods category the comparison table is actually about.** The brief says
"graded resale goods" in general and names the device shape (checkbox → column) but not a domain.
② Chose **e-bikes** — five real-sounding models (Aventon, Rad Power, Specialized, Lectric, Juiced)
with genuine spec axes (range, motor wattage, battery Wh) that a spec table can meaningfully
compare, rather than a vaguer category like "electronics" where half the rows would be filler.
③ E-bikes give the table rows real work to do (range/battery/motor are rows a generic "gadget"
category wouldn't have), and the category hasn't obviously been used elsewhere in this catalogue's
recent rounds, so it reads as its own thing rather than a reskinned camera-gear or sneaker page.

① **How many listings exist, and the checked-column cap.** The device brief says checking boxes
adds/removes columns but not how many listings are checked against, or whether there's a ceiling.
② Set **5 total listings, max 4 checked at once, minimum 1 always checked**. ③ Five keeps the
fieldset's checkbox grid compact; capping at four — rather than letting all five go into the table
at once — is what makes the "no horizontal table scroll at any checked count" requirement provable
by construction (`label col 24% + n × ((100−24)/n)% = 100%` exactly, for every n from 1 to 4,
verified by hand for each n in the file comment) instead of something that happens to work for the
default state and silently breaks if a user checks everything. Never-zero is enforced so the table
and bar chart can never render as an empty state with nothing to explain.

① **The value-score formula itself.** Nothing in the brief specifies how "match / discount /
condition / verification" should combine into one ranking number. ② Weighted blend — 35% AI match
score, 35% discount percent, 20% condition grade (mapped A→100, B+→85, B→70, C+→55), 10% a flat
verified/pending bonus (100 vs. 40) — summed and rounded, weights chosen to sum to exactly 1.0.
③ Arbitrary editorial judgment, not a store policy, deliberately recorded here rather than left to
look inevitable: discount and match matter equally and most, grade matters some, and a seller
still mid-verification should cost a listing real points without erasing an otherwise strong score
(40, not 0) — hand-checked against all 5 listings, giving Aventon 78, Specialized 76, Rad Power 76
(the one near-tie, resolved by array order), Juiced 66, Lectric 65 (full numbers in `data.ts`), so
the ranking the "best value" badge uses is an arithmetic result checked by hand, not an assertion.

① **Default checked set on first paint.** The gate only ever inspects the default render, so what
loads checked matters more than any other state. ② Defaulted to **Aventon + Rad Power +
Specialized** (3 of 5) rather than 1, 2, or all 4. ③ Three columns is enough to make "Best value"
mean something on first paint (a 2-listing default would make the win feel like a coin flip, and a
1-listing default makes the whole badge meaningless) while still leaving visible room to add a
4th checkbox, so the very first thing a visitor can do with the control is additive, not forced to
remove something first.

① **Which two listings appear in the hero's above-the-fold proof cards.** The structure brief
requires proof cards in the hero itself but not which two of five. ② Picked **Aventon** (the
current value-score leader) and **Specialized** (the highest raw match score, and the most
expensive listing) rather than simply the first two array entries. ③ Showing the winner-by-score
next to the highest-match-but-not-cheapest listing previews the actual tension the comparison
table resolves further down — "is the cheaper high scorer actually better than the pricier one
with the best raw match" — instead of two interchangeable-looking cards that don't set up the
value section's argument.

① **Product imagery.** The brief allows either a real fixed-ID photo or generated SVG, and
explicitly flags generated SVG as the network-risk-free option. ② Used a single repeated
`lucide-react` `Bike` glyph on a flat tinted tile instead of any photo, varying only the
verification-pending scrim per listing. ③ Chosen specifically to avoid depending on
`images.unsplash.com` reachability in this sandbox at all — five specific e-bike models would
otherwise mean five hand-picked fixed photo IDs that still wouldn't show *these* bikes, which is a
promise a generic icon never makes and therefore never breaks.

① **Card/list-item heading levels (`h3` for `ListingCard` and for the mobile stacked compare
cards).** The core rule bans heading-level skips but the brief doesn't say whether repeating card
titles should be real headings at all. ② Used true `<h3>` for both, deliberately nesting each one
under a real `<h2>` — ListingCard's `h3`s under Product Preview's `h2`, the mobile compare-card
`h3`s under the Value section's `h2` — rather than downgrading them to styled `<p>` tags. ③ Real
headings here make the 5-card grid and the mobile stacked comparison properly navigable by heading
alone (a screen-reader user can jump listing to listing), and because each `h3` only ever appears
nested one level under its section's own `h2`, the skip risk a flatter "`h1` then six `h3`s" layout
would have created never arises — checked by listing the full heading order by hand (`h1` → `h2` →
`h3`×5 → `h2` → `h3`×(checked count, mobile only) → `h2` → `h2`).

① **The desktop/mobile split for the comparison table itself.** The core rule says to switch to a
stacked layout under a breakpoint rather than rely on table scroll, but not which breakpoint or
what the stacked version looks like. ② Split at Tailwind's `md` (768px): a real `table-fixed` +
`colgroup` table above it, a list of `<dl>` definition-list cards below it, both reading off the
same `SPEC_ROWS` data so neither version can drift out of sync with the other. ③ `md` matches this
repo's own grid breakpoint conventions elsewhere in the file (`sm:grid-cols-2 lg:grid-cols-5` on
the checkbox fieldset), and `dl > div > dt + dd` per row is the exact nesting the project's own
accessibility notes already prescribe for the axe `definition-list` audit — reusing a documented
fix over inventing a new one.

① **Disabled-checkbox styling, once a user reaches 1 or 4 checked.** Not specified by the brief at
all. ② Signaled disabled state with `cursor-not-allowed` plus the border never reaching the
checked accent color, deliberately **not** with `opacity`. ③ Opacity was the first instinct and it
is wrong here: composing the label's own `zinc-400` subtext through a 50%-opacity blend toward the
page background drops it to roughly 2.6:1 against its own equally-dimmed card background — under
even the 3:1 floor — and this state never appears on first paint (gate default: 3 of 5 checked,
nothing disabled yet), so nothing but a designer manually toggling checkboxes until something
disables would ever catch it. Worked the luminance math by hand for exactly this reason before
shipping the non-opacity version.

① **Which alternate device shapes were considered and dropped.** The brief names one already-used
list (dealbreaker toggle, dual-stepper ledger, drag-reorder stack, etc.) to avoid, but a checkbox
comparison table is itself a suggestion, not a mandate, so an alternative was worth weighing. ②
Considered a swipe-to-side duel between two listings at a time instead of a multi-column table,
but **kept the suggested checkbox/column device**. ③ A two-up duel is structurally close to the
explicitly-forbidden "swipe-to-side comparison deck," and caps comparison at exactly 2 items,
whereas the checkbox table scales from 1 to 4 and is the only shape on the forbidden/suggested
lists that makes a literal spec **table** — with real `scope`/`caption` semantics — rather than a
sequence of card-pairs, which is also more legible for the specific spec-heavy e-bike data chosen
above.
