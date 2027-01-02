const numberFormatter = new Intl.NumberFormat("en-US");
const decimalFormatter = new Intl.NumberFormat("en-US", { minimumFractionDigits: 1, maximumFractionDigits: 1 });

export function formatInt(n: number): string {
  return numberFormatter.format(Math.round(n));
}

export function formatDecimal1(n: number): string {
  return decimalFormatter.format(n);
}

export function formatSignedPct(n: number): string {
  const sign = n > 0 ? "+" : n < 0 ? "" : "±";
  return `${sign}${decimalFormatter.format(n)}%`;
}

export function formatSignedPp(n: number): string {
  const sign = n > 0 ? "+" : n < 0 ? "" : "±";
  return `${sign}${decimalFormatter.format(n)}pp`;
}

export function formatSignedHrs(n: number): string {
  const sign = n > 0 ? "+" : n < 0 ? "" : "±";
  return `${sign}${decimalFormatter.format(n)}h`;
}
