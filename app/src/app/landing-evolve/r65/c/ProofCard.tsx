import Image from "next/image";
import { BadgeCheck, ShieldCheck, ArrowDownRight, Info } from "lucide-react";
import { discountPct, formatUSD, type Listing } from "./data";
import { ACCENT } from "./ui";

/**
 * The hero's required product-preview card, doubling as the live overlap preview: it always
 * shows the FIRST real listing currently in the overlap set (or, when the overlap is briefly
 * empty, the first listing unique to "your filters" instead, so the card never goes blank — it
 * just relabels itself honestly). All four proof badges (AI match, condition grade, seller
 * verification, before/after discount) render as a `<dl>` of term/value pairs in a row below the
 * (fixed-size) photo, never overlaid on it — a slow or failed remote image never collides with
 * badge text, because the image container reserves a fixed aspect ratio plus a background color
 * regardless of whether the photo ever decodes.
 *
 * Laid out horizontally (small square photo + content beside it, not photo-on-top-full-width):
 * a full-width photo at 16:10 would alone run past 200px tall on a narrow phone, which is more
 * of the hero's mobile height budget than one proof card should spend.
 */
export function ProofCard({ listing, isSharedMatch }: { listing: Listing | null; isSharedMatch: boolean }) {
  if (!listing) {
    return (
      <div className="flex min-h-[84px] items-center gap-2 rounded-2xl border border-dashed border-[#D4D4D8] bg-[#FAFAFA] px-4 py-3">
        <Info className="h-4 w-4 flex-none text-[#52525B]" aria-hidden="true" strokeWidth={2} />
        <p className="text-[12px] font-semibold text-[#52525B]">Pick at least one tag in each group to see a match.</p>
      </div>
    );
  }

  const discount = discountPct(listing);

  return (
    <article className="overflow-hidden rounded-2xl border border-[#E4E4E7] bg-white">
      <div className="flex items-center gap-1.5 border-b border-[#E4E4E7] bg-[#FFF1F2] px-3 py-1">
        <span className="text-[9px] font-semibold uppercase tracking-[0.14em]" style={{ color: ACCENT }}>
          {isSharedMatch ? "In the overlap — both of you" : "Matches your filters"}
        </span>
      </div>

      <div className="flex gap-3 p-3">
        <div className="relative aspect-square w-[72px] flex-none overflow-hidden rounded-lg bg-[#F4F4F5] sm:w-[84px]">
          <Image
            src={`https://images.unsplash.com/photo-${listing.photoId}?auto=format&fit=crop&w=200&q=70`}
            alt={`${listing.name}, ${listing.conditionLabel.toLowerCase()}, listed on repick`}
            fill
            sizes="84px"
            className="object-cover"
          />
        </div>

        <div className="min-w-0 flex-1">
          <p className="truncate text-[13px] font-semibold tracking-[-0.01em] text-[#18181B]">{listing.name}</p>

          <dl className="mt-1.5 grid grid-cols-2 gap-x-2 gap-y-1">
            <div className="flex items-baseline gap-1">
              <dt className="text-[9px] font-semibold uppercase tracking-[0.08em] text-[#52525B]">Match</dt>
              <dd className="text-[12px] font-extrabold tabular-nums text-[#18181B]">{listing.matchPct}%</dd>
            </div>
            <div className="flex items-baseline gap-1">
              <dt className="flex items-center gap-0.5 text-[9px] font-semibold uppercase tracking-[0.08em] text-[#52525B]">
                <BadgeCheck className="h-2.5 w-2.5" aria-hidden="true" strokeWidth={2} style={{ color: ACCENT }} />
                Grade
              </dt>
              <dd className="text-[12px] font-extrabold text-[#18181B]">{listing.conditionLabel.split(" — ")[0]}</dd>
            </div>
            <div className="flex items-baseline gap-1">
              <dt className="flex items-center gap-0.5 text-[9px] font-semibold uppercase tracking-[0.08em] text-[#52525B]">
                <ShieldCheck className="h-2.5 w-2.5" aria-hidden="true" strokeWidth={2} style={{ color: ACCENT }} />
                Seller
              </dt>
              <dd className="text-[12px] font-extrabold text-[#18181B]">{listing.verified ? "Verified" : "Unverified"}</dd>
            </div>
            <div className="flex items-baseline gap-1">
              <dt className="flex items-center gap-0.5 text-[9px] font-semibold uppercase tracking-[0.08em] text-[#52525B]">
                <ArrowDownRight className="h-2.5 w-2.5" aria-hidden="true" strokeWidth={2} style={{ color: ACCENT }} />
                Price
              </dt>
              <dd className="flex items-baseline gap-1 tabular-nums">
                <span className="text-[10px] text-[#71717A] line-through">{formatUSD(listing.priceOriginal)}</span>
                <span className="text-[12px] font-extrabold text-[#18181B]">{formatUSD(listing.priceNow)}</span>
                <span className="text-[10px] font-semibold" style={{ color: ACCENT }}>
                  −{discount}%
                </span>
              </dd>
            </div>
          </dl>
        </div>
      </div>
    </article>
  );
}
