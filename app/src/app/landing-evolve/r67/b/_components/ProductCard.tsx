"use client";

import Image from "next/image";
import { motion, useReducedMotion } from "framer-motion";
import { Check, ShieldCheck } from "lucide-react";
import type { Product } from "../data";
import { discountPercent, formatUSD } from "../lib/compare";

interface ProductCardProps {
  product: Product;
  selected: boolean;
  disabled: boolean;
  onToggle: (id: string) => void;
}

export default function ProductCard({ product, selected, disabled, onToggle }: ProductCardProps) {
  const drop = discountPercent(product);
  const prefersReducedMotion = useReducedMotion();

  return (
    <motion.li
      className={[
        "group relative flex flex-col overflow-hidden rounded-md border bg-white",
        selected ? "border-amber-600" : "border-zinc-200",
      ].join(" ")}
      initial={false}
      whileHover={prefersReducedMotion ? undefined : { y: -3 }}
      transition={{ type: "spring", stiffness: 340, damping: 26 }}
      style={{ willChange: "transform" }}
    >
      {/* Fixed-aspect image container: background reserved before the photo loads, no shift. */}
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-zinc-100">
        <motion.div
          className="absolute inset-0"
          whileHover={prefersReducedMotion ? undefined : { scale: 1.04 }}
          transition={{ duration: 0.4, ease: "easeOut" }}
        >
          <Image
            src={`https://images.unsplash.com/photo-${product.photoId}?auto=format&fit=crop&w=640&q=70`}
            alt={product.photoAlt}
            fill
            sizes="(min-width: 1024px) 280px, 45vw"
            className="object-cover"
          />
        </motion.div>
      </div>

      {/* Badge row — deliberately below the photo, never an absolute overlay on it. */}
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 border-b border-zinc-100 px-3 py-2 text-[11px] font-semibold text-zinc-600">
        <span className="inline-flex items-center gap-1 text-zinc-700">
          <span aria-hidden className="inline-block h-1.5 w-1.5 rounded-full bg-amber-600" />
          Grade {product.conditionGrade}
        </span>
        <span className="inline-flex items-center gap-1">
          <ShieldCheck aria-hidden className="h-3 w-3 text-zinc-500" strokeWidth={2.25} />
          {product.sellerTier}
        </span>
        <span className="inline-flex items-center gap-1 text-amber-700">
          {drop}% off retail
        </span>
      </div>

      <div className="flex flex-1 flex-col gap-3 px-3 pb-3 pt-2.5">
        <div>
          <p className="font-extrabold text-[15px] leading-snug text-zinc-900">{product.name}</p>
          <p className="font-normal text-xs leading-snug text-zinc-500">{product.subtitle}</p>
        </div>

        <ul className="flex list-none flex-wrap gap-1.5">
          {product.matchTags.slice(0, 2).map((tag) => (
            <li
              key={tag}
              className="rounded-sm bg-amber-50 px-1.5 py-0.5 font-semibold text-[10px] uppercase tracking-[0.16em] text-amber-700"
            >
              {tag}
            </li>
          ))}
        </ul>

        <div className="mt-auto flex items-baseline justify-between gap-2">
          <p className="font-extrabold text-lg tabular-nums tracking-[0.12em] text-zinc-900">
            {formatUSD(product.price)}
            <span className="ml-1.5 font-normal text-xs tracking-normal text-zinc-500 line-through">
              {formatUSD(product.retailPrice)}
            </span>
          </p>
          <p className="font-semibold text-xs tabular-nums tracking-[0.12em] text-zinc-600">{product.matchPercent}% match</p>
        </div>

        <label
          className={[
            "mt-1 flex items-center justify-center gap-2 rounded-sm border px-3 py-2 transition-colors",
            selected
              ? "border-amber-600 bg-amber-50 text-amber-800"
              : disabled
                ? "cursor-not-allowed border-zinc-200 bg-zinc-50 text-zinc-600"
                : "cursor-pointer border-zinc-300 text-zinc-700 hover:border-amber-600 hover:text-amber-700",
          ].join(" ")}
        >
          {/* The real control is this checkbox — visually hidden but focusable, so the custom
              box below reads focus from it via the `peer` relationship rather than faking a
              focus-visible state that native :focus-visible can't apply to an ancestor label. */}
          <input
            type="checkbox"
            className="peer sr-only"
            checked={selected}
            disabled={disabled}
            onChange={() => onToggle(product.id)}
          />
          <span
            aria-hidden
            className={[
              "flex h-4 w-4 shrink-0 items-center justify-center rounded-[3px] border outline-none",
              "peer-focus-visible:ring-2 peer-focus-visible:ring-amber-600 peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-white",
              selected ? "border-amber-600 bg-amber-600" : "border-zinc-400 bg-white",
            ].join(" ")}
          >
            {selected && <Check className="h-3 w-3 text-white" strokeWidth={3} />}
          </span>
          <span className="font-semibold text-xs">
            {selected ? "In the tray" : disabled ? "Tray is full (4)" : "Add to compare"}
          </span>
        </label>
      </div>
    </motion.li>
  );
}
