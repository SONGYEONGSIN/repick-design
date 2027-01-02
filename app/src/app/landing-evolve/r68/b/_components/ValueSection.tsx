import { ArrowDown, ArrowUp, Minus } from "lucide-react";
import { TrustDial } from "./TrustDial";
import { BalanceBeam } from "./BalanceBeam";
import {
  WEIGHT_MIN,
  WEIGHT_MAX,
  WEIGHT_STEP,
  sortByBlended,
  type EnrichedListing,
  type Rollup,
} from "../data";

interface ValueSectionProps {
  weight: number;
  onWeightChange: (next: number) => void;
  enriched: EnrichedListing[];
  rollup: Rollup;
  count: number;
}

/**
 * The core mechanism, in three parts: the dial + beam (the one input), a ranked table (the output
 * that reorders), and three rollup tiles (the output that aggregates). All three read the same
 * `enriched` array this section receives as a prop — nothing here recomputes the blend itself, that
 * happens once in page.tsx, so the dial, the table and the tiles can never drift apart from each
 * other or from what the hero and the closing section already showed.
 */
export function ValueSection({ weight, onWeightChange, enriched, rollup, count }: ValueSectionProps) {
  const ranked = sortByBlended(enriched);

  return (
    <section id="trust-dial" className="scroll-mt-20 border-b border-white/10 bg-[#0B0B0F] px-4 py-16 sm:px-6 lg:px-10 lg:py-24">
      <div className="mx-auto max-w-6xl">
        <p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-[#FBBF24]">
          The trust dial
        </p>
        <h2
          style={{ fontFamily: "var(--font-display-mono)" }}
          className="mt-3 max-w-2xl text-[clamp(1.75rem,5vw,2rem)] font-extrabold leading-[1.1] tracking-[-0.02em] text-white lg:text-[clamp(2rem,3vw,2.5rem)]"
        >
          Decide how much to trust the seller&rsquo;s own word.
        </h2>
        <p className="mt-4 max-w-[493px] text-[16px] font-normal leading-[1.6] text-[#D4D4D8]">
          Drag it toward &ldquo;repick&rdquo; and every grade below leans on
          our inspection instead. Nothing here swaps between two or three
          canned states — it&rsquo;s a weighted average of two real numbers,
          recomputed for all nine listings every time you move it.
        </p>

        <div className="mt-10 grid gap-8 lg:grid-cols-12 lg:gap-10">
          {/* Part one: the control */}
          <div className="min-w-0 rounded-2xl border border-white/10 p-5 sm:p-6 lg:col-span-5">
            <TrustDial min={WEIGHT_MIN} max={WEIGHT_MAX} step={WEIGHT_STEP} value={weight} onChange={onWeightChange} />
            <div className="mt-6 border-t border-white/10 pt-6">
              <BalanceBeam weightPct={weight} />
            </div>
          </div>

          <div className="min-w-0 lg:col-span-7">
            {/* Part two: the ranked table */}
            <h3 className="mb-3 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#A1A1AA]">
              Ranked at this setting
            </h3>
            <div className="overflow-x-auto overscroll-x-contain rounded-2xl border border-white/10">
              <table className="w-full table-fixed border-collapse text-left">
                <caption className="sr-only">
                  Nine listings ranked by blended condition score at the current trust-dial setting
                </caption>
                <colgroup>
                  <col style={{ width: "8%" }} />
                  <col style={{ width: "40%" }} />
                  <col style={{ width: "19%" }} />
                  <col style={{ width: "15%" }} />
                  <col style={{ width: "18%" }} />
                </colgroup>
                <thead>
                  <tr className="border-b border-white/10">
                    <th scope="col" className="px-3 py-2.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#A1A1AA]">
                      #
                    </th>
                    <th scope="col" className="px-3 py-2.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#A1A1AA]">
                      Listing
                    </th>
                    <th scope="col" className="px-3 py-2.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#A1A1AA]">
                      Verified
                    </th>
                    <th scope="col" className="px-3 py-2.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#A1A1AA]">
                      Grade
                    </th>
                    <th scope="col" className="px-3 py-2.5 text-right text-[10px] font-semibold uppercase tracking-[0.16em] text-[#A1A1AA]">
                      Blended
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {ranked.map((l, i) => (
                    <tr key={l.id} className="border-b border-white/5 last:border-b-0">
                      <td className="px-3 py-2.5 font-mono text-[12px] font-extrabold tracking-[0.12em] text-[#A1A1AA]">
                        {i + 1}
                      </td>
                      <td className="min-w-0 truncate px-3 py-2.5 text-[13px] font-semibold tracking-[-0.01em] text-white">
                        {l.name}
                      </td>
                      <td className="px-3 py-2.5 text-[12px] font-normal text-[#A1A1AA]">
                        {l.verified ? "Yes" : "Not yet"}
                      </td>
                      <td className="px-3 py-2.5 font-mono text-[12px] font-extrabold tracking-[0.12em] text-white">
                        {l.grade}
                      </td>
                      <td className="px-3 py-2.5 text-right font-mono text-[12px] font-extrabold tracking-[0.12em] text-white">
                        <span className="inline-flex items-center gap-1">
                          {l.direction === "up" && <ArrowUp role="img" aria-label="up from the seller's own grade" className="size-3 text-[#FBBF24]" />}
                          {l.direction === "down" && <ArrowDown role="img" aria-label="down from the seller's own grade" className="size-3 text-[#FBBF24]" />}
                          {l.direction === "none" && <Minus role="img" aria-label="unchanged from the seller's own grade" className="size-3 text-[#71717A]" />}
                          {l.blended}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Part three: the rollup */}
            <div className="mt-6 grid grid-cols-3 gap-3">
              <StatTile value={`${rollup.avgBlended}%`} label="Average blended score" />
              <StatTile value={`${rollup.flipCount} / ${count}`} label="Grades that moved" />
              <StatTile value={`${rollup.improvedCount} up, ${rollup.loweredCount} down`} label="Vs. the seller's own grade" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function StatTile({ value, label }: { value: string; label: string }) {
  return (
    <div className="min-w-0 rounded-xl border border-white/10 px-3 py-4 text-center">
      <p className="font-mono text-[15px] font-extrabold tracking-[0.1em] text-white sm:text-[20px] sm:tracking-[0.12em]">{value}</p>
      <p className="mt-1 text-[10px] font-normal tracking-[0.02em] text-[#A1A1AA]">{label}</p>
    </div>
  );
}
