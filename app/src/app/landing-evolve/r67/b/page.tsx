"use client";

import { useMemo, useState } from "react";
import Hero from "./_components/Hero";
import ValueSection from "./_components/ValueSection";
import SocialProof from "./_components/SocialProof";
import ClosingCta from "./_components/ClosingCta";
import { DEFAULT_SELECTED_IDS, MAX_COMPARE, PRODUCTS } from "./data";
import { bestValuePick } from "./lib/compare";

export default function Page() {
  const [selectedIds, setSelectedIds] = useState<string[]>(DEFAULT_SELECTED_IDS);

  const toggle = (id: string) => {
    setSelectedIds((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (prev.length >= MAX_COMPARE) return prev;
      return [...prev, id];
    });
  };

  const remove = (id: string) => {
    setSelectedIds((prev) => prev.filter((x) => x !== id));
  };

  // Lifted once, threaded as props — the hero's table and the closing CTA read the same
  // derived values instead of each recomputing their own copy.
  const selectedProducts = useMemo(
    () => PRODUCTS.filter((p) => selectedIds.includes(p.id)),
    [selectedIds],
  );
  const bestPick = useMemo(() => bestValuePick(selectedProducts), [selectedProducts]);

  return (
    <main className="min-h-screen bg-white">
      <Hero
        products={PRODUCTS}
        selectedIds={selectedIds}
        selectedProducts={selectedProducts}
        bestPick={bestPick}
        onToggle={toggle}
        onRemove={remove}
      />
      <ValueSection />
      <SocialProof />
      <ClosingCta selectedCount={selectedProducts.length} bestPick={bestPick} />

      <footer className="border-t border-zinc-200 bg-white">
        <div className="mx-auto flex max-w-[1180px] flex-wrap items-center justify-between gap-3 px-4 py-6 text-zinc-500 sm:px-6 lg:px-8">
          <p className="font-extrabold text-sm text-zinc-700">Reckon</p>
          <p className="font-normal text-xs text-zinc-500">
            A design-catalogue demo &mdash; fixed catalogue data, no live inventory.
          </p>
        </div>
      </footer>
    </main>
  );
}
