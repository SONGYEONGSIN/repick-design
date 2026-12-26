"use client";

import { useMemo, useState } from "react";
import { Hero } from "./Hero";
import { FloorExplainer } from "./FloorExplainer";
import { ClosingCta } from "./ClosingCta";
import { SELLERS, DEFAULT_THRESHOLD } from "./data";

export function LandingClient() {
  const [threshold, setThreshold] = useState(DEFAULT_THRESHOLD);

  // Single source for the qualifying count: the hero badge and the closing CTA both read
  // this same value, so neither can drift from the other.
  const qualifying = useMemo(
    () => SELLERS.filter((s) => s.trust >= threshold).length,
    [threshold]
  );

  return (
    <div id="top" className="flex min-h-screen flex-col bg-[#0B0B0F] text-white">
      <header className="border-b border-zinc-800">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between px-6 py-4">
          <span
            className="font-extrabold text-white"
            style={{ fontFamily: "var(--font-display-grotesk)", fontSize: "1.1rem", letterSpacing: "-0.01em" }}
          >
            Floorline
          </span>
          <a
            href="#closing-cta"
            className="rounded-full border border-zinc-700 px-4 py-1.5 text-sm font-semibold text-zinc-300 transition-colors hover:border-zinc-500 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#FBBF24]"
          >
            Request access
          </a>
        </div>
      </header>

      <main className="flex-1">
        <Hero
          sellers={SELLERS}
          threshold={threshold}
          onThresholdChange={setThreshold}
          qualifying={qualifying}
          total={SELLERS.length}
        />
        <FloorExplainer />
        <ClosingCta threshold={threshold} qualifying={qualifying} total={SELLERS.length} />
      </main>

      <footer className="border-t border-zinc-800">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-2 px-6 py-8 text-xs font-normal text-zinc-400 sm:flex-row sm:items-center sm:justify-between">
          <span>&copy; 2026 Floorline. Every trust score is self-reported by the seller and re-verified quarterly.</span>
          <span>Minimum trust score, not a weighted blend.</span>
        </div>
      </footer>
    </div>
  );
}
