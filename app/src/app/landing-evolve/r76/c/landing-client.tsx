"use client";

import { useState } from "react";
import { Gavel } from "lucide-react";
import { DEFAULT_BID, computeTierline } from "./data";
import { Hero } from "./hero";
import { Preview } from "./preview";
import { Value } from "./value";
import { SocialProof } from "./social-proof";
import { ClosingCta } from "./closing-cta";
import { ROSE, ROSE_BRIGHT } from "./tokens";

export default function LandingClient() {
  const [bid, setBid] = useState(DEFAULT_BID);

  // The one call that produces everything else on this page. Hero, Value, and the closing CTA
  // all receive the same object below — none of them re-derives probability or tier on its own.
  const tierline = computeTierline(bid);

  return (
    <div className="bg-[#0B0B0F] text-white">
      <a
        href="#main"
        className="absolute left-4 top-4 z-50 -translate-y-20 rounded-md px-4 py-2 text-sm font-semibold text-white focus:translate-y-0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF4D83]"
        style={{ backgroundColor: ROSE }}
      >
        Skip to main content
      </a>

      <div className="mx-auto max-w-6xl px-4 pt-6 sm:px-6 lg:px-8">
        <div className="flex items-center gap-2 text-sm font-semibold text-white">
          <Gavel aria-hidden className="h-4 w-4" style={{ color: ROSE_BRIGHT }} />
          repick
          <span className="text-zinc-400">/ tierline</span>
        </div>
      </div>

      <main id="main">
        <Hero state={tierline} onChangeBid={setBid} />
        <Preview />
        <Value state={tierline} />
        <SocialProof />
        <ClosingCta state={tierline} />
      </main>

      <footer className="border-t border-zinc-900 px-4 py-8 text-center text-xs text-zinc-400 sm:px-6 lg:px-8">
        repick tierline · reserve thresholds are fixed for every bidder; only your number moves.
      </footer>
    </div>
  );
}
