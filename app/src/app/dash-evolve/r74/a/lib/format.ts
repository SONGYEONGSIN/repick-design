// Formatting helpers. Every function here is pure arithmetic over values the
// caller passes in — no Date.now()/new Date()/Math.random anywhere, so the
// same input always produces the same string on the server and the client.

const currencyFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});

// Compact notation needs `trailingZeroDisplay` pinned explicitly: without it
// the server and client ICU builds can disagree on whether a whole number
// like $1,610,000 renders as "$1.6M" or "$1.60M", which hydration treats as
// a mismatch even though the number itself never changed.
const compactCurrencyFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  notation: "compact",
  maximumFractionDigits: 1,
  trailingZeroDisplay: "stripIfInteger",
});

export function formatCurrency(value: number): string {
  return currencyFormatter.format(value);
}

export function formatCompactCurrency(value: number): string {
  return compactCurrencyFormatter.format(value);
}

export function formatPercent(value: number): string {
  return `${round1(value)}%`;
}

export function round1(value: number): number {
  return Math.round(value * 10) / 10;
}

export function round2(value: number): number {
  return Math.round(value * 100) / 100;
}

export function pacingOf(spent: number, budget: number): number {
  return round1((spent / budget) * 100);
}
