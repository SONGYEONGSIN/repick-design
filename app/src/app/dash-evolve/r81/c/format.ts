// Formatting helpers. Dates are parsed by hand from "YYYY-MM-DD" strings — never `new Date(...)` —
// so rendering can never disagree with the host clock or drift between server and client.

const MONTH_NAMES = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
] as const;

const currencyFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});

const numberFormatter = new Intl.NumberFormat("en-US");

export function formatCurrency(value: number): string {
  return currencyFormatter.format(value);
}

/**
 * A hand-rolled compact-currency formatter — `Intl.NumberFormat({ notation: "compact" })` rounds
 * its last significant digit slightly differently between server (Node/ICU) and browser builds,
 * which is a real, reproducible SSR/CSR hydration mismatch, not a lint nitpick. Division and
 * `toFixed` are plain arithmetic, so server and client always agree.
 */
export function formatCurrencyCompact(value: number): string {
  const abs = Math.abs(value);
  const sign = value < 0 ? "-" : "";
  if (abs >= 1_000_000) return `${sign}$${trimTrailingZero((abs / 1_000_000).toFixed(1))}M`;
  if (abs >= 1_000) return `${sign}$${trimTrailingZero((abs / 1_000).toFixed(1))}K`;
  return currencyFormatter.format(value);
}

function trimTrailingZero(fixed: string): string {
  return fixed.endsWith(".0") ? fixed.slice(0, -2) : fixed;
}

export function formatNumber(value: number): string {
  return numberFormatter.format(value);
}

export function parseIsoDate(iso: string): { year: number; month: number; day: number } {
  const [year, month, day] = iso.split("-").map((part) => Number.parseInt(part, 10));
  return { year, month, day };
}

export function formatDate(iso: string): string {
  const { year, month, day } = parseIsoDate(iso);
  return `${MONTH_NAMES[month - 1]} ${day}, ${year}`;
}

export function formatDateShort(iso: string): string {
  const { month, day } = parseIsoDate(iso);
  return `${MONTH_NAMES[month - 1]} ${day}`;
}

/** Whole days between two "YYYY-MM-DD" strings via a proleptic-Gregorian day count — no Date object. */
function toDayNumber(iso: string): number {
  const { year, month, day } = parseIsoDate(iso);
  const a = Math.floor((14 - month) / 12);
  const y = year + 4800 - a;
  const m = month + 12 * a - 3;
  return day + Math.floor((153 * m + 2) / 5) + 365 * y + Math.floor(y / 4) - Math.floor(y / 100) + Math.floor(y / 400) - 32045;
}

export function daysBetween(fromIso: string, toIso: string): number {
  return toDayNumber(toIso) - toDayNumber(fromIso);
}
