# Candidate b — FxRateLockCheckoutScreen

One-line concept: a buyer-side mid-checkout screen that locks a single cross-border FX conversion for a fixed 150-second countdown, showing the original seller-currency price next to the locked buyer-currency price, with "Pay now" live only during the lock and "Re-lock rate" offered once it expires.

## Dedup check

Grepped `native/src/` (production files `data.ts`/`screens.ts`/`tokens.ts` plus everything under `native/src/evolve/`) for `currency`, `exchange`, `fx`, `rate`, `checkout`, `lock` (case-insensitive). The search hit its 250-file display cap on the generic token `rate` (matches many unrelated screens — shipping rate cards, tax withholding, etc. — down through round r29), so I narrowed with a second, more specific pass for `exchangeRate|fxRate|rateLock|RateLock|CheckoutScreen|crossBorder|cross-border`, which returned **no matches anywhere in the tree**.

The only genuinely currency/FX-themed sibling is `native/src/evolve/r77/b/SellerMultiCurrencyPricingPreviewScreen.tsx`, which I read in full. It is:
- **Seller-side**: the seller previews their own one USD listing price rounded/displayed across five target currencies (EUR/GBP/CAD/JPY/KRW) simultaneously, with per-currency rounding presets and a dirty-state Save/Discard band.
- **No buyer role, no countdown, no lock/expiry, no payment action** — it's a display-rounding preference editor, not a checkout step.

My screen is the opposite shape: **buyer-side**, exactly **one** currency pair (seller's EUR listing price -> the buyer's locked USD checkout price) at one fixed rate, and its entire reason to exist is a **time-bounded lock -> expire -> re-lock mechanic** gating a **Pay now** action — a genuinely different mechanism (countdown state machine vs. dirty-form rounding editor) and a different user role (buyer vs. seller). No shared constant names, no shared formatting helpers, no shared band vocabulary were copied from r77/b — `groupMoneyDigits`/`formatSellerCurrency`/`formatBuyerCurrency`/`formatLockCountdown` in `data.ts` and `RELOCK_CONFIRMATION_LINGER_MS`/`sentenceForExpiry`/`sentenceForPaid`/`sentenceForRelock` in the screen are written fresh for this screen's own rate/lock/expire vocabulary.

## Brief gaps

① What: which two currencies / which direction the FX pair runs.
② Chose: seller lists in EUR (Germany) at 245.00, buyer pays in USD at a fixed lock rate of 1 EUR = 1.07 USD, giving a locked buyer price of USD 262.15.
③ Why: needed a concrete, clearly cross-border pair where seller-currency ≠ buyer-currency and the rate isn't 1:1, so the conversion step is visibly meaningful; EUR/USD is a familiar, uncontroversial pair and avoids the ₩-glyph caution entirely (no KRW/JPY symbol on this screen).

① What: the lock window's total length and the "about to expire" warning threshold.
② Chose: 150 seconds (2.5 min) total, switching to a warning tone at 30 seconds remaining.
③ Why: long enough to read the price comparison and decide, short enough that the expiry mechanic is reachable/demonstrable; 30s warning gives a clear final stretch without constant color-flicker.

① What: whether "Pay now" needs a second confirm tap before it's treated as irreversible (flagged as a critical judgment call in the reference catalog).
② Chose: no extra confirm step — a single deliberate tap on a clearly-labelled, amount-inclusive "Pay now · USD 262.15" button moves straight to a terminal "paid" success state.
③ Why: this is a mock/demo checkout step with no real payment backend; a second confirm tap would have forced a mid-band sub-state that competes with the brief's explicit "exactly one primary action per state (pay vs re-lock)" rule, and the button's own label already states the exact amount being committed, so the deliberateness requirement is met without adding a state the brief didn't ask for.

① What: what happens after a successful "Pay now" tap — the brief only names "active" and "expired" bands, not a post-payment state.
② Chose: added a third terminal `paid` phase: the countdown stops, the band shows a success-toned "Payment complete" status plus a one-time alert sentence, and no action button is offered.
③ Why: "Pay now" has to be meaningful and lead somewhere, and leaving it as a no-op button would violate the "clear state-specific feedback" / "no double-submit" rules; a terminal success band with zero actions is consistent with the brief's own allowance that paid and expired are both states outside the "pay vs re-lock" duality it explicitly describes.
