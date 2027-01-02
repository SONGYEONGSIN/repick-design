// native/src/evolve/r82/a/data.ts
//
// Deterministic dummy data for the Claim Timeline screen. Every value below
// is a fixed literal or a pure computation over fixed literals — no
// Math.random, no Date.now(), no argument-less `new Date()`.

export type ClaimStepStatus = "completed" | "terminal";

export type ClaimTimelineStep = {
  id: string;
  label: string;
  timestamp: string;
  description: string;
  status: ClaimStepStatus;
};

export type ClaimRecord = {
  claimId: string;
  itemName: string;
  claimType: string;
  orderId: string;
  outcomeLabel: string;
  outcomeSummary: string;
  claimedAmountLabel: string;
  approvedAmountLabel: string;
  filedDateLabel: string;
  resolvedDateLabel: string;
  timeline: ClaimTimelineStep[];
};

// ₩ next to digits can read like a strikethrough at body size in some
// renderers — handled here per GENERATION.md §1 by inserting a thin space
// between the symbol and the figure (option a), rather than switching to
// "KRW" or leaving it glyph-adjacent.
const WON = "\u20A9\u2009";

export const claim: ClaimRecord = {
  claimId: "CLM-48213",
  itemName: "Patagonia Better Sweater Fleece — Size M",
  claimType: "Item Condition Claim",
  orderId: "ORD-902214",
  outcomeLabel: "Approved",
  outcomeSummary:
    "repick's claims team found the item's condition did not match the listing photos and approved a partial refund.",
  claimedAmountLabel: `${WON}128,000`,
  approvedAmountLabel: `${WON}128,000`,
  filedDateLabel: "Nov 2, 2026",
  resolvedDateLabel: "Nov 9, 2026",
  timeline: [
    {
      id: "step-filed",
      label: "Claim Filed",
      timestamp: "Nov 2, 2026 · 9:14 AM",
      description:
        "Buyer reported the received item's condition did not match the listing description.",
      status: "completed",
    },
    {
      id: "step-review",
      label: "Under Review",
      timestamp: "Nov 3, 2026 · 11:02 AM",
      description:
        "repick support began reviewing the claim against the original listing photos and notes.",
      status: "completed",
    },
    {
      id: "step-evidence",
      label: "Evidence Requested",
      timestamp: "Nov 4, 2026 · 3:47 PM",
      description:
        "Buyer was asked to upload photos of the item as received; photos were submitted the next day.",
      status: "completed",
    },
    {
      id: "step-decided",
      label: "Decided",
      timestamp: "Nov 9, 2026 · 1:30 PM",
      description: `Claim approved for a ${WON}128,000 partial refund, based on the submitted photos.`,
      status: "completed",
    },
    {
      id: "step-payout",
      label: "Payout Issued",
      timestamp: "Nov 10, 2026 · 10:05 AM",
      description: `${WON}128,000 issued to the buyer's original payment method. This claim is now closed.`,
      status: "terminal",
    },
  ],
};
