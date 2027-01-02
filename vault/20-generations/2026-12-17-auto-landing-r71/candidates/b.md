# Candidate b — "Shortstack": swipe-to-decide comparison stack

One-line concept: a Tinder-style swipe deck where "right" means "keep for comparison," and a live
tray under the deck totals combined price, average condition grade and savings versus retail after
every single swipe — the same tray, reading the same numbers, reappears next to the closing CTA.

Route: `app/src/app/landing-evolve/r71/b/` — `page.tsx`, `landing-client.tsx` (owns the deck state),
`hero.tsx` (headline + the deck + the tray, all in one render tree), `swipe-card.tsx` (the
draggable card), `tray.tsx` (the aggregate component, reused in the hero and the closing section),
`value-split.tsx`, `social-proof.tsx`, `closing-cta.tsx`, `reveal.tsx`, `data.ts`, `tokens.ts`.

## 브리프에 없던 것

**Accent hue and the contrast math (emerald, light background).** Computed sRGB → linear →
relative luminance → WCAG ratio with a throwaway Node script against the exact hexes used, not
eyeballed:

- `ACCENT` = `#047857` (emerald-700) — small text, icons, borders, every focus ring.
  vs white **5.484:1** (clears both the 3:1 large-text floor and the 4.5:1 small-text floor).
  vs ink `#111827` **3.235:1** (only the 3:1 floor — not used as emerald-on-ink text).
- `ACCENT_FILL` = `#059669` (emerald-600) — large-only decorative figures and fill backgrounds.
  vs white **3.768:1** (only the 3:1 large-text floor).
  vs ink `#111827` **4.708:1** (clears the 4.5:1 small-text floor too).

**The reversal the brief asked me to go looking for:** the primary CTA/Keep buttons fill with
`ACCENT_FILL` (#059669). White text on that exact fill measures 3.768:1 — fails AA for a 14–16px
button label, since that size sits under the ~18.66px-bold cutoff for the large-text exemption.
Ink text on the same fill measures 4.708:1 — clears it. So every accent-filled button on this route
is set in ink, not white, which is the opposite of the canonical purple-on-dark-bg default. Smaller
chip fills (the "below retail" accent chip, if ever given a solid fill) would go the other
direction since `ACCENT` itself (#047857) clears 5.484:1 with white on top — both directions appear
in the tokens file for the two different shades, which is the actual point of computing per-shade
rather than reusing one verdict for the whole hue. Full derivation, including the tinted-surface
floor check for the tray's emerald-50 panel (zinc-500 measures 4.588:1 there — still over 4.5 but
close enough that I used zinc-600 per the repo's blanket "any tinted surface" rule instead of
riding that margin), is in `tokens.ts`'s header comment.

**Line-length column-width math.** Using the repo's measured constant (0.44em/char average glyph
advance for this body font, not the `ch` unit):
- Hero subhead, 16px: 460px ÷ (0.44×16) = 65.3 chars.
- Card "why the AI picked this" reasoning line, 13px, 248px wide: 43.4 chars (short on purpose —
  it's sidebar text inside a 380px card, not a page column).
- Value-split intro, 16px, 480px: 68.2 chars.
- Social-proof quote, 15px, 460px: 69.7 chars.
- Closing CTA subhead, 16px, 460px: 65.3 chars.
- Footer line, 12px, 340px: 64.4 chars.
All land at or under the ~70-char target with margin to the 75-char ceiling. Full reasoning is in
`tokens.ts`.

**Keyboard/non-gesture equivalent for the swipe.** Three independent, equally-functional paths all
call the exact same `onDecide` handler, so none of them can disagree with the tray:
1. Drag gesture — `framer-motion`'s `drag="x"` on the card, reading a shared `useMotionValue` so
   the imperative fly-off/spring-back animation and the pointer tracking move the same number.
   Past a 110px threshold it animates off-screen (`animate(x, ±560, spring)`) and then fires
   `onDecide`; under threshold it springs back to center.
2. Two always-visible, 48px-tall "Pass"/"Keep" buttons below the card — the explicit accessible
   alternative, reachable and operable with Tab + Enter/Space, no drag required.
3. Left/Right arrow keys on the deck's own focusable wrapper (`role="group"`, `tabIndex=0`), as a
   bonus third path, with the instructions spelled out in an `aria-describedby` paragraph for
   screen-reader users who land on the wrapper.
Focus-after-transition was the specific risk the brief calls out, so I checked it directly: the
Keep/Pass buttons and the deck wrapper are never remounted between cards (same DOM node, new card
content swaps inside via `AnimatePresence`), so focus naturally survives an ordinary swipe. The one
place it would have broken is the very last swipe — the Keep/Pass buttons unmount once the deck
is empty, which would otherwise drop focus to `<body>` with nothing visibly focused. A `useEffect`
watching that transition moves focus to the "Review again" button that appears in their place, so
there's always a visible focus ring somewhere real after every swipe, including the last one.

**The four required distinct interactions:** (1) the drag gesture, (2) the Keep/Pass button pair,
(3) a `whileInView` scroll-triggered entrance on the value-split pillars and social-proof section
(`reveal.tsx`), (4) a per-card "Why the AI picked this" disclosure that expands the AI-match
reasoning tags (a product-preview interaction distinct from the swipe decision itself).

**Anti-dup naming:** the feature is called "Shortstack" in the concept note only — the on-page copy
calls it a "shortlist" and a "deck," plain English, no invented proper noun forced into the UI text.
Checked against the dedup list and the wider `landing-evolve`/`(marketing)` archive; nothing there
is a discrete sequential swipe-accept/reject mechanism, which is the actual mechanical difference
from the tray/selection/slider devices already catalogued.

**Ghost-number alternative used instead of a giant numeral:** the value-split pillars use the
brief's named "verified alternative" — a small top-right folio number (`01`/`02`/`03` at 12px,
`tracking-[0.16em]`, zinc-500) instead of an 80px ghost numeral, specifically to avoid the ghost
number competing with the pillar's own stat line for visual weight on a page whose hero is already
visually dense with the deck and tray.

**Determinism check:** `LISTINGS` in `data.ts` is a fixed 7-item array in a fixed order — no shuffle
on load, no `Math.random`/`Date.now`/`new Date`. `computeTrayTotals` is a pure function of the kept
ids; it's the one function the hero's tray, the value-split third pillar, and the closing section
all call, so the closing section's headline can't drift into a hand-typed number that stops
matching what actually got swiped.
