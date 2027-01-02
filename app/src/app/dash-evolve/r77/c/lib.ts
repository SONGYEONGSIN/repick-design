import type { CSSProperties } from "react";

/** Shared focus-visible treatment — a real `outline`, never `ring`/`ring-offset`
 * (observed to paint fully transparent in some Tailwind v4 configurations) and
 * never paired with a preceding `outline-none` that could cancel it. */
export const FOCUS_RING =
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-700";

/** The one allowed display face for this route — wordmark, h1 and the
 * confidence-score numeral only, nowhere else. */
export const DISPLAY_STYLE: CSSProperties = { fontFamily: "var(--font-display-grotesk)" };

export function formatDate(iso: string): string {
  return new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric" }).format(
    new Date(iso + "T00:00:00Z"),
  );
}
