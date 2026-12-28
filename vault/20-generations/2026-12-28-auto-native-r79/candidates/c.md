# Candidate c — Convert to a Business Seller Account

## Concept
A seller-settings screen that walks an Individual seller through converting to a Business seller
account. It is modeled as a genuine state machine — `ineligible -> incomplete -> ready -> confirming
-> converted` — not a free-floating form: an eligibility checklist (account standing, identity
verification, minimum account age, and an explicit "no minimum sales history required" item) gates
whether the required business fields (legal business name, business type, EIN, business address) are
even shown; once every field is filled the bottom band becomes a "Review and convert" action; pressing
it turns the screen's single live-region banner into a Cancel/Confirm two-button step, since conversion
is irreversible; confirming flips the account-type badge from "Individual" to "Business" and the
standing before/after comparison table (fee schedule, listing limits, bulk tools, payout cadence, buyer
invoices, storefront branding) re-labels its two columns from "current vs. after converting" to
"before vs. now," so the same data answers "why convert" before the fact and "what changed" after it.

## Full-archive dedup grep performed
Grepped `native/src` (both `evolve/` and production) for `business seller|business account|convert
account|account type|Individual vs Business|upgrade seller|seller tier|professional seller`
(case-insensitive). Hits: `r56/c/SellerTierProgressScreen.tsx` (progress toward volume/rating tiers —
no conversion, no required-fields form, no irreversible action), `r44/c/components.tsx` (a seller-badge
tracker, unrelated), and `r61/b/data.ts` (an incidental string, unrelated). No existing screen models
account-type conversion, a legal-name/tax-ID/business-address intake, or an eligibility-gated
irreversible upgrade, so the domain was clear to proceed with.

Specifically re-checked `r76/a/SellerTaxWithholdingCertificationScreen.tsx` (Submit Seller Tax
Withholding Information) for structural duplication, since both are seller-status-change forms with
required legal/tax fields gating a fixed bottom band:
- r76/a models a **repeatable** state machine (`not_submitted -> pending -> verified` with a
  `rejected -> pending` resubmission loop) that a seller can cycle through multiple times; this screen's
  `converted` phase is **terminal** — no handler anywhere transitions it backward, and Cancel from the
  confirm step only returns to the editable form, never reopens a completed conversion.
- r76/a's payoff is a status pill (held funds released on verification); this screen's payoff is a
  standing before/after comparison table that is present on-screen both before and after the
  conversion, re-labeled, which r76/a has no equivalent of.
- r76/a's destructive-style confirmation is never used (it has no irreversible step — resubmission is
  always possible); this screen is the one that actually needed the Cancel/Confirm two-button pattern,
  applied to the account conversion itself.
- r76/a's "jump to next incomplete field" captures a single `onLayout.y` relative to the field's
  immediate parent View and clears a highlight via a `HIGHLIGHT_DURATION_MS` (1600ms, reused verbatim in
  two other older evolve screens) + `setTimeout`/ref-clear idiom. This screen deliberately does neither:
  it jumps using `measureLayout` against the ScrollView node directly (correct regardless of how much
  sibling content sits above the field inside the real scroll content), and clears the field highlight
  when the field's own validity turns true — driven by the edit itself, not a timer — so there is no
  `HIGHLIGHT_DURATION_MS`-shaped constant or timeout-clear control flow anywhere in this file.

Also grepped `native/src/evolve` for `HIGHLIGHT_DURATION_MS` before writing: found it defined
identically (`= 1600`) in `r34/a`, `r45/b`, and `r76/a`. Confirmed this screen does not add a fourth copy
of that name/value/pattern.

## 브리프에 없던 것
1. **Whether eligibility can actually block the account, or is just informational** — the brief's own
   parenthetical ("minimum sales history or none required") reads like eligibility might be trivial for
   most sellers. I modeled it as a real derived gate (`isEligible = every requirement.met`) computed from
   account-standing data (open disputes, identity verification, account age ≥ 30 days), plus one
   requirement that is explicitly "no minimum sales history required" so the brief's own parenthetical
   is represented as a passing checklist item rather than silently assumed. This seller's dummy data
   satisfies all four, so the demo walks the full happy path, but the `ineligible` branch is genuinely
   evaluated code, not a dead state — chosen this way because leaving it unreachable in every dummy run
   would make "ineligible" a decorative label rather than a real part of the state machine the brief
   asked for.
2. **What "business address" and "tax ID" actually require as input shape** — the brief names these as
   required fields but not their format. I used a single free-text multiline field for the address
   (street/city/state/ZIP as one block, not four separate inputs) to keep the form to four fields rather
   than seven, and a 9-digit EIN with digit-only filtering but no live hyphen-insertion formatting (unlike
   the SSN-style auto-formatting in `r76/a`), both to keep the form shorter and to avoid duplicating that
   screen's exact input-formatting helper function.
3. **What "different fee schedule" and "bulk tools unlocked" concretely are** — the brief names these as
   categories, not values. I picked six comparison rows (final value fee 12.5%→9.0%, listing limit
   50→unlimited, bulk tools none→bulk relist/price-drop, payout weekly→daily, buyer invoices
   none→itemized, storefront standard→custom branding) with deliberately distinct individual/business
   values in every row, specifically so the before/after table reads as a real comparison rather than a
   repeated placeholder value.
4. **Whether to color the Confirm button as destructive (red)** — the brief's own framing ("irreversible
   account-type conversion") and the lesson to treat it like a destructive-action confirm both point
   toward the red/danger styling other screens use for true deletions (e.g. `r64/a` Account Deletion).
   I used the accent color instead: converting to Business is a positive upgrade the seller is opting
   into, not a punitive action, so red risked miscommunicating the action's valence even though the
   Cancel/Confirm two-button mechanism, live-region wiring, and "can't be undone" copy are all still
   present exactly as the destructive-confirm pattern requires.
5. **Whether the eligibility checklist and comparison table should still be visible after conversion** —
   I hid the eligibility section once `converted` (it's moot — the seller already passed it) but kept the
   comparison table visible with its columns relabeled "Before"/"Now" instead of removing it, since the
   screen's own confirmation copy promises the seller can see what changed, and that promise has to be
   backed by an actual state change (the account-type badge and the table's relabeled columns), not just
   a toast.
