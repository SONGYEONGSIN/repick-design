// native/src/evolve/r74/a/data.ts — auto-native-r74 candidate a.
//
// Domain: "Appeal a Condition-Grade Downgrade" — repick's own inspection team
// graded a submitted item lower than the seller's self-assessment, which
// lowers the computed payout. This case fixes the seller's claimed grade
// ("Excellent"), repick's assigned grade ("Good"), and the specific
// inspection note that caused the downgrade, plus a fixed 3-option set of
// dispute reasons, a capped-length note field, and a deterministic
// placeholder for "additional photos submitted" (no real camera/picker).
//
// Differentiated from the catalog's other appeal/dispute/grading screens
// (checked via full-archive grep before writing this):
//   - evolve/r73/a AuthenticityAppealScreen — appeals a REJECTION (item kept
//     off-market) from the authentication team, not a GRADE/payout number
//     from the inspection team. That screen also models withdraw +
//     check-for-decision polling states; this one is scoped to the simpler
//     3-state machine the brief asks for (review → ready → submitted), with
//     no withdraw/poll states.
//   - evolve/r32/c AppealNegativeReviewScreen — appeals a buyer-left star
//     review via multi-select checkboxes + a word-count-gated free text
//     field, not a single-select reason for a graded payout discrepancy.
//   - evolve/r67/c SuspendedSellerAppealScreen — account-level suspension,
//     not a single item's grade.
//   - condition/ConditionAssessmentScreen — a seller's PRE-listing
//     self-grading across five independent criteria (no appeal, no
//     counterparty decision to contest).
//   - disputes/DisputeCenterScreen — a BUYER's post-purchase return/dispute
//     against a completed order, not a SELLER's appeal of repick's own
//     inspection grade on an in-process submission.
// Mechanism reuse (a blocked/ready/submitted band state machine) is
// intentional per GENERATION.md §3; the names, copy, and data shape below
// are written fresh for this screen rather than copied from any of those.
//
// Everything below is fixed/deterministic — no Math.random, no Date.now(),
// no argument-less new Date().

export type ConditionGrade = "Excellent" | "Very Good" | "Good" | "Fair";

export type DisputeReasonId =
  | "note_inaccurate"
  | "misrepresented_in_listing"
  | "evidence_outside_ownership";

export type DisputeReasonOption = {
  id: DisputeReasonId;
  label: string;
  helper: string;
};

export const DOWNGRADE_CASE = {
  caseRef: "GR-55213",
  itemId: "LST-90244",
  itemTitle: "Barbour Beaufort Waxed Jacket, Size L",
  itemDetailLine: "Olive waxed cotton · corduroy collar · size L",
  // deterministic index into tokens.color.swatch1/2/3 — stands in for a photo
  swatchIndex: 1 as 1 | 2 | 3,
  claimedGrade: "Excellent" as ConditionGrade,
  assignedGrade: "Good" as ConditionGrade,
  inspectionNote:
    "Visible scuff, left heel, 2cm. Wax finish thinning at both cuffs.",
  inspectorLabel: "Repick Inspection Team",
  inspectedOnLabel: "Dec 16, 2026",
  submittedOnLabel: "Dec 12, 2026",
  // payout as self-assessed vs. the lower payout after the inspection grade
  sellerEstimatedPayoutCents: 18900,
  revisedPayoutCents: 12600,
  appealWindowClosesLabel: "Dec 23, 2026",
};

export const DISPUTE_REASONS: DisputeReasonOption[] = [
  {
    id: "note_inaccurate",
    label: "I believe the grade note is inaccurate",
    helper:
      "The scuff or wear described doesn't match the item you shipped.",
  },
  {
    id: "misrepresented_in_listing",
    label: "Item condition was misrepresented in the listing, not mine",
    helper:
      "The flaw was already disclosed in your own listing photos or text.",
  },
  {
    id: "evidence_outside_ownership",
    label:
      "I have photo evidence the issue predates or postdates my ownership",
    helper: "You can show the item left your hands without this flaw.",
  },
];

export const APPEAL_NOTE_MAX_LENGTH = 240;

// This mockup has no camera/file picker. Toggling "additional photos" just
// reveals this fixed count instead of opening one — a deterministic
// placeholder for that submitted-evidence state, per the brief.
export const PLACEHOLDER_PHOTO_COUNT = 2;

// Hand-rolled (no Intl/toLocaleString -- Hermes Intl coverage varies by
// build), using a right-to-left regex thousands-separator insert rather
// than a manual digit-position loop.
export function formatUsdFromCents(cents: number): string {
  const negative = cents < 0;
  const wholeCents = Math.round(Math.abs(cents));
  const wholeDollars = Math.trunc(wholeCents / 100).toString();
  const remainderCents = (wholeCents % 100).toString().padStart(2, "0");
  const withThousands = wholeDollars.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  return `${negative ? "-" : ""}$${withThousands}.${remainderCents}`;
}
