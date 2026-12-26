// native/src/evolve/r72/a/data.ts — auto-native-r72 candidate a.
//
// Deterministic dummy data for ConfirmShippingAddressScreen. No Math.random,
// no Date.now, no argumentless new Date() — every value here is a fixed
// literal, including the "recorded at" display string, which is cosmetic
// text, not a timestamp the app computes.

export type AddressFieldKey = "street" | "unit" | "city" | "state" | "zip";

export type AddressFields = {
  recipient: string;
  street: string;
  unit: string;
  city: string;
  state: string;
  zip: string;
};

export type ShipmentOrder = {
  orderNumber: string;
  itemName: string;
  buyerName: string;
};

export const SHIPMENT_ORDER: ShipmentOrder = {
  orderNumber: "RP-48213",
  itemName: "Vintage Leica M6 Camera",
  buyerName: "Jordan Reyes",
};

// The address exactly as the buyer typed it at checkout.
export const ENTERED_ADDRESS: AddressFields = {
  recipient: "Jordan Reyes",
  street: "2141 Halsted Ave",
  unit: "Apt 4",
  city: "Chicago",
  state: "IL",
  zip: "60608",
};

// The carrier's standardized/corrected match for that address. Differs from
// ENTERED_ADDRESS on street, unit, and zip — a real mismatch, not just a
// formatting nit, which is why this needs an explicit human decision instead
// of silently auto-correcting.
export const SUGGESTED_ADDRESS: AddressFields = {
  recipient: "Jordan Reyes",
  street: "2141 N Halsted St",
  unit: "Apt 4B",
  city: "Chicago",
  state: "IL",
  zip: "60614-1532",
};

// Fixed render order + display label for each comparable field.
export const ADDRESS_FIELD_ORDER: ReadonlyArray<{ key: AddressFieldKey; label: string }> = [
  { key: "street", label: "Street" },
  { key: "unit", label: "Unit" },
  { key: "city", label: "City" },
  { key: "state", label: "State" },
  { key: "zip", label: "ZIP" },
];

export const CARRIER_NAME = "FedEx";

// Cosmetic, fixed display string — not computed at render time.
export const DECISION_RECORDED_AT = "Dec 15, 2026 · 2:40 PM";

export function fieldsDiffer(entered: AddressFields, suggested: AddressFields, key: AddressFieldKey): boolean {
  return entered[key] !== suggested[key];
}
