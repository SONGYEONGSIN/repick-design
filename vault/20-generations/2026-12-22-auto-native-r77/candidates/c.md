CoListingRevenueSplitScreen — two independent sellers agree a percentage revenue split and a partner on one jointly-listed item, gated by a 3-point blocked-workflow band (terms incomplete → pending partner sign-off → cleared to publish → live).

## 브리프에 없던 것

① **Whether the two share steppers should be linked (auto-complementary) or independent.** A single slider where moving one side automatically moves the other can never actually be "invalid" — it always sums to 100 by construction, which would make the "doesn't sum to 100%" blocking condition in the brief impossible to ever trigger.
   → **Decided:** two fully independent steppers (+/- 5pp each), so the pair can genuinely drift off 100%.
   → **Why:** the brief explicitly names "doesn't sum to 100" as a real blocking condition the band must be able to state and recover from — that only means something if disagreement is actually reachable. It also mirrors a believable real mistake (each seller proposes their own number without checking the other's).

② **What the band's tap does in the "awaiting partner acceptance" stage**, since the initiator can't force a second real person to respond inside a single-player mock screen, and GENERATION.md explicitly says this transition must be deterministic/user-triggered, not a timer.
   → **Decided:** the primary band button in that stage reads "Mark partner signed off" — framed as the initiator recording that sign-off happened (e.g. over a call/text outside the app), not as literally impersonating the partner.
   → **Why:** keeps the mechanism deterministic and tap-driven per the DNA rule while still reading as a plausible real feature (many marketplace flows let one party record an offline confirmation) rather than an obviously-fake "pretend to be the other person" button.

③ **Whether to let a sent request be withdrawn**, since the catalog's both-platform rows call out confirming destructive/consequential actions, and a sent co-listing request to a named partner is exactly that.
   → **Decided:** added a secondary "Cancel request" control visible only in the pending-sign-off stage, which opens an inline Keep-waiting/Withdraw-request confirmation row before clearing the partner (reverting the machine to "terms incomplete").
   → **Why:** the brief's 3-state description doesn't mention cancellation at all, but leaving a sent request with no way back would be a dead end the moment a seller picks the wrong partner, and the reference catalog directly flags this exact kind of action as needing confirmation.
