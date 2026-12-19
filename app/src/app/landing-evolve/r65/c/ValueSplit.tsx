import type { Listing, VennResult } from "./data";
import { BODY_14, Folio } from "./ui";

function firstName(listings: Listing[]): string | null {
  return listings[0]?.name ?? null;
}

function plural(n: number): string {
  return n === 1 ? "listing" : "listings";
}

/**
 * "Value, in three parts" — the three parts ARE the three live Venn regions, not a separate
 * made-up triad: the same `selectedA`/`selectedB` chip state that drives the hero's diagram
 * drives these three counts and example names. Edit a tag in the hero and these numbers (and the
 * named example listing under each) update along with the circles — there is no second,
 * disconnected copy of "three value props" sitting on top of dead markup.
 */
export function ValueSplit({ venn }: { venn: VennResult }) {
  const onlyYouName = firstName(venn.uniqueA);
  const sharedName = firstName(venn.overlap);
  const onlyThemName = firstName(venn.uniqueB);

  return (
    <section id="value" className="border-b border-[#E4E4E7] px-5 py-14 sm:px-8 lg:px-12 lg:py-20">
      <div className="mx-auto w-full max-w-[1240px]">
        <div className="flex items-start justify-between gap-6">
          <div className="min-w-0">
            <h2 className="text-[clamp(1.5rem,2.8vw,2.1rem)] font-extrabold tracking-[-0.01em] text-[#18181B]">
              Three things the overlap tells you.
            </h2>
            <p className={`mt-3 ${BODY_14}`}>
              Move a tag in either group above and every number below recomputes against the same
              fixed pool of listings — nothing here is a separate, pre-written result.
            </p>
          </div>
          <Folio n="03" total="05" />
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-3">
          <div className="rounded-2xl border border-[#E4E4E7] bg-white p-5">
            <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#52525B]">Only on your radar</p>
            <p className="mt-2 text-[32px] font-extrabold tabular-nums text-[#18181B]">{venn.uniqueA.length}</p>
            <p className={`mt-2 ${BODY_14}`}>
              {venn.uniqueA.length === 0
                ? "Nothing clears your filters without also clearing theirs right now — loosen a tag to open this up."
                : `${venn.uniqueA.length} ${plural(venn.uniqueA.length)} match your tags and nothing in their search${
                    onlyYouName ? ` — including ${onlyYouName}` : ""
                  }.`}
            </p>
          </div>

          <div className="rounded-2xl border p-5" style={{ borderColor: "#BE123C", backgroundColor: "#FFF1F2" }}>
            <p className="text-[11px] font-semibold uppercase tracking-[0.12em]" style={{ color: "#BE123C" }}>
              Where you actually agree
            </p>
            <p className="mt-2 text-[32px] font-extrabold tabular-nums" style={{ color: "#BE123C" }}>
              {venn.overlap.length}
            </p>
            <p className={`mt-2 ${BODY_14}`}>
              {venn.overlap.length === 0
                ? "No listing clears both tag sets at once yet — a shared category tag is the fastest way to find one."
                : `${venn.overlap.length} ${plural(venn.overlap.length)} clear both sets of tags independently${
                    sharedName ? ` — ${sharedName} is one of them` : ""
                  }.`}
            </p>
          </div>

          <div className="rounded-2xl border border-[#E4E4E7] bg-white p-5">
            <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#52525B]">Only on theirs</p>
            <p className="mt-2 text-[32px] font-extrabold tabular-nums text-[#18181B]">{venn.uniqueB.length}</p>
            <p className={`mt-2 ${BODY_14}`}>
              {venn.uniqueB.length === 0
                ? "Their search isn't turning up anything you'd miss right now."
                : `${venn.uniqueB.length} ${plural(venn.uniqueB.length)} clear their search only${
                    onlyThemName ? ` — ${onlyThemName} is one` : ""
                  }.`}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
