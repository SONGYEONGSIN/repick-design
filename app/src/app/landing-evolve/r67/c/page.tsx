"use client";

import { useCallback, useMemo, useState } from "react";
import { DEFAULT_MONTH_INDEX, PRICE_HISTORY } from "./data";
import { getMonthDerived } from "./lib/priceHistory";
import Hero from "./_components/Hero";
import ValueSection from "./_components/ValueSection";
import SocialProof from "./_components/SocialProof";
import ClosingCTA from "./_components/ClosingCTA";

export default function Page() {
  const [monthIndex, setMonthIndex] = useState(DEFAULT_MONTH_INDEX);

  // Computed once, here, and threaded down as a prop to every section that
  // needs it — Hero and the closing CTA read the same derived value, so the
  // chart marker, the stat readout, the matched cards, and the CTA copy can
  // never disagree about what the current scrub position means.
  const derived = useMemo(() => getMonthDerived(monthIndex), [monthIndex]);

  const handleScrub = useCallback((index: number) => {
    setMonthIndex(Math.min(Math.max(index, 0), PRICE_HISTORY.length - 1));
  }, []);

  return (
    <main className="min-h-screen bg-[#0B0B0F] text-white">
      {/* Scroll-reveal CSS for every section below the hero. The hiding rule
          is scoped under html.r67c-js, a class Reveal only ever adds client
          side after mount — so raw server-rendered HTML (and any no-JS
          client) never ships a hidden/opacity:0 element. */}
      <style>{`
        .r67c-reveal { opacity: 1; transform: none; }
        html.r67c-js .r67c-reveal {
          opacity: 0;
          transform: translateY(16px);
          transition: opacity .55s cubic-bezier(.16,.84,.44,1), transform .55s cubic-bezier(.16,.84,.44,1);
        }
        html.r67c-js .r67c-reveal.r67c-reveal-visible {
          opacity: 1;
          transform: translateY(0);
        }
        @media (prefers-reduced-motion: reduce) {
          html.r67c-js .r67c-reveal {
            opacity: 1 !important;
            transform: none !important;
            transition: none !important;
          }
        }
      `}</style>

      <header className="mx-auto flex max-w-[1180px] items-center justify-between px-4 py-6 sm:px-6 lg:px-8">
        <span className="text-[15px] font-semibold tracking-[-0.02em] text-white">
          Dial
        </span>
        <span className="hidden text-[11px] font-normal uppercase tracking-[0.16em] text-zinc-400 sm:inline">
          Pre-owned watches, priced in the open
        </span>
      </header>

      <Hero monthIndex={monthIndex} derived={derived} onScrub={handleScrub} />
      <ValueSection />
      <SocialProof />
      <ClosingCTA derived={derived} />

      <footer className="mx-auto max-w-[1180px] px-4 py-10 sm:px-6 lg:px-8">
        <p className="text-[13px] font-normal leading-[1.6] text-zinc-400">
          Dial. Twelve months of category pricing, recorded by hand, shown as it was.
        </p>
      </footer>
    </main>
  );
}
