"use client";

import { Gauge, ShieldCheck, Timer } from "lucide-react";
import { discountLabel, speedLabel, type PadEstimate } from "./data";
import { Reveal } from "./Reveal";

export function ValueSection({ estimate }: { estimate: PadEstimate }) {
  return (
    <section id="value" className="border-t border-white/10 bg-[#0B0B0F] py-24">
      <div className="mx-auto max-w-[1180px] px-6 md:px-10">
        <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#A3E635]">
          Why repick
        </p>
        <h2 className="mt-3 max-w-[640px] text-[clamp(1.75rem,1.4rem+1.6vw,2.5rem)] font-extrabold tracking-[-0.02em] text-white">
          Three guarantees, one live trade-off
        </h2>

        <div className="mt-12 grid grid-cols-1 gap-5 md:grid-cols-3">
          <Reveal>
            <div className="flex h-full flex-col gap-3 rounded-3xl border border-white/10 bg-[#121216] p-6">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-white/[0.06] text-[#A3E635]">
                <ShieldCheck className="h-5 w-5" aria-hidden="true" />
              </span>
              <h3 className="text-[16px] font-extrabold tracking-[-0.02em] text-white">
                Verified by humans
              </h3>
              <p className="max-w-[300px] text-[14px] leading-[1.6] text-white/60">
                The grade and seller badge on this camera come from a manual
                hardware check, not a self-reported condition form.
              </p>
            </div>
          </Reveal>

          <Reveal delay={0.08}>
            <div
              className="flex h-full flex-col gap-3 rounded-3xl border border-[#A3E635]/40 bg-[#121216] p-6"
              aria-live="polite"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#A3E635] text-[#0B0B0F]">
                <Gauge className="h-5 w-5" aria-hidden="true" />
              </span>
              <h3 className="text-[16px] font-extrabold tracking-[-0.02em] text-white">
                Your current trade-off
              </h3>
              <p className="max-w-[300px] text-[14px] leading-[1.6] text-white/60">
                Pad set to{" "}
                <span className="font-semibold text-white">{speedLabel(estimate.x)}</span>{" "}
                and{" "}
                <span className="font-semibold text-white">{discountLabel(estimate.y)}</span>
                : that is{" "}
                <span className="tabular-nums font-semibold text-white">
                  {estimate.daysToSell} days
                </span>{" "}
                to sell for a{" "}
                <span className="tabular-nums font-semibold text-[#A3E635]">
                  ${estimate.netPayout}
                </span>{" "}
                net payout.
              </p>
            </div>
          </Reveal>

          <Reveal delay={0.16}>
            <div className="flex h-full flex-col gap-3 rounded-3xl border border-white/10 bg-[#121216] p-6">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-white/[0.06] text-[#A3E635]">
                <Timer className="h-5 w-5" aria-hidden="true" />
              </span>
              <h3 className="text-[16px] font-extrabold tracking-[-0.02em] text-white">
                No hidden floor
              </h3>
              <p className="max-w-[300px] text-[14px] leading-[1.6] text-white/60">
                Drag to the extremes and this exact camera swings from 46
                days at $865 net down to 9 days at $525 net — both are real
                outcomes, not a sales trick.
              </p>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
