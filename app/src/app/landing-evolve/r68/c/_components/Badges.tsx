import { BadgeCheck, Bike, Mountain, Percent } from "lucide-react";
import type { Category, Grade } from "../data";

/**
 * The four proof primitives every card on this route shares (hero rail, product-preview grid):
 * match%, condition grade, verification badge, before/after discount. Written once here so the
 * hero's compact cards and section 2's full cards can never render a differently-styled — or
 * differently-computed — version of the same fact.
 *
 * Contrast note: every "on-fill" badge below uses `#0B0B0F` (the page's own canvas color) as ink,
 * not white. For this emerald hue, dark ink on the saturated fill clears body-text AA (≈5.2:1)
 * while white on the same fill only clears the large-text floor (≈3.8:1) — see candidates/c.md for
 * the full relative-luminance math. So dark ink is the ONLY text color ever placed on the fill.
 */

const FILL = "#059669"; // emerald-600 — large fills/borders/bars, never small text-on-canvas
const INK_ON_FILL = "#0B0B0F"; // = canvas bg, used only as text color ON the emerald fill
const TINT = "#34D399"; // emerald-400 — small text/icons/focus rings directly on the dark canvas

export function MatchBadge({ value }: { value: number }) {
  return (
    <span className="inline-flex items-center gap-1 rounded-full border border-white/15 px-2.5 py-1 text-[12px] font-semibold tracking-[0.02em] text-white">
      <span aria-hidden className="font-mono text-[12px] font-semibold" style={{ color: TINT }}>
        {value}%
      </span>
      match
    </span>
  );
}

export function GradeBadge({ grade }: { grade: Grade }) {
  return (
    <span
      className="inline-flex items-center rounded-full px-2.5 py-1 font-mono text-[12px] font-semibold tracking-[0.12em]"
      style={{ backgroundColor: FILL, color: INK_ON_FILL }}
    >
      Grade {grade}
    </span>
  );
}

export function VerifiedBadge({ verified }: { verified: boolean }) {
  if (!verified) {
    return (
      <span className="inline-flex items-center gap-1 rounded-full border border-dashed border-white/20 px-2.5 py-1 text-[12px] font-semibold text-zinc-400">
        Unverified seller
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 rounded-full border border-white/15 px-2.5 py-1 text-[12px] font-semibold text-white">
      <BadgeCheck aria-hidden className="h-3.5 w-3.5" style={{ color: TINT }} />
      Verified seller
    </span>
  );
}

export function DiscountBadge({ price, retailPrice, discount }: { price: number; retailPrice: number; discount: number }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[12px] font-semibold" style={{ backgroundColor: FILL, color: INK_ON_FILL }}>
      <Percent aria-hidden className="h-3 w-3" />
      {discount}% off retail
      <span className="sr-only">
        , now {price} down from {retailPrice}
      </span>
    </span>
  );
}

/** Fixed-aspect-ratio, background-colored tile standing in for a product photo — content is a
 * single bold category glyph, never a decorative line-art scene, so a slow/failed load has nothing
 * to fail: there is no network image here at all. */
export function CategoryTile({ category, className = "" }: { category: Category; className?: string }) {
  const Icon = category === "Mountain" ? Mountain : Bike;
  return (
    <div
      aria-hidden
      className={`flex aspect-[4/3] w-full items-center justify-center rounded-xl border border-white/10 bg-[#111117] ${className}`}
    >
      <Icon className="h-10 w-10 text-zinc-600" strokeWidth={1.5} />
    </div>
  );
}

export const RADAR_FILL = FILL;
export const RADAR_INK_ON_FILL = INK_ON_FILL;
export const RADAR_TINT = TINT;
