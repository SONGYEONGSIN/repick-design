"use client";

import { Quote } from "lucide-react";
import { Reveal } from "./Reveal";

export function StatsQuote() {
  return (
    <section className="bg-white px-4 py-16 sm:px-6 sm:py-20 lg:px-10 lg:py-24">
      <div className="mx-auto max-w-6xl">
        <h2 className="sr-only">Savings and buyer feedback</h2>
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-2 lg:items-center lg:gap-16">
          <Reveal>
            <p className="text-[11px] font-semibold tracking-[0.28em] text-violet-700">THE LEDGER</p>
            {/* Ghost number: large faint numeral, violet-500 on white = 4.24:1 —
                clears the 3:1 large-text threshold with room to spare. */}
            <p
              aria-hidden="true"
              className="tabular-nums mt-2 text-[6.5rem] font-extrabold leading-none tracking-[-0.02em] text-violet-500 sm:text-[8.5rem]"
            >
              41%
            </p>
            <p className="sr-only">41 percent average savings versus buying new, across completed repick trades.</p>
            <p className="mt-2 max-w-[360px] text-[14px] leading-[1.6] text-zinc-600">
              Average savings versus buying new, across completed repick trades last quarter.
            </p>
          </Reveal>

          <Reveal delay={0.08}>
            <div className="rounded-2xl border border-zinc-200 bg-zinc-50 p-6 sm:p-8">
              <Quote aria-hidden="true" className="h-7 w-7 text-violet-600" />
              <p className="mt-4 max-w-[480px] text-lg leading-[1.6] text-zinc-900 sm:text-xl">
                &ldquo;The grade matched what showed up in the box, down to the corner wear. I knew
                exactly what I was paying for before the seller ever messaged back.&rdquo;
              </p>
              <p className="mt-5 text-sm">
                <span className="font-semibold text-zinc-900">Dana Oh</span>
                <span className="text-zinc-600"> — bought a MacBook Air, Light Wear grade</span>
              </p>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
