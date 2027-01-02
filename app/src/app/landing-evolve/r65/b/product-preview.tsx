"use client";

import { useId, useState } from "react";
import Image from "next/image";
import { BadgeCheck, ShieldCheck, Target } from "lucide-react";
import { PRODUCTS, type Product } from "./lib/products";
import { Reveal } from "./reveal";

const CATEGORIES = ["All", "Outerwear", "Audio", "Footwear", "Electronics"] as const;
type Category = (typeof CATEGORIES)[number];

function ProductCard({ product }: { product: Product }) {
  const discountPct = Math.round(
    ((product.originalPrice - product.discountedPrice) / product.originalPrice) * 100
  );

  return (
    <div className="flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-white/[0.02]">
      <div className="relative aspect-[4/3] w-full bg-zinc-800">
        <Image
          src={`https://images.unsplash.com/photo-${product.photoId}?auto=format&fit=crop&w=640&q=75`}
          alt={`${product.name}, listed on repick`}
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
          className="object-cover"
        />
      </div>

      {/* Badges live in their own row below the photo, never overlaid on it. */}
      <div className="flex flex-col gap-3 p-4">
        <h3 className="text-sm font-semibold leading-snug text-zinc-100">{product.name}</h3>

        <dl className="grid grid-cols-2 gap-x-2 gap-y-1.5 text-xs">
          <div className="flex items-center justify-between gap-1">
            <dt className="flex items-center gap-1 font-normal text-zinc-400">
              <Target className="h-3 w-3 text-[#6690ff]" aria-hidden="true" />
              Match
            </dt>
            <dd className="font-semibold tabular-nums text-zinc-100">{product.matchPercent}%</dd>
          </div>
          <div className="flex items-center justify-between gap-1">
            <dt className="flex items-center gap-1 font-normal text-zinc-400">
              <BadgeCheck className="h-3 w-3 text-zinc-500" aria-hidden="true" />
              Grade
            </dt>
            <dd className="font-semibold text-zinc-100">{product.grade}</dd>
          </div>
        </dl>

        <ul className="flex flex-col gap-1">
          {product.reasonTags.map((tag) => (
            <li key={tag} className="text-[11px] font-normal leading-snug text-zinc-400">
              · {tag}
            </li>
          ))}
        </ul>

        <div className="mt-auto flex items-center justify-between gap-2 border-t border-white/10 pt-3">
          <span className="inline-flex items-center gap-1 text-[11px] font-normal text-zinc-400">
            <ShieldCheck className="h-3.5 w-3.5 text-[#6690ff]" aria-hidden="true" />
            Seller verified
          </span>
          <span className="text-right">
            <span className="text-[11px] font-normal text-zinc-400 line-through">
              ${product.originalPrice}
            </span>{" "}
            <span className="text-sm font-semibold tabular-nums text-zinc-50">
              ${product.discountedPrice}
            </span>
            <span className="ml-1 text-[10px] font-normal tabular-nums text-[#6690ff]">
              −{discountPct}%
            </span>
          </span>
        </div>
      </div>
    </div>
  );
}

export function ProductPreview() {
  const [category, setCategory] = useState<Category>("All");
  const groupId = useId();
  const visible = category === "All" ? PRODUCTS : PRODUCTS.filter((p) => p.category === category);

  return (
    <section className="bg-[#0b0b0f] px-4 py-14 sm:px-8 sm:py-20 lg:px-14">
      <div className="mx-auto max-w-6xl">
        <Reveal>
          <div className="max-w-xl">
            <p className="text-[10px] font-semibold text-[#6690ff]" style={{ letterSpacing: "0.28em" }}>
              THE INSPECTION LINE
            </p>
            <h2
              className="mt-2 text-zinc-50"
              style={{ letterSpacing: "-0.02em", fontWeight: 800, fontSize: "clamp(1.5rem, 1rem + 2.2vw, 2.25rem)" }}
            >
              Three checks before a price exists.
            </h2>
            <p className="mt-2.5 font-normal leading-[1.6] text-zinc-400" style={{ maxWidth: "30rem", fontSize: "15px" }}>
              Every listing clears an AI match pass, a condition grade, and a human
              verification step before it reaches the dispatch plan above.
            </p>
          </div>
        </Reveal>

        <Reveal delay={0.05}>
          <div
            role="group"
            aria-label="Filter listings by category"
            className="mt-6 flex flex-wrap gap-2"
          >
            {CATEGORIES.map((cat) => {
              const active = cat === category;
              const inputId = `${groupId}-${cat}`;
              return (
                <button
                  key={cat}
                  id={inputId}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setCategory(cat)}
                  className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold focus-visible:[outline:2px_solid_#6690ff] focus-visible:[outline-offset:2px] ${
                    active
                      ? "border-[#3366ff] bg-[#3366ff] text-white"
                      : "border-white/10 bg-transparent text-zinc-400"
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </Reveal>

        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {visible.map((product, i) => (
            <Reveal key={product.id} delay={i * 0.04}>
              <ProductCard product={product} />
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
