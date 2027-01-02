# Candidate a — Pre-sale Verification Request

## Concept (one line)
A buyer about to commit to one specific high-value listing (a graded trading
card) multi-selects exactly which extra proof photos/scans they want from the
seller, sends a time-boxed request, and watches a real requested → responding
→ fulfilled/expired (or canceled) state machine with a live 48-hour countdown
and a genuine fulfilled-vs-pending checklist.

## Render-check string
`Request extra verification before you buy`
— the screen's own `accessibilityRole="header"` title, rendered verbatim,
English, and not used by any other screen in the catalog's grep hits.

## Export
`native/src/evolve/r75/a/PresaleVerificationRequestScreen.tsx`
Default export `PresaleVerificationRequestScreen` (also re-exported as a named
export of the same name at the bottom of the file, for parity with how some
sibling screens are imported — orchestrator should wire the **default**
import).

Sibling data file: `native/src/evolve/r75/a/data.ts` (listing/seller/proof-item
defs, the 48h constant, and two hand-rolled formatters — no `Intl`).

## Concrete scenario
- Listing: *2003 Topps Chrome LeBron James Rookie — PSA 10*, `LST-88214`,
  $18,400.
- Seller: Marcus Teller, `@cardvault_marcus`, 312 sales, selling since 2019.
- Proof items the buyer can request (real multi-select, not decorative):
  1. Hand-written timestamp photo (card + today's date on paper, one shot)
  2. Certification number close-up (macro shot of the PSA cert number)
  3. Holder under raking light (shows any reseal/hairline crack)
  4. Grading certificate scan (PSA certificate lookup page)
- Deadline: 48 hours, expressed once as `DEADLINE_SECONDS = 48*60*60` and
  ticked down with a real `setInterval` (never `Date.now()`/`new Date()`).
- Status genuinely driven by state: `selecting → requested → responding →
  fulfilled | expired`, plus a destructive `cancelled` branch out of
  requested/responding (see DNA section below). `responding` is entered the
  moment the first requested item comes back; `fulfilled` only when every
  requested item has; `expired` only if the countdown hits 0 first.
- Checklist is filtered to exactly the items the buyer requested
  (`requestedIds`), each row showing a fixed, deterministic "received" note
  (e.g. "Received — the cert number is sharp and matches the listing
  photos.") once fulfilled, or "Pending — waiting on the seller." until then.
- Since there's no real camera/seller backend in this harness, a "Check for
  updates" control deterministically reveals the *next* requested item from a
  fixed priority order (`FULFILLMENT_PRIORITY` in `data.ts`) — never random,
  never time-of-day-based.

## Duplication self-check (what I ran, what I found, why mine differs)
1. `Grep` across `native/src/evolve/` and `native/src/` for `veri` (case
   insensitive) → 53 files; and for
   `authenticat|certificate|escrow|proof|deadline|countdown` → 43 files.
   Skimmed the full list; read in full the three named nearest neighbors
   plus two more borderline candidates surfaced by the grep
   (`AuthenticityEscalationScreen` r44/a, `AuthenticityAppealScreen` r73/a).
2. **`SellerIdentityRecheckScreen` (r61/a)** — read in full. It's a
   completion-gated *step checklist*: a fixed `RECHECK_STEPS` array, a
   `completion: Record<StepId, boolean>` the buyer/seller marks off
   themselves, a `findBlockingStep()` helper, a `highlightedId` + `scrollToIndex`
   "jump to the step that's still blocking you" mechanic, and a single
   `submitted` boolean terminal state. My screen's state shape has none of
   that: there's no "which of my own steps haven't I finished yet" gate at
   all (any ≥1 selection is enough to send), no `findBlockingStep`/highlight/
   scroll-to-blocking code, and the core data isn't "is the account holder
   done with step N" — it's "has the *other party* (the seller) returned
   item N for *this specific listing*," driven by a ticking deadline that
   r61/a doesn't have. The only genuinely shared idiom is the generic
   "band reflects phase" convention, implemented with entirely different
   state variables (`fulfilled`/`requestedIds`/`remainingSeconds` vs
   `completion`/`submitted`).
3. **`AuthenticatorReviewQueueScreen` (r51/c)** — read in full. It's a
   staff-facing *claim lock* over a list of unrelated cases:
   `claimedCaseId: string | null`, `lockStateFor()`, `blockedCaseId`,
   "you can only hold one claim, release it to switch." There is exactly one
   buyer, one listing, one request on my screen — no queue of cases, no
   claim/release/lock-elsewhere concept, no "staff member" actor at all. Zero
   state-variable overlap.
4. **`AuthenticationCertificateScreen` (native/src/certificate)** — read in
   full. It's explicitly, by its own header comment, a *read-only completed
   result* with a persistent share/download action bar and no state machine
   ("a state-machine 'why blocked' band would misrepresent that: nothing
   here is blocked"). My screen is the opposite case on purpose: everything
   *is* genuinely blocked/in-flight until fulfilled or expired, so a real
   state-machine band is the correct choice here, not a borrowed pattern —
   and the certificate screen has no countdown, no multi-select, no
   fulfilled/pending checklist at all, just a fixed array of already-decided
   checkpoints.
5. Also skimmed **`AuthenticityEscalationScreen` (r44/a)** — buyer-initiated,
   but *post-purchase* (item already received, suspected counterfeit, builds
   a dispute case against a completed order) — and
   **`AuthenticityAppealScreen` (r73/a)** — *seller's* appeal of an
   already-failed authenticity check. Neither is pre-sale, neither is
   buyer-requesting-proof-before-paying; both confirmed by their own header
   comments to be anchored to a different moment in the order lifecycle than
   mine (before any money changes hands, on an unpurchased listing).
6. Honest conclusion: no near-duplicate found. The closest real overlap is
   generic DNA conventions (StyleSheet token usage, the state-machine-band
   idiom, destructive-confirm-in-place), not a shared concrete implementation
   shape with any of the five screens read above.

## hitSlop arithmetic
No `hitSlop` was added, and none was needed: every `Pressable` on this screen
already has a native touch target ≥ 44×44pt without one.
- Proof-selection rows (`styles.proofRow`): `minHeight: 44`, full content
  width (row spans the list's content width minus 2×`space(5)`=40pt gutters,
  i.e. hundreds of px wide on any device) — the 22×22 checkbox glyph is
  decorative and sits *inside* this one big Pressable, not a separate tap
  target.
- Band CTAs (`bandCta`, `bandCancelButton`, `bandConfirmButton`,
  `checkUpdatesButton`): `minHeight: 48` or `44`, and each spans at least its
  text's intrinsic width plus `space(4)` horizontal padding on each side —
  comfortably over 44pt in both dimensions.
- The checklist's 22×22 status marker (`styles.marker`) is a plain `View`,
  not a `Pressable` — it carries only an `accessibilityLabel` for VoiceOver/
  TalkBack to read ("Received"/"Pending"), so the 44×44 rule doesn't apply to
  it at all.

## 브리프에 없던 것
1. **What**: Whether to add any state beyond the brief's literal
   `requested → responding → fulfilled/expired`.
   **Decided**: added a destructive `cancelled` phase, reachable only from
   `requested`/`responding`, via a Cancel/Confirm two-button row that
   replaces the band's normal action in place (no native `Alert`).
   **Why**: the brief's own DNA section names this *exact* scenario
   ("canceling a verification request after the seller has already started
   responding") as the worked example of the destructive-confirmation
   pattern — leaving it out would have skipped a requirement that was
   already pointed at this exact screen.
2. **What**: How to make the countdown/status "genuinely driven by real
   state" without any clock read or randomness.
   **Decided**: a real `setInterval`-driven integer countdown (pure
   arithmetic, no `Date.now`) for the deadline, plus a manual, deterministic
   "Check for updates" control that reveals the next proof item from a fixed
   priority array one tap at a time, instead of either a static label or a
   hidden random/clock-based reveal.
   **Why**: lets the buyer actually see `requested → responding → fulfilled`
   happen without requiring a real 48-hour wait in a design review, while
   keeping every value reproducible run to run.
3. **What**: The concrete item/seller/proof-item set (none of this was
   specified).
   **Decided**: a graded trading card (PSA 10 rookie card, $18,400) from a
   named seller, with 4 concrete proof types (timestamp photo, cert-number
   macro, raking-light photo, certificate scan).
   **Why**: picked a category where buyer-side extra verification is a real,
   well-known practice (slab reseal/crack and cert-mismatch fraud), distinct
   from the bags/sneakers implied elsewhere in the catalog, and each proof
   type maps to an actual, checkable risk rather than being generic "send
   more photos" filler.
4. **What**: Whether the post-send checklist should show all 4 proof-item
   defs (with greyed "not requested" rows for the ones the buyer skipped) or
   only the ones actually requested.
   **Decided**: filter to exactly `requestedIds`, in the same fixed order as
   the picker.
   **Why**: the brief describes the checklist as being of what the buyer
   "requested" specifically; showing unrequested items as extra rows would
   misrepresent what the seller was actually asked for.
5. **What**: What "Mark Ready to Purchase" should actually do, given this
   screen has no router/checkout wired up in this harness.
   **Decided**: it only flips a local `proceeded` boolean, turning the band
   into a read-only confirmation with a "View Checklist" action (scrolls the
   list back to the top) — it never claims to navigate anywhere.
   **Why**: the accessibility rule against promising an action a control
   doesn't perform applies just as much to an implied navigation as to an
   `accessibilityHint`; with no real destination to go to, the honest choice
   is a local, truthful state change.

## Accessibility notes worth flagging to reviewers
- Exactly one `accessibilityLiveRegion="polite"` container exists on the
  screen (the `StatusBand`), and it is permanently mounted across every
  phase. The 0-selected state collapses it via `height: 0` +
  `overflow: "hidden"` on the container and `fontSize: 0` on the live-region
  `Text`, per the layout-zeroing technique called out in the brief, rather
  than conditionally unmounting it.
- `StatusBand` is a separate `React.memo`'d component that receives only
  primitives and `useCallback`-stabilized handlers — specifically, it never
  receives the per-second `remainingSeconds` countdown. That countdown lives
  in the header as plain, non-alert text. This was a deliberate structural
  choice (mirroring the `Announcer`-isolation pattern `AuthenticityAppealScreen`
  r73/a used for the same reason) to make sure the band's
  `accessibilityRole="alert"` text re-renders — and thus gets re-announced —
  only on a genuine selection-count or phase/fulfillment transition, never
  on the screen's own once-a-second re-render from the ticking clock.
- No wrapper `View`/`Pressable` on this screen sets a blanket `accessible`
  prop over interactive children; the one `accessible` usage (the checklist
  status marker) is a leaf node with no children.
