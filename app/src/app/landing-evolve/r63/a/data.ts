import {
  Aperture,
  Battery,
  HardDrive,
  Package,
  Truck,
  type LucideIcon,
} from "lucide-react";

// ---------------------------------------------------------------------------
// Primary listing (the fixed item the bundle is built around). Two camera
// bodies to pick from — a single-select, not a quantity control.
// ---------------------------------------------------------------------------
export type BodyKey = "xt4" | "a6400";

export type Body = {
  id: BodyKey;
  title: string;
  subtitle: string;
  price: number;
  grade: string;
  verifiedLabel: string;
  matchPct: number;
};

export const BODIES: Record<BodyKey, Body> = {
  xt4: {
    id: "xt4",
    title: "Fujifilm X-T4 — Body Only",
    subtitle: "Used · 8,200 shutter actuations",
    price: 890,
    grade: "Grade A-",
    verifiedLabel: "Verified Seller",
    matchPct: 94,
  },
  a6400: {
    id: "a6400",
    title: "Sony A6400 — Body Only",
    subtitle: "Used · light grip wear",
    price: 610,
    grade: "Grade B+",
    verifiedLabel: "Verified Seller",
    matchPct: 88,
  },
};

export const BODY_KEYS: BodyKey[] = ["xt4", "a6400"];

// ---------------------------------------------------------------------------
// Add-ons. Each is an independent quantity stepper, not a toggle — several
// have a `maxQty` above 1 (spare battery, SD card) specifically so the
// discount function below has both a "how many kinds" and a "how many units"
// axis to read, instead of degenerating into a plain item-count checklist.
// ---------------------------------------------------------------------------
export type AddonKey = "hood" | "battery" | "case" | "card" | "shipping";

export type Addon = {
  key: AddonKey;
  label: string;
  unitLabel: string;
  unitPrice: number;
  maxQty: number;
  icon: LucideIcon;
};

export const ADDONS: Addon[] = [
  { key: "hood", label: "Official lens hood", unitLabel: "hood", unitPrice: 24, maxQty: 1, icon: Aperture },
  { key: "battery", label: "Spare NP-W235 battery", unitLabel: "battery", unitPrice: 42, maxQty: 2, icon: Battery },
  { key: "case", label: "Weatherproof hard case", unitLabel: "case", unitPrice: 68, maxQty: 1, icon: Package },
  { key: "card", label: "128GB UHS-II SD card", unitLabel: "card", unitPrice: 34, maxQty: 2, icon: HardDrive },
  { key: "shipping", label: "Express 2-day shipping", unitLabel: "shipment", unitPrice: 16, maxQty: 1, icon: Truck },
];

export const ADDON_KEYS: AddonKey[] = ADDONS.map((a) => a.key);

export type Quantities = Record<AddonKey, number>;

export const DEFAULT_QUANTITIES: Quantities = {
  hood: 0,
  battery: 1,
  case: 0,
  card: 1,
  shipping: 0,
};

// ---------------------------------------------------------------------------
// THE discount function. Deterministic, documented, and the ONLY place a
// bundle discount percentage is computed anywhere on this route — the hero
// receipt, the hero savings bar, and the closing CTA all read the SAME
// `Invoice` object this produces for the current (body, quantities) pair.
//
//   breadth = (number of DISTINCT add-on kinds selected) x 4
//     — rewards bundling a *variety* of accessories with the body.
//   depth   = (total add-on units selected beyond one-per-kind) x 1
//     — a smaller bonus for buying extra units of a kind already in the cart.
//   discountPct = min(20, breadth + depth)
//
// The 20% ceiling is reachable exactly: at all 5 kinds selected (breadth=20)
// extra units can no longer move the number (20+depth is clamped back to
// 20) — a deliberate "variety first, then it saturates" curve, not an
// arbitrary cap untethered from the inputs.
//
// "Savings vs buying separately" is not a second number invented for a
// headline: buying separately is exactly `preDiscountTotal` (the sum of
// each item's own standalone price, the same prices used to build the
// receipt lines) with 0% knocked off, so `discountAmount` IS the savings
// figure, read once and displayed everywhere it is shown.
// ---------------------------------------------------------------------------
export type InvoiceLine = {
  key: AddonKey;
  label: string;
  unitLabel: string;
  unitPrice: number;
  qty: number;
  lineTotal: number;
};

