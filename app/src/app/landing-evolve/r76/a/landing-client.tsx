"use client";

import { useCallback, useState } from "react";
import { Hero } from "./hero";
import { ProductPreview } from "./product-preview";
import { ValueSection } from "./value-section";
import { SocialProof } from "./social-proof";
import { ClosingCta } from "./closing-cta";
import { initialAssignment, type Bucket } from "./data";

export function LandingClient() {
  const [assignment, setAssignment] = useState<Record<string, Bucket>>(() => initialAssignment());

  const moveItem = useCallback((id: string, bucket: Bucket) => {
    setAssignment((prev) => (prev[id] === bucket ? prev : { ...prev, [id]: bucket }));
  }, []);

  return (
    <div className="min-h-screen bg-[#0B0B0F] text-white">
      <a
        href="#main-content"
        className="sr-only focus-visible:not-sr-only focus-visible:fixed focus-visible:top-4 focus-visible:left-4 focus-visible:z-50 focus-visible:rounded-[4px] focus-visible:bg-[#6F4FE8] focus-visible:px-4 focus-visible:py-2 focus-visible:text-sm focus-visible:font-semibold focus-visible:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B0A4F2]"
      >
        Skip to main content
      </a>

      <header className="px-6 pt-8 sm:px-10 lg:px-16">
        <p className="font-[family-name:var(--font-display-grotesk)] text-lg font-bold tracking-[-0.02em] text-white">
          repick
        </p>
      </header>

      <main id="main-content">
        <Hero assignment={assignment} onMove={moveItem} />
        <ProductPreview />
        <ValueSection assignment={assignment} />
        <SocialProof />
        <ClosingCta assignment={assignment} />
      </main>

      <footer className="px-6 py-10 sm:px-10 lg:px-16">
        <p className="max-w-[23rem] text-xs leading-[1.6] text-[#A1A1AA]">
          This page simulates fund intake with six fixed listings instead of a live feed.
          Every match score, grade, verification state and discount above is written in
          ahead of time and only moves between the three bins you put it in.
        </p>
      </footer>
    </div>
  );
}
