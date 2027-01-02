// native/src/evolve/r72/c/data.ts
//
// Deterministic dummy data for the Seller Terms Update review screen.
// Fixed values only — no Math.random/Date.now/argumentless new Date().

export type ClauseChange = {
  id: string;
  section: string;
  wasText: string;
  nowText: string;
  acknowledged: boolean;
};

export const TERMS_VERSION_LABEL = "Seller Terms v4.2";
export const TERMS_EFFECTIVE_DATE = "Jan 15, 2027";

export const initialClauseChanges: ClauseChange[] = [
  {
    id: "commission-tiers",
    section: "Commission tiers",
    wasText: "Flat 12% commission on every sale, regardless of price.",
    nowText: "Tiered: 8% under $50, 12% from $50–$500, 15% above $500.",
    acknowledged: false,
  },
  {
    id: "prohibited-items",
    section: "Prohibited items",
    wasText: "Hazardous materials and weapons are not allowed.",
    nowText: "Adds: counterfeit electronics accessories and recalled kids' items.",
    acknowledged: false,
  },
  {
    id: "payout-schedule",
    section: "Payout schedule",
    wasText: "Payouts are issued every 14 days after a sale clears.",
    nowText: "Payouts move to every 7 days once your account passes 90 days.",
    acknowledged: false,
  },
  {
    id: "return-window",
    section: "Return window",
    wasText: "Buyers may request a return within 14 days of delivery.",
    nowText: "Extends to 30 days for any item sold above $100.",
    acknowledged: false,
  },
  {
    id: "suspension-appeals",
    section: "Suspension appeals",
    wasText: "A suspended seller may appeal within 7 days, no form required.",
    nowText: "Appeal window extends to 14 days; a written explanation is required.",
    acknowledged: false,
  },
];
