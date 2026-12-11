"use client";

import { useState } from "react";
import { Hero } from "./Hero";
import { ProductPreview } from "./ProductPreview";
import { ValueSection } from "./ValueSection";
import { SocialProof } from "./SocialProof";
import { ClosingCta } from "./ClosingCta";
import { DEFAULT_REQUIRED, type CheckId } from "./data";

/**
 * repick — "Ledger" landing page.
 *
 * Required-checks state (`required`) is lifted here and read by four sections — the hero's
 * checklist+receipt+ranked list, the preview cards' per-item checklist, the value section's
 * three pillars, and the closing CTA — so every one of them is a live view of the same bar
 * rather than a separate hardcoded figure. There is exactly one piece of interactive state
 * driving coverage on this route; everything downstream is a pure function of it (see data.ts).
 */
export default function Page() {
  const [required, setRequired] = useState<CheckId[]>(DEFAULT_REQUIRED);

  function toggle(id: CheckId) {
    setRequired((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  }

  return (
    <main id="top" className="bg-white">
      <Hero required={required} onToggle={toggle} />
      <ProductPreview required={required} />
      <ValueSection required={required} />
      <SocialProof />
      <ClosingCta required={required} />
      <footer className="border-t border-zinc-100 bg-white px-4 py-6 text-center sm:px-6">
        <p className="text-[12px] font-normal text-zinc-500">
          repick — resale, verified to your bar.
        </p>
      </footer>
    </main>
  );
}
