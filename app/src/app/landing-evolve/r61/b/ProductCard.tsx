import Image from "next/image";
import { BadgeCheck, ShieldCheck, Sparkles, TrendingDown } from "lucide-react";
import { COLOR } from "./theme";
import { discountPct, formatUSD, type Product } from "./data";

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
      className="inline-flex items-center gap-1 rounded-full px-2 py-1 text-[11px] font-semibold"
      style={{
        backgroundColor: isAccent ? COLOR.accent : "transparent",
        border: `1px solid ${isAccent ? COLOR.accent : COLOR.borderStrong}`,
        color: isAccent ? "#FFFFFF" : COLOR.fgSoft,
        letterSpacing: "0.01em",
      }}
    >
      <Icon size={12} aria-hidden="true" style={{ color: isAccent ? "#FFFFFF" : COLOR.accentTint }} />
      {label}
    </span>
  );
}

function ProofRow({ product }: { product: Product }) {
  const pct = discountPct(product);
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      <ProofBadge icon={Sparkles} label={`${product.matchPct}% match`} />
      <ProofBadge icon={BadgeCheck} label={product.grade} />
      <ProofBadge icon={ShieldCheck} label={product.verifiedLabel} />
      <ProofBadge icon={TrendingDown} label={`-${pct}%`} tone="accent" />
    </div>
  );
}

/**
 * `compact`: fixed-size square thumbnail laid out HORIZONTALLY next to copy — stays light on
 * mobile vertical budget (hero-fold rule: a full-width stacked photo alone can push badges below
 * the fold; this never stacks a photo above the badges).
 * `rich`: a full-width, aspect-ratio-constrained photo above the copy — used only outside the
 * hero, where fold budget is not a constraint.
 */
export function ProductCard({
  product,
  variant = "compact",
}: {
  product: Product;
  variant?: "compact" | "rich";
}) {
  if (variant === "rich") {
    return (
      <div
        className="flex flex-col overflow-hidden rounded-2xl"
        style={{ backgroundColor: COLOR.surface, border: `1px solid ${COLOR.border}` }}
      >
        <div className="relative aspect-[4/3] w-full" style={{ backgroundColor: COLOR.surfaceAlt }}>
          <Image
            src={product.image}
            alt={product.imageAlt}
            fill
            sizes="(min-width: 1024px) 320px, 90vw"
            className="object-cover"
          />
        </div>
        <div className="flex flex-1 flex-col gap-3 p-5">
          <div>
            <h3 className="text-base font-semibold" style={{ color: COLOR.fg }}>
              {product.title}
            </h3>
            <p className="text-sm" style={{ color: COLOR.muted }}>
              {product.subtitle}
            </p>
          </div>
          <p className="text-xs leading-relaxed" style={{ color: COLOR.muted }}>
            {product.matchReason}
          </p>
          <ProofRow product={product} />
          <div className="mt-auto flex items-baseline gap-2 pt-2">
            <span className="text-lg font-extrabold" style={{ color: COLOR.fg }}>
              {formatUSD(product.priceAfter)}
            </span>
            <span className="text-sm line-through" style={{ color: COLOR.muted }}>
              {formatUSD(product.priceBefore)}
            </span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className="flex items-start gap-3 rounded-xl p-3"
      style={{ backgroundColor: COLOR.surface, border: `1px solid ${COLOR.border}` }}
    >
      <div
        className="relative h-20 w-20 shrink-0 overflow-hidden rounded-lg"
        style={{ backgroundColor: COLOR.surfaceAlt }}
      >
        <Image src={product.image} alt={product.imageAlt} fill sizes="80px" className="object-cover" />
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-1.5">
        <div className="flex items-baseline justify-between gap-2">
          {/* Not a heading: these compact proof cards sit inside the Hero, before this page's
              first h2 (Product Preview) — an h3 here would skip a heading level. */}
          <p className="truncate text-sm font-semibold" style={{ color: COLOR.fg }}>
            {product.title}
          </p>
          <div className="flex shrink-0 items-baseline gap-1.5">
            <span className="text-sm font-extrabold" style={{ color: COLOR.fg }}>
              {formatUSD(product.priceAfter)}
            </span>
            <span className="text-xs line-through" style={{ color: COLOR.muted }}>
              {formatUSD(product.priceBefore)}
            </span>
          </div>
        </div>
        <ProofRow product={product} />
      </div>
    </div>
  );
}
