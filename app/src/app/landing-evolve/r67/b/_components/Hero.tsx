"use client";

import { Layers } from "lucide-react";
import ProductCard from "./ProductCard";
import CompareTable from "./CompareTable";
import type { Product } from "../data";
import { MAX_COMPARE } from "../data";
import { eyebrow } from "../lib/ui";

interface HeroProps {
  products: Product[];
  selectedIds: string[];
  selectedProducts: Product[];
  bestPick: Product | null;
  onToggle: (id: string) => void;
  onRemove: (id: string) => void;
}

const STEPS = [
  {
    n: "01",
    title: "Add what you're weighing",
    body: "Toggle two to four pieces into the tray — any mix, no matching categories required.",
  },
  {
    n: "02",
    title: "The row recalculates",
    body: "Match, grade, price and the drop from retail update the instant the set changes.",
  },
  {
    n: "03",
    title: "Drop what loses",
    body: "Remove a column and the comparison tightens around whatever's left.",
  },
];

export default function Hero({ products, selectedIds, selectedProducts, bestPick, onToggle, onRemove }: HeroProps) {
  const atMax = selectedIds.length >= MAX_COMPARE;

  return (
    <section aria-labelledby="hero-heading" className="border-b border-zinc-200 bg-white">
      <div className="mx-auto max-w-[1180px] px-4 pt-14 pb-16 sm:px-6 lg:px-8 lg:pt-20">
        <div className="grid grid-cols-12 gap-x-6 gap-y-10">
          <div className="col-span-12 lg:col-span-7">
            <p className={[eyebrow, "text-amber-700"].join(" ")}>Reckon &middot; resale, measured</p>
            <h1
              id="hero-heading"
              className="mt-4 font-[family-name:var(--font-display-mono)] text-[clamp(2.1rem,8vw,2.75rem)] font-extrabold leading-[1.08] tracking-[-0.02em] text-zinc-900 lg:text-[clamp(3.25rem,5vw,5.25rem)]"
            >
              A handful of secondhand finds, reduced to one honest row of numbers.
            </h1>
            <p className="mt-5 max-w-[31rem] font-normal text-base leading-[1.6] text-zinc-600">
              Tap a few pieces you&rsquo;re genuinely torn on below — a chair, a camera, a watch,
              whatever&rsquo;s actually in the running — and the row beneath fills in with the
              figures that decide it: match, grade, price, who&rsquo;s selling it. Pull one back
              out and the row closes around whatever&rsquo;s left, on the spot.
            </p>
          </div>

          <aside className="col-span-12 rounded-md border border-zinc-200 bg-zinc-50 p-5 lg:col-span-4 lg:col-start-9">
            <p className={[eyebrow, "text-zinc-600"].join(" ")}>How the row fills in</p>
            <ol className="mt-4 flex list-none flex-col gap-4">
              {STEPS.map((step) => (
                <li key={step.n} className="flex gap-3">
                  <span
                    aria-hidden
                    className="font-extrabold text-xs tabular-nums tracking-[0.12em] text-amber-700"
                  >
                    {step.n}
                  </span>
                  <div>
                    <p className="font-semibold text-[13px] leading-snug text-zinc-800">{step.title}</p>
                    <p className="mt-0.5 font-normal text-xs leading-relaxed text-zinc-600">{step.body}</p>
                  </div>
                </li>
              ))}
            </ol>
          </aside>
        </div>

        <div id="tray-grid" className="mt-14">
          <div className="flex flex-wrap items-baseline justify-between gap-3">
            <h2 className="font-extrabold text-xl text-zinc-900">Six pieces worth weighing</h2>
            <p className="inline-flex items-center gap-1.5 font-semibold text-xs text-zinc-500">
              <Layers aria-hidden className="h-3.5 w-3.5 text-amber-600" strokeWidth={2.25} />
              {selectedIds.length} of {MAX_COMPARE} in the tray
              {atMax && <span className="text-amber-700"> &middot; full</span>}
            </p>
          </div>
          <ul className="mt-5 grid list-none grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {products.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                selected={selectedIds.includes(product.id)}
                disabled={atMax && !selectedIds.includes(product.id)}
                onToggle={onToggle}
              />
            ))}
          </ul>
        </div>

        <div className="mt-12">
          <h2 className="font-extrabold text-xl text-zinc-900">The row, live</h2>
          <p className="mt-1.5 max-w-[34rem] font-normal text-sm leading-[1.6] text-zinc-500">
            Every figure below comes straight from the pieces you&rsquo;ve added — add or drop
            one and this recalculates immediately, nothing is pre-rendered for you.
          </p>
          <div className="mt-5">
            <CompareTable selected={selectedProducts} bestPick={bestPick} onRemove={onRemove} />
          </div>
        </div>
      </div>
    </section>
  );
}
