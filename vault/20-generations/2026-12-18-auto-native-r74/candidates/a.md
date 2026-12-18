# Candidate a — Appeal a Condition-Grade Downgrade

**Concept (one line):** A seller-facing screen where a seller whose item was inspection-graded below their own self-assessment (lowering the payout) reviews the exact discrepancy and inspection note, picks one of three fixed dispute reasons, optionally adds a capped-length note and a placeholder "additional photos submitted" flag, then submits — moving through a real `needsReason -> readyToSubmit -> submitted` band state machine.

**Representative heading text (for `validate.sh`):** `Appeal a Condition-Grade Downgrade`

Files:
- `native/src/evolve/r74/a/ConditionGradeAppealScreen.tsx`
- `native/src/evolve/r74/a/data.ts`

## Full-archive grep

Searched (case-insensitive) across `native/src/` and `native/screens.json` for: `appeal|dispute|condition.?grade|second.?opinion|downgrade|regrade|grade.?note|inspection note|misgrad`.

Hits included (non-exhaustive, most-relevant subset):
- `evolve/r73/a/AuthenticityAppealScreen.tsx` — "Appeal Authenticity Decision"
- `evolve/r67/c/SuspendedSellerAppealScreen.tsx` — "Appeal Your Suspended Account"
- `evolve/r32/c/AppealNegativeReviewScreen.tsx` — "Appeal This Review"
- `evolve/r61/c/DisputeResolutionOutcomeScreen.tsx` — "Dispute Resolution Outcome"
- `evolve/r60/c/DisputeEvidenceChecklistScreen.tsx` — "Dispute Evidence Checklist"
- `evolve/r28/a/AccountAppealScreen.tsx` — account-level appeal
- `evolve/r44/a/AuthenticityEscalationScreen.tsx` — authenticator triage queue (not a seller appeal)
- `evolve/r36/c/ReturnInspectionDecisionScreen.tsx` — seller accept/reject a *buyer's return*, not a grade appeal
- `condition/ConditionAssessmentScreen.tsx` — seller's **pre-listing self-grading** across 5 criteria (computed grade, no counterparty decision to contest)
- `disputes/DisputeCenterScreen.tsx` — **buyer**-side order dispute/return center with single-select reason + free text

No existing screen is specifically "a seller appeals repick's own post-inspection condition grade on one already-submitted item, to contest a payout-lowering downgrade." That exact domain was open. The three closest neighbors, and how this candidate differs:

1. **`evolve/r73/a/AuthenticityAppealScreen.tsx`** (closest structural sibling — also an "appeal," also a band state machine with a frozen-at-submit snapshot). Differences I built in deliberately:
   - Domain: authenticity *rejection* (item off-market) vs. a condition *grade* that lowered a *payout number*. The whole item framing (grade-vs-grade compare card, payout delta line) doesn't exist in r73/a.
   - Scope: r73/a's state machine has 6 phases (`unsubmitted/submitted/under_review/confirming_withdraw/withdrawn/resolved`) with a withdraw flow and a "check for decision" poll. This candidate is intentionally the simpler 3-phase machine (`needsReason/readyToSubmit/submitted`) the brief specifies — no withdraw, no polling, terminal confirmation only.
   - Selection shape: r73/a uses optional multi-select checkboxes (`EVIDENCE_OPTIONS`, `toggleEvidence`). This candidate uses a **required single-select radio** (`DISPUTE_REASONS`, `choosePressable`) — the brief's "must pick at least one of 2–3 fixed reasons" is a different (and gating) shape, not an optional evidence multi-select.
   - Code surface: all style keys, state var names, helper names, and copy were written fresh (`rail*` not `band*`, `DOWNGRADE_CASE`/`DISPUTE_REASONS` not `ITEM`/`REJECTION`/`EVIDENCE_OPTIONS`, `SubmittedAppeal`/`lockedAppeal` not `FrozenAppeal`/`frozenAppeal`, no `Announcer` component/`CASE_NUMBER` constant/`formatUsdFromCents`-identical copy wording).
   - A11y transition mechanism: r73/a isolates a `React.memo` `Announcer` driven by an explicit `announcement` string set on every handler. This candidate instead renders the current phase's headline via a `switch` inside the single live-region container, so the `alert` node is swapped (unmounted/remounted) only at the three real phase boundaries — a different (and, per the brief, preferred) implementation of the same "exactly one alert at a time" requirement, not a copy of r73/a's timer-free approach dressed up differently, and explicitly not a copy of `r36/c`'s timer-based (`ANNOUNCEMENT_LIFETIME_MS = 4000`) announcement-expiry pattern either.

