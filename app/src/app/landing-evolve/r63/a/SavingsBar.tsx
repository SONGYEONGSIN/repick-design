import { formatUSD, type Invoice } from "./data";
import { COLOR } from "./theme";

/**
 * "Savings vs buying separately" comparison bar — the hero's second live readout, updating in
 * the same render pass as the receipt above it (no separate animation needed here since it is
 * never off-screen when it changes; the scroll-triggered reveal variant of this same visual
 * grammar lives in `ProductPreview`'s `DiscountSpark`).
 *
 * Built exactly like a stacked weight bar: a `position: relative` track holds one absolutely
 * positioned fill layer, sized with `transform: scaleX()` from a fixed-size box (never `width`),
 * so only `transform` ever animates. Coordinates rounded to 2 decimals.
 */
export function SavingsBar({ invoice }: { invoice: Invoice }) {
  const payFraction = invoice.preDiscountTotal > 0 ? invoice.finalTotal / invoice.preDiscountTotal : 1;

  return (
    <div className="min-w-0">
      <div className="flex min-w-0 items-baseline justify-between gap-2 text-[11px]" style={{ color: COLOR.muted, letterSpacing: "0.12em" }}>
        <span>BUYING SEPARATELY: {formatUSD(invoice.preDiscountTotal)}</span>
        <span className="tabular-nums" style={{ color: COLOR.accentText }}>
          SAVE {formatUSD(invoice.discountAmount)}
        </span>
      </div>
      <div
        className="relative mt-1.5 h-3 w-full min-w-0 overflow-hidden rounded-full"
        style={{ backgroundColor: COLOR.surfaceAlt, border: `1px solid ${COLOR.border}` }}
        role="img"
        aria-label={`You pay ${formatUSD(invoice.finalTotal)} of ${formatUSD(invoice.preDiscountTotal)} buying separately — a saving of ${formatUSD(invoice.discountAmount)}, or ${invoice.discountPct} percent.`}
      >
        <div
          aria-hidden="true"
          className="motion-safe:transition-transform motion-safe:duration-300 motion-safe:ease-out absolute inset-0"
          style={{
            backgroundColor: COLOR.accent,
            transformOrigin: "0% 50%",
            transform: `scaleX(${payFraction.toFixed(2)})`,
          }}
        />
      </div>
      <p className="mt-1.5 text-[11px] tabular-nums" style={{ color: COLOR.fgSoft }}>
        You pay <span style={{ color: COLOR.ink, fontWeight: 600 }}>{formatUSD(invoice.finalTotal)}</span> — the
        cyan segment is what the bundle discount cut off the bar.
      </p>
    </div>
  );
}
