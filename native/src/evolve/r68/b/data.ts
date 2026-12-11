// native/src/evolve/r68/b/data.ts — deterministic dummy data + pure calc
// helpers for the Consolidated Shipment Request screen.
//
// Domain note: this is NOT the cross-seller "combine shipments" mechanic
// already in the catalog (native/src/evolve/r51/b) — repick's own
// consolidation hub that repacks parcels from different sellers. Here the
// buyer is looking at *one seller's* own list of pending (not-yet-shipped)
// purchases and asking that single seller to pack 2+ of them into one
// outbound package instead of shipping each separately. Combining only
// ever happens within a seller's own pending-purchase group.
//
// No Math.random / Date.now / argument-less `new Date()` anywhere below —
// every number is a fixed literal and every derived number (combined
// weight, combined shipping estimate, savings) comes from a pure function
// over those literals, so re-selecting the same rows always yields the
// same result.

export type PendingPurchase = {
  id: string;
  sellerId: string;
  sellerName: string;
  title: string;
  categoryLabel: string;
  swatchIndex: 1 | 2 | 3;
  priceWon: number;
  /** Fixed package weight for this single item, in grams. */
  weightGrams: number;
  /** Calendar label only — not a Date object. */
  purchasedOnLabel: string;
  orderCode: string;
  /** What shipping this one item alone would cost if the seller sent it by itself. */
  standaloneShippingCostWon: number;
};

// Every pending (purchased, not-yet-shipped) item the buyer currently has,
// grouped by the seller who owes them a shipment. Consolidation is scoped
// to one group at a time — a buyer never asks two different sellers to
// pack into the same box.
export const PENDING_PURCHASES_BY_SELLER: Record<string, PendingPurchase[]> = {
  "sel-hyojin-pantry": [
    {
      id: "pp-dutch-oven",
      sellerId: "sel-hyojin-pantry",
      sellerName: "Hyojin's Pantry",
      title: "Enamel Dutch Oven, 4.5L",
      categoryLabel: "Cookware",
      swatchIndex: 1,
      priceWon: 58000,
      weightGrams: 2800,
      purchasedOnLabel: "Dec 1, 2026",
      orderCode: "PO-48891-A",
      standaloneShippingCostWon: 6200,
    },
    {
      id: "pp-bowl-set",
      sellerId: "sel-hyojin-pantry",
      sellerName: "Hyojin's Pantry",
      title: "Ceramic Nesting Bowl Set, 4pc",
      categoryLabel: "Tableware",
      swatchIndex: 2,
      priceWon: 32000,
      weightGrams: 1400,
      purchasedOnLabel: "Dec 2, 2026",
      orderCode: "PO-48891-B",
      standaloneShippingCostWon: 4400,
    },
    {
      id: "pp-kettle",
      sellerId: "sel-hyojin-pantry",
      sellerName: "Hyojin's Pantry",
      title: "Stovetop Whistling Kettle",
      categoryLabel: "Cookware",
      swatchIndex: 3,
      priceWon: 21000,
      weightGrams: 900,
      purchasedOnLabel: "Dec 3, 2026",
      orderCode: "PO-49015-A",
      standaloneShippingCostWon: 3300,
    },
    {
      id: "pp-cutting-board",
      sellerId: "sel-hyojin-pantry",
      sellerName: "Hyojin's Pantry",
      title: "Bamboo Cutting Board, Large",
      categoryLabel: "Kitchen Tools",
      swatchIndex: 1,
      priceWon: 15000,
      weightGrams: 650,
      purchasedOnLabel: "Dec 4, 2026",
      orderCode: "PO-49015-B",
      standaloneShippingCostWon: 2500,
    },
  ],
  // Only one pending purchase with this seller — kept in the data so the
  // "needs a second purchase from the same seller" gating has a concrete,
  // visible example rather than an abstract rule.
  "sel-seoul-bike-parts": [
    {
      id: "pp-bike-pedals",
      sellerId: "sel-seoul-bike-parts",
      sellerName: "Seoul Bike Parts",
      title: "Used Bike Pedal Set",
      categoryLabel: "Bike Parts",
      swatchIndex: 2,
      priceWon: 12000,
      weightGrams: 400,
      purchasedOnLabel: "Dec 5, 2026",
      orderCode: "PO-49102-A",
      standaloneShippingCostWon: 2500,
    },
  ],
};

