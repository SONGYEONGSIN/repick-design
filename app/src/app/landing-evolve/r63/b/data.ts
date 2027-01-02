// ---------------------------------------------------------------------------
// "Eligibility Flow" — the shared, deterministic dataset + derivation logic.
//
// There is no per-visit randomness anywhere in this module. A fixed catalog of
// NUM_LISTINGS synthetic listings is built once, at module load, from plain
// index arithmetic (see buildListings below). Every number the page shows —
// the hero's flow diagram, its cited sentence, and the closing CTA — is read
// off deriveFlow(), called with whatever tag ids are currently active. There
// is exactly one derivation function; nothing downstream recomputes a count a
// different way or hardcodes a look-alike literal.
// ---------------------------------------------------------------------------

export const NUM_LISTINGS = 96;

export type ToleranceId = "scuffs" | "box" | "scratches";
export type TurnaroundId = "1day" | "3day" | "5day";

export type ToleranceTag = { id: ToleranceId; label: string; description: string };
export type TurnaroundTag = { id: TurnaroundId; label: string; threshold: number; description: string };

// Group 1 — "acceptable condition" tags. Each one tells the flow which single
// defect trait you're willing to receive. None selected means only perfectly
// clean listings (no defect flags at all) pass; selecting more tags only ever
// WIDENS the surviving set, because a listing is let through once every
// defect flag it actually carries is covered by an active tag — see
// passesTolerance below.
export const TOLERANCE_TAGS: ToleranceTag[] = [
  { id: "scuffs", label: "Light scuffs OK", description: "Cosmetic surface marks, no functional damage." },
  { id: "box", label: "Box not required", description: "Original packaging missing or swapped." },
  { id: "scratches", label: "Minor scratches OK", description: "Small scratches visible up close only." },
];

// Group 2 — "required turnaround" tags. Each one is a shipping-speed ceiling.
// None selected means no turnaround requirement at all (everything passes);
// selecting more tags only ever NARROWS the surviving set, because a listing
// must now clear the TIGHTEST active ceiling — see passesTurnaround below.
export const TURNAROUND_TAGS: TurnaroundTag[] = [
  { id: "1day", label: "Ships in 1 day", threshold: 1, description: "Same-day or next-day dispatch only." },
  { id: "3day", label: "Ships in 3 days", threshold: 3, description: "Dispatched within three calendar days." },
  { id: "5day", label: "Ships in 5 days", threshold: 5, description: "Dispatched within five calendar days." },
];

export const DEFAULT_TOLERANCE: ToleranceId[] = ["scuffs", "scratches"];
export const DEFAULT_TURNAROUND: TurnaroundId[] = ["3day"];

export type Preset = {
  id: "strict" | "balanced" | "lenient";
  label: string;
  tolerance: ToleranceId[];
  turnaround: TurnaroundId[];
};

// Three worked presets, each a full, valid state — not partial shortcuts.
// "Lenient" lands on every tolerance tag and zero turnaround tags, which
// (by the rules above) always reproduces the full catalog: a deliberate,
// checkable endpoint rather than a coincidence.
export const PRESETS: Preset[] = [
  { id: "strict", label: "Strict", tolerance: [], turnaround: ["1day"] },
  { id: "balanced", label: "Balanced", tolerance: ["scuffs", "scratches"], turnaround: ["3day"] },
  { id: "lenient", label: "Lenient", tolerance: ["scuffs", "box", "scratches"], turnaround: [] },
];

export type SyntheticListing = {
  id: number;
  hasLightScuffs: boolean;
  missingBox: boolean;
  hasMinorScratches: boolean;
  turnaroundDays: number;
};

// Deterministic catalog: for listing index i, a 3-bit combo (0-7) assigns its
// defect flags and a bucket (0-3) assigns its turnaround window. Because the
// combo cycles every 8 listings and the bucket cycles every 8 on top of that,
// every one of the 8 defect combos pairs with every one of the 4 turnaround
// buckets exactly 3 times across all 96 listings (8 * 4 * 3 = 96) — a clean,
// fully-crossed grid, not a random sample.
const TURNAROUND_BUCKET_DAYS = [1, 3, 5, 10] as const;

function buildListings(): SyntheticListing[] {
  return Array.from({ length: NUM_LISTINGS }, (_, i) => {
    const comboIndex = i % 8;
    const bucketIndex = Math.floor(i / 8) % 4;
    return {
      id: i,
      hasLightScuffs: (comboIndex & 1) !== 0,
      missingBox: (comboIndex & 2) !== 0,
      hasMinorScratches: (comboIndex & 4) !== 0,
      turnaroundDays: TURNAROUND_BUCKET_DAYS[bucketIndex],
    };
  });
}

