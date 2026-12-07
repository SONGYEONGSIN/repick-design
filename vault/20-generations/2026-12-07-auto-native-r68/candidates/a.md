# r68/a — Trade-In Quote Counter-Offer

A shopper viewing Repick's own algorithmic trade-in quote steps a bounded counter-offer amount with a stepper, watching a rail position and a live acceptance-likelihood readout recompute on every step, then submits through a blocked→ready→filed band whose "withdraw" step flips into a Cancel/Confirm row instead of a native Alert.

## Brief gaps

1. **What counts as "the acceptance-likelihood indicator."** The brief names it as an example ("e.g.") without a formula. Decided: a deterministic linear read of position inside `[quote, quote*1.18]` — 100% at the quote itself (always accepted, it's Repick's own number), floor of 28% at the policy ceiling — with three tone tiers (success/warning/danger) reusing the existing `success`/`warning`/`danger` token triads. Arbitrary slope, chosen only so the three tiers are reachable within the stepper's range; no other screen in the catalog computes an acceptance estimate to anchor to.

2. **Where the bound's floor and ceiling come from.** Brief says "bounded acceptable range" without numbers. Decided: floor = the quote itself (a counter at or below the quote isn't a counter), ceiling = quote × 1.18 (an 18% policy cap), both in `data.ts` as plain arithmetic on one constant rather than two independent literals. 18% is arbitrary; picked only to give the stepper (step = $2) a double-digit number of steps to traverse.

3. **Slider vs. stepper.** Brief offers either. Decided: stepper (± buttons) driving a visual rail, not a drag-gesture `Slider` — no slider dependency exists in `native/package.json` (no `@react-native-community/slider`), and every other catalog screen with a bounded numeric input (r36/b, r54/a) already uses a stepper, so this stays consistent with established RN-core-only idiom rather than introducing a new native dependency or a hand-rolled `PanResponder` drag surface.

4. **What "pressing the blocked band moves to the next incomplete step" means here.** There's no second screen location to jump/scroll/focus to (unlike r25/a and r47/a, which focus a specific question row) — the single incomplete step IS the amount itself. Decided: tapping the blocked band performs the same increment as tapping the stepper's own "+" once, making literal forward progress toward a valid counter rather than just relocating focus.

5. **Why "withdraw" exists at all.** Brief doesn't mention cancellation. Added it because a filed counter-offer is otherwise a dead end with no way back to editing, and GENERATION.md §3 explicitly covers this exact shape (destructive action → flip the band into Cancel/Confirm inside the same live region) — reused the pattern's *principle* from r25/a's "Withdraw request" but wrote entirely fresh key names (`bandFiled`, `bandWithdraw`, `bandKeepBtn`, `bandWithdrawBtn`) and fresh copy, per the "form can be right but code surface still loses if copied" rule.

## Duplication check

Searched `native/src/` for trade-in/counter-offer terms and skimmed `native/src/evolve/**/*.tsx` titles. Found three same-domain, different-mechanism screens (`r25/a` TradeInAppraisalScreen — disclosure-driven credit range, no counter; `r47/a` InstantTradeInScreen — questionnaire-gated accept/decline, no counter; `r54/a` TradeInPayoutEstimatorScreen — unbounded always-on calculator, no band/submission) plus the production `offer-thread` (two-sided chat negotiation with preset delta buttons, not a continuous bounded control) and `auction` (live bidding) screens. None combine "algorithmic quote already shown" + "bounded single-sided counter stepped continuously" + "blocked→ready→filed band." No RN `Slider` usage found anywhere in `native/src` to copy from or diverge against.
