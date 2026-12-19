// Fixed, deterministic data for the Trust Checklist mechanic. No Math.random, no Date.now/new
// Date anywhere in this module or in model.ts. Five checkpoints, each worth a fixed 20 points —
// tapping (revealing) any subset of them, in any order, sums to the live trust score that every
// other section on this page reads through the pure functions in model.ts.

import {
  BadgeCheck,
  Fingerprint,
  Gem,
  ShieldCheck,
  Truck,
  type LucideIcon,
} from "lucide-react";

export type CheckpointId = "sellerId" | "condition" | "authenticity" | "protection" | "shipping";

export const POINTS_PER_CHECK = 20;
export const MAX_SCORE = 100;

export interface CheckpointDef {
  id: CheckpointId;
  label: string;
  Icon: LucideIcon;
  /** Always-visible line, shown while the row is collapsed. */
  teaser: string;
  /** Revealed only once this row is tapped — one concrete line of proof. */
  detail: string;
}

// Order here is the on-screen order only — the scoring and the product unlocks never depend on
// WHICH ids are in the revealed set, only on how many, so tapping them in any sequence produces
// the same score.
export const CHECKPOINTS: CheckpointDef[] = [
  {
    id: "sellerId",
    label: "Seller identity verified",
    Icon: ShieldCheck,
    teaser: "Every seller's government ID is checked before their first listing goes live.",
    detail:
      "ID is matched against the seller's payout account on file. Accounts that fail re-verification are suspended within 24 hours, before any new listing can post.",
  },
  {
    id: "condition",
    label: "Condition independently graded",
    Icon: Gem,
    teaser: "A third-party inspector grades the item — never the seller.",
    detail:
      "Inspectors photograph 12 reference points per item and assign a 1–10 condition grade at a separate facility, with no input from the seller who listed it.",
  },
  {
    id: "authenticity",
    label: "Authenticity checked on branded goods",
    Icon: Fingerprint,
    teaser: "Logoed items pass a multi-point authenticity scan before they can list.",
    detail:
      "Serial numbers, stitching patterns and hardware are checked against manufacturer records. Items that fail the scan are pulled before they ever reach the catalog.",
  },
  {
    id: "protection",
    label: "Buyer protection on every order",
    Icon: BadgeCheck,
    teaser: "A full refund window applies automatically — no opt-in required.",
    detail:
      "If an item doesn't match its listing, buyers are refunded within 48 hours of opening a claim. It's covered by default on every order, at no extra fee.",
  },
  {
    id: "shipping",
    label: "Ships in 48h or the order is refunded",
    Icon: Truck,
    teaser: "Sellers have 48 hours to hand the order to the carrier.",
    detail:
      "The carrier scan is tracked automatically. Miss the 48-hour window and the buyer is refunded without filing a claim — nothing for them to request.",
  },
];

export type ConditionLabel = "Fair" | "Good" | "Very Good" | "Excellent";

export interface Product {
  id: string;
  title: string;
  price: number;
  originalPrice: number;
  matchPct: number;
  conditionGrade: number; // 1-10, independently assigned
  conditionLabel: ConditionLabel;
  verifiedSeller: boolean;
  /** Trust score required before this listing shows as covered by buyer protection. */
  unlockScore: number;
  reasonTags: string[];
  photoId: string;
  alt: string;
}

// Five listings, unlock thresholds at every 20-point step — so each single checkpoint tapped
// unlocks exactly one more listing, in whichever order a visitor opens them.
export const PRODUCTS: Product[] = [
  {
    id: "jacket",
    title: "Shearling-Collar Trucker Jacket",
    price: 128,
    originalPrice: 240,
    matchPct: 95,
    conditionGrade: 9,
    conditionLabel: "Excellent",
    verifiedSeller: true,
    unlockScore: 20,
    reasonTags: ["Matches your outerwear lean", "Top condition grade in this set"],
    photoId: "1544022613-e87ca75a784a",
    alt: "A denim trucker jacket with a shearling collar laid flat against a neutral surface",
  },
  {
    id: "watch",
    title: "Analog Field Watch",
    price: 146,
    originalPrice: 310,
    matchPct: 91,
    conditionGrade: 8,
    conditionLabel: "Very Good",
    verifiedSeller: true,
    unlockScore: 40,
    reasonTags: ["Ships from a top-rated seller", "Low wrist time, barely worn"],
    photoId: "1524592094714-0f0654e20314",
    alt: "A steel analog field watch with a canvas strap laid on a plain surface",
  },
  {
    id: "tote",
    title: "Structured Leather Tote",
    price: 92,
    originalPrice: 165,
    matchPct: 88,
    conditionGrade: 7,
    conditionLabel: "Good",
    verifiedSeller: true,
    unlockScore: 60,
    reasonTags: ["Matches your minimal lean", "Hardware intact, no cracking"],
    photoId: "1548036328-c9fa89d128fa",
    alt: "A structured black leather tote bag with minimal hardware on a plain surface",
  },
  {
    id: "camera",
    title: "Mirrorless Camera Body",
    price: 610,
    originalPrice: 1150,
    matchPct: 94,
    conditionGrade: 9,
    conditionLabel: "Excellent",
    verifiedSeller: true,
    unlockScore: 80,
    reasonTags: ["Shutter count read from firmware", "No sensor marks at f/16"],
    photoId: "1495121605193-b116b5b09a56",
    alt: "A mirrorless camera body photographed against a plain studio background",
  },
  {
    id: "field-jacket",
    title: "Waxed Canvas Field Jacket",
    price: 74,
    originalPrice: 150,
    matchPct: 83,
    conditionGrade: 6,
    conditionLabel: "Fair",
    verifiedSeller: false,
    unlockScore: 100,
    reasonTags: ["Budget-friendly pick", "Seller verification still in progress"],
    photoId: "1551698618-1dfe5d97d256",
    alt: "A tan waxed-canvas field jacket hanging against a plain wall",
  },
];

export const TESTIMONIALS = [
  {
    name: "Priya N.",
    handle: "@priyareshops",
    quote:
      "I opened every check before I bought anything, just to see the score climb. Only after that did I notice three more listings had switched to protected.",
  },
  {
    name: "Owen K.",
    handle: "@owenkeeps",
    quote:
      "The jacket I wanted stayed on 'protection pending' until I tapped the shipping check. Small thing, but it told me exactly what I was missing.",
  },
  {
    name: "Marisol T.",
    handle: "@marisolthrifts",
    quote:
      "None of the checks are hidden behind a FAQ link — they're right there, and tapping one actually changes what you can safely buy.",
  },
];
