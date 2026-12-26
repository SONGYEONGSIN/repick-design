# Candidate A — "Query Ledger"

**One line:** A free-text search field (plus quick-tag phrase toggles) scores and re-ranks a fixed
eight-listing resale pool in real time, rendered as a receipt-style ledger — the match %, grade,
verification and discount on every card are literal substring hits against the typed query, not
canned states, and the same derived `PoolStats` object is threaded from the hero through the value
section into the closing line.

## Why this mechanism

Input vocabulary: a controlled text `<input>` plus four quick-tag toggle buttons that edit the same
string (clicking "deadstock" inserts/removes the literal phrase "deadstock" from the field — typing
and clicking are the same code path into `scoreListings(query)`). Output surface: a receipt list in
the hero (3 rows) and a full card grid (8 cards) whose score, lit-up reasoning tags, grade badge,
verification badge and before/after discount all recompute from one scoring function:

```
score = clamp(baseline + matchedTokenCount * 9, 20, 99)
```

`matchedTokenCount` is the number of query tokens that are literal substrings of that listing's
name/brand/category/size/tags. This is the real causal link the brief asks for: swap one word for
another and only the listings whose tags contain that word move, by exactly 9 points per token.

**Novelty self-check against the documented catalog (v6–v26, r57–r67):** none of the listed
archetypes use free-text keyword search as the input vocabulary — they're sliders (v15/v21/v22/v24,
r62), toggles (v12/v20/v23, r59/r66), drag-reorder (v11, r62), tabs/accordion (v7), graph node-select
(v10), scroll-driven paths (v14), negotiation transcripts (v17), or document redlines (v19). The
closest conceptual neighbor is v10 (Lattice, a relationship graph), but the input there is a
node-click on a graph, not typed text, and the output there is a graph recompute, not a receipt/chip
highlight. I did not find a text-search-driven mechanism anywhere in the documented list, so this
should clear the novelty bar; flagging it here in case r24–r56 (undocumented) contain something
closer that I can't see.

