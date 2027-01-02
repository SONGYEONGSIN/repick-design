// native/src/evolve/r81/c/data.ts — deterministic dummy data for
// BulkyItemPickupScreen. No Math.random / Date.now / argument-less
// `new Date()` anywhere below — every value is a fixed literal.

export type SizePresetId = "compact" | "furniture" | "oversized";
export type WeightPresetId = "under50" | "mid" | "over150";

export type SizePreset = {
  id: SizePresetId;
  label: string;
  detail: string;
  // false = this size class alone disqualifies the item from white-glove
  // pickup entirely — it belongs on standard parcel shipping instead.
  bulky: boolean;
  // true = this size class alone is enough to require a 2-person crew,
  // regardless of which weight preset is chosen alongside it.
  forcesCrew: boolean;
};

export const SIZE_PRESETS: SizePreset[] = [
  {
    id: "compact",
    label: "Small item",
    detail: "Fits in a standard shipping box",
    bulky: false,
    forcesCrew: false,
  },
  {
    id: "furniture",
    label: "Furniture / appliance",
    detail: "e.g. dresser, chair, washer",
    bulky: true,
    forcesCrew: false,
  },
  {
    id: "oversized",
    label: "Oversized",
    detail: "e.g. sectional sofa, treadmill, safe",
    bulky: true,
    forcesCrew: true,
  },
];

export type WeightPreset = {
  id: WeightPresetId;
  label: string;
  forcesCrew: boolean;
};

export const WEIGHT_PRESETS: WeightPreset[] = [
  { id: "under50", label: "Under 50 lbs", forcesCrew: false },
  { id: "mid", label: "50-150 lbs", forcesCrew: false },
  { id: "over150", label: "Over 150 lbs", forcesCrew: true },
];

export type PickupWindow = {
  id: string;
  dateLabel: string;
  timeLabel: string;
  // 0 = fully booked for this window, not selectable.
  crewSlotsLeft: number;
};

export const PICKUP_WINDOWS: PickupWindow[] = [
  { id: "win-thu-am", dateLabel: "Thu, Jan 8", timeLabel: "8:00 AM - 11:00 AM", crewSlotsLeft: 4 },
  { id: "win-thu-pm", dateLabel: "Thu, Jan 8", timeLabel: "1:00 PM - 4:00 PM", crewSlotsLeft: 1 },
  { id: "win-fri-am", dateLabel: "Fri, Jan 9", timeLabel: "9:00 AM - 12:00 PM", crewSlotsLeft: 2 },
  { id: "win-sat-am", dateLabel: "Sat, Jan 10", timeLabel: "10:00 AM - 1:00 PM", crewSlotsLeft: 0 },
];

export type ScheduledPickup = {
  id: string;
  itemLabel: string;
  dateLabel: string;
  timeLabel: string;
  crewSize: 1 | 2;
};

export const INITIAL_SCHEDULED_PICKUPS: ScheduledPickup[] = [
  {
    id: "sched-1",
    itemLabel: "Sectional sofa",
    dateLabel: "Mon, Jan 5",
    timeLabel: "9:00 AM - 12:00 PM",
    crewSize: 2,
  },
  {
    id: "sched-2",
    itemLabel: "Washer & dryer set",
    dateLabel: "Wed, Jan 7",
    timeLabel: "1:00 PM - 4:00 PM",
    crewSize: 2,
  },
];

// How long the inline "cancelled" acknowledgement stays visible in a row
// before that row is actually removed from the list. A fixed duration, not
// derived from any clock.
export const CANCEL_ACK_MS = 900;
