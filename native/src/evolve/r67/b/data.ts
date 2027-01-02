// native/src/evolve/r67/b/data.ts — deterministic dummy data + pure helpers
// for the Schedule a Live Selling Stream screen.
//
// No Math.random / Date.now / argument-less `new Date()` anywhere below.
// Every inventory field and every available slot is a fixed literal.

export type InventoryItem = {
  id: string;
  title: string;
  categoryLabel: string;
  conditionLabel: string;
  /** Listing price in KRW. Fixed literal. */
  priceWon: number;
  swatchTone: 1 | 2 | 3;
};

// A seller's sellable inventory to pick a stream lineup from. Nine items —
// comfortably more than MIN_LINEUP_ITEMS, so there is real slack on both
// sides of the minimum (well under it, right at it, and above it).
export const INVENTORY_ITEMS: InventoryItem[] = [
  {
    id: "inv-denim-jacket",
    title: "Vintage Levi's Trucker Jacket, size M",
    categoryLabel: "Apparel",
    conditionLabel: "Good",
    priceWon: 62000,
    swatchTone: 1,
  },
  {
    id: "inv-polaroid-sx70",
    title: "Polaroid SX-70 Land Camera",
    categoryLabel: "Cameras",
    conditionLabel: "Excellent",
    priceWon: 185000,
    swatchTone: 2,
  },
  {
    id: "inv-record-player",
    title: "Audio-Technica AT-LP120 Turntable",
    categoryLabel: "Audio",
    conditionLabel: "Like new",
    priceWon: 240000,
    swatchTone: 3,
  },
  {
    id: "inv-enamel-pins",
    title: "Enamel Pin Set, 12 pieces",
    categoryLabel: "Collectibles",
    conditionLabel: "New",
    priceWon: 18000,
    swatchTone: 1,
  },
  {
    id: "inv-leather-satchel",
    title: "Hand-stitched Leather Satchel",
    categoryLabel: "Bags",
    conditionLabel: "Good",
    priceWon: 97000,
    swatchTone: 2,
  },
  {
    id: "inv-ceramic-mugs",
    title: "Hand-thrown Ceramic Mug Pair",
    categoryLabel: "Home",
    conditionLabel: "Like new",
    priceWon: 29000,
    swatchTone: 3,
  },
  {
    id: "inv-trading-cards",
    title: "Sealed 1998 Trading Card Booster Box",
    categoryLabel: "Collectibles",
    conditionLabel: "New",
    priceWon: 420000,
    swatchTone: 1,
  },
  {
    id: "inv-wool-scarf",
    title: "Merino Wool Scarf, charcoal",
    categoryLabel: "Apparel",
    conditionLabel: "New",
    priceWon: 22000,
    swatchTone: 2,
  },
  {
    id: "inv-film-stock",
    title: "Expired Fujifilm Superia, 5-roll bundle",
    categoryLabel: "Film",
    conditionLabel: "New",
    priceWon: 34000,
    swatchTone: 3,
  },
];

/** Minimum number of lineup items required before a stream can be scheduled. */
export const MIN_LINEUP_ITEMS = 3;

export type StreamSlot = {
  id: string;
  dayLabel: string;
  dateLabel: string;
  timeRangeLabel: string;
  noteLabel: string;
};

// Fixed list of upcoming slots the seller can go live in. A short list
// rather than a calendar widget, per the brief — simpler and deterministic.
export const AVAILABLE_STREAM_SLOTS: StreamSlot[] = [
  {
    id: "slot-fri-evening",
    dayLabel: "Fri",
    dateLabel: "Dec 12",
    timeRangeLabel: "7:00 PM – 8:00 PM",
    noteLabel: "Weeknight peak traffic",
  },
  {
    id: "slot-sat-morning",
    dayLabel: "Sat",
    dateLabel: "Dec 13",
    timeRangeLabel: "10:00 AM – 11:00 AM",
    noteLabel: "Weekend browsing window",
  },
  {
    id: "slot-sat-evening",
    dayLabel: "Sat",
    dateLabel: "Dec 13",
    timeRangeLabel: "8:00 PM – 9:00 PM",
    noteLabel: "Highest average viewers",
  },
  {
    id: "slot-sun-afternoon",
    dayLabel: "Sun",
    dateLabel: "Dec 14",
    timeRangeLabel: "2:00 PM – 3:00 PM",
    noteLabel: "Low competing streams",
  },
  {
    id: "slot-mon-evening",
    dayLabel: "Mon",
    dateLabel: "Dec 15",
    timeRangeLabel: "7:30 PM – 8:30 PM",
    noteLabel: "Steady returning-buyer slot",
  },
];

export function findSlotById(id: string): StreamSlot | undefined {
  return AVAILABLE_STREAM_SLOTS.find((slot) => slot.id === id);
}

export function findInventoryItemById(id: string): InventoryItem | undefined {
  return INVENTORY_ITEMS.find((item) => item.id === id);
}

// Literal "KRW " prefix, never the ₩ glyph — this app's currency formatting
// avoids a known glyph-rendering issue when the glyph sits directly against
// tabular digits.
export function formatWon(amountWon: number): string {
  const digits = Math.round(amountWon).toString();
  const withCommas = digits.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  return `KRW ${withCommas}`;
}
