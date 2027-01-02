// native/src/evolve/r65/a/data.ts
// Deterministic dummy data for RepairServiceRequestScreen. Every value is a
// fixed literal — no Math.random(), no Date.now(), no argument-less `new Date()`.

export type RelistCandidateItem = {
  itemName: string;
  category: string;
  size: string;
  conditionLabel: string;
  returnReason: string;
  originalListingPrice: string;
  lastListedOn: string;
};

export const RELIST_CANDIDATE: RelistCandidateItem = {
  itemName: "Herringbone Wool Overcoat",
  category: "Outerwear",
  size: "Men's M",
  conditionLabel: "Fair — needs attention before relisting",
  returnReason:
    "Returned by buyer after inspection found a separated lining seam and a missing top button.",
  originalListingPrice: "$118.00",
  lastListedOn: "Oct 14, 2026",
};

export type RepairServiceOption = {
  id: string;
  title: string;
  summary: string;
  priceEstimateLabel: string;
  turnaroundDays: number;
};

export const REPAIR_SERVICE_OPTIONS: RepairServiceOption[] = [
  {
    id: "seam-lining",
    title: "Seam & Lining Repair",
    summary: "Re-stitches separated seams and reattaches loose interior lining.",
    priceEstimateLabel: "$18.00 estimated",
    turnaroundDays: 2,
  },
  {
    id: "hardware-buttons",
    title: "Button & Hardware Replacement",
    summary: "Matches and replaces missing or damaged buttons, snaps, or zipper pulls.",
    priceEstimateLabel: "$9.00 estimated",
    turnaroundDays: 1,
  },
  {
    id: "deep-clean-press",
    title: "Deep Clean & Press",
    summary: "Professional cleaning and pressing to remove odor, stains, and wrinkling.",
    priceEstimateLabel: "$14.00 estimated",
    turnaroundDays: 3,
  },
  {
    id: "full-refurb",
    title: "Full Refurbishment Bundle",
    summary: "Combines seam repair, hardware replacement, and a deep clean in one pass.",
    priceEstimateLabel: "$36.00 estimated",
    turnaroundDays: 4,
  },
];

export type ReferencePhoto = {
  id: string;
  label: string;
};

export const DAMAGE_REFERENCE_PHOTOS: ReferencePhoto[] = [
  { id: "photo-1", label: "Lining seam, interior left" },
  { id: "photo-2", label: "Missing top button, front" },
  { id: "photo-3", label: "Full garment, laid flat" },
];
