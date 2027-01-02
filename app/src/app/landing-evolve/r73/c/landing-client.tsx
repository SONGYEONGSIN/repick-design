"use client";

import { useState } from "react";
import { ClosingCta } from "./closing-cta";
import { DEFAULT_CHECKED, MAX_COMPARE, MIN_COMPARE } from "./data";
import { Hero } from "./hero";
import { ProductPreview } from "./product-preview";
import { SocialProof } from "./social-proof";
import { ValueSection } from "./value-section";

export function LandingClient() {
  const [checkedIds, setCheckedIds] = useState<string[]>(DEFAULT_CHECKED);

  function toggle(id: string) {
    setCheckedIds((prev) => {
      const isChecked = prev.includes(id);
      if (isChecked) {
        if (prev.length <= MIN_COMPARE) {
          return prev;
        }
        return prev.filter((existing) => existing !== id);
      }
      if (prev.length >= MAX_COMPARE) {
        return prev;
      }
      return [...prev, id];
    });
  }

  return (
    <main className="min-h-screen bg-[#0B0B0F]">
      {/* framer-motion writes its `initial` style straight into the HTML the server sends. A
          visitor with JavaScript off never gets the effect that plays the rest of the entrance,
          so without this override they would be stuck staring at an opacity:0 page forever. */}
      <noscript>
        <style>{`.fm-reveal{opacity:1!important;transform:none!important;}`}</style>
      </noscript>
      <Hero />
      <ProductPreview />
      <ValueSection checkedIds={checkedIds} onToggle={toggle} />
      <SocialProof />
      <ClosingCta checkedIds={checkedIds} />
    </main>
  );
}
