// Formatting helpers. No compact notation is used anywhere in this route, so the
// server/client trailing-zero hydration mismatch that compact notation can cause
// does not apply here — every formatter below uses plain grouped notation.

const currencyFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});

const currencyFormatterCents = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 2,
});

const numberFormatter = new Intl.NumberFormat("en-US");

export function formatCurrency(value: number): string {
  return currencyFormatter.format(value);
}

export function formatCurrencyCents(value: number): string {
  return currencyFormatterCents.format(value);
}

export function formatNumber(value: number): string {
  return numberFormatter.format(value);
}

export function formatPercent(value: number): string {
  return `${numberFormatter.format(value)}%`;
}

export function formatDays(value: number): string {
  return `${value.toFixed(1)}d`;
}

export function formatUnit(value: number, unit: "currency" | "count" | "percent" | "days"): string {
  switch (unit) {
    case "currency":
      return formatCurrency(value);
    case "percent":
      return formatPercent(value);
    case "days":
      return formatDays(value);
    default:
      return formatNumber(value);
  }
}
