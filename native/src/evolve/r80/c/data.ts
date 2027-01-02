// native/src/evolve/r80/c/data.ts
//
// Fixed, deterministic mock data for BulkOfferTriageInboxScreen. No
// Math.random / Date.now / argument-less new Date() anywhere — "time
// received" is a pre-baked relative-time string, not a live computation.

export type OfferDeltaKind = "above" | "below" | "at";

export type OfferDelta = {
  kind: OfferDeltaKind;
  label: string;
  glyph: string;
};

export type PendingOffer = {
  id: string;
  listingId: string;
  listingTitle: string;
  /** Short placeholder tag drawn on the thumbnail swatch instead of a real photo. */
  listingTag: string;
  swatchIndex: 1 | 2 | 3;
  askingPriceUsd: number;
  offerAmountUsd: number;
  buyerName: string;
  /** Fixed relative-time string — never computed from the current clock. */
  timeReceivedLabel: string;
};

// Nine offers spread across six listings (two listings — the sneakers and
// the Carhartt jacket — each have two competing buyer offers, which is the
// whole reason a seller needs an inbox rather than a single offer screen).
export const INITIAL_PENDING_OFFERS: readonly PendingOffer[] = [
  {
    id: "offer-1",
    listingId: "listing-jacket-levi",
    listingTitle: "Vintage Levi's 501 Trucker Jacket",
    listingTag: "DEN",
    swatchIndex: 1,
    askingPriceUsd: 148,
    offerAmountUsd: 125,
    buyerName: "Morgan Hale",
    timeReceivedLabel: "2h ago",
  },
  {
    id: "offer-2",
    listingId: "listing-af1",
    listingTitle: "Nike Air Force 1 '07 (US 10)",
    listingTag: "SNK",
    swatchIndex: 2,
    askingPriceUsd: 85,
    offerAmountUsd: 85,
    buyerName: "Priya Nandan",
    timeReceivedLabel: "3h ago",
  },
  {
    id: "offer-3",
    listingId: "listing-af1",
    listingTitle: "Nike Air Force 1 '07 (US 10)",
    listingTag: "SNK",
    swatchIndex: 2,
    askingPriceUsd: 85,
    offerAmountUsd: 95,
    buyerName: "Deshawn Carter",
    timeReceivedLabel: "4h ago",
  },
  {
    id: "offer-4",
    listingId: "listing-vest",
    listingTitle: "Patagonia Better Sweater Vest",
    listingTag: "VST",
    swatchIndex: 3,
    askingPriceUsd: 62,
    offerAmountUsd: 70,
    buyerName: "Theo Brandt",
    timeReceivedLabel: "5h ago",
  },
  {
    id: "offer-5",
    listingId: "listing-backpack",
    listingTitle: "Herschel Little America Backpack",
    listingTag: "BAG",
    swatchIndex: 1,
    askingPriceUsd: 54,
    offerAmountUsd: 40,
    buyerName: "Wren Oduya",
    timeReceivedLabel: "6h ago",
  },
  {
    id: "offer-6",
    listingId: "listing-carhartt",
    listingTitle: "Carhartt WIP Detroit Jacket",
    listingTag: "CWP",
    swatchIndex: 2,
    askingPriceUsd: 132,
    offerAmountUsd: 132,
    buyerName: "Sana Iqbal",
    timeReceivedLabel: "8h ago",
  },
  {
    id: "offer-7",
    listingId: "listing-carhartt",
    listingTitle: "Carhartt WIP Detroit Jacket",
    listingTag: "CWP",
    swatchIndex: 2,
    askingPriceUsd: 132,
    offerAmountUsd: 110,
    buyerName: "Noor Fallon",
    timeReceivedLabel: "9h ago",
  },
  {
    id: "offer-8",
    listingId: "listing-dutch-oven",
    listingTitle: "Le Creuset 5.5qt Dutch Oven",
    listingTag: "POT",
    swatchIndex: 3,
    askingPriceUsd: 180,
    offerAmountUsd: 150,
    buyerName: "Gabriel Tovar",
    timeReceivedLabel: "11h ago",
  },
  {
    id: "offer-9",
    listingId: "listing-backpack",
    listingTitle: "Herschel Little America Backpack",
    listingTag: "BAG",
    swatchIndex: 1,
    askingPriceUsd: 54,
    offerAmountUsd: 58,
    buyerName: "Ivy Castellan",
    timeReceivedLabel: "1d ago",
  },
] as const;

export function formatUsd(amountUsd: number): string {
  return `$${amountUsd.toLocaleString("en-US")}`;
}

// Deliberately pairs an icon glyph with a text label for every delta kind —
// color is never the only signal for whether an offer sits above, below, or
// at the asking price.
export function describeOfferDelta(offerAmountUsd: number, askingPriceUsd: number): OfferDelta {
  if (offerAmountUsd === askingPriceUsd) {
    return { kind: "at", label: "At asking price", glyph: "●" };
  }
  const percent = Math.round((Math.abs(offerAmountUsd - askingPriceUsd) / askingPriceUsd) * 100);
  if (offerAmountUsd > askingPriceUsd) {
    return { kind: "above", label: `${percent}% above asking`, glyph: "▲" };
  }
  return { kind: "below", label: `${percent}% below asking`, glyph: "▼" };
}

export function buyerInitials(buyerName: string): string {
  const parts = buyerName.trim().split(/\s+/);
  const first = parts[0]?.[0] ?? "";
  const last = parts.length > 1 ? parts[parts.length - 1][0] ?? "" : "";
  return `${first}${last}`.toUpperCase();
}
