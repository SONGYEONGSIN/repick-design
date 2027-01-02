// Dockline — fixed intake-scheduling dataset. Every number below is hand-set and derived with
// plain arithmetic; nothing here reads the clock or a random source.

export type Tier = "standard" | "elevated" | "peak" | "full";
export type ApptType = "pickup" | "dropoff";

export interface SlotDay {
  index: number;
  date: Date;
  iso: string;
  weekday: string;
  weekdayLong: string;
  monthShort: string;
  day: number;
  remaining: number;
  tier: Tier;
}

export const CAPACITY = 14;

export const BASE_FEE: Record<ApptType, number> = { pickup: 28, dropoff: 16 };

export const APPT_LABEL: Record<ApptType, string> = {
  pickup: "Courier pickup",
  dropoff: "Counter drop-off",
};

const TIER_MULTIPLIER: Record<Exclude<Tier, "full">, number> = {
  standard: 1,
  elevated: 1.15,
  peak: 1.3,
};

export const TIER_LABEL: Record<Tier, string> = {
  standard: "Standard rate",
  elevated: "High demand",
  peak: "Peak surge",
  full: "Fully booked",
};

export const TIER_FEE_NOTE: Record<Tier, string> = {
  standard: "No demand fee",
  elevated: "+15% demand fee",
  peak: "+30% demand fee",
  full: "No slots left",
};

// Remaining-of-14 appointment slots for each of the 30 days in the window, hand-set to trace a
// realistic holiday curve: quiet early week, a Christmas/New Year crunch with three sellout days,
// then a January lull with three fully-open days before demand climbs back up.
const REMAINING: number[] = [
  11, 7, 2, 0, 1, 3, 6, 9, 10, 0, 0, 2, 4, 8, 12, 13, 14, 11, 5, 6, 13, 14, 12, 10, 7, 3, 4, 9, 13,
  14,
];

function tierFor(remaining: number): Tier {
  if (remaining === 0) return "full";
  const ratio = remaining / CAPACITY;
  if (ratio <= 0.25) return "peak";
  if (ratio <= 0.6) return "elevated";
  return "standard";
}

const WEEKDAY_SHORT = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const WEEKDAY_LONG = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];
const MONTH_SHORT = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

// Anchor is a fixed calendar date (Dec 22, 2026), never read from the clock — the window rolls
// forward 30 days from there, so it stays a future schedule rather than a history view.
function buildCalendar(): SlotDay[] {
  return REMAINING.map((remaining, index) => {
    const date = new Date(2026, 11, 22);
    date.setDate(date.getDate() + index);
    const weekdayIdx = date.getDay();
    return {
      index,
      date,
      iso: `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(
        date.getDate(),
      ).padStart(2, "0")}`,
      weekday: WEEKDAY_SHORT[weekdayIdx],
      weekdayLong: WEEKDAY_LONG[weekdayIdx],
      monthShort: MONTH_SHORT[date.getMonth()],
      day: date.getDate(),
      remaining,
      tier: tierFor(remaining),
    };
  });
}

export const CALENDAR_DAYS: SlotDay[] = buildCalendar();

export const LEADING_BLANKS = CALENDAR_DAYS[0].date.getDay();
export const TOTAL_CELLS = Math.ceil((LEADING_BLANKS + CALENDAR_DAYS.length) / 7) * 7;
export const TRAILING_BLANKS = TOTAL_CELLS - LEADING_BLANKS - CALENDAR_DAYS.length;

export const DEFAULT_INDEX = 2;
export const DEFAULT_APPT: ApptType = "pickup";

export function priceFor(apptType: ApptType, tier: Tier): number | null {
  if (tier === "full") return null;
  return Math.round(BASE_FEE[apptType] * TIER_MULTIPLIER[tier]);
}

