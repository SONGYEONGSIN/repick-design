import {
  BadgeCheck,
  Camera,
  CheckCircle2,
  ScanLine,
  Stethoscope,
  Wrench,
  type LucideIcon,
} from "lucide-react";

export type Stage = {
  id: string;
  label: string;
  /** Position (0-100) on the scrub at which this stage locks in. */
  threshold: number;
  caption: string;
  Icon: LucideIcon;
};

// Six fixed pipeline stages. Thresholds are spaced 20 apart across the 0-100 scrub range.
export const STAGES: Stage[] = [
  {
    id: "intake",
    label: "Intake Scan",
    threshold: 0,
    caption: "Serial number + carrier lock status confirmed",
    Icon: ScanLine,
  },
  {
    id: "diagnostics",
    label: "Diagnostics",
    threshold: 20,
    caption: "38-point hardware + battery health test",
    Icon: Stethoscope,
  },
  {
    id: "parts",
    label: "Parts Replaced",
    threshold: 40,
    caption: "Worn components swapped, OEM-grade only",
    Icon: Wrench,
  },
  {
    id: "grading",
    label: "Grading",
    threshold: 60,
    caption: "Cosmetic + functional condition grade assigned",
    Icon: BadgeCheck,
  },
  {
    id: "photography",
    label: "Photography",
    threshold: 80,
    caption: "12-angle true-condition photo set captured",
    Icon: Camera,
  },
  {
    id: "listed",
    label: "Listed",
    threshold: 100,
    caption: "Live in the repick marketplace",
    Icon: CheckCircle2,
  },
];

// Non-zero default: the fold shows a listing already partway through the pipeline, not an
// all-unearned start state.
export const DEFAULT_POSITION = 45;

// Price confidence is a pure function of HOW MANY stages are earned so far (the ratchet's
// high-water mark) — never of the scrub's live position. Index = number of stages earned (0..6).
export const CONFIDENCE_BY_EARNED = [14, 32, 50, 68, 83, 94, 99] as const;

export function getEarnedStageIds(maxPositionReached: number): string[] {
  return STAGES.filter((s) => s.threshold <= maxPositionReached).map((s) => s.id);
}

export function getConfidenceScore(earnedCount: number): number {
  const i = Math.max(0, Math.min(CONFIDENCE_BY_EARNED.length - 1, earnedCount));
  return CONFIDENCE_BY_EARNED[i];
}

export type Product = {
  id: string;
  title: string;
  subtitle: string;
  image: string;
  imageAlt: string;
  matchPct: number;
  matchReason: string;
  grade: string;
  verifiedLabel: string;
  priceBefore: number;
  priceAfter: number;
};

export function discountPct(p: Pick<Product, "priceBefore" | "priceAfter">): number {
  return Math.round((1 - p.priceAfter / p.priceBefore) * 100);
}

export function formatUSD(n: number): string {
  return `$${n.toLocaleString("en-US")}`;
}

export const PRODUCTS: Product[] = [
  {
    id: "iphone-13-pro",
    title: "iPhone 13 Pro",
    subtitle: "128GB · Graphite",
    image: "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=480&h=480&fit=crop&q=80",
    imageAlt: "Refurbished iPhone photographed against a neutral studio background",
    matchPct: 96,
    matchReason: "Matched on battery health + factory unlock",
    grade: "Grade A-",
    verifiedLabel: "Verified Seller",
    priceBefore: 710,
    priceAfter: 489,
  },
  {
    id: "sony-wh1000xm4",
    title: "Sony WH-1000XM4",
    subtitle: "Over-ear · Black",
    image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=480&h=480&fit=crop&q=80",
    imageAlt: "Refurbished over-ear headphones photographed against a neutral studio background",
    matchPct: 91,
    matchReason: "Matched on ANC function + hinge wear",
    grade: "Grade B+",
    verifiedLabel: "Verified Seller",
    priceBefore: 280,
    priceAfter: 179,
  },
  {
    id: "macbook-air-m1",
    title: "MacBook Air M1",
    subtitle: "256GB · Space Gray",
    image: "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=560&h=420&fit=crop&q=80",
    imageAlt: "Refurbished laptop, closed, photographed against a neutral studio background",
    matchPct: 94,
    matchReason: "Matched on battery cycle count + keyboard wear",
    grade: "Grade A",
    verifiedLabel: "Verified Seller",
    priceBefore: 999,
    priceAfter: 679,
  },
  {
    id: "galaxy-s22",
    title: "Samsung Galaxy S22",
    subtitle: "128GB · Phantom Black",
    image: "https://images.unsplash.com/photo-1598327105666-5b89351aff97?w=480&h=480&fit=crop&q=80",
    imageAlt: "Refurbished Android smartphone photographed against a neutral studio background",
    matchPct: 89,
    matchReason: "Matched on screen burn-in test + battery health",
    grade: "Grade B+",
    verifiedLabel: "Verified Seller",
    priceBefore: 560,
    priceAfter: 349,
  },
];
