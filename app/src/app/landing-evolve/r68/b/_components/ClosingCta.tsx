"use client";

import { useState } from "react";
import { ArrowRight, Mail } from "lucide-react";
import type { Rollup } from "../data";

interface ClosingCtaProps {
  weight: number;
  rollup: Rollup;
  count: number;
}

/**
 * The closing numbers are read straight from the same `rollup` the value section computed from the
 * live `weight` — nothing here is a second, hardcoded restatement. Scroll back up, move the dial,
 * and this heading changes too.
 */
export function ClosingCta({ weight, rollup, count }: ClosingCtaProps) {
  const [notify, setNotify] = useState(false);

  return (
    <section id="closing" className="scroll-mt-20 bg-[#0B0B0F] px-4 py-16 sm:px-6 lg:px-10 lg:py-24">
      <div className="mx-auto max-w-6xl">
        <div className="grid gap-8 lg:grid-cols-12 lg:gap-10">
          <div className="min-w-0 lg:col-span-7">
            <p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-[#FBBF24]">
              At your current setting
            </p>
            <h2
              style={{ fontFamily: "var(--font-display-mono)" }}
              className="mt-3 text-[clamp(1.9rem,5.5vw,2.25rem)] font-extrabold leading-[1.1] tracking-[-0.02em] text-white lg:text-[clamp(2.25rem,3.4vw,2.9rem)]"
            >
              {rollup.flipCount} of {count} grades here aren&rsquo;t what the seller wrote.
            </h2>
            <p className="mt-4 max-w-[493px] text-[16px] font-normal leading-[1.6] text-[#D4D4D8]">
              Weighing repick&rsquo;s inspection at {weight}%, the average
              blended condition score across this pool lands at{" "}
              <span className="font-mono font-extrabold text-white">{rollup.avgBlended}%</span>.
              Move the dial back up and get matched to listings at whatever
              trust setting you actually keep.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-4">
              <a
                href="#trust-dial"
                className="inline-flex items-center gap-1.5 rounded-full bg-[#B45309] px-5 py-2.5 text-[14px] font-semibold text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FBBF24]"
              >
                Get matched at this setting
                <ArrowRight aria-hidden="true" className="size-4" />
              </a>
            </div>
          </div>

          <div className="min-w-0 rounded-2xl border border-white/10 p-5 sm:p-6 lg:col-span-5">
            <div className="flex items-center gap-2">
              <Mail aria-hidden="true" className="size-4 text-[#FBBF24]" />
              <p className="text-[13px] font-semibold tracking-[0.02em] text-white">
                Tell me when this changes
              </p>
            </div>
            <p className="mt-2 text-[13px] font-normal leading-[1.6] text-[#A1A1AA]">
              We&rsquo;ll let you know if a listing you&rsquo;ve viewed gets a
              fresh repick inspection and its grade moves.
            </p>
            <label className="mt-4 flex min-h-6 cursor-pointer items-center gap-2.5 text-[13px] font-normal text-[#D4D4D8]">
              <input
                type="checkbox"
                checked={notify}
                onChange={(e) => setNotify(e.target.checked)}
                className="size-6 shrink-0 rounded border-2 border-white/25 bg-transparent accent-[#B45309] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FBBF24]"
              />
              Email me on a grade change
            </label>
            <p aria-live="polite" className="mt-3 min-h-[1.2em] text-[12px] font-normal text-[#A1A1AA]">
              {notify ? "You're set — we only write when a grade actually moves." : ""}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
