import type { CSSProperties } from "react";

/**
 * Shared focus-visible treatment. Deliberately never combined with
 * `outline-none` (a same-specificity `outline-none` placed before this can
 * cancel it via the shared `--tw-outline-style` custom property in Tailwind
 * v4) and never implemented with `ring-*`/`ring-offset-*` (observed to paint
 * fully transparent in some v4 configurations). A real `outline` with an
 * explicit color is the only focus treatment used anywhere on this route.
 */
export const FOCUS_RING =
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-700";

/**
 * The one allowed display face for this route (wordmark + h1 only — and for
 * candidate a, deliberately UNUSED: Pretendard renders everywhere, including
 * the wordmark and h1, per the assigned "no display override" variety axis).
 * Kept here, unused, only so the choice is traceable in source rather than
 * silently absent.
 */
export const DISPLAY_STYLE: CSSProperties | undefined = undefined;

export function formatUSD(cents: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(cents / 100);
}

export function formatUSDCents(cents: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  }).format(cents / 100);
}

export function formatDate(iso: string): string {
  return new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric" }).format(
    new Date(iso + "T00:00:00Z"),
  );
}
