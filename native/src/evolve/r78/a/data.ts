// native/src/evolve/r78/a/data.ts
//
// Deterministic dummy data for the Takedown Fee Waiver Request screen.
// No Math.random, no Date.now(), no bare `new Date()` — every id, amount
// and date below is a fixed literal.

export interface RemovalCase {
  id: string;
  listingTitle: string;
  removalReasonLabel: string;
  removedOnLabel: string;
  feeChargedCents: number;
}

// Three past moderation takedowns a seller could choose to dispute, each
// with a different automated-flag reason and a different fee amount so the
// screen genuinely exercises distinct dollar figures.
export const removalCases: RemovalCase[] = [
  {
    id: "case-7741",
    listingTitle: "Vintage leather field jacket, size M",
    removalReasonLabel: "Flagged: possible counterfeit branding",
    removedOnLabel: "Dec 18, 2026",
    feeChargedCents: 1899,
  },
  {
    id: "case-7705",
    listingTitle: "Set of 6 ceramic dinner plates",
    removalReasonLabel: "Flagged: duplicate of an existing listing",
    removedOnLabel: "Dec 14, 2026",
    feeChargedCents: 750,
  },
  {
    id: "case-7652",
    listingTitle: "Carbon-frame road bike, 54cm",
    removalReasonLabel: "Flagged: prohibited category (sporting goods recall list)",
    removedOnLabel: "Dec 9, 2026",
    feeChargedCents: 3250,
  },
];

export type DisputeReasonKey =
  | "not-prohibited"
  | "duplicate-is-not-mine"
  | "photo-misread"
  | "followed-policy-as-posted";

export interface DisputeReasonOption {
  key: DisputeReasonKey;
  label: string;
  helperText: string;
}

// A short, fixed set of dispute reasons specific to an automated-takedown
// fee waiver — not open text, so the review queue on the other end can
// route by category.
export const disputeReasonOptions: DisputeReasonOption[] = [
  {
    key: "not-prohibited",
    label: "Item isn't actually prohibited",
    helperText: "The listed item doesn't belong to the flagged category.",
  },
  {
    key: "duplicate-is-not-mine",
    label: "The 'duplicate' listing isn't mine",
    helperText: "Another seller's listing was mistaken for this one.",
  },
  {
    key: "photo-misread",
    label: "A photo prop was misread as the item",
    helperText: "Scenery or packaging in a photo tripped the scan, not the item.",
  },
  {
    key: "followed-policy-as-posted",
    label: "Listing followed policy as written at the time",
    helperText: "The rule changed after this listing was posted.",
  },
];

export function disputeReasonLabelFor(key: DisputeReasonKey): string {
  const found = disputeReasonOptions.find((option) => option.key === key);
  return found ? found.label : "";
}

export type WaiverRequestOutcome = "awaiting_review" | "credited" | "upheld";

export interface PastWaiverRequest {
  id: string;
  submittedOnLabel: string;
  caseTitle: string;
  reasonLabel: string;
  outcome: WaiverRequestOutcome;
  // Present only when outcome is "upheld" (takedown stands, no credit).
  upheldNote?: string;
}

// At least three prior submissions covering all three outcomes so the
// status rendering below is fully exercised.
export const pastWaiverRequests: PastWaiverRequest[] = [
  {
    id: "waiver-5512",
    submittedOnLabel: "Dec 20, 2026",
    caseTitle: "Wool peacoat, size L",
    reasonLabel: "Item isn't actually prohibited",
    outcome: "awaiting_review",
  },
  {
    id: "waiver-5498",
    submittedOnLabel: "Dec 11, 2026",
    caseTitle: "Enamel stockpot, 8-quart",
    reasonLabel: "A photo prop was misread as the item",
    outcome: "credited",
  },
  {
    id: "waiver-5471",
    submittedOnLabel: "Nov 30, 2026",
    caseTitle: "Longboard deck, 36 inch",
    reasonLabel: "The 'duplicate' listing isn't mine",
    outcome: "upheld",
    upheldNote:
      "The other listing's photos and serial number matched this item, so the duplicate flag stands.",
  },
];

// Minimum trimmed length, in characters, an evidence note must reach before
// the request is considered to have real supporting evidence rather than a
// placeholder like "please fix".
export const MIN_EVIDENCE_NOTE_CHARS = 24;

// Hand-rolled cents formatter — Hermes's Intl/number-format support is
// historically inconsistent, so this groups digits with plain arithmetic
// instead of calling .toLocaleString().
export function formatCentsAsDollars(cents: number): string {
  const sign = cents < 0 ? "-" : "";
  const absCents = Math.abs(cents);
  const wholeDollars = Math.trunc(absCents / 100);
  const leftoverCents = absCents % 100;
  const wholeDigits = String(wholeDollars);

  let grouped = "";
  for (let index = 0; index < wholeDigits.length; index += 1) {
    const digitsRemainingAfterThis = wholeDigits.length - index - 1;
    grouped += wholeDigits[index];
    if (digitsRemainingAfterThis > 0 && digitsRemainingAfterThis % 3 === 0) {
      grouped += ",";
    }
  }

  const centsDigits = leftoverCents < 10 ? `0${leftoverCents}` : `${leftoverCents}`;
  return `${sign}$${grouped}.${centsDigits}`;
}
