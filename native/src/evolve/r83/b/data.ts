// native/src/evolve/r83/b/data.ts — auto-native-r83 candidate b: Report Item Damaged In
// Transit (buyer insurance-claim intake).
//
// Deterministic dummy data only (no Math.random / Date.now / bare new Date), per
// native/GENERATION.md §5.

export type PhotoSlotId =
  | "damaged-area"
  | "shipping-label"
  | "packaging"
  | "extra-angle";

export type PhotoSlot = {
  id: PhotoSlotId;
  label: string;
  hint: string;
  required: boolean;
};

// Non-linear checklist: every slot can be captured in any order — there is no
// forced sequence between them, only a running required-count readout derived
// from how many `required: true` slots are captured.
export const PHOTO_SLOTS: PhotoSlot[] = [
  {
    id: "damaged-area",
    label: "Damaged area",
    hint: "Close-up of exactly where the item is damaged",
    required: true,
  },
  {
    id: "shipping-label",
    label: "Shipping label",
    hint: "Full label with the tracking barcode visible",
    required: true,
  },
  {
    id: "packaging",
    label: "Outer packaging",
    hint: "The box or mailer as it arrived, before unpacking",
    required: true,
  },
  {
    id: "extra-angle",
    label: "Extra angle",
    hint: "Any other angle that helps show what happened",
    required: false,
  },
];

export type DamageCategoryId =
  | "crushed"
  | "shattered"
  | "liquid"
  | "missing-parts"
  | "other";

export type DamageCategory = { id: DamageCategoryId; label: string };

export const DAMAGE_CATEGORIES: DamageCategory[] = [
  { id: "crushed", label: "Box crushed or dented" },
  { id: "shattered", label: "Item shattered or cracked" },
  { id: "liquid", label: "Liquid or water damage" },
  { id: "missing-parts", label: "Parts missing or broken off" },
  { id: "other", label: "Other transit damage" },
];

export const CLAIM_ORDER = {
  orderId: "ORD-60318",
  itemName: "Solace Ceramic Pour-Over Set",
  deliveredLabel: "Delivered Dec 29, 2026",
  priceLabel: "KRW 74,000",
};

export const MIN_DESCRIPTION_CHARS = 30;
export const MAX_DESCRIPTION_CHARS = 400;

export const CLAIM_REFERENCE = "DC-48217";
export const FILED_ON_LABEL = "Jan 2, 2027";
export const CLAIM_REVIEW_ETA_LABEL =
  "A claims specialist responds within 3 business days";

export function countRequiredCaptured(
  captured: Partial<Record<PhotoSlotId, boolean>>,
): number {
  return PHOTO_SLOTS.filter((slot) => slot.required && captured[slot.id]).length;
}

export function countOptionalCaptured(
  captured: Partial<Record<PhotoSlotId, boolean>>,
): number {
  return PHOTO_SLOTS.filter((slot) => !slot.required && captured[slot.id]).length;
}

export const REQUIRED_SLOT_TOTAL = PHOTO_SLOTS.filter((s) => s.required).length;
