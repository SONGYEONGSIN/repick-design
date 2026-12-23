"use client";

import { ArrowDown } from "lucide-react";
import { TriageBoard } from "./triage-board";
import type { Bucket } from "./data";
import { FOCUS_RING } from "./tokens";

/**
 * Hero carries both halves of the proof at once: the headline on the left, and the live Triage
 * board on the right — six real listings, each one showing its match score, condition grade,
 * verification state and discount before a single card gets moved. This is the only place in the
 * route that renders the board; nothing below repeats it.
 */
export function Hero({
  assignment,
  onMove,
}: {
  assignment: Record<string, Bucket>;
  onMove: (id: string, bucket: Bucket) => void;
}) {
  return (
    <section className="relative px-6 pt-28 pb-20 sm:px-10 lg:px-16 lg:pt-36 lg:pb-24">
      <div className="mx-auto grid max-w-[1400px] grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-10">
        {/* Left: headline */}
        <div className="min-w-0 lg:col-span-5">
          <p className="text-xs font-semibold tracking-[0.28em] text-[#B0A4F2] uppercase">
            Fund intake, six at a time
          </p>

          <h1 className="mt-5 font-[family-name:var(--font-display-grotesk)] text-[clamp(2.25rem,6.5vw,4rem)] leading-[1.04] font-bold tracking-[-0.02em] text-white">
            Sort the fund yourself. The math follows your hand.
          </h1>

          <p className="mt-6 max-w-[32rem] text-lg leading-[1.6] font-normal text-[#D4D4D8]">
            Six listings, three bins. Drag a card into Pass, Consider or Buy — or use its
            move buttons — and the bin underneath it recalculates its own count, match
            average, savings average and blended grade on the spot.
          </p>

          <a
            href="#triage-board"
            className={`mt-9 inline-flex items-center gap-2 rounded-[4px] bg-[#6F4FE8] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#7656E5] motion-reduce:transition-none ${FOCUS_RING}`}
          >
            Start sorting
            <ArrowDown className="size-4" aria-hidden />
          </a>

          <p className="mt-4 max-w-[26rem] text-sm leading-[1.6] text-[#A1A1AA]">
            Same six items throughout — nothing new appears and nothing drops out, they
            only change which bin they&apos;re sitting in.
          </p>
        </div>

        {/* Right: device */}
        <div className="min-w-0 lg:col-span-7">
          <div
            id="triage-board"
            className="rounded-[8px] border border-white/10 bg-[#16161C] p-5 sm:p-6"
          >
            <div className="flex items-center justify-between gap-3">
              <p className="text-xs font-semibold tracking-[0.16em] text-[#A1A1AA] uppercase">
                Triage board
              </p>
              <p className="tabular-nums text-xs text-[#A1A1AA]">6 items · 3 bins</p>
            </div>
            <div className="mt-4">
              <TriageBoard assignment={assignment} onMove={onMove} />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
