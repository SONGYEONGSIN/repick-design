// native/src/evolve/r81/a/data.ts
//
// Deterministic dummy data for VideoAuthenticationCallScreen — "Schedule a
// Live Video Authentication Call". No Math.random, no Date.now, no
// argument-less `new Date()` anywhere in this module. The simulated clock
// below is a plain integer, not a Date object at all, so there is nothing
// for a real clock to drift against on re-render.

// How many minutes before a call's start time the join link is treated as
// "open" — this is also the literal threshold the screen's join-window copy
// describes, so the two can never drift apart.
export const JOIN_WINDOW_MINUTES = 5;

export const AUTHENTICATOR_NAME = "Priya Nakamura";
export const AUTHENTICATOR_ROLE = "repick Live Authenticator";

export const ITEM_NAME = 'Louis Vuitton Neverfull MM Tote';
export const ITEM_SUBLABEL = "Listing #RP-77215 · submitted for sale review";

export type CallSlot = {
  id: string;
  dateLabel: string;
  timeLabel: string;
  // Minutes from the simulated "now" (see below) until this slot starts.
  // A fixed, hand-picked integer — never derived from the real clock.
  startOffsetMinutes: number;
  capacity: number;
  remainingCapacity: number;
};

// A short, deterministic list of bookable call slots. One slot
// (`slot-imminent`) is deliberately inside the join window already, so the
// "call window is open" state is reachable by picking a slot, not only by
// waiting — the simulated clock never advances on its own.
export const CALL_SLOTS: CallSlot[] = [
  {
    id: "slot-imminent",
    dateLabel: "Today",
    timeLabel: "2:30 PM",
    startOffsetMinutes: 3,
    capacity: 2,
    remainingCapacity: 1,
  },
  {
    id: "slot-afternoon",
    dateLabel: "Today",
    timeLabel: "4:00 PM",
    startOffsetMinutes: 93,
    capacity: 3,
    remainingCapacity: 2,
  },
  {
    id: "slot-evening",
    dateLabel: "Today",
    timeLabel: "6:30 PM",
    startOffsetMinutes: 243,
    capacity: 3,
    remainingCapacity: 3,
  },
  {
    id: "slot-tomorrow-morning",
    dateLabel: "Tomorrow",
    timeLabel: "9:00 AM",
    startOffsetMinutes: 1113,
    capacity: 2,
    remainingCapacity: 0,
  },
];

export function findSlotById(slotId: string | null): CallSlot | null {
  if (!slotId) return null;
  return CALL_SLOTS.find((slot) => slot.id === slotId) ?? null;
}

export function slotCapacityLabel(slot: CallSlot): string {
  if (slot.remainingCapacity <= 0) return "Full";
  if (slot.remainingCapacity === 1) return "1 spot left";
  return `${slot.remainingCapacity} spots left`;
}

export function slotTimingLabel(slot: CallSlot): string {
  if (slot.startOffsetMinutes <= JOIN_WINDOW_MINUTES) {
    return "Starting very soon";
  }
  if (slot.startOffsetMinutes < 60) {
    return `Starts in ${slot.startOffsetMinutes} min`;
  }
  const hours = Math.floor(slot.startOffsetMinutes / 60);
  const minutes = slot.startOffsetMinutes % 60;
  return minutes === 0 ? `Starts in ${hours}h` : `Starts in ${hours}h ${minutes}m`;
}

export function slotWhenLabel(slot: CallSlot): string {
  return `${slot.dateLabel}, ${slot.timeLabel}`;
}
