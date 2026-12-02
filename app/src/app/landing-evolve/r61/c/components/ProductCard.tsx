"use client";

import { useId, useState } from "react";
import Image from "next/image";
import { ChevronDown, Sparkles, BadgeCheck, ShieldCheck, Tag } from "lucide-react";
import type { Persona, Product } from "../copy";
import { getBadges } from "../copy";

const BADGE_ICON = {
  match: Sparkles,
  grade: BadgeCheck,
  verify: ShieldCheck,
  discount: Tag,
} as const;

/**
 * Renders the required 4 badge types (AI-match reasoning, condition grade,
 * seller/buyer-pool verification, before/after discount) for one product.
 * The `variant` only changes layout — `compact` is the horizontal,
 * fixed-thumbnail form used inside Hero so it never eats the mobile badge
 * budget; `grid` is the fuller vertical card used in the Product Preview
 * section below the fold, where image size is not fold-constrained.
 */
export function ProductCard({
  product,
  persona,
  variant = "grid",
}: {
  product: Product;
  persona: Persona;
  variant?: "compact" | "grid";
}) {
  const badges = getBadges(persona, product);
  const [open, setOpen] = useState(false);
  const panelId = useId();

  const badgeRow = (
    <ul className="mt-2 grid grid-cols-2 gap-1.5">
      {badges.map((b) => {
        const Icon = BADGE_ICON[b.key];
        return (
          <li
            key={b.key}
            className="flex min-w-0 items-center gap-1 rounded-md bg-zinc-100 px-1.5 py-1 text-[11px] leading-tight text-zinc-700"
          >
            <Icon aria-hidden="true" className="h-3 w-3 shrink-0 text-amber-700" />
            <span className="truncate">{b.label}</span>
          </li>
        );
      })}
    </ul>
  );

  if (variant === "compact") {
    return (
      <div className="flex gap-2.5 rounded-xl border border-zinc-200 bg-white p-2.5">
        <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-lg bg-zinc-100">
          <Image
            src={product.image.src}
            alt={product.image.alt}
            fill
            sizes="80px"
            className="object-cover"
          />
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold text-zinc-900">{product.title}</p>
          <p className="text-sm text-zinc-600">
            <span className="font-semibold text-zinc-900">${product.priceAfter}</span>{" "}
            <span className="text-zinc-400 line-through">${product.priceBefore}</span>
          </p>
          {badgeRow}
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col overflow-hidden rounded-2xl border border-zinc-200 bg-white">
      <div className="relative aspect-[4/3] w-full bg-zinc-100">
        <Image
          src={product.image.src}
          alt={product.image.alt}
          fill
          sizes="(min-width: 1024px) 25vw, 50vw"
          className="object-cover"
        />
      </div>
      <div className="flex flex-1 flex-col p-4">
        <p className="text-base font-semibold text-zinc-900">{product.title}</p>
        <p className="mt-0.5 text-sm text-zinc-600">
          <span className="font-semibold text-zinc-900">${product.priceAfter}</span>{" "}
          <span className="text-zinc-400 line-through">${product.priceBefore}</span>
        </p>
        <div className="mt-3">{badgeRow}</div>

        <button
          type="button"
          aria-expanded={open}
          aria-controls={panelId}
          onClick={() => setOpen((v) => !v)}
          className="mt-3 flex items-center gap-1 self-start rounded-md text-[12px] font-semibold tracking-[0.02em] text-amber-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-700"
        >
          Why this match?
          <ChevronDown
            aria-hidden="true"
            className={`h-3.5 w-3.5 transition-transform duration-200 ${open ? "rotate-180" : ""}`}
          />
        </button>
        {open && (
          <p id={panelId} className="mt-2 text-[13px] leading-relaxed text-zinc-600">
            {product.reason}
          </p>
        )}
      </div>
    </div>
  );
}
