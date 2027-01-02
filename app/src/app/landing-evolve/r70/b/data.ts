// Fixed, deterministic catalog data for this route. No Math.random, no Date.now, no new Date() —
// every number below is a literal or a pure function of literals, so the same hub always produces
// the same listing numbers on every render, every machine, every time.

export type SizeClass = "medium" | "large";

export interface Hub {
  id: string;
  name: string;
  tag: string; // short descriptor shown under the pin label
  x: number; // 0-100, position on the abstract diagram viewBox
  y: number; // 0-100
  distanceMiles: number;
  shipDaysBase: number;
  discountPctBase: number;
  stockIndex: number; // relative inventory capacity rating for this hub
}

export interface Product {
  id: string;
  name: string;
  category: string;
  sizeClass: SizeClass;
  conditionGrade: string;
  verification: string;
  shippedPrice: number; // what you pay today if repick ships it to you
  retailPrice: number; // new-retail comparison price for this exact spec
  popularityIndex: number; // 0-10, relative demand used to size per-hub stock
  matchTags: string[];
  image: { id: string; alt: string };
}

// Six inspection hubs on an invented, abstract layout — not a real map projection. Distance
// from the central grading lab grows roughly with `distanceMiles`, but stock capacity varies
// independently by hub size, so the two axes don't just mirror each other.
export const HUBS: Hub[] = [
  { id: "millhaven", name: "Millhaven", tag: "Central depot", x: 48, y: 40, distanceMiles: 9, shipDaysBase: 1, discountPctBase: 18, stockIndex: 9 },
  { id: "coldwater", name: "Coldwater Row", tag: "North spur", x: 27, y: 15, distanceMiles: 34, shipDaysBase: 2, discountPctBase: 14, stockIndex: 7 },
  { id: "portelden", name: "Port Elden", tag: "Harbor dock", x: 80, y: 21, distanceMiles: 47, shipDaysBase: 2, discountPctBase: 13, stockIndex: 10 },
  { id: "ashgrove", name: "Ashgrove", tag: "Inland yard", x: 15, y: 65, distanceMiles: 61, shipDaysBase: 3, discountPctBase: 10, stockIndex: 5 },
  { id: "stonebridge", name: "Stonebridge", tag: "River crossing", x: 69, y: 75, distanceMiles: 52, shipDaysBase: 3, discountPctBase: 11, stockIndex: 8 },
  { id: "redfern", name: "Red Fern", tag: "South gate", x: 45, y: 91, distanceMiles: 88, shipDaysBase: 4, discountPctBase: 8, stockIndex: 4 },
];

export const LAB_NODE = { x: 48, y: 52, label: "Grading lab" };

export const DEFAULT_HUB_ID = HUBS[0].id;

// A fixed pool of four furniture listings — bulky enough that freight is the expensive part,
// so "skip the truck, pick it up at the hub" is a real number, not a gesture.
export const PRODUCTS: Product[] = [
  {
    id: "sofa",
    name: "Sawyer three-seat sectional",
    category: "Seating",
    sizeClass: "large",
    conditionGrade: "A−",
    verification: "Inspected twice at intake",
    shippedPrice: 1180,
    retailPrice: 1895,
    popularityIndex: 8,
    matchTags: ["Pet-free home on file", "No frame repairs logged", "Original cushions, re-fluffed"],
    image: { id: "1555041469-a586c61ea9bc", alt: "Olive-green three-seat sectional sofa in a bright room" },
  },
  {
    id: "table",
    name: "Kiln oak dining table",
    category: "Tables",
    sizeClass: "large",
    conditionGrade: "B+",
    verification: "Structurally regraded",
    shippedPrice: 640,
    retailPrice: 980,
    popularityIndex: 6,
    matchTags: ["Seats six with the leaf in", "Hairline finish wear only", "Extension leaf included"],
    image: { id: "1617098900591-3f90928e8c54", alt: "Solid oak dining table with six chairs" },
  },
  {
    id: "chair",
    name: "Wingback lounge chair",
    category: "Seating",
    sizeClass: "medium",
    conditionGrade: "A",
    verification: "Single-owner intake",
    shippedPrice: 310,
    retailPrice: 520,
    popularityIndex: 9,
    matchTags: ["Original upholstery, no odor flags", "Arms re-tightened at intake", "Smoke-free home on file"],
    image: { id: "1506439773649-6e0eb8cfb237", alt: "Tan wingback lounge chair beside a reading lamp" },
  },
  {
    id: "cabinet",
    name: "Walnut record cabinet",
    category: "Storage",
    sizeClass: "medium",
    conditionGrade: "A−",
    verification: "Hardware re-fitted",
    shippedPrice: 275,
    retailPrice: 430,
    popularityIndex: 5,
    matchTags: ["Veneer intact, no water marks", "Hinges replaced at intake", "Interior re-lined"],
    image: { id: "1551298370-9d3d3d4e1e8a", alt: "Walnut record storage cabinet with brass hardware" },
  },
];

export interface HubListing {
  shippingDays: number;
  stockAtHub: number;
  localPickupDiscountPct: number;
  pickupPrice: number;
  pickupSavings: number; // vs shippedPrice, at THIS hub
  retailDiscountPct: number; // condition-grade savings vs retail, hub-independent
  distanceMiles: number;
}

// Pure function: same (hub, product) pair always produces the same listing. Large items get an
// extra point of local-pickup discount because skipping freight matters more the bigger the
// item is — the numbers below reconcile with that rule every time, for every hub.
export function hubListing(hub: Hub, product: Product): HubListing {
  const sizePenaltyDays = product.sizeClass === "large" ? 1 : 0;
  const shippingDays = hub.shipDaysBase + sizePenaltyDays;
  const stockAtHub = Math.max(1, Math.round((hub.stockIndex * product.popularityIndex) / 10));
  const localPickupDiscountPct = hub.discountPctBase + (product.sizeClass === "large" ? 3 : 0);
  const pickupPrice = Math.round(product.shippedPrice * (1 - localPickupDiscountPct / 100));
  const pickupSavings = product.shippedPrice - pickupPrice;
  const retailDiscountPct = Math.round((1 - product.shippedPrice / product.retailPrice) * 100);
  return { shippingDays, stockAtHub, localPickupDiscountPct, pickupPrice, pickupSavings, retailDiscountPct, distanceMiles: hub.distanceMiles };
}

export interface HubTotals {
  hub: Hub;
  totalStock: number;
  totalSavings: number;
  avgDiscountPct: number;
  maxShippingDays: number;
}

// Aggregated across the fixed four-item pool — this is what the closing section and the hero's
// result card restate, so the number on screen at the end of the page is always this function
// applied to whichever hub is currently selected, never a second hand-typed figure.
export function hubTotals(hub: Hub, products: Product[]): HubTotals {
  const listings = products.map((p) => hubListing(hub, p));
  const totalStock = listings.reduce((sum, l) => sum + l.stockAtHub, 0);
  const totalSavings = listings.reduce((sum, l) => sum + l.pickupSavings, 0);
  const avgDiscountPct = Math.round(listings.reduce((sum, l) => sum + l.localPickupDiscountPct, 0) / listings.length);
  const maxShippingDays = Math.max(...listings.map((l) => l.shippingDays));
  return { hub, totalStock, totalSavings, avgDiscountPct, maxShippingDays };
}

export function findHub(id: string): Hub {
  return HUBS.find((h) => h.id === id) ?? HUBS[0];
}

export function formatUsd(n: number): string {
  return `$${n.toLocaleString("en-US")}`;
}
