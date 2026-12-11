"use client";

import { ArrowRight, Clock, DollarSign } from "lucide-react";
import type { TimelineResult } from "./lib/timeline";
import { Reveal } from "./reveal";

interface ClosingCtaProps {
  timeline: TimelineResult;
}

export function ClosingCta({ timeline }: ClosingCtaProps) {
  return (
    <section id="closing-cta" className="bg-[#0b0b0f] px-4 py-16 sm:px-8 sm:py-24 lg:px-14">
      <Reveal>
        <div className="mx-auto max-w-2xl rounded-3xl border border-white/10 bg-white/[0.03] p-6 text-center sm:p-10">
          <p className="text-[10px] font-semibold text-[#6690ff]" style={{ letterSpacing: "0.28em" }}>
            YOUR DISPATCH PLAN
          </p>
          <h2
            className="mx-auto mt-2.5 max-w-md text-zinc-50"
            style={{ letterSpacing: "-0.02em", fontWeight: 800, fontSize: "clamp(1.75rem, 1.1rem + 3vw, 2.75rem)", lineHeight: 1.08 }}
          >
            This exact plan is waiting at checkout.
          </h2>

          <div className="mx-auto mt-5 flex max-w-sm items-stretch justify-center gap-4 text-left">
            <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-black/20 px-3.5 py-2.5">
              <Clock className="h-4 w-4 shrink-0 text-[#6690ff]" aria-hidden="true" />
              <div>
                <p className="text-[10px] font-normal text-zinc-400" style={{ letterSpacing: "0.16em" }}>
                  ARRIVES
                </p>
                <p className="text-sm font-semibold tabular-nums text-zinc-100">
                  {timeline.arrivalDate}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-black/20 px-3.5 py-2.5">
              <DollarSign className="h-4 w-4 shrink-0 text-[#6690ff]" aria-hidden="true" />
              <div>
                <p className="text-[10px] font-normal text-zinc-400" style={{ letterSpacing: "0.16em" }}>
                  TOTAL
                </p>
                <p className="text-sm font-semibold tabular-nums text-zinc-100">
                  ${timeline.price}
                </p>
              </div>
            </div>
          </div>

          <p className="mx-auto mt-4 max-w-sm font-normal leading-[1.6] text-zinc-400" style={{ fontSize: "14px" }}>
            Change the dial or the insurance toggle above any time before you confirm —
            the plan you reserve is always the one you last saw.
          </p>

          <a
            href="#urgency-slider"
            className="mt-6 inline-flex items-center gap-1.5 rounded-full bg-[#3366ff] px-6 py-3 text-sm font-semibold text-white focus-visible:[outline:2px_solid_#6690ff] focus-visible:[outline-offset:2px]"
          >
            Confirm pickup at ${timeline.price}
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </a>
        </div>
      </Reveal>
    </section>
  );
}
