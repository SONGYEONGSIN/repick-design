export type EntryStatus = "matched" | "mismatch" | "missing-receipt" | "flagged" | "pending";

export type Period = "this-month" | "last-month" | "quarter";

export interface LedgerEntry {
  id: string;
  employee: string;
  initials: string;
  date: string; // ISO, fixed literal
  period: Period;
  merchant: string;
  category: "Travel" | "Meals" | "Software" | "Office" | "Other";
  submittedCents: number;
  cardCents: number;
  status: EntryStatus;
  note?: string;
}

export const ENTRIES: LedgerEntry[] = [
  { id: "E-3401", employee: "Dana Price", initials: "DP", date: "2026-12-11", period: "this-month", merchant: "Delta Air Lines", category: "Travel", submittedCents: 48200, cardCents: 48200, status: "matched" },
  { id: "E-3400", employee: "Marcus Oyelaran", initials: "MO", date: "2026-12-10", period: "this-month", merchant: "Slack Technologies", category: "Software", submittedCents: 12000, cardCents: 14400, status: "mismatch", note: "Card charge includes a $24 annual seat add-on not itemized on the submitted receipt." },
  { id: "E-3399", employee: "Priya Nandakumar", initials: "PN", date: "2026-12-10", period: "this-month", merchant: "Blue Bottle Coffee", category: "Meals", submittedCents: 3650, cardCents: 3650, status: "matched" },
  { id: "E-3398", employee: "TheoAndersson", initials: "TA", date: "2026-12-09", period: "this-month", merchant: "Marriott Hotels", category: "Travel", submittedCents: 61900, cardCents: 61900, status: "missing-receipt", note: "Itemized folio not attached — required above $500 per travel policy 4.2." },
  { id: "E-3397", employee: "Dana Price", initials: "DP", date: "2026-12-09", period: "this-month", merchant: "Uber", category: "Travel", submittedCents: 2240, cardCents: 2240, status: "matched" },
  { id: "E-3396", employee: "Isobel Chen", initials: "IC", date: "2026-12-08", period: "this-month", merchant: "Staples", category: "Office", submittedCents: 8900, cardCents: 8900, status: "matched" },
  { id: "E-3395", employee: "Marcus Oyelaran", initials: "MO", date: "2026-12-08", period: "this-month", merchant: "The Grill House", category: "Meals", submittedCents: 21400, cardCents: 21400, status: "flagged", note: "Single-meal spend exceeds the $75/person policy cap (4 guests, $53.50/head over)." },
  { id: "E-3394", employee: "Priya Nandakumar", initials: "PN", date: "2026-12-07", period: "this-month", merchant: "Figma", category: "Software", submittedCents: 4500, cardCents: 4500, status: "matched" },
  { id: "E-3393", employee: "Owen Castellano", initials: "OC", date: "2026-12-06", period: "this-month", merchant: "American Airlines", category: "Travel", submittedCents: 52300, cardCents: 52300, status: "pending" },
  { id: "E-3392", employee: "Theo Andersson", initials: "TA", date: "2026-12-05", period: "this-month", merchant: "WeWork", category: "Office", submittedCents: 34000, cardCents: 34000, status: "matched" },
  { id: "E-3391", employee: "Isobel Chen", initials: "IC", date: "2026-12-04", period: "this-month", merchant: "Notion Labs", category: "Software", submittedCents: 9600, cardCents: 9600, status: "matched" },
  { id: "E-3390", employee: "Owen Castellano", initials: "OC", date: "2026-12-03", period: "this-month", merchant: "Shake Shack", category: "Meals", submittedCents: 4120, cardCents: 4540, status: "mismatch", note: "Card total includes a $4.20 tip not reflected on the scanned receipt subtotal." },
  { id: "E-3389", employee: "Dana Price", initials: "DP", date: "2026-12-02", period: "this-month", merchant: "Lyft", category: "Travel", submittedCents: 1890, cardCents: 1890, status: "matched" },
  { id: "E-3372", employee: "Marcus Oyelaran", initials: "MO", date: "2026-11-24", period: "last-month", merchant: "Hilton Garden Inn", category: "Travel", submittedCents: 38700, cardCents: 38700, status: "matched" },
  { id: "E-3368", employee: "Priya Nandakumar", initials: "PN", date: "2026-11-21", period: "last-month", merchant: "Linear", category: "Software", submittedCents: 8000, cardCents: 8000, status: "matched" },
  { id: "E-3360", employee: "Isobel Chen", initials: "IC", date: "2026-11-18", period: "last-month", merchant: "Spice Route", category: "Meals", submittedCents: 9800, cardCents: 11200, status: "mismatch", note: "Card total includes an 18% delivery surcharge absent from the submitted itemized bill." },
  { id: "E-3355", employee: "Owen Castellano", initials: "OC", date: "2026-11-15", period: "last-month", merchant: "Staples", category: "Office", submittedCents: 5400, cardCents: 5400, status: "matched" },
  { id: "E-3349", employee: "Theo Andersson", initials: "TA", date: "2026-11-11", period: "last-month", merchant: "JetBlue Airways", category: "Travel", submittedCents: 41200, cardCents: 41200, status: "missing-receipt", note: "Boarding-pass-only submission; itemized e-ticket folio required above $250." },
  { id: "E-3341", employee: "Dana Price", initials: "DP", date: "2026-11-06", period: "last-month", merchant: "Outback Steakhouse", category: "Meals", submittedCents: 18900, cardCents: 18900, status: "flagged", note: "Alcohol line item present — reimbursable only with director pre-approval, not on file." },
  { id: "E-3330", employee: "Marcus Oyelaran", initials: "MO", date: "2026-10-29", period: "quarter", merchant: "Adobe", category: "Software", submittedCents: 6900, cardCents: 6900, status: "matched" },
  { id: "E-3318", employee: "Priya Nandakumar", initials: "PN", date: "2026-10-20", period: "quarter", merchant: "Delta Air Lines", category: "Travel", submittedCents: 55600, cardCents: 55600, status: "matched" },
  { id: "E-3301", employee: "Isobel Chen", initials: "IC", date: "2026-10-09", period: "quarter", merchant: "WeWork", category: "Office", submittedCents: 34000, cardCents: 34000, status: "matched" },
  { id: "E-3288", employee: "Owen Castellano", initials: "OC", date: "2026-09-28", period: "quarter", merchant: "Panera Bread", category: "Meals", submittedCents: 2960, cardCents: 3260, status: "mismatch", note: "Card total includes a loyalty-round-up donation of $3.00 not on the receipt." },
  { id: "E-3270", employee: "Theo Andersson", initials: "TA", date: "2026-09-14", period: "quarter", merchant: "Courtyard Marriott", category: "Travel", submittedCents: 29800, cardCents: 29800, status: "pending" },
];

export const PERIOD_LABEL: Record<Period, string> = {
  "this-month": "This month",
  "last-month": "Last month",
  quarter: "Quarter",
};

/** quarter = this-month + last-month + its own rows (a rolling 90-day view), computed once here so every consumer agrees on membership. */
export function entriesForPeriod(period: Period): LedgerEntry[] {
  if (period === "quarter") return ENTRIES;
  return ENTRIES.filter((e) => e.period === period);
}

export const STATUS_LABEL: Record<EntryStatus, string> = {
  matched: "Matched",
  mismatch: "Mismatch",
  "missing-receipt": "No receipt",
  flagged: "Flagged",
  pending: "Pending",
};

export const STATUS_TONE: Record<EntryStatus, "neutral" | "warn" | "bad" | "pending"> = {
  matched: "neutral",
  mismatch: "warn",
  "missing-receipt": "warn",
  flagged: "bad",
  pending: "pending",
};
