# Candidate b — Consolidated Shipment Request

A FlatList of a buyer's pending (purchased, not-yet-shipped) orders from one seller, where selecting 2+ rows surfaces a bottom contextual bar to request that seller pack them into a single outbound parcel, ending in a one-shot live-region-announced confirmation instead of a multi-step wizard.

Files: `native/src/evolve/r68/b/ConsolidatedShipmentRequestScreen.tsx`, `native/src/evolve/r68/b/data.ts`.

## Duplication check

`native/src/evolve/r51/b/CombineShipmentsScreen.tsx` (+ `MergeStatusBar.tsx`, `data.ts`) already covers a visually/structurally adjacent mechanic: selection-derived bar over a buyer's pending-shipment items, with a combine-cost estimate and savings. Reused deliberately differently:

- **Domain boundary**: r51/b is explicitly *cross-seller* (a marketplace consolidation hub repacks parcels from different sellers). This brief is *same-seller-only* — the screen is scoped to one seller's own pending-purchase group, because only that seller can physically pack one box. Enforced in data shape (`PENDING_PURCHASES_BY_SELLER` keyed by seller, `TARGET_SELLER_ID` scoping the whole screen to one group) rather than a flat cross-seller item list.
- **Gating threshold is visual, not just functional**: r51/b's bar appears at `selectedCount > 0` and shows a "select N more" prompt below threshold. This brief's bar is absent at 0 *and* 1 — it only exists, at all, once the count reaches 2 (consolidation is meaningless below 2), per the brief's literal instruction.
- **No intermediate confirm step**: r51/b flips into a two-button `confirming` sub-stage (Cancel/Confirm) before committing — the destructive-confirmation idiom. This screen's outcome is an immediate deterministic estimate, not a destructive/reversible action, so the CTA commits directly and the same bar swaps straight to a terminal confirmation sentence (no Cancel step, no undo banner).
- **Code surface rewritten independently**: no shared component/type/function names (`MergeStatusBar`→inline bar in this screen, `ShipmentItem`→`PendingPurchase`, `estimateCombinedShipment`→`estimateConsolidatedShipment`, `MIN_MERGE_COUNT`→`MIN_CONSOLIDATE_COUNT`, different weight tiers/costs, different style key names, different seller/item/copy content — camera gear vs. home-goods/kitchenware).

`native/src/evolve/r52/b` (`CurateFeaturedItemsScreen` / `FeaturedSelectionBar`) uses the same bar form for a seller curating featured listings — domain unrelated to shipment, not a collision. Production `src/relist/BulkRelistScreen.tsx` is the root sanctioned instance of the form (bulk-relisting stale listings); reused only as *form*, not code.

## Brief gaps

- **What counts as "the same seller" scope on screen**: the brief describes the buyer having 2+ pending purchases from one seller but doesn't say whether the screen shows only that seller's items or a mixed list with per-seller grouping. Decided: screen shows only the target seller's pending purchases (reached from that seller's own order-group page), with a single read-only line noting any other seller who doesn't yet qualify — keeps the main FlatList single-purpose and matches r51/b's explicit cross-seller counter-case by contrast.
- **What happens to a row after a request is sent**: not specified whether consolidated items disappear, get a status, or stay selectable. Decided: rows stay visible with a "Shipping together · Request #N" badge and become non-toggleable (checkbox disabled) — truthful to the state actually changed, avoids silently vanishing rows, and gives the terminal confirmation something concrete to point back to.
- **Whether repeat submissions are allowed in one screen session**: brief only describes one bar→submit→confirm cycle. Decided: after "Done" the buyer can start a new selection among remaining items (a `requestNumber` counter persists), since a buyer could plausibly have further pending purchases arrive later — avoids a visually confirmed-forever one-shot screen while still keeping each submission terminal and single-shot.
- **Shipping-cost estimate formula**: brief says "estimate" with no formula. Decided: a fixed flat-rate weight-tier lookup (deterministic step function over combined grams) mirroring the general shape used elsewhere in the codebase for shipping costs, but with independently chosen tier breakpoints/values and a differently named helper (`consolidatedParcelCostForWeight`) so it isn't a literal copy of r51/b's table.
