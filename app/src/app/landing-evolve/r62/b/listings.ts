// Fixed catalog — 36 hardcoded, deterministic listings. No `Math.random()`, no `Date.now()`, no
// `new Date()`: every number below is a literal written once. This pool never changes at runtime;
// only which listings currently satisfy the two brushed ranges changes, which is exactly what the
// Range Finder device is demonstrating.

export type Category = "phone" | "laptop" | "tablet";

export interface Listing {
  id: string;
  name: string;
  category: Category;
  /** Resale price on repick — the number the price brush filters on. */
  price: number;
  /** Original list price before repick's AI-matched discount. */
  listPrice: number;
  /** Battery health percentage — the number the battery brush filters on. */
  batteryHealth: number;
  matchPercent: number;
  conditionGrade: "Grade A" | "Grade B" | "Grade C";
}

// Three hand-picked, fixed Unsplash photo ids, one per category — controlled content, not a
// randomized image service, and already used elsewhere in this catalog (r61, r44, r50).
const PHOTO_ID: Record<Category, string> = {
  phone: "1511707171634-5f897ff02aa9",
  laptop: "1526170375885-4d8ecf77b99f",
  tablet: "1505740420928-5e560c06d30e",
};

export function photoUrl(category: Category, width: number): string {
  return `https://images.unsplash.com/photo-${PHOTO_ID[category]}?w=${width}&q=80&auto=format&fit=crop`;
}

export const PRICE_MIN = 0;
export const PRICE_MAX = 1600;
export const PRICE_STEP = 20;
export const PRICE_MIN_GAP = 100;

export const BATTERY_MIN = 50;
export const BATTERY_MAX = 100;
export const BATTERY_STEP = 1;
export const BATTERY_MIN_GAP = 10;

export const BIN_WIDTH = 200;
export const BIN_COUNT = 8; // (PRICE_MAX - PRICE_MIN) / BIN_WIDTH

export const DEFAULT_PRICE_RANGE: [number, number] = [300, 1100];
export const DEFAULT_BATTERY_RANGE: [number, number] = [65, 100];

