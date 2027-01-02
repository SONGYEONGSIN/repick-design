// Deterministic formatting helpers — locale fixed to "en-US", no time- or random-based input.

export function formatUSD(n: number): string {
  return `$${Math.round(n).toLocaleString("en-US")}`;
}

export function formatKg(n: number): string {
  return `${Math.round(n).toLocaleString("en-US")} kg`;
}
