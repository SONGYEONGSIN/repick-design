// Fixed, deterministic content for the "Union CB-3 Cargo" condition-grading device.
// No Math.random / Date.now / new Date() anywhere in this module or its consumers.

export type GradeValue = 1 | 2 | 3 | 4;

export type AxisId = "battery" | "frame" | "drivetrain" | "electrical";

export interface Axis {
  id: AxisId;
  label: string;
  title: string;
  description: string;
}

// Four condition dimensions. Each one is both a stepper step AND a radar axis —
// the causal link the brief calls for lives in this shared list, not a re-derived one.
export const AXES: Axis[] = [
  {
    id: "battery",
    label: "Battery",
    title: "Battery cycle health",
    description: "Charge the pack still holds after fleet duty cycles and fast-charge wear.",
  },
  {
    id: "frame",
    label: "Frame",
    title: "Frame & weld integrity",
    description: "Rust bloom, dents, and weld-seam stress at the cargo-rack mounts.",
  },
  {
    id: "drivetrain",
    label: "Drivetrain",
    title: "Drivetrain & motor wear",
    description: "Chain stretch, motor whine, and mid-drive bearing play under load.",
  },
  {
    id: "electrical",
    label: "Electrical",
    title: "Brake & electrical harness",
    description: "Connector corrosion, brake-line routing, and controller fault history.",
  },
];

export interface GradeOption {
  value: GradeValue;
  short: string;
  label: string;
}

// Shared ladder — same four rungs on every axis, so switching steps never re-teaches the scale.
export const GRADE_LADDER: GradeOption[] = [
  { value: 4, short: "A", label: "Like new" },
  { value: 3, short: "B", label: "Light wear" },
  { value: 2, short: "C", label: "Visible wear" },
  { value: 1, short: "D", label: "Heavy wear" },
];

// Fixed average grade (on the same 1–4 ladder) across every currently-listed unit in this
// fleet batch. This is the second radar polygon and never moves as the visitor steps through.
export const BATCH_BASELINE: Record<AxisId, number> = {
  battery: 2.65,
  frame: 3.05,
  drivetrain: 2.4,
  electrical: 2.85,
};

export const BATCH_ID = "014";
export const RETAIL_MSRP = 2170;
// Clean-ceiling resale value: what an all-A unit from this batch sells for.
export const CLEAN_ANCHOR = 1780;

export const PRODUCT = {
  brand: "Union Cycles",
  model: "CB-3 Cargo",
  unitLabel: "Reference unit #014-112",
} as const;

export interface LedgerEntry {
  unit: string;
  grade: string;
  note: string;
}

// Static, illustrative clearance history — flavor data, not fed by the live calculator.
export const LEDGER_ENTRIES: LedgerEntry[] = [
  { unit: "014-07", grade: "A", note: "cleared 9% over batch avg" },
  { unit: "014-11", grade: "B", note: "cleared 4% over batch avg" },
  { unit: "014-03", grade: "B", note: "cleared 1% under batch avg" },
  { unit: "014-15", grade: "C", note: "cleared 7% under batch avg" },
  { unit: "014-09", grade: "A", note: "cleared 12% over batch avg" },
  { unit: "014-02", grade: "B", note: "cleared 2% over batch avg" },
  { unit: "014-18", grade: "C", note: "cleared 5% under batch avg" },
  { unit: "014-05", grade: "A", note: "cleared 8% over batch avg" },
];

export const PULL_QUOTE = {
  quote:
    "Our last three units cleared faster once buyers could see the grade sitting against the batch, not just a single number someone typed in.",
  name: "Priya N.",
  role: "Fleet operator, Portland OR",
};
