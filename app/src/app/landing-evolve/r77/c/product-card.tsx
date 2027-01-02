import { Armchair, Gem, Laptop, ShieldCheck, Shirt, Sparkles } from "lucide-react";
import type { ProductItem } from "./data";
import { formatUsd } from "./data";
import { ACCENT_SMALL, MUTED_TEXT, ON_ACCENT_TEXT_SMALL } from "./tokens";

interface ProductCardProps {
  item: ProductItem;
  /** Shown as a small eyebrow above the name — lets the quiz result and the showcase grid label
   *  the same card type differently ("Your match" vs. the plain category). */
  eyebrow?: string;
}

// Generative placeholder art, fixed and deterministic per category — NOT a randomized photo
// service (no picsum/unsplash-seed lookups, which can surface uncontrolled subject matter on a
// CRM/resale-themed page). Each of the catalog's 4 categories gets one flat-color tile and one
// fixed lucide icon; same category always renders the same art, nothing is randomized.
const CATEGORY_ART: Record<string, { icon: typeof Shirt; bg: string; fg: string }> = {
  Clothing: { icon: Shirt, bg: "#E7F3EE", fg: "#047857" },
  Electronics: { icon: Laptop, bg: "#EAF1F7", fg: "#0F5FA6" },
  Home: { icon: Armchair, bg: "#F6EFE7", fg: "#9A5B1E" },
  Collectibles: { icon: Gem, bg: "#F3EEF7", fg: "#7B3FA0" },
};

/** Fixed, deterministic placeholder tile used in place of a randomized photo host. */
export function CategoryArt({
  category,
  name,
  className,
  iconClassName,
}: {
  category: string;
  name: string;
  className?: string;
  iconClassName?: string;
}) {
  const art = CATEGORY_ART[category] ?? CATEGORY_ART.Clothing;
  const Icon = art.icon;
  return (
    <div
      role="img"
      aria-label={`${name}, a ${category.toLowerCase()} listing on repick`}
      className={`flex items-center justify-center ${className ?? ""}`}
      style={{ backgroundColor: art.bg }}
    >
      <Icon aria-hidden="true" style={{ color: art.fg }} className={iconClassName ?? "h-10 w-10"} strokeWidth={1.5} />
    </div>
  );
}

// Rich item card used in BOTH the quiz's personalized result and the secondary showcase grid
// further down the page (same component, two call sites) — per the brief's beat #2.
//
// Badge-placement rule: every badge (match %, condition grade, verified, discount) sits in its
// own row BELOW the photo frame, never absolute-positioned over the image — a failed/slow image
// load falls back to free-flowing alt text, and an overlaid badge would collide with and bury it.
// The image container also reserves a fixed aspect ratio with a background color so a failed or
// slow load never collapses the card's layout.
export function ProductCard({ item, eyebrow }: ProductCardProps) {
  return (
    <div className="flex h-full flex-col rounded-2xl border border-zinc-200 bg-white">
      <div className="relative aspect-[4/3] w-full overflow-hidden rounded-t-2xl bg-zinc-100">
        <CategoryArt category={item.category} name={item.name} className="absolute inset-0 h-full w-full" iconClassName="h-14 w-14" />
      </div>

      <div className="flex flex-1 flex-col gap-3 p-4">
        <div>
          <p className={`text-[11px] font-semibold uppercase tracking-[0.16em] ${MUTED_TEXT}`}>
            {eyebrow ?? item.category}
          </p>
          <h3 className="mt-1 text-[16px] font-extrabold leading-snug text-[#14120F]">{item.name}</h3>
        </div>

        {/* Badge row 1: match % (accent fill — the one high-visibility accent use per card),
            condition grade, verified seller — all in a separate row below the frame. */}
        <div className="flex flex-wrap items-center gap-1.5">
          <span
            className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold"
            style={{ backgroundColor: ACCENT_SMALL, color: ON_ACCENT_TEXT_SMALL }}
          >
            {item.matchPct}% match
          </span>
          <span className="inline-flex items-center rounded-full border border-zinc-200 px-2 py-0.5 text-[11px] font-semibold text-zinc-700">
            Grade {item.grade}
          </span>
          {item.verified && (
            <span className="inline-flex items-center gap-1 rounded-full border border-zinc-200 px-2 py-0.5 text-[11px] font-semibold text-zinc-700">
              <ShieldCheck className="h-3 w-3" aria-hidden="true" style={{ color: ACCENT_SMALL }} />
              Verified seller
            </span>
          )}
          <span className="inline-flex items-center rounded-full border border-zinc-200 px-2 py-0.5 text-[11px] font-semibold text-zinc-700">
            {item.discountPct}% off retail
          </span>
        </div>

        {/* Before / after price pairing, required alongside the discount badge above. */}
        <div className="flex items-baseline gap-2">
          <span className="text-[18px] font-extrabold text-[#14120F]">{formatUsd(item.price)}</span>
          <span className={`text-[13px] font-normal line-through ${MUTED_TEXT}`}>
            {formatUsd(item.originalPrice)}
          </span>
        </div>

        {/* AI match-reasoning tags — the conversion argument ("why AI picked this"), kept as
            short neutral tags here; the fuller one-line reasoning sits once above the card pair
            in the quiz result and showcase intro, not repeated per-card. */}
        <ul className="mt-auto flex flex-col gap-1 border-t border-zinc-100 pt-2.5">
          {item.matchTags.map((tag) => (
            <li key={tag} className="flex items-center gap-1.5 text-[12px] font-normal text-zinc-500">
              <Sparkles className="h-3 w-3 shrink-0" aria-hidden="true" style={{ color: ACCENT_SMALL }} />
              {tag}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
