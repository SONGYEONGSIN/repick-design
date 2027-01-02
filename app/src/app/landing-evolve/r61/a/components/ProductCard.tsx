import Image from "next/image";
import { BadgeCheck, Gauge, Percent, Sparkles } from "lucide-react";
import { discountPercent, type Listing } from "../data/listings";

interface ProductCardProps {
  listing: Listing;
  /** compact = 80px horizontal thumbnail for the Hero (mobile fold budget); full = section 2 card. */
  variant?: "compact" | "full";
}

export default function ProductCard({ listing, variant = "full" }: ProductCardProps) {
  const pct = discountPercent(listing);
  const compact = variant === "compact";
  // Compact badge row is two chips per line at ~75px — the full grade string ("Grade A — Like
  // new") wraps awkwardly at that width, so the compact variant drops the sub-clause and keeps
  // just the grade code. The full card keeps the whole string.
  const gradeLabel = compact ? listing.grade.split("—")[0].trim() : listing.grade;

  const badges = (
    <ul className={compact ? "mt-2 grid grid-cols-2 gap-1" : "mt-3 flex flex-wrap gap-1.5"}>
      <li className="flex items-center gap-1 rounded-full border border-emerald-600 bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700">
        <Sparkles aria-hidden="true" className="h-3 w-3" />
        <span className="tabular-nums">{listing.matchPercent}%</span> match
      </li>
      <li className="flex items-center gap-1 rounded-full border border-zinc-200 bg-white px-2 py-0.5 text-[11px] font-semibold text-zinc-600">
        <Gauge aria-hidden="true" className="h-3 w-3" />
        {gradeLabel}
      </li>
      <li className="flex items-center gap-1 rounded-full border border-zinc-200 bg-white px-2 py-0.5 text-[11px] font-semibold text-zinc-600">
        <BadgeCheck aria-hidden="true" className="h-3 w-3" />
        {listing.verifiedLabel}
      </li>
      <li className="flex items-center gap-1 rounded-full border border-zinc-200 bg-white px-2 py-0.5 text-[11px] font-semibold text-zinc-600">
        <Percent aria-hidden="true" className="h-3 w-3" />
        <span className="tabular-nums">{pct}%</span> off
      </li>
    </ul>
  );

  if (compact) {
    return (
      <div className="rounded-xl border border-zinc-200 bg-white p-2.5">
        <div className="flex gap-2.5">
          <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-lg bg-zinc-100">
            <Image
              src={listing.image.src}
              alt={listing.image.alt}
              fill
              sizes="56px"
              className="object-cover"
            />
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-[12.5px] font-semibold text-zinc-900">{listing.name}</p>
            <p className="text-[12px] tabular-nums text-zinc-500">
              <span className="font-semibold text-zinc-900">${listing.price}</span>{" "}
              <span className="line-through">${listing.originalPrice}</span>
            </p>
          </div>
        </div>
        {badges}
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col rounded-2xl border border-zinc-200 bg-white p-4 transition-shadow hover:border-zinc-300 hover:shadow-md">
      <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl bg-zinc-100">
        <Image
          src={listing.image.src}
          alt={listing.image.alt}
          fill
          sizes="(min-width: 768px) 33vw, 100vw"
          className="object-cover"
        />
      </div>
      <div className="mt-3 flex items-start justify-between gap-2">
        <div>
          <p className="text-sm font-semibold text-zinc-900">{listing.name}</p>
          <p className="text-xs text-zinc-500">{listing.category}</p>
        </div>
        <p className="shrink-0 text-right text-sm tabular-nums">
          <span className="block font-extrabold text-zinc-900">${listing.price}</span>
          <span className="block text-xs text-zinc-500 line-through">${listing.originalPrice}</span>
        </p>
      </div>
      {badges}
      <p className="mt-3 text-xs leading-relaxed text-zinc-500">{listing.matchReason}</p>
    </div>
  );
}