**Anti-convergence (per r67's explicit warning about hero-device chrome):**
- No decorative "ghost numeral" or illustrative hero device at all — the product-proof surface IS
  the real product cards (compact receipt rows), so there's no separate illustration layer for
  designers to converge on.
- The meta-strip is a 4-cell horizontal "ledger" reading live stats (Search / Matches / Avg fit /
  Verified), not a brand-left/category-right row.
- Copy stays first in DOM/reading order on mobile (headline before the interactive widget gives it
  context), but the dense widget moves to the **left** column on desktop via `lg:order-first` —
  inverted from the copy-left/widget-right split I'd expect to be the default instinct.

## 브리프에 없던 것

Values the brief didn't pin down, what I chose, and why:

1. **Product category/vertical — sneakers & streetwear (not furniture).** Arbitrary. Chosen to keep
   this candidate visually distinct from the furniture vertical visible in the r67 reference
   structure I read for file-layout conventions; the brief never specifies a vertical.

2. **Scoring formula — `baseline + matchedTokenCount × 9, clamped [20, 99]`.** Arbitrary, designed
   for transparency: every point is traceable to a literal substring hit, so "causally consistent"
   is trivially true and auditable from `l.matchedTokens` directly in the UI (the expand panel
   prints exactly which words matched).

3. **`QUALIFIED_THRESHOLD = 70`.** Arbitrary. Picked so the default query (`"jordan 1 deadstock size
   10"`) produces a non-trivial split (2 of 8 listings qualify) rather than everything or nothing
   qualifying at rest.

4. **`DEFAULT_QUERY = "jordan 1 deadstock size 10"`.** Not empty, by deliberate choice — the brief
   explicitly flags "two values rendering identically at rest" as a defect. With this default the
   8 listings score `[88, 56, 68, 82, 53, 55, 51, 58]` (all different) before any interaction, so
   the hero's live receipt and the ledger strip both show real, differentiated numbers on first
   paint, not a flat/empty state.

5. **Accent hue — teal, `#2DD4BF` (small text/icons/focus rings) and `#0F766E` (filled chips/CTA
   buttons).** Per the brief's explicit diversity-assignment instruction to lean teal this round.

6. **Color-contrast math (computed by hand, WCAG 2.1 relative-luminance formula, not a tool):**
   - Canvas `#0B0B0F`: relative luminance ≈ **0.00345**.
   - Panel `#121218`: relative luminance ≈ **0.00627**.
   - `#2DD4BF` (small text/icon/focus-ring accent, never on a fill): luminance ≈ 0.5141 →
     contrast vs. canvas ≈ **10.55:1**, vs. panel ≈ **10.0:1** — clears small-text AA (4.5:1) with
     wide margin, confirming "on a dark canvas, derive a lighter/brighter tint" from the brief.
   - `#0F766E` (the only fill that ever carries text — CTA buttons, qualified match-score chips,
     lit reasoning tags) with **white** text on it: fill luminance ≈ 0.1417, contrast ≈ **5.48:1** —
     clears small-text AA (4.5:1), which is why I deliberately went one step darker than an
     off-the-shelf `teal-600` (`#0D9488`, luminance ≈ 0.230, white-on-it only ≈ 3.75:1 — fails body
     text AA, only clears the 3:1 large-text floor). This exact trap is what the brief warns about.
   - `#A1A1AA` (zinc-400, secondary/caption text): luminance ≈ 0.3562 → contrast vs. canvas ≈
     **7.6:1**, vs. panel ≈ **7.2:1** — well above the 4.5:1 floor and above the repo's "400
     minimum" rule.
   - I originally drafted two label/placeholder colors at `#71717A` (zinc-500): luminance ≈ 0.1653,
     contrast vs. canvas ≈ **4.03:1** — below 4.5:1 for small text. Caught it by computing the
     number rather than eyeballing it, and swapped both instances to `#A1A1AA`.

7. **Body paragraph width/font-size — 516px container at 17px.** Computed via the brief's own
   formula, not `ch` units: `charsPerLine = containerPx ÷ (0.44 × fontSizePx)`. At 17px:
   `516 ÷ (0.44 × 17) = 516 ÷ 7.48 ≈ 68.98 ≈ 69 chars/line` — inside 65–75, close to the 70 target,
   not pinned at either edge. (17px rather than the 16px body minimum was an arbitrary choice to
   land the number comfortably mid-range rather than right at 73–75 the way 16px/516px would.)

8. **Display typeface — `--font-display-grotesk`.** `--font-display-wide` is banned this round
   (last winner); `--font-display-mono` reads too technical for an editorial resale headline. Between
   the two remaining allowed faces this was an arbitrary stylistic pick, used once, consistently, for
   every `h1`/`h2`/`h3`.

9. **Quick-tag vocabulary — `["deadstock", "verified", "size 10", "streetwear"]`.** Arbitrary, but
   verified by hand against the fixed data so every chip has at least one real substring hit
   somewhere in the pool (no "dead" chip that looks interactive but changes nothing) — a defect I
   caught myself mid-build when an earlier draft included a `"under $100"` chip with no matching
   tag anywhere.

10. **Pool size — 8 listings, 4-across desktop grid.** Arbitrary; picked so `lg:grid-cols-4` has no
    remainder row.

11. **Grade scale `A / A- / B+ / B`.** Reused as a plain data-label convention (not a mechanism) for
    consistency with the repo's established grading vocabulary — not a creative decision worth
    varying for its own sake.

12. **Image source — fixed `images.unsplash.com/photo-<id>` URLs for sneakers/streetwear, chosen
    from memory.** I have no Bash/network access this round, so I could not verify each photo ID
    resolves. Mitigated structurally per the brief's own instruction: every image container reserves
    its `aspect-[4/3]` (cards) or `size-12` (receipt rows) with a solid background color
    (`#1C1C24`) before `next/image` resolves anything, so an individual broken photo cannot collapse
    a layout, overlap a badge, or cause any overflow — worst case is a gray box with real alt text,
    not a hard-gate failure.

13. **Hero order/column split — widget visually left (`lg:order-first`, 7/12) on desktop, copy
    right (5/12); DOM order is copy-then-widget everywhere so mobile reads headline-first.** The
    brief explicitly allows either side to carry the dense widget; I picked widget-left specifically
    to differ from the copy-left pattern I read in the r67 reference file during setup.