2. **`evolve/r32/c/AppealNegativeReviewScreen.tsx`** — also "appeal" + band state machine, but appeals a buyer's star review via multi-select checkbox "grounds" gated by a *word-count* threshold on free text, with its own withdraw/check-for-decision states. Reason-selection shape (multi vs. single), gating logic (count-of-selection vs. word-count), and domain (review vs. grade/payout) all differ; no shared style/variable names were reused.

3. **`condition/ConditionAssessmentScreen.tsx`** — shares the "condition grade" vocabulary and the blocked/ready/confirmed band-state-machine *mechanism*, but it's a pre-listing self-assessment tool (the seller is the one computing the grade from scratch across 5 independent criteria) with no counterparty decision and no appeal; this candidate assumes repick has already assigned a grade and the seller is contesting it. I kept the mechanism (a discriminated band state) but used entirely different criteria/selection data, style keys (`rail*`/`reasonOption*` vs. `band*`/`levelChip*`), and a different gating rule (one required radio pick vs. five required ratings).

Given the mechanism-reuse is explicitly sanctioned by `GENERATION.md` §3 and the domain itself was not previously covered, I kept the assigned mechanism and differentiated the domain framing + full code surface rather than picking a different mechanism.

## Brief gaps

Things the brief left to my judgment, with what I decided and why:

1. **Exact dispute-reason option text.** Brief gave example phrasings; I used them close to verbatim (grade note inaccurate / misrepresented in listing / evidence outside ownership window) since they were explicitly offered as the intended options, and wrote the `helper` sub-copy for each from scratch (brief didn't specify helper text).
2. **Item/case specifics.** Invented a fully deterministic case: a Barbour waxed jacket, claimed "Excellent" vs. assigned "Good," inspection note "Visible scuff, left heel, 2cm. Wax finish thinning at both cuffs." (extending the brief's given example note), case ref `GR-55213`, fixed dates in Dec 2026, and a payout pair ($189.00 self-estimated → $126.00 revised) so the "lowers your payout by $X" line has a real derived number rather than a decorative one.
3. **Note field length cap.** Brief said "fixed-length note" without a number; chose `APPEAL_NOTE_MAX_LENGTH = 240` (enforced via both `maxLength` on the `TextInput` and a defensive `.slice()` in the change handler) — long enough for a real sentence or two, short enough to read as a deliberate cap rather than an open text area.
4. **"Additional photos" placeholder shape.** Brief asked for a deterministic placeholder for "additional photos submitted" state, not a real picker. Implemented as a checkbox toggle that, when on, reveals a fixed `PLACEHOLDER_PHOTO_COUNT = 2` grid of labeled placeholder tiles (reusing `tokens.color.swatch1` as the placeholder fill, consistent with how other screens in this catalog stand in for photos) — no random count, no file-system access.
5. **hitSlop.** Brief requires hitSlop sized so any touch target under 44×44 reaches 44pt. Every `Pressable` in this screen (reason rows, the photo-toggle row, both rail buttons) is laid out as a full-width row with `minHeight: 44`, so each one's actual hit area already meets 44pt without `hitSlop` padding — I deliberately did not add a decorative/unneeded `hitSlop` value just to have one, since there was no element here smaller than its own tap target to compensate for.
6. **What "Cancel" does.** The brief asks for a secondary Cancel distinct from a destructive confirm, but this is a standalone mockup screen with no navigation wired in. Rather than write an `accessibilityHint` promising navigation that doesn't exist, I made Cancel a real, local action — it clears the in-progress reason/note/photo-toggle selections and returns the band to `needsReason` — and wrote the hint to describe exactly that.
7. **Blocked-state "move forward" affordance.** The band's blocked state can't itself submit (no reason chosen yet), so its actionable button ("Choose a reason") scrolls the list to the reason options and visually flags them (`reasonListFlagged`) rather than being a disabled no-op — satisfying "when tappable, move to the next real state" without pretending to submit prematurely.
