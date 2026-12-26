# r70/b — Gift Card Redemption

Files: `native/src/evolve/r70/b/GiftCardRedemptionScreen.tsx` (default export `GiftCardRedemptionScreen`), `native/src/evolve/r70/b/data.ts`.

Check string / heading: **"Redeem a gift card"**.

## Concept

A buyer pastes/types a gift card code, taps "Check balance", and — only once a check comes back `valid` — a result card appears with an "Apply to balance" action that adds the card's balance to the account balance shown at the top. Validation is a deterministic lookup against a 3-row fixed table in `data.ts` (`valid` / `already-applied` / `expired` / `not-found`), no network or timers simulated.

## Band-form decision

No fixed bottom band. This screen has exactly one real action (apply) gated by exactly one precondition (a valid check) — not a multi-step blocked workflow and not a selection-driven list, so per GENERATION.md §3 I took the explicitly-sanctioned "no band" option: "Check balance" sits directly under the code field, and "Apply to balance" is rendered *only* inside the valid-result card (never as a disabled control elsewhere on the screen). This also kept the code surface well clear of `payout/PayoutScreen.tsx`, which already owns the idle→confirm→processing→done band-state-machine idiom for a very similar "KRW amount + apply" shape — reusing that pattern here with the same `band*` key names would have been exactly the kind of literal-surface reuse §3 warns against.

## State machine

`entry → checked → applied`, held in the screen (not a band). Editing the code after a check drops back to `entry` so a stale valid/invalid result is never shown next to text the user has since changed. Applying is terminal: the confirmation (code, applied amount, new balance) is captured into a frozen object at success time, the input is locked (`editable={false}`) afterward, and the only way forward is an explicit "Enter a different code" reset that clears all state together — so a second redemption can never silently rewrite what the first confirmation claims.

## Accessibility / live region

One `accessibilityLiveRegion="polite"` wrapper (`liveRegionWrap`) is permanently mounted around the status area across all three phases; only the inner `accessibilityRole="alert"` text and its tone (neutral/success/warning/danger) change. It announces at the two points where action availability changes: right after a check (does "Apply" become available, and why/why not) and right after apply succeeds (new balance). No wrapper `View`/`Pressable` carries `accessible={true}`. "Check balance" only gets an `accessibilityHint` when enabled (empty-field disabled state gets none, so it never promises a lookup it won't do); "Apply to balance" is never rendered disabled at all, so there's no disabled-button hint to get wrong.

## Grep check

Searched the full `native/src` archive (not just recent rounds) for this screen's distinctive style-key and callback names before finishing: `checkButton`, `applyButton`, `statusBanner`, `codeInputWrapper`, `lookupGiftCard`, `"Redeem a gift card"`, `"Check balance"` — zero hits outside this folder. `resultCard` / `confirmationCard` do appear in a couple of unrelated evolve rounds (`r54`, `r68`, `r42`), but those are generic container-naming reuse (a "card" style block), not a signature-set collision, and `wallet`/`payout` (the likeliest balance-display collision per the task brief) share neither those names nor this screen's control-flow shape.

## Brief gaps

- The task brief didn't specify whether "Apply to balance" should also support partial application (apply less than the full card balance) or multi-card stacking in one session. I implemented full-balance-only, single-card-per-session (reset required to redeem a second code), which is the simplest honest reading of "an 'Apply to balance' terminal action" in the prompt.
- No guidance on what happens to a gift card's balance in the data model after "already-applied" — I treated it as a card that was fully consumed in the past (balance 0, fixed), not as something this screen's apply action produces; nothing in the fixed dataset transitions between statuses at runtime, consistent with the determinism rule.
- Expiry display uses a plain ISO date string (`"2027-06-30"`) rather than a formatted/localized date, since no date-formatting convention was specified elsewhere in `data.ts` patterns I could reuse without introducing `new Date()`.
