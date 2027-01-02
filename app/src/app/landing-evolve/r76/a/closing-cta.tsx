"use client";

import { ArrowUpRight } from "lucide-react";
import { bucketStats, itemsInBucket, type Bucket } from "./data";
import { Reveal } from "./reveal";
import { FOCUS_RING } from "./tokens";

/**
 * The headline below reads straight off whatever is in the Buy bin right now — move a card out
 * of it and this sentence changes on the next render, same as the board's own footer did.
 */
export function ClosingCta({ assignment }: { assignment: Record<string, Bucket> }) {
  const buyItems = itemsInBucket(assignment, "buy");
  const stats = bucketStats(buyItems);

  const headline =
    stats.count === 0
      ? "Your Buy bin is empty. Move at least one card there to see what it's worth."
      : `${stats.count} ${stats.count === 1 ? "item is" : "items are"} in your Buy bin, averaging ${stats.avgDiscount}% off and a ${stats.avgGrade} blended grade.`;

  return (
    <section className="px-6 py-24 sm:px-10 lg:px-16 lg:py-32" aria-labelledby="closing-heading">
      <div className="mx-auto max-w-[1400px]">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-end lg:gap-10">
          <div className="min-w-0 lg:col-span-7">
            <p className="text-xs font-semibold tracking-[0.28em] text-[#B0A4F2] uppercase">
              Wherever you left the bins
            </p>
            <h2
              id="closing-heading"
              className="mt-4 font-[family-name:var(--font-display-grotesk)] text-[clamp(2rem,5vw,3.25rem)] leading-[1.05] font-bold tracking-[-0.02em] text-white"
            >
              {headline}
            </h2>
            <p className="mt-5 max-w-[34rem] text-lg leading-[1.6] text-[#D4D4D8]">
              A real fund works the same way, just with a lot more than six cards —
              the sort is the point, not a preview of one.
            </p>
            <a
              href="#triage-board"
              className={`mt-8 inline-flex items-center gap-2 rounded-[4px] bg-[#6F4FE8] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#7656E5] motion-reduce:transition-none ${FOCUS_RING}`}
            >
              Back to the board
              <ArrowUpRight className="size-4" aria-hidden />
            </a>
          </div>

          <Reveal className="min-w-0 rounded-[8px] border border-white/10 bg-[#16161C] p-6 lg:col-span-5">
            <p className="text-xs tracking-[0.16em] text-[#A1A1AA] uppercase">Buy bin, live</p>
            <div className="mt-4 flex items-end justify-between border-t border-white/10 pt-4">
              <div>
                <p className="text-xs tracking-[0.12em] text-[#A1A1AA] uppercase">Items</p>
                <p className="tabular-nums text-3xl font-bold text-white">{stats.count}</p>
              </div>
              <div className="text-right">
                <p className="text-xs tracking-[0.12em] text-[#A1A1AA] uppercase">Avg savings</p>
                <p className="tabular-nums text-3xl font-bold text-white">
                  {stats.count === 0 ? "—" : `${stats.avgDiscount}%`}
                </p>
              </div>
            </div>
            <p className="mt-4 text-sm text-[#A1A1AA]">
              Blended grade: <span className="tabular-nums font-semibold text-white">{stats.avgGrade}</span>
            </p>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
