// Fixed, deterministic data for the "Live Auction Replay Scrub" candidate. Nothing here is
// randomized, fetched, or time-based (no Math.random, no Date.now/new Date) -- every number below
// is a literal, so the page renders identically on server and client and on every reload.
//
// The core dataset is BID_EVENTS: five discrete, pre-recorded states of one real past auction on
// repick. The scrub control never interpolates between them -- it is a continuous drag/click/
// keyboard input over integer indices 0..4, and each index snaps to one of these fixed rows.

export type BidEvent = {
  /** 0-based index, also the scrub control's value. */
  index: number;
  /** Status label shown as the event's headline state. */
  status: string;
  /** Time-remaining / time-elapsed label for this event. */
  time: string;
  /** Price in USD at this point in the auction. */
  price: number;
  /** Cumulative distinct bidders at this point. */
  bidders: number;
  /** One-line note giving the event texture -- used in the detail panel, not decorative filler. */
  note: string;
};

export const AUCTION_ITEM = {
  name: "Leica M6 Camera, chrome",
  brand: "Leica",
  category: "Electronics",
  photoId: "1543076447-215ad9ba6923",
  conditionLabel: "Grade A — light brassing, meter tested",
  matchPct: 96,
  verified: true,
  /** repick's pre-auction estimate, shown as the "before" side of the proof badge. */
  estimate: 560,
};

export const BID_EVENTS: BidEvent[] = [
  {
    index: 0,
    status: "Opening bid",
    time: "7 days left",
    price: 420,
    bidders: 0,
    note: "Listed against repick's estimate of $560 for this body and condition grade.",
  },
  {
    index: 1,
    status: "Early interest",
    time: "4 days left",
    price: 540,
    bidders: 4,
    note: "First four bidders arrived through AI match alerts, not the open search page.",
  },
  {
    index: 2,
    status: "Heating up",
    time: "18 hours left",
    price: 615,
    bidders: 9,
    note: "Crosses the $560 estimate with a full day still on the clock.",
  },
  {
    index: 3,
    status: "Closing fast",
    time: "Final 2 minutes",
    price: 668,
    bidders: 15,
    note: "Six more bidders join in the last hour alone, pushing past $650.",
  },
  {
    index: 4,
    status: "Sold",
    time: "Auction closed",
    price: 742,
    bidders: 21,
    note: "Final hammer price. Paid out to the seller's linked account within 24 hours.",
  },
];

export const DEFAULT_EVENT_INDEX = 4;

export function eventAt(index: number): BidEvent {
  const clamped = Math.max(0, Math.min(BID_EVENTS.length - 1, Math.round(index)));
  return BID_EVENTS[clamped];
}

export function formatUSD(value: number): string {
  return `$${Math.round(value).toLocaleString("en-US")}`;
}

/** Percent above (or below) repick's pre-auction estimate, rounded to the nearest whole point. */
export function estimateDeltaPct(price: number): number {
  return Math.round(((price - AUCTION_ITEM.estimate) / AUCTION_ITEM.estimate) * 100);
}

/** Full sentence describing one event -- used as aria-valuetext and in the sr-only live region,
 * since the scrub's output is primarily a visual update that a keyboard/screen-reader user would
 * otherwise miss entirely. */
export function eventSentence(e: BidEvent): string {
  const delta = estimateDeltaPct(e.price);
  const deltaText = delta >= 0 ? `${delta}% above repick's estimate` : `${Math.abs(delta)}% below repick's estimate`;
  return `Event ${e.index + 1} of ${BID_EVENTS.length}. ${e.status} — ${formatUSD(e.price)}, ${e.bidders} bidder${
    e.bidders === 1 ? "" : "s"
  }, ${e.time}. ${deltaText}.`;
}

// ---------------------------------------------------------------------------------------------
// Product preview section -- a fixed catalog snapshot, intentionally separate from the auction
// item above. Four different listings, each carrying the same four proof-badge types (AI match %,
// condition grade, seller verification, before/after price), shown as a row below the photo per
// the badge-placement rule rather than overlaid on it.

export type Category = "Footwear" | "Outerwear" | "Bags" | "Accessories";

export type Listing = {
  id: string;
  name: string;
  brand: string;
  category: Category;
  photoId: string;
  priceOriginal: number;
  priceNow: number;
  conditionLabel: string;
  matchPct: number;
  verified: boolean;
};

export const LISTINGS: Listing[] = [
  {
    id: "trail-runner",
    name: "Trail Runner Mid",
    brand: "Kestrel",
    category: "Footwear",
    photoId: "1495121605193-b116b5b09a56",
    priceOriginal: 165,
    priceNow: 112,
    conditionLabel: "Grade A — worn twice, box included",
    matchPct: 93,
    verified: true,
  },
  {
    id: "wool-coat",
    name: "Wool Field Coat",
    brand: "Harrow & Finch",
    category: "Outerwear",
    photoId: "1524805444758-089113d48a6d",
    priceOriginal: 365,
    priceNow: 214,
    conditionLabel: "Grade A− — light shelf wear",
    matchPct: 89,
    verified: true,
  },
  {
    id: "canvas-rucksack",
    name: "Canvas Rucksack",
    brand: "Moreland",
    category: "Bags",
    photoId: "1542291026-7eec264c27ff",
    priceOriginal: 160,
    priceNow: 101,
    conditionLabel: "Grade B+ — minor corner scuffing",
    matchPct: 82,
    verified: true,
  },
  {
    id: "acetate-sunglasses",
    name: "Round Acetate Sunglasses",
    brand: "Verlane",
    category: "Accessories",
    photoId: "1523381210434-271e8be1f52b",
    priceOriginal: 175,
    priceNow: 79,
    conditionLabel: "Grade A — like new, original case",
    matchPct: 91,
    verified: true,
  },
];

export function discountPct(listing: Listing): number {
  return Math.round((1 - listing.priceNow / listing.priceOriginal) * 100);
}

// ---------------------------------------------------------------------------------------------
// Social proof

export const STATS: { label: string; value: string }[] = [
  { label: "Auctions closed last year", value: "41,900+" },
  { label: "Median close above estimate", value: "+18%" },
  { label: "Bid events per average auction", value: "12" },
  { label: "Payout after close", value: "< 24 hr" },
];

export const TESTIMONIALS: { name: string; role: string; quote: string; initials: string }[] = [
  {
    name: "Priya Nandakumar",
    role: "Sold a camera body, 21 bidders",
    quote:
      "I listed expecting the estimate. Watching the replay afterward, you can see exactly where the last five bidders came in during the final hour.",
    initials: "PN",
  },
  {
    name: "Owen Castellan",
    role: "Buyer, watched three replays before bidding",
    quote:
      "Scrubbing through a past auction told me more than any listing description could. I knew what real demand looked like before I placed a bid.",
    initials: "OC",
  },
  {
    name: "Mireille Tanaka",
    role: "Sold a lens kit, closed 24% over estimate",
    quote:
      "The estimate felt conservative. The bid-by-bid history proved it — repick showed every step of the climb, not just the final number.",
    initials: "MT",
  },
];
