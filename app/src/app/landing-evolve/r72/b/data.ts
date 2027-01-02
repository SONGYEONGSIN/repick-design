// Pure data + derivation for the dealbreaker exclude-toggle device.
// Nothing here reads the clock or a random source — every number a visitor
// sees is recomputed from this fixed pool and the toggles they picked.

export interface Listing {
  id: string;
  name: string;
  brand: string;
  size: string;
  price: number;
  originalPrice: number;
  sellerRating: number;
  verified: boolean;
  hasOriginalBox: boolean;
  hasScratches: boolean;
  shipDays: number;
  conditionGrade: "A+" | "A" | "B+" | "B";
  matchPct: number;
  matchReason: string;
  image: string;
}

export interface Dealbreaker {
  id: string;
  label: string;
  shortLabel: string;
  description: string;
  test: (listing: Listing) => boolean; // true = listing survives this rule
}

export const LISTINGS: Listing[] = [
  {
    id: "ls-01",
    name: "Halcyon Drift Low",
    brand: "Halcyon",
    size: "US 9",
    price: 228,
    originalPrice: 310,
    sellerRating: 4.9,
    verified: true,
    hasOriginalBox: true,
    hasScratches: false,
    shipDays: 2,
    conditionGrade: "A+",
    matchPct: 96,
    matchReason: "Same colorway and size you saved twice this week",
    image: "https://images.unsplash.com/photo-1552346154-21d32810aba3?auto=format&fit=crop&w=1200&q=80",
  },
  {
    id: "ls-02",
    name: "Kestrel Zero Mid",
    brand: "Kestrel",
    size: "US 10",
    price: 265,
    originalPrice: 340,
    sellerRating: 4.6,
    verified: true,
    hasOriginalBox: false,
    hasScratches: false,
    shipDays: 4,
    conditionGrade: "A",
    matchPct: 91,
    matchReason: "Matches a search you ran after it sold out in October",
    image: "https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?auto=format&fit=crop&w=1200&q=80",
  },
  {
    id: "ls-03",
    name: "Ridge Apex 3",
    brand: "Ridge",
    size: "US 9.5",
    price: 189,
    originalPrice: 260,
    sellerRating: 4.95,
    verified: true,
    hasOriginalBox: true,
    hasScratches: true,
    shipDays: 2,
    conditionGrade: "B+",
    matchPct: 88,
    matchReason: "Best price-per-wear across everything you've shortlisted",
    image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=1200&q=80",
  },
  {
    id: "ls-04",
    name: "Ambre Court Flux",
    brand: "Ambre",
    size: "US 8",
    price: 342,
    originalPrice: 420,
    sellerRating: 4.7,
    verified: false,
    hasOriginalBox: true,
    hasScratches: false,
    shipDays: 3,
    conditionGrade: "A",
    matchPct: 84,
    matchReason: "Same release year, lower mileage than the category average",
    image: "https://images.unsplash.com/photo-1491553895911-0055eca6402d?auto=format&fit=crop&w=1200&q=80",
  },
  {
    id: "ls-05",
    name: "Fenwick Trail 88",
    brand: "Fenwick",
    size: "US 11",
    price: 214,
    originalPrice: 275,
    sellerRating: 4.85,
    verified: true,
    hasOriginalBox: true,
    hasScratches: false,
    shipDays: 5,
    conditionGrade: "A+",
    matchPct: 93,
    matchReason: "This seller's last twelve sales all graded A or better",
    image: "https://images.unsplash.com/photo-1595341888016-a392ef81b7de?auto=format&fit=crop&w=1200&q=80",
  },
  {
    id: "ls-06",
    name: "Velar Pulse SE",
    brand: "Velar",
    size: "US 9",
    price: 298,
    originalPrice: 400,
    sellerRating: 4.5,
    verified: true,
    hasOriginalBox: false,
    hasScratches: false,
    shipDays: 2,
    conditionGrade: "A",
    matchPct: 90,
    matchReason: "Within half a size of your last three saves",
    image: "https://images.unsplash.com/photo-1460353581641-37baddab0fa2?auto=format&fit=crop&w=1200&q=80",
  },
  {
    id: "ls-07",
    name: "Ortho Glide Pro",
    brand: "Ortho",
    size: "US 10.5",
    price: 176,
    originalPrice: 230,
    sellerRating: 4.6,
    verified: true,
    hasOriginalBox: true,
    hasScratches: true,
    shipDays: 3,
    conditionGrade: "B+",
    matchPct: 79,
    matchReason: "The closest fit under the price ceiling you set last visit",
    image: "https://images.unsplash.com/photo-1600185365926-3a2ce3cdb9eb?auto=format&fit=crop&w=1200&q=80",
  },
  {
    id: "ls-08",
    name: "Halcyon Drift High",
    brand: "Halcyon",
    size: "US 9",
    price: 252,
    originalPrice: 330,
    sellerRating: 4.92,
    verified: true,
    hasOriginalBox: true,
    hasScratches: false,
    shipDays: 1,
    conditionGrade: "A+",
    matchPct: 97,
    matchReason: "Same family as your top save, size confirmed by the seller",
    image: "https://images.unsplash.com/photo-1612902456551-42c2fc42e395?auto=format&fit=crop&w=1200&q=80",
  },
  {
    id: "ls-09",
    name: "Kestrel Zero Low",
    brand: "Kestrel",
    size: "US 8.5",
    price: 309,
    originalPrice: 365,
    sellerRating: 4.4,
    verified: false,
    hasOriginalBox: false,
    hasScratches: false,
    shipDays: 6,
    conditionGrade: "B",
    matchPct: 71,
    matchReason: "A different sole generation than the one you favorited",
    image: "https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&w=1200&q=80",
  },
  {
    id: "ls-10",
    name: "Ridge Apex 3 Low",
    brand: "Ridge",
    size: "US 9.5",
    price: 201,
    originalPrice: 255,
    sellerRating: 4.8,
    verified: true,
    hasOriginalBox: true,
    hasScratches: false,
    shipDays: 3,
    conditionGrade: "A",
    matchPct: 94,
    matchReason: "Second-closest size to the fit profile you confirmed",
    image: "https://images.unsplash.com/photo-1465453869711-7e174808ace9?auto=format&fit=crop&w=1200&q=80",
  },
];

