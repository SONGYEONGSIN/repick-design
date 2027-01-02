import { FACTORS, TOTAL_WEIGHT, type FactorKey } from "./data";
import { COLOR, RANK_SHADES } from "./theme";

/**
 * Stacked weight bar: 5 segments, one per factor, sized to that factor's current weight. Resizes
 * live as `order` (and therefore `weights`) changes.
 *
 * Deliberately NOT implemented with animated `width` — every segment is a full-size absolutely
 * positioned layer inside a `position: relative` track, and is placed with
 * `translateX(cumulative%) scaleX(fraction)` (transform-origin at the left edge). Because
 * `translateX`'s percentage resolves against the element's own (unscaled) layout box — the same
 * box for every segment, since each is inset-0 within the track — `translateX` lands the left
 * edge at the right cumulative position regardless of that segment's own `scaleX`, and `scaleX`
 * alone sets its width. Only `transform` ever changes. Coordinates are rounded to 2 decimals.
 */
export function WeightBar({
  order,
  weights,
}: {
  order: FactorKey[];
  weights: Record<FactorKey, number>;
}) {
  const segments = order.reduce<
    Array<{ key: FactorKey; frac: number; start: number; color: string }>
  >((acc, key, i) => {
    const frac = weights[key] / TOTAL_WEIGHT;
    const start = acc.length ? acc[acc.length - 1].start + acc[acc.length - 1].frac : 0;
    return [...acc, { key, frac, start, color: RANK_SHADES[i] ?? COLOR.muted }];
  }, []);

  const srLabel = order
    .map((key) => `${FACTORS[key].label} ${weights[key]} of ${TOTAL_WEIGHT}`)
    .join(", ");

  return (
    <div
      role="img"
      aria-label={`Weight distribution. ${srLabel}.`}
      className="relative h-5 w-full min-w-0 overflow-hidden rounded-full lg:h-6"
      style={{ backgroundColor: COLOR.surfaceAlt, border: `1px solid ${COLOR.border}` }}
    >
      {segments.map((seg, i) => (
        <div
          key={seg.key}
          aria-hidden="true"
          className="motion-safe:transition-transform motion-safe:duration-500 motion-safe:ease-out absolute inset-0"
          style={{
            backgroundColor: seg.color,
            transformOrigin: "0% 50%",
            transform: `translateX(${(seg.start * 100).toFixed(2)}%) scaleX(${seg.frac.toFixed(2)})`,
            borderRight: i < segments.length - 1 ? "2px solid #FFFFFF" : "none",
          }}
        />
      ))}
    </div>
  );
}
