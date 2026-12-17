// native/src/evolve/r73/a/data.ts — auto-native-r73 candidate a.
//
// Domain: "Appeal a Failed Authenticity Check" — a seller's personal, item-level
// appeal of one already-decided authenticity rejection. Deliberately distinct
// from the catalog's existing "Authenticity Escalation Case" (that one is the
// authenticator's own escalation-queue tooling, a many-case triage surface)
// and from "Suspended Seller Appeal" (that one is account-level suspension,
// not a single item's rejection). Everything below is fixed/deterministic —
// no Math.random, no Date.now(), no argument-less new Date().

export type EvidenceOption = {
  id: string;
  label: string;
  helper: string;
};

export type AppealOutcome = "overturned" | "upheld";

// ---- the listing being appealed -------------------------------------------
export const ITEM = {
  id: "LST-77410",
  title: "Chanel Classic Flap, Medium, Caviar Leather",
  detailLine: "Medium · Black caviar leather · gold-tone hardware",
  category: "Handbags & Accessories",
  conditionLabel: "Pre-owned — Excellent",
  priceCents: 485000,
  // deterministic index into tokens.color.swatch1/2/3 — stands in for a photo
  swatchIndex: 2 as 1 | 2 | 3,
};

// ---- the original authenticity rejection being appealed -------------------
export const REJECTION = {
  reviewerLabel: "Repick Authentication Team",
  reasonCode: "HARDWARE_STAMP_MISMATCH",
  reasonLabel: "Hardware stamp mismatch",
  reasonText:
    "The engraved serial sticker number does not correspond to any serial range Chanel issued for this bag style, per our reference database.",
  rejectedAtLabel: "Dec 10, 2026",
};

// ---- appeal window ----------------------------------------------------
export const APPEAL_WINDOW_CLOSES_LABEL = "Dec 24, 2026";
export const TODAY_LABEL = "Dec 17, 2026";
// Fixed at authoring time (today's window is still open) rather than derived
// from live date math — see the concept note's "브리프에 없던 것" for why.
export const CAN_FILE_NEW_APPEAL = true;

// ---- evidence a seller can attach to the appeal ----------------------------
export const EVIDENCE_OPTIONS: EvidenceOption[] = [
  {
    id: "receipt",
    label: "Original boutique receipt",
    helper: "Dated proof of purchase from an authorized retailer",
  },
  {
    id: "authCard",
    label: "Authenticity card & serial sticker photos",
    helper: "Close-up photos of the card and the interior serial sticker",
  },
  {
    id: "thirdParty",
    label: "Third-party authentication report",
    helper: "A report from an independent authentication service",
  },
  {
    id: "provenance",
    label: "Purchase & ownership history",
    helper: "Prior listing, transfer, or gift records for this bag",
  },
];

// ---- the appeal case + its fixed timeline ----------------------------------
export const CASE_NUMBER = "AP-20917";

export const TIMELINE_LABELS = {
  submittedAt: "Dec 17, 2026",
  reviewStartedAt: "Dec 18, 2026",
  estimatedDecisionBy: "Dec 23, 2026",
  resolvedAt: "Dec 22, 2026",
  withdrawnAt: "Dec 17, 2026",
};

// The case's fixed outcome. Both copy variants are modeled (the state machine
// genuinely supports either terminal), but this case's own RESOLUTION is a
// fixed data value, same as any other dummy record — see concept note.
export const RESOLUTION: {
  outcome: AppealOutcome;
  reviewerNote: string;
} = {
  outcome: "overturned",
  reviewerNote:
    "On second review, the serial sticker was confirmed to fall within a later-issued production batch that was not yet reflected in our reference database at the time of the original check. The rejection has been reversed and this listing is reinstated.",
};

export const UPHELD_REVIEWER_NOTE =
  "On second review, the hardware stamp still does not match any verified production batch for this style. The original rejection stands.";

// ---- deterministic currency formatting (no Intl/toLocaleString — Hermes
// Intl coverage varies by build, so digit grouping is hand-rolled instead) --
export function formatUsdFromCents(cents: number): string {
  const sign = cents < 0 ? "-" : "";
  const abs = Math.round(Math.abs(cents));
  const dollars = Math.floor(abs / 100);
  const centsPart = String(abs % 100).padStart(2, "0");
  const digits = String(dollars);
  let grouped = "";
  for (let i = 0; i < digits.length; i += 1) {
    const posFromRight = digits.length - i;
    grouped += digits[i];
    if (posFromRight > 1 && posFromRight % 3 === 1) {
      grouped += ",";
    }
  }
  return `${sign}$${grouped}.${centsPart}`;
}
