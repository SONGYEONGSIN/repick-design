// Formatting helpers only — no `Date`, no `Math.random`. All "when" text in the dummy data is
// pre-baked as a plain string (see data.ts), so there is nothing here that needs a clock.

const usdFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});

const usdFormatter2 = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 2,
});

const numberFormatter = new Intl.NumberFormat("en-US");

const percentFormatter = new Intl.NumberFormat("en-US", {
  style: "percent",
  maximumFractionDigits: 1,
});

export function formatUsd(value: number): string {
  return usdFormatter.format(value);
}

export function formatUsdPrecise(value: number): string {
  return usdFormatter2.format(value);
}

/**
 * Hand-rolled compact currency formatter. `Intl.NumberFormat({ notation: "compact" })` can round its
 * final digit slightly differently between server (Node/ICU) and browser builds — a real SSR/CSR
 * hydration mismatch. Plain division + `toFixed` always agrees between server and client.
 */
export function formatUsdCompact(value: number): string {
  const abs = Math.abs(value);
  const sign = value < 0 ? "-" : "";
  if (abs >= 1_000_000)
    return `${sign}$${trimZero((abs / 1_000_000).toFixed(1))}M`;
  if (abs >= 1_000) return `${sign}$${trimZero((abs / 1_000).toFixed(1))}K`;
  return usdFormatter.format(value);
}

function trimZero(fixed: string): string {
  return fixed.endsWith(".0") ? fixed.slice(0, -2) : fixed;
}

export function formatNumber(value: number): string {
  return numberFormatter.format(value);
}

export function formatPercent(fraction: number): string {
  return percentFormatter.format(fraction);
}

export function formatSignedPercent(pct: number): string {
  const sign = pct > 0 ? "+" : pct < 0 ? "\u2212" : "";
  return `${sign}${Math.abs(pct).toFixed(1)}%`;
}