export const LISTINGS: SyntheticListing[] = buildListings();

function passesTolerance(listing: SyntheticListing, active: Set<ToleranceId>): boolean {
  if (listing.hasLightScuffs && !active.has("scuffs")) return false;
  if (listing.missingBox && !active.has("box")) return false;
  if (listing.hasMinorScratches && !active.has("scratches")) return false;
  return true;
}

function passesTurnaround(listing: SyntheticListing, active: Set<TurnaroundId>): boolean {
  if (active.size === 0) return true;
  const tightest = Math.min(...TURNAROUND_TAGS.filter((t) => active.has(t.id)).map((t) => t.threshold));
  return listing.turnaroundDays <= tightest;
}

export type FlowResult = {
  full: number;
  conditionFit: number;
  eligible: number;
  /** eligible as a % of the full catalog, rounded. */
  eligiblePct: number;
  /** conditionFit as a % of the full catalog, rounded. */
  conditionFitPct: number;
};

/**
 * THE single source of truth. Both tag groups are applied to the SAME real
 * array of 96 synthetic listings via Array.prototype.filter — these are not
 * formulas that approximate a count, they ARE the count.
 */
export function deriveFlow(toleranceIds: ToleranceId[], turnaroundIds: TurnaroundId[]): FlowResult {
  const toleranceSet = new Set(toleranceIds);
  const turnaroundSet = new Set(turnaroundIds);
  const afterTolerance = LISTINGS.filter((l) => passesTolerance(l, toleranceSet));
  const afterBoth = afterTolerance.filter((l) => passesTurnaround(l, turnaroundSet));
  return {
    full: NUM_LISTINGS,
    conditionFit: afterTolerance.length,
    eligible: afterBoth.length,
    eligiblePct: Math.round((afterBoth.length / NUM_LISTINGS) * 100),
    conditionFitPct: Math.round((afterTolerance.length / NUM_LISTINGS) * 100),
  };
}

export function matchesPreset(preset: Preset, tolerance: ToleranceId[], turnaround: TurnaroundId[]): boolean {
  const sameTolerance =
    tolerance.length === preset.tolerance.length && preset.tolerance.every((id) => tolerance.includes(id));
  const sameTurnaround =
    turnaround.length === preset.turnaround.length && preset.turnaround.every((id) => turnaround.includes(id));
  return sameTolerance && sameTurnaround;
}

// ---------------------------------------------------------------------------
// Fixed product-preview listings for the "Product preview" section. These are
// static proof examples, independent of the hero's live filter state.
// ---------------------------------------------------------------------------
export type PreviewListing = {
  id: string;
  title: string;
  subtitle: string;
  grade: string;
  verifiedLabel: string;
  priceBefore: number;
  priceAfter: number;
  matchReasonShort: string;
  matchReasonFull: string;
};

export const PREVIEW_LISTINGS: PreviewListing[] = [
  {
    id: "canon-eos-m50",
    title: "Canon EOS M50",
    subtitle: "Mirrorless body + 15-45mm kit lens",
    grade: "Grade A-",
    verifiedLabel: "Verified seller",
    priceBefore: 480,
    priceAfter: 329,
    matchReasonShort: "Flagged only for light body scuffs",
    matchReasonFull:
      "AI photo review found light scuffs on the grip and a missing lens cap, no cracks or sensor damage, and the seller's dispatch history clears a 3-day turnaround.",
  },
  {
    id: "aeron-chair-b",
    title: "Herman Miller Aeron, size B",
    subtitle: "Graphite frame, mesh back",
    grade: "Grade B+",
    verifiedLabel: "Verified seller",
    priceBefore: 620,
    priceAfter: 410,
    matchReasonShort: "Flagged for scratches and no original box",
    matchReasonFull:
      "AI photo review found minor armrest scratches and confirmed the listing ships without its original packaging; seller history clears a 5-day turnaround.",
  },
  {
    id: "ipad-air-5",
    title: "iPad Air, 5th generation",
    subtitle: "64GB Wi-Fi, Space Gray",
    grade: "Grade A",
    verifiedLabel: "Verified seller",
    priceBefore: 520,
    priceAfter: 379,
    matchReasonShort: "Clean inspection, no defect flags",
    matchReasonFull:
      "AI photo review found no scuffs, scratches, or packaging issues, and the seller's dispatch history clears a 1-day turnaround.",
  },
];

export function discountPct(listing: Pick<PreviewListing, "priceBefore" | "priceAfter">): number {
  return Math.round((1 - listing.priceAfter / listing.priceBefore) * 100);
}

export function formatUSD(n: number): string {
  return `$${n.toLocaleString("en-US")}`;
}
