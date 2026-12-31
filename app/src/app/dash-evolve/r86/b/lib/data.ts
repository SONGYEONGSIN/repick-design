// Driftwork — repick's internal refurbishment workflow board.
// repick is a resale/consignment marketplace that grades item condition
// before resale; Driftwork is the operations console staff use to move a
// consigned unit through Intake -> Diagnosis -> Repair -> QA Check ->
// Ready to List. All data below is literal / hand-authored so the page is
// hydration-safe and fully deterministic (no Math.random, no Date.now, no
// bare `new Date()` anywhere in this route).

export type StageId = "intake" | "diagnosis" | "repair" | "qa" | "ready";

export interface Stage {
  id: StageId;
  label: string;
  hint: string;
}

export const STAGES: Stage[] = [
  { id: "intake", label: "Intake", hint: "Logged in, awaiting triage" },
  { id: "diagnosis", label: "Diagnosis", hint: "Condition + fault assessment" },
  { id: "repair", label: "Repair", hint: "Active restoration work" },
  { id: "qa", label: "QA Check", hint: "Final inspection before listing" },
  { id: "ready", label: "Ready to List", hint: "Cleared for the storefront" },
];

export type Grade = "A" | "B" | "C" | "D";

export const GRADE_LABEL: Record<Grade, string> = {
  A: "Grade A — Excellent",
  B: "Grade B — Good",
  C: "Grade C — Fair",
  D: "Grade D — Needs repair",
};

export interface Tech {
  id: string;
  name: string;
  initials: string;
  title: string;
}

export const TECHS: Tech[] = [
  { id: "t1", name: "Jordan Pak", initials: "JP", title: "Senior Refurb Tech" },
  { id: "t2", name: "Mei Okafor", initials: "MO", title: "Refurb Tech" },
  { id: "t3", name: "Theo Lindgren", initials: "TL", title: "Refurb Tech" },
  { id: "t4", name: "Sana Varma", initials: "SV", title: "QA Specialist" },
  { id: "t5", name: "Callum Reyes", initials: "CR", title: "Refurb Tech" },
];

export function techById(id: string): Tech {
  return TECHS.find((t) => t.id === id) ?? TECHS[0];
}

export interface CostLineItem {
  id: string;
  label: string;
  amount: number;
}

export interface Unit {
  id: string;
  sku: string;
  brand: string;
  model: string;
  category: string;
  stage: StageId;
  techId: string;
  grade: Grade;
  daysInStage: number;
  intakeLabel: string;
  notes: string;
  costItems: CostLineItem[];
}

/** A unit stuck in its current stage this long or longer is flagged overdue. */
export const OVERDUE_DAYS = 5;

export function isOverdue(unit: Unit): boolean {
  return unit.daysInStage >= OVERDUE_DAYS;
}

export const CURRENCY = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});

