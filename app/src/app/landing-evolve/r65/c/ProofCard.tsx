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
 * photo, never overlaid on it — a slow or failed remote image never collides with badge text,
 * because the image container reserves a fixed aspect ratio plus a background color regardless
 * of whether the photo ever decodes.
 */
export function ProofCard({ listing, isSharedMatch }: { listing: Listing | null; isSharedMatch: boolean }) {
  if (!listing) {
    return (
      <div className="flex h-full min-h-[220px] flex-col items-center justify-center rounded-2xl border border-dashed border-[#D4D4D8] bg-[#FAFAFA] p-6 text-center">
        <Info className="h-5 w-5 text-[#71717A]" aria-hidden="true" strokeWidth={2} />
        <p className="mt-2 text-[13px] font-semibold text-[#52525B]">Pick at least one tag in each group to see a match.</p>
      </div>
    );
  }

  const discount = discountPct(listing);

  return (
    <article className="flex h-full min-w-0 flex-col overflow-hidden rounded-2xl border border-[#E4E4E7] bg-white">
      <div className="flex items-center gap-1.5 border-b border-[#E4E4E7] bg-[#FFF1F2] px-4 py-1.5">
        <span className="text-[10px] font-semibold uppercase tracking-[0.16em]" style={{ color: ACCENT }}>
          {isSharedMatch ? "In the overlap — both of you" : "Matches your filters"}
        </span>
      </div>

      <div className="relative aspect-[16/10] w-full flex-none bg-[#F4F4F5]">
        <Image
          src={`https://images.unsplash.com/photo-${listing.photoId}?auto=format&fit=crop&w=640&q=70`}
          alt={`${listing.name}, ${listing.conditionLabel.toLowerCase()}, listed on repick`}
          fill
          sizes="(min-width: 1024px) 360px, (min-width: 640px) 50vw, 92vw"
          className="object-cover"
        />
      </div>

      <div className="flex flex-1 flex-col p-4">
        <p className="truncate text-[14px] font-semibold tracking-[-0.01em] text-[#18181B]">{listing.name}</p>

        <dl className="mt-3 grid grid-cols-2 gap-x-3 gap-y-2">
          <div className="flex flex-col gap-0.5">
            <dt className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[#52525B]">AI match</dt>
            <dd className="text-[14px] font-extrabold tabular-nums text-[#18181B]">{listing.matchPct}%</dd>
          </div>
          <div className="flex flex-col gap-0.5">
            <dt className="flex items-center gap-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#52525B]">
              <BadgeCheck className="h-3 w-3" aria-hidden="true" strokeWidth={2} style={{ color: ACCENT }} />
              Condition
            </dt>
            <dd className="text-[13px] font-semibold text-[#18181B]">{listing.conditionLabel.split(" — ")[0]}</dd>
          </div>
          <div className="flex flex-col gap-0.5">
            <dt className="flex items-center gap-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#52525B]">
              <ShieldCheck className="h-3 w-3" aria-hidden="true" strokeWidth={2} style={{ color: ACCENT }} />
              Seller
            </dt>
            <dd className="text-[13px] font-semibold text-[#18181B]">{listing.verified ? "Verified" : "Unverified"}</dd>
          </div>
          <div className="flex flex-col gap-0.5">
            <dt className="flex items-center gap-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#52525B]">
              <ArrowDownRight className="h-3 w-3" aria-hidden="true" strokeWidth={2} style={{ color: ACCENT }} />
              Price move
            </dt>
            <dd className="flex items-baseline gap-1.5 tabular-nums">
              <span className="text-[11px] text-[#71717A] line-through">{formatUSD(listing.priceOriginal)}</span>
              <span className="text-[13px] font-extrabold text-[#18181B]">{formatUSD(listing.priceNow)}</span>
              <span className="text-[11px] font-semibold" style={{ color: ACCENT }}>
                −{discount}%
              </span>
            </dd>
          </div>
        </dl>
      </div>
    </article>
  );
}
