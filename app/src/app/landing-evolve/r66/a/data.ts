// Fixed, deterministic fixtures. No Math.random / Date.now / new Date anywhere in this module or
// anything that consumes it — the "live" device below is pure recomputation over this array,
// driven only by the three priority-weight numbers the visitor sets with the sliders.

export type Grade = "A" | "A-" | "B+" | "B";

export const GRADE_SCORE: Record<Grade, number> = { A: 100, "A-": 85, "B+": 70, B: 55 };

export interface Sneaker {
  id: string;
  name: string;
  category: string;
  price: number;
  retailPrice: number;
  grade: Grade;
  verified: boolean;
  shippingDays: number;
  blurb: string;
  image: string;
  imageAlt: string;
}

// Five real-feeling listings from repick's sneaker-resale vertical. Prices, grades and shipping
// windows are hand-authored fixtures, not live data — they exist so the weighting math below has
// something real to recompute over every time a slider moves.
export const SNEAKERS: Sneaker[] = [
  {
    id: "aj1-chicago",
    name: "Air Jordan 1 ‘Chicago’",
    category: "High-top leather",
    price: 140,
    retailPrice: 220,
    grade: "A",
    verified: true,
    shippingDays: 1,
    blurb: "Deadstock condition, original box. Seller ships same day from a verified lot.",
    image: "https://images.unsplash.com/photo-1441986300917-64674bd600d8",
    imageAlt: "A pair of high-top leather sneakers placed side by side",
  },
  {
    id: "airmax-90",
    name: "Nike Air Max 90",
    category: "Running, low-top",
    price: 78,
    retailPrice: 140,
    grade: "A-",
    verified: true,
    shippingDays: 2,
    blurb: "Worn twice indoors. Midsole and laces both unmarked, box included.",
    image: "https://images.unsplash.com/photo-1549298916-b41d501d3772",
    imageAlt: "A pair of white and orange running sneakers against a plain backdrop",
  },
  {
    id: "nb-550",
    name: "New Balance 550",
    category: "Court, low-top",
    price: 60,
    retailPrice: 110,
    grade: "B+",
    verified: true,
    shippingDays: 3,
    blurb: "Light creasing at the toe box only. Outsole shows normal light wear.",
    image: "https://images.unsplash.com/photo-1543076447-215ad9ba6923",
    imageAlt: "A pair of classic white-toned sneakers",
  },
  {
    id: "asics-trail",
    name: "Asics Gel-Trail",
    category: "Trail running",
    price: 54,
    retailPrice: 130,
    grade: "B+",
    verified: false,
    shippingDays: 5,
    blurb: "New seller's first listing. Tread is close to full depth, no repairs.",
    image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff",
    imageAlt: "A white and grey trail running sneaker photographed on a plain background",
  },
  {
    id: "veja-knit",
    name: "Veja Knit Trainer",
    category: "Knit, low-top",
    price: 45,
    retailPrice: 150,
    grade: "B",
    verified: true,
    shippingDays: 7,
    blurb: "Knit upper is pilled at the heel. Sole unit and laces are both original.",
    image: "https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a",
    imageAlt: "A minimalist grey knit trainer with a thick white sole on a plain backdrop",
  },
];

export function discountPercent(s: Sneaker): number {
  return Math.round((1 - s.price / s.retailPrice) * 100);
}

// Price score is a min-max normalization of discount% ACROSS THIS POOL — so the axis always
// spans the full 0-100 range regardless of the absolute discount numbers above. Pure function of
// the fixed array; recomputed at module load, never per-render.
const DISCOUNTS = SNEAKERS.map(discountPercent);
const MIN_DISCOUNT = Math.min(...DISCOUNTS);
const DISCOUNT_SPAN = Math.max(...DISCOUNTS) - MIN_DISCOUNT;

export function priceScore(s: Sneaker): number {
  if (DISCOUNT_SPAN === 0) return 50;
  return Math.round(((discountPercent(s) - MIN_DISCOUNT) / DISCOUNT_SPAN) * 100);
}

export function conditionScore(s: Sneaker): number {
  return GRADE_SCORE[s.grade];
}

export function speedScore(s: Sneaker): number {
  return Math.max(0, Math.min(100, 100 - (s.shippingDays - 1) * 15));
}

export interface Weights {
  price: number;
  condition: number;
  speed: number;
}

export const DEFAULT_WEIGHTS: Weights = { price: 30, condition: 70, speed: 25 };
export const WEIGHT_MIN = 0;
export const WEIGHT_MAX = 100;

/** The one function every section on this page reads through — never a separate hardcoded figure. */
export function fitScore(s: Sneaker, w: Weights): number {
  const total = w.price + w.condition + w.speed;
  if (total <= 0) return 0;
  return Math.round(
    (w.price * priceScore(s) + w.condition * conditionScore(s) + w.speed * speedScore(s)) / total,
  );
}

export interface Ranked {
  sneaker: Sneaker;
  score: number;
  rank: number;
  contributions: { price: number; condition: number; speed: number };
}

/** Full pool, ranked by the current weights. Ties keep the fixed array order (stable sort). */
export function rankedSneakers(w: Weights): Ranked[] {
  const total = Math.max(w.price + w.condition + w.speed, 1);
  const withScore = SNEAKERS.map((sneaker) => ({
    sneaker,
    score: fitScore(sneaker, w),
    contributions: {
      price: Math.round((w.price * priceScore(sneaker)) / total),
      condition: Math.round((w.condition * conditionScore(sneaker)) / total),
      speed: Math.round((w.speed * speedScore(sneaker)) / total),
    },
  }));
  return withScore
    .map((x, i) => ({ ...x, originalIndex: i }))
    .sort((a, b) => b.score - a.score || a.originalIndex - b.originalIndex)
    .map((x, i) => ({ ...x, rank: i + 1 }));
}

/** Fixed unit vectors for the three radar axes (Price top, Condition bottom-right, Speed
 * bottom-left) — hardcoded rather than computed from Math.cos/sin so there is no floating-point
 * surface at all between server and client render passes. */
export const RADAR_AXES: { label: string; key: keyof Weights; unit: [number, number] }[] = [
  { label: "Price", key: "price", unit: [0, -1] },
  { label: "Condition", key: "condition", unit: [0.87, 0.5] },
  { label: "Delivery", key: "speed", unit: [-0.87, 0.5] },
];
