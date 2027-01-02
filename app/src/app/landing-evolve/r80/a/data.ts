// Deterministic listing + pure speed/discount model for the 2D drag-pad.
// No Math.random / Date.now / new Date anywhere — every number here is a
// fixed constant or a pure function of the puck's (x, y) position, so the
// same drag always produces the same output on server and client alike.

export interface Listing {
  id: string;
  name: string;
  brand: string;
  category: string;
  conditionGrade: "A" | "B" | "C";
  conditionLabel: string;
  verifiedSeller: boolean;
  matchPercent: number;
  /** Price at the top of the discount axis (y = 0): full market ask. */
  marketPrice: number;
  originalRetail: number;
  aiTag: string;
  imageAlt: string;
}

// The one fixed real listing the whole device is built around.
export const listing: Listing = {
  id: "a7iii-body",
  name: "Sony a7 III Mirrorless Body",
  brand: "Sony",
  category: "Cameras",
  conditionGrade: "A",
  conditionLabel: "Excellent",
  verifiedSeller: true,
  matchPercent: 95,
  marketPrice: 950,
  originalRetail: 1999,
  aiTag: "Shutter count verified under 12k, no sensor dust",
  imageAlt:
    "Illustrated silver-and-black mirrorless camera body with an open lens mount, three-quarter view",
};

// ---- Pure pricing / timing model ------------------------------------------
//
// Both axes are real, independent inputs to both outputs:
//  - daysToSell weighs speed (x) and discount (y) equally (55% each), so
//    neither axis is cosmetic for that number.
//  - netPayout is driven mainly by the discount axis (it sets the asking
//    price itself) but the speed axis still moves it on its own: pushing for
//    a same-day sale adds a visible priority-placement fee, cut from payout,
//    independent of what the discount axis is doing.

const BASE_DAYS = 46; // average days-to-sell for this category at full price, no rush
const MIN_DAYS = 1;
const SPEED_DAYS_WEIGHT = 0.55;
const DISCOUNT_DAYS_WEIGHT = 0.55;

const MAX_DISCOUNT_FRACTION = 0.35; // steepest cut below market price, at y = 1
const PLATFORM_FEE_RATE = 0.09; // repick's flat take
const MAX_RUSH_FEE_RATE = 0.06; // priority-placement fee, scales with x

/** Flat platform fee, exposed as a whole percent for the fee-breakdown UI. */
export const PLATFORM_FEE_PERCENT = Math.round(PLATFORM_FEE_RATE * 100);

export interface PadEstimate {
  x: number;
  y: number;
  listingPrice: number;
  daysToSell: number;
  netPayout: number;
  discountPercent: number;
  rushFeePercent: number;
}

function clamp01(value: number): number {
  return Math.min(1, Math.max(0, value));
}

export function estimateFromPad(xRaw: number, yRaw: number): PadEstimate {
  const x = clamp01(xRaw);
  const y = clamp01(yRaw);

  const listingPrice = Math.round(
    listing.marketPrice * (1 - MAX_DISCOUNT_FRACTION * y)
  );

  const speedFactor = 1 - SPEED_DAYS_WEIGHT * x;
  const discountFactor = 1 - DISCOUNT_DAYS_WEIGHT * y;
  const daysToSell = Math.max(
    MIN_DAYS,
    Math.round(BASE_DAYS * speedFactor * discountFactor)
  );

  const rushFeeRate = MAX_RUSH_FEE_RATE * x;
  const netPayout = Math.round(
    listingPrice * (1 - PLATFORM_FEE_RATE - rushFeeRate)
  );

  return {
    x,
    y,
    listingPrice,
    daysToSell,
    netPayout,
    discountPercent: Math.round(MAX_DISCOUNT_FRACTION * y * 100),
    rushFeePercent: Math.round(rushFeeRate * 100),
  };
}

// Starting puck position: dead center, i.e. the "Balanced" zone itself.
export const DEFAULT_POSITION = { x: 0.5, y: 0.5 };

// ---- Snap zones -------------------------------------------------------

export type ZoneId = "maxValue" | "balanced" | "quickFlip";

export interface SnapZone {
  id: ZoneId;
  label: string;
  sub: string;
  x: number;
  y: number;
}

export const SNAP_ZONES: SnapZone[] = [
  {
    id: "maxValue",
    label: "Max Value",
    sub: "Full price, no rush",
    x: 0.12,
    y: 0.12,
  },
  {
    id: "balanced",
    label: "Balanced",
    sub: "Fair trade, either way",
    x: 0.5,
    y: 0.5,
  },
  {
    id: "quickFlip",
    label: "Quick Flip",
    sub: "Sell today, steep cut",
    x: 0.88,
    y: 0.88,
  },
];

// Distance threshold (in the same normalized 0..1 space as x/y) within which
// a released puck snaps to a zone's exact coordinates. Pure geometry, no
// randomness and no spring physics — just a fixed radius check.
export const SNAP_THRESHOLD = 0.17;

export function nearestZone(x: number, y: number): { zone: SnapZone; distance: number } {
  let best = SNAP_ZONES[0];
  let bestDistance = Infinity;
  for (const zone of SNAP_ZONES) {
    const dx = zone.x - x;
    const dy = zone.y - y;
    const distance = Math.sqrt(dx * dx + dy * dy);
    if (distance < bestDistance) {
      bestDistance = distance;
      best = zone;
    }
  }
  return { zone: best, distance: bestDistance };
}

/** Snap-on-release: returns the zone's exact coordinates if the released
 * point is within SNAP_THRESHOLD of it, otherwise returns the point as-is. */
export function snapIfNear(x: number, y: number): { x: number; y: number; zoneId: ZoneId | null } {
  const { zone, distance } = nearestZone(x, y);
  if (distance <= SNAP_THRESHOLD) {
    return { x: zone.x, y: zone.y, zoneId: zone.id };
  }
  return { x, y, zoneId: null };
}

// ---- Human-readable position labels (for the live aria-live description) --

export function speedLabel(x: number): string {
  if (x < 0.34) return "no rush";
  if (x < 0.67) return "moderate rush";
  return "sell today";
}

export function discountLabel(y: number): string {
  if (y < 0.34) return "near full price";
  if (y < 0.67) return "a moderate discount";
  return "a steep discount";
}
