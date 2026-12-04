import { NOW } from "./data";

export function formatRelative(iso: string): string {
  const diffMs = NOW.getTime() - new Date(iso).getTime();
  const diffMin = Math.round(diffMs / 60_000);
  if (diffMin < 1) return "just now";
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.round(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  const diffDay = Math.round(diffHr / 24);
  return `${diffDay}d ago`;
}

export function formatDueIn(iso: string): string {
  const diffMs = new Date(iso).getTime() - NOW.getTime();
  const past = diffMs < 0;
  const diffMin = Math.round(Math.abs(diffMs) / 60_000);
  const diffHr = Math.round(diffMin / 60);
  const label = diffHr >= 1 ? `${diffHr}h` : `${diffMin}m`;
  return past ? `overdue by ${label}` : `due in ${label}`;
}

export function formatAbsolute(iso: string): string {
  return (
    new Intl.DateTimeFormat("en-US", {
      timeZone: "UTC",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    }).format(new Date(iso)) + " UTC"
  );
}

export function formatDateShort(iso: string): string {
  return new Intl.DateTimeFormat("en-US", {
    timeZone: "UTC",
    month: "short",
    day: "numeric",
  }).format(new Date(iso));
}

export function formatUSD(n: number): string {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(n);
}

export function formatPercent(n: number, digits = 0): string {
  return `${n.toFixed(digits)}%`;
}

export function dateKeyUTC(iso: string): string {
  return new Intl.DateTimeFormat("en-US", {
    timeZone: "UTC",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date(iso));
}
