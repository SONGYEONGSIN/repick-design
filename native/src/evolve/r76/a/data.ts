// native/src/evolve/r76/a/data.ts
// Deterministic dummy data for the "Submit Seller Tax Withholding Information"
// screen (W-9-style certification intake that gates payout release).
// No Math.random / Date.now / argument-less new Date() anywhere below.

export type EntityTypeKey =
  | "individual"
  | "single_member_llc"
  | "multi_member_llc"
  | "c_corp"
  | "s_corp"
  | "nonprofit";

export interface EntityTypeOption {
  key: EntityTypeKey;
  label: string;
}

// Fixed, ordered set of W-9 federal tax classifications a seller can certify
// under. Order is the same order the "next incomplete field" walk uses when
// this field is the one still open, so it is deterministic top-to-bottom.
export const ENTITY_TYPE_OPTIONS: EntityTypeOption[] = [
  { key: "individual", label: "Individual / Sole Proprietor" },
  { key: "single_member_llc", label: "Single-Member LLC" },
  { key: "multi_member_llc", label: "Multi-Member LLC (Partnership)" },
  { key: "c_corp", label: "C Corporation" },
  { key: "s_corp", label: "S Corporation" },
  { key: "nonprofit", label: "Nonprofit / Tax-Exempt Org" },
];

export type CertificationStatus = "not_submitted" | "pending" | "verified" | "rejected";

export interface RejectionReason {
  code: string;
  label: string;
  detail: string;
}

// A specific, named rejection reason (a real-world "B-Notice" style TIN/name
// mismatch), not a generic "rejected" state.
export const TIN_NAME_MISMATCH_REASON: RejectionReason = {
  code: "tin_name_mismatch",
  label: "Taxpayer ID doesn't match the legal name on file with the IRS",
  detail:
    "The IRS flagged this legal-name-and-taxpayer-ID combination as a mismatch. " +
    "Re-enter the taxpayer ID exactly as it appears on your most recent tax return, " +
    "or correct the legal name to match, then resubmit.",
};

// The seller's existing account profile, used only to prefill the legal-name
// field — sellers typically arrive with their account name already on record.
export const SELLER_TAX_PROFILE = {
  legalNameOnFile: "Jordan M. Alvarez",
};

// Fixed dummy amounts, in cents, so currency formatting stays exact-integer
// arithmetic (see groupDigits-style helper in the screen file).
export const PAYOUT_HOLD_CENTS = 124850; // $1,248.50 currently held
export const REPORTING_THRESHOLD_CENTS = 60000; // $600.00 federal reporting threshold

// Fixed literal "today" label (matches the brief's stated date) used as the
// certification signature-date stamp. Never derived from `new Date()`.
export const TODAY_LABEL = "December 21, 2026";

// Fixed simulated review-latency / highlight durations (plain constants, not
// derived from Date.now or randomness) used to drive the pending -> resolved
// transition and the "jump to field" highlight fade in the screen file.
export const RESOLUTION_DELAY_MS = 1200;
export const HIGHLIGHT_DURATION_MS = 1600;
