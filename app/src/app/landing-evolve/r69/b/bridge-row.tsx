"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import { ShieldCheck, Sparkles } from "lucide-react";
import type { Product } from "./data";
import { MAX_NEW_PRICE } from "./data";
import { AnimatedNumber } from "./animated-number";
import { formatUSD } from "./format";

interface BridgeRowProps {
  product: Product;
  isResale: boolean;
}

// The per-item diff visualization the toggle drives: a track scaled to this item's new price, and
// an overlaid fill that animates between the new-price width and the resale-price width. The
// shrunken gap IS the bridge — when resale is active it is labelled with the dollar amount it just
// gave back, live, not frozen copy.
export function BridgeRow({ product, isResale }: BridgeRowProps) {
  const currentPrice = isResale ? product.resalePrice : product.newPrice;
  const trackPct = (product.newPrice / MAX_NEW_PRICE) * 100;
  const fillPct = (currentPrice / MAX_NEW_PRICE) * 100;
  const savedAmount = product.newPrice - product.resalePrice;

  return (
    <li className="min-w-0 rounded-2xl border border-zinc-200 bg-white p-3 transition-shadow duration-200 hover:shadow-[0_10px_28px_-16px_rgba(12,124,114,0.45)] sm:p-4">
      <div className="flex min-w-0 items-center gap-3">
        <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-[#F3F6F5]">
          <Image
            src={`https://images.unsplash.com/photo-${product.photoId}?auto=format&fit=crop&w=160&q=75`}
            alt={product.alt}
            fill
            sizes="64px"
            className="object-cover"
          />
        </div>

        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-extrabold text-[#0E1412]">
            {product.brand} {product.name}
          </p>
          <div className="mt-1 flex flex-wrap items-center gap-1.5">
            <span className="inline-flex items-center gap-1 rounded-full border border-[#0C7C72]/35 px-1.5 py-[3px] text-[10px] font-semibold leading-none text-[#0C7C72]">
              <Sparkles className="h-2.5 w-2.5 shrink-0" aria-hidden="true" />
              Grade {product.grade}
            </span>
            <span className="inline-flex items-center gap-1 rounded-full border border-zinc-200 px-1.5 py-[3px] text-[10px] font-semibold leading-none text-zinc-600">
              <ShieldCheck className="h-2.5 w-2.5 shrink-0" aria-hidden="true" />
              Verified
            </span>
          </div>
        </div>

        <div className="shrink-0 text-right">
          <AnimatedNumber
            value={currentPrice}
            format={formatUSD}
            className="block text-base font-extrabold tabular-nums text-[#0E1412]"
          />
          <span className="block text-[10px] font-normal text-zinc-600">
            {isResale ? "verified resale" : "MSRP"}
          </span>
        </div>
      </div>

      <div className="mt-3">
        <div className="relative h-2.5 w-full overflow-hidden rounded-full bg-zinc-100">
          <div
            className="absolute inset-y-0 left-0 rounded-full bg-zinc-200"
            style={{ width: `${trackPct}%` }}
            aria-hidden="true"
          />
          <motion.div
            className="absolute inset-y-0 left-0 rounded-full bg-[#0C7C72]"
            animate={{ width: `${fillPct}%` }}
            transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
            aria-hidden="true"
          />
        </div>
        <div className="mt-1 flex items-center justify-between text-[11px] tabular-nums text-zinc-600">
          <span>New {formatUSD(product.newPrice)}</span>
          {isResale ? (
            <span className="font-semibold text-[#0C7C72]">
              −{formatUSD(savedAmount)} back today
            </span>
          ) : (
            <span>Resale {formatUSD(product.resalePrice)}</span>
          )}
        </div>
      </div>

      <p className="mt-1.5 text-[11px] font-normal text-zinc-600">
        Based on {product.salesCount} verified resales this month.
      </p>
    </li>
  );
}
