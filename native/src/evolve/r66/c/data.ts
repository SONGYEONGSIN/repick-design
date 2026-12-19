// native/src/evolve/r66/c/data.ts
// Deterministic dummy data for the "Donate Unsold Items to Charity" screen.
// All values are fixed — no Math.random(), no Date.now(), no argument-less
// `new Date()`. "Days unsold" is a pre-baked number, not derived from the
// real current date, so the screen renders identically on every run.

export interface UnsoldListing {
  id: string;
  title: string;
  daysUnsold: number;
  originalPrice: number; // USD, whole dollars
  category: string;
}

// Eligibility rule for this screen: a listing becomes donation-eligible once
// it has sat unsold for 90+ days.
export const DONATION_ELIGIBILITY_THRESHOLD_DAYS = 90;

// Dummy charity partner for this design-system screen.
export const CHARITY_PARTNER_NAME = "Second Chance Collective";

export const UNSOLD_LISTINGS: UnsoldListing[] = [
  {
    id: "unsold-001",
    title: "Vintage Denim Jacket",
    daysUnsold: 94,
    originalPrice: 38,
    category: "Outerwear",
  },
  {
    id: "unsold-002",
    title: "Leather Crossbody Bag",
    daysUnsold: 101,
    originalPrice: 52,
    category: "Bags",
  },
  {
    id: "unsold-003",
    title: "Ceramic Table Lamp",
    daysUnsold: 112,
    originalPrice: 29,
    category: "Home",
  },
  {
    id: "unsold-004",
    title: "Wool Blend Overcoat",
    daysUnsold: 128,
    originalPrice: 64,
    category: "Outerwear",
  },
  {
    id: "unsold-005",
    title: "Set of 4 Dining Chairs",
    daysUnsold: 134,
    originalPrice: 85,
    category: "Furniture",
  },
  {
    id: "unsold-006",
    title: "Portable Bluetooth Speaker",
    daysUnsold: 145,
    originalPrice: 22,
    category: "Electronics",
  },
  {
    id: "unsold-007",
    title: "Children's Picture Book Bundle",
    daysUnsold: 161,
    originalPrice: 15,
    category: "Books",
  },
  {
    id: "unsold-008",
    title: "Cast Iron Skillet",
    daysUnsold: 203,
    originalPrice: 31,
    category: "Kitchen",
  },
  {
    id: "unsold-009",
    title: "Framed Wall Art Print",
    daysUnsold: 97,
    originalPrice: 18,
    category: "Home",
  },
];
