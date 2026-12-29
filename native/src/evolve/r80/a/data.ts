// native/src/evolve/r80/a/data.ts
//
// Deterministic mock data for BulkListingImportScreen — simulates a parsed
// spreadsheet (no real file picker): five generically-named detected
// columns ("Col A"..."Col E", as a column-mapping tool would show before the
// seller tells it what each one means) and six parsed rows. Two rows are
// clean, two have a missing/invalid price, two have a condition value the
// catalog doesn't recognize — enough variety to exercise the
// blocked -> ready -> submitted state machine without needing randomness.

export type ColumnKey = "colA" | "colB" | "colC" | "colD" | "colE";

export interface DetectedColumn {
  key: ColumnKey;
  label: string;
  sample: string;
}

export const DETECTED_COLUMNS: DetectedColumn[] = [
  { key: "colA", label: "Col A", sample: "Nike Air Max 90" },
  { key: "colB", label: "Col B", sample: "42.00" },
  { key: "colC", label: "Col C", sample: "Used - Good" },
  { key: "colD", label: "Col D", sample: "Sneakers" },
  { key: "colE", label: "Col E", sample: "US 10" },
];

export type RequiredField = "title" | "price" | "condition" | "category";

export const REQUIRED_FIELD_ORDER: RequiredField[] = ["title", "price", "condition", "category"];

export const REQUIRED_FIELD_LABEL: Record<RequiredField, string> = {
  title: "Title",
  price: "Price",
  condition: "Condition",
  category: "Category",
};

export type ColumnMapping = Record<RequiredField, ColumnKey | null>;

// Three of the four fields are auto-detected with confidence from sample
// content (a currency-looking value, a known condition phrase); the
// generic "Col D"/"Col E" headers give the parser nothing to infer a
// category from, so it starts unmapped and waits on the seller.
export const INITIAL_COLUMN_MAPPING: ColumnMapping = {
  title: "colA",
  price: "colB",
  condition: "colC",
  category: null,
};

// Cycle order for the one optional/unmapped-capable field (category): the
// seller can step through every detected column, or back out to "not
// mapped" by cycling all the way around.
const OPTIONAL_COLUMN_CYCLE: Array<ColumnKey | null> = [
  null,
  "colA",
  "colB",
  "colC",
  "colD",
  "colE",
];

export function cycleOptionalColumn(current: ColumnKey | null): ColumnKey | null {
  const index = OPTIONAL_COLUMN_CYCLE.indexOf(current);
  return OPTIONAL_COLUMN_CYCLE[(index + 1) % OPTIONAL_COLUMN_CYCLE.length];
}

// Cycle order for the three fields that must always point at some column
// (never "not mapped") — wraps through the five detected columns only.
const REQUIRED_COLUMN_CYCLE: ColumnKey[] = ["colA", "colB", "colC", "colD", "colE"];

export function cycleRequiredColumn(current: ColumnKey): ColumnKey {
  const index = REQUIRED_COLUMN_CYCLE.indexOf(current);
  return REQUIRED_COLUMN_CYCLE[(index + 1) % REQUIRED_COLUMN_CYCLE.length];
}

export interface ParsedRow {
  id: string;
  colA: string;
  colB: string;
  colC: string;
  colD: string;
  colE: string;
}

export const PARSED_ROWS: ParsedRow[] = [
  { id: "row-1", colA: "Nike Air Max 90", colB: "42.00", colC: "Used - Good", colD: "Sneakers", colE: "US 10" },
  { id: "row-2", colA: "Patagonia Nano Puff Vest", colB: "", colC: "Used - Good", colD: "Outerwear", colE: "M" },
  { id: "row-3", colA: "Levi's 501 Jeans", colB: "28.00", colC: "Mint", colD: "Denim", colE: "32x32" },
  { id: "row-4", colA: "Coach Crossbody Bag", colB: "65.00", colC: "Used - Good", colD: "Bags", colE: "One Size" },
  { id: "row-5", colA: "Herschel Backpack", colB: "0", colC: "Used - Fair", colD: "Bags", colE: "One Size" },
  { id: "row-6", colA: "Vintage Band Tee", colB: "18.00", colC: "Rough", colD: "Tops", colE: "L" },
];

export const SOURCE_FILE_NAME = "fall-closet-batch.csv";
export const SOURCE_FILE_ROW_COUNT = PARSED_ROWS.length;

export const CONDITION_VALUES = ["New", "Like New", "Used - Good", "Used - Fair"] as const;
export type ConditionValue = (typeof CONDITION_VALUES)[number];

// Deterministic "closest match" fallback for a condition phrase the catalog
// doesn't recognize. Anything not listed here falls back to the single
// generic default below.
export const CONDITION_FALLBACK_FOR: Record<string, ConditionValue> = {
  Mint: "Like New",
  Rough: "Used - Fair",
};
export const DEFAULT_CONDITION_FALLBACK: ConditionValue = "Used - Good";

// Per-category fallback price used when a row's price cell is blank or
// not a positive number. Keyed on the resolved category column value.
export const DEFAULT_PRICE_BY_CATEGORY: Record<string, number> = {
  Sneakers: 40,
  Outerwear: 35,
  Denim: 32,
  Bags: 30,
  Tops: 15,
};
export const FALLBACK_PRICE_WHEN_CATEGORY_UNKNOWN = 20;

// Hand-rolled digit grouping (no Intl/.toLocaleString — Hermes support for
// it is inconsistent). Written fresh for this screen.
export function formatMoney(amount: number): string {
  const fixed = Math.abs(amount).toFixed(2);
  const [whole, cents] = fixed.split(".");
  let grouped = "";
  for (let i = 0; i < whole.length; i++) {
    const remaining = whole.length - i;
    grouped += whole[i];
    if (remaining > 1 && remaining % 3 === 1) grouped += ",";
  }
  return `${amount < 0 ? "-" : ""}$${grouped}.${cents}`;
}