export const LISTINGS: readonly Listing[] = [
  { id: "l1", name: "iPhone 11", category: "phone", price: 158, listPrice: 200, batteryHealth: 89, matchPercent: 83, conditionGrade: "Grade B" },
  { id: "l2", name: "iPhone 12", category: "phone", price: 196, listPrice: 270, batteryHealth: 78, matchPercent: 96, conditionGrade: "Grade C" },
  { id: "l3", name: "iPhone 12 Pro", category: "phone", price: 234, listPrice: 350, batteryHealth: 67, matchPercent: 79, conditionGrade: "Grade A" },
  { id: "l4", name: "iPhone 13", category: "phone", price: 272, listPrice: 445, batteryHealth: 56, matchPercent: 92, conditionGrade: "Grade B" },
  { id: "l5", name: "iPhone 13 Pro", category: "phone", price: 310, listPrice: 365, batteryHealth: 96, matchPercent: 75, conditionGrade: "Grade C" },
  { id: "l6", name: "iPhone 14", category: "phone", price: 348, listPrice: 440, batteryHealth: 85, matchPercent: 88, conditionGrade: "Grade A" },
  { id: "l7", name: "iPhone 14 Pro", category: "phone", price: 386, listPrice: 530, batteryHealth: 74, matchPercent: 71, conditionGrade: "Grade B" },
  { id: "l8", name: "iPhone 15", category: "phone", price: 424, listPrice: 635, batteryHealth: 63, matchPercent: 84, conditionGrade: "Grade C" },
  { id: "l9", name: "Galaxy S21", category: "phone", price: 462, listPrice: 755, batteryHealth: 52, matchPercent: 97, conditionGrade: "Grade A" },
  { id: "l10", name: "Galaxy S22", category: "phone", price: 500, listPrice: 590, batteryHealth: 92, matchPercent: 80, conditionGrade: "Grade B" },
  { id: "l11", name: "Galaxy S22 Ultra", category: "phone", price: 538, listPrice: 680, batteryHealth: 81, matchPercent: 93, conditionGrade: "Grade C" },
  { id: "l12", name: "Galaxy S23", category: "phone", price: 576, listPrice: 790, batteryHealth: 70, matchPercent: 76, conditionGrade: "Grade A" },
  { id: "l13", name: "Galaxy Z Flip4", category: "phone", price: 614, listPrice: 915, batteryHealth: 59, matchPercent: 89, conditionGrade: "Grade B" },
  { id: "l14", name: "Pixel 6", category: "phone", price: 652, listPrice: 1070, batteryHealth: 99, matchPercent: 72, conditionGrade: "Grade C" },
  { id: "l15", name: "Pixel 6 Pro", category: "phone", price: 690, listPrice: 810, batteryHealth: 88, matchPercent: 85, conditionGrade: "Grade A" },
  { id: "l16", name: "Pixel 7", category: "phone", price: 728, listPrice: 920, batteryHealth: 77, matchPercent: 98, conditionGrade: "Grade B" },
  { id: "l17", name: "Pixel 7 Pro", category: "phone", price: 766, listPrice: 1050, batteryHealth: 66, matchPercent: 81, conditionGrade: "Grade C" },
  { id: "l18", name: "Pixel 8", category: "phone", price: 804, listPrice: 1200, batteryHealth: 55, matchPercent: 94, conditionGrade: "Grade A" },
  { id: "l19", name: "OnePlus 10 Pro", category: "phone", price: 842, listPrice: 1380, batteryHealth: 95, matchPercent: 77, conditionGrade: "Grade B" },
  { id: "l20", name: "OnePlus 11", category: "phone", price: 880, listPrice: 1035, batteryHealth: 84, matchPercent: 90, conditionGrade: "Grade C" },
  { id: "l21", name: "MacBook Air M1", category: "laptop", price: 918, listPrice: 1160, batteryHealth: 73, matchPercent: 73, conditionGrade: "Grade A" },
  { id: "l22", name: "MacBook Air M2", category: "laptop", price: 956, listPrice: 1310, batteryHealth: 62, matchPercent: 86, conditionGrade: "Grade B" },
  { id: "l23", name: "MacBook Pro 13 M1", category: "laptop", price: 994, listPrice: 1485, batteryHealth: 51, matchPercent: 99, conditionGrade: "Grade C" },
  { id: "l24", name: "MacBook Pro 14 M2", category: "laptop", price: 1032, listPrice: 1690, batteryHealth: 91, matchPercent: 82, conditionGrade: "Grade A" },
  { id: "l25", name: "MacBook Pro 16 M1 Pro", category: "laptop", price: 1070, listPrice: 1260, batteryHealth: 80, matchPercent: 95, conditionGrade: "Grade B" },
  { id: "l26", name: "ThinkPad X1 Carbon G9", category: "laptop", price: 1108, listPrice: 1405, batteryHealth: 69, matchPercent: 78, conditionGrade: "Grade C" },
  { id: "l27", name: "ThinkPad X1 Carbon G10", category: "laptop", price: 1146, listPrice: 1570, batteryHealth: 58, matchPercent: 91, conditionGrade: "Grade A" },
  { id: "l28", name: "Dell XPS 13", category: "laptop", price: 1184, listPrice: 1765, batteryHealth: 98, matchPercent: 74, conditionGrade: "Grade B" },
  { id: "l29", name: "Dell XPS 15", category: "laptop", price: 1222, listPrice: 2005, batteryHealth: 87, matchPercent: 87, conditionGrade: "Grade C" },
  { id: "l30", name: "Surface Laptop 4", category: "laptop", price: 1260, listPrice: 1480, batteryHealth: 76, matchPercent: 70, conditionGrade: "Grade A" },
  { id: "l31", name: "Surface Laptop 5", category: "laptop", price: 1298, listPrice: 1645, batteryHealth: 65, matchPercent: 83, conditionGrade: "Grade B" },
  { id: "l32", name: "iPad Air 5th Gen", category: "tablet", price: 1336, listPrice: 1830, batteryHealth: 54, matchPercent: 96, conditionGrade: "Grade C" },
  { id: "l33", name: "iPad Pro 11 M1", category: "tablet", price: 1374, listPrice: 2050, batteryHealth: 94, matchPercent: 79, conditionGrade: "Grade A" },
  { id: "l34", name: "iPad Pro 12.9 M2", category: "tablet", price: 1412, listPrice: 2315, batteryHealth: 83, matchPercent: 92, conditionGrade: "Grade B" },
  { id: "l35", name: "Asus ZenBook 14", category: "laptop", price: 1450, listPrice: 1705, batteryHealth: 72, matchPercent: 75, conditionGrade: "Grade C" },
  { id: "l36", name: "HP Spectre x360", category: "laptop", price: 1488, listPrice: 1885, batteryHealth: 61, matchPercent: 88, conditionGrade: "Grade A" },
];
