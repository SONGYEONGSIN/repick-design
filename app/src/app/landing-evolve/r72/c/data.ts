// Fixed, hand-picked data pools for the dual-stepper trade-in ledger. Both pools are static and
// the ledger is a pure function over the two counts — no randomness, no clock reads, so the
// result is identical on server and client.

export type Grade = "Like New" | "Excellent" | "Good";

export interface TradeInSlotItem {
  id: string;
  name: string;
  category: string;
  grade: Grade;
  payout: number;
}

export interface BuySlotItem {
  id: string;
  name: string;
  category: string;
  grade: Grade;
  match: number;
  price: number;
  retail: number;
  reasoning: string;
  image: string;
}

export const MIN_COUNT = 0;
export const MAX_COUNT = 6;

export const TRADE_IN_POOL: TradeInSlotItem[] = [
  { id: "ti-1", name: "Quilted Leather Jacket", category: "Outerwear", grade: "Excellent", payout: 68 },
  { id: "ti-2", name: "Raw Denim Jacket", category: "Outerwear", grade: "Good", payout: 42 },
  { id: "ti-3", name: "Wool Overcoat", category: "Outerwear", grade: "Excellent", payout: 85 },
  { id: "ti-4", name: "Silk Blouse", category: "Tops", grade: "Good", payout: 28 },
  { id: "ti-5", name: "Canvas Tote Bag", category: "Bags", grade: "Like New", payout: 19 },
  { id: "ti-6", name: "Cable-Knit Sweater", category: "Tops", grade: "Good", payout: 34 },
];

export const BUY_POOL: BuySlotItem[] = [
  {
    id: "b-1",
    name: "Vintage Denim Jacket",
    category: "Outerwear",
    grade: "Excellent",
    match: 96,
    price: 54,
    retail: 120,
    reasoning: "Matched to the denim category and size run from your trade-in.",
    image: "https://images.unsplash.com/photo-1495121605193-b116b5b09a56",
  },
  {
    id: "b-2",
    name: "Tailored Wool Blazer",
    category: "Outerwear",
    grade: "Like New",
    match: 91,
    price: 72,
    retail: 180,
    reasoning: "Matched to your outerwear size and recent saves.",
    image: "https://images.unsplash.com/photo-1441986300917-64674bd600d8",
  },
  {
    id: "b-3",
    name: "Suede Ankle Boots",
    category: "Shoes",
    grade: "Good",
    match: 88,
    price: 46,
    retail: 110,
    reasoning: "Matched to your shoe size and the neutral palette you tend to pick.",
    image: "https://images.unsplash.com/photo-1560243563-062bfc001d68",
  },
  {
    id: "b-4",
    name: "Cashmere Scarf",
    category: "Accessories",
    grade: "Excellent",
    match: 93,
    price: 24,
    retail: 60,
    reasoning: "Matched to accessories you've saved before.",
    image: "https://images.unsplash.com/photo-1543076447-215ad9ba6923",
  },
  {
    id: "b-5",
    name: "Linen Button-Up Shirt",
    category: "Tops",
    grade: "Good",
    match: 85,
    price: 31,
    retail: 70,
    reasoning: "Matched to your preferred fit and warm-weather picks.",
    image: "https://images.unsplash.com/photo-1509631179647-0177331693ae",
  },
  {
    id: "b-6",
    name: "Leather Crossbody Bag",
    category: "Bags",
    grade: "Excellent",
    match: 90,
    price: 58,
    retail: 140,
    reasoning: "Matched to your accessory size and color history.",
    image: "https://images.unsplash.com/photo-1590874103328-eac38a683ce7",
  },
];

export interface LedgerResult {
  tradeInCount: number;
  buyCount: number;
  tradeInItems: TradeInSlotItem[];
  buyItems: BuySlotItem[];
  totalPayout: number;
  totalCost: number;
  totalRetail: number;
  totalSavings: number;
  netTotal: number;
}

export function clampCount(value: number): number {
  return Math.min(MAX_COUNT, Math.max(MIN_COUNT, value));
}

export function computeLedger(tradeInCount: number, buyCount: number): LedgerResult {
  const safeTradeIn = clampCount(tradeInCount);
  const safeBuy = clampCount(buyCount);
  const tradeInItems = TRADE_IN_POOL.slice(0, safeTradeIn);
  const buyItems = BUY_POOL.slice(0, safeBuy);
  const totalPayout = tradeInItems.reduce((sum, item) => sum + item.payout, 0);
  const totalCost = buyItems.reduce((sum, item) => sum + item.price, 0);
  const totalRetail = buyItems.reduce((sum, item) => sum + item.retail, 0);
  const totalSavings = totalRetail - totalCost;
  const netTotal = totalPayout - totalCost;

  return {
    tradeInCount: safeTradeIn,
    buyCount: safeBuy,
    tradeInItems,
    buyItems,
    totalPayout,
    totalCost,
    totalRetail,
    totalSavings,
    netTotal,
  };
}

export function formatMoney(amount: number): string {
  return `$${Math.abs(Math.round(amount)).toLocaleString("en-US")}`;
}

export function discountPercent(price: number, retail: number): number {
  return Math.round((1 - price / retail) * 100);
}

export interface NetDescription {
  amount: string;
  label: string;
  tone: "credit" | "debit" | "even";
}

export function describeNet(netTotal: number): NetDescription {
  if (netTotal > 0) {
    return { amount: `+${formatMoney(netTotal)}`, label: "repick pays you", tone: "credit" };
  }
  if (netTotal < 0) {
    return { amount: `-${formatMoney(netTotal)}`, label: "you add to close it out", tone: "debit" };
  }
  return { amount: formatMoney(0), label: "trade comes out even", tone: "even" };
}
