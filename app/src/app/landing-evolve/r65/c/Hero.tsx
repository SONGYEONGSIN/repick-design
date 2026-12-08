"use client";

import { ChipGroup } from "./ChipGroup";
import { VennDiagram } from "./VennDiagram";
import { ProofCard } from "./ProofCard";
import type { VennResult } from "./data";
import { ACCENT, BODY_16, DISPLAY, Eyebrow, PrimaryButton } from "./ui";

type Props = {
  selectedA: string[];
  selectedB: string[];
  onToggleA: (tagId: string) => void;
  onToggleB: (tagId: string) => void;
  venn: VennResult;
};

/**
 * Hero: headline, subhead, and single CTA on the left; the live chip-pair + Venn device AND the
 * full proof card -- both literal descendants of this one component, in the same grid, never a
 * sibling section below it -- on the right. On mobile the grid collapses to one column in DOM
 * order: headline/subhead/CTA first, device + proof card second. Everything on the right is kept
 * deliberately compact (single-row scrolling chip strips, a side-by-side rather than stacked
 * Venn, a four-field proof card) so the whole stack clears the first screen at 390px width.
 */
export function Hero({ selectedA, selectedB, onToggleA, onToggleB, venn }: Props) {
  const countA = venn.setA.length;
  const countB = venn.setB.length;
  const overlapCount = venn.overlap.length;
  const previewListing = venn.overlap[0] ?? venn.uniqueA[0] ?? venn.setB[0] ?? null;
  const isSharedMatch = venn.overlap.length > 0 && previewListing?.id === venn.overlap[0]?.id;

  const liveSentence = `${venn.uniqueA.length} listing${venn.uniqueA.length === 1 ? "" : "s"} match only your filters. ${overlapCount} listing${
    overlapCount === 1 ? "" : "s"
  } match both lists. ${venn.uniqueB.length} listing${venn.uniqueB.length === 1 ? "" : "s"} match only the other search.`;

  return (
    <section className="border-b border-[#E4E4E7] px-5 pt-8 pb-6 sm:px-8 lg:px-12 lg:pt-14 lg:pb-12">
      <div className="mx-auto w-full max-w-[1240px]">
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:items-start lg:gap-10">
          {/* Left: headline, subhead, single CTA */}
          <div className="min-w-0 lg:col-span-5">
            <Eyebrow>Common ground, found live</Eyebrow>
            <h1
              className="mt-2 text-[clamp(1.55rem,6vw,3.2rem)] font-extrabold leading-[1.08] tracking-[-0.02em] text-[#18181B]"
              style={DISPLAY}
            >
              Find where your list and theirs actually agree.
            </h1>
            <p className={`mt-2 ${BODY_16}`}>
              Pick your filters, nudge a friend&apos;s saved search, and watch real repick
              listings move between the circles.
            </p>

            <div className="mt-4">
              <PrimaryButton href="#value">See what you share</PrimaryButton>
            </div>
          </div>

          {/* Right: the live device (two chip groups + Venn) + the required proof card */}
          <div className="min-w-0 lg:col-span-7">
            <div className="rounded-2xl border border-[#E4E4E7] bg-[#FAFAFA] p-3 sm:p-4">
              <div className="grid grid-cols-2 gap-2.5">
                <ChipGroup legend="Your filters" selected={selectedA} onToggle={onToggleA} idPrefix="a" accentWash />
                <ChipGroup legend="A friend's search" selected={selectedB} onToggle={onToggleB} idPrefix="b" />
              </div>

              <div className="mt-3 flex items-center gap-3">
                <div className="w-[120px] flex-none sm:w-[150px]">
                  <VennDiagram
                    countA={countA}
                    countB={countB}
                    overlapCount={overlapCount}
                    labelA="your filters"
                    labelB="the other saved search"
                  />
                </div>
                <dl className="grid flex-1 grid-cols-3 gap-1.5">
                  <div className="flex flex-col">
                    <dt className="text-[9px] font-semibold uppercase tracking-[0.1em] text-[#52525B]">Only you</dt>
                    <dd className="text-[16px] font-extrabold tabular-nums text-[#18181B]">{venn.uniqueA.length}</dd>
                  </div>
                  <div className="flex flex-col">
                    <dt className="text-[9px] font-semibold uppercase tracking-[0.1em]" style={{ color: ACCENT }}>
                      Shared
                    </dt>
                    <dd className="text-[16px] font-extrabold tabular-nums" style={{ color: ACCENT }}>
                      {overlapCount}
                    </dd>
                  </div>
                  <div className="flex flex-col">
                    <dt className="text-[9px] font-semibold uppercase tracking-[0.1em] text-[#52525B]">Only them</dt>
                    <dd className="text-[16px] font-extrabold tabular-nums text-[#18181B]">{venn.uniqueB.length}</dd>
                  </div>
                </dl>
              </div>
              <p aria-live="polite" className="sr-only">
                {liveSentence}
              </p>
            </div>

            <div className="mt-2.5 max-w-[380px]">
              <ProofCard listing={previewListing} isSharedMatch={isSharedMatch} />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
