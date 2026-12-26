// Tierline — fixed standby-bid dataset for one listing. Nothing here reads the clock or a random
// source: the win-rate curve and the reserve thresholds are hand-set literals, and every derived
// number comes from the one pure function at the bottom of this file.

export type IconKey = "camera" | "lens" | "drone" | "deck";

export interface Listing {
  id: string;
  title: string;
  subtitle: string;
  matchPercent: number;
  grade: string;
  verified: boolean;
  priceBefore: number;
  priceAfter: number;
  icon: IconKey;
}

export function discountPercent(listing: Pick<Listing, "priceBefore" | "priceAfter">): number {
  return Math.round((1 - listing.priceAfter / listing.priceBefore) * 100);
}

// The one listing Tierline's hero is built around. All four proof badges — match, grade,
// verification, discount — read straight off this record.
export const FEATURED_LISTING: Listing = {
  id: "q2m-04",
  title: "Leica Q2 Monochrom, store-return unit",
  subtitle: "Fixed 28mm lens · one owner before the return",
  matchPercent: 96,
  grade: "Grade A-",
  verified: true,
  priceBefore: 5200,
  priceAfter: 4150,
  icon: "camera",
};

export const PREVIEW_LISTINGS: Listing[] = [
  {
    id: "rf70",
    title: "Canon RF 70-200mm f/2.8",
    subtitle: "Matches your last saved telephoto search",
    matchPercent: 91,
    grade: "Grade B+",
    verified: true,
    priceBefore: 2400,
    priceAfter: 1690,
    icon: "lens",
  },
  {
    id: "mv2p",
    title: "DJI Mavic 2 Pro, two batteries",
    subtitle: "Flight hours close to a listing you viewed",
    matchPercent: 88,
    grade: "Grade B",
    verified: true,
    priceBefore: 1350,
    priceAfter: 940,
    icon: "drone",
  },
  {
    id: "atm1",
    title: "Atomos Ninja V monitor-recorder",
    subtitle: "Same accessory bundle as your cart item",
    matchPercent: 84,
    grade: "Grade A-",
    verified: false,
    priceBefore: 620,
    priceAfter: 430,
    icon: "deck",
  },
];

// --- The bid control itself --------------------------------------------------------------

export const MIN_BID = 2500;
export const MAX_BID = 4500;
export const BID_STEP = 25;
export const DEFAULT_BID = 3625;

export interface ReserveTier {
  id: "bronze" | "silver" | "gold" | "platinum";
  label: string;
  threshold: number;
  callOrder: string;
}

// Four standby call tiers. Clearing a higher threshold means your bid gets called earlier if the
// listing drops out of its posted price window — set once, never recomputed per tier elsewhere.
export const RESERVE_TIERS: ReserveTier[] = [
  { id: "bronze", label: "Bronze", threshold: 2800, callOrder: "Called last, if at all" },
  { id: "silver", label: "Silver", threshold: 3300, callOrder: "Called ahead of Bronze" },
  { id: "gold", label: "Gold", threshold: 3800, callOrder: "Called ahead of Silver & Bronze" },
  { id: "platinum", label: "Platinum", threshold: 4300, callOrder: "First call if it drops" },
];

// Fixed reference points from two prior outlet cycles of Grade A-/B+ mirrorless bodies: at each
// bid level, the share of standby bidders at or above that line who ended up winning the drop.
// Hand-set, strictly non-decreasing, and read by interpolation below — never generated.
const WIN_RATE_POINTS: { bid: number; winRate: number }[] = [
  { bid: 2500, winRate: 2 },
  { bid: 2700, winRate: 6 },
  { bid: 2900, winRate: 14 },
  { bid: 3100, winRate: 27 },
  { bid: 3300, winRate: 42 },
  { bid: 3500, winRate: 58 },
  { bid: 3700, winRate: 71 },
  { bid: 3900, winRate: 82 },
  { bid: 4100, winRate: 90 },
  { bid: 4300, winRate: 96 },
  { bid: 4500, winRate: 99 },
];

export function clampBid(bid: number): number {
  const snapped = Math.round(bid / BID_STEP) * BID_STEP;
  return Math.min(MAX_BID, Math.max(MIN_BID, snapped));
}

function winRateAt(bid: number): number {
  const points = WIN_RATE_POINTS;
  if (bid <= points[0].bid) return points[0].winRate;
  if (bid >= points[points.length - 1].bid) return points[points.length - 1].winRate;
  for (let i = 0; i < points.length - 1; i += 1) {
    const a = points[i];
    const b = points[i + 1];
    if (bid >= a.bid && bid <= b.bid) {
      const t = (bid - a.bid) / (b.bid - a.bid);
      return a.winRate + t * (b.winRate - a.winRate);
    }
  }
  return points[points.length - 1].winRate;
}

export interface TierlineState {
  bid: number;
  probability: number;
  tierIndex: number; // -1 means below every threshold
  tier: ReserveTier | null;
  nextTier: ReserveTier | null;
}

/**
 * The one function both the probability bar and the reserve-tier ladder read from. Feed it a
 * bid, get back the win probability and the tier it clears — there is no second code path that
 * could land on a different answer for the same number.
 */
export function computeTierline(rawBid: number): TierlineState {
  const bid = clampBid(rawBid);
  const probability = Math.round(winRateAt(bid));

  let tierIndex = -1;
  for (let i = 0; i < RESERVE_TIERS.length; i += 1) {
    if (bid >= RESERVE_TIERS[i].threshold) tierIndex = i;
  }

  return {
    bid,
    probability,
    tierIndex,
    tier: tierIndex >= 0 ? RESERVE_TIERS[tierIndex] : null,
    nextTier: tierIndex + 1 < RESERVE_TIERS.length ? RESERVE_TIERS[tierIndex + 1] : null,
  };
}

export function formatCurrency(amount: number): string {
  return `$${amount.toLocaleString("en-US")}`;
}

export interface Testimonial {
  id: string;
  name: string;
  context: string;
  quote: string;
}

export const TESTIMONIALS: Testimonial[] = [
  {
    id: "marcus",
    name: "Marcus Yoon",
    context: "Standby bid on a Grade A- body",
    quote:
      "I set my bid where the ladder showed Gold, walked away, and got the call two days later when the posted price lapsed. No haggling, just the number I'd already committed to.",
  },
  {
    id: "elin",
    name: "Elin Vasquez",
    context: "Standby bid on a lens bundle",
    quote:
      "The probability bar talked me out of lowballing. Watching it sit near zero at my first number was more convincing than any warning text would have been.",
  },
  {
    id: "davit",
    name: "Davit Mehrabyan",
    context: "Standby bid, upgraded twice",
    quote:
      "I moved up two tiers over a week as the probability crept up. Every step was a flat $25 — never once felt like I was being nudged by a slider toward something bigger.",
  },
];
