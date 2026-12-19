// native/src/evolve/r70/a/data.ts — auto-native-r70 candidate a: Warranty Claim Submission.
//
// Deterministic dummy data only (no Math.random / Date.now / bare new Date), per
// native/GENERATION.md §5.

export type IssueCategoryId =
  | "zipper"
  | "seam"
  | "hardware"
  | "water"
  | "other";

export type IssueCategory = {
  id: IssueCategoryId;
  label: string;
  helper: string;
};

export const CLAIMED_ITEM = {
  id: "ord-71940",
  name: "Aether Pro 65L Trail Backpack",
  orderId: "ORD-71940",
  purchasedLabel: "Purchased Mar 2, 2026",
  priceLabel: "KRW 189,000",
  warrantyWindowLabel: "2-year warranty — covered through Mar 2, 2028",
};

export const ISSUE_CATEGORIES: IssueCategory[] = [
  {
    id: "zipper",
    label: "Zipper or closure failure",
    helper: "Main zipper, pocket zipper, or buckle won't stay closed",
  },
  {
    id: "seam",
    label: "Seam separation",
    helper: "Stitching has come apart along a seam or strap join",
  },
  {
    id: "hardware",
    label: "Hardware defect",
    helper: "Clasp, strap adjuster, or frame hardware is cracked or broken",
  },
  {
    id: "water",
    label: "Water resistance failure",
    helper: "Interior stayed wet after normal exposure to rain",
  },
  {
    id: "other",
    label: "Other defect",
    helper: "Something else not listed above",
  },
];

export const MIN_EVIDENCE_SHOTS = 2;
export const MAX_EVIDENCE_SHOTS = 5;

export const MIN_ISSUE_NOTE_CHARS = 25;
export const MAX_ISSUE_NOTE_CHARS = 280;

export const CASE_REFERENCE = "WC-55102";
export const SUBMITTED_ON_LABEL = "Dec 10, 2026";
export const REVIEW_ETA_LABEL = "Expect a decision by Dec 17, 2026";