// Nearest day with every one of its 14 slots still open — ties resolve to the later date, since a
// sold-out click is almost always looking forward, not back.
export function nearestFullyOpenIndex(fromIndex: number): number {
  let best = -1;
  let bestDist = Infinity;
  for (const d of CALENDAR_DAYS) {
    if (d.remaining !== CAPACITY) continue;
    const dist = Math.abs(d.index - fromIndex);
    if (dist < bestDist || (dist === bestDist && d.index > best)) {
      bestDist = dist;
      best = d.index;
    }
  }
  return best;
}

export function formatDateLabel(d: SlotDay): string {
  return `${d.weekday}, ${d.monthShort} ${d.day}`;
}

export function formatDateLong(d: SlotDay): string {
  return `${d.weekdayLong}, ${d.monthShort} ${d.day}`;
}

export const TOTAL_BOOKED = CALENDAR_DAYS.reduce((sum, d) => sum + (CAPACITY - d.remaining), 0);
export const FULLY_BOOKED_COUNT = CALENDAR_DAYS.filter((d) => d.remaining === 0).length;
export const FULLY_OPEN_COUNT = CALENDAR_DAYS.filter((d) => d.remaining === CAPACITY).length;
export const WINDOW_LABEL = `${formatDateLabel(CALENDAR_DAYS[0])} – ${formatDateLabel(
  CALENDAR_DAYS[CALENDAR_DAYS.length - 1],
)}`;

export interface Listing {
  id: string;
  title: string;
  grade: string;
  matchReason: string;
  priceBefore: number;
  priceAfter: number;
  photoId: string;
  alt: string;
  apptType: ApptType;
  queuedFor: string;
}

export const LISTINGS: Listing[] = [
  {
    id: "xt4",
    title: "Fujifilm X-T4 body, black",
    grade: "Grade A-",
    matchReason: "Matches your mirrorless-body filter",
    priceBefore: 1240,
    priceAfter: 890,
    photoId: "1516035069371-29a1b244cc32",
    alt: "A black mirrorless camera body resting on a dark surface",
    apptType: "pickup",
    queuedFor: formatDateLabel(CALENDAR_DAYS[1]),
  },
  {
    id: "2470l",
    title: "Canon RF 24-70mm f/2.8L",
    grade: "Grade B+",
    matchReason: "Pairs with your last saved search",
    priceBefore: 1180,
    priceAfter: 760,
    photoId: "1510127034890-ba27508e9f1c",
    alt: "A camera lens laid flat next to a camera body on a wooden desk",
    apptType: "dropoff",
    queuedFor: formatDateLabel(CALENDAR_DAYS[8]),
  },
  {
    id: "a7iii",
    title: "Sony A7 III body kit",
    grade: "Grade B",
    matchReason: "Similar shutter count to a saved listing",
    priceBefore: 1680,
    priceAfter: 1190,
    photoId: "1542751371-adc38448a05e",
    alt: "A silver and black mirrorless camera with a strap, viewed from above",
    apptType: "pickup",
    queuedFor: formatDateLabel(CALENDAR_DAYS[14]),
  },
];

export interface Review {
  id: string;
  name: string;
  context: string;
  quote: string;
}

export const REVIEWS: Review[] = [
  {
    id: "priya",
    name: "Priya Nandan",
    context: "Drop-off · a drone and two batteries",
    quote:
      "I nearly picked the Saturday slot out of habit. The fee jumped the second I clicked it — glad the grid showed that before I committed to it.",
  },
  {
    id: "owen",
    name: "Owen Castellanos",
    context: "Pickup · Dec 31",
    quote:
      "New Year's Eve was locked solid. The calendar bumped me to the following Thursday on its own, open and at the standard rate — faster than a phone call.",
  },
  {
    id: "theo",
    name: "Theo Lindqvist",
    context: "Drop-off · five lenses",
    quote:
      "Nothing about the number felt arbitrary. Fewer slots left, the fee moved up, and it was all sitting on the one date I'd actually clicked.",
  },
];
