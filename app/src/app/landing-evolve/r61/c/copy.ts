// Single source of truth for everything the persona toggle controls.
//
// There is exactly ONE piece of state in this feature: `persona` (lifted in page.tsx).
// Every one of the 5 required regions reads it through a pure lookup/derivation defined
// here — nothing below holds its own copy of "which persona is active." If a region's
// copy ever needs to change, it changes in this file, in one place, for every region at
// once. That is the whole point of the device: a trivial input, propagated everywhere.

export type Persona = "buying" | "selling";

export const PERSONAS: { id: Persona; label: string }[] = [
  { id: "buying", label: "Buying" },
  { id: "selling", label: "Selling" },
];

// ---------------------------------------------------------------------------
// Shared numeric truth. Hero stat, value-split column 1, and the closing CTA
// all read these two constants instead of re-typing a percentage — so the
// page can never show "52% savings" in one region and "48% savings" in another
// while persona === "buying".
// ---------------------------------------------------------------------------
export const HEADLINE_METRIC: Record<Persona, { value: string; label: string }> = {
  buying: { value: "52%", label: "average savings vs. retail" },
  selling: { value: "91%", label: "average payout of resale value" },
};

// ---------------------------------------------------------------------------
// Region 1 — Hero
// ---------------------------------------------------------------------------
export const HERO_COPY: Record<
  Persona,
  {
    eyebrow: string;
    headline: string;
    subhead: string;
    ctaLabel: string;
    ctaSublabel: string;
    proofLabel: string;
  }
> = {
  buying: {
    eyebrow: "FOR BUYERS",
    headline: "Buy verified electronics for up to 52% less.",
    subhead:
      "Every listing is graded, authenticated, and AI-matched to what you searched — so the laptop in your cart is the one you actually wanted, not a gamble.",
    ctaLabel: "Browse matched listings",
    ctaSublabel: "No account needed to browse",
    proofLabel: "Matched for your last search",
  },
  selling: {
    eyebrow: "FOR SELLERS",
    headline: "List today. Get paid in 48 hours.",
    subhead:
      "Our pricing model checks your device against recent trades, verifies the buyer, and routes your payout the moment pickup is confirmed — no haggling threads.",
    ctaLabel: "Get my trade-in value",
    ctaSublabel: "Takes about 90 seconds",
    proofLabel: "What similar listings sold for",
  },
};

// ---------------------------------------------------------------------------
// Product data — persona-agnostic facts. The badge TEXT is derived from these
// plus the active persona in `getBadges()` below, so buying/selling framing
// can never drift out of sync with the product-preview section: both read
// the same products through the same function.
// ---------------------------------------------------------------------------
export type Product = {
  id: string;
  title: string;
  grade: string;
  gradeDesc: string;
  priceBefore: number;
  priceAfter: number;
  discountPct: number;
  matchPct: number;
  query: string;
  reason: string;
  image: { src: string; alt: string };
};

export const PRODUCTS: Product[] = [
  {
    id: "mba-m2",
    title: 'MacBook Air M2 13"',
    grade: "A",
    gradeDesc: "Excellent — light wear",
    priceBefore: 1049,
    priceAfter: 699,
    discountPct: 33,
    matchPct: 96,
    query: '"M2 MacBook Air 13" 8GB"',
    reason:
      "Same chip, RAM, and storage tier you viewed three times this week, from a seller verified in the last 30 days.",
    image: {
      src: "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=320&h=320&fit=crop&q=80&auto=format",
      alt: "Silver MacBook Air laptop, closed, on a light desk surface",
    },
  },
  {
    id: "iphone13pro",
    title: "iPhone 13 Pro 128GB",
    grade: "B+",
    gradeDesc: "Good — minor scuffs",
    priceBefore: 799,
    priceAfter: 479,
    discountPct: 40,
    matchPct: 92,
    query: '"iPhone 13 Pro 128GB unlocked"',
    reason:
      "Battery health 91%+ and unlocked carrier status both matched your filters before grade was even applied.",
    image: {
      src: "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=320&h=320&fit=crop&q=80&auto=format",
      alt: "Graphite iPhone lying face-down on a light surface",
    },
  },
  {
    id: "ps5",
    title: "PlayStation 5 — Disc",
    grade: "A",
    gradeDesc: "Excellent — like new",
    priceBefore: 499,
    priceAfter: 329,
    discountPct: 34,
    matchPct: 89,
    query: '"PS5 disc console"',
    reason:
      "Controller pair-tested and disc drive cycle-tested before listing — both logged on the grading report.",
    image: {
      src: "https://images.unsplash.com/photo-1622297845775-5ff3fef71d13?w=480&h=360&fit=crop&q=80&auto=format",
      alt: "White game console sitting upright on a light console table",
    },
  },
  {
    id: "ipadair5",
    title: "iPad Air (5th gen)",
    grade: "A-",
    gradeDesc: "Excellent — minimal wear",
    priceBefore: 599,
    priceAfter: 379,
    discountPct: 37,
    matchPct: 94,
    query: '"iPad Air 5th gen Wi-Fi"',
    reason:
      "Screen pressure-tested for dead pixels and digitizer drift — the two most common Air 5 return reasons.",
    image: {
      src: "https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?w=480&h=360&fit=crop&q=80&auto=format",
      alt: "Tablet with a light-colored case resting on a desk",
    },
  },
];

export type Badge = { key: "match" | "grade" | "verify" | "discount"; label: string };

