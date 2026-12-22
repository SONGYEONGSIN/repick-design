// native/src/evolve/r77/c/data.ts — auto-native-r77 candidate c.
// Fixed, deterministic dummy data for CoListingRevenueSplitScreen. No Math.random/Date.now.

export interface PartnerCandidate {
  id: string;
  name: string;
  shopName: string;
  rating: number; // out of 5, one decimal
  completedCoListings: number;
}

// Four fixed candidate co-sellers the initiating seller can pick from. Order is a fixed
// editorial ranking (most co-listing history first), not alphabetical and not "arbitrary first
// item" — the auto-resolve suggestion below picks the most-experienced one for a reason, not
// just because it happens to be index 0.
export const PARTNER_CANDIDATES: PartnerCandidate[] = [
  { id: "priya-oyelaran", name: "Priya Oyelaran", shopName: "Oyelaran Mercantile", rating: 5.0, completedCoListings: 11 },
  { id: "aiko-fields", name: "Aiko Fields", shopName: "Fields & Found", rating: 4.9, completedCoListings: 6 },
  { id: "marcus-tran", name: "Marcus Tran", shopName: "Tran Studio Goods", rating: 4.7, completedCoListings: 2 },
  { id: "devon-wick", name: "Devon Wick", shopName: "Wick & Co", rating: 4.6, completedCoListings: 0 },
];

// The candidate the band suggests when the seller hasn't picked anyone yet: the most
// co-listing-experienced partner on record, not simply the first row.
export const SUGGESTED_PARTNER_ID = "priya-oyelaran";

export const CO_LISTING_ITEM = {
  title: "Restored Oak Writing Desk",
  category: "Furniture",
  conditionLabel: "Good — refinished",
  estimatedValueCents: 32000,
};

export const SHARE_STEP = 5; // percentage points moved per stepper tap
export const SHARE_FLOOR = 0;
export const SHARE_CEILING = 100;
export const STARTING_YOUR_SHARE = 50;
export const STARTING_PARTNER_SHARE = 50;
export const REQUIRED_SPLIT_TOTAL = 100;

// Hand-rolled digit grouping (no toLocaleString) for dollar amounts stored as integer cents.
function groupThousands(value: number): string {
  const sign = value < 0 ? "-" : "";
  const digits = Math.abs(value).toString();
  let grouped = "";
  for (let i = 0; i < digits.length; i++) {
    const fromEnd = digits.length - i;
    grouped += digits[i];
    if (fromEnd > 1 && fromEnd % 3 === 1) grouped += ",";
  }
  return sign + grouped;
}

export function formatCents(amountCents: number): string {
  const wholeDollars = Math.trunc(amountCents / 100);
  const remainderCents = Math.abs(amountCents % 100);
  return `$${groupThousands(wholeDollars)}.${remainderCents.toString().padStart(2, "0")}`;
}
