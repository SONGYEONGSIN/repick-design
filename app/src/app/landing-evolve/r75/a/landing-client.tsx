"use client";

import { useState } from "react";
import { Hero } from "./hero";
import { ProductPreview } from "./product-preview";
import { ValueSection } from "./value-section";
import { SocialProof } from "./social-proof";
import { ClosingCta } from "./closing-cta";
import { SAMPLE_ITEMS } from "./data";

export function LandingClient() {
  const [selectedId, setSelectedId] = useState<string>(SAMPLE_ITEMS[0].id);
  const selected = SAMPLE_ITEMS.find((item) => item.id === selectedId) ?? SAMPLE_ITEMS[0];

  return (
    <div className="min-h-screen bg-[#0B0B0F] text-white">
      <a
        href="#main-content"
        className="sr-only focus-visible:not-sr-only focus-visible:fixed focus-visible:top-4 focus-visible:left-4 focus-visible:z-50 focus-visible:rounded-[4px] focus-visible:bg-[#8B5CF6] focus-visible:px-4 focus-visible:py-2 focus-visible:text-sm focus-visible:font-semibold focus-visible:text-black focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A78BFA]"
      >
        Skip to main content
      </a>

      <header className="px-6 pt-8 sm:px-10 lg:px-16">
        <p className="font-[family-name:var(--font-display-grotesk)] text-lg font-extrabold tracking-[-0.02em] text-white">
          repick
        </p>
      </header>

      <main id="main-content">
        <Hero selected={selected} onSelect={setSelectedId} />
        <ProductPreview />
        <ValueSection />
        <SocialProof />
        <ClosingCta selected={selected} />
      </main>

      <footer className="px-6 py-10 sm:px-10 lg:px-16">
        <p className="max-w-[23rem] text-xs leading-[1.6] text-[#A1A1AA]">
          This page simulates the intake photo step with five fixed sample photos instead of a
          real upload. Every grade, deduction and payout above is pre-written per sample and swaps
          only when you pick a different one.
        </p>
      </footer>
    </div>
  );
}
