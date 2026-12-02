/**
 * Protect Bundle — pricing engine.
 *
 * Three independent boolean add-ons. The only non-linear rule lives in `computeBundleTotal`
 * itself (a traceable `if`, not a lookup table keyed by the 8 toggle combinations): switching on
 * BOTH `shield` and `buyback` unlocks a named "Protection Pair" discount, because the two claims
 * overlap in what they cover (a cracked screen that also tanks resale value), so underwriting them
 * together costs less than underwriting them apart. Every other combination is a plain sum.
 */

export type AddonId = "shield" | "battery" | "buyback";

export interface Addon {
  id: AddonId;
  label: string;
  blurb: string;
  /** USD / month, add-on price. */
  price: number;
}

export const ADDONS: readonly Addon[] = [
  {
    id: "shield",
    label: "Shield Guard",
    blurb: "Cracked-screen & drop coverage",
    price: 14,
  },
  {
    id: "battery",
    label: "Battery Plus",
    blurb: "One free battery swap, any year",
    price: 10,
  },
  {
    id: "buyback",
    label: "Buyback Lock",
    blurb: "Resale price locked for 12 months",
    price: 12,
  },
] as const;

export type Toggles = Record<AddonId, boolean>;

export const DEFAULT_TOGGLES: Toggles = {
  shield: true,
  battery: false,
  buyback: false,
};

/** Named discount rule: Shield Guard + Buyback Lock together. */
export const PAIR_DISCOUNT_LABEL = "Protection Pair discount";
export const PAIR_DISCOUNT_AMOUNT = 8;

/** Absolute ceiling used to scale the stacked bar: every add-on on, pair discount applied. */
export const MAX_TOTAL =
  ADDONS.reduce((sum, a) => sum + a.price, 0) - PAIR_DISCOUNT_AMOUNT;

export interface BundleLine {
  addon: Addon;
}

export interface BundleBreakdown {
  toggles: Toggles;
  /** Active add-ons, in fixed display order. */
  items: Addon[];
  /** Sum of active add-on prices, before any discount. */
  subtotal: number;
  /** Whether the Shield Guard + Buyback Lock pair is active. */
  pairActive: boolean;
  /** Dollar amount removed by the pair discount (0 when the pair isn't active). */
  discount: number;
  /** subtotal − discount. What the customer is actually billed. */
  total: number;
  /** Number of active add-ons (0–3). */
  count: number;
}

/**
 * The single source of truth for every number this page shows about the bundle. Every other
 * component (receipt, bar, hero recap, closing CTA) reads its fields — none of them re-derive or
 * hand-type a dollar figure.
 */
export function computeBundleTotal(toggles: Toggles): BundleBreakdown {
  const items = ADDONS.filter((a) => toggles[a.id]);
  const subtotal = items.reduce((sum, a) => sum + a.price, 0);

  // The one non-monotonic rule in this engine: Shield Guard and Buyback Lock, together, trigger a
  // named bundle discount. Toggling on the second of that specific pair therefore raises the total
  // by LESS than its own listed price — e.g. with Shield Guard already active ($14 total), turning
  // on Buyback Lock (listed at $12) only raises the total by $4, because the $12 it adds arrives
  // alongside an $8 discount it simultaneously unlocks.
  const pairActive = toggles.shield && toggles.buyback;
  const discount = pairActive ? PAIR_DISCOUNT_AMOUNT : 0;

  const total = subtotal - discount;

  return {
    toggles,
    items,
    subtotal,
    pairActive,
    discount,
    total,
    count: items.length,
  };
}

export function formatUsd(n: number): string {
  return `$${n.toFixed(0)}`;
}
