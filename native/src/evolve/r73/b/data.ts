// native/src/evolve/r73/b/data.ts
//
// Deterministic data for "Mark Sold Elsewhere" — a seller closes out one
// active listing because it sold through a channel outside repick (in
// person, another marketplace, a friend). No Math.random()/Date.now()/bare
// `new Date()` anywhere in this module, per GENERATION.md §5.

/** The single listing this screen targets. In the real app this screen is
 * reached from that listing's own detail page, so there's exactly one
 * target — no multi-select list of candidates (see candidates/b.md for why
 * that scope was deliberately left out). */
export const TARGET_LISTING = {
  id: "lst_8841",
  title: "Carhartt Detroit Jacket, Duck Canvas, Men's L",
  conditionLabel: "Good — light wear",
  priceCents: 8900,
  swatchToken: "swatch2" as const,
};

/** Pending offers on this listing that get withdrawn/cancelled the moment
 * it's marked sold elsewhere — buyers who offered are notified it fell
 * through, not that they were outbid. */
export const PENDING_OFFERS_COUNT: number = 2;

/** Buyers who saved/watched this listing and will be told it's no longer
 * available once it's archived. */
export const WATCHERS_COUNT: number = 7;

/** Fixed, deterministic set of sold-elsewhere channels. Optional context on
 * how the sale happened — never blocks the primary action, see b.md. */
export const SOLD_ELSEWHERE_REASONS: readonly { id: string; label: string }[] = [
  { id: "in_person", label: "In person" },
  { id: "other_marketplace", label: "Another marketplace" },
  { id: "someone_i_know", label: "Sold to someone I know" },
  { id: "other", label: "Other" },
];

export const DEFAULT_REASON_INDEX = 0;

/** Heading / render-check string for this screen's default state. */
export const SCREEN_TITLE = "Mark Sold Elsewhere";

/** Hand-rolled digit grouping for cents -> "$89.00" style strings. Avoids
 * `.toLocaleString("en-US")` per GENERATION.md §5 (Hermes Intl portability). */
export function formatUsdFromCents(cents: number): string {
  const sign = cents < 0 ? "-" : "";
  const abs = Math.abs(Math.round(cents));
  const dollars = Math.floor(abs / 100);
  const remainderCents = abs % 100;
  const digits = String(dollars);
  let grouped = "";
  for (let i = 0; i < digits.length; i++) {
    const posFromEnd = digits.length - i;
    grouped += digits[i];
    if (posFromEnd > 1 && posFromEnd % 3 === 1) grouped += ",";
  }
  const centsStr = remainderCents < 10 ? `0${remainderCents}` : String(remainderCents);
  return `${sign}$${grouped}.${centsStr}`;
}
