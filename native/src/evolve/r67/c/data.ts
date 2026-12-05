// native/src/evolve/r67/c/data.ts
//
// Deterministic fixtures for SuspendedSellerAppealScreen. Nothing here reads
// the clock or randomness — the case reference is built by a pure function
// from a fixed seed string plus the chosen reason, never from Date.now().

export type SuspensionAppealReasonId =
  | "miscategorized_not_counterfeit"
  | "automated_system_error"
  | "already_resolved"
  | "other";

export interface SuspensionAppealReasonOption {
  id: SuspensionAppealReasonId;
  label: string;
  helperText: string;
}

export const SUSPENSION_APPEAL_REASONS: SuspensionAppealReasonOption[] = [
  {
    id: "miscategorized_not_counterfeit",
    label: "Listing was miscategorized, not counterfeit",
    helperText:
      "The item was flagged as counterfeit but was actually filed under the wrong category.",
  },
  {
    id: "automated_system_error",
    label: "Automated system error",
    helperText: "An automated check made the wrong call on my account or listing.",
  },
  {
    id: "already_resolved",
    label: "Already resolved the underlying issue",
    helperText: "Whatever triggered the suspension has since been fixed or settled.",
  },
  {
    id: "other",
    label: "Other",
    helperText: "None of the above describes my situation — explained in my statement.",
  },
];

export interface SuspensionRecord {
  caseSeed: string;
  suspendedOnLabel: string;
  policyCited: string;
}

// Fixed dummy suspension notice the seller is appealing against.
export const SUSPENSION_RECORD: SuspensionRecord = {
  caseSeed: "48213",
  suspendedOnLabel: "Nov 22, 2026",
  policyCited: "Prohibited Items Policy, Section 4.2",
};

// A written statement must reach this many characters (after trimming
// leading/trailing whitespace) before it counts toward unblocking submit.
export const MIN_STATEMENT_LENGTH = 40;

// Evidence is an intent/count toggle only — repick does not implement real
// file upload here, so the copy never claims anything was "attached" or
// "uploaded."
export const MAX_EVIDENCE_ITEM_COUNT = 5;

const REASON_CASE_SUFFIX: Record<SuspensionAppealReasonId, string> = {
  miscategorized_not_counterfeit: "01",
  automated_system_error: "02",
  already_resolved: "03",
  other: "09",
};

// Pure and deterministic: same reason always yields the same reference.
export function buildSuspensionAppealCaseReference(
  reasonId: SuspensionAppealReasonId,
): string {
  const suffix = REASON_CASE_SUFFIX[reasonId];
  return `SA-${SUSPENSION_RECORD.caseSeed}-${suffix}`;
}
