# Candidate c — Automatic Relisting Rules

A seller settings screen listing standing auto-relist rules (trigger + discount + toggle) with an inline builder that previews the rule sentence before saving.

## 브리프에 없던 것

1. ① The fixed set of "days unsold" trigger options ② 7 / 14 / 30 / 60 days ③ Brief said "pick trigger: days-unsold threshold from a fixed set of options" without naming them; chose a geometric-ish spread (roughly doubling) that covers "barely stale" through "long dead" listings, an arbitrary but internally consistent choice since no other screen in this project defines a relisting cadence.

2. ① The fixed set of discount options ② Original price (0%) / 10% off / 20% off / 30% off ③ Brief said "pick discount: fixed percentage options" without naming them; included a 0%-off "relist at original price" option because the brief's own worked example ("Relist at original price after 30 days") implies 0% must be a selectable option, not just a derived default — so 0 had to be a real, selectable value, not an implicit absence of a rule.

3. ① How to represent "discount 0%" as a real selection internally, since 0 is JS-falsy ② Modeled `draftDiscountPercent` as `number | null` and gated validity on `!== null`, never on truthiness ③ A plain `!draftDiscountPercent` guard would wrongly treat "Original price" (0) as "nothing chosen yet," silently blocking the one rule type the brief's own example relies on — general defensive practice for optional-numeric form fields, not borrowed from any other screen.

4. ① The on/off toggle's visual form, since the RN idiom list has no `Switch` component ② Built a custom two-state track + thumb using `View`/`Pressable` (accent fill + white thumb when on, bordered/faint when off), with a 44×44 `Pressable` hit-area wrapping a smaller 44×24 visual track ③ Brief's RN idioms only license `View/Text/Pressable/FlatList/SafeAreaView/StyleSheet`; built the switch from those primitives with `accessibilityRole="switch"` + `accessibilityState.checked`, following the general practice of decoupling a small visual control's touch target from its hit box.

5. ① Whether rules can be deleted once added ② Left deletion out of scope — rules can only be toggled on/off, not removed ③ The brief's shape description only mentions "each rule showing its trigger condition + discount + a toggle" plus an add flow; no delete was requested, and toggling off already covers "I don't want this rule active anymore" without adding an undiscussed destructive action.

6. ① Whether adding a rule needed the heavier blocker-naming bottom-band state machine from the previous (discarded) wizard domain ② Used a plain disabled/enabled "Save Rule" button instead, enabled only once both a trigger and a discount are chosen ③ The reassignment brief explicitly said this domain is "closer to a settings/list-management screen with an inline rule-builder, not a multi-step wizard-to-tracking-view," so the heavier band mechanic from the deleted draft was deliberately not reused here.

7. ① Whether to promote the "rule added" moment with the single live-region+alert pairing the DNA rules ask for on terminal transitions ② Added one `accessibilityLiveRegion="polite"` banner (with `accessibilityRole="alert"` text) that appears only once, when a new rule is saved, and is not paired with any other live region on screen ③ Saving a new rule is the screen's one genuine terminal transition (list state changes, builder closes); toggling an existing rule is a simple, already-self-describing switch flip and doesn't need a second live region, keeping to "exactly once per transition, not stacked."
