import { ShieldCheck, ShieldQuestion, TrendingDown } from "lucide-react";
import { discountPercent, formatPrice, type EnrichedListing } from "../data";

/**
 * The hero's own proof surface — text and icons only, no photo. A compact device built from
 * flowing rows, not a boxed "widget" with a picture on top, so it stays light on the mobile vertical
 * budget no matter how many of these are shown: each row is a handful of inline chips at a fixed,
 * small height, never an image whose aspect ratio eats the fold.
 */
export function ProofRow({ listing: l }: { listing: EnrichedListing }) {
  const discount = discountPercent(l);

  return (
    <div className="py-3 first:pt-0 last:pb-0">
      <div className="flex items-baseline justify-between gap-2">
        <p className="min-w-0 truncate text-[13px] font-extrabold tracking-[-0.01em] text-white">
          {l.name}
        </p>
        <span className="shrink-0 font-mono text-[12px] font-extrabold tracking-[0.12em] text-white">
          {formatPrice(l.price)}
        </span>
      </div>
      <p className="mt-0.5 text-[11px] font-normal tracking-[0.02em] text-[#A1A1AA]">{l.brand}</p>

      <div className="mt-2 flex flex-wrap items-center gap-1.5">
        <span className="inline-flex items-center rounded-full bg-[#B45309] px-2 py-1 text-[11px] font-semibold tracking-[0.02em] text-white">
          {l.matchPercent}% match
        </span>
        <span className="inline-flex items-center rounded-full border border-white/15 px-2 py-1 text-[11px] font-semibold tracking-[0.02em] text-[#D4D4D8]">
          Grade {l.grade}
        </span>
        <span className="inline-flex items-center gap-1 rounded-full border border-white/15 px-2 py-1 text-[11px] font-semibold tracking-[0.02em] text-[#D4D4D8]">
          {l.verified ? (
            <ShieldCheck aria-hidden="true" className="size-3 text-[#FBBF24]" />
          ) : (
            <ShieldQuestion aria-hidden="true" className="size-3 text-[#FBBF24]" />
          )}
          {l.verified ? "Verified" : "Unverified"}
        </span>
        <span className="inline-flex items-center gap-1 rounded-full border border-white/15 px-2 py-1 text-[11px] font-semibold tracking-[0.02em] text-[#D4D4D8]">
          <TrendingDown aria-hidden="true" className="size-3 text-[#FBBF24]" />
          {discount}% off retail
        </span>
      </div>
    </div>
  );
}
