# c — Customs Document Status

One line: a seller-side FlatList checklist of the customs paperwork one international shipment leg needs (commercial invoice, certificate of origin, HS code declaration, a conditional lithium-battery safety disclosure, packing list), each row showing a missing/uploaded/verified status badge, with a selection-count-derived contextual bar offering batch "Download" and "Resend to broker" actions scoped to what's actually eligible in the current selection.

## 브리프에 없던 것

1. ① Which document types populate the checklist and what makes one "conditionally required" rather than always-required.
   ② Five documents: Commercial Invoice, Certificate of Origin, HS Code Declaration, Lithium Battery Safety Disclosure, Packing List — with the battery disclosure flagged `conditionallyRequired: true` because the fixed dummy shipment item (a vintage flash unit) has a built-in battery pack.
   ③ The brief's own example list ("commercial invoice, certificate of origin, HS code declaration, battery/hazmat disclosure if applicable") named these almost verbatim, so I kept them and picked a battery-containing item specifically to make the "if applicable" conditional branch real rather than decorative.

2. ① Whether "Download" and "Resend to broker" act on the whole selection uniformly or only on the subset of selected rows each action actually makes sense for.
   ② Each batch action recomputes its own eligible subset every render — Download only touches selected rows with a file (uploaded/verified), Resend only touches selected rows still awaiting review (uploaded) — and the button's own count and the result sentence both reflect that narrower number, not the raw selection size.
   ③ Arbitrary but deliberate: r80/c's BulkOfferTriageInboxScreen treats its whole selection symmetrically (every selected offer is a valid Accept/Decline target), so giving my two actions asymmetric, status-gated eligibility is the concrete way I kept this screen's control-flow from being a reskin of that one, and it also reads as something a real cross-border tool would need (you can't download a file that doesn't exist, and re-sending an already-verified document to the broker is meaningless).

3. ① Whether the selection-count bar should auto-clear the selection the instant a batch action resolves (matching r80/c's pattern) or hold state until the user dismisses it.
   ② The bar stays mounted through a "done" sub-phase showing the result sentence and a single "Done" button; only pressing Done clears the selection and lets the bar unmount.
   ③ Arbitrary, reasoned from the live-region mechanics themselves: if the selection cleared in the same update that set the result message, the bar (and its one `accessibilityRole="alert"` sentence) would unmount before ever getting a render frame, and the completion announcement would never reach a screen reader. Holding state until an explicit "Done" press guarantees the alert sentence is actually on screen at some point, while keeping the overall visibility rule honestly `selectedCount > 0` rather than a second boolean standing in for it.

4. ① What "in flight" should look like for a dummy-data batch action with no real network call behind it.
   ② A fixed 650ms `setTimeout` between pressing Download/Resend and the mutation actually landing, during which both action buttons are replaced by a single `ActivityIndicator` + status text (no buttons rendered at all, so no double-submit is even possible).
   ③ Borrowed the setTimeout-driven in-flight pattern from r76/b's RecoverPayoutTransferScreen rather than inventing an async illusion from scratch — it's the established way this archive simulates "pending" states without a real backend, and it lets the screen satisfy the catalog's "disabled+spinner while in flight" row honestly instead of resolving instantly.

5. ① How to avoid the opacity-on-a-text-bearing-row pitfall (noted as a repeat offender elsewhere) for this screen's own pressed/disabled states.
   ② Pressed document rows get a flat `accentBg` tint instead of `opacity`; disabled batch-action buttons swap their background/border to `tokens.color.border` and their label to `tokens.color.muted` instead of an `opacity` wash over the whole button.
   ③ Directly following the open delta's instruction to change specific colors rather than wrapping a text-bearing container in opacity — I checked the resulting disabled-button contrast by hand (muted-on-border-gray still clears ~6:1) rather than assuming a token swap was automatically safe.
