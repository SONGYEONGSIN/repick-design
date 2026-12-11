"use client";

import { useState } from "react";
import { Hero } from "./Hero";
import { ProductPreview } from "./ProductPreview";
import { ValueSection } from "./ValueSection";
import { SocialProof } from "./SocialProof";
import { ClosingCta } from "./ClosingCta";
import { DEFAULT_CATEGORY, type RiskCategory } from "./data";

/**
 * repick — "Grid" landing page.
 *
 * Selected-category state (`category`) is lifted here and read by four sections — the hero's
 * tab selector+drill panel, the preview cards' highlight border, the value section's three
 * pillars, and the closing CTA — so every one of them is a live view of the same selection
 * rather than a separate hardcoded figure. There is exactly one piece of interactive state on
 * this route; everything downstream is a pure lookup over it (see data.ts).
 */
export default function Page() {
  const [category, setCategory] = useState<RiskCategory>(DEFAULT_CATEGORY);

  return (
    <main id="top" className="bg-white">
      <Hero category={category} onSelect={setCategory} />
      <ProductPreview category={category} />
      <ValueSection category={category} />
      <SocialProof />
      <ClosingCta category={category} />
      <footer className="border-t border-zinc-100 bg-white px-4 py-6 text-center sm:px-6">
        <p className="text-[12px] font-normal text-zinc-500">
          repick — resale, inspected by category.
        </p>
      </footer>
    </main>
  );
}
