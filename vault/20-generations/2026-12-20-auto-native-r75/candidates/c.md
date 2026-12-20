# Candidate c — Transfer listing ownership

**One-line concept**: A per-listing ownership handoff screen — the sender picks
a different, independent seller account from a filtered directory, confirms
through a weighty two-button review surface, and the request then lives as a
real `pending` state with a visible cancel-while-pending affordance, until it
resolves to a terminal, persistent record (`transferred` / `declined` /
`expired` / `cancelled`) that no longer reuses the pending band's shape.

**Render-check string** (visible on first render, phase `idle`):
`Transfer listing ownership`
(header text, `accessibilityRole="header"`)

**Export**: default export, function component `TransferListingOwnershipScreen`,
in `native/src/evolve/r75/c/TransferListingOwnershipScreen.tsx`. Deterministic
dummy data and the `formatWon` / `filterRecipients` helpers live in the sibling
`native/src/evolve/r75/c/data.ts`.

## Duplication self-check

Grepped `native/src/evolve/` and `native/src/` (case-insensitive) for
`merge`, `transfer`, `ownership`, `co-?seller`, `account`. 89 hits under
`evolve/`, 14 under the non-evolve tree. The two closest-named neighbors
named in the brief:

- `native/src/evolve/r71/c/MergeDuplicateAccountsScreen.tsx` — folds an
  **older account belonging to the same verified identity** into the
  account you're currently using: everything (all listings, all reviews,
  the whole balance) moves, and the old account closes permanently. One
  fixed bottom band drives three states (idle / confirming / done) and the
  "done" state is a frozen snapshot that never recomputes from cleared
  selection state.
- `native/src/evolve/r65/b/CoSellerTeamAccessScreen.tsx` — manages
  **shared access to one account** (owner/full/listing-only/view-only
  tiers for helpers); nothing ever changes which account owns anything.
  Removal confirmation happens inline per-row, not in a bottom band, and
  there is exactly one `confirmingMemberId` at a time.

My screen is neither: it moves **one specific listing** (not the whole
account, not just access) to a **separate account the sender does not
control** (not a duplicate of the same identity, not a helper on the same
account), and that handoff requires the recipient's own acceptance before
anything happens — not a symmetric "owner decides and it's done" merge, and
not a reversible-anytime access grant.

**Code-shape check**, since the prior round's miss was copying a named
neighbor's implementation shape after correctly naming it in prose:

- State variables differ in kind, not just name: Merge uses
  `pickedId` / `closedIds[]` / `lastReceipt` (a frozen snapshot object) over
  a single always-mounted band. CoSeller uses `roster[]` /
  `confirmingMemberId` with no band, confirmation inline per-row. Mine uses
  a five-value `Phase` enum (`idle | initiated | pending | cancelling |
  cancelled`) plus `selectedId` / `query`, and it is the *phase*, not a
  snapshot object or a per-row id, that decides which of five mutually
  exclusive panels renders — closer to a literal state machine than either
  neighbor's shape.
- Neither neighbor has a pending/awaiting-response state at all — both
  resolve synchronously on confirm. Mine introduces `pending` (with a real
  countdown to a fixed expiry) and a *second* confirm step (`cancelling`)
  nested inside the already-sent state, which doesn't exist in either
  neighbor.
- Style keys are written fresh for this screen: `reviewPanel` /
  `reviewSentence`, `pendingPanel` / `pendingSentence`,
  `cancelWhilePendingButton`, `cancelSubPanel` / `cancelSentence`,
  `recordPanel` / `recordSentence`, `statusPill*` family, `historyRow`. None
  of these reuse Merge's `band` / `bandConfirming` / `bandDoneStyle` /
  `bandButtonGhost` / `bandButtonDanger` names or CoSeller's `memberCard` /
  `confirmBlock` / `confirmDangerButton` names — checked by direct string
  comparison against both files while writing styles.ts, not just by
  picking different label text.
- `formatWon`'s digit-grouping helper is regex-based
  (`replace(/\B(?=(\d{3})+(?!\d))/g, ",")`) rather than Merge's
  hand-rolled character loop — same repo-wide "KRW" prefix convention (per
  Merge's own `GENERATION.md §1/Q38` note about not placing the ₩ glyph next
  to tabular-nums), different implementation.