// Pure derivation: given a persona and a product, produce the 4 required badge
// types with persona-appropriate framing. No persona-specific copy is ever
// stored on the product itself — this function is the only place the switch
// happens, so the Hero's compact cards and the Product Preview grid's full
// cards (which both call this) can never disagree with each other.
export function getBadges(persona: Persona, product: Product): Badge[] {
  if (persona === "buying") {
    return [
      { key: "match", label: `${product.matchPct}% match for ${product.query}` },
      { key: "grade", label: `Grade ${product.grade} — ${product.gradeDesc}` },
      { key: "verify", label: "Verified seller" },
      {
        key: "discount",
        label: `$${product.priceBefore} → $${product.priceAfter} (−${product.discountPct}%)`,
      },
    ];
  }
  return [
    { key: "match", label: `${product.matchPct}% comp match — similar spec nearby` },
    { key: "grade", label: `Grade ${product.grade} — ${product.gradeDesc}` },
    { key: "verify", label: "Verified buyer pool" },
    {
      key: "discount",
      label: `Sold at $${product.priceAfter} — −${product.discountPct}% vs. retail $${product.priceBefore}`,
    },
  ];
}

// ---------------------------------------------------------------------------
// Region 2 — Product preview (section copy only; badges reuse getBadges above)
// ---------------------------------------------------------------------------
export const PREVIEW_COPY: Record<Persona, { eyebrow: string; heading: string; body: string }> = {
  buying: {
    eyebrow: "AI-MATCHED FOR YOU",
    heading: "Four listings, graded before you ever see the price.",
    body: "Each card below carries the same four checks every listing clears: how well it matches what you searched, its condition grade, the seller's verification status, and the discount against current retail.",
  },
  selling: {
    eyebrow: "COMPARABLE LISTINGS",
    heading: "This is what items like yours are actually selling for.",
    body: "Before you set a price, see the same four signals a buyer would see: comp match strength, condition grade, buyer-pool verification, and the real discount those comps sold at against retail.",
  },
};

// ---------------------------------------------------------------------------
// Region 3 — Value split (three columns, numbers switch per persona)
// ---------------------------------------------------------------------------
export type ValueColumn = { label: string; value: string; caption: string };

export const VALUE_SPLIT: Record<Persona, { eyebrow: string; heading: string; columns: ValueColumn[] }> = {
  buying: {
    eyebrow: "WHY BUY HERE",
    heading: "The math, laid out before you add to cart.",
    columns: [
      {
        label: "Average savings",
        value: HEADLINE_METRIC.buying.value,
        caption: "vs. retail price, grading-adjusted across the last 90 days of sales.",
      },
      { label: "Time to a match", value: "9 min", caption: "Median time from search to a graded listing in your cart." },
      {
        label: "Buyer protection",
        value: "14 days",
        caption: "Full refund window if the item's grade doesn't match the listing.",
      },
    ],
  },
  selling: {
    eyebrow: "WHY SELL HERE",
    heading: "The math, laid out before you accept an offer.",
    columns: [
      {
        label: "Average payout",
        value: HEADLINE_METRIC.selling.value,
        caption: "Of resale value, before fees — benchmarked against the last 90 days of trades.",
      },
      { label: "Time to first offer", value: "4 hrs", caption: "Median time from listing to a verified buyer's offer." },
      {
        label: "Payout speed",
        value: "48 hrs",
        caption: "From pickup confirmation to funds landing in your account.",
      },
    ],
  },
};

// ---------------------------------------------------------------------------
// Region 4 — Social proof (distinct testimonial sets per persona)
// ---------------------------------------------------------------------------
export const SOCIAL_COPY: Record<Persona, { eyebrow: string; heading: string }> = {
  buying: { eyebrow: "BUYERS SAY", heading: "What buyers found before we told them to." },
  selling: { eyebrow: "SELLERS SAY", heading: "What sellers got paid, in their words." },
};

export type Testimonial = { quote: string; name: string; role: string };

export const TESTIMONIALS: Record<Persona, Testimonial[]> = {
  buying: [
    {
      quote:
        "I'd bounced between three marketplaces for a graded M2 Air. repick matched me to one in under ten minutes and the grade was exactly as described.",
      name: "Priya N.",
      role: "Bought a MacBook Air M2",
    },
    {
      quote:
        "The before/after price was the first honest discount math I'd seen anywhere — most sites just show you a sticker, not the retail comparison.",
      name: "Marcus T.",
      role: "Bought an iPhone 13 Pro",
    },
    {
      quote:
        "Seller verification actually meant something here. Mine had a track record I could check before I paid a cent.",
      name: "Hana K.",
      role: "Bought a PlayStation 5",
    },
  ],
  selling: [
    {
      quote:
        "I listed my old Air at 9am and had a verified offer by lunch. Payout hit my account two days after pickup, exactly as promised.",
      name: "Diego R.",
      role: "Sold a MacBook Air",
    },
    {
      quote:
        "Other trade-in sites quoted me 60% of resale value. Here the comps were public and the payout actually matched them.",
      name: "Alicia W.",
      role: "Sold an iPhone 13 Pro",
    },
    {
      quote:
        "No back-and-forth messages, no lowball counteroffers. The price was set from real comps and the buyer pool was already verified.",
      name: "Owen F.",
      role: "Sold an iPad Air",
    },
  ],
};

// ---------------------------------------------------------------------------
// Region 5 — Closing CTA
// ---------------------------------------------------------------------------
export const CLOSING_COPY: Record<
  Persona,
  { heading: string; body: string; ctaLabel: string }
> = {
  buying: {
    heading: "Your next device is already graded and waiting.",
    body: `Join the buyers already saving an average of ${HEADLINE_METRIC.buying.value} vs. retail on graded, verified listings.`,
    ctaLabel: "Browse matched listings",
  },
  selling: {
    heading: "Turn the drawer of old devices into a payout.",
    body: `Join the sellers already getting ${HEADLINE_METRIC.selling.value} of resale value, paid out within 48 hours of pickup.`,
    ctaLabel: "Get my trade-in value",
  },
};
