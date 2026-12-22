// native/src/evolve/r77/a/data.ts
//
// Deterministic dummy data for Request Early Escrow Release. No Math.random,
// Date.now, or bare `new Date()` anywhere — the simulated clock's "now" and
// the automatic-release timestamp are both fixed constants below, and the
// on-screen ticking is a pure function of a locally-incremented tick counter
// in the screen component, never of wall-clock time.

export type SaleTimelineStep = {
  id: string;
  label: string;
  detail: string;
  complete: boolean;
};

// ---- The sale this escrow balance belongs to ------------------------------

export const SALE_REFERENCE_CODE = "ESC-20261215-4417";
export const SOLD_ITEM_TITLE = "Nintendo Switch OLED — White, w/ dock";
export const SOLD_ITEM_CONDITION = "Used — Like New, powers on and tested";
export const SOLD_ITEM_SWATCH_INITIALS = "NS";
export const BUYER_DISPLAY_NAME = "D. Alvarez";
export const SALE_COMPLETED_LABEL = "Dec 15, 2026";

export const SALE_TIMELINE: SaleTimelineStep[] = [
  {
    id: "step-shipped",
    label: "Item shipped",
    detail: "Dropped off at carrier, tracking confirmed",
    complete: true,
  },
  {
    id: "step-delivered",
    label: "Delivered",
    detail: "Carrier marked delivered to buyer's address",
    complete: true,
  },
  {
    id: "step-confirmed",
    label: "Buyer confirmed receipt",
    detail: "No condition dispute opened within the inspection window",
    complete: true,
  },
  {
    id: "step-hold",
    label: "Standard hold in progress",
    detail: "Funds sit in escrow until the hold period clears",
    complete: false,
  },
];

// ---- Escrow balance for this one sale -------------------------------------

export const ESCROW_BALANCE_CENTS = 21450; // $214.50
export const STANDARD_HOLD_LABEL = "72-hour standard hold";

// A seller who waits out the full hold pays nothing extra. Requesting the
// funds early is what triggers the expedite fee below — the trade-off the
// confirm step has to state plainly before the seller commits to it.
export const EXPEDITE_FEE_RATE = 0.015; // 1.5%
export const EARLY_RELEASE_REVIEW_WINDOW_LABEL = "4 business hours";

// Fixed literal, not generated at request time — stands in for a
// server-assigned id once the request is filed.
export const EARLY_RELEASE_REQUEST_ID = "ERR-20261215-0192";

// ---- Simulated clock (fixed constants — never wall-clock) -----------------

export const SIM_CLOCK_START_MS = 1_700_000;
// Fixed 1 day, 6 hours, 42 minutes, 18 seconds out from the simulated start.
export const AUTO_RELEASE_AT_MS =
  SIM_CLOCK_START_MS + (((1 * 24 + 6) * 60 + 42) * 60 + 18) * 1000;

export const INITIAL_MS_UNTIL_AUTO_RELEASE = Math.max(
  0,
  AUTO_RELEASE_AT_MS - SIM_CLOCK_START_MS,
);

// ---- Formatting -------------------------------------------------------------

// Hand-rolled digit grouping (not Intl/.toLocaleString) so the output is
// identical across Hermes versions and doesn't depend on a locale database.
export function formatEscrowAmount(cents: number): string {
  const whole = Math.max(0, Math.round(cents));
  const dollars = Math.floor(whole / 100);
  const remainderCents = whole % 100;
  const groupedDollars = String(dollars).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  const paddedCents = remainderCents < 10 ? `0${remainderCents}` : `${remainderCents}`;
  return `$${groupedDollars}.${paddedCents}`;
}

export function applyExpediteFee(cents: number): number {
  return Math.round(cents * (1 - EXPEDITE_FEE_RATE));
}

function padClockUnit(n: number): string {
  return n < 10 ? `0${n}` : `${n}`;
}

// Renders as "1d 06:42:18", or just "06:42:18" once under a day remains.
export function formatReleaseCountdown(remainingMs: number): string {
  const totalSeconds = Math.max(0, Math.floor(remainingMs / 1000));
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  const clock = `${padClockUnit(hours)}:${padClockUnit(minutes)}:${padClockUnit(seconds)}`;
  return days > 0 ? `${days}d ${clock}` : clock;
}
