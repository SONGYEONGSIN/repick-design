// native/src/evolve/r72/b/data.ts
// Deterministic dummy data for "Refund an Unused Shipping Label".
// No Math.random / Date.now / argumentless new Date() anywhere — every date,
// day-count and outcome below is a fixed literal so the screen renders the
// same way on every run and in every gate check.

export type Carrier = "USPS" | "UPS";

export interface UnusedLabel {
  id: string;
  itemTitle: string;
  orderId: string;
  carrier: Carrier;
  service: string;
  costCents: number;
  purchasedOnLabel: string; // fixed display string, never computed from a live clock
  refundWindowDays: number; // carrier's "request a refund" window for an unused label
  daysSincePurchase: number; // fixed — not derived from Date.now()
  scanStatus: "unscanned" | "scanned";
  scannedOnLabel?: string;
  trackingNumber: string;
}

// The date a refund request made on this screen would be stamped with. A
// fixed literal, not `new Date()` — the "today" this catalog's dummy data is
// anchored to for this round.
export const REQUEST_DATE_LABEL = "Dec 15, 2026";

export const UNUSED_LABELS: UnusedLabel[] = [
  {
    id: "lbl-1",
    itemTitle: "Vintage Leather Jacket",
    orderId: "RP-20984",
    carrier: "USPS",
    service: "Priority Mail",
    costCents: 842,
    purchasedOnLabel: "Dec 10, 2026",
    refundWindowDays: 30,
    daysSincePurchase: 5,
    scanStatus: "unscanned",
    trackingNumber: "9400 1000 0000 0012 3456 78",
  },
  {
    id: "lbl-2",
    itemTitle: "Mechanical Keyboard — Wrong Size Box",
    orderId: "RP-21005",
    carrier: "USPS",
    service: "Priority Mail",
    costCents: 612,
    purchasedOnLabel: "Dec 13, 2026",
    refundWindowDays: 30,
    daysSincePurchase: 2,
    scanStatus: "scanned",
    scannedOnLabel: "Dec 13, 2026",
    trackingNumber: "9400 1000 0000 0098 7654 32",
  },
  {
    id: "lbl-3",
    itemTitle: "Ceramic Vase Set",
    orderId: "RP-20802",
    carrier: "UPS",
    service: "UPS Ground",
    costCents: 1050,
    purchasedOnLabel: "Oct 29, 2026",
    refundWindowDays: 30,
    daysSincePurchase: 47,
    scanStatus: "unscanned",
    trackingNumber: "1Z 999 AA1 01 2345 6784",
  },
  {
    id: "lbl-4",
    itemTitle: "Denim Jacket — Duplicate Label",
    orderId: "RP-21022",
    carrier: "USPS",
    service: "Ground Advantage",
    costCents: 495,
    purchasedOnLabel: "Dec 14, 2026",
    refundWindowDays: 30,
    daysSincePurchase: 1,
    scanStatus: "unscanned",
    trackingNumber: "9400 1000 0000 0055 4433 21",
  },
];

// Hand-rolled digit grouping — Hermes's Intl support for `.toLocaleString`
// is inconsistent, so currency is formatted manually instead (per repick's
// native generation notes).
export function formatUsd(cents: number): string {
  const safeCents = Math.max(0, Math.round(cents));
  const dollars = Math.floor(safeCents / 100);
  const remainder = safeCents % 100;
  const digits = String(dollars);
  let grouped = "";
  for (let i = 0; i < digits.length; i += 1) {
    const remaining = digits.length - i;
    grouped += digits[i];
    if (remaining > 1 && remaining % 3 === 1) grouped += ",";
  }
  return `$${grouped}.${String(remainder).padStart(2, "0")}`;
}
