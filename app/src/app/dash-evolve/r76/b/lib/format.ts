const SCORE_FORMATTER = new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 });

/** Formats a weighted/raw score for display. Values here stay in 0-100, so
 * this mainly keeps every hero number going through one Intl formatter
 * rather than ad-hoc Math.round + template-string concatenation. */
export function formatScore(value: number): string {
  return SCORE_FORMATTER.format(value);
}
