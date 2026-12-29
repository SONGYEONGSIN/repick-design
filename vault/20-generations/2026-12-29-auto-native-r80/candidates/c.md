# Candidate c — Bulk Offer Triage Inbox

## Concept
A seller-side FlatList inbox of every pending buyer offer across the seller's different listings —
each row a listing thumbnail, offer-vs-asking amount with an icon+text delta pill, buyer, and a fixed
"time received" string — with a row checkbox that, once any row is checked, raises a permanently-mounted
bottom bar (selection-count-derived, never a separate boolean) offering "Accept selected" (executes
immediately) and "Decline selected" (which swaps the bar's own action row into a Cancel/Confirm pair,
never a native Alert, before anything is removed).

## Dedup check
Grepped `native/src` (both production folders and `native/src/evolve/`) case-insensitively for
`offer|negotiat|inbox|triage|bulk`; 84 files matched. The three named neighbors, re-read in full or in
part:
- `r40/a/OfferStatusScreen.tsx` — buyer-facing, single pending offer's own detail/countdown view plus a
  read-only FlatList of that same buyer's past offers on *other* listings. No batch selection, no
  seller-side accept/decline action anywhere, no checkbox. Different user (buyer, not seller), different
  cardinality (one live offer, not many to triage at once).
- `r45/c/NegotiationHistoryScreen.tsx` — a read-only, already-resolved ledger of a buyer's past
  negotiations; explicitly documented in its own header comment as *not* a management tool, with its only
  interactive element being a sort-order toggle. No pending offers, no accept/decline, no selection.
- `r70/c/ListingBundleOfferScreen.tsx` — a seller selecting from their *own* listings to build one
  discounted bundle offer to *send* to a buyer. Selection count there gates "is this even a bundle"
  (threshold ≥2), not "triage a backlog of offers already received." Its tray's terminal action creates a
  new outbound offer; this screen's bar actions dispose of inbound offers already sitting in the inbox.
  No decline/destructive path exists in r70/c at all, so the Cancel/Confirm-in-bar mechanism it pioneers
  (also used by `r51/b/MergeStatusBar.tsx` and `r52/b/FeaturedSelectionBar.tsx`) is reused here as a
  mechanism, but applied to a different action (declining received offers) with freshly written copy,
  style keys (`triageBar`, `offerRow`, `deltaPill`, …), and constants — none of r70/c's/r51/b's/r52/b's
  identifiers or strings are copied.

Also checked `r69/c/ModerateFlaggedReviewsScreen.tsx` (a seller-side selection-count-derived bar over a
FlatList, structurally the nearest cousin even though it didn't match the grep terms) because it shares
the exact band form. It differs in three load-bearing ways: (1) its two batch actions (dismiss flag /
remove review) are both instant, with the *removal* action softened only by a self-clearing toast banner
afterward — it has no Cancel/Confirm-in-bar step at all, whereas this screen's Decline path genuinely
needs one per the brief's floor; (2) its row is a two-Pressable composite (an outer card Pressable plus a
separately-tappable nested checkbox Pressable, both wired to the same handler) — this screen deliberately
makes the entire row a single Pressable with `accessibilityRole="checkbox"` and no nested interactive
children, to stay unambiguously clear of the GENERATION.md §4 "accessible wrapper over interactive
children" trap rather than replicate a pattern that sits close to it; (3) its action bar is
`position: absolute` over the list; this screen's bar is the sibling-after-FlatList layout flow form
(matching r70/c/r51/b/r52/b) so the list's own bottom padding, not an absolute overlay, reserves room for
it. No existing screen combines: a seller inbox of offers already received, across multiple listings,
with batch checkbox selection and an in-bar destructive confirm for one of the two actions — so this is a
new, suficciently-differentiated domain.

## Brief gaps
1. **Whether "Accept selected" needs its own safety step.** The brief explicitly left this open
   ("your call"). Chose no confirmation step: accepting is the seller agreeing to terms the buyer already
   proposed and put in writing — there's no new information or loss the seller didn't already see coming
   when they tapped Accept, unlike Decline, which permanently removes a line of negotiation the buyer
   might otherwise have kept open. Only Decline gets Cancel/Confirm, matching the brief's stated floor
   exactly rather than over-applying the pattern to both actions.
2. **Currency and amount shape.** The brief's own §1 caution flagged the ₩ glyph risk and said "or avoid
   KRW display and use a generic $ / USD-style amount instead, your call." Chose plain USD (`$125`,
   `formatUsd`) specifically to sidestep that unresolved rendering risk entirely rather than inventing a
   workaround (thin space, 3-letter code) for a problem that doesn't need to exist on a freshly-written
   screen.
3. **How many rows, and whether listings repeat.** The brief asked for "~6-10 rows" across "several
   different listings" with no further shape. Chose 9 rows across 6 listings, with two listings (the
   sneakers and the Carhartt jacket) each carrying two *competing* offers from different buyers — this is
   the concrete scenario that actually motivates a bulk-triage inbox over a single-offer screen (a seller
   comparing multiple bids on the same item at a glance), so it felt load-bearing to include rather than
   optional variety.
4. **What the offer-vs-asking status badge says and how it's colored.** The brief named the rule (icon or
   text must always pair with color) but not the three states' wording. Chose "above asking" → success
   green pill, "below asking" → warning amber pill (not danger red — a lower offer is an ordinary
   negotiating position, not an error state), "at asking price" → a neutral bordered pill with no color
   semantic at all, each always paired with a ▲/▼/● glyph and a percentage or exact-match text label, per
   row, computed deterministically from the two fixed numbers rather than left as a static label.
5. **Row tap-target shape for the checkbox.** The brief's §4 reference catalog flags the checkbox as
   likely the smallest target needing a computed `hitSlop`, which presumes it's a separately-tappable
   element. Instead, each entire row is the one `accessibilityRole="checkbox"` Pressable (no nested
   checkbox Pressable, no separately-tappable thumbnail) — its hit area is the full multi-line card, well
   past 44×44pt, so no `hitSlop` math is needed, and it stays unambiguously clear of the §4 "accessible
   wrapper over interactive children" trap that a nested-checkbox version would risk.
