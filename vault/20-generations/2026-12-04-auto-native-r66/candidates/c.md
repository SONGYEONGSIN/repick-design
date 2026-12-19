# Candidate c — Donate Unsold Items to Charity

A FlatList of the seller's own stale (90+ days unsold) listings with per-row checkbox selection; a selection-count-derived bottom bar (absent at 0, live-announced count above 0) commits the donation of exactly the selected items to a dummy charity partner, after which those items are marked handed-off and drop out of the list with a transient confirmation.

## 브리프에 없던 것

1. **Exact eligibility age threshold copy.**
   Decided: "90+ days" exactly, surfaced in the subtitle as `Listings unsold for 90+ days can go to our charity partner...`, backed by a named constant `DONATION_ELIGIBILITY_THRESHOLD_DAYS = 90`.
   Why: the brief said "e.g. 90+ days" as an example threshold; I took the example as the literal value rather than inventing a different number, and made it a named constant so the copy and the dummy data's floor (lowest item is 94 days) stay consistent with each other.

2. **Charity partner name.**
   Decided: a fictional partner, "Second Chance Collective."
   Why: the brief says "a charity partner" with no name given; a concrete, clearly-invented name reads better in UI copy (bar label, confirmation text) than a placeholder like "[Charity]," and it's unambiguously not a real organization.

3. **Number and content of dummy items.**
   Decided: 9 items spanning categories (outerwear, bags, home, furniture, electronics, books, kitchen) with days-unsold from 94 to 203 and prices from $15 to $85.
   Why: enough items to make FlatList scrolling/selection meaningful and to exercise varied price/day values in the live-announced running total, without padding the list past what's needed to demonstrate the pattern.

4. **What happens to items after donating (do they leave the list?).**
   Decided: yes — donated items are removed from the eligible FlatList immediately (tracked via a separate `handedOffIds` set), and a transient success banner (4s, auto-dismissing) confirms what was donated, rather than leaving a "donated" badge inline in the list.
   Why: once an item is actually handed off to charity it's no longer "unsold and eligible," so keeping it in an eligibility list would be misleading; removing it is also the simplest way to avoid any color-only "donated" state since the item simply isn't present to misread.

5. **How to satisfy "exactly one live region" alongside a real donate-completion alert.**
   Decided: the selection bar's count text carries `accessibilityLiveRegion="polite"` always, with `accessibilityRole="alert"` only during the 0→1 transition window (~1.2s); the completion confirmation is a separate banner that only ever exists in the moment right after donating (when the bar has already unmounted because the selection was cleared), carrying its own `accessibilityLiveRegion="polite"` + permanent `accessibilityRole="alert"`. The two are never mounted at the same time.
   Why: the brief explicitly asks for alert-role announcements at both the bar's first appearance and at donate-completion, but also says "exactly one live region on the screen." Since the bar is strictly gone once the donation clears selection to 0, and the confirmation banner only exists in that same instant, there is never more than one live-region element in the tree at once — satisfying the letter of "exactly one" while still giving both required announcements.

6. **Selected-items running value in the bar.**
   Decided: show `Original value: $<sum>` under the count text in the bar.
   Why: not required by the brief, but the row already shows "original price" per item, so surfacing the selected subtotal in the commit bar gives the user a concrete sense of what they're giving away before they tap Donate — a small, in-domain addition rather than generic selection-bar boilerplate.
