// native/src/evolve/r70/b/data.ts
// Deterministic dummy data for the gift card redemption screen.
// No Math.random, no Date.now, no argument-less new Date() — "balance
// lookup" is a plain fixed-table lookup, not a simulated network call.

export type GiftCardStatus = "valid" | "already-applied" | "expired" | "not-found";

export type GiftCardLookupResult = {
  status: GiftCardStatus;
  code: string;
  balanceWon?: number;
  expiresOn?: string;
};

type GiftCardRecord = {
  code: string;
  balanceWon: number;
  expiresOn: string;
  status: "valid" | "already-applied" | "expired";
};

// Small fixed catalog of gift cards this demo account can look up. Codes
// follow a realistic "repick" voucher format: a brand prefix plus three
// four-character groups, printed on the back of a physical or e-gift card.
const GIFT_CARD_RECORDS: GiftCardRecord[] = [
  {
    code: "RPCK-4F2B-9K3M-7Q1X",
    balanceWon: 30000,
    expiresOn: "2027-06-30",
    status: "valid",
  },
  {
    code: "RPCK-8H5T-2N0Y-4R6W",
    balanceWon: 0,
    expiresOn: "2026-11-15",
    status: "already-applied",
  },
  {
    code: "RPCK-1C9D-5L8P-3Z2V",
    balanceWon: 15000,
    expiresOn: "2025-09-01",
    status: "expired",
  },
];

function normalizeCode(raw: string): string {
  return raw.trim().toUpperCase();
}

// Deterministic lookup against the fixed table above — same input always
// produces the same output, no randomness and no clock reads.
export function lookupGiftCard(rawCode: string): GiftCardLookupResult {
  const code = normalizeCode(rawCode);
  const record = GIFT_CARD_RECORDS.find((r) => r.code === code);
  if (!record) {
    return { status: "not-found", code };
  }
  return {
    status: record.status,
    code: record.code,
    balanceWon: record.balanceWon,
    expiresOn: record.expiresOn,
  };
}

// The signed-in buyer's existing account balance before any gift card is
// applied. Only ever changed, in memory, at the moment "Apply to balance"
// succeeds — never re-derived from a field the user can still edit.
export const STARTING_ACCOUNT_BALANCE_WON = 12000;

export const CODE_FORMAT_HINT =
  "Format: RPCK-XXXX-XXXX-XXXX, printed on the back of the card or in your gift email.";

// A code the screen starts pre-filled with so the demo is immediately
// legible; the buyer can clear it and type any of the codes above.
export const INITIAL_CODE_TEXT = "RPCK-4F2B-9K3M-7Q1X";

export function formatWon(amount: number): string {
  // "KRW " prefix rather than the ₩ glyph — see native/GENERATION.md §1.
  return `KRW ${amount.toLocaleString("en-US")}`;
}
