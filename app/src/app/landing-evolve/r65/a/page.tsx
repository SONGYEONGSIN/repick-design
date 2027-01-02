"use client";

import { useState } from "react";
import { Hero } from "./Hero";
import { ProductPreview } from "./ProductPreview";
import { ValueSection } from "./ValueSection";
import { SocialProof } from "./SocialProof";
import { ClosingCta } from "./ClosingCta";
import { DEFAULT_SELECTED, MIN_SELECTED, MAX_SELECTED } from "./data";

/**
 * repick — "Compare before you commit" landing page.
 *
 * Selection state (`selectedIds`) is lifted here and read by four sections — the hero's table,
 * the value section's three pillars, and the closing CTA — so every one of them is a live view
 * of the same comparison rather than a separate hardcoded figure. There is exactly one piece of
 * interactive state on this route; everything downstream is a pure function of it (see data.ts).
 */
export default function Page() {
  const [selectedIds, setSelectedIds] = useState<string[]>(DEFAULT_SELECTED);
  const [hint, setHint] = useState<string | null>(null);

  function toggle(id: string) {
    setSelectedIds((prev) => {
      const isSelected = prev.includes(id);
      if (isSelected) {
        if (prev.length <= MIN_SELECTED) {
          setHint(
            `Compare needs at least ${MIN_SELECTED} listings — add another before removing this one.`,
          );
          return prev;
        }
        setHint(null);
        return prev.filter((x) => x !== id);
      }
      if (prev.length >= MAX_SELECTED) {
        setHint(`You can compare up to ${MAX_SELECTED} at a time — remove one first.`);
        return prev;
      }
      setHint(null);
      return [...prev, id];
    });
  }

  return (
    <main id="top" className="bg-white">
      <Hero selectedIds={selectedIds} onToggle={toggle} hint={hint} />
      <ProductPreview />
      <ValueSection selectedIds={selectedIds} />
      <SocialProof />
      <ClosingCta selectedIds={selectedIds} />
      <footer className="border-t border-zinc-100 bg-white px-4 py-6 text-center sm:px-6">
        <p className="text-[12px] font-normal text-zinc-500">
          repick — resale, compared properly.
        </p>
      </footer>
    </main>
  );
}
