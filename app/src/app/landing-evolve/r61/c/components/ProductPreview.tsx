"use client";

import type { Persona } from "../copy";
import { PREVIEW_COPY, PRODUCTS } from "../copy";
import { ProductCard } from "./ProductCard";
import { Reveal } from "./Reveal";

export function ProductPreview({ persona }: { persona: Persona }) {
  const copy = PREVIEW_COPY[persona];

  return (
    <section className="bg-white px-4 py-16 sm:px-6 sm:py-24 lg:px-10 lg:py-28">
      <div className="mx-auto max-w-6xl">
        <Reveal>
          <p className="text-[11px] font-semibold tracking-[0.28em] text-amber-700">{copy.eyebrow}</p>
          <h2 className="mt-3 max-w-2xl text-2xl font-extrabold tracking-[-0.02em] text-zinc-900 sm:text-3xl lg:text-4xl">
            {copy.heading}
          </h2>
          <p className="mt-4 max-w-[500px] text-[15px] leading-[1.6] text-zinc-600 sm:text-base">{copy.body}</p>
        </Reveal>

        <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
          {PRODUCTS.map((product, i) => (
            <Reveal key={product.id} delay={i * 0.06}>
              <ProductCard product={product} persona={persona} variant="grid" />
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