/** Minimum pending purchases from one seller needed before a consolidation request can be sent. */
export const MIN_CONSOLIDATE_COUNT = 2;

// This screen is reached from a single seller's "pending purchases" group —
// here, the one that actually has 2+ items and so is eligible today.
export const TARGET_SELLER_ID = "sel-hyojin-pantry";

export function getPendingPurchasesForSeller(sellerId: string): PendingPurchase[] {
  return PENDING_PURCHASES_BY_SELLER[sellerId] ?? [];
}

export function sellerQualifiesForConsolidation(sellerId: string): boolean {
  return getPendingPurchasesForSeller(sellerId).length >= MIN_CONSOLIDATE_COUNT;
}

/** Other sellers the buyer has pending purchases with, who don't yet qualify (fewer than 2 pending items). */
export function otherNonQualifyingSellers(
  excludingSellerId: string
): { sellerId: string; sellerName: string; pendingCount: number }[] {
  return Object.entries(PENDING_PURCHASES_BY_SELLER)
    .filter(([sellerId]) => sellerId !== excludingSellerId)
    .filter(([, items]) => items.length < MIN_CONSOLIDATE_COUNT)
    .map(([sellerId, items]) => ({
      sellerId,
      sellerName: items[0]?.sellerName ?? sellerId,
      pendingCount: items.length,
    }));
}

type ParcelWeightTier = { upToGrams: number; costWon: number };

// Fixed flat-rate tiers for a single consolidated parcel — stands in for a
// carrier rate card. A deterministic step function, not a value pulled
// from a live rate service.
const CONSOLIDATED_PARCEL_TIERS: ParcelWeightTier[] = [
  { upToGrams: 400, costWon: 2300 },
  { upToGrams: 1000, costWon: 3400 },
  { upToGrams: 2000, costWon: 4600 },
  { upToGrams: 4000, costWon: 6600 },
  { upToGrams: 6000, costWon: 8200 },
  { upToGrams: Infinity, costWon: 9900 },
];

export function consolidatedParcelCostForWeight(totalGrams: number): number {
  for (const tier of CONSOLIDATED_PARCEL_TIERS) {
    if (totalGrams <= tier.upToGrams) return tier.costWon;
  }
  return CONSOLIDATED_PARCEL_TIERS[CONSOLIDATED_PARCEL_TIERS.length - 1].costWon;
}

export type ConsolidationEstimate = {
  totalWeightGrams: number;
  consolidatedShippingCostWon: number;
  separateShippingTotalWon: number;
  estimatedSavingsWon: number;
};

/**
 * Pure recalculation of the consolidated-shipment estimate from the
 * currently selected rows' fixed weight/cost fields. Called fresh on every
 * selection change — never reads randomness, the clock, or any external or
 * mutable source.
 */
export function estimateConsolidatedShipment(items: PendingPurchase[]): ConsolidationEstimate {
  const totalWeightGrams = items.reduce((sum, item) => sum + item.weightGrams, 0);
  const consolidatedShippingCostWon =
    items.length > 0 ? consolidatedParcelCostForWeight(totalWeightGrams) : 0;
  const separateShippingTotalWon = items.reduce(
    (sum, item) => sum + item.standaloneShippingCostWon,
    0
  );
  const estimatedSavingsWon = Math.max(0, separateShippingTotalWon - consolidatedShippingCostWon);
  return {
    totalWeightGrams,
    consolidatedShippingCostWon,
    separateShippingTotalWon,
    estimatedSavingsWon,
  };
}

export function formatWon(amountWon: number): string {
  const digits = Math.round(amountWon).toString();
  const withCommas = digits.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  // Bare glyph, no separating space — one of this repo's three accepted ₩
  // conventions, used consistently throughout this screen.
  return `₩${withCommas}`;
}

export function formatWeight(grams: number): string {
  if (grams >= 1000) {
    const kg = Math.round(grams / 100) / 10;
    return `${kg % 1 === 0 ? kg.toFixed(0) : kg.toFixed(1)} kg`;
  }
  return `${grams} g`;
}
