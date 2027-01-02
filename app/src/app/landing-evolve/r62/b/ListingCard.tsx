import { BadgeCheck, Percent, ShieldCheck, Sparkles } from "lucide-react";
import Image from "next/image";
import { discountPercent } from "./model";
import { photoUrl, type Listing } from "./listings";
import { ACCENT_TEXT, BORDER, FG, MUTED, SURFACE } from "./tokens";

interface ListingCardProps {
  listing: Listing;
  /** Compact: small fixed-size thumbnail beside the title, used inside the Hero's preview strip. */
  compact?: boolean;
}

/**
 * Full product-proof: AI match percent, condition grade, a verified-seller badge, and the
 * before/after discount — all four live as a `dl` of sibling `dt`/`dd` pairs placed BELOW the
 * photo, never as an absolute overlay on top of it. The photo itself is a small fixed-size
 * thumbnail in `compact` mode (64px square, well under the "avoid tall 4/3 blocks" guidance), so
 * the card stays cheap on vertical budget inside the Hero fold.
 */
export function ListingCard({ listing, compact = false }: ListingCardProps) {
  const discount = discountPercent(listing);

  if (compact) {
    return (
      <div className="min-w-0 rounded-xl p-2.5" style={{ border: `1px solid ${BORDER}`, backgroundColor: SURFACE }}>
        <div className="flex items-start gap-2.5">
          <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-lg" style={{ backgroundColor: "#F4F4F5", aspectRatio: "1 / 1" }}>
            <Image
              src={photoUrl(listing.category, 128)}
              alt={`${listing.name}, verified refurbished, ${listing.conditionGrade.toLowerCase()}`}
              fill
              sizes="64px"
              className="object-cover"
            />
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-[13px] font-semibold tracking-[-0.02em]" style={{ color: FG }}>
              {listing.name}
            </p>
            <p className="mt-0.5 flex items-baseline gap-1.5 tabular-nums">
              <span className="text-[14px] font-extrabold" style={{ color: FG }}>
                ${listing.price.toLocaleString("en-US")}
              </span>
              <span className="text-[11px] font-normal line-through" style={{ color: MUTED }}>
                ${listing.listPrice.toLocaleString("en-US")}
              </span>
            </p>
          </div>
        </div>

        <dl className="mt-2 grid grid-cols-2 gap-x-2 gap-y-1.5">
          <div className="min-w-0">
            <dt className="flex items-center gap-1 text-[9.5px] font-semibold uppercase tracking-[0.12em]" style={{ color: MUTED }}>
              <Sparkles className="h-3 w-3 shrink-0" aria-hidden="true" style={{ color: ACCENT_TEXT }} />
              Match
            </dt>
            <dd className="mt-0.5 text-[12px] font-semibold tabular-nums" style={{ color: FG }}>
              {listing.matchPercent}%
            </dd>
          </div>
          <div className="min-w-0">
            <dt className="flex items-center gap-1 text-[9.5px] font-semibold uppercase tracking-[0.12em]" style={{ color: MUTED }}>
              <ShieldCheck className="h-3 w-3 shrink-0" aria-hidden="true" style={{ color: ACCENT_TEXT }} />
              Condition
            </dt>
            <dd className="mt-0.5 text-[12px] font-semibold" style={{ color: FG }}>
              {listing.conditionGrade}
            </dd>
          </div>
          <div className="min-w-0">
            <dt className="flex items-center gap-1 text-[9.5px] font-semibold uppercase tracking-[0.12em]" style={{ color: MUTED }}>
              <BadgeCheck className="h-3 w-3 shrink-0" aria-hidden="true" style={{ color: ACCENT_TEXT }} />
              Seller
            </dt>
            <dd className="mt-0.5 text-[12px] font-semibold" style={{ color: FG }}>
              Verified
            </dd>
          </div>
          <div className="min-w-0">
            <dt className="flex items-center gap-1 text-[9.5px] font-semibold uppercase tracking-[0.12em]" style={{ color: MUTED }}>
              <Percent className="h-3 w-3 shrink-0" aria-hidden="true" style={{ color: ACCENT_TEXT }} />
              Discount
            </dt>
            <dd className="mt-0.5 text-[12px] font-semibold tabular-nums" style={{ color: FG }}>
              {discount}% off
            </dd>
          </div>
        </dl>
      </div>
    );
  }

  return (
    <div className="flex h-full min-w-0 flex-col overflow-hidden rounded-2xl" style={{ border: `1px solid ${BORDER}`, backgroundColor: SURFACE }}>
      <div className="relative w-full" style={{ aspectRatio: "4 / 3", backgroundColor: "#F4F4F5" }}>
        <Image
          src={photoUrl(listing.category, 640)}
          alt={`${listing.name}, verified refurbished, ${listing.conditionGrade.toLowerCase()}`}
          fill
          sizes="(min-width: 1024px) 320px, 90vw"
          className="object-cover"
        />
      </div>

      <div className="flex flex-1 flex-col p-4">
        <h3 className="text-[16px] font-semibold tracking-[-0.02em]" style={{ color: FG }}>
          {listing.name}
        </h3>
        <p className="mt-0.5 flex items-baseline gap-2 tabular-nums">
          <span className="text-[19px] font-extrabold" style={{ color: FG }}>
            ${listing.price.toLocaleString("en-US")}
          </span>
          <span className="text-[13px] font-normal line-through" style={{ color: MUTED }}>
            ${listing.listPrice.toLocaleString("en-US")}
          </span>
        </p>

        <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-3 border-t pt-3" style={{ borderColor: BORDER }}>
          <div className="min-w-0">
            <dt className="flex items-center gap-1.5 text-[10.5px] font-semibold uppercase tracking-[0.12em]" style={{ color: MUTED }}>
              <Sparkles className="h-3.5 w-3.5 shrink-0" aria-hidden="true" style={{ color: ACCENT_TEXT }} />
              AI match
            </dt>
            <dd className="mt-1 text-[14px] font-semibold tabular-nums" style={{ color: FG }}>
              {listing.matchPercent}%
            </dd>
          </div>
          <div className="min-w-0">
            <dt className="flex items-center gap-1.5 text-[10.5px] font-semibold uppercase tracking-[0.12em]" style={{ color: MUTED }}>
              <ShieldCheck className="h-3.5 w-3.5 shrink-0" aria-hidden="true" style={{ color: ACCENT_TEXT }} />
              Condition
            </dt>
            <dd className="mt-1 text-[14px] font-semibold" style={{ color: FG }}>
              {listing.conditionGrade}
            </dd>
          </div>
          <div className="min-w-0">
            <dt className="flex items-center gap-1.5 text-[10.5px] font-semibold uppercase tracking-[0.12em]" style={{ color: MUTED }}>
              <BadgeCheck className="h-3.5 w-3.5 shrink-0" aria-hidden="true" style={{ color: ACCENT_TEXT }} />
              Seller
            </dt>
            <dd className="mt-1 text-[14px] font-semibold" style={{ color: FG }}>
              Verified
            </dd>
          </div>
          <div className="min-w-0">
            <dt className="flex items-center gap-1.5 text-[10.5px] font-semibold uppercase tracking-[0.12em]" style={{ color: MUTED }}>
              <Percent className="h-3.5 w-3.5 shrink-0" aria-hidden="true" style={{ color: ACCENT_TEXT }} />
              Savings
            </dt>
            <dd className="mt-1 text-[14px] font-semibold tabular-nums" style={{ color: FG }}>
              {discount}% off
            </dd>
          </div>
        </dl>
      </div>
    </div>
  );
}