No near-duplication found. If anything, the honest risk flagged below is
that the *general* pending-band-with-cancel shape is a legitimately reusable
pattern across "weighty two-step confirm" screens in this archive (e.g.
destructive-action bands elsewhere) — I kept the specific wording, the five
named phases, and every style key original to this screen rather than
reusing any neighbor's vocabulary.

## Touch target / hitSlop arithmetic

No `hitSlop` used anywhere in this screen. Every `Pressable` is sized to
`minHeight: 44` (and `minWidth: 44` where the button could otherwise be
narrower than its label, e.g. `cancelWhilePendingButton`) directly via
`StyleSheet`, so there's no hitSlop arithmetic to do — the visual hit area
itself is already ≥44×44pt. Recipient rows (`recipientRow`) get
`minHeight: 44` plus `padding: SP(4)` (16pt) top/bottom, so their true
rendered height is well over 44pt once the three lines of text are laid out.

## 브리프에 없던 것

- **How the recipient's own acceptance/decline gets represented at all.**
  The sender's screen can never legitimately trigger "accepted" or
  "declined" itself — only the recipient or the clock can. Rather than
  fake that with a "simulate recipient" button (which would misrepresent
  what's actually wired up), I split the screen into an interactive
  *active* flow (idle → initiated → pending → cancelling → cancelled, all
  genuinely reachable by the sender's own taps) and a static, read-only
  "Past transfer requests" history section that supplies real examples of
  `transferred`, `declined`, and `expired` as already-resolved records.
  Both paths render through the same `TransferRecordStatus` union and the
  same status-pill styling function, so the full state space is exercised
  by real code, even though only a subset is live-interactive in this
  demo.
- **Whether picking a different recipient while still in `initiated`
  should restart the confirm text or just swap it in place.** I chose to
  let re-tapping a different row while `initiated` simply replace
  `selectedId` and re-render the same review panel with the new name,
  rather than forcing the user back to `idle` first — it reads as "change
  your mind about who" rather than two separate actions, and avoids an
  extra round trip through the directory.
- **Whether cancelling a pending request deserves its own two-button
  confirm, or whether one tap on "Cancel request" should cancel
  immediately.** The listing itself isn't at risk from cancelling (unlike
  sending, which is the irreversible step), so a single Alert-style popup
  would arguably be overkill — but DNA explicitly calls out that
  "cancel-while-pending... deserves the same treatment," so I added the
  second `cancelling` phase with its own live-region two-button panel
  rather than a bare single-tap cancel, trading a slightly longer flow for
  consistency with the irreversible-send pattern.
- **Whether `accessibilityRole="alert"` belongs on the `idle → initiated`
  transition (picking a recipient) at all**, since that transition doesn't
  change the transfer's real lifecycle status (it's still "nothing sent
  yet"). I decided it should get `alert`, reading the DNA note about
  "sending the transfer request... should turn the confirming surface
  itself into a two-button row... with the confirmation sentence read by
  the same live region" as describing exactly this surface (the
  pre-send review, not only the post-send pending state) — but this was a
  genuine judgment call, not something the DNA states unambiguously by
  name the way it does for `initiated→pending`.
- **Whether "Past transfer requests" needed its own `FlatList`** the way
  the brief emphasizes for "the recipient directory/any real list." I used
  a plain `.map()` for the four fixed history rows instead, nested inside
  the main screen's single `FlatList`'s `ListFooterComponent`, to avoid
  nesting a second vertical `FlatList` inside the first (a real RN
  virtualization warning) — the recipient directory keeps the `FlatList`
  since it's the list that actually benefits from filtering/virtualization
  and is the one the brief names explicitly.

## What I did not build

A live push/notification simulation of the recipient's device, and an
"undo within N seconds after sending" grace window — the brief's cooling-off
affordance is explicitly scoped to "while pending" (before acceptance), and
I kept it there rather than adding an extra non-requested grace period on
top of the already-real pending-cancel mechanic.