export type Invoice = {
  body: Body;
  lines: InvoiceLine[]; // only qty > 0 lines — what the printed receipt shows
  addonsSubtotal: number;
  preDiscountTotal: number; // "buying separately"
  distinctCount: number;
  totalUnits: number;
  discountPct: number;
  discountAmount: number; // "savings vs buying separately"
  finalTotal: number;
};

export function computeInvoice(bodyKey: BodyKey, quantities: Quantities): Invoice {
  const body = BODIES[bodyKey];

  const allLines: InvoiceLine[] = ADDONS.map((addon) => {
    const qty = Math.min(addon.maxQty, Math.max(0, quantities[addon.key] ?? 0));
    return {
      key: addon.key,
      label: addon.label,
      unitLabel: addon.unitLabel,
      unitPrice: addon.unitPrice,
      qty,
      lineTotal: qty * addon.unitPrice,
    };
  });

  const lines = allLines.filter((line) => line.qty > 0);
  const addonsSubtotal = lines.reduce((sum, line) => sum + line.lineTotal, 0);
  const preDiscountTotal = body.price + addonsSubtotal;

  const distinctCount = lines.length;
  const totalUnits = lines.reduce((sum, line) => sum + line.qty, 0);
  const breadth = distinctCount * 4;
  const depth = Math.max(0, totalUnits - distinctCount);
  const discountPct = Math.min(20, breadth + depth);

  const discountAmount = Math.round((preDiscountTotal * discountPct) / 100);
  const finalTotal = preDiscountTotal - discountAmount;

  return {
    body,
    lines,
    addonsSubtotal,
    preDiscountTotal,
    distinctCount,
    totalUnits,
    discountPct,
    discountAmount,
    finalTotal,
  };
}

export function formatUSD(n: number): string {
  return `$${n.toLocaleString("en-US")}`;
}

// ---------------------------------------------------------------------------
// Product-preview catalog (section 2) — fixed example listings, independent
// of the hero's bundle builder. Standard proof set: AI match reasoning,
// condition grade, seller verification, before/after discount.
// ---------------------------------------------------------------------------
export type CatalogListing = {
  id: string;
  title: string;
  subtitle: string;
  icon: LucideIcon;
  matchPct: number;
  matchReason: string;
  grade: string;
  verifiedLabel: string;
  priceBefore: number;
  priceAfter: number;
};

export const CATALOG: CatalogListing[] = [
  {
    id: "eos-r6",
    title: "Canon EOS R6 — Body Only",
    subtitle: "Used · Grade A",
    icon: Aperture,
    matchPct: 91,
    matchReason:
      "Matched on sensor generation and shutter count: this body's 6,100 actuations sit well inside the low-use band you've favored in past saves, and its autofocus module matches the version you viewed twice this week.",
    grade: "Grade A",
    verifiedLabel: "Verified Seller",
    priceBefore: 1550,
    priceAfter: 1180,
  },
  {
    id: "peak-strap",
    title: "Peak Design Slide Strap",
    subtitle: "Used · Grade A-",
    icon: Package,
    matchPct: 82,
    matchReason:
      "Matched on accessory compatibility: this strap's anchor size fits every body you've saved this month, and its wear pattern reads as cosmetic-only in our condition pass, not structural.",
    grade: "Grade A-",
    verifiedLabel: "Verified Seller",
    priceBefore: 70,
    priceAfter: 46,
  },
  {
    id: "godox-flash",
    title: "Godox V1 Round Flash",
    subtitle: "Used · Grade B+",
    icon: Battery,
    matchPct: 76,
    matchReason:
      "Matched on lighting kit gaps: you've bundled flashes with bodies in three past builds, and this unit's charge-cycle count still sits in the top condition tier for its age.",
    grade: "Grade B+",
    verifiedLabel: "Verified Seller",
    priceBefore: 330,
    priceAfter: 239,
  },
];

export function discountPct(listing: Pick<CatalogListing, "priceBefore" | "priceAfter">): number {
  return Math.round((1 - listing.priceAfter / listing.priceBefore) * 100);
}
