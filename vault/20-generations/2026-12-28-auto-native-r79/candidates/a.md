# Candidate a — Request a Replacement Part

## Concept
A buyer whose delivered item arrived mostly intact but with one or more
specific parts missing or damaged — a knob, a shelf, a set of wheels — opens
this screen, reviews that item's known bill-of-components checklist, flags
only the part(s) actually affected (as "Missing" or "Damaged," with an
optional quantity for parts the order included more than one of, and an
optional note), and sends a single combined replacement-part request instead
of returning the whole item. A bottom contextual bar appears only once at
least one part is flagged, announcing the running count, and sending the
request appends a new "Pending review" record to the visible "Your
replacement requests" history list below — which already shows one earlier,
already-delivered request for this same order, so the screen isn't a blank
slate on first load.

## Full-archive dedup grep performed
Grepped the full `native/src/evolve/` tree and the production `native/src/`
tree for `replacement|missing part|broken part|spare part|component`
(case-insensitive) and separately globbed every `*Screen.tsx` under
`native/src/evolve/` to scan titles/headers. No existing screen is "request a
replacement part for one broken/missing component" — the closest neighbors
are domain-adjacent but materially different:
- `evolve/r65/a/RepairServiceRequestScreen.tsx` — a *seller* picking a
  repair/refurbishment *service* for an item that failed to sell, not a
  buyer requesting a spare part for a delivered order.
- `evolve/r70/a/WarrantyClaimSubmissionScreen.tsx` and
  `evolve/r26/a/WarrantyClaimScreen.tsx` — buyer-filed warranty claims
  against a whole item's defect/remedy/refund, structured as a mandatory
  blocked multi-step form (eligibility + category + evidence + note, all
  required in sequence). My screen has no such sequential gate at all — it's
  an open-ended multi-select from a fixed parts checklist.
- `evolve/r55/a/DeliveryProblemResolverScreen.tsx` — a branching
  decision-tree triage flow for delivery problems in general (lost, late,
  wrong item...), not a parts checklist.
- `evolve/r28/c/ShippingProtectionClaimScreen.tsx`, `r36/c`
  `ReturnInspectionDecisionScreen.tsx`, `r38/c`
  `ReturnShippingLabelScreen.tsx`, `r60/c`
  `DisputeEvidenceChecklistScreen.tsx` — all return/dispute flows for the
  whole item or shipment, not a single-component replacement-part request.

Also re-verified my own helper/constant names and style keys (`requestBar`,
`sentNotice`, `STEPPER_HIT_SLOP`, `pluralizePart`, `FlaggedMap`, `handleSend`)
against the whole `native/src/evolve/` tree — no literal collisions. Proceeded
with the original domain; no pivot was needed.

## 브리프에 없던 것
1. **Which of the three documented band shapes to use** — the brief leaves
   this to the screen's own nature. I picked the selection-count-derived
   contextual bar (GENERATION.md §3's third shape) because flagging parts is
   "pick zero or more things from a fixed list," not a mandatory sequential
   gate — unlike the two nearest domain neighbors found in dedup
   (`RepairServiceRequestScreen`, `WarrantyClaimSubmissionScreen`), which are
   both genuinely gated blocked-workflows and already own that shape's key
   names. Deliberately wrote my own key names (`requestBar`/`sentNotice`
   instead of `band`/`bandBlocked`) and control flow (no `jumpTo` scroll
   helper at all, since there's no blocked field to jump to).
2. **How to keep "exactly one live region" true while also satisfying the
   shape-3 rule that the bar must not exist at selection-count 0** — the
   brief's a11y rule and band rule pull in different directions once you
   want a post-submit confirmation (which by definition fires right as the
   count returns to 0). Resolved it the way `evolve/r51/b`'s
   `MergeStatusBar`/`MergedShipmentBanner` pair establishes as sanctioned
   precedent: two mutually-exclusive branches (`selectedCount > 0` renders
   the bar, `lastSent !== null` renders the confirmation strip instead), so
   only one live-region container is ever mounted. Implemented as a single
   inline if/else-if in this screen file rather than as two separate
   exported components, and with entirely different copy/visual treatment
   (success-tinted strip with a `Dismiss` button, not an `Undo`), to keep the
   code surface distinct from that precedent.
3. **Whether to require a note before a "Damaged" flag can be sent** — I
   considered making a note mandatory for damaged (but not missing) parts,
   which would have turned this into a partially-blocked workflow. Decided
   against it: it would blur the band-shape boundary (mixing shape-1's
   per-field gating into a shape-3 screen) and add a secondary "ready vs
   blocked within the flagged set" state that the brief never asked for and
   that increases bug surface (per the lesson about verifying every preset/
   state actually behaves as claimed). Notes are optional for both issue
   types; the bar's count simply equals how many components are flagged.
4. **What determines whether a component gets a quantity stepper** — decided
   it should appear only when that component's `includedQty > 1` (e.g. the 4
   caster wheels, the 3 burner knobs), since asking "how many of 1" for a
   single-unit part like the igniter knob is meaningless and would just be
   visual noise. Arbitrary threshold (`> 1`), chosen for plain correctness
   rather than any convention found elsewhere.
5. **Single combined request vs. one request per flagged part** — chose to
   bundle every flagged part into one `RequestRecord` per submission (one
   ticket covering N parts), matching how a real replacement-parts request
   to a seller/platform would actually be filed as one case, rather than
   spamming N separate tickets. This also keeps the submit handler's
   list-update honest against its own confirmation copy ("now listed under
   Your replacement requests below") — the new record is prepended into the
   same `requestHistory` state array the FlatList actually renders, not a
   separate boolean flag.