export const DEALBREAKERS: Dealbreaker[] = [
  {
    id: "scratch-free",
    label: "No visible scratches",
    shortLabel: "Scratch-free",
    description: "Drops anything graded with surface wear on the upper or sole.",
    test: (l) => !l.hasScratches,
  },
  {
    id: "box-included",
    label: "Original box included",
    shortLabel: "Has box",
    description: "Drops anything shipping without its original packaging.",
    test: (l) => l.hasOriginalBox,
  },
  {
    id: "fast-ship",
    label: "Ships in 3 days",
    shortLabel: "Fast ship",
    description: "Drops sellers quoting more than a 3-day handoff to courier.",
    test: (l) => l.shipDays <= 3,
  },
  {
    id: "top-rated",
    label: "Seller rated 4.8+",
    shortLabel: "4.8+ rated",
    description: "Drops sellers whose rolling rating sits under 4.8.",
    test: (l) => l.sellerRating >= 4.8,
  },
  {
    id: "verified-auth",
    label: "Authentication verified",
    shortLabel: "Verified",
    description: "Drops anything not run through third-party authentication.",
    test: (l) => l.verified,
  },
  {
    id: "under-300",
    label: "Priced under $300",
    shortLabel: "Under $300",
    description: "Drops anything listed above a $300 ceiling.",
    test: (l) => l.price <= 300,
  },
];

export function discountPct(listing: Listing): number {
  return Math.round((1 - listing.price / listing.originalPrice) * 100);
}

export function average(nums: number[]): number {
  if (nums.length === 0) return 0;
  return nums.reduce((a, b) => a + b, 0) / nums.length;
}

function failedRules(listing: Listing, activeIds: string[]): Dealbreaker[] {
  return DEALBREAKERS.filter((d) => activeIds.includes(d.id) && !d.test(listing));
}

export interface PoolResult {
  survivors: Listing[];
  nearMisses: { listing: Listing; excludedBy: Dealbreaker }[];
  survivorCount: number;
  avgPrice: number;
  avgDiscountPct: number;
}

export function evaluatePool(listings: Listing[], activeIds: string[]): PoolResult {
  const survivors: Listing[] = [];
  const nearMisses: { listing: Listing; excludedBy: Dealbreaker }[] = [];

  for (const listing of listings) {
    const failures = failedRules(listing, activeIds);
    if (failures.length === 0) {
      survivors.push(listing);
    } else if (failures.length === 1) {
      nearMisses.push({ listing, excludedBy: failures[0] });
    }
  }

  const avgPrice = Math.round(average(survivors.map((l) => l.price)));
  const avgDiscountPct = Math.round(
    average(survivors.map((l) => (1 - l.price / l.originalPrice) * 100))
  );

  return {
    survivors,
    nearMisses,
    survivorCount: survivors.length,
    avgPrice,
    avgDiscountPct,
  };
}
