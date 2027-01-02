import type { CSSProperties } from "react";

/** The one allowed display face for this route (wordmark, h1, hero numbers
 * only). Applied via inline style, not a Tailwind arbitrary class, because
 * `--font-display-mono` is declared on a plain `:root` outside the
 * `@theme inline` block in globals.css, so Tailwind never generates a utility
 * for it. */
export const DISPLAY_STYLE: CSSProperties = { fontFamily: "var(--font-display-mono)" };