export const INITIAL_UNITS: Unit[] = [
  // --- Intake (5) ---
  {
    id: "u-101",
    sku: "DW-1021",
    brand: "Harlow & Ko",
    model: "Crossbody Satchel",
    category: "Bags",
    stage: "intake",
    techId: "t2",
    grade: "B",
    daysInStage: 1,
    intakeLabel: "Dec 29",
    notes: "Consignor reports a loose strap buckle and light corner wear on the base.",
    costItems: [
      { id: "c1", label: "Inspection", amount: 15 },
      { id: "c2", label: "Hardware polish", amount: 20 },
    ],
  },
  {
    id: "u-102",
    sku: "DW-1022",
    brand: "Veltrix Optics",
    model: "Mirrorless Camera Body",
    category: "Electronics",
    stage: "intake",
    techId: "t3",
    grade: "C",
    daysInStage: 2,
    intakeLabel: "Dec 28",
    notes: "Shutter count unverified; sensor dust spots visible in sample frame.",
    costItems: [
      { id: "c1", label: "Inspection", amount: 25 },
      { id: "c2", label: "Sensor clean", amount: 40 },
    ],
  },
  {
    id: "u-103",
    sku: "DW-1023",
    brand: "Monarch Leather Co.",
    model: "Chronograph Watch Strap",
    category: "Watches",
    stage: "intake",
    techId: "t1",
    grade: "A",
    daysInStage: 0,
    intakeLabel: "Dec 30",
    notes: "Near-mint condition, original box included, minor clasp tarnish.",
    costItems: [
      { id: "c1", label: "Inspection", amount: 15 },
      { id: "c2", label: "Clasp polish", amount: 18 },
    ],
  },
  {
    id: "u-104",
    sku: "DW-1024",
    brand: "Daybreak Field",
    model: "Wool Overcoat",
    category: "Outerwear",
    stage: "intake",
    techId: "t2",
    grade: "C",
    daysInStage: 6,
    intakeLabel: "Dec 24",
    notes: "Two interior lining tears and a missing top button.",
    costItems: [
      { id: "c1", label: "Inspection", amount: 15 },
      { id: "c2", label: "Lining assessment", amount: 22 },
    ],
  },
  {
    id: "u-105",
    sku: "DW-1025",
    brand: "Lindqvist Studio",
    model: "Trail Runner Sneaker",
    category: "Footwear",
    stage: "intake",
    techId: "t5",
    grade: "B",
    daysInStage: 3,
    intakeLabel: "Dec 27",
    notes: "Outsole tread even, minor scuffing on the toe cap.",
    costItems: [
      { id: "c1", label: "Inspection", amount: 12 },
      { id: "c2", label: "Deep clean", amount: 18 },
    ],
  },

  // --- Diagnosis (4) ---
  {
    id: "u-106",
    sku: "DW-1010",
    brand: "Harlow & Ko",
    model: "Weekender Duffel",
    category: "Bags",
    stage: "diagnosis",
    techId: "t3",
    grade: "C",
    daysInStage: 4,
    intakeLabel: "Dec 22",
    notes: "Zipper pull detached; interior pocket seam split roughly 6cm.",
    costItems: [
      { id: "c1", label: "Teardown", amount: 20 },
      { id: "c2", label: "Zipper assembly", amount: 35 },
      { id: "c3", label: "Seam diagnostic", amount: 18 },
    ],
  },
  {
    id: "u-107",
    sku: "DW-1011",
    brand: "Veltrix Optics",
    model: "Prime Lens 50mm",
    category: "Electronics",
    stage: "diagnosis",
    techId: "t3",
    grade: "D",
    daysInStage: 7,
    intakeLabel: "Dec 19",
    notes: "Autofocus motor intermittently sticks; aperture blades show slight oil transfer.",
    costItems: [
      { id: "c1", label: "Teardown", amount: 30 },
      { id: "c2", label: "AF motor test", amount: 45 },
      { id: "c3", label: "Aperture clean estimate", amount: 50 },
    ],
  },
  {
    id: "u-108",
    sku: "DW-1012",
    brand: "Monarch Leather Co.",
    model: "Dive Watch 200m",
    category: "Watches",
    stage: "diagnosis",
    techId: "t1",
    grade: "B",
    daysInStage: 2,
    intakeLabel: "Dec 27",
    notes: "Bezel action gritty; movement timekeeping within spec.",
    costItems: [
      { id: "c1", label: "Movement check", amount: 35 },
      { id: "c2", label: "Bezel diagnostic", amount: 20 },
      { id: "c3", label: "Gasket inspection", amount: 15 },
    ],
  },
  {
    id: "u-109",
    sku: "DW-1013",
    brand: "Daybreak Field",
    model: "Shearling Jacket",
    category: "Outerwear",
    stage: "diagnosis",
    techId: "t5",
    grade: "C",
    daysInStage: 1,
    intakeLabel: "Dec 29",
    notes: "Cuff shearling matting on both sleeves, shell otherwise sound.",
    costItems: [
      { id: "c1", label: "Teardown", amount: 18 },
      { id: "c2", label: "Material assessment", amount: 24 },
    ],
  },

  // --- Repair (5) ---
  {
    id: "u-110",
    sku: "DW-0991",
    brand: "Harlow & Ko",
    model: "Mini Flap Bag",
    category: "Bags",
    stage: "repair",
    techId: "t2",
    grade: "B",
    daysInStage: 3,
    intakeLabel: "Dec 24",
    notes: "Replacing chain-strap link and re-dyeing a scuffed corner.",
    costItems: [
      { id: "c1", label: "Chain link replacement", amount: 45 },
      { id: "c2", label: "Edge re-dye", amount: 30 },
      { id: "c3", label: "Hardware polish", amount: 15 },
      { id: "c4", label: "Final steam + press", amount: 10 },
    ],
  },
  {
    id: "u-111",
    sku: "DW-0992",
    brand: "Veltrix Optics",
    model: "Compact Rangefinder",
    category: "Electronics",
    stage: "repair",
    techId: "t3",
    grade: "D",
    daysInStage: 9,
    intakeLabel: "Dec 15",
    notes: "Rangefinder patch re-alignment and light seal replacement in progress.",
    costItems: [
      { id: "c1", label: "Rangefinder alignment", amount: 60 },
      { id: "c2", label: "Light seal kit", amount: 25 },
      { id: "c3", label: "Shutter calibration", amount: 40 },
      { id: "c4", label: "Body resurface", amount: 20 },
    ],
  },
  {
    id: "u-112",
    sku: "DW-0993",
    brand: "Monarch Leather Co.",
    model: "Pilot Chronograph",
    category: "Watches",
    stage: "repair",
    techId: "t1",
    grade: "C",
    daysInStage: 5,
    intakeLabel: "Dec 23",
    notes: "Crystal replacement and crown stem repair underway.",
    costItems: [
      { id: "c1", label: "Crystal replacement", amount: 55 },
      { id: "c2", label: "Crown stem repair", amount: 35 },
      { id: "c3", label: "Case polish", amount: 20 },
    ],
  },
  {
    id: "u-113",
    sku: "DW-0994",
    brand: "Lindqvist Studio",
    model: "Court Classic Sneaker",
    category: "Footwear",
    stage: "repair",
    techId: "t5",
    grade: "C",
    daysInStage: 2,
    intakeLabel: "Dec 27",
    notes: "Midsole yellowing treatment and lace aglet replacement.",
    costItems: [
      { id: "c1", label: "Midsole restoration", amount: 28 },
      { id: "c2", label: "Lace + aglet kit", amount: 8 },
      { id: "c3", label: "Deep clean", amount: 14 },
    ],
  },
  {
    id: "u-114",
    sku: "DW-0995",
    brand: "Daybreak Field",
    model: "Canvas Field Jacket",
    category: "Outerwear",
    stage: "repair",
    techId: "t2",
    grade: "B",
    daysInStage: 1,
    intakeLabel: "Dec 29",
    notes: "Reinforcing a pocket seam and swapping one corroded snap.",
    costItems: [
      { id: "c1", label: "Seam reinforcement", amount: 22 },
      { id: "c2", label: "Snap hardware swap", amount: 12 },
    ],
  },

  // --- QA Check (4) ---
  {
    id: "u-115",
    sku: "DW-0970",
    brand: "Harlow & Ko",
    model: "Structured Tote",
    category: "Bags",
    stage: "qa",
    techId: "t4",
    grade: "A",
    daysInStage: 1,
    intakeLabel: "Dec 25",
    notes: "Final seam and hardware check pending sign-off.",
    costItems: [
      { id: "c1", label: "QA inspection", amount: 15 },
      { id: "c2", label: "Photography prep", amount: 10 },
    ],
  },
  {
    id: "u-116",
    sku: "DW-0971",
    brand: "Veltrix Optics",
    model: "Entry DSLR Kit",
    category: "Electronics",
    stage: "qa",
    techId: "t4",
    grade: "B",
    daysInStage: 6,
    intakeLabel: "Dec 18",
    notes: "Shutter cycle test and sensor dust re-check before clearance.",
    costItems: [
      { id: "c1", label: "QA inspection", amount: 20 },
      { id: "c2", label: "Shutter cycle test", amount: 18 },
      { id: "c3", label: "Firmware verification", amount: 12 },
    ],
  },
  {
    id: "u-117",
    sku: "DW-0972",
    brand: "Monarch Leather Co.",
    model: "Dress Watch Slim",
    category: "Watches",
    stage: "qa",
    techId: "t4",
    grade: "A",
    daysInStage: 0,
    intakeLabel: "Dec 30",
    notes: "Timekeeping accuracy check and water-resistance gasket re-test.",
    costItems: [
      { id: "c1", label: "QA inspection", amount: 15 },
      { id: "c2", label: "Accuracy test", amount: 10 },
    ],
  },
  {
    id: "u-118",
    sku: "DW-0973",
    brand: "Lindqvist Studio",
    model: "High-Top Sneaker",
    category: "Footwear",
    stage: "qa",
    techId: "t4",
    grade: "B",
    daysInStage: 3,
    intakeLabel: "Dec 23",
    notes: "Final odor and stain check before listing photography.",
    costItems: [
      { id: "c1", label: "QA inspection", amount: 12 },
      { id: "c2", label: "Photography prep", amount: 10 },
    ],
  },

  // --- Ready to List (5) ---
  {
    id: "u-119",
    sku: "DW-0940",
    brand: "Harlow & Ko",
    model: "Top-Handle Box Bag",
    category: "Bags",
    stage: "ready",
    techId: "t2",
    grade: "A",
    daysInStage: 2,
    intakeLabel: "Dec 20",
    notes: "Cleared for storefront; listing copy drafted.",
    costItems: [
      { id: "c1", label: "Final detailing", amount: 15 },
      { id: "c2", label: "Photography", amount: 20 },
    ],
  },
  {
    id: "u-120",
    sku: "DW-0941",
    brand: "Daybreak Field",
    model: "Quilted Vest",
    category: "Outerwear",
    stage: "ready",
    techId: "t5",
    grade: "A",
    daysInStage: 1,
    intakeLabel: "Dec 22",
    notes: "Cleared for storefront; buttons re-stitched and pressed.",
    costItems: [
      { id: "c1", label: "Final detailing", amount: 14 },
      { id: "c2", label: "Photography", amount: 20 },
    ],
  },
  {
    id: "u-121",
    sku: "DW-0942",
    brand: "Veltrix Optics",
    model: "Travel Tripod",
    category: "Electronics",
    stage: "ready",
    techId: "t3",
    grade: "B",
    daysInStage: 4,
    intakeLabel: "Dec 19",
    notes: "Leg lock tension restored; cleared for storefront.",
    costItems: [
      { id: "c1", label: "Lock tension repair", amount: 18 },
      { id: "c2", label: "Photography", amount: 15 },
    ],
  },
  {
    id: "u-122",
    sku: "DW-0943",
    brand: "Monarch Leather Co.",
    model: "Everyday Field Watch",
    category: "Watches",
    stage: "ready",
    techId: "t1",
    grade: "A",
    daysInStage: 0,
    intakeLabel: "Dec 21",
    notes: "Cleared for storefront; strap conditioned.",
    costItems: [
      { id: "c1", label: "Final detailing", amount: 12 },
      { id: "c2", label: "Photography", amount: 15 },
    ],
  },
  {
    id: "u-123",
    sku: "DW-0944",
    brand: "Lindqvist Studio",
    model: "Low-Top Canvas Sneaker",
    category: "Footwear",
    stage: "ready",
    techId: "t5",
    grade: "B",
    daysInStage: 3,
    intakeLabel: "Dec 20",
    notes: "Cleared for storefront after a final odor check.",
    costItems: [
      { id: "c1", label: "Final detailing", amount: 10 },
      { id: "c2", label: "Photography", amount: 12 },
    ],
  },
];
