// native/src/evolve/r83/a/data.ts
//
// Deterministic data for the Shop Pause Scheduler screen. Nothing here reads
// the system clock — every date shown is a literal string in a fixed lookup
// table, not computed from `new Date()`/`Date.now()`.

/** One selectable day in the custom calendar grid. `offset` is days from
 * "today" purely for ordering/labelling — it is never derived from a live
 * clock, just a fixed index into this table. */
export type CalendarDay = {
  offset: number;
  weekday: string;
  dateLabel: string; // e.g. "Jan 4"
  full: string; // e.g. "Mon, Jan 4"
};

/** Fixed 21-day window (3 weeks) used by the custom start/resume grid.
 * Index 0 is "today", index 1 is "tomorrow" — the two non-custom quick
 * presets point straight at these two indices. */
export const CALENDAR_DAYS: readonly CalendarDay[] = [
  { offset: 0, weekday: "Sat", dateLabel: "Jan 2", full: "Sat, Jan 2" },
  { offset: 1, weekday: "Sun", dateLabel: "Jan 3", full: "Sun, Jan 3" },
  { offset: 2, weekday: "Mon", dateLabel: "Jan 4", full: "Mon, Jan 4" },
  { offset: 3, weekday: "Tue", dateLabel: "Jan 5", full: "Tue, Jan 5" },
  { offset: 4, weekday: "Wed", dateLabel: "Jan 6", full: "Wed, Jan 6" },
  { offset: 5, weekday: "Thu", dateLabel: "Jan 7", full: "Thu, Jan 7" },
  { offset: 6, weekday: "Fri", dateLabel: "Jan 8", full: "Fri, Jan 8" },
  { offset: 7, weekday: "Sat", dateLabel: "Jan 9", full: "Sat, Jan 9" },
  { offset: 8, weekday: "Sun", dateLabel: "Jan 10", full: "Sun, Jan 10" },
  { offset: 9, weekday: "Mon", dateLabel: "Jan 11", full: "Mon, Jan 11" },
  { offset: 10, weekday: "Tue", dateLabel: "Jan 12", full: "Tue, Jan 12" },
  { offset: 11, weekday: "Wed", dateLabel: "Jan 13", full: "Wed, Jan 13" },
  { offset: 12, weekday: "Thu", dateLabel: "Jan 14", full: "Thu, Jan 14" },
  { offset: 13, weekday: "Fri", dateLabel: "Jan 15", full: "Fri, Jan 15" },
  { offset: 14, weekday: "Sat", dateLabel: "Jan 16", full: "Sat, Jan 16" },
  { offset: 15, weekday: "Sun", dateLabel: "Jan 17", full: "Sun, Jan 17" },
  { offset: 16, weekday: "Mon", dateLabel: "Jan 18", full: "Mon, Jan 18" },
  { offset: 17, weekday: "Tue", dateLabel: "Jan 19", full: "Tue, Jan 19" },
  { offset: 18, weekday: "Wed", dateLabel: "Jan 20", full: "Wed, Jan 20" },
  { offset: 19, weekday: "Thu", dateLabel: "Jan 21", full: "Thu, Jan 21" },
  { offset: 20, weekday: "Fri", dateLabel: "Jan 22", full: "Fri, Jan 22" },
];

export const TODAY_INDEX = 0;
export const TOMORROW_INDEX = 1;

export type ShopListingStatus = "active" | "paused";

export type ShopListing = {
  id: string;
  title: string;
  priceLabel: string;
  status: ShopListingStatus;
};

/** Seed listings — fixed, no randomness. All start active; the screen flips
 * their status locally only once an immediate pause is actually confirmed. */
export const INITIAL_SHOP_LISTINGS: readonly ShopListing[] = [
  { id: "lst-1", title: "Vintage Leather Messenger Bag", priceLabel: "$68.00", status: "active" },
  { id: "lst-2", title: "Ceramic Pour-Over Coffee Set", priceLabel: "$34.00", status: "active" },
  { id: "lst-3", title: "Hand-Knit Wool Scarf, Charcoal", priceLabel: "$22.00", status: "active" },
];
