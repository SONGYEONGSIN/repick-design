import Image from "next/image";
import { BadgeCheck, ShieldCheck, Sparkles, TrendingDown } from "lucide-react";
import { COLOR } from "./theme";
import { discountPct, formatUSD, type RankedListing } from "./data";

function ProofBadge({
  icon: Icon,
  label,
  tone = "neutral",
}: {
  icon: typeof Sparkles;
  label: string;
  tone?: "neutral" | "accent";
}) {
  const isAccent = tone === "accent";
  return (
    <span
      className="inline-flex items-center gap-1 rounded-full px-2 py-1 text-[11px] font-semibold tabular-nums"
      style={{
        backgroundColor: isAccent ? COLOR.accentStrong : "transparent",
        border: `1px solid ${isAccent ? COLOR.accentStrong : COLOR.borderStrong}`,
        color: isAccent ? "#FFFFFF" : COLOR.fgSoft,
      }}
    >
      <Icon size={12} aria-hidden="true" style={{ color: isAccent ? "#FFFFFF" : COLOR.accentStrong }} />
      {label}
    </span>
  );
}

/**
 * The hero's product-proof card. All four required badges — match %, condition grade, verified
 * seller, discount % — render in a row BELOW the photo, never as overlays on top of it (so a
 * slow/broken image can never visually collide with badge text). The photo is a fixed 80px
 * square thumbnail, not a large aspect-ratio hero image, so this stays light on the hero's
 * vertical fold budget. `matchPct` and `priceAfter`/`priceBefore` arrive already computed by
 * `deriveRanking` (the one shared function) — this component only formats them.
 */
export function ProductCard({ listing }: { listing: RankedListing }) {
  const pct = discountPct(listing);
  return (
    <div
      className="flex min-w-0 items-start gap-3 rounded-xl p-3"
      style={{ backgroundColor: COLOR.bg, border: `1px solid ${COLOR.border}` }}
    >
      <div
        className="relative h-20 w-20 shrink-0 overflow-hidden rounded-lg"
        style={{ backgroundColor: COLOR.surfaceAlt, aspectRatio: "1 / 1" }}
      >
        <Image src={listing.image} alt={listing.imageAlt} fill sizes="80px" className="object-cover" />
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-1.5">
        <div className="flex min-w-0 items-baseline justify-between gap-2">
          <p className="truncate text-sm font-semibold" style={{ color: COLOR.ink }}>
            {listing.title}
          </p>
          <div className="flex shrink-0 items-baseline gap-1.5 tabular-nums">
            <span className="text-sm font-extrabold" style={{ color: COLOR.ink }}>
              {formatUSD(listing.priceAfter)}
            </span>
            <span className="text-xs line-through" style={{ color: COLOR.muted }}>
              {formatUSD(listing.priceBefore)}
            </span>
          </div>
        </div>
        <div className="flex min-w-0 flex-wrap items-center gap-1.5">
          <ProofBadge icon={Sparkles} label={`${listing.matchPct}% match`} />
          <ProofBadge icon={BadgeCheck} label={listing.grade} />
          <ProofBadge icon={ShieldCheck} label={listing.verifiedLabel} />
          <ProofBadge icon={TrendingDown} label={`-${pct}%`} tone="accent" />
        </div>
      </div>
    </div>
  );
}
