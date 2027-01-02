// native/src/evolve/r79/a/data.ts
//
// Deterministic dummy data for ReplacementPartRequestScreen — "Request a
// Replacement Part for a Damaged/Missing Component". No Math.random, no
// Date.now, no bare `new Date()`. Every date/time value is a fixed label
// string computed by hand, not derived from the real clock.

export type IssueType = "missing" | "damaged";

export type ComponentSpec = {
  id: string;
  label: string;
  includedQty: number;
  helperNote: string;
};

export type RequestStatus = "Pending review" | "Shipped" | "Delivered";

export type RequestedPart = {
  componentId: string;
  label: string;
  issue: IssueType;
  quantity: number;
  note: string;
};

export type RequestRecord = {
  id: string;
  parts: RequestedPart[];
  status: RequestStatus;
  submittedOnLabel: string;
  statusDetailLabel: string;
};

export const ORDER_SUMMARY = {
  orderNumber: "RP-48213",
  itemName: "Lumina 3-Burner Patio Grill",
  deliveredOnLabel: "Nov 20, 2026",
  requestWindowClosesLabel: "Jan 19, 2027",
  daysRemaining: 22,
};

// Today's fixed label, used only as a display string for new submissions —
// never computed from the real clock.
export const TODAY_LABEL = "Dec 28, 2026";

// The bill-of-components this specific item should have arrived with. A
// buyer flags whichever of these showed up missing or damaged — the whole
// item is not being returned, only the part(s) below.
export const COMPONENT_MANIFEST: ComponentSpec[] = [
  {
    id: "igniter-knob",
    label: "Igniter knob",
    includedQty: 1,
    helperNote: "Sparks the left burner when turned and pressed.",
  },
  {
    id: "hose-regulator",
    label: "Propane hose & regulator",
    includedQty: 1,
    helperNote: "Connects the tank to the burner valves.",
  },
  {
    id: "shelf-left",
    label: "Left side shelf",
    includedQty: 1,
    helperNote: "Folds out from the left side of the cart.",
  },
  {
    id: "shelf-right",
    label: "Right side shelf",
    includedQty: 1,
    helperNote: "Folds out from the right side of the cart.",
  },
  {
    id: "caster-wheel",
    label: "Caster wheel",
    includedQty: 4,
    helperNote: "Locking wheels on the base of the cart.",
  },
  {
    id: "grease-tray",
    label: "Grease tray",
    includedQty: 1,
    helperNote: "Slides under the burner box to catch drippings.",
  },
  {
    id: "control-knob-set",
    label: "Burner control knob",
    includedQty: 3,
    helperNote: "One knob per burner on the front control panel.",
  },
];

// A request already filed earlier in this order's life, before this
// session — read-only history, shown so the screen isn't a blank slate.
export const PRIOR_REQUESTS: RequestRecord[] = [
  {
    id: "req-1001",
    parts: [
      {
        componentId: "grease-tray",
        label: "Grease tray",
        issue: "missing",
        quantity: 1,
        note: "Box had no grease tray inside at all.",
      },
    ],
    status: "Delivered",
    submittedOnLabel: "Dec 1, 2026",
    statusDetailLabel: "Replacement grease tray delivered Dec 9, 2026.",
  },
];

export function pluralizePart(count: number): string {
  return count === 1 ? "part" : "parts";
}
