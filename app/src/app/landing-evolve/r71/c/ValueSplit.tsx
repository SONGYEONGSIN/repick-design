// Three-way value split. Each card names a different part of why the drag-reorder device is more
// than decoration: the weighting is visible math, the proof behind every card is checkable, and
// the re-rank never waits for a click.

import { Scale, ShieldCheck, Zap } from "lucide-react";
import { BORDER_CLASS, MUTED_TEXT, SURFACE_CLASS } from "./tokens";

const CARDS = [
  {
    icon: Scale,
    title: "Your weights, not ours",
    body: "Drag Price above Seller Trust and every score on this page is recalculated from a 4-3-2-1 weighted sum over your exact order -- not a hidden relevance model.",
  },
  {
    icon: ShieldCheck,
    title: "Proof you can open",
    body: "Grade, verification and the three match-reasoning tags on a card are the same fields the score math reads -- open \"show the math\" and the bars cite the same numbers.",
  },
  {
    icon: Zap,
    title: "No apply button",
    body: "The re-rank happens on the same drag, before you let go. There is no separate step where the list catches up to what you asked for.",
  },
];

export function ValueSplit() {
  return (
    <section aria-labelledby="value-heading" className="px-4 py-24 sm:px-6 lg:px-10">
      <div className="mx-auto max-w-[1320px]">
        <p aria-hidden="true" className={`mb-3 text-[12px] font-semibold tracking-[0.12em] ${MUTED_TEXT}`}>03 / why this works</p>
        <h2 id="value-heading" className="mb-10 max-w-[640px] text-[clamp(1.7rem,4.5vw,2.4rem)] font-extrabold leading-[1.1] tracking-[-0.02em] text-white">
          Dragging a chip is the product, not a gimmick on top of it
        </h2>
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
          {CARDS.map(({ icon: Icon, title, body }) => (
            <div key={title} className={`${SURFACE_CLASS} ${BORDER_CLASS} flex flex-col gap-3 rounded-2xl border p-6`}>
              <Icon size={22} strokeWidth={2} aria-hidden="true" className="text-[#7DD3FC]" />
              <h3 className="text-[16px] font-semibold text-white">{title}</h3>
              <p className={`text-[14px] leading-[1.6] ${MUTED_TEXT}`}>{body}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
