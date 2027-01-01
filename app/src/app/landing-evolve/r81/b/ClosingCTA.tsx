"use client";

import { ArrowRight } from "lucide-react";
import { Reveal } from "./Reveal";
import {
  discountPctOf,
  flaggedCategories,
  gradeOf,
  priceOf,
  type InspectionState,
} from "./data";
import { FOCUS, DISPLAY_FONT } from "./tokens";

export function ClosingCTA({ state }: { state: InspectionState }) {
  const { grade, gradeLabel } = gradeOf(state);
  const price = priceOf(state);
  const discount = discountPctOf(price);
  const flagged = flaggedCategories(state).length;

  return (
    <section className="bg-[#0B0B0F] pb-28 pt-4">
      <div className="mx-auto max-w-[1180px] px-6 md:px-10">
        <Reveal>
          <div className="flex flex-col items-start gap-6 rounded-[32px] border border-white/10 bg-[#121216] p-8 md:flex-row md:items-center md:justify-between md:p-12">
            <div className="max-w-[560px]">
              <h2
                style={DISPLAY_FONT}
                className="text-[clamp(1.75rem,1.1rem+2.8vw,3rem)] font-bold leading-[1.05] tracking-[-0.02em] text-[#F5F5F7] tabular-nums"
              >
                Your Grade {grade} memo prices this kit at ${price}.
              </h2>
              {/* 480px at 16px body copy -> 480/(0.44*16) ≈ 68.2 chars
                  (tokens.proseWidthPx). */}
              <p className="mt-4 max-w-[480px] text-[16px] leading-[1.6] text-[#A1A1AA] tabular-nums">
                {gradeLabel} condition, {flagged} line item{flagged === 1 ? "" : "s"} flagged,
                {" "}
                {discount}% under retail — the exact memo above, word for word, ships with the
                listing.
              </p>
            </div>
            <div className="flex flex-col items-start gap-3 sm:flex-row sm:items-center">
              <a
                href="#top"
                className={`inline-flex items-center gap-2 rounded-full bg-[#84CC16] px-6 py-3.5 text-[15px] font-semibold tabular-nums text-[#0B0B0F] transition-transform duration-150 ease-out hover:-translate-y-0.5 motion-reduce:transition-none ${FOCUS}`}
              >
                List at ${price}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
