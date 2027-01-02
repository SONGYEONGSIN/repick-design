"use client";

import { ArrowRight } from "lucide-react";
import { Reveal } from "./Reveal";
import { DEFAULT_OFFER } from "./data";
import { FOCUS, DISPLAY_FONT } from "./tokens";

export function ClosingCTA({ offer }: { offer: number | null }) {
  const isLive = offer !== null;
  const shown = offer ?? DEFAULT_OFFER;

  return (
    <section className="bg-[#0B0B0F] pb-28 pt-4">
      <div className="mx-auto max-w-[1180px] px-6 md:px-10">
        <Reveal>
          <div className="flex flex-col items-start gap-6 rounded-[32px] border border-white/10 bg-[#121216] p-8 md:flex-row md:items-center md:justify-between md:p-12">
            <div className="max-w-[560px]">
              <h2
                style={DISPLAY_FONT}
                className="text-[clamp(1.75rem,1.1rem+2.8vw,3rem)] font-bold leading-[1.05] tracking-[-0.02em] text-[#F5F5F7]"
              >
                {isLive ? `Your bike is worth $${shown} right now.` : `A typical bike nets $${shown} on repick.`}
              </h2>
              {/* 480px at 16px body copy -> 480/(0.44*16) ≈ 68 chars (tokens.ts). */}
              <p className="mt-4 max-w-[480px] text-[16px] leading-[1.6] text-[#A1A1AA]">
                {isLive
                  ? "That number came straight from the three taps above — finish checkout and we lock it in."
                  : "Answer the three taps in the chat above and we'll trade this placeholder for your real offer, instantly."}
              </p>
            </div>
            <div className="flex flex-col items-start gap-3 sm:flex-row sm:items-center">
              <a
                href="#top"
                className={`inline-flex items-center gap-2 rounded-full bg-[#22C55E] px-6 py-3.5 text-[15px] font-semibold text-[#0B0B0F] transition-transform duration-150 ease-out hover:-translate-y-0.5 motion-reduce:transition-none ${FOCUS}`}
              >
                {isLive ? "Lock in my offer" : "Get my real offer"}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
