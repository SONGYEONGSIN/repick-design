"use client";

import { Gauge, Percent } from "lucide-react";
import { BUCKETS, BUCKET_COPY, bucketStats, itemsInBucket, type Bucket } from "./data";
import { Reveal } from "./reveal";

/**
 * Same assignment map the board above is using, read again here at a bigger type size. No new
 * state, no snapshot — if a bin is empty right now, it shows empty here too.
 */
export function ValueSection({ assignment }: { assignment: Record<string, Bucket> }) {
  return (
    <section className="px-6 py-24 sm:px-10 lg:px-16 lg:py-32" aria-labelledby="value-heading">
      <div className="mx-auto max-w-[1400px]">
        <Reveal>
          <p className="text-xs font-semibold tracking-[0.28em] text-[#B0A4F2] uppercase">
            What your sort actually changes
          </p>
          <h2
            id="value-heading"
            className="mt-4 max-w-[36rem] font-[family-name:var(--font-display-grotesk)] text-[clamp(1.75rem,3.5vw,2.75rem)] leading-[1.08] font-bold tracking-[-0.02em] text-white"
          >
            Three readings of one fund, not three different funds.
          </h2>
          <p className="mt-4 max-w-[30rem] text-base leading-[1.6] text-[#D4D4D8]">
            Drag a card out of Buy and its weight leaves that column&apos;s blended grade and
            savings average immediately — it doesn&apos;t wait for a refresh, and the item
            doesn&apos;t vanish, it just belongs to a different bin now.
          </p>
        </Reveal>

        <div className="mt-10 grid grid-cols-1 gap-8 sm:grid-cols-3">
          {BUCKETS.map((bucket, i) => {
            const items = itemsInBucket(assignment, bucket);
            const stats = bucketStats(items);
            return (
              <Reveal key={bucket} delay={i * 80} className="min-w-0 border-t border-white/10 pt-5">
                <h3 className="text-base font-semibold text-white">{BUCKET_COPY[bucket].label}</h3>
                <p className="mt-1 text-sm text-[#A1A1AA]">
                  {stats.count} {stats.count === 1 ? "item" : "items"} sitting here right now.
                </p>

                <div className="mt-4 flex items-center gap-2">
                  <Gauge className="size-4 shrink-0 text-[#B0A4F2]" aria-hidden />
                  <p className="tabular-nums text-2xl font-bold text-white">
                    {stats.count === 0 ? "—" : `${stats.avgMatch}%`}
                    <span className="ml-1.5 text-sm font-normal text-[#A1A1AA]">avg match</span>
                  </p>
                </div>
                <div className="mt-2 flex items-center gap-2">
                  <Percent className="size-4 shrink-0 text-[#B0A4F2]" aria-hidden />
                  <p className="tabular-nums text-2xl font-bold text-white">
                    {stats.count === 0 ? "—" : `${stats.avgDiscount}%`}
                    <span className="ml-1.5 text-sm font-normal text-[#A1A1AA]">avg savings</span>
                  </p>
                </div>
                <p className="mt-2 text-sm text-[#A1A1AA]">
                  Blended grade:{" "}
                  <span className="tabular-nums font-semibold text-white">{stats.avgGrade}</span>
                </p>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
